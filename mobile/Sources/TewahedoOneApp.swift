import SwiftUI
import PDFKit
import CryptoKit
import UserNotifications

@main struct TewahedoOneApp: App {
    var body: some Scene {
        WindowGroup { RootView().tint(Color(red: 0.42, green: 0.32, blue: 0.12)) }
    }
}

enum Destination: String, CaseIterable, Identifiable {
    case home, bible, prayers, melkiat, mahlet, library, saved, settings, explore
    var id: String { rawValue }
    var title: String {
        switch self {
        case .home: return "Home · ዋና"
        case .bible: return "Bible · መጽሐፍ ቅዱስ"
        case .prayers: return "Prayers · ጸሎት"
        case .melkiat: return "Melkiat · መልክአት"
        case .mahlet: return "Mahlet · ማኅሌት"
        case .library: return "Library · መጻሕፍት"
        case .saved: return "Saved · ዕልባቶች"
        case .settings: return "Settings · ቅንብር"
        case .explore: return "Explore · ተጨማሪ"
        }
    }
    var icon: String {
        switch self {
        case .home: return "house"
        case .bible: return "book"
        case .prayers: return "sunrise"
        case .melkiat: return "text.book.closed"
        case .mahlet: return "music.note"
        case .library: return "books.vertical"
        case .saved: return "bookmark"
        case .settings: return "gearshape"
        case .explore: return "square.grid.2x2"
        }
    }
}

struct RootView: View {
    @Environment(\.horizontalSizeClass) var sizeClass
    @State private var selection: Destination? = .home
    @AppStorage("appearance") private var appearance = "system"
    var body: some View {
        Group {
            if sizeClass == .regular {
                NavigationSplitView {
                    List(Destination.allCases, selection: $selection) { item in
                        Label(item.title, systemImage: item.icon).tag(item)
                    }.navigationTitle("Tewahedo One")
                } detail: {
                    NavigationStack { screen(selection ?? .home) }.id(selection)
                }
            } else {
                TabView {
                    NavigationStack { HomeView() }.tabItem { Label("Home", systemImage: "house") }
                    NavigationStack { BibleList() }.tabItem { Label("Bible", systemImage: "book") }
                    NavigationStack { PrayerView() }.tabItem { Label("Prayers", systemImage: "sunrise") }
                    NavigationStack { PDFLibrary(mahletOnly: false) }.tabItem { Label("Library", systemImage: "books.vertical") }
                    NavigationStack { List {
                        ForEach([Destination.melkiat,.mahlet,.saved,.settings,.explore]) { item in
                            NavigationLink { screen(item) } label: { Label(item.title, systemImage: item.icon) }
                        }
                    }.navigationTitle("More · ተጨማሪ") }.tabItem { Label("More", systemImage: "ellipsis") }
                }
            }
        }.preferredColorScheme(appearance == "dark" ? .dark : appearance == "light" ? .light : nil)
    }
    @ViewBuilder func screen(_ item: Destination) -> some View {
        switch item {
        case .home: HomeView()
        case .bible: BibleList()
        case .prayers: PrayerView()
        case .melkiat: MelkiatView()
        case .mahlet: MahletNative()
        case .library: PDFLibrary(mahletOnly: false)
        case .saved: SavedView()
        case .settings: SettingsView()
        case .explore: ModuleList()
        }
    }
}

struct HomeView: View {
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 10) {
                    Image(systemName: "cross").font(.largeTitle)
                    Text("እንኳን ደኅና መጡ").font(.title.bold())
                    Text("Your spiritual companion").font(.headline)
                    Text(Date.now, style: .date)
                }.frame(maxWidth: .infinity, alignment: .leading).padding(24)
                 .foregroundStyle(Color(red: 0.96, green: 0.89, blue: 0.73))
                 .background(Color(red: 0.13, green: 0.27, blue: 0.21), in: RoundedRectangle(cornerRadius: 22))
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 150))], spacing: 12) {
                    tile("Bible · መጽሐፍ ቅዱስ", "book") { BibleList() }
                    tile("Prayers · ጸሎት", "sunrise") { PrayerView() }
                    tile("Melkiat · መልክአት", "text.book.closed") { MelkiatView() }
                    tile("Mahlet · ማኅሌት", "music.note") { MahletNative() }
                    tile("Church Directory · አብያተ ክርስቲያናት", "building.2") { ChurchDirectoryView() }
                    tile("Explore · ተጨማሪ", "square.grid.2x2") { ModuleList() }
                    tile("Library · መጻሕፍት", "books.vertical") { PDFLibrary(mahletOnly: false) }
                    tile("Saved · ዕልባቶች", "bookmark") { SavedView() }
                }
                Text("© 2026 Ezra Bizuneh, Dn.").font(.footnote).foregroundStyle(.secondary)
            }.padding()
        }.navigationTitle("Tewahedo One")
    }
    func tile<V: View>(_ title: String, _ icon: String, @ViewBuilder content: () -> V) -> some View {
        NavigationLink(destination: content()) {
            VStack(alignment: .leading, spacing: 12) {
                Image(systemName: icon).font(.title2)
                Text(title).font(.headline).foregroundStyle(.primary)
            }.frame(maxWidth: .infinity, minHeight: 100, alignment: .leading).padding(14)
                .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
        }.buttonStyle(.plain)
    }
}

