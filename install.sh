#!/usr/bin/env bash
# Blurt installer:  curl -fsSL https://getblurt.pages.dev/install.sh | bash
set -euo pipefail

REPO="${BLURT_REPO:-iyashk/blurt}"
URL="https://github.com/${REPO}/releases/latest/download/Blurt.zip"
DEST="/Applications/Blurt.app"

[[ "$(uname -s)" == "Darwin" ]] || { echo "Blurt is for macOS only." >&2; exit 1; }
major="$(sw_vers -productVersion | cut -d. -f1)"
(( major >= 14 )) || { echo "Blurt needs macOS 14 (Sonoma) or newer." >&2; exit 1; }
# The released build is arm64 only.
# Ask the hardware, not `uname -m`, which reports x86_64 when Terminal runs under Rosetta.
[[ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" == "1" ]] || { echo "Blurt needs a Mac with Apple Silicon (M1 or newer). On Intel, build from source: https://github.com/iyashk/blurt#build-from-source" >&2; exit 1; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "Downloading Blurt…"
curl -fL --progress-bar "$URL" -o "$TMP/Blurt.zip"
ditto -x -k "$TMP/Blurt.zip" "$TMP/extracted"
[[ -d "$TMP/extracted/Blurt.app" ]] || { echo "Download did not contain Blurt.app" >&2; exit 1; }

SUDO=""
if [[ -e "$DEST" && ! -w "$DEST" ]] || [[ ! -w "/Applications" ]]; then SUDO="sudo"; fi

if pgrep -x Blurt >/dev/null 2>&1; then
  echo "Quitting running Blurt…"
  osascript -e 'tell application "Blurt" to quit' >/dev/null 2>&1 || pkill -x Blurt || true
  sleep 1
fi

echo "Installing to /Applications…"
$SUDO rm -rf "$DEST"
$SUDO ditto "$TMP/extracted/Blurt.app" "$DEST"
$SUDO xattr -cr "$DEST"

echo "Done. Opening Blurt…"
open "$DEST"
