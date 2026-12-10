import SwiftUI
struct LanguageResourcesNative: View {
    struct Pack: Decodable {
        struct Entry: Decodable, Identifiable {
            let id: String; let language: String; let name: String; let category: String; let title: String; let source: String; let rights: String; let status: String
        }
        let entries: [Entry]; let notice: String
    }
    @State private var pack: Pack?
    @State private var query = ""
    @State private var category = "all"
    private var results: [Pack.Entry] {
        (pack?.entries ?? []).filter { item in
            (category == "all" || item.category == category) &&
            (query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || [item.language,item.name,item.title,item.category].joined(separator: " ").localizedCaseInsensitiveContains(query))
        }
    }
    var body: some View {
        List {
            Section {
                Picker("Category", selection: $category) {
                    ForEach(["all","learning","reading","speech","dictionary","bible","prayer","religious"], id: \.self) { Text($0.capitalized).tag($0) }
                }
                Text("\(results.count) source records").font(.caption)
            }
            ForEach(results) { item in
                VStack(alignment: .leading, spacing: 6) {
                    Text(item.title).font(.headline)
                    Text(item.name + " · " + item.category).font(.subheadline)
                    Text(item.rights).font(.caption)
                    Text("Catalog only — in-app import pending").font(.caption).foregroundStyle(.secondary)
                    DisclosureGroup("Source attribution") {
                        Text(item.source).font(.caption).textSelection(.enabled)
                    }
                }
            }
            if let pack { Text(pack.notice).font(.caption) }
            else { Text("Resource catalog unavailable").foregroundStyle(.secondary) }
        }.navigationTitle("Language resources").searchable(text: $query, prompt: "Search language or title")
        .task { pack = try? LocalContent.load("courses/language-resources.json", as: Pack.self) }
    }
}
