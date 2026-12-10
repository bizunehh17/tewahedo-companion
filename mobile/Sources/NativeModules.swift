import SwiftUI
import PDFKit
import AVKit

struct ModuleList: View {
    var body: some View {
        List {
            NavigationLink("መዝሙር · Mezmur Library") { MezmurLibraryView() }
            NavigationLink("አብያተ ክርስቲያናት · Church Directory") { ChurchDirectoryView() }
            NavigationLink("አንድምታ · Andemta") { TheologyNative(fathers: false) }
            NavigationLink("ሃይማኖተ አበው · Church Fathers") { TheologyNative(fathers: true) }
            NavigationLink("ገድላት · Gedlat") { GedlatNative() }
            NavigationLink("መጻሕፍት · Reference library") { ReferenceNative() }
            NavigationLink("ቅዳሴ · Kidase") { KidaseNative() }
            NavigationLink("ግጻዌ · Daily readings") { GitsaweNative() }
            NavigationLink("ማኅሌት · Mahlet catalog") { MahletNative() }
            NavigationLink("ስንክሳር · Synaxarium") { HeritageNative(title: "ስንክሳር", path: "heritage/synaxarium.json") }
            NavigationLink("ሰዓታት · Seatat") { HeritageNative(title: "ሰዓታት", path: "heritage/seatat.json") }
            NavigationLink("መልክአት · Source archive") { ArchiveNative() }
            NavigationLink("ባሕረ ሐሳብ · Feast reference") { FeastNative() }
            NavigationLink("ትምህርት · Learning Academy") { AcademyNative() }
            NavigationLink("ጥያቄዎች · Quizzes") { QuizNative() }
            NavigationLink("EzraGPT · ረዳት") { AskNative() }
            NavigationLink("አስተያየት · Feedback") { FeedbackNative() }
        }.navigationTitle("Explore · ተጨማሪ")
    }
}
struct NativeText: View {
    let title: String; let bodyText: String
    @AppStorage("readerScale") private var scale = 1.0
    var body: some View {
        ScrollView { Text(bodyText).font(.system(size: 18 * scale)).textSelection(.enabled).frame(maxWidth: 760, alignment: .leading).padding() }.navigationTitle(title)
    }
}
struct KidaseCatalog: Decodable {
    struct Division: Decodable, Identifiable { let id: String; let name_geez: String; let name_english: String; let path: String }
    let divisions: [Division]; let source: String; let license: String; let licenseUrl: String
}
struct KidaseDivision: Decodable {
    struct Language: Decodable {
        struct Page: Decodable { let pdf_page: Int; let entries: [Entry] }
        struct Entry: Decodable { let english: String?; let geez: String?; let amharic: String?; let uncertain: Bool? }
        let pages: [Page]
    }
    let english: Language?; let geez_amharic: Language?
}
struct KidaseNative: View {
    @State private var data: KidaseCatalog?
    @State private var failure = ""
    var body: some View {
        List {
            Text("OCR transcription; compare against original edition. Editorial review pending.").font(.footnote)
            if let data {
                ForEach(data.divisions) { d in NavigationLink { KidasePages(division: d) } label: { VStack(alignment: .leading) { Text(d.name_geez); Text(d.name_english).font(.caption) } } }
                if let url = URL(string: data.source) { Link("Original source", destination: url) }
                if let url = URL(string: data.licenseUrl) { Link(data.license, destination: url) }
            } else { Text(failure) }
        }.navigationTitle("ቅዳሴ").task { do { data = try LocalContent.load("kidase/catalog.json", as: KidaseCatalog.self) } catch { failure = error.localizedDescription } }
    }
}
struct KidasePages: View {
    let division: KidaseCatalog.Division
    @State private var data: KidaseDivision?
    @State private var language = "English"
    @State private var index = 0
    @State private var failure = ""
    var pages: [KidaseDivision.Language.Page] { (language == "English" ? data?.english : data?.geez_amharic)?.pages ?? [] }
    var body: some View {
        VStack {
            Picker("Language", selection: $language) { ForEach(["English","ግዕዝ","አማርኛ"], id: \.self) { Text($0) } }.pickerStyle(.segmented).padding().onChange(of: language) { _,_ in index = 0 }
            if pages.indices.contains(index) {
                Text("Source PDF page \(pages[index].pdf_page)").font(.caption)
                NativeText(title: division.name_geez, bodyText: pages[index].entries.map { e in (language == "English" ? e.english ?? "" : language == "ግዕዝ" ? e.geez ?? "" : e.amharic ?? "") + (e.uncertain == true ? " [OCR uncertain]" : "") }.joined(separator: "\n\n")).id(index)
                HStack { Button("Previous") { index -= 1 }.disabled(index == 0); Spacer(); Button("Next") { index += 1 }.disabled(index + 1 >= pages.count) }.padding()
            } else { Text(failure.isEmpty ? "No text supplied for this language." : failure).padding() }
        }.navigationTitle(division.name_geez).task { do { data = try LocalContent.load("kidase/" + division.path, as: KidaseDivision.self) } catch { failure = error.localizedDescription } }
    }
}
struct GitsaweEntry: Decodable, Identifiable {
    struct Reading: Decodable { let text: [String:String]?; let citation: String? }
    let date: String; let title: String?; let negh: [String:[Reading]]?; let kidassie: [String:[Reading]]?
    var id: String { date }
}
struct GitsaweNative: View {
    @State private var date = Date.now
    @State private var rows: [GitsaweEntry] = []
    @State private var failure = ""
    var key: String {
        let calendar = Calendar(identifier: .ethiopicAmeteMihret)
        let c = calendar.dateComponents([.month,.day], from: date)
        return String(format: "%02d-%02d", c.month ?? 0, c.day ?? 0)
    }
    var body: some View {
        List {
            DatePicker("Gregorian date", selection: $date, displayedComponents: .date)
            Text("Ethiopian month/day: " + key)
            Text("Fixed-date source readings; movable feast overrides not validated.").font(.footnote)
            if let row = rows.first(where: { $0.date == key }) {
                Text(row.title ?? "").font(.headline)
                ForEach(["Morning","Liturgy"], id: \.self) { service in
                    let readings = (service == "Morning" ? row.negh : row.kidassie) ?? [:]
                    Section(service) {
                        ForEach(readings.keys.sorted(), id: \.self) { k in
                            if let entries = readings[k] { ForEach(entries.indices, id: \.self) { i in
                                VStack(alignment: .leading, spacing: 8) { Text(k).font(.caption); Text(entries[i].text?["geez"] ?? "Text unavailable"); Text(entries[i].citation ?? "").font(.caption) }
                            } }
                        }
                    }
                }
            } else { Text(failure.isEmpty ? "No source reading for this date." : failure) }
        }.navigationTitle("ግጻዌ").task { do { rows = try LocalContent.load("gitsawe/daily-gitsawe.json", as: [GitsaweEntry].self) } catch { failure = error.localizedDescription } }
    }
}
struct MahletCatalog: Decodable {
    struct Book: Decodable, Identifiable { let id: String; let title: String; let english: String?; let author: String?; let url: String?; let source: String?; let rights: String?; let availability: String; let presentation: String? }
    let books: [Book]
}
struct MahletNative: View {
    @State private var data: [MahletCatalog.Book] = []
    @State private var query = ""
    @State private var failure = ""
    var body: some View {
        List {
            if !failure.isEmpty { Text(failure) }
            ForEach(data.filter { query.isEmpty || ($0.title + ($0.english ?? "")).localizedCaseInsensitiveContains(query) }) { b in
                NavigationLink {
                    List {
                        Text(b.author ?? "Original attribution not supplied")
                        Text(b.rights ?? "Rights review pending").font(.footnote)
                        if let path = b.url, path.hasPrefix("./content/"), let root = LocalContent.root {
                            let url = root.appendingPathComponent(String(path.dropFirst("./content/".count)))
                            if FileManager.default.fileExists(atPath: url.path), PDFDocument(url: url) != nil {
                                NavigationLink("Read PDF offline") { PDFReader(url: url).navigationTitle(b.title) }
                            } else { Text("PDF missing or invalid in this build.") }
                        } else { Text("No bundled PDF for this edition.") }
                        if b.presentation != nil { Text("Presentation edition: native reading requires PDF conversion.") }
                        if let source = b.source, let url = URL(string: source), url.scheme == "https" { Link("Open original source", destination: url) }
                    }.navigationTitle(b.title)
                } label: { VStack(alignment: .leading) { Text(b.title); Text(b.english ?? "").font(.caption); Text(b.availability).font(.caption2).foregroundStyle(.secondary) } }
            }
        }.searchable(text: $query).navigationTitle("ማኅሌት").task { do { data = try LocalContent.load("mahlet/catalog.json", as: MahletCatalog.self).books } catch { failure = error.localizedDescription } }
    }
}
struct HeritageNative: View {
    struct Entry: Decodable { let title: String; let url: String; let credit: String? }
    let title: String; let path: String
    @State private var data: [Entry] = []
    @State private var failure = ""
    var body: some View {
        List {
            Text("Original source editions; internet required for remote texts.").font(.footnote)
            if !failure.isEmpty { Text(failure) }
            ForEach(data.indices, id: \.self) { i in NavigationLink(data[i].title) { RemoteText(title: data[i].title, address: data[i].url, credit: data[i].credit ?? "Source transcription") } }
        }.navigationTitle(title).task { do { data = try LocalContent.load(path, as: [Entry].self) } catch { failure = error.localizedDescription } }
    }
}
struct RemoteText: View {
    let title: String; let address: String; let credit: String
    @State private var bodyText = ""
    var body: some View {
        VStack {
            Text(credit).font(.caption).padding()
            if let url = URL(string: address), url.scheme == "https" { Link("Original source", destination: url) }
            NativeText(title: title, bodyText: bodyText.isEmpty ? "Loading source…" : bodyText)
        }.task {
            do {
                guard let url = URL(string: address), url.scheme == "https" else { throw URLError(.badURL) }
                let (data,response) = try await URLSession.shared.data(from: url)
                guard (response as? HTTPURLResponse)?.statusCode == 200, let raw = String(data: data, encoding: .utf8) else { throw URLError(.cannotDecodeContentData) }
                bodyText = raw
            } catch { bodyText = "Source unavailable: " + error.localizedDescription }
        }
    }
}
struct ArchiveIndex: Decodable {
    struct Record: Decodable, Identifiable { let id: String; let path: String; let titles: [String]?; let subjects: [String]?; let normalizedLocal: Bool?; var title: String { titles?.first ?? subjects?.joined(separator: ", ") ?? id } }
    let records: [Record]; let attribution: String; let license: String; let licenseUrl: String; let sourceRepository: String; let sourceCommit: String
}
struct ArchiveNative: View {
    @State private var data: ArchiveIndex?
    @State private var query = ""
    @State private var failure = ""
    var body: some View {
        List {
            if let data {
                Text(data.attribution + " · " + data.license).font(.footnote)
                if let url = URL(string: data.licenseUrl) { Link("License", destination: url) }
                ForEach(data.records.filter { query.isEmpty || ($0.title + " " + $0.id).localizedCaseInsensitiveContains(query) }) { r in
                    NavigationLink { ArchiveRecord(record: r, archive: data) } label: { VStack(alignment: .leading) { Text(r.title); Text("CAe " + r.id).font(.caption) } }
                }
            } else { Text(failure) }
        }.searchable(text: $query).navigationTitle("መልክአት · Archive").task { do { data = try LocalContent.load("prayers/melkiat/source-index.json", as: ArchiveIndex.self) } catch { failure = error.localizedDescription } }
    }
}
struct ArchiveRecord: View {
    struct Pack: Decodable { struct Section: Decodable { let number: String; let lines: [String] }; let sections: [Section] }
    let record: ArchiveIndex.Record; let archive: ArchiveIndex
    @State private var text = ""
    var body: some View {
        VStack {
            Text("Source transcription; completeness not verified. " + archive.attribution).font(.caption).padding()
            if !text.isEmpty { NativeText(title: record.title, bodyText: text) }
            else { RemoteText(title: record.title, address: "https://raw.githubusercontent.com/" + archive.sourceRepository + "/" + archive.sourceCommit + "/" + record.path, credit: archive.license) }
        }.task {
            if let pack = try? LocalContent.load("prayers/melkiat/upstream/" + record.id + ".json", as: Pack.self), !pack.sections.isEmpty {
                text = pack.sections.map { $0.number + "\n" + $0.lines.joined(separator: "\n") }.joined(separator: "\n\n")
            }
        }
    }
}
struct FeastPack: Decodable {
    struct Event: Decodable, Identifiable { let id: String; let am: String; let en: String; let start: [Int]?; let answerEn: String?; let answerAm: String?; let reference: String? }
    let events: [Event]; let sources: [String]; let reviewStatus: String
}
struct FeastNative: View {
    func ethiopianDate() -> String { let f = DateFormatter(); f.calendar = Calendar(identifier: .ethiopicAmeteMihret); f.locale = Locale(identifier: "am_ET"); f.dateStyle = .long; return f.string(from: .now) }
    @State private var pack: FeastPack?
    var body: some View {
        List {
            Text(ethiopianDate())
            Text("Feast reference only; movable feast calculations are not validated.")
            if let pack {
                Text(pack.reviewStatus).font(.caption)
                ForEach(pack.events) { e in NavigationLink(e.am + " · " + e.en) { NativeText(title: e.am, bodyText: [e.answerAm,e.answerEn,e.reference].compactMap { $0 }.joined(separator: "\n\n")) } }
                ForEach(pack.sources, id: \.self) { s in if let url = URL(string: s) { Link("Source", destination: url) } }
            }
        }.navigationTitle("ባሕረ ሐሳብ").task { pack = try? LocalContent.load("calendar/assistant-feasts.json", as: FeastPack.self) }
    }
}
struct CoursePack: Decodable {
    struct Family: Decodable { let base: String; let forms: [String] }
    struct Recording: Decodable {
        let word: String?; let glyph: String?; let author: String?; let license: String?; let url: String?; let source: String?; let status: String?; let licenseUrl: String?; let offlineFile: String?
        var label: String { glyph ?? word ?? "" }
        var approved: Bool { ["open-license", "written-permission"].contains(status ?? "") && !(author ?? "").isEmpty && !(license ?? "").isEmpty && !(source ?? "").isEmpty && !(licenseUrl ?? "").isEmpty }
    }
    let letterRecordings: [Recording]?
    let rightsPolicy: String?
    let reviewStatus: String?
    struct PracticeQuestion: Decodable { let prompt: String; let options: [String]; let answer: Int }
    struct Lesson: Decodable, Identifiable { let id: String; let week: String; let title: String; let source: String; let body: String; let families: [Family]?; let questions: [PracticeQuestion]? }
    let families: [Family]?
    let recordings: [Recording]?
    let id: String; let title: String; let titleAm: String; let attribution: String; let lessons: [Lesson]
}
struct AcademyNative: View {
    @State private var packs: [CoursePack] = []
    var body: some View {
        List {
            NavigationLink("Ethiopian language resources · የቋንቋ ምንጮች") { LanguageResourcesNative() }
            NavigationLink("Multilingual Scripture and prayers") { ReligiousLanguageLibrary() }
            ForEach(packs, id: \.id) { pack in
                AcademyCourseSection(pack: pack)
            }
        }
        .navigationTitle("Learning Academy")
        .task { loadPacks() }
    }
    private func loadPacks() {
        let ids = ["pillars","sacraments","fidel","ethiopic-numbers","amharic-beginner","geez-foundations","oromo-beginner","tigrinya-beginner","somali-beginner"]
        packs = ids.compactMap { id in
            try? LocalContent.load("courses/" + id + ".json", as: CoursePack.self)
        }
    }
}

