import SwiftUI
import BlurtCore

struct SettingsView: View {
    enum Tab: String, CaseIterable, Identifiable {
        case general = "General", dictionary = "Dictionary", snippets = "Snippets", groq = "Groq"
        var id: String { rawValue }
    }

    @EnvironmentObject var state: AppState
    @State private var tab: Tab = .general

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 10) {
                ZStack {
                    Circle().fill(Theme.accentDiagonal).frame(width: 28, height: 28)
                    Image(systemName: "waveform").font(.system(size: 13, weight: .bold)).foregroundStyle(.black.opacity(0.8))
                }
                Text("Blurt Settings").font(.system(size: 18, weight: .bold, design: .rounded))
                Spacer()
            }
            .padding(.horizontal, 20)
            .padding(.top, 36)
            .padding(.bottom, 12)

            Picker("", selection: $tab) {
                ForEach(Tab.allCases) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
            .labelsHidden()
            .padding(.horizontal, 20)
            .padding(.bottom, 12)

            ScrollView {
                Group {
                    switch tab {
                    case .general: GeneralTab()
                    case .dictionary: DictionaryTab()
                    case .snippets: SnippetsTab()
                    case .groq: GroqTab()
                    }
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 20)
            }
        }
        .frame(width: 520, height: 600)
        .background(ZStack(alignment: .top) { Theme.obsidian; AmbientGlow().frame(height: 200) })
        .foregroundStyle(Theme.textPrimary)
        .environment(\.colorScheme, .dark)
    }
}

private struct Row<Content: View>: View {
    let title: String
    var subtitle: String?
    @ViewBuilder var content: Content

    var body: some View {
        HStack(alignment: .center) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 13, weight: .medium))
                if let subtitle { Text(subtitle).font(.system(size: 11)).foregroundStyle(Theme.textSecondary) }
            }
            Spacer(minLength: 12)
            content
        }
    }
}

private struct GeneralTab: View {
    @EnvironmentObject var state: AppState
    @State private var devices: [AudioInputDevice] = []

    var body: some View {
        VStack(spacing: 14) {
            VStack(spacing: 14) {
                Row(title: "Hotkey", subtitle: "A modifier (Right ⌥ / Fn) acts instantly. A normal key like Space acts when held; a quick tap still types it.") { HotkeyRecorder() }
                Divider().overlay(Theme.border)
                Row(title: "Trigger", subtitle: state.triggerMode.detail) {
                    TriggerPicker(selection: $state.triggerMode).frame(width: 240)
                }
                if state.triggerMode == .pushToTalk {
                    Divider().overlay(Theme.border)
                    Row(title: "Hands-Free Mode", subtitle: "Double-tap the hotkey to lock recording on; tap again to stop.") {
                        Toggle("", isOn: $state.handsFree).labelsHidden().toggleStyle(.switch).tint(Theme.cyan)
                    }
                }
                Divider().overlay(Theme.border)
                Row(title: "Style") {
                    Picker("", selection: $state.style) {
                        ForEach(Style.allCases) { Text($0.title).tag($0) }
                    }.labelsHidden().frame(width: 170)
                }
                Divider().overlay(Theme.border)
                Row(title: "Microphone") {
                    Picker("", selection: $state.inputDeviceUID) {
                        Text("System Default").tag("")
                        ForEach(devices) { Text($0.name).tag($0.uid) }
                    }.labelsHidden().frame(width: 220)
                }
            }.card()

            VStack(spacing: 14) {
                Row(title: "Launch at Login") {
                    Toggle("", isOn: Binding(get: { state.launchAtLogin }, set: { state.setLaunchAtLogin($0) }))
                        .labelsHidden().toggleStyle(.switch).tint(Theme.cyan)
                }
                Divider().overlay(Theme.border)
                Row(title: "Permissions") {
                    HStack(spacing: 8) {
                        permissionPill("Mic", ok: state.micStatus == .authorized) { state.openPrivacyPane("Privacy_Microphone") }
                        permissionPill("Accessibility", ok: state.axTrusted) { state.openPrivacyPane("Privacy_Accessibility") }
                    }
                }
                Divider().overlay(Theme.border)
                Row(title: "Setup Wizard") {
                    Button("Run Again") { Windows.shared.showOnboarding() }.buttonStyle(GradientButtonStyle(prominent: false))
                }
            }.card()

            VStack(spacing: 14) {
                Row(title: "Cleanup model", subtitle: "Groq chat model used to polish transcripts.") {
                    TextField("llama-3.1-8b-instant", text: $state.cleanupModel).darkField().frame(width: 220)
                }
                Row(title: "Command Mode model", subtitle: "Used when you edit highlighted text by voice.") {
                    TextField("llama-3.3-70b-versatile", text: $state.commandModel).darkField().frame(width: 220)
                }
                Row(title: "Language", subtitle: "ISO code like en, es, de. Empty = auto-detect.") {
                    TextField("auto", text: $state.language).darkField().frame(width: 80)
                }
            }.card()
        }
        .onAppear { devices = AudioDevices.inputDevices() }
    }

