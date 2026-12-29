import Foundation

/// Writing style applied by the cleanup LLM.
public enum Style: String, CaseIterable, Codable, Identifiable, Sendable {
    case natural, email, chat, notes, code

    public var id: String { rawValue }

    public var title: String {
        switch self {
        case .natural: return "Natural"
        case .email: return "Email"
        case .chat: return "Chat"
        case .notes: return "Notes"
        case .code: return "Code / AI Prompt"
        }
    }

    public var shortTitle: String {
        self == .code ? "Code" : title
    }

    public var guidance: String {
        switch self {
        case .natural:
            return "Natural: conversational but polished. Keep the speaker's tone and phrasing; use normal capitalization and punctuation."
        case .email:
            return "Email: professional and well structured. Complete sentences, proper paragraphs. Only include a greeting or sign-off if the speaker said one."
        case .chat:
            return "Chat: casual and concise, like a message to a colleague. Light punctuation; no trailing period on a single short sentence. Never add emoji unless spoken."
        case .notes:
            return "Notes: terse and scannable. Use short fragments; when there are several distinct points, put each on its own line starting with '- '."
        case .code:
            return "Code / AI prompt: precise and imperative, written as an instruction to an AI coding assistant or as a code comment. Wrap identifiers, file names, commands and function names in backticks and keep their exact casing (camelCase, snake_case). No small talk."
        }
    }
}
