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

struct FidelNativeAudio: View {
    let clips: [CoursePack.Recording]
    @State private var player: AVPlayer?
    @State private var playingWord = ""
    var body: some View {
        List {
            Text("Human-recorded vocabulary. Internet connection required. Full letter recordings are not yet available.").font(.footnote)
            ForEach(clips.indices, id: \.self) { i in
                let clip = clips[i]
                VStack(alignment: .leading, spacing: 8) {
                    Text(clip.word).font(.largeTitle)
                    Button("Play recording") {
                        guard let url = URL(string: clip.url), url.scheme == "https", url.host == "commons.wikimedia.org" else { return }
                        player?.pause(); let p = AVPlayer(url: url); player = p; playingWord = clip.word; p.play()
                    }
                    Text(clip.author + " / Lingua Libre · " + clip.license + " · unmodified").font(.caption)
                    Text(clip.source).font(.caption2).textSelection(.enabled)
                    Text("https://creativecommons.org/licenses/by-sa/4.0/").font(.caption2).textSelection(.enabled)
                }
            }
            if !playingWord.isEmpty { Button("Stop") { player?.pause(); playingWord = "" } }
        }.navigationTitle("Pronunciation").onDisappear { player?.pause() }
    }
}
