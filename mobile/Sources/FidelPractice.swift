import SwiftUI
import AVKit

struct FidelNativeQuiz: View {
    let families: [CoursePack.Family]
    struct Question { let base: String; let order: Int; let answer: String; let options: [String] }
    @State private var questions: [Question] = []
    @State private var index = 0
    @State private var score = 0
    @State private var selected: String?
    var body: some View {
        VStack(spacing: 20) {
            if questions.indices.contains(index) {
                let q = questions[index]
                Text("Question \(index + 1) of \(questions.count)")
                Text("Choose order \(q.order) of \(q.base)").font(.title2)
                ForEach(q.options, id: \.self) { option in
                    Button(option) { selected = option; if option == q.answer { score += 1 } }
                        .font(.largeTitle).buttonStyle(.bordered).disabled(selected != nil)
                }
                if let selected {
                    Text(selected == q.answer ? "Correct · ትክክል" : "Correct answer: " + q.answer)
                    Button("Next") { index += 1; self.selected = nil }.buttonStyle(.borderedProminent)
                }
            } else {
                Text(questions.isEmpty ? "No questions available" : "Score: \(score) / \(questions.count)")
                Button("Start again", action: restart)
            }
        }.padding().navigationTitle("Fidel quiz").onAppear { if questions.isEmpty { restart() } }
    }
    func restart() {
        var pool: [Question] = []
        for f in families {
            for (i, glyph) in f.forms.enumerated() {
                let options = ([glyph] + Array(f.forms.filter { $0 != glyph }.shuffled().prefix(3))).shuffled()
                pool.append(Question(base: f.base, order: i + 1, answer: glyph, options: options))
            }
        }
        questions = Array(pool.shuffled().prefix(10)); index = 0; score = 0; selected = nil
    }
}

struct FidelNativeTrace: View {
    let glyphs: [String]
    @State private var index = 0
    @State private var strokes: [[CGPoint]] = []
    @State private var current: [CGPoint] = []
    var body: some View {
        VStack(spacing: 16) {
            Text("Trace the pale letter with your finger or Apple Pencil. Freehand practice, not stroke-order grading.").font(.footnote)
            if glyphs.indices.contains(index) {
                Picker("Letter", selection: $index) {
                    ForEach(glyphs.indices, id: \.self) { i in Text(glyphs[i]).tag(i) }
                }.pickerStyle(.menu)
                GeometryReader { geo in
                    ZStack {
                        Color.white
                        Text(glyphs[index]).font(.system(size: min(geo.size.width, geo.size.height) * 0.65)).foregroundStyle(Color.gray.opacity(0.35))
                        Canvas { context, size in
                            for points in strokes + [current] {
                                guard let first = points.first else { continue }
                                var p = Path(); p.move(to: first)
                                for point in points.dropFirst() { p.addLine(to: point) }
                                context.stroke(p, with: .color(.blue), style: StrokeStyle(lineWidth: 5, lineCap: .round, lineJoin: .round))
                            }
                        }
                    }.clipShape(RoundedRectangle(cornerRadius: 12))
                    .gesture(DragGesture(minimumDistance: 0).onChanged { current.append($0.location) }.onEnded { _ in if !current.isEmpty { strokes.append(current) }; current = [] })
                }.aspectRatio(1, contentMode: .fit)
                HStack {
                    Button("Previous") { index = (index + glyphs.count - 1) % glyphs.count }
                    Button("Clear") { strokes = []; current = [] }
                    Button("Next") { index = (index + 1) % glyphs.count }
                }.buttonStyle(.bordered)
            }
        }.padding().navigationTitle("ፊደል ጻፍ").onChange(of: index) { _, _ in strokes = []; current = [] }
    }
}

