# Blurt

**Hold a key. Blurt it out. Clean text lands wherever your cursor is.**

Blurt is a lightweight, open-source voice dictation app for **macOS**. Skip the $15/month subscriptions and weekly word caps—bring your own free Groq API key and turn messy, stream-of-consciousness speech into crisp, punctuated text in seconds.

No middleman servers. No word limits. Just your voice straight to Groq and back.

## Why Blurt?
* **Zero-Cost, Bring Your Own Key:** Runs on Groq's free tier (~28,800 seconds / ~8 hours of Whisper audio per day) with no credit card required.
* **Private by Design:** Audio goes directly from your Mac to Groq using your personal API key.
* **Built-In Cleanup:** Automatically strips filler words ("um", "uh"), fixes punctuation, and handles mid-sentence backtracking (e.g., *"meet at 2, actually 3"* → *"meet at 3"*).
* **Power Features:** Supports hands-free mode, smart numbered lists, voice commands (*"new line"*, *"press enter"*), custom dictionaries, snippets, and command mode to rewrite highlighted text.

## Quick Setup (2 Minutes)
1. **Install:** Download the latest `.dmg`, drag **Blurt** into your **Applications** folder, and open it.
   *(If macOS Gatekeeper blocks it on first launch, go to **System Settings → Privacy & Security** and click **Open Anyway**, or right-click the app → **Open**.)*
2. **Grant Permissions:** Allow **Microphone** access (to capture speech) and **Accessibility** access (to paste text wherever your cursor is) in **System Settings → Privacy & Security**.
3. **Add Your Key:** Create a free key at [console.groq.com/keys](https://console.groq.com/keys) and paste it into Blurt's **Settings**.
4. **Bind a Hotkey:** Click the **Talk** box and pick a key you rarely use (like `Right Option`, `Fn`/Globe, or a spare function key).
5. **Blurt:** Hold the key, speak naturally, and let go.

## Building from source
Requires macOS 14+ and Swift 5.9+ (Xcode or Command Line Tools).

```bash
swift build                       # debug build
swift run Blurt                   # run from the terminal
DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test
./scripts/build_app.sh            # dist/Blurt.app (ad-hoc signed)
UNIVERSAL=1 ./scripts/build_app.sh  # arm64 + x86_64
./scripts/package.sh              # dist/Blurt.zip + dist/Blurt.dmg
```

One-line install (after publishing `Blurt.zip` to a GitHub Release):
```bash
curl -fsSL https://<your-pages-domain>/install.sh | bash
```
