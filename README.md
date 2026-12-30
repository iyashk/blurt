<div align="center">

<img src="docs/icon.png" width="128" alt="Blurt app icon: a glowing emerald waveform on a keycap" />

# Blurt

### Hold a key. Blurt it out. Clean text lands wherever your cursor is.

**Native macOS voice dictation · Bring your own free Groq key · Zero middleman servers**

<br />

[![macOS 14+](https://img.shields.io/badge/macOS-14%2B-10B981?style=flat-square&labelColor=0E1015)](https://github.com/iyashk/blurt/releases)
[![Swift 5.9](https://img.shields.io/badge/Swift-5.9-10B981?style=flat-square&labelColor=0E1015&logo=swift&logoColor=white)](#build-from-source)
[![Cost](https://img.shields.io/badge/Cost-%240%20forever-10B981?style=flat-square&labelColor=0E1015)](#why-blurt)
[![Servers](https://img.shields.io/badge/Middleman%20Servers-0-10B981?style=flat-square&labelColor=0E1015)](#privacy)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square&labelColor=0E1015)](LICENSE)

<br />

**[Install](#install)** · **[App Not Opening?](#blurt-not-opened-allow-it-manually)** · **[See It in Action](#what-it-does-to-your-words)** · **[Features](#features)** · **[2-Min Setup](#set-up-in-2-minutes)** · **[Build from Source](#build-from-source)**

</div>

---

Blurt lives quietly in your menu bar and does one thing well: **hold a key, speak naturally, let go, and clean, punctuated text appears right at your cursor.** Slack, Xcode, VS Code, Terminal, Notes, Word, Chrome, Spotlight, fullscreen apps: if you can type there, you can talk there.

Skip the ~$15/month subscriptions and weekly word caps. Your audio goes **straight from your Mac to Groq** using your own free API key and comes straight back.

## Why Blurt?

* **Free forever:** Bring your own Groq API key instead of paying ~$15/month ($144+/year) for closed-source dictation apps.
* **Generous free tier:** Groq's free tier gives you about **8 hours of Whisper audio per day** (28,800 s), instead of ~2,000 words a week.
* **Direct routing:** Audio goes straight from your Mac to `api.groq.com` with no Blurt server in the middle.
* **Open source:** No accounts, no telemetry, and the entire codebase is right here in this repo.

## What It Does to Your Words

* **Filler Removal:** *"um so like I think we should uh ship it friday"* → **I think we should ship it Friday.**
* **Backtracking:** *"meet at 2, actually 3"* → **Meet at 3.**
* **Smart Lists:** *"one eggs two milk three bread"* → **1. Eggs / 2. Milk / 3. Bread**
* **Voice Commands:** *"hey thanks for the update new paragraph talk soon"* → **Hey, thanks for the update.** *(new paragraph)* **Talk soon.**
* **Snippets:** *"my email"* → `you@example.com`
* **Command Mode:** Highlight a paragraph and say *"make this more formal"* → **rewrites the selection in place.**

<sub>Examples are illustrative. Cleanup is powered by an LLM, so exact phrasing may vary slightly.</sub>

## Features

* **Works Everywhere:** Pastes directly wherever a keyboard cursor exists. The floating glass pill sits above fullscreen apps and follows your active display.
* **Flexible Triggers:** Choose **Push to Talk** (hold, speak, release), **Tap to Toggle** (tap start, tap stop), or double-tap **Hands-Free Lock** for longer thoughts.
* **Smart Cleanup:** Strips fillers (*um, uh, like*), fixes punctuation, resolves mid-sentence self-corrections, and auto-formats numbered lists.
* **Command Mode:** Select any text, hold your hotkey, and speak an instruction (*"make it shorter"*, *"fix grammar"*, *"translate to Spanish"*) to replace it in place.
* **Dictionary & Snippets:** Teach Blurt custom names, acronyms, and jargon. Bind trigger phrases to expand into full links, templates, or signatures.
* **Private by Design:** Audio is kept strictly in memory while recording and is not written to disk. Your API key lives in the macOS Keychain.

### Five Writing Styles

Switch instantly from the menu bar popover:

`Natural` · `Email` · `Chat` · `Notes` · `Code / AI Prompt`

*Code / AI Prompt* wraps identifiers and filenames in backticks and preserves exact casing.

## How It Works

1. **Hold your hotkey** (`CGEventTap`) to start capturing audio anywhere on your Mac.
2. **Record in memory** (`AVAudioEngine`) as 16 kHz mono audio. Nothing is written to disk.
3. **Transcribe** directly via Groq Whisper (`whisper-large-v3-turbo`) using your own API key.
4. **Clean up** with Groq's LLM, applying your active style, custom dictionary, and snippets.
5. **Paste at cursor.** Your previous clipboard is saved beforehand and automatically restored about 0.2 s later.

## Install

Requires **macOS 14+**. Runs natively on both **Apple Silicon** and **Intel** Macs.

### Option 1: One-Line Install (Recommended)

```bash
curl -fsSL https://getblurt.pages.dev/install.sh | bash
```

Downloads the latest `Blurt.zip` from GitHub Releases, installs `Blurt.app` into `/Applications`, clears the macOS quarantine flag, and launches the app.

### Option 2: Manual Download

1. Download `Blurt.dmg` from the [Releases](https://github.com/iyashk/blurt/releases) page.
2. Drag **Blurt** into **Applications** and open it.
3. macOS will probably block the first launch. Follow the steps below to allow it, which you only need to do once per download.

### "Blurt" Not Opened? Allow It Manually

If you installed from the `.dmg`, macOS will probably show this the first time you open Blurt:

> **"Blurt" Not Opened**
>
> Apple could not verify "Blurt" is free of malware that may harm your Mac or compromise your privacy.

This appears because Blurt isn't notarized by Apple yet. It doesn't mean malware was found. The full source is in this repo if you'd like to check it or [build it yourself](#build-from-source).

**Using System Settings:**

1. Click **Done** on the warning. Don't click **Move to Trash**.
2. Open **System Settings → Privacy & Security** and scroll down to **Security**.
3. Next to the message about Blurt, click **Open Anyway**, then confirm.

The button only appears after you've tried to open Blurt, so if it's missing, open the app once more and look again.

**Or using Terminal:** with Blurt in **Applications**, run this, then open it again:

```bash
xattr -dr com.apple.quarantine /Applications/Blurt.app
```

The [one-line install](#option-1-one-line-install-recommended) does this for you, so you shouldn't see the warning.

## Set Up in 2 Minutes

On first launch, Blurt walks you through a guided 4-step setup:

1. **Microphone:** Grant access to capture your voice.
2. **Accessibility:** Toggle Blurt on in System Settings (auto-detected). Required for global hotkeys and pasting at your cursor.
3. **Groq API Key:** Grab a free key at [console.groq.com/keys](https://console.groq.com/keys), paste it, and hit **Test Key**.
4. **Hotkey:** Press any key (modifier-only keys like Right ⌥ or Fn work) and test it immediately in the built-in sandbox.

### Choosing a Hotkey

* **Modifier keys** (Right ⌥, Fn, Right ⌘): Best for dedicated everyday dictation. Activation is instant and nothing extra gets typed.
* **Regular keys** (Space, F-keys, `` ` ``): Activates when held for about ¼ s. Quick taps still type normally, and ⌘/⌃/⌥ combos pass through.

## Menu Bar & Control Center

* **Menu Bar Popover:** Live daily Groq usage bar (resets at midnight) and one-click style switcher.
* **Control Center:** Open Blurt from Applications to search and configure **General · Hotkey · Groq API · Dictionary · Snippets · Usage**.

## Privacy

* Audio is captured only while your hotkey is active and held in memory. It is never saved to disk.
* Requests go directly from your Mac to `api.groq.com` using your own key.
* Your API key is stored securely in the macOS Keychain.
* Zero accounts, zero analytics, zero telemetry, zero Blurt servers.

## Build from Source

Requires macOS 14+ and Swift 5.9+ (Xcode or Command Line Tools).

```bash
git clone https://github.com/iyashk/blurt.git && cd blurt

./scripts/dev.sh                  # rebuild → install to /Applications → launch
./scripts/dev.sh --no-reset       # same, keeping existing Accessibility grant
swift build && swift run Blurt    # plain debug run

DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test

VERSION=1.1.0 ./scripts/package.sh  # universal dist/Blurt.app, Blurt.zip, Blurt.dmg
UNIVERSAL=0 ./scripts/package.sh    # this Mac's architecture only
```

> **Dev note:** Ad-hoc local builds cause macOS to invalidate the Accessibility grant after each rebuild. `dev.sh` resets the stale entry automatically; sign with `SIGN_ID="Developer ID Application: …"` to preserve permissions across builds.

Jump straight to any screen without clicking through onboarding:

```bash
Blurt --show-settings --settings-section=hotkey
Blurt --show-popover
Blurt --show-onboarding
Blurt --demo-pill-state=listening|processing|done|error
```

### Project Layout

```text
Sources/
  BlurtCore/     Pure, unit-tested logic: hotkey state machine, held-key gate,
                 prompts, usage tracker, snippets, WAV + multipart encoders
  Blurt/         macOS app: CGEventTap, AVAudioEngine capture, Groq client,
                 text injection, floating pill, popover, settings, onboarding
Tests/           Unit tests for BlurtCore
scripts/         dev.sh · build_app.sh · package.sh · make_icon.swift
install.sh       One-line curl installer for GitHub Releases
```

## Troubleshooting

* **Wizard stays on "Waiting for Accessibility" even though it's toggled on:** macOS cached a stale entry. Click **Reset & Try Again** in the wizard, or run `tccutil reset Accessibility app.blurt.Blurt` and re-enable.
* **Pill says "No sound":** Select your active microphone in **Settings → General**, and verify **System Settings → Privacy & Security → Microphone**.
* **Fn opens the emoji picker:** Go to **System Settings → Keyboard → Press Globe key to → Do Nothing**, or switch to Right ⌥.
* **Clipboard looks strange after pasting:** Blurt restores your previous clipboard about 0.2 s after pasting and tags its temporary item so most clipboard managers ignore it.
* **Rate limit warning:** You reached Groq's free-tier limit. Check **Settings → Usage**; it resets at midnight.

---

<div align="center">

<sub>Built with SwiftUI · Obsidian + Emerald · Made for people who think faster than they type.</sub>

If Blurt saves you time (or ~$15/month), consider starring the repo.

</div>
