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
[![License](https://img.shields.io/badge/Open%20Source-GitHub-10B981?style=flat-square&labelColor=0E1015)](https://github.com/iyashk/blurt)

<br />

**[Install](#-install)** · **[See It in Action](#-what-it-does-to-your-words)** · **[Features](#-features)** · **[2-Min Setup](#-set-up-in-2-minutes)** · **[Build from Source](#-build-from-source)**

<!-- <br />

<img src="docs/pill-listening.png" width="300" alt="Blurt recording pill while listening" />&nbsp;&nbsp;
<img src="docs/pill-cleaning.png" width="210" alt="Blurt recording pill while cleaning up" />&nbsp;&nbsp;
<img src="docs/pill-done.png" width="90" alt="Blurt pill after pasting" /> -->

</div>

---

Blurt lives quietly in your menu bar and does one thing exceptionally well: **hold a key, speak naturally, let go, and clean, punctuated text appears right at your cursor.** Slack, Xcode, VS Code, Terminal, Notes, Word, Chrome, Spotlight, fullscreen apps—if you can type there, you can talk there.

Skip the $15/month subscriptions and weekly word caps. Your audio goes **straight from your Mac to Groq** using your own free API key and comes straight back.

## Why Blurt?

| | Paid Dictation Apps | Blurt |
| :--- | :--- | :--- |
| **Price** | ~$15 / month ($144+ / year) | **$0 forever** (BYO free Groq key) |
| **Free Tier Limit** | ~2,000 words / week | **~8 hours / day** (28,800s Whisper audio) |
| **Audio Routing** | Uploaded through vendor servers | **Direct Mac → `api.groq.com`** |
| **Source Code** | Closed source | **100% open source** |
| **Telemetry / Accounts** | Required | **None** |

## What It Does to Your Words

| Mode | You say | Blurt types |
| :--- | :--- | :--- |
| **Filler Removal** | *"um so like I think we should uh ship it friday"* | I think we should ship it Friday. |
| **Backtracking** | *"meet at 2, actually 3"* | Meet at 3. |
| **Smart Lists** | *"one eggs two milk three bread"* | 1. Eggs<br>2. Milk<br>3. Bread |
| **Voice Commands** | *"hey thanks for the update new paragraph talk soon"* | Hey, thanks for the update.<br><br>Talk soon. |
| **Snippets** | *"my email"* | `you@example.com` |
| **Command Mode** | *Highlight a paragraph → say "make this more formal"* | Rewrites the selection in place |

<sub>Examples are illustrative—cleanup is powered by an LLM, so exact phrasing may vary slightly.</sub>

## Features

<table>
<tr>
<td width="50%" valign="top">

**🎙 Works Everywhere**
Pastes directly wherever a keyboard cursor exists. The floating glass pill sits above fullscreen apps and follows your active display.

**⌨️ Flexible Triggers**
Choose **Push to Talk** (hold, speak, release), **Tap to Toggle** (tap start, tap stop), or double-tap **Hands-Free Lock** for longer thoughts.

**✨ Smart Cleanup**
Strips fillers (*um, uh, like*), fixes punctuation, resolves mid-sentence self-corrections, and auto-formats numbered lists.

</td>
<td width="50%" valign="top">

**🪄 Command Mode**
Select any text, hold your hotkey, and speak an instruction (*"make it shorter"*, *"fix grammar"*, *"translate to Spanish"*) to replace it in place.

**📚 Dictionary & Snippets**
Teach Blurt custom names, acronyms, and jargon. Bind trigger phrases to expand into full links, templates, or signatures.

**🔒 Private by Design**
Audio is kept strictly in memory while recording—never written to disk. Your API key lives in the macOS Keychain.

</td>
</tr>
</table>

### Five Writing Styles
Switch instantly from the menu bar popover:

`Natural` · `Email` · `Chat` · `Notes` · `Code / AI Prompt`

*Code / AI Prompt* wraps identifiers and filenames in backticks and preserves exact casing.

## How It Works

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#0E1015','primaryTextColor':'#F8FAFC','primaryBorderColor':'#10B981','lineColor':'#10B981','secondaryColor':'#0E1015','tertiaryColor':'#07080A','fontFamily':'ui-monospace, Menlo, monospace'}}}%%
flowchart LR
    A["⌨️ Hold hotkey<br/>(CGEventTap)"] --> B["🎙 16 kHz mono<br/>(AVAudioEngine)"]
    B --> C["Groq Whisper<br/>whisper-large-v3-turbo"]
    C --> D["Groq LLM cleanup<br/>style + dictionary"]
    D --> E["📋 Paste at cursor<br/>clipboard restored"]
