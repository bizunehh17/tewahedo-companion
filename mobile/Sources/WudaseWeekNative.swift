import SwiftUI

struct WudaseWeekNative: View {
    struct Week: Decodable {
        struct Day: Decodable { let title: String; let content: [String:String] }
        let notice: String; let source: String; let days: [String:Day]
    }
    struct Drafts: Decodable {
        let notice: String; let source: String; let languages: [String:[String:Week.Day]]
    }
    @State private var drafts: Drafts?
    private var reading: Week.Day? {
        if language == "en" { return pack?.days[days[day]] }
        return drafts?.languages[language]?[days[day]]
    }
    private let days = ["01-monday","02-tuesday","03-wednesday","04-thursday","05-friday","06-saturday","07-sunday"]
    private let labels = ["Monday · ሰኞ","Tuesday · ማክሰኞ","Wednesday · ረቡዕ","Thursday · ሐሙስ","Friday · ዓርብ","Saturday · ቅዳሜ","Sunday · እሑድ"]
    @State private var pack: Week?
    @State private var day = 0
    @State private var language = "en"
    @AppStorage("readerScale") private var scale = 1.0
    var body: some View {
        VStack {
            Picker("Language", selection: $language) {
                Text("English").tag("en")
                Text("ግዕዝ · pending").tag("gez")
                Text("አማርኛ · pending").tag("am")
                Text("ትግርኛ · draft").tag("ti")
                Text("Afaan Oromoo · draft").tag("om")
                Text("Soomaali · draft").tag("so")
                Text("Deutsch · draft").tag("de")
            }.pickerStyle(.menu)
            Picker("Day", selection: $day) {
                ForEach(days.indices, id: \.self) { i in Text(labels[i]).tag(i) }
            }.pickerStyle(.menu)
            if let reading {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 14) {
                        Text(reading.title).font(.headline)
                        ForEach(reading.content.keys.sorted { (Int($0) ?? 0) < (Int($1) ?? 0) }, id: \.self) { key in
                            Text(key + ". " + (reading.content[key] ?? "")).font(.system(size: 18 * scale)).textSelection(.enabled)
                        }
                        Text(language == "en" ? (pack?.notice ?? "") : (drafts?.notice ?? "")).font(.caption)
                        Text(language == "en" ? (pack?.source ?? "") : (drafts?.source ?? "")).font(.caption).textSelection(.enabled)
                    }.padding()
                }
            } else {
                Text("Translation for this day is not yet bundled. Monday drafts are available in Tigrinya, Oromo, Somali and German.").padding()
                Spacer()
            }
        }.navigationTitle("ውዳሴ ማርያም")
         .task {
             pack = try? LocalContent.load("prayers/wudase-week-en.json", as: Week.self)
             drafts = try? LocalContent.load("prayers/wudase-draft-translations.json", as: Drafts.self)
             let weekday = Calendar.current.component(.weekday, from: Date())
             day = (weekday + 5) % 7
         }
    }
}
