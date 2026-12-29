#!/usr/bin/env bash
# Builds dist/Blurt.app (release, ad-hoc signed).
#   UNIVERSAL=1 ./scripts/build_app.sh   -> arm64 + x86_64 (Command Line Tools are enough)
#   VERSION=1.0.0 ./scripts/build_app.sh
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${VERSION:-0.1.0}"
APP="dist/Blurt.app"

# Build each architecture on its own and join them with lipo below: passing several --arch
# flags to one `swift build` needs full Xcode.
ARCHS=("$(uname -m)")
if [[ "${UNIVERSAL:-0}" == "1" ]]; then ARCHS=(arm64 x86_64); fi

BINS=()
for arch in "${ARCHS[@]}"; do
  swift build -c release --arch "$arch"
  BINS+=("$(swift build -c release --arch "$arch" --show-bin-path)/Blurt")
done

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
lipo -create "${BINS[@]}" -output "$APP/Contents/MacOS/Blurt"
sed "s/__VERSION__/$VERSION/g" Resources/Info.plist > "$APP/Contents/Info.plist"
[[ -f Resources/AppIcon.icns ]] && cp Resources/AppIcon.icns "$APP/Contents/Resources/AppIcon.icns"

# Ad-hoc signature (a stable identity keeps Keychain/permissions from being re-asked as often).
# Set SIGN_ID="Developer ID Application: ..." for a real signature.
codesign --force --deep --sign "${SIGN_ID:--}" "$APP"
echo "Built $APP ($(lipo -archs "$APP/Contents/MacOS/Blurt"))"
