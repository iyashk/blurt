import AppKit
import SwiftUI

@MainActor
final class PillModel: ObservableObject {
    enum Mode: Equatable { case listening, processing, error }

    @Published var mode: Mode = .listening
    /// Smoothed 0...1 microphone level (fast attack, slower release).
    @Published var level: Float = 0
    @Published var heardSound = false
    @Published var locked = false
    @Published var status = ""
    @Published var startDate = Date()
    @Published var frozenElapsed: TimeInterval?

    func reset() {
        mode = .listening
        level = 0
        heardSound = false
        locked = false
        status = ""
        startDate = Date()
        frozenElapsed = nil
    }

    func push(level raw: Float) {
        guard mode == .listening else { return }
        if raw > 0.2 { heardSound = true }
        level = raw > level ? level + (raw - level) * 0.65 : level * 0.86 + raw * 0.14
    }
}

struct PillView: View {
    @ObservedObject var model: PillModel

    var body: some View {
        HStack(spacing: 12) {
            StateDot(model: model)
                .frame(width: 18, height: 18)

            switch model.mode {
            case .error:
                Text(model.status)
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(1)
            case .listening, .processing:
                WaveformView(model: model)
                    .frame(width: 130, height: 30)
                trailing
            }
        }
        .padding(.horizontal, 18)
        .frame(height: 50)
        .background {
            ZStack {
                Capsule().fill(.ultraThinMaterial)
                Capsule().fill(Theme.obsidian.opacity(0.78))
            }
        }
        .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 1))
        .overlay(Capsule().strokeBorder(glow, lineWidth: 1).opacity(0.55))
        .shadow(color: shadowColor.opacity(0.28), radius: 10, y: 3)
        .environment(\.colorScheme, .dark)
    }

    private var glow: LinearGradient {
        switch model.mode {
        case .listening: return LinearGradient(colors: [Theme.cyan, Theme.violet], startPoint: .leading, endPoint: .trailing)
        case .processing: return LinearGradient(colors: [Theme.emerald, .white], startPoint: .leading, endPoint: .trailing)
        case .error: return LinearGradient(colors: [.orange, .orange], startPoint: .leading, endPoint: .trailing)
        }
    }

    private var shadowColor: Color {
        switch model.mode {
        case .listening: return Theme.violet
        case .processing: return Theme.emerald
        case .error: return .orange
        }
    }

    @ViewBuilder private var trailing: some View {
        if model.mode == .processing {
            Text(model.status.isEmpty ? "Transcribing…" : model.status)
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Theme.emerald)
                .frame(minWidth: 82, alignment: .leading)
        } else if model.startDate.timeIntervalSinceNow < -1.5 && !model.heardSound {
            Text("No sound")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(Color.orange)
                .frame(minWidth: 82, alignment: .leading)
                .opacity(0.95)
                .id("silent")
        } else {
            HStack(spacing: 6) {
                if model.locked { Image(systemName: "lock.fill").font(.system(size: 10)).foregroundStyle(Theme.cyan) }
                ElapsedLabel(model: model)
            }
            .frame(minWidth: 82, alignment: .leading)
        }
    }
}

/// Red pulsing dot while recording (the universal "mic is live" signal), spinner while working.
private struct StateDot: View {
    @ObservedObject var model: PillModel

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            ZStack {
                switch model.mode {
                case .listening:
                    let pulse = 0.5 + 0.5 * sin(t * 4)
                    Circle().fill(Color.red.opacity(0.22 + 0.2 * pulse)).scaleEffect(1.0 + 0.25 * pulse)
                    Circle().fill(Color(hex: 0xFF4D5E)).frame(width: 9, height: 9)
                case .processing:
                    Circle().trim(from: 0, to: 0.7)
                        .stroke(Theme.emerald, style: StrokeStyle(lineWidth: 2.2, lineCap: .round))
                        .rotationEffect(.degrees(t * 360))
                        .frame(width: 14, height: 14)
                case .error:
                    Image(systemName: "exclamationmark.triangle.fill")
                        .font(.system(size: 13, weight: .bold)).foregroundStyle(Color.orange)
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
                .font(.system(size: 13, weight: .medium, design: .monospaced))
                .foregroundStyle(Theme.textPrimary.opacity(0.85))
        }
    }
}

private struct WaveformView: View {
    @ObservedObject var model: PillModel
    private let count = 20

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            HStack(spacing: 3.5) {
                ForEach(0..<count, id: \.self) { i in
                    Capsule()
                        .fill(color(i))
                        .frame(width: 3, height: height(i, t))
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    private func height(_ i: Int, _ t: Double) -> CGFloat {
        let f = Double(i) / Double(count - 1)
        let envelope = pow(sin(.pi * (f * 0.9 + 0.05)), 0.9)
        switch model.mode {
        case .listening:
            let wobble = 0.55 + 0.45 * abs(sin(t * 9 + Double(i) * 1.7))
            return 3 + CGFloat(Double(model.level) * envelope * wobble) * 27
        case .processing:
            let wave = 0.5 + 0.5 * sin(t * 4.5 - Double(i) * 0.5)
            return 4 + CGFloat(envelope * wave) * 14
        case .error:
            return 3
        }
    }

    private func color(_ i: Int) -> some ShapeStyle {
        let f = Double(i) / Double(count - 1)
        if model.mode == .processing {
            return AnyShapeStyle(Theme.emerald.opacity(0.55 + 0.45 * (0.5 + 0.5 * sin(Date.timeIntervalSinceReferenceDate * 4.5 - Double(i) * 0.5))))
        }
        return AnyShapeStyle(Theme.mix(Theme.cyan, Theme.violet, f))
    }
}

@MainActor
final class PillController {
    let model = PillModel()
    private var panel: NSPanel?
    private var hideWork: DispatchWorkItem?
    private static let size = NSSize(width: 360, height: 84)   // fixed; the pill is centered inside

    func show() {
        hideWork?.cancel()
        let panel = self.panel ?? makePanel()
        self.panel = panel
        position(panel)
        if !panel.isVisible {
            panel.alphaValue = 0
            panel.orderFrontRegardless()
        }
        NSAnimationContext.runAnimationGroup { $0.duration = 0.15; panel.animator().alphaValue = 1 }
    }

    func hide(after delay: TimeInterval = 0) {
        hideWork?.cancel()
        let work = DispatchWorkItem { [weak self] in
            guard let panel = self?.panel else { return }
            NSAnimationContext.runAnimationGroup({ $0.duration = 0.2; panel.animator().alphaValue = 0 },
                                                 completionHandler: { panel.orderOut(nil) })
        }
        hideWork = work
        DispatchQueue.main.asyncAfter(deadline: .now() + delay, execute: work)
    }

    private func makePanel() -> NSPanel {
        let root = PillView(model: model).frame(width: Self.size.width, height: Self.size.height)
        let host = NSHostingView(rootView: root)
        host.frame = NSRect(origin: .zero, size: Self.size)
        let p = NSPanel(contentRect: host.frame,
                        styleMask: [.borderless, .nonactivatingPanel],
                        backing: .buffered, defer: false)
        p.contentView = host
        p.isOpaque = false
        p.backgroundColor = .clear
        p.hasShadow = false             // the SwiftUI view draws its own glow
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
        panel.setFrame(NSRect(x: f.midX - Self.size.width / 2, y: f.minY + 12,
                              width: Self.size.width, height: Self.size.height), display: true)
    }
}
