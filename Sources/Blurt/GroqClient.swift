import Foundation
import BlurtCore

enum GroqError: LocalizedError {
    case http(Int, String)
    case invalidResponse
    case missingKey

    var errorDescription: String? {
        switch self {
        case .missingKey: return "Add your Groq API key first."
        case .invalidResponse: return "Unexpected response from Groq."
        case .http(let code, let msg):
            switch code {
            case 401: return "Groq rejected the API key."
            case 429: return "Groq rate limit reached. Try again shortly."
            default: return msg.isEmpty ? "Groq error (HTTP \(code))." : msg
            }
        }
    }
}

/// Talks directly to Groq with the user's own key. No intermediary servers.
struct GroqClient {
    static let base = URL(string: "https://api.groq.com/openai/v1")!
    static let whisperModel = "whisper-large-v3-turbo"

    let apiKey: String
    var session: URLSession = .shared

    func validateKey() async throws {
        var req = URLRequest(url: Self.base.appendingPathComponent("models"))
        req.timeoutInterval = 15
        req.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        _ = try await send(req)
    }

    func transcribe(wav: Data, prompt: String?, language: String?) async throws -> String {
        var form = MultipartForm()
        form.addFile("file", filename: "audio.wav", mimeType: "audio/wav", data: wav)
        form.addField("model", Self.whisperModel)
        form.addField("response_format", "json")
        form.addField("temperature", "0")
        if let prompt, !prompt.isEmpty { form.addField("prompt", prompt) }
        if let language, !language.isEmpty { form.addField("language", language) }

        var req = URLRequest(url: Self.base.appendingPathComponent("audio/transcriptions"))
        req.httpMethod = "POST"
        req.timeoutInterval = 60
        req.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        req.setValue(form.contentType, forHTTPHeaderField: "Content-Type")
        req.httpBody = form.finalized()

        let data = try await send(req)
        guard let obj = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              let text = obj["text"] as? String else { throw GroqError.invalidResponse }
        return text.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    func chat(system: String, user: String, model: String, temperature: Double = 0.1) async throws -> String {
        let body: [String: Any] = [
            "model": model,
            "temperature": temperature,
            "stream": false,
            "messages": [
                ["role": "system", "content": system],
                ["role": "user", "content": user],
            ],
        ]
        var req = URLRequest(url: Self.base.appendingPathComponent("chat/completions"))
        req.httpMethod = "POST"
        req.timeoutInterval = 30
        req.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = try JSONSerialization.data(withJSONObject: body)

        let data = try await send(req)
        guard let obj = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              let choices = obj["choices"] as? [[String: Any]],
              let message = choices.first?["message"] as? [String: Any],
              let content = message["content"] as? String else { throw GroqError.invalidResponse }
        return content.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    private func send(_ req: URLRequest) async throws -> Data {
        let (data, resp) = try await session.data(for: req)
        guard let http = resp as? HTTPURLResponse else { throw GroqError.invalidResponse }
        guard (200..<300).contains(http.statusCode) else {
            var message = ""
            if let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let err = obj["error"] as? [String: Any], let m = err["message"] as? String { message = m }
            throw GroqError.http(http.statusCode, message)
        }
        return data
    }
}
