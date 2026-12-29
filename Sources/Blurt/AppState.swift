import AppKit
import AVFoundation
import ServiceManagement
import BlurtCore

@MainActor
final class AppState: ObservableObject {
    static let shared = AppState()

    enum Phase: Equatable { case idle, recording, processing }

    // MARK: Persisted settings
    private let defaults = UserDefaults.standard

    @Published var style: Style { didSet { defaults.set(style.rawValue, forKey: "style") } }
    @Published var handsFree: Bool {
        didSet { defaults.set(handsFree, forKey: "handsFree"); machine.handsFreeEnabled = handsFree }
    }
    @Published var hotKey: HotKey {
        didSet {
            if let d = try? JSONEncoder().encode(hotKey) { defaults.set(d, forKey: "hotKey") }
            hotkeys.hotKey = hotKey
            applyHoldThreshold()
            machine.reset()
        }
    }
    @Published var triggerMode: TriggerMode {
        didSet { defaults.set(triggerMode.rawValue, forKey: "triggerMode"); machine.mode = triggerMode; machine.reset() }
    }
    @Published var inputDeviceUID: String { didSet { defaults.set(inputDeviceUID, forKey: "inputDeviceUID") } }
    @Published var dictionary: [String] { didSet { defaults.set(dictionary, forKey: "dictionary") } }
    @Published var snippets: [Snippet] {
        didSet { if let d = try? JSONEncoder().encode(snippets) { defaults.set(d, forKey: "snippets") } }
    }
    @Published var cleanupModel: String { didSet { defaults.set(cleanupModel, forKey: "cleanupModel") } }
    @Published var commandModel: String { didSet { defaults.set(commandModel, forKey: "commandModel") } }
    @Published var language: String { didSet { defaults.set(language, forKey: "language") } }
    @Published var hasOnboarded: Bool { didSet { defaults.set(hasOnboarded, forKey: "hasOnboarded") } }

    // MARK: Runtime state
    @Published private(set) var phase: Phase = .idle
    @Published private(set) var micStatus: AVAuthorizationStatus = AVCaptureDevice.authorizationStatus(for: .audio)
    @Published private(set) var axTrusted = AXIsProcessTrusted()
    @Published private(set) var hasAPIKey = false
    @Published private(set) var usageSeconds: Double = 0
    @Published private(set) var hotkeyActive = false
    @Published var rebindingHotkey = false {
        didSet { hotkeys.suspended = rebindingHotkey; machine.reset() }
    }

    let pill = PillController()
    private let hotkeys = HotkeyManager()
    private let recorder = AudioRecorder()
    private let machine = HotkeyStateMachine()
    private let usage = UsageTracker()
    private var apiKey: String?
    private var tapTimer: Timer?
    private var maxDurationTimer: Timer?
    private var permissionTimer: Timer?
    private var selectionTask: Task<String?, Never>?
    private var recordingStart = Date()

    static let maxRecordingSeconds: TimeInterval = 600

    private init() {
        let d = UserDefaults.standard
        style = Style(rawValue: d.string(forKey: "style") ?? "") ?? .natural
        handsFree = d.object(forKey: "handsFree") as? Bool ?? true
        if let data = d.data(forKey: "hotKey"), let hk = try? JSONDecoder().decode(HotKey.self, from: data) {
            hotKey = hk
        } else {
            hotKey = .rightOption
        }
        triggerMode = TriggerMode(rawValue: d.string(forKey: "triggerMode") ?? "") ?? .pushToTalk
        inputDeviceUID = d.string(forKey: "inputDeviceUID") ?? ""
        dictionary = d.stringArray(forKey: "dictionary") ?? []
        if let data = d.data(forKey: "snippets"), let s = try? JSONDecoder().decode([Snippet].self, from: data) {
            snippets = s
        } else {
            snippets = []
        }
        cleanupModel = d.string(forKey: "cleanupModel") ?? "llama-3.1-8b-instant"
        commandModel = d.string(forKey: "commandModel") ?? "llama-3.3-70b-versatile"
        language = d.string(forKey: "language") ?? ""
        hasOnboarded = d.bool(forKey: "hasOnboarded")
    }

    // MARK: Lifecycle

