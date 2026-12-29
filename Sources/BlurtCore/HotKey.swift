import Foundation

/// A bindable key: either a normal key or a modifier-only key (Right Option, Fn, ...).
public struct HotKey: Codable, Equatable, Sendable {
    public var keyCode: Int
    public var isModifier: Bool

    public init(keyCode: Int, isModifier: Bool) {
        self.keyCode = keyCode
        self.isModifier = isModifier
    }

    public static let rightOption = HotKey(keyCode: 61, isModifier: true)
    public static let fn = HotKey(keyCode: 63, isModifier: true)

    /// Device-dependent CGEventFlags bits for each physical modifier key.
    public static func modifierMask(forKeyCode code: Int) -> UInt64? {
        switch code {
        case 54: return 0x0010      // right command
        case 55: return 0x0008      // left command
        case 56: return 0x0002      // left shift
        case 60: return 0x0004      // right shift
        case 58: return 0x0020      // left option
        case 61: return 0x0040      // right option
        case 59: return 0x0001      // left control
        case 62: return 0x2000      // right control
        case 63: return 0x800000    // fn / globe
        default: return nil
        }
    }

    public static func isModifierKeyCode(_ code: Int) -> Bool { modifierMask(forKeyCode: code) != nil }

    public var displayName: String {
        switch keyCode {
        case 54: return "Right ⌘"
        case 55: return "Left ⌘"
        case 56: return "Left ⇧"
        case 60: return "Right ⇧"
        case 58: return "Left ⌥"
        case 61: return "Right ⌥"
        case 59: return "Left ⌃"
        case 62: return "Right ⌃"
        case 63: return "Fn / 🌐"
        default: return Self.keyNames[keyCode] ?? "Key \(keyCode)"
        }
    }

    private static let keyNames: [Int: String] = [
        122: "F1", 120: "F2", 99: "F3", 118: "F4", 96: "F5", 97: "F6", 98: "F7", 100: "F8",
        101: "F9", 109: "F10", 103: "F11", 111: "F12", 105: "F13", 107: "F14", 113: "F15",
        106: "F16", 64: "F17", 79: "F18", 80: "F19", 90: "F20",
        49: "Space", 36: "Return", 48: "Tab", 51: "Delete", 53: "Esc", 57: "Caps Lock",
        123: "←", 124: "→", 125: "↓", 126: "↑", 114: "Help", 117: "Fwd Delete",
        115: "Home", 119: "End", 116: "Page Up", 121: "Page Down",
        50: "`", 27: "-", 24: "=", 33: "[", 30: "]", 42: "\\", 41: ";", 39: "'", 43: ",", 47: ".", 44: "/",
        0: "A", 11: "B", 8: "C", 2: "D", 14: "E", 3: "F", 5: "G", 4: "H", 34: "I", 38: "J", 40: "K",
        37: "L", 46: "M", 45: "N", 31: "O", 35: "P", 12: "Q", 15: "R", 1: "S", 17: "T", 32: "U",
        9: "V", 13: "W", 7: "X", 16: "Y", 6: "Z",
        18: "1", 19: "2", 20: "3", 21: "4", 23: "5", 22: "6", 26: "7", 28: "8", 25: "9", 29: "0",
    ]
}

public enum TriggerMode: String, CaseIterable, Codable, Identifiable, Sendable {
    /// Hold the key while talking; release to finish.
    case pushToTalk
    /// Press once to start, press again to stop.
    case toggle

    public var id: String { rawValue }
    public var title: String { self == .pushToTalk ? "Push to talk" : "Press to start / stop" }
    public var shortTitle: String { self == .pushToTalk ? "Push to talk" : "Tap to toggle" }
    public var detail: String {
        self == .pushToTalk ? "Hold the key while you speak, release to paste."
                            : "Tap the key to start, tap it again to stop and paste."
    }
}

public enum HotkeyAction: Equatable, Sendable {
    case startRecording
    case stopAndProcess
    case cancel
    case lockedOn
}

/// Pure state machine turning raw key down/up events into recording actions.
///
/// - Hold longer than `holdThreshold`, release: stop and process (hold-to-talk).
/// - Quick tap then a second press within `tapWindow`: lock recording on (hands-free).
///   The next press stops it.
/// - A lone quick tap is discarded.
public final class HotkeyStateMachine {
    public enum Phase: Equatable {
        case idle
        case holding(since: TimeInterval)
        case tapPending(releasedAt: TimeInterval)
        case lockedHeld        // second press of the double-tap is still down
        case locked
        case stopping          // press that stops hands-free; waiting for its release
    }

    public var handsFreeEnabled: Bool
    public var mode: TriggerMode = .pushToTalk
    public var holdThreshold: TimeInterval
    public let tapWindow: TimeInterval
    public private(set) var phase: Phase = .idle

    public init(handsFreeEnabled: Bool = true, holdThreshold: TimeInterval = 0.30, tapWindow: TimeInterval = 0.40) {
        self.handsFreeEnabled = handsFreeEnabled
        self.holdThreshold = holdThreshold
        self.tapWindow = tapWindow
    }

    public var isTapPending: Bool {
        if case .tapPending = phase { return true }
        return false
    }

    public func reset() { phase = .idle }

    public func press(at now: TimeInterval) -> [HotkeyAction] {
        switch phase {
        case .idle:
            if mode == .toggle {
                // Behaves like a hands-free lock from the very first press.
                phase = .lockedHeld
                return [.startRecording, .lockedOn]
            }
            phase = .holding(since: now)
            return [.startRecording]
        case .tapPending(let releasedAt):
            if now - releasedAt <= tapWindow {
                phase = .lockedHeld
                return [.lockedOn]
            }
            phase = .holding(since: now)
            return [.cancel, .startRecording]
        case .locked:
            phase = .stopping
            return [.stopAndProcess]
        case .holding, .lockedHeld, .stopping:
            return []
        }
    }

    public func release(at now: TimeInterval) -> [HotkeyAction] {
        switch phase {
        case .holding(let since):
            if now - since >= holdThreshold {
                phase = .idle
                return [.stopAndProcess]
            }
            if handsFreeEnabled {
                phase = .tapPending(releasedAt: now)
                return []
            }
            phase = .idle
            return [.cancel]
        case .lockedHeld:
            phase = .locked
            return []
        case .stopping:
            phase = .idle
            return []
        case .idle, .tapPending, .locked:
            return []
        }
    }

    /// Call once `tapWindow` has elapsed after a short tap with no second press.
    public func tapWindowElapsed(at now: TimeInterval) -> [HotkeyAction] {
        if case .tapPending(let releasedAt) = phase, now - releasedAt >= tapWindow {
            phase = .idle
            return [.cancel]
        }
        return []
    }
}
