import AppKit
import SwiftUI

@MainActor
final class PillModel: ObservableObject {
    enum Mode: Equatable { case idle, listening, processing, done, error }

    @Published var mode: Mode = .idle
    /// Smoothed 0...1 microphone level (fast attack, slower release).
    @Published var level: Float = 0
    @Published var heardSound = false
    @Published var locked = false
    @Published var status = ""
    @Published var startDate = Date()
    @Published var frozenElapsed: TimeInterval?

    func setMode(_ m: Mode) {
        withAnimation(Theme.spring) { mode = m }
    }

    func beginListening() {
        level = 0; heardSound = false; locked = false; status = ""
        startDate = Date(); frozenElapsed = nil
        setMode(.listening)
    }

    func push(level raw: Float) {
        guard mode == .listening else { return }
        if raw > 0.2 { heardSound = true }
        level = raw > level ? level + (raw - level) * 0.65 : level * 0.86 + raw * 0.14
    }
}

/// One container that morphs between a tiny emerald-dot capsule and the full recording pill.
/// Collapsed: ONLY the dot is in the layout (no hidden/zero-opacity views), so the capsule
/// hugs it symmetrically.
struct PillView: View {
    @ObservedObject var model: PillModel

    private var expanded: Bool { model.mode == .listening || model.mode == .processing || model.mode == .error }

    var body: some View {
        HStack(spacing: expanded ? 11 : 0) {
            LeadingGlyph(model: model)
                .frame(width: 12, height: 12)

            switch model.mode {
            case .listening:
                WaveformView(model: model)
                    .frame(width: 96, height: 24)
                    .transition(.opacity.combined(with: .scale(scale: 0.9, anchor: .leading)))
                trailingListening
                    .transition(.opacity)
            case .processing:
                ShimmerText(text: "Cleaning…")
                    .transition(.opacity)
            case .error:
                Text(model.status)
                    .font(.system(size: 12.5, weight: .medium))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(1)
                    .transition(.opacity)
            case .idle, .done:
                EmptyView()
            }
        }
        .padding(.horizontal, expanded ? 16 : 5)
        .frame(height: expanded ? 40 : 22)
        .background {
            ZStack {
                Capsule().fill(.ultraThinMaterial)
                Capsule().fill(Theme.obsidian.opacity(0.82))
            }
        }
        .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 1))
        .overlay(Capsule().strokeBorder(Theme.emerald.opacity(model.mode == .listening ? 0.35 : 0), lineWidth: 1))
        .shadow(color: .black.opacity(0.35), radius: 10, y: 3)
        .environment(\.colorScheme, .dark)
        .animation(Theme.spring, value: model.mode)
    }

    @ViewBuilder private var trailingListening: some View {
        if model.startDate.timeIntervalSinceNow < -1.5 && !model.heardSound {
            Text("No sound")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(Theme.textSecondary)
        } else {
            HStack(spacing: 6) {
                if model.locked { Image(systemName: "lock.fill").font(.system(size: 9)).foregroundStyle(Theme.emerald) }
                ElapsedLabel(model: model)
            }
        }
    }
}

/// Emerald dot (idle), breathing dot (listening), pulsing ring (cleaning), checkmark (done).
private struct LeadingGlyph: View {
    @ObservedObject var model: PillModel

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            ZStack {
                switch model.mode {
                case .idle:
                    Circle().fill(Theme.emerald).frame(width: 8, height: 8)
                case .listening:
                    let b = 0.5 + 0.5 * sin(t * 2.6)                 // gentle breathing
                    Circle().fill(Theme.emerald.opacity(0.18 + 0.14 * b)).scaleEffect(1.0 + 0.25 * b)
                    Circle().fill(Theme.emerald).frame(width: 8, height: 8).opacity(0.78 + 0.22 * b)
                case .processing:
                    let p = (t * 0.9).truncatingRemainder(dividingBy: 1)
                    Circle().stroke(Theme.emerald.opacity(0.7 * (1 - p)), lineWidth: 1.5)
                        .frame(width: 12, height: 12).scaleEffect(0.55 + 0.45 * p)
                    Circle().fill(Theme.emerald).frame(width: 6, height: 6)
                case .done:
                    Image(systemName: "checkmark").font(.system(size: 11, weight: .heavy)).foregroundStyle(Theme.emerald)
                        .transition(.scale.combined(with: .opacity))
                case .error:
                    Image(systemName: "exclamationmark").font(.system(size: 11, weight: .heavy)).foregroundStyle(Theme.textPrimary)
                }
            }
        }
    }
}

private struct ElapsedLabel: View {
    @ObservedObject var model: PillModel

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.2)) { ctx in
            let e = max(0, model.frozenElapsed ?? ctx.date.timeIntervalSince(model.startDate))
            Text(String(format: "%d:%02d", Int(e) / 60, Int(e) % 60))
                .font(Theme.mono(12.5))
                .foregroundStyle(Theme.textPrimary.opacity(0.85))
                .fixedSize()
        }
    }
}

