import SwiftUI
import BlurtCore

enum SettingsSection: String, CaseIterable, Identifiable {
    case general, hotkey, groq, dictionary, snippets, usage
    var id: String { rawValue }

    var title: String {
        switch self {
        case .general: return "General"
        case .hotkey: return "Hotkey"
        case .groq: return "Groq API"
        case .dictionary: return "Dictionary"
        case .snippets: return "Snippets"
        case .usage: return "Usage"
        }
    }
    var icon: String {
        switch self {
        case .general: return "gearshape"
        case .hotkey: return "keyboard"
        case .groq: return "key"
        case .dictionary: return "character.book.closed"
        case .snippets: return "text.append"
        case .usage: return "chart.bar"
        }
    }
    var subtitle: String {
        switch self {
        case .general: return "Startup, feedback, style and microphone."
        case .hotkey: return "How you start and stop dictation."
        case .groq: return "Your own free Groq key. No middleman servers."
        case .dictionary: return "Names and jargon Whisper should spell correctly."
        case .snippets: return "Say a phrase, type a longer text or link."
        case .usage: return "Today's Groq audio against the free tier."
        }
    }
    var keywords: String {
        switch self {
        case .general: return "launch login startup sound feedback auto hide pill style microphone input permissions model language"
        case .hotkey: return "key bind trigger hold push talk hands-free double tap toggle shortcut"
        case .groq: return "api key keychain token groq console test"
        case .dictionary: return "words names jargon vocabulary custom"
        case .snippets: return "expand trigger phrase text url shortcut"
        case .usage: return "seconds limit daily free tier progress"
        }
    }
}

struct SettingsView: View {
    @EnvironmentObject var state: AppState
    @State private var section: SettingsSection = {
        if let a = CommandLine.arguments.first(where: { $0.hasPrefix("--settings-section=") }),
           let s = SettingsSection(rawValue: String(a.dropFirst("--settings-section=".count))) { return s }
        return .general
    }()
    @State private var query = ""

    private var visible: [SettingsSection] {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        guard !q.isEmpty else { return SettingsSection.allCases }
        return SettingsSection.allCases.filter { $0.title.lowercased().contains(q) || $0.keywords.contains(q) }
    }

    var body: some View {
        HStack(spacing: 0) {
            sidebar.frame(width: 190)
            Rectangle().fill(Theme.border).frame(width: 1)
            detail
        }
        .frame(width: 720, height: 480)
        .focusEffectDisabled()   // no system blue focus ring on buttons/chips
        .background(Theme.obsidian)
        .foregroundStyle(Theme.textPrimary)
        .environment(\.colorScheme, .dark)
    }

    // MARK: Sidebar

    private var sidebar: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 7) {
                Image(systemName: "magnifyingglass").font(.system(size: 11)).foregroundStyle(Theme.textSecondary)
                TextField("Search", text: $query).textFieldStyle(.plain).font(.system(size: 13))
                if !query.isEmpty {
                    Button { query = "" } label: { Image(systemName: "xmark.circle.fill") }
                        .buttonStyle(.plain).foregroundStyle(Theme.textSecondary)
                }
            }
            .padding(.horizontal, 10).padding(.vertical, 7)
            .background(RoundedRectangle(cornerRadius: 8).fill(Color.white.opacity(0.04)))
            .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(Theme.border, lineWidth: 1))

            VStack(spacing: 2) {
                ForEach(visible) { s in SidebarRow(section: s, selected: s == section) { section = s } }
                if visible.isEmpty {
                    Text("No matches").font(.system(size: 12)).foregroundStyle(Theme.textSecondary).padding(.top, 8)
                }
            }
            Spacer()
            HStack(spacing: 6) {
                Circle().fill(Theme.emerald).frame(width: 6, height: 6)
                Text("Blurt").font(Theme.display(13))
                Spacer()
                Text(Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "dev")
                    .font(Theme.mono(10)).foregroundStyle(Theme.textSecondary)
            }
        }
        .padding(.horizontal, 12)
        .padding(.top, 44)
        .padding(.bottom, 14)
        .background(Color.black.opacity(0.18))
        .onChange(of: query) { _, _ in
            if !visible.contains(section), let first = visible.first { section = first }
        }
    }

    // MARK: Detail

    private var detail: some View {
        VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 4) {
                Text(section.title).font(Theme.display(24)).tracking(-0.5)
                Text(section.subtitle).font(.system(size: 12.5)).foregroundStyle(Theme.textSecondary)
            }
            .padding(.horizontal, 28).padding(.top, 44).padding(.bottom, 16)

            Rectangle().fill(Theme.border).frame(height: 1)

            ScrollView {
                Group {
                    switch section {
                    case .general: GeneralPane()
                    case .hotkey: HotkeyPane()
                    case .groq: GroqPane()
                    case .dictionary: DictionaryPane()
                    case .snippets: SnippetsPane()
                    case .usage: UsagePane()
                    }
                }
                .padding(.horizontal, 28).padding(.vertical, 20)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .frame(maxWidth: .infinity)
        .background(ZStack(alignment: .top) { Theme.obsidian; AmbientGlow().frame(height: 180) })
    }
}