private func fidelRecordingURL(_ clip: CoursePack.Recording) -> URL? {
    guard clip.approved else { return nil }
    if let file = clip.offlineFile, file.range(of: #"^audio/fidel/[a-zA-Z0-9_.-]+\.(wav|mp3|m4a|ogg)$"#, options: .regularExpression) != nil,
       let root = Bundle.main.resourceURL {
        let local = root.appendingPathComponent("content").appendingPathComponent(file)
        if FileManager.default.fileExists(atPath: local.path) { return local }
    }
    guard let raw = clip.url, let url = URL(string: raw), url.scheme == "https",
          ["commons.wikimedia.org", "upload.wikimedia.org"].contains(url.host ?? "") else { return nil }
    return url
}

struct FidelNativeAudio: View {
    let clips: [CoursePack.Recording]
    let letters: [CoursePack.Recording]
    let attribution: String
    let policy: String
    let review: String
    @State private var selected = ""
    @State private var player: AVPlayer?
    @State private var repeatPlayback = false
    @State private var playing = ""
    private var available: [CoursePack.Recording] { letters.filter { fidelRecordingURL($0) != nil } }
    var body: some View {
        List {
            Section("Individual pronunciation") {
                Text("\(available.count) / \(letters.count) letter recordings available")
                Picker("Character", selection: $selected) {
                    ForEach(letters.indices, id: \.self) { i in Text(letters[i].label).tag(letters[i].label) }
                }
                if let clip = letters.first(where: { $0.label == selected }) {
                    Text(clip.label).font(.largeTitle)
                    if fidelRecordingURL(clip) != nil { Button("Play pronunciation") { play(clip) } }
                    else { Text("Recording awaiting permission or upload").font(.footnote) }
                }
                Toggle("Repeat playback", isOn: $repeatPlayback)
                Button("Stop") { player?.pause(); playing = "" }
            }
            Section("Listening practice") {
                NavigationLink("Listening quiz") { FidelListeningQuiz(pool: available.count >= 2 ? available : clips.filter { fidelRecordingURL($0) != nil }) }
            }
            Section("Vocabulary recordings") {
                ForEach(clips.indices, id: \.self) { i in
                    let clip = clips[i]
                    if fidelRecordingURL(clip) != nil {
                        Button { play(clip) } label: { Text(clip.label).font(.title2) }
                    }
                }
            }
            Section("Copyright, licenses & acknowledgments · የቅጂ መብት") {
                Text(attribution); Text(policy); Text(review)
                ForEach((clips + letters).filter { $0.approved }, id: \.label) { clip in
                    VStack(alignment: .leading) {
                        Text(clip.label).font(.headline)
                        Text((clip.author ?? "") + " · " + (clip.license ?? ""))
                        Text(clip.source ?? "").textSelection(.enabled)
                        Text(clip.licenseUrl ?? "").textSelection(.enabled)
                    }.font(.caption)
                }
            }
        }.navigationTitle("Pronunciation")
        .onAppear { if selected.isEmpty { selected = letters.first?.label ?? "" } }
        .onReceive(NotificationCenter.default.publisher(for: .AVPlayerItemDidPlayToEndTime)) { note in
            if repeatPlayback, !playing.isEmpty, let item = note.object as? AVPlayerItem, item === player?.currentItem {
                player?.seek(to: .zero); player?.play()
            }
        }
        .onDisappear { player?.pause(); playing = "" }
    }
    func play(_ clip: CoursePack.Recording) {
        guard let url = fidelRecordingURL(clip) else { return }
        player?.pause(); let p = AVPlayer(url: url); player = p; playing = clip.label; p.play()
    }
}

struct FidelListeningQuiz: View {
    let pool: [CoursePack.Recording]
    @State private var questions: [CoursePack.Recording] = []
    @State private var choices: [String] = []
    @State private var index = 0
    @State private var score = 0
    @State private var selected: String?
    @State private var player: AVPlayer?
    @AppStorage("fidelListeningLastScore") private var lastScore = ""
    var body: some View {
        VStack(spacing: 16) {
            if pool.count < 2 { Text("At least two approved recordings are required.") }
            else if questions.indices.contains(index) {
                let q = questions[index]
                Text("Question \(index + 1) / \(questions.count)")
                Button("Play recording") {
                    if let u = fidelRecordingURL(q) { player?.pause(); player = AVPlayer(url: u); player?.play() }
                }.buttonStyle(.borderedProminent)
                ForEach(choices, id: \.self) { choice in
                    Button(choice) { selected = choice; if choice == q.label { score += 1 } }.font(.largeTitle).disabled(selected != nil)
                }
                if let selected {
                    Text(selected == q.label ? "Correct" : "Correct answer: " + q.label)
                    Button("Next") { player?.pause(); index += 1; self.selected = nil; prepareChoices(); if index == questions.count { lastScore = "\(score)/\(questions.count)" } }
                }
            } else { Text("Score: \(score) / \(questions.count)"); Button("Try again", action: restart) }
        }.padding().navigationTitle("Listening quiz").onAppear { if questions.isEmpty { restart() } }.onDisappear { player?.pause() }
    }
    func restart() { questions = Array(pool.shuffled().prefix(10)); index = 0; score = 0; selected = nil; prepareChoices() }
    func prepareChoices() {
        guard questions.indices.contains(index) else { choices = []; return }
        let answer = questions[index].label
        choices = ([answer] + Array(Set(pool.map { $0.label }.filter { $0 != answer }).shuffled().prefix(3))).shuffled()
    }
}
