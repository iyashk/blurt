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
    }

    /// Returns true when the event should be swallowed.
    fileprivate func handle(type: CGEventType, event: CGEvent) -> Bool {
        if type == .tapDisabledByTimeout || type == .tapDisabledByUserInput {
            if let tap { CGEvent.tapEnable(tap: tap, enable: true) }
            return false
        }
        guard !suspended else { return false }
        let code = Int(event.getIntegerValueField(.keyboardEventKeycode))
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

        switch type {
        case .keyDown:
            if event.getIntegerValueField(.keyboardEventAutorepeat) == 0, !isDown {
                isDown = true
                onPress?()
            }
            return true
        case .keyUp:
            if isDown {
                isDown = false
                onRelease?()
            }
            return true
        default:
            return false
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
