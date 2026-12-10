import SwiftUI

struct WudaseWeekNative: View {
    struct Week: Decodable {
        struct Day: Decodable { let title: String; let content: [String:String] }
        let notice: String; let source: String; let days: [String:Day]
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
                Text("ትግርኛ · pending").tag("ti")
                Text("Afaan Oromoo · pending").tag("om")
                Text("Soomaali · pending").tag("so")
                Text("Deutsch · pending").tag("de")
            }.pickerStyle(.menu)
            Picker("Day", selection: $day) {
                ForEach(days.indices, id: \.self) { i in Text(labels[i]).tag(i) }
            }.pickerStyle(.menu)
            if language != "en" {
                Text("This language is not yet bundled in the native weekly reader. An authorized edition must be acquired.").padding()
                Spacer()
            } else if let pack, let reading = pack.days[days[day]] {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 14) {
                        Text(reading.title).font(.headline)
                        ForEach(reading.content.keys.sorted { (Int($0) ?? 0) < (Int($1) ?? 0) }, id: \.self) { key in
                            Text(key + ". " + (reading.content[key] ?? "")).font(.system(size: 18 * scale)).textSelection(.enabled)
                        }
                        Text(pack.notice).font(.caption)
                        Text(pack.source).font(.caption).textSelection(.enabled)
                    }.padding()
                }
            } else {
                Text("Prayer unavailable").padding()
                Spacer()
            }
        }.navigationTitle("ውዳሴ ማርያም")
         .task {
             pack = try? LocalContent.load("prayers/wudase-week-en.json", as: Week.self)
             let weekday = Calendar.current.component(.weekday, from: Date())
             day = (weekday + 5) % 7
         }
    }
}