private struct SidebarRow: View {
    let section: SettingsSection
    let selected: Bool
    let action: () -> Void
    @State private var hover = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: 10) {
                Image(systemName: section.icon).font(.system(size: 13, weight: .medium)).frame(width: 18)
                    .foregroundStyle(selected ? Theme.emerald : Theme.textSecondary)
                Text(section.title).font(.system(size: 13, weight: selected ? .semibold : .regular))
                    .foregroundStyle(selected ? Theme.textPrimary : Theme.textPrimary.opacity(0.78))
                Spacer()
            }
            .padding(.horizontal, 10).padding(.vertical, 7)
            .background(RoundedRectangle(cornerRadius: 8).fill(Color.white.opacity(selected ? 0.07 : (hover ? 0.04 : 0))))
            .overlay(alignment: .leading) {
                Capsule().fill(Theme.emerald).frame(width: 3, height: 16).offset(x: -6)
                    .opacity(selected ? 1 : 0)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .onHover { hover = $0 }
        .animation(.easeOut(duration: 0.12), value: selected)
    }
}

// MARK: - Shared row

private struct Row<Content: View>: View {
    let title: String
    var subtitle: String?
    @ViewBuilder var content: Content

    var body: some View {
        HStack(alignment: .center) {
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.system(size: 13, weight: .medium))
                if let subtitle {
                    Text(subtitle).font(.system(size: 11.5)).foregroundStyle(Theme.textSecondary)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            Spacer(minLength: 16)
            content
        }
    }
}

private struct Rule: View {
    var body: some View { Rectangle().fill(Theme.border).frame(height: 1) }
}

private func emeraldToggle(_ binding: Binding<Bool>) -> some View {
    Toggle("", isOn: binding).labelsHidden().toggleStyle(.switch).tint(Theme.emerald)
}

// MARK: - Panes

private struct GeneralPane: View {
    @EnvironmentObject var state: AppState
    @State private var devices: [AudioInputDevice] = []

    var body: some View {
        VStack(spacing: 14) {
            VStack(spacing: 14) {
                Row(title: "Launch at login", subtitle: "Start Blurt quietly in the menu bar.") {
                    emeraldToggle(Binding(get: { state.launchAtLogin }, set: { state.setLaunchAtLogin($0) }))
                }
                Rule()
                Row(title: "Sound feedback", subtitle: "A soft tick when recording starts and a pop when text lands.") {
                    emeraldToggle($state.soundFeedback)
                }
                Rule()
                Row(title: "Auto-hide pill", subtitle: "Hide the pill completely when you're not dictating. Off keeps a small dot on screen.") {
                    emeraldToggle($state.autoHidePill)
                }
            }.card()

            VStack(spacing: 14) {
                Row(title: "Style") {
                    Picker("", selection: $state.style) {
                        ForEach(Style.allCases) { Text($0.title).tag($0) }
                    }.labelsHidden().frame(width: 170)
                }
                Rule()
                Row(title: "Microphone") {
                    Picker("", selection: $state.inputDeviceUID) {
                        Text("System Default").tag("")
                        ForEach(devices) { Text($0.name).tag($0.uid) }
                    }.labelsHidden().frame(width: 220)
                }
                Rule()
                Row(title: "Language", subtitle: "ISO code (en, es, de). Empty = auto-detect.") {
                    TextField("auto", text: $state.language).darkField(mono: true).frame(width: 80)
                }
            }.card()

            VStack(spacing: 14) {
                Row(title: "Permissions") {
                    HStack(spacing: 8) {
                        permissionPill("Microphone", ok: state.micStatus == .authorized) { state.openPrivacyPane("Privacy_Microphone") }
                        permissionPill("Accessibility", ok: state.axTrusted) { state.openPrivacyPane("Privacy_Accessibility") }
                    }
                }
                Rule()
                Row(title: "Setup wizard") {
                    Button("Run Again") { Windows.shared.showOnboarding() }.buttonStyle(GradientButtonStyle(prominent: false))
                }
            }.card()

            VStack(alignment: .leading, spacing: 14) {
                Text("MODELS").eyebrow()
                Row(title: "Cleanup", subtitle: "Polishes the transcript.") {
                    TextField("llama-3.1-8b-instant", text: $state.cleanupModel).darkField(mono: true).frame(width: 230)
                }
                Row(title: "Command Mode", subtitle: "Edits highlighted text by voice.") {
                    TextField("llama-3.3-70b-versatile", text: $state.commandModel).darkField(mono: true).frame(width: 230)
                }
            }.card()
        }
        .onAppear { devices = AudioDevices.inputDevices() }
    }

