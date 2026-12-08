import SwiftUI
import PDFKit
import CryptoKit
import UniformTypeIdentifiers

// Explicit user downloads are retained locally; no background requests or analytics.
enum HeritageCache {
    static func file(_ address: String) throws -> URL {
        let base = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true).appendingPathComponent("HeritageCache", isDirectory: true)
        try FileManager.default.createDirectory(at: base, withIntermediateDirectories: true)
        let key = SHA256.hash(data: Data(address.utf8)).map { String(format: "%02x", $0) }.joined()
        return base.appendingPathComponent(key)
    }
    static func fetch(_ address: String) async throws -> Data {
        guard let url = URL(string: address), url.scheme == "https" else { throw URLError(.badURL) }
        let (data, response) = try await URLSession.shared.data(from: url)
        guard (response as? HTTPURLResponse)?.statusCode == 200, !data.isEmpty, data.count <= 50_000_000 else { throw URLError(.badServerResponse) }
        return data
    }
}

struct TheologyCatalog: Decodable {
    struct Book: Decodable, Identifiable { let title: String; let url: String; let type: String; var id: String { url } }
    let fathers: [Book]; let andemta: [Book]
}
struct TheologyNative: View {
    let fathers: Bool
    @State private var books: [TheologyCatalog.Book] = []
    @State private var error = ""
    @State private var query = ""
    var body: some View {
        List {
            Text("Traditional commentary and Church Fathers. Abraham Sisay — digitization. Edition and redistribution review pending.").font(.footnote)
            if !error.isEmpty { Text(error) }
            ForEach(books.filter { query.isEmpty || $0.title.localizedCaseInsensitiveContains(query) }) { book in
                NavigationLink(book.title) { TheologyReader(book: book) }
            }
        }.searchable(text: $query).navigationTitle(fathers ? "ሃይማኖተ አበው" : "አንድምታ")
        .task {
            do { let catalog = try LocalContent.load("heritage/theology.json", as: TheologyCatalog.self); books = fathers ? catalog.fathers : catalog.andemta }
            catch { self.error = error.localizedDescription }
        }
    }
}
struct TheologyReader: View {
    struct Passage { let label: String; let gez: String; let am: String }
    struct Chapter { let title: String; let passages: [Passage] }
    let book: TheologyCatalog.Book
    @State private var chapters: [Chapter] = []
    @State private var index = 0
    @State private var language = "Both"
    @State private var query = ""
    @State private var status = "Loading source…"
    @State private var raw: Data?
    @State private var downloaded = false
    @State private var credits = ""
    @AppStorage("readerScale") private var scale = 1.0
    var body: some View {
        VStack {
            if chapters.indices.contains(index) {
                Picker("Chapter", selection: $index) { ForEach(chapters.indices, id: \.self) { i in Text(chapters[i].title).tag(i) } }.pickerStyle(.menu)
                Picker("Language", selection: $language) { ForEach(["Both","ግዕዝ","አማርኛ"], id: \.self) { Text($0) } }.pickerStyle(.segmented).padding(.horizontal)
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 16) {
                        let entries = chapters[index].passages.filter { query.isEmpty || ($0.label + $0.gez + $0.am).localizedCaseInsensitiveContains(query) }
                        ForEach(entries.indices, id: \.self) { i in
                            Text(entries[i].label).font(.caption).foregroundStyle(.secondary)
                            if language != "አማርኛ" { Text(entries[i].gez).font(.system(size: 18 * scale)) }
                            if language != "ግዕዝ" { Text(entries[i].am).font(.system(size: 18 * scale)) }
                        }
                    }.padding().textSelection(.enabled)
                }.id(index)
                HStack { Button("Previous") { index -= 1 }.disabled(index == 0); Spacer(); Button("Next") { index += 1 }.disabled(index + 1 >= chapters.count) }.padding(.horizontal)
            }
            Text(status).font(.caption).padding(.horizontal)
            HStack {
                if let raw, !downloaded { Button("Save offline") { do { try raw.write(to: HeritageCache.file(book.url), options: .atomic); downloaded = true; status = "Saved on this device" } catch { status = error.localizedDescription } } }
                if downloaded { Button("Remove download") { do { try FileManager.default.removeItem(at: HeritageCache.file(book.url)); downloaded = false; status = "Local download removed" } catch { status = error.localizedDescription } } }
                if let url = URL(string: book.url) { Link("Original source", destination: url) }
            }.padding()
            if !credits.isEmpty { Text(credits).font(.caption2).padding(.horizontal) }
        }.navigationTitle(book.title).searchable(text: $query).task {
            do {
                let file = try HeritageCache.file(book.url)
                let data: Data
                if FileManager.default.fileExists(atPath: file.path) { data = try Data(contentsOf: file); downloaded = true }
                else { data = try await HeritageCache.fetch(book.url) }
                guard let root = try JSONSerialization.jsonObject(with: data) as? [String:Any] else { throw URLError(.cannotDecodeContentData) }
                chapters = parse(root)
                guard !chapters.isEmpty else { status = "No readable chapters in this edition."; return }
                raw = data
                status = downloaded ? "Offline edition" : "Online source edition"
            } catch { status = "Unable to read source: " + error.localizedDescription }
        }
    }
    func string(_ value: Any?) -> String { if let s = value as? String { return s }; if let n = value as? NSNumber { return n.stringValue }; return "" }
    func parse(_ root: [String:Any]) -> [Chapter] {
        var result: [Chapter] = []
        if book.type == "fathers" {
            credits = string((root["signature"] as? [String:Any])?["copyright"])
            for p in root["parts"] as? [[String:Any]] ?? [] {
                for c in p["chapters"] as? [[String:Any]] ?? [] {
                    let rows = (c["paragraphs"] as? [[String:Any]] ?? []).map { v -> Passage in
                        let text = v["text"] as? [String:Any] ?? [:]
                        return Passage(label: string(v["n"]), gez: string(text["geez"]), am: string(text["am"]))
                    }
                    let name = string((p["title"] as? [String:Any])?["am"])
                    result.append(Chapter(title: (name.isEmpty ? string(p["id"]) : name) + " · " + string(c["number"]), passages: rows))
                }
            }
        } else {
            credits = string((root["meta"] as? [String:Any])?["rights"])
            if let preface = root["preface"] as? String { result.append(Chapter(title: "Introduction", passages: [Passage(label: "", gez: "", am: preface)])) }
            for c in root["chapters"] as? [[String:Any]] ?? [] {
                var rows: [Passage] = []
                for v in c["verses"] as? [[String:Any]] ?? [] {
                    let commentary = v["commentary"] as? [String:Any] ?? [:]
                    for a in commentary["clauses"] as? [[String:Any]] ?? [] {
                        let am = ([string(a["translation"])] + (a["andim"] as? [String] ?? [])).filter { !$0.isEmpty }.joined(separator: "\n")
                        rows.append(Passage(label: "Verse " + string(v["verse"]), gez: string(a["clause_geez"]), am: am))
                    }
                }
                result.append(Chapter(title: "Chapter " + string(c["chapter"]), passages: rows))
            }
        }
        return result.filter { !$0.passages.isEmpty }
    }
}
struct GedlatNative: View {
    struct Book: Identifiable { let title: String; let address: String; let credit: String; var id: String { address } }
    let books = [
        Book(title: "ገድለ ሐዋርያት · Volume I", address: "https://archive.org/details/contendingsofapo01budguoft", credit: "E. A. Wallis Budge, 1899 historical edition"),
        Book(title: "ገድለ ሰማዕታት", address: "https://www.ethiopianorthodox.org/amharic/holybooks/gedele%20semaetat.pdf", credit: "Original Ethiopian Orthodox source edition"),
        Book(title: "ገድለ ተክለ ሃይማኖት · Volume I", address: "https://archive.org/details/gri_33125012259343", credit: "E. A. Wallis Budge, 1906; source reports a missing printed page"),
        Book(title: "ገድለ ተክለ ሃይማኖት · Volume II", address: "https://archive.org/download/gri_33125012259277/gri_33125012259277.pdf", credit: "E. A. Wallis Budge, 1906; Getty Research Institute scan")
    ]
    var body: some View {
        List(books) { b in
            NavigationLink(b.title) {
                List {
                    Text(b.credit)
                    Text("Online source edition. Local availability depends on download and rights.").font(.footnote)
                    if b.address.hasSuffix(".pdf") { NavigationLink("Read source PDF") { DownloadablePDF(title: b.title, address: b.address) } }
                    if let url = URL(string: b.address) { Link("Original source", destination: url) }
                }.navigationTitle(b.title)
            }
        }.navigationTitle("ገድላት")
    }
}
struct DownloadablePDF: View {
    let title: String; let address: String
    @State private var file: URL?
    @State private var status = "Download the source PDF to read offline."
    @State private var loading = false
    var body: some View {
        VStack {
            if let file {
                PDFReader(url: file)
                Button("Remove offline copy", role: .destructive) { do { try FileManager.default.removeItem(at: file); self.file = nil; status = "Removed" } catch { status = error.localizedDescription } }.padding()
            } else {
                Text(status).padding()
                Button(loading ? "Downloading…" : "Download PDF") {
                    loading = true
                    Task {
                        defer { loading = false }
                        do {
                            let data = try await HeritageCache.fetch(address)
                            guard PDFDocument(data: data)?.pageCount ?? 0 > 0 else { throw URLError(.cannotDecodeContentData) }
                            let target = try HeritageCache.file(address)
                            try data.write(to: target, options: .atomic); file = target
                        } catch { status = error.localizedDescription }
                    }
                }.disabled(loading).buttonStyle(.borderedProminent)
            }
        }.navigationTitle(title).task { if let url = try? HeritageCache.file(address), FileManager.default.fileExists(atPath: url.path), PDFDocument(url: url) != nil { file = url } }
    }
}
struct ReferenceNative: View {
    struct Catalog: Decodable { struct Book: Decodable, Identifiable { let id: String; let title: String; let author: String?; let pdfPath: String }; let books: [Book] }
    @State private var books: [Catalog.Book] = []
    @State private var query = ""
    @State private var error = ""
    var body: some View {
        List {
            Text("Original reference editions; publication rights require review.").font(.footnote)
            if !error.isEmpty { Text(error) }
            ForEach(books.filter { query.isEmpty || ($0.title + ($0.author ?? "")).localizedCaseInsensitiveContains(query) }) { b in
                NavigationLink {
                    VStack {
                        Text(b.author ?? "Author not specified").font(.caption)
                        if let root = LocalContent.root {
                            let url = root.appendingPathComponent("references").appendingPathComponent(b.pdfPath)
                            if FileManager.default.fileExists(atPath: url.path), PDFDocument(url: url) != nil { PDFReader(url: url) }
                            else { Text("Local PDF unavailable.").padding() }
                        }
                    }.navigationTitle(b.title)
                } label: { VStack(alignment: .leading) { Text(b.title); Text(b.author ?? "").font(.caption) } }
            }
        }.searchable(text: $query).navigationTitle("Reference library").task {
            do { books = try LocalContent.load("references/publication.json", as: Catalog.self).books } catch { self.error = error.localizedDescription }
        }
    }
}
