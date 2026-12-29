import AppKit
import CoreGraphics
import BlurtCore

/// Global hotkey via a CGEventTap. Swallows the bound key so it never reaches the focused app.
/// Needs Accessibility permission; `start()` returns false until it has been granted.
@MainActor
final class HotkeyManager {
    var hotKey: HotKey = .rightOption
    /// While true (e.g. the user is rebinding the key) events pass through untouched.
    var suspended = false
    var onPress: (() -> Void)?
    var onRelease: (() -> Void)?

    private var tap: CFMachPort?
    private var source: CFRunLoopSource?
    private var isDown = false

    var isRunning: Bool { tap != nil }

    @discardableResult
    func start() -> Bool {
        if tap != nil { return true }
        let types: [CGEventType] = [.keyDown, .keyUp, .flagsChanged]
        let mask = types.reduce(CGEventMask(0)) { $0 | (CGEventMask(1) << $1.rawValue) }
        let me = Unmanaged.passUnretained(self).toOpaque()
        guard let tap = CGEvent.tapCreate(tap: .cgSessionEventTap,
                                          place: .headInsertEventTap,
                                          options: .defaultTap,
                                          eventsOfInterest: mask,
                                          callback: hotkeyTapCallback,
                                          userInfo: me) else { return false }
        let src = CFMachPortCreateRunLoopSource(kCFAllocatorDefault, tap, 0)
        CFRunLoopAddSource(CFRunLoopGetMain(), src, .commonModes)
        CGEvent.tapEnable(tap: tap, enable: true)
        self.tap = tap
        self.source = src
        return true
    }

    func stop() {
        if let tap { CGEvent.tapEnable(tap: tap, enable: false) }
        if let source { CFRunLoopRemoveSource(CFRunLoopGetMain(), source, .commonModes) }
        tap = nil
        source = nil
        isDown = false
        holdTimer?.invalidate()
        gate.reset()
    }

    /// Returns true when the event should be swallowed.
    fileprivate func handle(type: CGEventType, event: CGEvent) -> Bool {
        if type == .tapDisabledByTimeout || type == .tapDisabledByUserInput {
            if let tap { CGEvent.tapEnable(tap: tap, enable: true) }
            return false
        }
        guard !suspended else { return false }
        let code = Int(event.getIntegerValueField(.keyboardEventKeycode))
        if !hotKey.isModifier { return handleKeyEvent(type: type, event: event, code: code) }
        guard code == hotKey.keyCode else { return false }

        if hotKey.isModifier {
            guard type == .flagsChanged, let mask = HotKey.modifierMask(forKeyCode: code) else { return false }
            let down = (event.flags.rawValue & mask) != 0
            if down != isDown {
                isDown = down
                down ? onPress?() : onRelease?()
            }
            return true
        }

        return handleRegularKey(type: type, event: event, code: code)
    }

    // MARK: Regular (non-modifier) keys: see HeldKeyGate for the rules.

    private static let holdDelay: TimeInterval = 0.25
    private static let replayMarker: Int64 = 0xB1B17
    private let gate = HeldKeyGate()
    private var holdTimer: Timer?

    private func handleRegularKey(type: CGEventType, event: CGEvent, code: Int) -> Bool {
        handleKeyEvent(type: type, event: event, code: code)
    }

    /// Runs for every key event while a regular hotkey is bound (also for *other* keys, so
    /// rollover typing keeps its order).
    fileprivate func handleKeyEvent(type: CGEventType, event: CGEvent, code: Int) -> Bool {
        if event.getIntegerValueField(.eventSourceUserData) == Self.replayMarker { return false }
        let flags = event.flags.rawValue
        let out: GateOutput
        switch type {
        case .keyDown: out = gate.keyDown(code: code, flags: flags, hotkeyCode: hotKey.keyCode)
        case .keyUp: out = gate.keyUp(code: code, flags: flags, hotkeyCode: hotKey.keyCode)
        default: return false
        }
        run(out.actions)
        return out.swallow
    }

    private func run(_ actions: [GateAction]) {
        for a in actions {
            switch a {
            case .startTimer:
                holdTimer?.invalidate()
                holdTimer = Timer.scheduledTimer(withTimeInterval: Self.holdDelay, repeats: false) { [weak self] _ in
                    MainActor.assumeIsolated {
                        guard let self else { return }
                        self.run(self.gate.timerFired())
                    }
                }
            case .cancelTimer:
                holdTimer?.invalidate()
            case .activate:
                isDown = true
                onPress?()
            case .release:
                isDown = false
                onRelease?()
            case .replay(let code, let flags, let down):
                guard let e = CGEvent(keyboardEventSource: nil, virtualKey: CGKeyCode(code), keyDown: down) else { continue }
                e.flags = CGEventFlags(rawValue: flags)
                e.setIntegerValueField(.eventSourceUserData, value: Self.replayMarker)
                e.post(tap: .cghidEventTap)
            }
        }
    }
}

private func hotkeyTapCallback(proxy: CGEventTapProxy, type: CGEventType, event: CGEvent,
                               userInfo: UnsafeMutableRawPointer?) -> Unmanaged<CGEvent>? {
    guard let userInfo else { return Unmanaged.passUnretained(event) }
    let manager = Unmanaged<HotkeyManager>.fromOpaque(userInfo).takeUnretainedValue()
    // The tap's run-loop source is on the main run loop, so this is always the main thread.
    let swallow = MainActor.assumeIsolated { manager.handle(type: type, event: event) }
    return swallow ? nil : Unmanaged.passUnretained(event)
}
