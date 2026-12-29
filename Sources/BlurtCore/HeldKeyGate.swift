import Foundation

public enum GateAction: Equatable, Sendable {
    case startTimer
    case cancelTimer
    case activate                                   // hold confirmed: start dictation
    case release                                    // hotkey released after activation
    case replay(code: Int, flags: UInt64, down: Bool)   // re-send a held-back keystroke
}

public struct GateOutput: Equatable, Sendable {
    public var swallow: Bool
    public var actions: [GateAction]
    static let pass = GateOutput(swallow: false, actions: [])
}

/// Decides what to do with a *regular* (non-modifier) hotkey such as Space so that it keeps
/// working for typing:
///  - quick tap        -> the keystroke is replayed unchanged
///  - hold             -> becomes the dictation hotkey (nothing is typed)
///  - another key pressed while the hotkey is still down (fast typing / rollover)
///                     -> the hotkey is replayed first, then that key, preserving order
///  - Cmd/Ctrl/Option combos always pass straight through
/// Pure logic: the event tap executes the returned actions.
public final class HeldKeyGate {
    public static let commandMask: UInt64 = 0x100000
    public static let controlMask: UInt64 = 0x040000
    public static let optionMask: UInt64 = 0x080000

    enum Phase: Equatable { case idle, pending(flags: UInt64), active, flushed }
    private(set) var phase: Phase = .idle
    private var replayedDown = Set<Int>()

    public init() {}

    public func reset() { phase = .idle; replayedDown.removeAll() }

    public func keyDown(code: Int, flags: UInt64, hotkeyCode: Int) -> GateOutput {
        if code == hotkeyCode {
            switch phase {
            case .idle:
                if flags & (Self.commandMask | Self.controlMask | Self.optionMask) != 0 { return .pass }
                phase = .pending(flags: flags)
                return GateOutput(swallow: true, actions: [.startTimer])
            case .pending, .active:
                return GateOutput(swallow: true, actions: [])      // auto-repeat while deciding / recording
            case .flushed:
                return .pass                                        // held-down typing continues normally
            }
        }
        if case .pending(let f) = phase {
            phase = .flushed
            replayedDown.insert(code)
            return GateOutput(swallow: true, actions: [
                .cancelTimer,
                .replay(code: hotkeyCode, flags: f, down: true),
                .replay(code: hotkeyCode, flags: f, down: false),
                .replay(code: code, flags: flags, down: true),
            ])
        }
        return .pass
    }

    public func keyUp(code: Int, flags: UInt64, hotkeyCode: Int) -> GateOutput {
        if code == hotkeyCode {
            switch phase {
            case .active:
                phase = .idle
                return GateOutput(swallow: true, actions: [.release])
            case .pending(let f):
                phase = .idle
                return GateOutput(swallow: true, actions: [
                    .cancelTimer,
                    .replay(code: code, flags: f, down: true),
                    .replay(code: code, flags: f, down: false),
                ])
            case .flushed:
                phase = .idle
                return GateOutput(swallow: true, actions: [])       // its "up" was already replayed
            case .idle:
                return .pass
            }
        }
        if replayedDown.remove(code) != nil {
            return GateOutput(swallow: true, actions: [.replay(code: code, flags: flags, down: false)])
        }
        return .pass
    }

    public func timerFired() -> [GateAction] {
        if case .pending = phase { phase = .active; return [.activate] }
        return []
    }
}
