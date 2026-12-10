import SwiftUI
struct OpenBibleStoriesNative: View {
    struct Pack: Decodable {
        struct Story: Decodable, Identifiable { let id: String; let title: String; let text: String }
        let language: String; let source: String; let license: String; let attribution: String; let stories: [Story]
    }
    let language: String
    @State private var pack: Pack?
    var body: some View {
        List {
            if let pack {
                Text(pack.attribution).font(.caption)
                ForEach(pack.stories) { story in
                    NavigationLink(story.id + " · " + story.title) {
                        ScrollView {
                            VStack(alignment: .leading, spacing: 16) {
                                Text(story.title).font(.title2)
                                Text(story.text).textSelection(.enabled)
                                Text(pack.attribution).font(.caption)
                                Text(pack.license + " · " + pack.source).font(.caption).textSelection(.enabled)
                            }.padding()
                        }.navigationTitle(story.id)
                    }
                }
            } else { Text("Local story import is not available yet.") }
        }.navigationTitle(language == "om" ? "Afaan Oromoo" : "ትግርኛ")
        .task {
            let loaded = try? LocalContent.load("religious-languages/obs-" + language + ".json", as: Pack.self)
            if loaded?.language == language && loaded?.stories.count == 50 { pack = loaded }
        }
    }
}
