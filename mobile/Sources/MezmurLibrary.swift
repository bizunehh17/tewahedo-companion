import SwiftUI

struct MezmurCatalog: Decodable {
    struct Entry: Decodable, Identifiable {
        let id: String
        let title: String
        let titleAm: String
        let language: String
        let category: String
        let categoryAm: String
        let source: String
        let url: String
        let kind: String
    }
    let schemaVersion: Int
    let notice: String
    let entries: [Entry]
}
struct MezmurLibraryView: View {
    @State private var catalog: MezmurCatalog?
    @State private var query = ""
    @State private var language = ""
    @State private var category = ""
    @State private var savedOnly = false
    @State private var failure = ""
    @AppStorage("mezmurFavorites") private var favorites = ""
    var filtered: [MezmurCatalog.Entry] {
        (catalog?.entries ?? []).filter { x in
            (language.isEmpty || x.language == language) &&
            (category.isEmpty || x.category == category) &&
            (!savedOnly || favorites.split(separator: "|").contains(Substring(x.id))) &&
            (query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ||
             [x.title,x.titleAm,x.category,x.categoryAm,x.source].joined(separator: " ").localizedCaseInsensitiveContains(query.trimmingCharacters(in: .whitespacesAndNewlines)))
        }
    }
    var body: some View {
        List {
            Section {
                Text("መዝሙር · Mezmur Library").font(.title2.bold())
                if let catalog { Text(catalog.notice).font(.footnote).foregroundStyle(.secondary) }
                Picker("Language · ቋንቋ", selection: $language) {
                    Text("All").tag("")
                    Text("አማርኛ").tag("am")
                    Text("English / translation").tag("en")
                }
                Picker("Category · ምድብ", selection: $category) {
                    Text("All categories").tag("")
                    ForEach(Array(Set((catalog?.entries ?? []).map(\.category))).sorted(), id: \.self) { Text($0).tag($0) }
                }
                Toggle("Saved hymns only", isOn: $savedOnly)
            }
            Section("\(filtered.count) matching hymns") {
                ForEach(filtered) { x in
                    VStack(alignment: .leading, spacing: 8) {
                        Text(x.title).font(.headline)
                        if !x.titleAm.isEmpty && x.titleAm != x.title { Text(x.titleAm) }
                        Text(x.category + " · " + x.categoryAm).font(.caption)
                        Text(x.source).font(.caption).foregroundStyle(.secondary)
                        if let url = URL(string: x.url), url.scheme == "https" {
                            Link(x.kind == "translation-link" ? "Read English translation at source" : "Open original collection", destination: url)
                        }
                        let saved = favorites.split(separator: "|").contains(Substring(x.id))
                        Button(saved ? "Remove favorite" : "Save hymn", systemImage: saved ? "bookmark.fill" : "bookmark") {
                            var ids = Set(favorites.split(separator: "|").map(String.init))
                            if saved { ids.remove(x.id) } else { ids.insert(x.id) }
                            favorites = ids.sorted().joined(separator: "|")
                        }.buttonStyle(.borderless)
                    }.padding(.vertical, 5)
                }
                if filtered.isEmpty { Text(failure.isEmpty ? "No matching hymns" : failure) }
            }
        }.navigationTitle("Mezmur · መዝሙር").searchable(text: $query)
        .task {
            do { catalog = try LocalContent.load("mezmur/catalog.json", as: MezmurCatalog.self) }
            catch { failure = error.localizedDescription }
        }
    }
}
