import SwiftUI
import AppKit
import Combine

@main
struct BlurtApp: App {
    @NSApplicationDelegateAdaptor(AppDelegate.self) private var delegate

    var body: some Scene {
        // All UI is managed by AppDelegate (status item, popover, windows).
        Settings { EmptyView() }
    }
}

@MainActor
final class Windows {
    static let shared = Windows()
    private var settings: NSWindow?
    private var onboarding: NSWindow?

    /// First-run wizard until set up, otherwise the control center.
    func showMain() {
        AppState.shared.hasOnboarded ? showSettings() : showOnboarding()
    }

    private var hasVisibleWindow: Bool { [settings, onboarding].contains { $0?.isVisible == true } }

    /// While one of our windows is open Blurt behaves like a normal app (Dock icon, Cmd-Tab);
    /// once they're all closed it returns to being a quiet menu-bar app.
    private func syncActivationPolicy() {
        NSApp.setActivationPolicy(hasVisibleWindow ? .regular : .accessory)
    }

    func showSettings() {
        show(&settings, title: "Blurt Settings", size: NSSize(width: 720, height: 480)) {
            AnyView(SettingsView().environmentObject(AppState.shared))
        }
    }

    func showOnboarding() {
        show(&onboarding, title: "Welcome to Blurt", size: NSSize(width: 560, height: 520)) {
            AnyView(OnboardingView(finish: { [weak self] in self?.onboarding?.close() }).environmentObject(AppState.shared))
        }
    }

    private func show(_ slot: inout NSWindow?, title: String, size: NSSize, content: () -> AnyView) {
        if slot == nil {
            let w = NSWindow(contentRect: NSRect(origin: .zero, size: size),
                             styleMask: [.titled, .closable, .miniaturizable, .fullSizeContentView],
                             backing: .buffered, defer: false)
            w.title = title
            w.titlebarAppearsTransparent = true
            w.titleVisibility = .hidden
            w.isMovableByWindowBackground = true
            w.backgroundColor = NSColor(Theme.obsidian)
            w.appearance = NSAppearance(named: .darkAqua)
            w.isReleasedWhenClosed = false
            w.contentViewController = NSHostingController(rootView: content())
            w.center()
            NotificationCenter.default.addObserver(forName: NSWindow.willCloseNotification, object: w, queue: .main) { [weak self] _ in
                DispatchQueue.main.async { MainActor.assumeIsolated { self?.syncActivationPolicy() } }
            }
            slot = w
        }
        NSApp.setActivationPolicy(.regular)
        NSApp.activate(ignoringOtherApps: true)
        slot?.makeKeyAndOrderFront(nil)
    }
}

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate {
    private let state = AppState.shared
    private var statusItem: NSStatusItem!
    private let popover = NSPopover()
    private var cancellables = Set<AnyCancellable>()

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)

        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            button.target = self
            button.action = #selector(togglePopover(_:))
            button.toolTip = "Blurt"
        }
        updateStatusIcon()

        popover.behavior = .transient
        popover.appearance = NSAppearance(named: .darkAqua)
        popover.contentViewController = NSHostingController(
            rootView: PopoverView(close: { [weak self] in self?.popover.performClose(nil) }).environmentObject(state))

        state.onStatusChange = { [weak self] in self?.updateStatusIcon() }
        state.start()

        // Opening the app from Applications/Spotlight shows a window; a login-item launch stays quiet.
        if !launchedAsLoginItem { Windows.shared.showMain() }
        handleDebugFlags()
    }

    /// Developer aid: `Blurt --show-settings | --show-onboarding | --show-popover | --demo-pill`
    private func handleDebugFlags() {
        let args = CommandLine.arguments
        if args.contains("--show-settings") { Windows.shared.showSettings() }
        if args.contains("--show-onboarding") { Windows.shared.showOnboarding() }
        if args.contains("--show-popover") {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.togglePopover(nil) }
        }
        if let a = args.first(where: { $0.hasPrefix("--demo-pill-state=") }) {
            state.runPillDemo(String(a.dropFirst("--demo-pill-state=".count)))
        }
        if let i = args.firstIndex(of: "--snapshot"), i + 1 < args.count {
            let dir = args[i + 1]
            DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
                for (n, w) in NSApp.windows.enumerated() where w.isVisible {
                    guard let v = w.contentView,
                          let rep = v.bitmapImageRepForCachingDisplay(in: v.bounds) else { continue }
                    v.cacheDisplay(in: v.bounds, to: rep)
                    try? rep.representation(using: .png, properties: [:])?
                        .write(to: URL(fileURLWithPath: "\(dir)/win\(n)-\(Int(v.bounds.width))x\(Int(v.bounds.height)).png"))
                }
                NSApp.terminate(nil)
            }
        }
    }

    /// Clicking Blurt in Applications / the Dock while it's already running brings the window back.
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        Windows.shared.showMain()
        return true
    }

    private var launchedAsLoginItem: Bool {
        let e = NSAppleEventManager.shared().currentAppleEvent
        return e?.paramDescriptor(forKeyword: keyAEPropData)?.enumCodeValue == keyAELaunchedAsLogInItem
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }

    @objc private func togglePopover(_ sender: Any?) {
        guard let button = statusItem.button else { return }
        if popover.isShown {
            popover.performClose(sender)
        } else {
            state.refreshPermissions()
            popover.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
            popover.contentViewController?.view.window?.makeKey()
        }
    }

    private func updateStatusIcon() {
        let symbol: String
        var color: NSColor?
        switch state.phase {
        case .idle: symbol = "waveform"
        case .recording: symbol = "record.circle.fill"; color = .systemRed
        case .processing: symbol = "waveform.badge.magnifyingglass"; color = NSColor(Theme.emerald)
        }
        var config = NSImage.SymbolConfiguration(pointSize: 15, weight: .medium)
        if let color { config = config.applying(.init(paletteColors: [color])) }
        let img = NSImage(systemSymbolName: symbol, accessibilityDescription: "Blurt")?.withSymbolConfiguration(config)
        img?.isTemplate = (color == nil)   // template follows the menu bar's light/dark tint
        statusItem.button?.image = img
    }
}