    func start() {
        apiKey = Keychain.readKey()
        hasAPIKey = !(apiKey ?? "").isEmpty
        usageSeconds = usage.secondsToday
        machine.handsFreeEnabled = handsFree
        machine.mode = triggerMode
        applyHoldThreshold()
        hotkeys.hotKey = hotKey
        hotkeys.onPress = { [weak self] in self?.hotkeyPressed() }
        hotkeys.onRelease = { [weak self] in self?.hotkeyReleased() }
        recorder.onLevel = { [weak self] level in
            DispatchQueue.main.async { self?.pill.model.push(level: level) }
        }
        refreshPermissions()
        permissionTimer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.refreshPermissions() }
        }
    }

    func refreshPermissions() {
        let mic = AVCaptureDevice.authorizationStatus(for: .audio)
        if mic != micStatus { micStatus = mic }
        let ax = AXIsProcessTrusted()
        if ax != axTrusted { axTrusted = ax }
        if ax {
            if !hotkeys.isRunning { hotkeys.start() }
        } else if hotkeys.isRunning {
            hotkeys.stop()
        }
        if hotkeyActive != hotkeys.isRunning { hotkeyActive = hotkeys.isRunning }
        let u = usage.secondsToday
        if u != usageSeconds { usageSeconds = u }
    }

    // MARK: Permissions

    func requestMicrophone() {
        AVCaptureDevice.requestAccess(for: .audio) { [weak self] _ in
            Task { @MainActor in self?.refreshPermissions() }
        }
    }

    func requestAccessibility() {
        let opts = ["AXTrustedCheckOptionPrompt": true] as CFDictionary
        _ = AXIsProcessTrustedWithOptions(opts)
    }

    /// Clears a stale Accessibility/Microphone entry (left over from an earlier build's signature)
    /// and asks again. Only touches Blurt's own entry.
    func resetPermission(_ service: String) {
        let p = Process()
        p.executableURL = URL(fileURLWithPath: "/usr/bin/tccutil")
        p.arguments = ["reset", service, Bundle.main.bundleIdentifier ?? "app.blurt.Blurt"]
        try? p.run()
        p.waitUntilExit()
        if service == "Accessibility" { requestAccessibility() } else { requestMicrophone() }
        refreshPermissions()
    }

    func openPrivacyPane(_ anchor: String) {
        if let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?\(anchor)") {
            NSWorkspace.shared.open(url)
        }
    }

    // MARK: API key

    func testKey(_ key: String) async -> Result<Void, Error> {
        do {
            try await GroqClient(apiKey: key.trimmingCharacters(in: .whitespacesAndNewlines)).validateKey()
            return .success(())
        } catch { return .failure(error) }
    }

    func saveKey(_ key: String) {
        let k = key.trimmingCharacters(in: .whitespacesAndNewlines)
        if k.isEmpty {
            Keychain.deleteKey(); apiKey = nil
        } else if Keychain.saveKey(k) {
            apiKey = k
        }
        hasAPIKey = !(apiKey ?? "").isEmpty
    }

    var maskedKey: String {
        guard let k = apiKey, k.count > 8 else { return "" }
        return String(k.prefix(4)) + "••••••••" + String(k.suffix(4))
    }

    // MARK: Launch at login

    var launchAtLogin: Bool { SMAppService.mainApp.status == .enabled }

    func setLaunchAtLogin(_ on: Bool) {
        do {
            if on { try SMAppService.mainApp.register() } else { try SMAppService.mainApp.unregister() }
        } catch {
            NSLog("Blurt: launch-at-login failed: \(error.localizedDescription)")
        }
        objectWillChange.send()
    }

    // MARK: Hotkey events

    /// Regular keys (e.g. Space) only reach the state machine after HotkeyManager has already
    /// confirmed a deliberate hold, so the machine must not apply a second hold delay.
    private func applyHoldThreshold() { machine.holdThreshold = hotKey.isModifier ? 0.30 : 0 }

    private func now() -> TimeInterval { ProcessInfo.processInfo.systemUptime }

    private func hotkeyPressed() { apply(machine.press(at: now())) }
    private func hotkeyReleased() { apply(machine.release(at: now())) }

    private func apply(_ actions: [HotkeyAction]) {
        for a in actions {
            switch a {
            case .startRecording: beginRecording()
            case .stopAndProcess: endRecording()
            case .cancel: cancelRecording()
            case .lockedOn: pill.model.locked = true
            }
        }
        tapTimer?.invalidate()
        if machine.isTapPending {
            tapTimer = Timer.scheduledTimer(withTimeInterval: machine.tapWindow + 0.02, repeats: false) { [weak self] _ in
                Task { @MainActor in
                    guard let self else { return }
                    self.apply(self.machine.tapWindowElapsed(at: self.now()))
                }
            }
        }
    }

    // MARK: Recording

    private func beginRecording() {
        guard phase == .idle else { machine.reset(); return }
        guard hasAPIKey else { flashError("Add your Groq API key in Blurt Settings"); machine.reset(); return }
        guard micStatus == .authorized else { flashError("Microphone access is off"); machine.reset(); return }
        do {
            try recorder.start(deviceUID: inputDeviceUID)
        } catch {
            flashError("Couldn't start the microphone")
            machine.reset()
            return
        }
        phase = .recording
        recordingStart = Date()
        pill.model.reset()
        pill.show()
        updateStatusIcon()
        selectionTask = Task { await TextInjector.readSelection() }
        maxDurationTimer = Timer.scheduledTimer(withTimeInterval: Self.maxRecordingSeconds, repeats: false) { [weak self] _ in
            Task { @MainActor in
                guard let self, self.phase == .recording else { return }
                self.machine.reset()
                self.endRecording()
            }
        }
    }

    private func cancelRecording() {
        guard phase == .recording else { return }
        maxDurationTimer?.invalidate()
        recorder.cancel()
        selectionTask?.cancel(); selectionTask = nil
        phase = .idle
        pill.hide()
        updateStatusIcon()
    }

    private func endRecording() {
        guard phase == .recording else { return }
        maxDurationTimer?.invalidate()
        let result = recorder.stop()
        let selection = selectionTask
        selectionTask = nil

        guard result.duration >= 0.4 else {
            phase = .idle; pill.hide(); updateStatusIcon(); return
        }
        guard result.peakLevel > 0.2 else {
            phase = .idle
            flashError("Didn't catch any speech")
            return
        }
        phase = .processing
        pill.model.frozenElapsed = result.duration
        pill.model.mode = .processing
        pill.model.status = "Transcribing…"
        updateStatusIcon()
        Task { await runPipeline(result, selection: selection) }
    }

    // MARK: Pipeline

    private func runPipeline(_ rec: RecordingResult, selection: Task<String?, Never>?) async {
        defer {
            phase = .idle
            updateStatusIcon()
        }
        guard let key = apiKey else { flashError("Add your Groq API key"); return }
        let client = GroqClient(apiKey: key)
        let selected = await selection?.value

        do {
            let hint = PromptBuilder.whisperHint(dictionary: dictionary)
            let raw = try await client.transcribe(wav: rec.wav, prompt: hint, language: language.isEmpty ? nil : language)
            // Groq bills a 10 s minimum per request.
            usage.add(seconds: max(rec.duration, 10))
            usageSeconds = usage.secondsToday

            guard !raw.isEmpty else { pill.hide(); return }
            pill.model.status = "Cleaning up…"

            // Command Mode: highlighted text + spoken instruction = edit.
            if let selected, !selected.isEmpty {
                pill.model.status = "Editing…"
                let edited = try await client.chat(
                    system: PromptBuilder.commandSystemPrompt(style: style),
                    user: PromptBuilder.commandUserMessage(instruction: raw, selection: selected),
                    model: commandModel, temperature: 0.2)
                pill.hide()
                if !edited.isEmpty { await TextInjector.paste(edited) }
                return
            }

            let (spoken, pressEnter) = VoiceCommands.extractTrailingEnter(raw)

            if let expansion = SnippetExpander.exactMatch(transcript: spoken, snippets: snippets) {
                pill.hide()
                await TextInjector.paste(expansion)
                if pressEnter { TextInjector.pressReturn() }
                return
            }

            var cleaned: String
            do {
                cleaned = try await client.chat(
                    system: PromptBuilder.cleanupSystemPrompt(style: style, dictionary: dictionary),
                    user: PromptBuilder.cleanupUserMessage(transcript: spoken),
                    model: cleanupModel)
            } catch {
                cleaned = spoken   // LLM down: still deliver the raw transcript
            }
            cleaned = SnippetExpander.expand(in: cleaned, snippets: snippets)
            pill.hide()
            if !cleaned.isEmpty { await TextInjector.paste(cleaned) }
            if pressEnter { TextInjector.pressReturn() }
        } catch {
            flashError((error as? LocalizedError)?.errorDescription ?? "Something went wrong")
        }
    }

    // MARK: UI helpers

    func flashError(_ message: String) {
        pill.model.mode = .error
        pill.model.status = message
        pill.show()
        pill.hide(after: 2.8)
        if phase != .idle { phase = .idle }
        updateStatusIcon()
    }

    var onStatusChange: (() -> Void)?
    private func updateStatusIcon() { onStatusChange?() }

    func runPillDemo() {
        pill.model.reset()
        pill.show()
        var t = 0.0
        Timer.scheduledTimer(withTimeInterval: 0.04, repeats: true) { [weak self] _ in
            t += 0.04
            let v = Float(max(0, 0.45 + 0.45 * sin(t * 6) * sin(t * 1.7)))
            Task { @MainActor in self?.pill.model.push(level: v) }
        }
    }

    func resetUsageForTesting() { usage.reset(); usageSeconds = 0 }
}
