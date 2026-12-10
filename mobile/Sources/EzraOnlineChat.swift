import SwiftUI
import Foundation

struct EzraOnlineChat: View {
    var context: String = ""
    struct Turn: Codable, Identifiable {
        var id: UUID = UUID()
        let role: String
        let content: String
        enum CodingKeys: String, CodingKey { case role, content }
    }
    struct Payload: Encodable { let messages: [Turn]; let context: String }
    struct Result: Decodable { let answer: String }
    @State private var endpoint = ""
    @State private var token = ""
    @State private var consent = false
    @State private var question = ""
    @State private var messages: [Turn] = []
    @State private var busy = false
    @State private var error = ""
    var body: some View {
        Form {
            Section("Private beta connection") {
                TextField("HTTPS Worker /chat URL", text: $endpoint).textInputAutocapitalization(.never).keyboardType(.URL).autocorrectionDisabled()
                SecureField("Private beta access code", text: $token)
                Text("Questions, recent conversation and optional original lesson text are sent to the configured online AI service. Do not enter personal information. AI answers can be wrong.").font(.caption)
                Toggle("I agree to online processing", isOn: $consent)
            }
            Section("Conversation") {
                ForEach(messages) { turn in
                    VStack(alignment: .leading, spacing: 6) {
                        Text(turn.role == "user" ? "You" : "EzraGPT").font(.headline)
                        Text(turn.content).textSelection(.enabled)
                    }
                }
                if !error.isEmpty { Text(error).foregroundStyle(.red) }
                TextField("Ask EzraGPT · ጠይቅ", text: $question, axis: .vertical).lineLimit(2...5)
                Button(busy ? "Responding…" : "Send") { Task { await send() } }.disabled(busy || !consent || token.isEmpty || question.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                Button("Clear conversation") { messages = []; error = "" }.disabled(busy)
            }
        }.navigationTitle("EzraGPT online")
    }
    @MainActor func send() async {
        guard !busy, consent, !token.isEmpty else { return }
        guard let u = URLComponents(string: endpoint.trimmingCharacters(in: .whitespacesAndNewlines)),
              u.scheme == "https", let host = u.host, host.hasSuffix(".workers.dev"), u.path == "/chat",
              u.user == nil, u.password == nil, u.query == nil, u.fragment == nil, let url = u.url else {
            error = "Enter the deployed HTTPS workers.dev /chat URL."; return
        }
        let q = String(question.trimmingCharacters(in: .whitespacesAndNewlines).prefix(2000))
        guard !q.isEmpty else { return }
        busy = true; error = ""
        defer { busy = false }
        let history = Array((messages + [Turn(role: "user", content: q)]).suffix(12))
        do {
            var request = URLRequest(url: url)
            request.httpMethod = "POST"; request.timeoutInterval = 50
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.setValue("Bearer " + token, forHTTPHeaderField: "Authorization")
            request.httpBody = try JSONEncoder().encode(Payload(messages: history, context: context))
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) else { error = "Online tutor unavailable. Check deployment or access code."; return }
            let result = try JSONDecoder().decode(Result.self, from: data)
            guard !result.answer.isEmpty else { error = "Empty response."; return }
            messages.append(Turn(role: "user", content: q))
            messages.append(Turn(role: "assistant", content: String(result.answer.prefix(2000))))
            messages = Array(messages.suffix(10)); question = ""
        } catch { self.error = "Online tutor unavailable. Return to the offline assistant or retry." }
    }
}
