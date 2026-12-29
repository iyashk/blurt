import XCTest
@testable import BlurtCore

final class HotkeyStateMachineTests: XCTestCase {
    func testHoldToTalk() {
        let m = HotkeyStateMachine()
        XCTAssertEqual(m.press(at: 0), [.startRecording])
        XCTAssertEqual(m.release(at: 1.2), [.stopAndProcess])
        XCTAssertEqual(m.phase, .idle)
    }

    func testDoubleTapLocksThenTapStops() {
        let m = HotkeyStateMachine()
        XCTAssertEqual(m.press(at: 0), [.startRecording])
        XCTAssertEqual(m.release(at: 0.1), [])
        XCTAssertEqual(m.press(at: 0.25), [.lockedOn])
        XCTAssertEqual(m.release(at: 0.3), [])
        XCTAssertEqual(m.phase, .locked)
        XCTAssertEqual(m.press(at: 5), [.stopAndProcess])
        XCTAssertEqual(m.release(at: 5.1), [])
        XCTAssertEqual(m.phase, .idle)
    }

    func testLoneTapIsCancelledAfterWindow() {
        let m = HotkeyStateMachine()
        _ = m.press(at: 0)
        _ = m.release(at: 0.1)
        XCTAssertTrue(m.isTapPending)
        XCTAssertEqual(m.tapWindowElapsed(at: 0.6), [.cancel])
        XCTAssertEqual(m.phase, .idle)
    }

    func testTapIgnoredWhenHandsFreeOff() {
        let m = HotkeyStateMachine(handsFreeEnabled: false)
        _ = m.press(at: 0)
        XCTAssertEqual(m.release(at: 0.1), [.cancel])
    }

    func testToggleModeStartsAndStopsOnPresses() {
        let m = HotkeyStateMachine()
        m.mode = .toggle
        XCTAssertEqual(m.press(at: 0), [.startRecording, .lockedOn])
        XCTAssertEqual(m.release(at: 0.05), [])          // short tap does not cancel
        XCTAssertEqual(m.phase, .locked)
        XCTAssertEqual(m.press(at: 8), [.stopAndProcess])
        XCTAssertEqual(m.release(at: 8.1), [])
        XCTAssertEqual(m.phase, .idle)
        XCTAssertEqual(m.press(at: 9), [.startRecording, .lockedOn])   // ready again
    }

    func testLateSecondPressStartsFresh() {
        let m = HotkeyStateMachine()
        _ = m.press(at: 0)
        _ = m.release(at: 0.1)
        XCTAssertEqual(m.press(at: 2), [.cancel, .startRecording])
    }
}

final class UsageTrackerTests: XCTestCase {
    func testAccumulatesAndResetsAtMidnight() {
        let suite = "blurt.tests.\(UUID().uuidString)"
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "UTC")!
        var date = Date(timeIntervalSince1970: 1_700_000_000)
        let t = UsageTracker(defaults: defaults, calendar: cal, now: { date })
        t.add(seconds: 12)
        t.add(seconds: 8)
        XCTAssertEqual(t.secondsToday, 20, accuracy: 0.001)
        XCTAssertEqual(t.fraction, 20 / 28_800, accuracy: 1e-9)
        date.addTimeInterval(24 * 3600)
        XCTAssertEqual(t.secondsToday, 0)
    }
}

final class TextProcessingTests: XCTestCase {
    let snippets = [
        Snippet(trigger: "my email", expansion: "me@example.com"),
        Snippet(trigger: "my website", expansion: "https://example.com"),
    ]

    func testExactSnippet() {
        XCTAssertEqual(SnippetExpander.exactMatch(transcript: "My email.", snippets: snippets), "me@example.com")
        XCTAssertNil(SnippetExpander.exactMatch(transcript: "send my email now", snippets: snippets))
    }

    func testInlineSnippet() {
        XCTAssertEqual(SnippetExpander.expand(in: "Send it to my email, thanks.", snippets: snippets),
                       "Send it to me@example.com thanks.")
    }

    func testPressEnter() {
        let r = VoiceCommands.extractTrailingEnter("Sounds good, press enter.")
        XCTAssertTrue(r.pressEnter)
        XCTAssertEqual(r.text, "Sounds good")
        XCTAssertFalse(VoiceCommands.extractTrailingEnter("I will compress enter").pressEnter)
    }

    func testWhisperHint() {
        XCTAssertNil(PromptBuilder.whisperHint(dictionary: [" "]))
        XCTAssertEqual(PromptBuilder.whisperHint(dictionary: ["Kubernetes", "Groq"]), "Vocabulary: Kubernetes, Groq.")
    }

    func testPromptMentionsStyleAndDictionary() {
        let p = PromptBuilder.cleanupSystemPrompt(style: .email, dictionary: ["Groq"])
        XCTAssertTrue(p.contains("Email:"))
        XCTAssertTrue(p.contains("Groq"))
    }
}

final class EncodingTests: XCTestCase {
    func testWAVHeader() {
        let d = WAVEncoder.encode(samples: [0, 1, -1, 2])
        XCTAssertEqual(d.count, 44 + 8)
        XCTAssertEqual(String(decoding: d.prefix(4), as: UTF8.self), "RIFF")
        XCTAssertEqual(String(decoding: d[8..<12], as: UTF8.self), "WAVE")
    }

    func testMultipart() {
        var f = MultipartForm(boundary: "B")
        f.addField("model", "whisper")
        f.addFile("file", filename: "a.wav", mimeType: "audio/wav", data: Data([1, 2]))
        let s = String(decoding: f.finalized(), as: UTF8.self)
        XCTAssertTrue(s.contains("name=\"model\"\r\n\r\nwhisper\r\n"))
        XCTAssertTrue(s.hasSuffix("--B--\r\n"))
    }
}
