#!/usr/bin/env bash
# Builds the app and produces dist/Blurt.zip and dist/Blurt.dmg.
# Universal (Apple Silicon + Intel) by default; UNIVERSAL=0 builds for this Mac only.
set -euo pipefail
cd "$(dirname "$0")/.."

UNIVERSAL="${UNIVERSAL:-1}" ./scripts/build_app.sh

rm -f dist/Blurt.zip dist/Blurt.dmg
ditto -c -k --keepParent dist/Blurt.app dist/Blurt.zip

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
cp -R dist/Blurt.app "$STAGE/"
ln -s /Applications "$STAGE/Applications"
hdiutil create -volname "Blurt" -srcfolder "$STAGE" -ov -format UDZO dist/Blurt.dmg >/dev/null

echo
ls -lh dist/Blurt.zip dist/Blurt.dmg
