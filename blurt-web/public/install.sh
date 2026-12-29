#!/usr/bin/env bash
set -euo pipefail

# Blurt Installer for macOS 14+
# Usage: curl -fsSL https://getblurt.pages.dev/install.sh | bash

APP_NAME="Blurt"
ZIP_URL="https://github.com/iyashk/blurt/releases/latest/download/Blurt.zip"
INSTALL_DIR="/Applications"
APP_BUNDLE="${INSTALL_DIR}/${APP_NAME}.app"

# Formatting helpers
BOLD="$(tput bold 2>/dev/null || true)"
DIM="$(tput dim 2>/dev/null || true)"
GREEN="$(tput setaf 2 2>/dev/null || true)"
RED="$(tput setaf 1 2>/dev/null || true)"
RESET="$(tput sgr0 2>/dev/null || true)"

info()  { printf "  %s▸%s %s\n" "$GREEN" "$RESET" "$1"; }
fail()  { printf "\n  %s✗ %s%s\n\n" "$RED" "$1" "$RESET" >&2; exit 1; }

# 1. Platform check
if [[ "$(uname -s)" != "Darwin" ]]; then
  fail "Blurt is a native macOS app (macOS 14+ required)."
fi

OS_MAJOR="$(sw_vers -productVersion | cut -d. -f1)"
if [[ "$OS_MAJOR" -lt 14 ]]; then
  fail "Blurt requires macOS 14 (Sonoma) or newer. Detected macOS $(sw_vers -productVersion)."
fi

# The released build is arm64 only.
# Ask the hardware, not `uname -m`, which reports x86_64 when Terminal runs under Rosetta.
if [[ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" != "1" ]]; then
  fail "Blurt requires a Mac with Apple Silicon (M1 or newer). On Intel, build from source: https://github.com/iyashk/blurt#build-from-source"
fi

printf "\n  %sBlurt%s  %sFree & open-source voice dictation for macOS%s\n\n" "$BOLD" "$RESET" "$DIM" "$RESET"

# 2. Prepare temp workspace with cleanup trap
TMP_DIR="$(mktemp -d -t blurt-install.XXXXXX)"
cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

ZIP_PATH="${TMP_DIR}/Blurt.zip"
EXTRACT_DIR="${TMP_DIR}/extracted"
mkdir -p "$EXTRACT_DIR"

# 3. Download latest release
info "Downloading latest ${APP_NAME}.zip from GitHub..."
if ! curl -fSL --progress-bar "$ZIP_URL" -o "$ZIP_PATH"; then
  fail "Download failed. Check your connection or grab the release at https://github.com/iyashk/blurt/releases"
fi

# 4. Extract preserving macOS bundle metadata
info "Extracting ${APP_NAME}.app..."
ditto -xk "$ZIP_PATH" "$EXTRACT_DIR"

FOUND_APP="$(find "$EXTRACT_DIR" -maxdepth 2 -name "${APP_NAME}.app" -type d | head -n 1 || true)"
if [[ -z "$FOUND_APP" ]]; then
  fail "Could not locate ${APP_NAME}.app inside the downloaded archive."
fi

# 5. Choose install destination
if [[ ! -w "$INSTALL_DIR" ]]; then
  INSTALL_DIR="${HOME}/Applications"
  APP_BUNDLE="${INSTALL_DIR}/${APP_NAME}.app"
  mkdir -p "$INSTALL_DIR"
  info "${DIM}/Applications not writable — installing to ~/Applications${RESET}"
fi

# Close running instance if present
if pgrep -x "$APP_NAME" >/dev/null 2>&1; then
  info "Closing running ${APP_NAME} instance..."
  pkill -x "$APP_NAME" || true
  sleep 1
fi

# 6. Install bundle
info "Installing to ${APP_BUNDLE}..."
rm -rf "$APP_BUNDLE"
ditto "$FOUND_APP" "$APP_BUNDLE"

# 7. Clear Gatekeeper quarantine flag for unsigned open-source builds
xattr -dr com.apple.quarantine "$APP_BUNDLE" 2>/dev/null || true

printf "\n  %s✓ Blurt installed successfully.%s\n\n" "$GREEN$BOLD" "$RESET"
printf "  %sNext steps:%s\n" "$BOLD" "$RESET"
printf "    1. Grant %sMicrophone%s & %sAccessibility%s permissions when prompted.\n" "$BOLD" "$RESET" "$BOLD" "$RESET"
printf "    2. Grab a free Groq API key at %shttps://console.groq.com%s\n" "$DIM" "$RESET"
printf "    3. Paste it into Blurt Preferences → Groq API (stored in macOS Keychain).\n"
printf "    4. Hold your hotkey, blurt it out, and release.\n\n"

# 8. Launch Blurt
info "Launching ${APP_NAME}..."
open "$APP_BUNDLE"