private struct AcademyCourseSection: View {
    let pack: CoursePack
    @AppStorage("completedLessons") private var completed = ""
    private var progress: String {
        let ids = Set(completed.split(separator: "|").map(String.init))
        let count = pack.lessons.filter { ids.contains($0.id) }.count
        return "\(count) / \(pack.lessons.count) completed"
    }
    var body: some View {
        Section(pack.titleAm) {
            Text(pack.attribution).font(.caption)
            NavigationLink("EzraGPT · የትምህርት ውይይት") {
                CourseStudyChat(pack: pack, initialLesson: 0, wholeCourse: true)
            }
            Text(progress)
            ForEach(pack.lessons) { lesson in
                NavigationLink("Week " + lesson.week + " · " + lesson.title) {
                    AcademyLessonDetail(pack: pack, lesson: lesson)
                }
            }
        }
    }
}

private struct AcademyLessonDetail: View {
    let pack: CoursePack
    let lesson: CoursePack.Lesson
    @AppStorage("completedLessons") private var completed = ""
    private var lessonIndex: Int {
        pack.lessons.firstIndex { $0.id == lesson.id } ?? 0
    }
    private var isComplete: Bool {
        completed.split(separator: "|").contains(Substring(lesson.id))
    }
    var body: some View {
        VStack {
            NativeText(title: lesson.title, bodyText: lesson.source + "\n\n" + lesson.body)
            NavigationLink("Ask EzraGPT · መምህር ጠይቅ") {
                CourseStudyChat(pack: pack, initialLesson: lessonIndex, wholeCourse: false)
            }.padding(.horizontal)
            if pack.id == "fidel" {
                AcademyFidelActions(pack: pack, lesson: lesson)
            }
            if let questions = lesson.questions, !questions.isEmpty {
                NavigationLink("Practice lesson · ልምምድ") {
                    AcademyPracticeNative(questions: questions, lessonID: lesson.id)
                }
            }
            Button(isComplete ? "Undo completion" : "Mark complete", action: toggleCompletion)
                .buttonStyle(.borderedProminent)
                .padding()
        }
    }
    private func toggleCompletion() {
        var ids = Set(completed.split(separator: "|").map(String.init))
        if ids.contains(lesson.id) { ids.remove(lesson.id) }
        else { ids.insert(lesson.id) }
        completed = ids.sorted().joined(separator: "|")
    }
}

