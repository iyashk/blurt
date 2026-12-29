import SwiftUI
import BlurtCore

struct OnboardingView: View {
    @EnvironmentObject var state: AppState
    var finish: () -> Void

    @State private var step = 0
    private let titles = ["Microphone", "Accessibility", "Groq API Key", "Your Hotkey"]

    private var canContinue: Bool {
        switch step {
        case 0: return state.micStatus == .authorized
        case 1: return state.axTrusted
        case 2: return state.hasAPIKey
        default: return true
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            header
            Group {
                switch step {
                case 0: MicStep()
                case 1: AccessibilityStep()
                case 2: KeyStep()
                default: HotkeyStep()
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .padding(.horizontal, 32)
            .padding(.top, 8)

            footer
        }
        .frame(width: 560, height: 520)
        .focusEffectDisabled()   // no system blue focus ring on buttons/chips
        .background(ZStack(alignment: .top) { Theme.obsidian; AmbientGlow().frame(height: 300) })
        .foregroundStyle(Theme.textPrimary)
        .environment(\.colorScheme, .dark)
    }

    private var header: some View {
        VStack(spacing: 14) {
            HStack(spacing: 8) {
                ForEach(0..<4) { i in
                    Capsule()
                        .fill(i <= step ? AnyShapeStyle(Theme.accent) : AnyShapeStyle(Color.white.opacity(0.1)))
                        .frame(height: 4)
                }
            }
            HStack {
                Text("Step \(step + 1) of 4").font(.system(size: 11, weight: .semibold)).tracking(1)
                    .foregroundStyle(Theme.textSecondary)
                Spacer()
            }
        }
        .padding(.horizontal, 32)
        .padding(.top, 38)
        .padding(.bottom, 10)
    }

    private var footer: some View {
        HStack {
            if step > 0 {
                Button("Back") { withAnimation { step -= 1 } }.buttonStyle(GradientButtonStyle(prominent: false))
            }
            Spacer()
            if step < 3 {
                Button("Continue") { withAnimation { step += 1 } }
                    .buttonStyle(GradientButtonStyle()).disabled(!canContinue)
                    .keyboardShortcut(.defaultAction)
            } else {
                Button("Finish") { state.hasOnboarded = true; finish() }
                    .buttonStyle(GradientButtonStyle()).keyboardShortcut(.defaultAction)
            }
        }
        .padding(.horizontal, 32)
        .padding(.vertical, 20)
        .background(Color.black.opacity(0.25))
        .overlay(alignment: .top) { Rectangle().fill(Theme.border).frame(height: 1) }
    }
}

private struct StepTitle: View {
    let icon: String, title: String, text: String
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            ZStack {
                RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Theme.accent)
                    .shadow(color: Theme.emerald.opacity(0.45), radius: 14, y: 4)
                Image(systemName: icon).font(.system(size: 22, weight: .semibold)).foregroundStyle(Theme.onEmerald)
            }
            .frame(width: 52, height: 52)
            .padding(.bottom, 4)
            Text(title).font(.system(size: 28, weight: .bold, design: .rounded))
            Text(text).font(.system(size: 14)).foregroundStyle(Theme.textSecondary).lineSpacing(2)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}

private struct StatusRow: View {
    let granted: Bool
    let grantedText: String
    let pendingText: String
    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: granted ? "checkmark.circle.fill" : "circle.dashed")
                .font(.system(size: 24)).foregroundStyle(granted ? Theme.emerald : Theme.textSecondary)
                .symbolEffect(.bounce, value: granted)
            Text(granted ? grantedText : pendingText).font(.system(size: 15, weight: .medium))
            Spacer()
        }
    }
}

private struct MicStep: View {
    @EnvironmentObject var state: AppState
    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            StepTitle(icon: "mic.fill", title: "Let Blurt hear you",
                      text: "Blurt only listens while you hold your hotkey. Audio is sent straight to Groq and never stored.")
            VStack(alignment: .leading, spacing: 14) {
                StatusRow(granted: state.micStatus == .authorized, grantedText: "Microphone access granted", pendingText: "Microphone access needed")
                if state.micStatus == .notDetermined {
                    Button("Allow Microphone") { state.requestMicrophone() }.buttonStyle(GradientButtonStyle())
                } else if state.micStatus != .authorized {
                    Button("Open System Settings") { state.openPrivacyPane("Privacy_Microphone") }.buttonStyle(GradientButtonStyle())
                    Text("Turn on Blurt under Privacy & Security → Microphone.")
                        .font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                }
            }.card()
        }
    }
}