    private func permissionPill(_ name: String, ok: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 5) {
                Image(systemName: ok ? "checkmark.circle.fill" : "exclamationmark.circle")
                    .foregroundStyle(ok ? Theme.emerald : Theme.textSecondary)
                Text(name).font(.system(size: 12))
            }
            .padding(.horizontal, 10).padding(.vertical, 5)
            .background(Capsule().fill(Color.white.opacity(0.05)))
            .overlay(Capsule().strokeBorder(Theme.border, lineWidth: 1))
        }
        .buttonStyle(.plain)
    }
}

private struct HotkeyPane: View {
    @EnvironmentObject var state: AppState

    var body: some View {
        VStack(spacing: 14) {
            VStack(spacing: 16) {
                Keycap(text: state.hotKey.displayName, pressed: state.hotkeyHeld)
                    .frame(maxWidth: .infinity)
                    .padding(.top, 6)
                Text(state.hotkeyActive ? "Press your hotkey to see it light up." : "Hotkey inactive. Grant Accessibility access first.")
                    .font(.system(size: 11.5)).foregroundStyle(Theme.textSecondary)
                HotkeyRecorder(showsKey: false)
            }
            .frame(maxWidth: .infinity)
            .card()

            VStack(spacing: 14) {
                Row(title: "Trigger", subtitle: state.triggerMode.detail) {
                    TriggerPicker(selection: $state.triggerMode).frame(width: 250)
                }
                if state.triggerMode == .pushToTalk {
                    Rule()
                    Row(title: "Hands-free mode", subtitle: "Double-tap the hotkey to lock recording on, tap again to stop.") {
                        emeraldToggle($state.handsFree)
                    }
                }
            }.card()

            Text("A modifier key (Right ⌥, Fn) reacts instantly. A normal key like Space acts when held; a quick tap still types it.")
                .font(.system(size: 11.5)).foregroundStyle(Theme.textSecondary)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

private struct GroqPane: View {
    @EnvironmentObject var state: AppState
    @State private var key = ""
    @State private var status: String?
    @State private var ok = false
    @State private var testing = false

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Text("API KEY").eyebrow()
                    Spacer()
                    Link("Get a free key ↗", destination: URL(string: "https://console.groq.com/keys")!)
                        .font(.system(size: 12, weight: .medium)).foregroundStyle(Theme.emerald)
                }
                SecureField(state.hasAPIKey ? state.maskedKey : "gsk_…", text: $key).darkField(mono: true)
                HStack(spacing: 10) {
                    Button(testing ? "Testing…" : "Test Key") { test() }
                        .buttonStyle(GradientButtonStyle())
                        .disabled(key.trimmingCharacters(in: .whitespaces).isEmpty || testing)
                    if state.hasAPIKey {
                        Button("Remove") { state.saveKey(""); key = ""; status = nil }
                            .buttonStyle(GradientButtonStyle(prominent: false))
                    }
                    Spacer()
                    if let status {
                        Label(status, systemImage: ok ? "checkmark.circle.fill" : "xmark.octagon")
                            .font(.system(size: 12))
                            .foregroundStyle(ok ? Theme.emerald : Theme.textPrimary)
                    } else if state.hasAPIKey {
                        Label("Saved in Keychain", systemImage: "checkmark.circle.fill")
                            .font(.system(size: 12)).foregroundStyle(Theme.emerald)
                    }
                }
            }.card()
            Text("Stored in your macOS Keychain. Audio and text go straight from your Mac to Groq; there is no Blurt server.")
                .font(.system(size: 11.5)).foregroundStyle(Theme.textSecondary)
        }
    }

    private func test() {
        testing = true
        Task {
            let r = await state.testKey(key)
            testing = false
            switch r {
            case .success: state.saveKey(key); key = ""; ok = true; status = "Key works"
            case .failure(let e): ok = false; status = (e as? LocalizedError)?.errorDescription ?? e.localizedDescription
            }
        }
    }
}

