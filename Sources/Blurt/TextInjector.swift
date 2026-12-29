import AppKit
import ApplicationServices

/// Pastes text at the cursor by borrowing the clipboard, and reads the current selection.
@MainActor
enum TextInjector {
    private typealias Snapshot = [[(type: NSPasteboard.PasteboardType, data: Data)]]

    private static let kVK_ANSI_C: CGKeyCode = 8
    private static let kVK_ANSI_V: CGKeyCode = 9
    private static let kVK_Return: CGKeyCode = 36

    // MARK: Paste

    static func paste(_ text: String, restoreDelay: TimeInterval = 0.18) async {
        let pb = NSPasteboard.general
        let saved = snapshot(pb)
        pb.clearContents()
        pb.setString(text, forType: .string)
        // Ask clipboard managers not to record this temporary item.
        pb.setData(Data(), forType: NSPasteboard.PasteboardType("org.nspasteboard.TransientType"))
        pb.setData(Data(), forType: NSPasteboard.PasteboardType("org.nspasteboard.ConcealedType"))
        let ourChange = pb.changeCount

        postKey(kVK_ANSI_V, flags: .maskCommand)
        try? await Task.sleep(nanoseconds: UInt64(restoreDelay * 1_000_000_000))

        // Only restore if nobody else touched the clipboard meanwhile.
        if pb.changeCount == ourChange { restore(saved, to: pb) }
    }

    static func pressReturn() {
        postKey(kVK_Return, flags: [])
    }

    // MARK: Selection (Command Mode)

    /// Returns the currently selected text, or nil when nothing is selected.
    static func readSelection() async -> String? {
        // Prefer Accessibility: it tells us "no selection" without sending Cmd+C, which in some
        // editors (e.g. VS Code) copies the whole line when nothing is selected.
        switch accessibilitySelection() {
        case .some(let s) where s.isEmpty: return nil
        case .some(let s): return s
        case .none: break   // AX can't tell; fall back to Cmd+C
        }

        let pb = NSPasteboard.general
        let saved = snapshot(pb)
        pb.clearContents()
        let baseline = pb.changeCount
        postKey(kVK_ANSI_C, flags: .maskCommand)
        var result: String?
        for _ in 0..<12 {
            try? await Task.sleep(nanoseconds: 20_000_000)
            if pb.changeCount != baseline { result = pb.string(forType: .string); break }
        }
        restore(saved, to: pb)
        if let r = result, !r.isEmpty { return r }
        return nil
    }

    /// nil = unknown, "" = focused element reports no selection.
    private static func accessibilitySelection() -> String? {
        let system = AXUIElementCreateSystemWide()
        var focused: CFTypeRef?
        guard AXUIElementCopyAttributeValue(system, kAXFocusedUIElementAttribute as CFString, &focused) == .success,
              let focused else { return nil }
        var value: CFTypeRef?
        let err = AXUIElementCopyAttributeValue(focused as! AXUIElement, kAXSelectedTextAttribute as CFString, &value)
        guard err == .success else { return nil }
        return (value as? String) ?? ""
    }

    // MARK: Helpers

    private static func postKey(_ code: CGKeyCode, flags: CGEventFlags) {
        let src = CGEventSource(stateID: .combinedSessionState)
        for down in [true, false] {
            guard let e = CGEvent(keyboardEventSource: src, virtualKey: code, keyDown: down) else { continue }
            e.flags = flags   // explicit, so a still-held hotkey modifier can't leak in
            e.post(tap: .cghidEventTap)
        }
    }

    private static func snapshot(_ pb: NSPasteboard) -> Snapshot {
        (pb.pasteboardItems ?? []).map { item in
            item.types.compactMap { t in item.data(forType: t).map { (t, $0) } }
        }
    }

    private static func restore(_ snap: Snapshot, to pb: NSPasteboard) {
        pb.clearContents()
        guard !snap.isEmpty else { return }
        let items = snap.map { entries -> NSPasteboardItem in
            let item = NSPasteboardItem()
            for (t, d) in entries { item.setData(d, forType: t) }
            return item
        }
        pb.writeObjects(items)
    }
}
