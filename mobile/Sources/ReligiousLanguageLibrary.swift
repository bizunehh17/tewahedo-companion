import SwiftUI

struct ReligiousLanguageLibrary: View {
    struct Catalog: Decodable {
        struct Edition: Decodable, Identifiable {
            let id: String; let language: String; let title: String; let scope: String
            let copyright: String; let license: String; let source: String; let status: String
        }
        struct Reading: Decodable, Identifiable {
            let id: String; let language: String; let category: String; let title: String
            let text: String; let english: String; let references: [String]; let review: String
        }
        let notice: String
        let editions: [Edition]
        let readings: [Reading]
    }
    @State private var catalog: Catalog?
    @State private var language = "All languages"
    private var languages: [String] {
        guard let catalog else { return ["All languages"] }
        return ["All languages"] + Set(catalog.editions.map(\.language) + catalog.readings.map(\.language)).sorted()
    }
    private var editions: [Catalog.Edition] {
        (catalog?.editions ?? []).filter { language == "All languages" || $0.language == language }
    }
    private var readings: [Catalog.Reading] {
        (catalog?.readings ?? []).filter { language == "All languages" || $0.language == language }
    }
    var body: some View {
        List {
            if let catalog { Text(catalog.notice).font(.caption) }
            Picker("Language", selection: $language) {
                ForEach(languages, id: \.self) { Text($0).tag($0) }
            }
            Section("Bible stories") {
                NavigationLink("Afaan Oromoo · Bible stories") { OpenBibleStoriesNative(language: "om") }
                NavigationLink("ትግርኛ · Bible stories") { OpenBibleStoriesNative(language: "ti") }
            }
            Section("Scripture editions") {
                ForEach(editions) { edition in
                    ReligiousEditionRow(edition: edition)
                }
            }
            Section("Prayers and faith studies") {
                ForEach(readings) { reading in
                    NavigationLink(reading.title) {
                        ReligiousReadingDetail(reading: reading)
                    }
                }
            }
        }.navigationTitle("Multilingual religious library")
         .task { catalog = try? LocalContent.load("courses/religious-languages.json", as: Catalog.self) }
    }
}

private struct ReligiousChapterIndex: Decodable {
    struct Chapter: Decodable, Identifiable {
        let name: String; let path: String
        var id: String { path }
    }
    let id: String
    let copyright: String
    let copyrightSource: String
    let format: String
    let chapters: [Chapter]
}
private struct ReligiousEditionRow: View {
    let edition: ReligiousLanguageLibrary.Catalog.Edition
    @State private var index: ReligiousChapterIndex?
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(edition.title).font(.headline)
            Text(edition.language + " · " + edition.scope).font(.caption)
            Text(edition.copyright + " · " + edition.license).font(.caption)
            if let index, !index.chapters.isEmpty {
                NavigationLink("Read \(index.chapters.count) chapter files") {
                    ReligiousChapterList(edition: edition, index: index)
                }
            } else {
                Text(edition.status == "review-required" ? "Rights review required" : "Local import not yet available").font(.caption).foregroundStyle(.secondary)
            }
        }.task {
            guard edition.status != "review-required" else { return }
            let loaded = try? LocalContent.load("religious-languages/" + edition.id + "/index.json", as: ReligiousChapterIndex.self)
            if loaded?.id == edition.id { index = loaded }
        }
    }
}
private struct ReligiousChapterList: View {
    let edition: ReligiousLanguageLibrary.Catalog.Edition
    let index: ReligiousChapterIndex
    var body: some View {
        List {
            Text(index.format).font(.caption)
            DisclosureGroup("Copyright and attribution") {
                Text(index.copyright).textSelection(.enabled)
                Text(index.copyrightSource).font(.caption).textSelection(.enabled)
            }
            ForEach(index.chapters) { chapter in
                NavigationLink(chapter.name) {
                    ReligiousChapterDetail(editionID: edition.id, chapter: chapter)
                }
            }
        }.navigationTitle(edition.title)
    }
}
private struct ReligiousChapterDetail: View {
    struct Content: Decodable { let text: String }
    let editionID: String
    let chapter: ReligiousChapterIndex.Chapter
    @State private var text = "Chapter unavailable"
    var body: some View {
        NativeText(title: chapter.name, bodyText: text)
            .task {
                guard chapter.path.range(of: #"^chapter-\d{4,6}\.json$"#, options: .regularExpression) != nil else { return }
                if let data = try? LocalContent.load("religious-languages/" + editionID + "/" + chapter.path, as: Content.self) {
                    text = data.text
                }
            }
    }
}
private struct ReligiousReadingDetail: View {
    let reading: ReligiousLanguageLibrary.Catalog.Reading
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text(reading.language).font(.caption)
                Text(reading.text).font(.title3).textSelection(.enabled)
                Text("English meaning").font(.headline)
                Text(reading.english).textSelection(.enabled)
                Text("Study references: " + reading.references.joined(separator: "; "))
                Text(reading.review).font(.caption).foregroundStyle(.secondary)
            }.padding()
        }.navigationTitle(reading.title)
    }
}
