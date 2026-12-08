import SwiftUI
import AVKit
import WebKit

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
        let audioURL: String?
        let videoID: String?
        let lyricsAm: String?
        let lyricsEn: String?
        var playable: Bool { audioURL != nil || videoID != nil }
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
    @State private var playableOnly = false
    @State private var failure = ""
    @AppStorage("mezmurFavorites") private var favorites = ""
    var filtered: [MezmurCatalog.Entry] {
        (catalog?.entries ?? []).filter { x in
            (language.isEmpty || x.language == language) &&
            (category.isEmpty || x.category == category) &&
            (!playableOnly || x.playable) &&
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
                Toggle("Playable hymns only", isOn: $playableOnly)
            }
            Section("\(filtered.count) matching hymns") {
                ForEach(filtered) { x in
                    VStack(alignment: .leading, spacing: 8) {
                        Text(x.title).font(.headline)
                        if !x.titleAm.isEmpty && x.titleAm != x.title { Text(x.titleAm) }
                        Text(x.category + " · " + x.categoryAm).font(.caption)
                        Text(x.source).font(.caption).foregroundStyle(.secondary)
                        NavigationLink {
                            MezmurDetail(entry: x)
                        } label: {
                            Label(x.playable ? "Play in Tewahedo One" : "Hymn details", systemImage: x.playable ? "play.circle" : "book")
                        }
                        if !x.playable { Text("Recording not yet available").font(.caption).foregroundStyle(.secondary) }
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

struct MezmurDetail: View {
    let entry: MezmurCatalog.Entry
    @State private var player: AVPlayer?
    @State private var showVideo = false
    @State private var failure = ""
    @State private var observation: NSKeyValueObservation?
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text(entry.title).font(.largeTitle.bold())
                if !entry.titleAm.isEmpty { Text(entry.titleAm).font(.title2) }
                Text(entry.source).foregroundStyle(.secondary)
                if let player {
                    VideoPlayer(player: player).frame(height: 110)
                    HStack {
                        Button("Play", systemImage: "play.fill") { player.play() }
                        Button("Pause", systemImage: "pause.fill") { player.pause() }
                    }.buttonStyle(.bordered)
                } else if let id = entry.videoID, id.range(of: "^[A-Za-z0-9_-]{11}$", options: .regularExpression) != nil {
                    Text("Video streams from YouTube inside this app. Loading contacts YouTube.").font(.footnote)
                    if showVideo {
                        MezmurEmbeddedVideo(id: id).aspectRatio(16.0 / 9.0, contentMode: .fit)
                        Button("Close video") { showVideo = false }
                    } else { Button("Load video") { showVideo = true }.buttonStyle(.borderedProminent) }
                } else {
                    Text("No playable recording available for this entry.")
                }
                if !failure.isEmpty { Text(failure).foregroundStyle(.secondary) }
                if let am = entry.lyricsAm, !am.isEmpty { Text("አማርኛ").font(.headline); Text(am).textSelection(.enabled) }
                if let en = entry.lyricsEn, !en.isEmpty { Text("English").font(.headline); Text(en).textSelection(.enabled) }
                if entry.lyricsAm == nil && entry.lyricsEn == nil { Text("Full lyrics not yet imported.").font(.footnote) }
                DisclosureGroup("Source information") { Text(entry.url).font(.caption).textSelection(.enabled) }
            }.padding()
        }.navigationTitle("መዝሙር")
        .onAppear {
            if let raw = entry.audioURL, let url = URL(string: raw), url.scheme == "https", url.host == "www.ethiopianorthodox.org" {
                let item = AVPlayerItem(url: url)
                player = AVPlayer(playerItem: item)
                observation = item.observe(\.status, options: [.new]) { item, _ in
                    if item.status == .failed {
                        DispatchQueue.main.async { failure = "Audio stream unavailable. Try another hymn." }
                    }
                }
            }
        }.onDisappear { player?.pause(); player = nil; observation = nil; showVideo = false }
    }
}
struct MezmurEmbeddedVideo: UIViewRepresentable {
    let id: String
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        if let url = URL(string: "https://www.youtube-nocookie.com/embed/" + id) {
            view.load(URLRequest(url: url))
        }
        return view
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
    func makeCoordinator() -> Coordinator { Coordinator() }
    class Coordinator: NSObject, WKNavigationDelegate {
        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
            if navigationAction.targetFrame == nil || navigationAction.navigationType == .linkActivated { decisionHandler(.cancel); return }
            let host = url.host ?? ""
            decisionHandler(url.scheme == "https" && (host == "www.youtube-nocookie.com" || host == "www.youtube.com") ? .allow : .cancel)
        }
    }
}
