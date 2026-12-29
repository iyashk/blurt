<div align="center">

<img src="docs/icon.png" width="132" alt="Blurt app icon: a glowing emerald waveform on a keycap" />

# Blurt

**Hold a key. Blurt it out. Clean text lands wherever your cursor is.**

<sub>Native macOS voice dictation · bring your own free Groq key · no middleman servers</sub>

<br/>

![macOS 14+](https://img.shields.io/badge/macOS-14%2B-10B981?style=flat-square&labelColor=0E1015)
![Swift](https://img.shields.io/badge/Swift-5.9-10B981?style=flat-square&labelColor=0E1015&logo=swift&logoColor=white)
![Zero servers](https://img.shields.io/badge/servers-zero-10B981?style=flat-square&labelColor=0E1015)
![Free tier](https://img.shields.io/badge/cost-%240%20on%20Groq%20free%20tier-10B981?style=flat-square&labelColor=0E1015)
![Open source](https://img.shields.io/badge/open%20source-yes-10B981?style=flat-square&labelColor=0E1015)

<br/>

<img src="docs/pill-listening.png" width="300" alt="Blurt recording pill while listening" />&nbsp;
<img src="docs/pill-cleaning.png" width="210" alt="Blurt recording pill while cleaning up" />&nbsp;
<img src="docs/pill-done.png" width="90" alt="Blurt pill after pasting" />

</div>

---

Blurt lives in your menu bar and does one thing: you hold a key, talk like a human, let go, and polished text appears at your cursor. In Slack, Xcode, Terminal, Notes, Word, a browser, Spotlight, a fullscreen app. If you can type there, you can talk there.

Skip the $15/month subscriptions and weekly word caps. Your voice goes straight from your Mac to Groq using **your own key** and comes straight back.

## What it does to your words

| You say | Blurt types |
|---|---|
| *"um so like I think we should uh ship it friday"* | I think we should ship it Friday. |
| *"meet at 2, actually 3"* | Meet at 3. |
| *"one eggs two milk three bread"* | 1. Eggs<br>2. Milk<br>3. Bread |
| *"hey thanks for the update new paragraph talk soon"* | Hey, thanks for the update.<br><br>Talk soon. |
| *"my email"* (a snippet) | you@example.com |
| *highlight a paragraph, then say "make this more formal"* | the paragraph, rewritten in place |

<sub>Examples are illustrative: cleanup is done by an LLM, so exact wording can vary.</sub>

## Features

<table>
<tr>
<td width="50%" valign="top">

**🎙 Talk anywhere**
Works in any app where you can type. The pill floats above fullscreen apps and follows your active screen.

**⌨️ Two ways to trigger**
**Push to talk**: hold, speak, release. **Tap to toggle**: tap to start, tap to stop. Plus double-tap *hands-free* lock.

**✨ Cleanup that gets you**
Strips fillers, fixes punctuation, resolves backtracking, formats numbered lists, and respects your chosen style.

</td>
<td width="50%" valign="top">

**🪄 Command Mode**
Highlight text, hold the key, say what you want ("shorter", "fix the grammar", "translate to Spanish") and it replaces the selection.

**📚 Dictionary & Snippets**
Teach it your names and jargon. Say a trigger phrase to expand it into a long text or link.

**🔒 Private by design**
Key in the macOS Keychain. Audio goes only to Groq. No accounts, no telemetry, no Blurt server.

</td>
</tr>
</table>

### Five writing styles

`Natural` · `Email` · `Chat` · `Notes` · `Code / AI Prompt`: switch from the menu bar in one click. *Code* wraps identifiers and file names in backticks and keeps their exact casing.

## How it works

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0E1015','primaryTextColor':'#F8FAFC','primaryBorderColor':'#10B981','lineColor':'#10B981','secondaryColor':'#0E1015','tertiaryColor':'#07080A','fontFamily':'ui-monospace, Menlo, monospace'}}}%%
flowchart LR
    A["⌨️ Hold hotkey<br/>(CGEventTap)"] --> B["🎙 Mic → 16 kHz mono<br/>(AVAudioEngine)"]
    B --> C["Groq Whisper<br/>whisper-large-v3-turbo"]
    C --> D["Groq LLM cleanup<br/>style + dictionary"]
    D --> E["📋 Paste at cursor<br/>clipboard restored"]
```

No middleman: both calls go **directly** from your Mac to `api.groq.com` with your key. Your clipboard is saved before the paste and restored right after.

## Install

**One line** (once a release is published):

```bash
curl -fsSL https://<your-pages-domain>/install.sh | bash
```

It downloads the latest `Blurt.zip` from GitHub Releases, installs to `/Applications`, clears the quarantine flag and opens the app.

**Or by hand:** download `Blurt.dmg` from [Releases](../../releases), drag **Blurt** into **Applications**, open it. If Gatekeeper blocks the first launch, right-click the app → **Open**, or run `xattr -cr /Applications/Blurt.app`.

## Set up in 2 minutes

Blurt walks you through it on first launch:

1. **Microphone**: allow access.
2. **Accessibility**: switch Blurt on in System Settings. The wizard notices automatically. This lets it hear your hotkey everywhere and paste for you.
3. **Groq key**: create a free one at [console.groq.com/keys](https://console.groq.com/keys), paste it, hit **Test Key**.
4. **Hotkey**: press any key. Modifier-only keys like **Right ⌥** or **Fn** work. Then try it in the built-in test box.

<div align="center">
<img src="docs/settings-hotkey.png" width="760" alt="Blurt settings: Hotkey" />
</div>

### Choosing a hotkey

| Key type | Feels like | Notes |
|---|---|---|
| **Modifier** (Right ⌥, Fn, Right ⌘) | Instant | Best for dictating. Nothing is typed. |
| **Regular key** (Space, F-keys, `` ` ``) | Acts when **held** (~¼ s) | A quick tap still types the key normally, even mid-sentence. ⌘/⌃/⌥ combos always pass through. |

## Menu bar & Control Center

<div align="center">
<img src="docs/popover.png" width="260" alt="Blurt menu bar popover" />&nbsp;&nbsp;&nbsp;
<img src="docs/settings-usage.png" width="480" alt="Blurt settings: Usage" />
</div>

The popover shows today's Groq usage and your style. The Control Center (open Blurt from Applications) has **General · Hotkey · Groq API · Dictionary · Snippets · Usage**, with search. Groq's free tier gives you about **8 hours of Whisper audio per day** (28,800 s), and Blurt tracks it, resetting at midnight.

## Build from source

Requires macOS 14+ and Swift 5.9+ (Xcode or the Command Line Tools).

```bash
git clone https://github.com/iyashk/blurt.git && cd blurt

./scripts/dev.sh                  # rebuild → install to /Applications → launch (the dev loop)
./scripts/dev.sh --no-reset       # same, but keep the Accessibility grant
swift build && swift run Blurt    # plain debug run

DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test

./scripts/package.sh              # dist/Blurt.app, Blurt.zip, Blurt.dmg
UNIVERSAL=1 ./scripts/package.sh  # arm64 + x86_64 (needs full Xcode)
```

> **Dev tip:** local builds are ad-hoc signed, so macOS forgets the Accessibility grant after each rebuild. `dev.sh` resets the stale entry for you; re-enable Blurt once. Sign with `SIGN_ID="Developer ID Application: …"` to stop that.

Preview any screen without clicking around: `Blurt --show-settings --settings-section=hotkey`, `--show-popover`, `--show-onboarding`, `--demo-pill-state=listening|processing|done|error`.

<details>
<summary><b>Project layout</b></summary>

```
Sources/
  BlurtCore/     pure, tested logic: hotkey state machine, held-key gate, prompts,
                 usage tracker, snippets, WAV + multipart encoders
  Blurt/         the app: event tap, audio capture, Groq client, text injection,
                 floating pill, popover, settings, onboarding
Tests/           unit tests for BlurtCore
scripts/         dev.sh · build_app.sh · package.sh · make_icon.swift
install.sh       curl-able installer for GitHub Releases
```
</details>

## Troubleshooting

| Problem | Fix |
|---|---|
| Wizard says it's *waiting for Accessibility* though it's switched on | macOS kept a stale entry. Click **Reset & Try Again** in the wizard, or run `tccutil reset Accessibility app.blurt.Blurt` and re-enable. |
| Pill says **No sound** | Pick the right mic in **Settings → General**, and check System Settings → Privacy → Microphone. |
| `Fn` opens the emoji picker | System Settings → Keyboard → *Press 🌐 key to* → **Do Nothing**, or use Right ⌥. |
| Text pasted but clipboard looks odd | Blurt restores your clipboard ~0.2 s after pasting, and marks its temporary item so most clipboard managers skip it. |
| Rate limit message | You hit Groq's free-tier limit. Check the **Usage** pane; it resets at midnight. |

## Privacy

- Audio is recorded **only while your hotkey is engaged** and kept in memory. It's never written to disk.
- It is sent only to Groq, using your own API key, which lives in the macOS Keychain.
- No analytics, no accounts, no Blurt backend. The whole thing is in this repo for you to read.

---

<div align="center">
<sub>Built with SwiftUI · Obsidian + Emerald · Made for people who think faster than they type.</sub>
</div>