    private func permissionPill(_ name: String, ok: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 5) {
                Image(systemName: ok ? "checkmark.circle.fill" : "exclamationmark.circle.fill")
                    .foregroundStyle(ok ? Theme.emerald : Color.orange)
                Text(name).font(.system(size: 12))
            }
            .padding(.horizontal, 10).padding(.vertical, 5)
            .background(Capsule().fill(Color.white.opacity(0.06)))
        }
        .buttonStyle(.plain)
    }
}

private struct DictionaryTab: View {
    @EnvironmentObject var state: AppState
    @State private var newTerm = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Names, products and jargon Whisper should spell correctly. They are sent as a vocabulary hint with every recording.")
                .font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
            HStack {
                TextField("Add a word or phrase", text: $newTerm).darkField().onSubmit(add)
                Button("Add", action: add).buttonStyle(GradientButtonStyle()).disabled(newTerm.trimmingCharacters(in: .whitespaces).isEmpty)
            }
            VStack(spacing: 0) {
                if state.dictionary.isEmpty {
                    Text("No custom words yet").font(.system(size: 12)).foregroundStyle(Theme.textSecondary).padding(.vertical, 10)
                }
                ForEach(Array(state.dictionary.enumerated()), id: \.offset) { index, term in
                    HStack {
                        Text(term).font(.system(size: 13))
                        Spacer()
                        Button { state.dictionary.remove(at: index) } label: { Image(systemName: "xmark.circle.fill") }
                            .buttonStyle(.plain).foregroundStyle(Theme.textSecondary)
                    }
                    .padding(.vertical, 7)
                    Divider().overlay(Theme.border)
                }
            }.card()
        }
    }

    private func add() {
        let t = newTerm.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !t.isEmpty, !state.dictionary.contains(t) else { newTerm = ""; return }
        state.dictionary.append(t)
        newTerm = ""
    }
}

private struct SnippetsTab: View {
    @EnvironmentObject var state: AppState

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Say the trigger phrase and Blurt types the expansion instead. Great for emails, links and boilerplate.")
                .font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
            VStack(spacing: 10) {
                if state.snippets.isEmpty {
                    Text("No snippets yet").font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                }
                ForEach($state.snippets) { $snippet in
                    HStack(alignment: .top, spacing: 8) {
                        TextField("Trigger, e.g. my email", text: $snippet.trigger).darkField().frame(width: 150)
                        Image(systemName: "arrow.right").foregroundStyle(Theme.textSecondary).padding(.top, 9)
                        TextField("Expands to…", text: $snippet.expansion, axis: .vertical).lineLimit(1...4).darkField()
                        Button { state.snippets.removeAll { $0.id == snippet.id } } label: { Image(systemName: "trash") }
                            .buttonStyle(.plain).foregroundStyle(Theme.textSecondary).padding(.top, 9)
                    }
                }
                Button { state.snippets.append(Snippet()) } label: { Label("Add Snippet", systemImage: "plus") }
                    .buttonStyle(GradientButtonStyle(prominent: false))
                    .frame(maxWidth: .infinity, alignment: .leading)
            }.card()
        }
    }
}

private struct GroqTab: View {
    @EnvironmentObject var state: AppState
    @State private var key = ""
    @State private var status: String?
    @State private var ok = false
    @State private var testing = false

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 10) {
                Text("Groq API key").font(.system(size: 13, weight: .medium))
                SecureField(state.hasAPIKey ? state.maskedKey : "gsk_…", text: $key).darkField()
                HStack {
                    Button(testing ? "Testing…" : "Test & Save") { test() }
                        .buttonStyle(GradientButtonStyle())
                        .disabled(key.trimmingCharacters(in: .whitespaces).isEmpty || testing)
                    if state.hasAPIKey {
                        Button("Remove Key") { state.saveKey(""); key = ""; status = nil }
                            .buttonStyle(GradientButtonStyle(prominent: false))
                    }
                    Spacer()
                    Link("Get a free key ↗", destination: URL(string: "https://console.groq.com/keys")!)
                        .font(.system(size: 12))
                }
                if let status {
                    Label(status, systemImage: ok ? "checkmark.circle.fill" : "xmark.octagon.fill")
                        .font(.system(size: 12)).foregroundStyle(ok ? Theme.emerald : .red)
                }
            }.card()
            Text("Stored in your macOS Keychain. Audio and text go straight from your Mac to Groq; there is no Blurt server.")
                .font(.system(size: 11)).foregroundStyle(Theme.textSecondary)
        }
    }

    private func test() {
        testing = true
        Task {
            let r = await state.testKey(key)
            testing = false
            switch r {
            case .success:
                state.saveKey(key); key = ""; ok = true; status = "Key works and is saved."
            case .failure(let e):
                ok = false; status = (e as? LocalizedError)?.errorDescription ?? e.localizedDescription
            }
        }
    }
}