private struct ShimmerText: View {
    let text: String

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { ctx in
            let phase = (ctx.date.timeIntervalSinceReferenceDate / 1.5).truncatingRemainder(dividingBy: 1)
            Text(text)
                .font(.system(size: 12.5, weight: .medium))
                .foregroundStyle(Theme.textSecondary)
                .fixedSize()
                .overlay {
                    GeometryReader { g in
                        LinearGradient(colors: [.clear, Theme.textPrimary, .clear], startPoint: .leading, endPoint: .trailing)
                            .frame(width: g.size.width * 0.6)
                            .offset(x: -g.size.width * 0.6 + phase * g.size.width * 1.6)
                    }
                    .mask(Text(text).font(.system(size: 12.5, weight: .medium)).fixedSize())
                }
        }
    }
}

private struct WaveformView: View {
    @ObservedObject var model: PillModel
    private let count = 16

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            HStack(spacing: 3) {
                ForEach(0..<count, id: \.self) { i in
                    let f = Double(i) / Double(count - 1)
                    let envelope = pow(sin(.pi * (f * 0.9 + 0.05)), 0.9)
                    let wobble = 0.55 + 0.45 * abs(sin(t * 9 + Double(i) * 1.7))
                    Capsule()
                        .fill(Color.white.opacity(0.55 + 0.4 * envelope))
                        .frame(width: 3, height: 3 + CGFloat(Double(model.level) * envelope * wobble) * 21)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }
}

@MainActor
final class PillController {
    let model = PillModel()
    var autoHide = false
    private var panel: NSPanel?
    private var work: DispatchWorkItem?
    private static let size = NSSize(width: 360, height: 84)   // fixed transparent canvas; pill is centred in it

    /// Bring the pill up for an active state (listening / error).
    func show() {
        work?.cancel()
        let panel = self.panel ?? makePanel()
        self.panel = panel
        position(panel)
        if !panel.isVisible { panel.alphaValue = 0; panel.orderFrontRegardless() }
        NSAnimationContext.runAnimationGroup { $0.duration = 0.2; panel.animator().alphaValue = 1 }
    }

    /// Return to the resting state: a tiny emerald-dot capsule, or fully hidden when auto-hide is on.
    func rest(after delay: TimeInterval = 0) {
        work?.cancel()
        let item = DispatchWorkItem { [weak self] in self?.applyRest() }
        work = item
        if delay <= 0 { item.perform() } else { DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: item) }
    }

    /// Re-apply the resting appearance (also called when the auto-hide setting changes).
    func applyRest() {
        model.setMode(.idle)
        if autoHide {
            guard let panel, panel.isVisible else { return }
            NSAnimationContext.runAnimationGroup({ $0.duration = 0.3; panel.animator().alphaValue = 0 },
                                                 completionHandler: { if self.autoHide { panel.orderOut(nil) } })
        } else {
            let panel = self.panel ?? makePanel()
            self.panel = panel
            if !panel.isVisible { position(panel); panel.alphaValue = 0; panel.orderFrontRegardless() }
            NSAnimationContext.runAnimationGroup { $0.duration = 0.3; panel.animator().alphaValue = 1 }
        }
    }

    /// Checkmark flash (~0.2 s of full visibility), then collapse.
    func flashDone() {
        work?.cancel()
        model.setMode(.done)
        rest(after: 0.45)
    }

    private func makePanel() -> NSPanel {
        let root = PillView(model: model).frame(width: Self.size.width, height: Self.size.height)
        let host = NSHostingView(rootView: root)
        host.frame = NSRect(origin: .zero, size: Self.size)
        let p = NSPanel(contentRect: host.frame, styleMask: [.borderless, .nonactivatingPanel],
                        backing: .buffered, defer: false)
        p.contentView = host
        p.isOpaque = false
        p.backgroundColor = .clear
        p.hasShadow = false
        p.level = .screenSaver          // above fullscreen apps
        p.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .stationary, .ignoresCycle]
        p.ignoresMouseEvents = true
        p.hidesOnDeactivate = false
        p.isReleasedWhenClosed = false
        return p
    }

    private func position(_ panel: NSPanel) {
        let mouse = NSEvent.mouseLocation
        let screen = NSScreen.screens.first { NSMouseInRect(mouse, $0.frame, false) } ?? NSScreen.main
        guard let screen else { return }
        let f = screen.visibleFrame
        panel.setFrame(NSRect(x: f.midX - Self.size.width / 2, y: f.minY + 8,
                              width: Self.size.width, height: Self.size.height), display: true)
    }
}