private struct AccessibilityStep: View {
    @EnvironmentObject var state: AppState
    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            StepTitle(icon: "hand.raised.fill", title: "Allow typing for you",
                      text: "Accessibility lets Blurt detect your hotkey in every app and paste the finished text at your cursor.")
            VStack(alignment: .leading, spacing: 14) {
                StatusRow(granted: state.axTrusted, grantedText: "Accessibility access granted", pendingText: "Waiting for Accessibility access…")
                if !state.axTrusted {
                    HStack {
                        Button("Request Access") { state.requestAccessibility() }.buttonStyle(GradientButtonStyle())
                        Button("Open System Settings") { state.openPrivacyPane("Privacy_Accessibility") }
                            .buttonStyle(GradientButtonStyle(prominent: false))
                    }
                    Text("Switch Blurt on in the list. This page updates automatically.")
                        .font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                    Divider().overlay(Theme.border)
                    Text("Already switched on but still waiting? macOS can keep a stale entry from an older build.")
                        .font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                    Button("Reset & Try Again") { state.resetPermission("Accessibility") }
                        .buttonStyle(GradientButtonStyle(prominent: false))
                }
            }.card()
        }
    }
}

private struct KeyStep: View {
    @EnvironmentObject var state: AppState
    @State private var key = ""
    @State private var testing = false
    @State private var result: (ok: Bool, message: String)?

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            StepTitle(icon: "key.fill", title: "Connect your Groq key",
                      text: "Blurt uses your own free Groq account, so there are no subscriptions or word limits. Your key is stored in the macOS Keychain.")
            VStack(alignment: .leading, spacing: 12) {
                Link("Get a free key at console.groq.com/keys ↗", destination: URL(string: "https://console.groq.com/keys")!)
                    .font(.system(size: 13, weight: .medium))
                SecureField(state.hasAPIKey ? state.maskedKey : "Paste your key (gsk_…)", text: $key).darkField()
                HStack {
                    Button(testing ? "Testing…" : "Test Key") { test() }
                        .buttonStyle(GradientButtonStyle())
                        .disabled(key.trimmingCharacters(in: .whitespaces).isEmpty || testing)
                    if state.hasAPIKey && result == nil {
                        Label("Key saved", systemImage: "checkmark.circle.fill").foregroundStyle(Theme.emerald).font(.system(size: 12))
                    }
                }
                if let result {
                    Label(result.message, systemImage: result.ok ? "checkmark.circle.fill" : "xmark.octagon.fill")
                        .font(.system(size: 12)).foregroundStyle(result.ok ? Theme.emerald : .red)
                }
            }.card()
        }
    }

    private func test() {
        testing = true
        Task {
            let r = await state.testKey(key)
            testing = false
            switch r {
            case .success:
                state.saveKey(key); key = ""
                result = (true, "Key works and is saved to your Keychain.")
            case .failure(let e):
                result = (false, (e as? LocalizedError)?.errorDescription ?? e.localizedDescription)
            }
        }
    }
}

private struct HotkeyStep: View {
    @EnvironmentObject var state: AppState
    @State private var text = ""
    @FocusState private var focused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            StepTitle(icon: "keyboard.fill", title: "Pick your talk key",
                      text: "Click the button, then press any key. Modifier keys like Right ⌥ or Fn work too. Then choose how it triggers.")
            HStack {
                HotkeyRecorder()
                Spacer()
                TriggerPicker(selection: $state.triggerMode).frame(width: 250)
            }
            HStack {
                Text(state.triggerMode.detail).font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                Spacer()
                HStack(spacing: 6) {
                    Circle().fill(state.hotkeyActive ? Theme.emerald : Theme.textSecondary).frame(width: 7, height: 7)
                    Text(state.hotkeyActive ? "Hotkey active" : "Hotkey inactive").font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                }
            }
            VStack(alignment: .leading, spacing: 8) {
                Text("TRY IT RIGHT HERE").font(.system(size: 10, weight: .semibold)).tracking(1).foregroundStyle(Theme.textSecondary)
                TextField(state.triggerMode == .pushToTalk ? "Click here, hold \(state.hotKey.displayName), say something, and let go…" : "Click here, tap \(state.hotKey.displayName), say something, and tap again…", text: $text, axis: .vertical)
                    .lineLimit(4...6)
                    .darkField()
                    .focused($focused)
            }
            .card()
        }
        .onAppear { focused = true }
    }
}
