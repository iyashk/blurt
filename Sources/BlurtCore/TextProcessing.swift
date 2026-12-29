import Foundation

public struct Snippet: Codable, Identifiable, Equatable, Sendable {
    public var id: UUID
    public var trigger: String
    public var expansion: String

    public init(id: UUID = UUID(), trigger: String = "", expansion: String = "") {
        self.id = id
        self.trigger = trigger
        self.expansion = expansion
    }
}

public enum SnippetExpander {
    private static func normalize(_ s: String) -> String {
        let mapped = s.lowercased().map { $0.isLetter || $0.isNumber ? $0 : " " }
        return String(mapped).split(separator: " ").joined(separator: " ")
    }

    /// If the whole utterance is exactly a trigger phrase, return its expansion (no LLM needed).
    public static func exactMatch(transcript: String, snippets: [Snippet]) -> String? {
        let t = normalize(transcript)
        guard !t.isEmpty else { return nil }
        return snippets.first { !$0.trigger.isEmpty && normalize($0.trigger) == t }?.expansion
    }

    /// Replace trigger phrases that occur inside a longer sentence.
    public static func expand(in text: String, snippets: [Snippet]) -> String {
        var result = text
        // Longest triggers first so "my email address" wins over "my email".
        for s in snippets.sorted(by: { $0.trigger.count > $1.trigger.count }) {
            let words = s.trigger.split(whereSeparator: { !$0.isLetter && !$0.isNumber }).map(String.init)
            guard !words.isEmpty else { continue }
            let pattern = "\\b" + words.map(NSRegularExpression.escapedPattern(for:)).joined(separator: "[\\s,.;:!?\\-]+") + "\\b[,.;:!?]?"
            guard let re = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { continue }
            let range = NSRange(result.startIndex..., in: result)
            result = re.stringByReplacingMatches(in: result, options: [], range: range,
                                                 withTemplate: NSRegularExpression.escapedTemplate(for: s.expansion))
        }
        return result
    }
}

public enum VoiceCommands {
    /// Detects a trailing spoken "press enter" and strips it from the transcript.
    public static func extractTrailingEnter(_ raw: String) -> (text: String, pressEnter: Bool) {
        let trimSet = CharacterSet.whitespacesAndNewlines.union(.punctuationCharacters)
        let body = raw.trimmingCharacters(in: trimSet)
        let lower = body.lowercased()
        let phrase = "press enter"
        guard lower.hasSuffix(phrase) else { return (raw, false) }
        let cut = body.index(body.endIndex, offsetBy: -phrase.count)
        if cut > body.startIndex {
            let prev = body[body.index(before: cut)]
            guard !prev.isLetter && !prev.isNumber else { return (raw, false) }
        }
        return (String(body[..<cut]).trimmingCharacters(in: trimSet.subtracting(CharacterSet(charactersIn: "?!)\"'"))), true)
    }
}
