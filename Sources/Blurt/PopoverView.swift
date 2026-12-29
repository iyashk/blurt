import SwiftUI
import BlurtCore

struct PopoverView: View {
    @EnvironmentObject var state: AppState
    var close: () -> Void = {}

    private var fraction: Double { min(1, state.usageSeconds / UsageTracker.dailyLimitSeconds) }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            header
            usageCard
            VStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("TRIGGER").font(.system(size: 10, weight: .semibold)).tracking(1).foregroundStyle(Theme.textSecondary)
                    TriggerPicker(selection: $state.triggerMode)
                    Text(state.triggerMode.detail).font(.system(size: 11)).foregroundStyle(Theme.textSecondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                if state.triggerMode == .pushToTalk {
                    Divider().overlay(Theme.border)
                    Toggle(isOn: $state.handsFree) {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Hands-Free Mode").font(.system(size: 13, weight: .medium))
                            Text("Double-tap \(state.hotKey.displayName) to lock recording")
                                .font(.system(size: 11)).foregroundStyle(Theme.textSecondary)
                        }
                    }
                    .toggleStyle(.switch)
                    .tint(Theme.cyan)
                }

                Divider().overlay(Theme.border)

                VStack(alignment: .leading, spacing: 8) {
                    Text("STYLE").font(.system(size: 10, weight: .semibold)).tracking(1).foregroundStyle(Theme.textSecondary)
                    FlowChips(selection: $state.style)
                }
            }
            .card()

            if !state.hasAPIKey || !state.axTrusted || state.micStatus != .authorized {
                Button("Finish setup…") { close(); Windows.shared.showOnboarding() }
                    .buttonStyle(GradientButtonStyle())
                    .frame(maxWidth: .infinity)
            }

            HStack {
                Button { close(); Windows.shared.showSettings() } label: { Label("Settings", systemImage: "gearshape") }
                    .buttonStyle(GradientButtonStyle(prominent: false))
                Spacer()
                Button { NSApp.terminate(nil) } label: { Label("Quit", systemImage: "power") }
                    .buttonStyle(GradientButtonStyle(prominent: false))
            }
        }
        .padding(16)
        .frame(width: 320)
        .background(ZStack(alignment: .top) { Theme.obsidian; AmbientGlow().frame(height: 160) })
        .foregroundStyle(Theme.textPrimary)
        .environment(\.colorScheme, .dark)
        .onAppear { state.refreshPermissions() }
    }

    private var header: some View {
        HStack(spacing: 10) {
            ZStack {
                Circle().fill(Theme.accentDiagonal).frame(width: 26, height: 26)
                Image(systemName: "waveform").font(.system(size: 12, weight: .bold)).foregroundStyle(.black.opacity(0.8))
            }
            Text("Blurt").font(.system(size: 17, weight: .bold, design: .rounded))
            Spacer()
            HStack(spacing: 6) {
                Circle().fill(state.hotkeyActive ? Theme.emerald : Color.orange).frame(width: 7, height: 7)
                Text(state.hotkeyActive ? "Ready · \(state.hotKey.displayName)" : "Hotkey off")
                    .font(.system(size: 11)).foregroundStyle(Theme.textSecondary)
            }
        }
    }

    private var usageCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("TODAY'S GROQ AUDIO").font(.system(size: 10, weight: .semibold)).tracking(1).foregroundStyle(Theme.textSecondary)
                Spacer()
                Text("\(Int(state.usageSeconds).formatted()) / \(Int(UsageTracker.dailyLimitSeconds).formatted()) s")
                    .font(.system(size: 11, design: .monospaced)).foregroundStyle(Theme.textSecondary)
            }
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Color.white.opacity(0.07))
                    Capsule().fill(Theme.accent)
                        .frame(width: max(fraction > 0 ? 6 : 0, geo.size.width * fraction))
                }
            }
            .frame(height: 8)
            Text(String(format: "%.0f min used · %.1f h left today", state.usageSeconds / 60,
                        max(0, UsageTracker.dailyLimitSeconds - state.usageSeconds) / 3600))
                .font(.system(size: 11)).foregroundStyle(Theme.textSecondary)
        }
        .card()
    }
}

private struct FlowChips: View {
    @Binding var selection: Style

    var body: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: 80), spacing: 6)], alignment: .leading, spacing: 6) {
            ForEach(Style.allCases) { style in
                let on = style == selection
                Button { selection = style } label: {
                    Text(style.shortTitle)
                        .font(.system(size: 12, weight: on ? .semibold : .regular))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 6)
                        .foregroundStyle(on ? Color.black.opacity(0.85) : Theme.textPrimary)
                        .background(Capsule().fill(on ? AnyShapeStyle(Theme.accent) : AnyShapeStyle(Color.white.opacity(0.06))))
                        .overlay(Capsule().stroke(Theme.border, lineWidth: on ? 0 : 1))
                }
                .buttonStyle(.plain)
            }
        }
    }
}