enum LocalContent {
    static var root: URL? { Bundle.main.resourceURL?.appendingPathComponent("content", isDirectory: true) }
    static func load<T: Decodable>(_ path: String, as type: T.Type) throws -> T {
        guard let url = root?.appendingPathComponent(path) else { throw CocoaError(.fileNoSuchFile) }
        return try JSONDecoder().decode(type, from: Data(contentsOf: url))
    }
}
struct BibleBook: Codable, Identifiable, Hashable {
    let id: String
    let name: String
    let amharic_name: String
    let testament: String
    let file: String
}
struct BibleData: Decodable { let chapters: [Chapter] }
struct Chapter: Decodable { let chapter: Int; let verses: [String:String] }
struct BibleList: View {
    @State private var books: [BibleBook] = []
    @State private var query = ""
    @State private var error = ""
    var body: some View {
        List {
            if !error.isEmpty { Text(error).foregroundStyle(.secondary) }
            ForEach(books.filter { query.isEmpty || ($0.name + " " + $0.amharic_name).localizedCaseInsensitiveContains(query) }) { book in
                NavigationLink { BibleReader(book: book) } label: {
                    VStack(alignment: .leading) { Text(book.amharic_name).font(.headline); Text(book.name).font(.subheadline).foregroundStyle(.secondary) }
                }
            }
        }.navigationTitle("Bible · መጽሐፍ ቅዱስ").searchable(text: $query)
        .task { do { books = try LocalContent.load("bible/all_books.json", as: [BibleBook].self) } catch { self.error = "Bible catalog unavailable: " + error.localizedDescription } }
    }
}
struct BibleReader: View {
    let book: BibleBook
    var initialChapter: Int = 1
    @State private var chapters: [Chapter] = []
    @State private var index = 0
    @State private var query = ""
    @State private var error = ""
    @AppStorage("savedChapters") private var saved = ""
    @AppStorage("readerScale") private var scale = 1.0
    var body: some View {
        VStack {
            if chapters.indices.contains(index) {
                Picker("Chapter", selection: $index) {
                    ForEach(chapters.indices, id: \.self) { i in Text("Chapter \(chapters[i].chapter)").tag(i) }
                }.pickerStyle(.menu)
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 16) {
                        ForEach(chapters[index].verses.keys.sorted { (Int($0) ?? 0) < (Int($1) ?? 0) }.filter { query.isEmpty || (chapters[index].verses[$0] ?? "").localizedCaseInsensitiveContains(query) }, id: \.self) { key in
                            Text(key + "  " + (chapters[index].verses[key] ?? "")).font(.body).scaleEffect(1, anchor: .leading).font(.system(size: 18 * scale)).textSelection(.enabled)
                        }
                    }.padding()
                }.id(index)
                HStack {
                    Button("Previous") { index -= 1 }.disabled(index == 0)
                    Spacer()
                    Button("Next") { index += 1 }.disabled(index + 1 >= chapters.count)
                }.padding()
            } else { Text(error.isEmpty ? "No chapters available" : error).padding() }
        }.navigationTitle(book.amharic_name).searchable(text: $query, prompt: "Search this chapter")
        .toolbar { Button {
            guard chapters.indices.contains(index) else { return }
            let key = book.id + ":" + String(chapters[index].chapter)
            var set = Set(saved.split(separator: "|").map(String.init))
            if set.contains(key) { set.remove(key) } else { set.insert(key) }
            saved = set.sorted().joined(separator: "|")
        } label: { Image(systemName: chapters.indices.contains(index) && saved.split(separator: "|").contains(Substring(book.id + ":" + String(chapters[index].chapter))) ? "bookmark.fill" : "bookmark") }.accessibilityLabel("Toggle chapter bookmark") }
        .task { do { chapters = try LocalContent.load("bible/" + book.file, as: BibleData.self).chapters; index = chapters.firstIndex { $0.chapter == initialChapter } ?? 0 } catch { self.error = error.localizedDescription } }
    }
}
struct PrayerPack: Decodable {
    struct Section: Decodable { let section: Int; let text: [String:String] }
    let sections: [Section]
    let source: String?
}
struct PrayerView: View {
    @State private var pack: PrayerPack?
    @State private var language = "gez"
    @State private var error = ""
    @AppStorage("readerScale") private var scale = 1.0
    var body: some View {
        VStack {
            NavigationLink("ውዳሴ ማርያም · Praise of Mary") { WudaseWeekNative() }.padding(.horizontal)
            Picker("Language", selection: $language) {
                Text("ግዕዝ").tag("gez"); Text("አማርኛ").tag("am"); Text("English").tag("en")
            }.pickerStyle(.segmented).padding()
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 20) {
                    if let pack {
                        ForEach(pack.sections.indices, id: \.self) { i in
                            Text(String(pack.sections[i].section)).font(.caption).foregroundStyle(.secondary)
                            Text(pack.sections[i].text[language] ?? "Translation unavailable").font(.system(size: 19 * scale)).textSelection(.enabled)
                        }
                        if let source = pack.source, let url = URL(string: source) { Link("Original source", destination: url) }
                    } else { Text(error.isEmpty ? "Loading prayer…" : error) }
                }.padding()
            }
        }.navigationTitle("ጸሎት ዘዘወትር").task { do { pack = try LocalContent.load("prayers/daily.json", as: PrayerPack.self) } catch { self.error = error.localizedDescription } }
    }
}
struct MelkiatPack: Decodable {
    struct Entry: Decodable, Identifiable {
        struct Section: Decodable { let number: String; let lines: [String] }
        let id: String; let title: String; let subject: String; let sections: [Section]
    }
    let entries: [Entry]; let attribution: String; let license: String; let licenseUrl: String; let changes: String
}
struct MelkiatView: View {
    @State private var pack: MelkiatPack?
    @State private var query = ""
    @State private var error = ""
    var body: some View {
        List {
            if let pack {
                Section("Source transcriptions · completeness varies") {
                    ForEach(pack.entries.filter { query.isEmpty || ($0.title + " " + $0.subject + " " + $0.id).localizedCaseInsensitiveContains(query) }) { entry in
                        NavigationLink {
                            ScrollView { LazyVStack(alignment: .leading, spacing: 16) {
                                ForEach(entry.sections.indices, id: \.self) { i in
                                    Text(entry.sections[i].number).font(.caption)
                                    Text(entry.sections[i].lines.joined(separator: "\n")).textSelection(.enabled)
                                }
                                Text(pack.attribution + " · " + pack.changes).font(.footnote)
                                if let url = URL(string: pack.licenseUrl) { Link(pack.license, destination: url) }
                            }.padding() }.navigationTitle(entry.title)
                        } label: { Text(entry.title + " · CAe " + entry.id) }
                    }
                }
            } else { Text(error.isEmpty ? "Loading…" : error) }
        }.navigationTitle("መልክአት").searchable(text: $query)
        .task { do { pack = try LocalContent.load("prayers/melkiat/open-collection.json", as: MelkiatPack.self) } catch { self.error = error.localizedDescription } }
    }
}
struct PDFLibrary: View {
    let mahletOnly: Bool
    @State private var files: [URL] = []
    @State private var query = ""
    var body: some View {
        List {
            if files.isEmpty { Text("No matching bundled PDFs. Content must be reviewed and added before release.") }
            ForEach(files.filter { query.isEmpty || $0.lastPathComponent.localizedCaseInsensitiveContains(query) }, id: \.self) { url in
                NavigationLink { PDFReader(url: url) } label: {
                    Label(url.deletingPathExtension().lastPathComponent, systemImage: "doc.richtext")
                }
            }
        }.navigationTitle(mahletOnly ? "ማኅሌት" : "Library · መጻሕፍት").searchable(text: $query)
        .task {
            guard let root = LocalContent.root, let iterator = FileManager.default.enumerator(at: root, includingPropertiesForKeys: nil) else { return }
            files = iterator.compactMap { $0 as? URL }.filter { url in
                url.pathExtension.lowercased() == "pdf" && (!mahletOnly || ["mahlet","mahelet","mahlete","ማኅሌ","ማሕሌ"].contains { url.path.lowercased().contains($0) })
            }.sorted { $0.lastPathComponent < $1.lastPathComponent }
        }
    }
}
struct PDFReader: UIViewRepresentable {
    let url: URL
    var progressKey: String {
        let identity: String
        if let root = LocalContent.root, url.path.hasPrefix(root.path + "/") { identity = String(url.path.dropFirst(root.path.count + 1)) }
        else { identity = url.lastPathComponent }
        return "pdf.progress." + SHA256.hash(data: Data(identity.utf8)).map { String(format: "%02x", $0) }.joined()
    }
    final class Coordinator {
        var observer: NSObjectProtocol?
        deinit { if let observer { NotificationCenter.default.removeObserver(observer) } }
    }
    func makeCoordinator() -> Coordinator { Coordinator() }
    func makeUIView(context: Context) -> PDFView {
        let view = PDFView()
        view.autoScales = true
        view.displayMode = .singlePageContinuous
        view.document = PDFDocument(url: url)
        let key = progressKey
        if let page = view.document?.page(at: UserDefaults.standard.integer(forKey: key)) { view.go(to: page) }
        context.coordinator.observer = NotificationCenter.default.addObserver(forName: .PDFViewPageChanged, object: view, queue: .main) { [weak view] _ in
            guard let view, let page = view.currentPage, let document = view.document else { return }
            UserDefaults.standard.set(document.index(for: page), forKey: key)
        }
        return view
    }
    func updateUIView(_ view: PDFView, context: Context) {}
    static func dismantleUIView(_ view: PDFView, coordinator: Coordinator) {
        if let observer = coordinator.observer { NotificationCenter.default.removeObserver(observer); coordinator.observer = nil }
    }
}
struct SavedView: View {
    @AppStorage("savedChapters") private var saved = ""
    @State private var books: [BibleBook] = []
    var body: some View {
        List {
            if saved.isEmpty { Text("No saved chapters yet.") }
            ForEach(saved.split(separator: "|").map(String.init), id: \.self) { key in
                let parts = key.split(separator: ":")
                if parts.count == 2, let book = books.first(where: { $0.id == String(parts[0]) }), let chapter = Int(parts[1]) {
                    NavigationLink(book.amharic_name + " · " + String(chapter)) { BibleReader(book: book, initialChapter: chapter) }
                } else { Text(key) }
            }.onDelete { offsets in
                var values = saved.split(separator: "|").map(String.init)
                values.remove(atOffsets: offsets); saved = values.joined(separator: "|")
            }
        }.navigationTitle("Saved chapters").task { books = (try? LocalContent.load("bible/all_books.json", as: [BibleBook].self)) ?? [] }
    }
}
struct SettingsView: View {
    @AppStorage("appearance") private var appearance = "system"
    @AppStorage("readerScale") private var scale = 1.0
    @State private var notice = ""
    var body: some View {
        Form {
            Picker("Appearance", selection: $appearance) { Text("System").tag("system"); Text("Light").tag("light"); Text("Dark").tag("dark") }
            Section("Reader text size") { Slider(value: $scale, in: 0.8...1.7) }
            Section("Prayer reminder") {
                Button("Enable daily 7 AM reminder") {
                    Task {
                        do {
                            let center = UNUserNotificationCenter.current()
                            guard try await center.requestAuthorization(options: [.alert,.sound]) else { notice = "Permission not granted"; return }
                            let content = UNMutableNotificationContent()
                            content.title = "Tewahedo One"; content.body = "Take a moment for prayer · ጸሎት"
                            let trigger = UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: 7, minute: 0), repeats: true)
                            try await center.add(UNNotificationRequest(identifier: "daily-prayer", content: content, trigger: trigger))
                            notice = "Daily reminder scheduled"
                        } catch { notice = error.localizedDescription }
                    }
                }
                Button("Disable reminder") { UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["daily-prayer"]); notice = "Reminder disabled" }
                Text(notice).font(.footnote)
            }
            Section("About") { Text("Tewahedo One · ተዋሕዶ ዋን"); Text("Developed by Ezra Bizuneh, Dn."); Text("Third-party content retains its original authorship and licenses.") }
        }.navigationTitle("Settings")
    }
}
