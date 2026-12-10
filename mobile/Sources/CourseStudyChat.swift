import SwiftUI

struct CourseStudyChat: View {
    let pack: CoursePack
    let initialLesson: Int
    let wholeCourse: Bool
    @State private var lessonIndex = 0
    @State private var query = ""
    @State private var messages: [Message] = []
    struct Message: Identifiable {
        let id = UUID()
        let question: String
        let body: String
        let source: String?
    }
    struct Match {
        let lesson: CoursePack.Lesson
        let passage: String
        let score: Int
    }
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(pack.titleAm).font(.headline)
            NavigationLink("Online EzraGPT (private beta)") {
                EzraOnlineChat(context: ["fidel","ethiopic-numbers","amharic-beginner","geez-foundations"].contains(pack.id) && pack.lessons.indices.contains(lessonIndex) ? pack.title + "\n" + String(pack.lessons[lessonIndex].body.prefix(5500)) : "")
            }
            Text("EzraGPT currently uses offline source lookup, not generative AI. Answers quote the course text. Do not enter private information.").font(.caption).foregroundStyle(.secondary)
            if !pack.lessons.isEmpty {
                Picker("Lesson", selection: $lessonIndex) {
                    ForEach(pack.lessons.indices, id: \.self) { i in
                        Text("Week " + pack.lessons[i].week + " · " + pack.lessons[i].title).tag(i)
                    }
                }.pickerStyle(.menu)
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 14) {
                        if messages.isEmpty { Text("Ask a question about your lesson · ጥያቄዎን ይጻፉ").foregroundStyle(.secondary) }
                        ForEach(messages) { m in
                            VStack(alignment: .leading, spacing: 8) {
                                Text("You · " + m.question).font(.headline)
                                Text(m.body).textSelection(.enabled)
                                if let source = m.source { Text("Source: " + source).font(.caption).foregroundStyle(.secondary) }
                            }.frame(maxWidth: .infinity, alignment: .leading).padding(12).background(.thinMaterial, in: RoundedRectangle(cornerRadius: 12))
                        }
                    }
                }
                HStack {
                    TextField("Ask · ጠይቅ", text: $query, axis: .vertical).textFieldStyle(.roundedBorder).lineLimit(1...4)
                    Button("Send") { ask(query); query = "" }.buttonStyle(.borderedProminent).disabled(query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
                HStack {
                    Button("Review lesson") { ask("summary") }
                    Button("Clear chat") { messages = [] }
                }.buttonStyle(.bordered)
                if pack.lessons.indices.contains(lessonIndex) {
                    let lesson = pack.lessons[lessonIndex]
                    if pack.id == "fidel" {
                        NavigationLink("Practice Fidel") { FidelNativeQuiz(families: lesson.families ?? pack.families ?? []) }
                    } else if let questions = lesson.questions, !questions.isEmpty {
                        NavigationLink("Practice lesson") { AcademyPracticeNative(questions: questions, lessonID: lesson.id) }
                    } else {
                        NavigationLink("Open quiz library") { QuizNative() }
                    }
                }
            } else { Text("No lessons available") }
        }.padding().navigationTitle("EzraGPT").navigationBarTitleDisplayMode(.inline)
         .onAppear { if pack.lessons.indices.contains(initialLesson) { lessonIndex = initialLesson } }
    }
    func tokens(_ s: String) -> Set<String> {
        let stop = Set("what is are the a an of to in and for me please explain about tell how does do can you this that lesson course ምን ነው ናቸው ስለ እባክዎ ገልጽ አስረዳኝ ይህ".split(separator: " ").map(String.init))
        let words = s.precomposedStringWithCanonicalMapping.lowercased().split { !$0.isLetter && !$0.isNumber }.map(String.init)
        return Set(words.filter { $0.count > 1 && !stop.contains($0) })
    }
    func passages(_ lesson: CoursePack.Lesson) -> [String] {
        let clean = lesson.body.replacingOccurrences(of: #"<PARSED TEXT FOR PAGE:\s*\d+\s*/\s*\d+>"#, with: "\n", options: .regularExpression)
        return clean.components(separatedBy: .newlines).map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty }.flatMap { line -> [String] in
            let chars = Array(line)
            return stride(from: 0, to: chars.count, by: 550).map { offset in String(chars[offset..<min(offset + 550, chars.count)]) }
        }
    }
    func credit(_ lesson: CoursePack.Lesson) -> String {
        pack.title + " · Week " + lesson.week + " · " + lesson.title + " · " + lesson.source
    }
    func ask(_ raw: String) {
        guard pack.lessons.indices.contains(lessonIndex) else { return }
        let question = String(raw.trimmingCharacters(in: .whitespacesAndNewlines).prefix(500))
        guard !question.isEmpty else { return }
        let l = pack.lessons[lessonIndex]
        let am = question.unicodeScalars.contains { (0x1200...0x137F).contains(Int($0.value)) }
        let reply: Message
        if ["summary","summarize","review","key points","ማጠቃለያ","አጠቃልል"].contains(question.lowercased()) {
            reply = Message(question: question, body: (am ? "የትምህርቱ ክፍል (ከምንጩ)" : "Lesson overview (source excerpts)") + "\n\n" + passages(l).prefix(3).joined(separator: "\n\n"), source: credit(l))
        } else {
            let terms = tokens(question)
            let scope = wholeCourse ? pack.lessons : [l]
            var best: Match?
            if !terms.isEmpty {
                for lesson in scope {
                    for passage in passages(lesson) {
                        let score = terms.intersection(tokens(passage)).count
                        if score > (best?.score ?? 0) { best = Match(lesson: lesson, passage: passage, score: score) }
                    }
                }
            }
            if let best {
                reply = Message(question: question, body: (am ? "ተዛማጅ የትምህርት ጽሑፍ፦" : "Matching lesson excerpt:") + "\n\n" + best.passage, source: credit(best.lesson))
            } else {
                reply = Message(question: question, body: am ? "በዚህ ትምህርት ተዛማጅ ምንጭ አልተገኘም። በሌላ ቃል ይጠይቁ።" : "No matching passage in the selected course scope. Try a keyword from the lesson or ask your teacher.", source: nil)
            }
        }
        messages.append(reply)
        if messages.count > 20 { messages.removeFirst(messages.count - 20) }
    }
}