private struct AcademyFidelActions: View {
    let pack: CoursePack
    let lesson: CoursePack.Lesson
    private var families: [CoursePack.Family] {
        lesson.families ?? pack.families ?? []
    }
    private var glyphs: [String] {
        families.flatMap { $0.forms }
    }
    var body: some View {
        VStack {
            NavigationLink("Practice Fidel · ፊደል ልምምድ") {
                FidelNativeQuiz(families: families)
            }
            NavigationLink("Trace letters · ፊደል ጻፍ") {
                FidelNativeTrace(glyphs: glyphs)
            }
            NavigationLink("Listen · አዳምጥ") {
                audioView
            }
        }.padding(.horizontal)
    }
    private var audioView: FidelNativeAudio {
        FidelNativeAudio(clips: pack.recordings ?? [],
                         letters: pack.letterRecordings ?? [],
                         attribution: pack.attribution,
                         policy: pack.rightsPolicy ?? "",
                         review: pack.reviewStatus ?? "")
    }
}
struct QuizPack: Decodable {
    struct Group: Decodable { let title_en: String?; let title_am: String?; let questions: [Question] }
    struct Question: Decodable { let q_en: String?; let q_am: String?; let options_en: [String]?; let options_am: [String]?; let answer: Int?; let reference: String?; let sourceAuthor: String?; let sourceAnswer: String?; let reviewStatus: String? }
    let quizzes: [Group]
    static func groups() -> [Group] {
        ["reference-quizzes","open-bible-quizzes","doctrine","sacrament-course","pillars-course","quiz-data"].flatMap { name -> [Group] in
            let path = "quizzes/" + name + ".json"
            if let pack = try? LocalContent.load(path, as: QuizPack.self) { return pack.quizzes }
            return (try? LocalContent.load(path, as: [Group].self)) ?? []
        }
    }
}
struct QuizNative: View {
    @State private var groups: [QuizPack.Group] = []
    var body: some View {
        List {
            Text("Study material; editorial review pending.").font(.footnote)
            ForEach(groups.indices, id: \.self) { i in NavigationLink(groups[i].title_am ?? groups[i].title_en ?? "Study questions") { QuizRound(group: groups[i]) } }
        }.navigationTitle("Quizzes").task { groups = QuizPack.groups() }
    }
}
struct QuizRound: View {
    let group: QuizPack.Group
    @State private var index = 0
    @State private var selected: Int?
    @State private var revealed = false
    @State private var score = 0
    var body: some View {
        ScrollView { VStack(alignment: .leading, spacing: 16) {
            if group.questions.indices.contains(index) {
                let q = group.questions[index]
                let options = q.options_am ?? q.options_en ?? []
                Text("Question \(index + 1) / \(group.questions.count)").font(.caption)
                Text(q.q_am ?? q.q_en ?? "Question unavailable").font(.title2)
                ForEach(options.indices, id: \.self) { i in
                    Button(options[i]) { selected = i; revealed = true; if i == q.answer { score += 1 } }.buttonStyle(.bordered).disabled(revealed)
                }
                if options.isEmpty { Button("Show source answer") { revealed = true } }
                if revealed {
                    Text(selected == nil ? (q.sourceAnswer ?? "Answer unavailable") : (selected == q.answer ? "Correct" : "Review the source answer"))
                    if let a = q.answer, options.indices.contains(a) { Text(options[a]) }
                    Text([q.reference,q.sourceAuthor,q.reviewStatus].compactMap { $0 }.joined(separator: " · ")).font(.caption)
                    Button("Next") { index += 1; selected = nil; revealed = false }.buttonStyle(.borderedProminent)
                }
            } else { Text("Completed · Score: \(score)").font(.title); Button("Restart") { index = 0; score = 0; selected = nil; revealed = false } }
        }.padding() }.navigationTitle(group.title_en ?? "Quiz")
    }
}
struct AskNative: View {
    @State private var query = ""
    @State private var answer = ""
    @State private var groups: [QuizPack.Group] = []
    var body: some View {
        Form {
            Section("Ask in English or Amharic") {
                NavigationLink("Online EzraGPT (private beta)") { EzraOnlineChat() }
                TextField("ጥያቄዎን ይጻፉ", text: $query)
                Button("Find source answer") { search() }.disabled(query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }
            Section("Source-based result") { Text(answer.isEmpty ? "EzraGPT searches the local study bank. Not a generative AI or clergy substitute." : answer).textSelection(.enabled) }
        }.navigationTitle("EzraGPT").task { groups = QuizPack.groups() }
    }
    func norm(_ s: String) -> String {
        s.lowercased().precomposedStringWithCanonicalMapping.replacingOccurrences(of: "ሥ", with: "ስ").replacingOccurrences(of: "ሚስጢራ", with: "ምስጢራ").filter { $0.isLetter || $0.isNumber }
    }
    func search() {
        let q = norm(query)
        guard !q.isEmpty else { answer = "No reliable matching answer found · ተስማሚ መልስ አልተገኘም።"; return }
        if q.contains("seven sacraments".filter { $0.isLetter }) || q.contains("ሰባቱምስጢራ") {
            answer = "ሰባቱ ምሥጢራት · Seven Sacraments\n\nጥምቀት · Baptism\nሜሮን · Confirmation\nቁርባን · Eucharist\nክህነት · Holy Order\nንስሐ · Penance\nተክሊል · Matrimony\nቀንዲል · Unction of the Sick\n\nSource: existing Sacraments course, Weeks 1–10. Study summary; editorial review pending."; return
        }
        if q.contains("fivepillars") || q.contains("አምስቱአዕማደ") {
            answer = "አምስቱ አዕማደ ምሥጢራት\n\nሥላሴ · Trinity\nሥጋዌ · Incarnation\nጥምቀት · Baptism\nቁርባን · Eucharist\nትንሣኤ · Resurrection\n\nSource: existing Five Pillars course. Study summary; editorial review pending."; return
        }
        let matches = groups.flatMap { $0.questions }.filter { [ $0.q_am,$0.q_en ].compactMap { $0 }.contains { norm($0) == q } }
        if matches.count == 1, let item = matches.first {
            let opts = item.options_am ?? item.options_en ?? []
            let selected = item.answer.flatMap { opts.indices.contains($0) ? opts[$0] : nil }
            if let value = item.sourceAnswer ?? selected { answer = value + "\n\n" + [item.reference,item.sourceAuthor,item.reviewStatus].compactMap { $0 }.joined(separator: " · "); return }
        }
        answer = "No reliable matching answer found · ተስማሚ መልስ አልተገኘም።"
    }
}
struct FeedbackNative: View {
    @Environment(\.openURL) private var openURL
    @State private var category = "Improvement"
    @State private var message = ""
    @State private var consent = false
    var body: some View {
        Form {
            Picker("Category", selection: $category) { ForEach(["Improvement","Feature request","Missing content","Correction","Bug","Positive"], id: \.self) { Text($0) } }
            TextEditor(text: $message).frame(minHeight: 140)
            Text("GitHub feedback is public and requires an account. Do not include private information. Nothing is sent automatically.")
            Toggle("I understand feedback will be public", isOn: $consent)
            Button("Review on GitHub") {
                var components = URLComponents(string: "https://github.com/bizunehh17/tewahedo-companion/issues/new")
                components?.queryItems = [URLQueryItem(name: "title", value: "iOS feedback: " + category), URLQueryItem(name: "body", value: String(message.prefix(3000)))]
                if let url = components?.url { openURL(url) }
            }.disabled(!consent || message.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
        }.navigationTitle("አስተያየት · Feedback")
    }
}

struct AcademyPracticeNative: View {
 let questions: [CoursePack.PracticeQuestion]
 let lessonID: String
 @State private var index = 0
 @State private var score = 0
 @State private var selected: Int?
 var body: some View {
 ScrollView { VStack(spacing: 16) {
 if questions.indices.contains(index) {
 let q = questions[index]
 Text(q.prompt).font(.title2)
 ForEach(q.options.indices, id: \.self) { i in Button(q.options[i]) { selected = i; if i == q.answer { score += 1 } }.buttonStyle(.bordered).disabled(selected != nil) }
 if let selected { Text(selected == q.answer ? "Correct" : "Correct answer: " + (q.options.indices.contains(q.answer) ? q.options[q.answer] : "Unavailable")); Button("Next") { index += 1; self.selected = nil; if index == questions.count { UserDefaults.standard.set("\(score)/\(questions.count)", forKey: lessonID + "-quiz") } } }
 } else { Text("Score: \(score)/\(questions.count)"); Button("Retry") { index = 0; score = 0; selected = nil } }
 }.padding() }.navigationTitle("Practice")
 }
}
