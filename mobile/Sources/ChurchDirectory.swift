import SwiftUI
import MapKit

struct ChurchDirectoryPack: Decodable {
    let schemaVersion: Int
    let country: String
    let source: String
    let churches: [ChurchRecord]
}
struct ChurchRecord: Decodable, Identifiable, Hashable {
    let id: String
    let name: String
    let state: String
    let city: String
    let diocese: String
    let evidence: String
    let address: String
    let website: String
    let sources: [String]
    var hasWorshipAddress: Bool { evidence == "Worship directory" && !address.isEmpty }
    var isLead: Bool { evidence == "IRS mailing record only" || evidence == "State charter only" }
    var stateName: String { Locale(identifier: "en_US").localizedString(forRegionCode: state) ?? state }
    var location: String { [city, state].filter { !$0.isEmpty }.joined(separator: ", ") }
    var status: String {
        if hasWorshipAddress { return "Worship address listed" }
        if isLead { return "Registration lead — worship site unconfirmed" }
        return "City listed — street address unavailable"
    }
}
struct ChurchDirectoryView: View {
    @State private var pack: ChurchDirectoryPack?
    @State private var query = ""
    @State private var state = "All"
    @State private var addressOnly = false
    @State private var includeLeads = false
    @State private var savedOnly = false
    @State private var failure = ""
    @AppStorage("churchFavorites") private var favorites = ""
    var records: [ChurchRecord] { pack?.churches ?? [] }
    var states: [String] { Array(Set(records.map(\.state))).sorted() }
    var filtered: [ChurchRecord] {
        records.filter { c in
            let searchable = [c.name,c.city,c.state,c.diocese,c.address].joined(separator: " ")
            return (state == "All" || c.state == state)
                && (!addressOnly || c.hasWorshipAddress)
                && (includeLeads || !c.isLead)
                && (!savedOnly || favorites.split(separator: "|").contains(Substring(c.id)))
                && (query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || searchable.localizedCaseInsensitiveContains(query.trimmingCharacters(in: .whitespacesAndNewlines)))
        }.sorted { $0.name.localizedStandardCompare($1.name) == .orderedAscending }
    }
    var body: some View {
        List {
            Section {
                Text("የአብያተ ክርስቲያናት ማውጫ").font(.title2.bold())
                Text("\(records.count) source records · United States").font(.subheadline)
                Text("Confirm service times and location with the parish before visiting. Registration leads are not verified worship sites.").font(.footnote).foregroundStyle(.secondary)
                Picker("State", selection: $state) {
                    Text("All states").tag("All")
                    ForEach(states, id: \.self) { Text($0).tag($0) }
                }
                Toggle("Worship address listed only", isOn: $addressOnly)
                Toggle("Include registration leads", isOn: $includeLeads)
                Toggle("Saved churches only", isOn: $savedOnly)
            }
            Section("\(filtered.count) matching records") {
                ForEach(filtered) { c in
                    NavigationLink {
                        ChurchDetailView(church: c)
                    } label: {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(c.name).font(.headline)
                            Text(c.location).font(.subheadline)
                            if c.hasWorshipAddress { Text(c.address).font(.caption) }
                            Text(c.status).font(.caption).foregroundStyle(.secondary)
                        }.padding(.vertical, 3)
                    }
                }
                if filtered.isEmpty { Text(failure.isEmpty ? "No matching records" : failure) }
            }
            if let pack { Section("Source") { Text(pack.source).font(.footnote) } }
        }.navigationTitle("Church Directory").searchable(text: $query, prompt: "Church, city, state or diocese")
        .task {
            do { pack = try LocalContent.load("churches/us-directory.json", as: ChurchDirectoryPack.self) }
            catch { failure = "Directory unavailable: " + error.localizedDescription }
        }
    }
}
struct ChurchDetailView: View {
    let church: ChurchRecord
    @Environment(\.openURL) private var openURL
    @AppStorage("churchFavorites") private var favorites = ""
    var saved: Bool { favorites.split(separator: "|").contains(Substring(church.id)) }
    var body: some View {
        List {
            Section {
                Text(church.name).font(.title2.bold())
                Text(church.location)
                Text(church.status).foregroundStyle(.secondary)
                if !church.diocese.isEmpty { Text(church.diocese) }
                Button(saved ? "Remove from saved churches" : "Save church", systemImage: saved ? "bookmark.fill" : "bookmark") {
                    var ids = Set(favorites.split(separator: "|").map(String.init))
                    if saved { ids.remove(church.id) } else { ids.insert(church.id) }
                    favorites = ids.sorted().joined(separator: "|")
                }
            }
            Section("Worship location") {
                if church.hasWorshipAddress {
                    Text(church.address).textSelection(.enabled)
                    Button("Open in Apple Maps", systemImage: "map") {
                        var c = URLComponents(string: "https://maps.apple.com/")
                        c?.queryItems = [URLQueryItem(name: "daddr", value: church.address)]
                        if let url = c?.url { openURL(url) }
                    }
                    ShareLink(item: church.name + "\n" + church.address + "\nConfirm location before visiting.")
                } else { Text("A physical worship address has not been established in this directory.") }
            }
            if let url = URL(string: church.website), ["http","https"].contains(url.scheme ?? "") {
                Section("Church website") { Link("Visit listed website", destination: url) }
            }
            if !church.sources.isEmpty {
                Section("Source references") {
                    ForEach(Array(Set(church.sources)).sorted(), id: \.self) { address in
                        if let url = URL(string: address), ["http","https"].contains(url.scheme ?? "") {
                            Link(url.host ?? "Original source", destination: url)
                        }
                    }
                }
            }
            Section("Corrections") {
                Button("Report a correction") {
                    var url = URLComponents(string: "https://github.com/bizunehh17/tewahedo-companion/issues/new")
                    url?.queryItems = [
                        URLQueryItem(name: "title", value: "Church directory correction: " + church.id),
                        URLQueryItem(name: "body", value: "Church: " + church.name + "\nPlease provide the updated public church information and source. Do not include private addresses or personal information.")
                    ]
                    if let link = url?.url { openURL(link) }
                }
                Text("Feedback opens a public GitHub form; nothing is submitted automatically.").font(.caption)
            }
        }.navigationTitle("Church details").navigationBarTitleDisplayMode(.inline)
    }
}
