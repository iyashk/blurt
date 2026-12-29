import SwiftUI
import AppKit
import BlurtCore

/// Click, then press any key (or tap a modifier like Right Option / Fn) to bind it.
struct HotkeyRecorder: View {
    @EnvironmentObject var state: AppState
    /// When false the idle label reads "Change Key" (used next to a separate keycap preview).
    var showsKey = true
    @State private var capturing = false
    @State private var monitor: Any?

    var body: some View {
        Button {
            capturing ? stopCapture() : startCapture()
        } label: {
            HStack(spacing: 8) {
                Image(systemName: capturing ? "keyboard.badge.ellipsis" : "keyboard")
                Text(capturing ? "Press a key…" : (showsKey ? state.hotKey.displayName : "Change Key"))
                    .font(.system(size: 14, weight: .semibold, design: .monospaced))
            }
            .frame(minWidth: 150)
        }
        .buttonStyle(GradientButtonStyle(prominent: capturing))
        .onDisappear { stopCapture() }
    }

    private func startCapture() {
        capturing = true
        state.rebindingHotkey = true
        monitor = NSEvent.addLocalMonitorForEvents(matching: [.keyDown, .flagsChanged]) { event in
            let code = Int(event.keyCode)
            if event.type == .keyDown {
                if code == 53 { stopCapture(); return nil }   // Esc cancels
                if event.isARepeat { return nil }
                state.hotKey = HotKey(keyCode: code, isModifier: false)
                stopCapture()
                return nil
            }
            // flagsChanged: accept only the press of a modifier-only key.
            if let mask = HotKey.modifierMask(forKeyCode: code),
               (UInt64(event.modifierFlags.rawValue) & mask) != 0 {
                state.hotKey = HotKey(keyCode: code, isModifier: true)
                stopCapture()
            }
            return nil
        }
    }

    private func stopCapture() {
        if let monitor { NSEvent.removeMonitor(monitor) }
        monitor = nil
        capturing = false
        state.rebindingHotkey = false
    }
}