private struct DictionaryPane: View {
    @EnvironmentObject var state: AppState
    @State private var newTerm = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                TextField("Add a word or phrase", text: $newTerm).darkField().onSubmit(add)
                Button("Add", action: add).buttonStyle(GradientButtonStyle())
                    .disabled(newTerm.trimmingCharacters(in: .whitespaces).isEmpty)
            }
            VStack(spacing: 0) {
                if state.dictionary.isEmpty {
                    Text("No custom words yet").font(.system(size: 12)).foregroundStyle(Theme.textSecondary).padding(.vertical, 6)
                }
                ForEach(Array(state.dictionary.enumerated()), id: \.offset) { index, term in
                    HStack {
                        Text(term).font(Theme.mono(12.5))
                        Spacer()
                        Button { state.dictionary.remove(at: index) } label: { Image(systemName: "xmark") }
                            .buttonStyle(.plain).foregroundStyle(Theme.textSecondary)
                    }
                    .padding(.vertical, 8)
                    if index < state.dictionary.count - 1 { Rule() }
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

private struct SnippetsPane: View {
    @EnvironmentObject var state: AppState

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            VStack(spacing: 10) {
                if state.snippets.isEmpty {
                    Text("No snippets yet").font(.system(size: 12)).foregroundStyle(Theme.textSecondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                ForEach($state.snippets) { $snippet in
                    HStack(alignment: .top, spacing: 8) {
                        TextField("Trigger, e.g. my email", text: $snippet.trigger).darkField().frame(width: 160)
                        Image(systemName: "arrow.right").font(.system(size: 11)).foregroundStyle(Theme.textSecondary).padding(.top, 10)
                        TextField("Expands to…", text: $snippet.expansion, axis: .vertical).lineLimit(1...4).darkField(mono: true)
                        Button { state.snippets.removeAll { $0.id == snippet.id } } label: { Image(systemName: "trash") }
                            .buttonStyle(.plain).foregroundStyle(Theme.textSecondary).padding(.top, 10)
                    }
                }
            }.card()
            Button { state.snippets.append(Snippet()) } label: { Label("Add Snippet", systemImage: "plus") }
                .buttonStyle(GradientButtonStyle(prominent: false))
        }
    }
}

private struct UsagePane: View {
    @EnvironmentObject var state: AppState

    private var fraction: Double { min(1, state.usageSeconds / UsageTracker.dailyLimitSeconds) }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 16) {
                HStack(alignment: .firstTextBaseline) {
                    Text("\(Int(state.usageSeconds).formatted())")
                        .font(.system(size: 40, weight: .bold, design: .monospaced)).tracking(-1)
                    Text("/ \(Int(UsageTracker.dailyLimitSeconds).formatted()) s")
                        .font(Theme.mono(14)).foregroundStyle(Theme.textSecondary)
                    Spacer()
                    Text(String(format: "%.1f%%", fraction * 100)).font(Theme.mono(13)).foregroundStyle(Theme.emerald)
                }
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.white.opacity(0.07))
                        Capsule().fill(Theme.emerald)
                            .frame(width: max(fraction > 0 ? 6 : 0, geo.size.width * fraction))
                    }
                }
                .frame(height: 8)
                HStack {
                    Text(String(format: "%.0f min used", state.usageSeconds / 60))
                    Spacer()
                    Text(String(format: "%.1f h left today", max(0, UsageTracker.dailyLimitSeconds - state.usageSeconds) / 3600))
                }
                .font(Theme.mono(11.5)).foregroundStyle(Theme.textSecondary)
            }.card()
            Text("Groq's free tier allows about 8 hours of Whisper audio per day. The counter resets at midnight. Each request counts as at least 10 seconds.")
                .font(.system(size: 11.5)).foregroundStyle(Theme.textSecondary)
        }
    }
}
