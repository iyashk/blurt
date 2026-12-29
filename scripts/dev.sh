#!/usr/bin/env bash
# One-shot dev loop: rebuild -> quit old Blurt -> install to /Applications -> reset stale
# Accessibility entry -> launch.
#
#   ./scripts/dev.sh              full loop
#   ./scripts/dev.sh --no-reset   keep the Accessibility grant (use when only the UI changed
#                                 and you're fine if the hotkey is inactive)
#   ./scripts/dev.sh --logs       also stream the app's output in this terminal
#   ./scripts/dev.sh --test       run unit tests first
set -euo pipefail
cd "$(dirname "$0")/.."

RESET=1; LOGS=0; TEST=0
for a in "$@"; do
  case "$a" in
    --no-reset) RESET=0 ;;
    --logs) LOGS=1 ;;
    --test) TEST=1 ;;
    *) echo "Unknown option: $a" >&2; exit 1 ;;
  esac
done

BUNDLE_ID="app.blurt.Blurt"
DEST="/Applications/Blurt.app"

if (( TEST )); then
  DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer swift test 2>&1 | grep -E "Executed|error|failed" | tail -5
fi

./scripts/build_app.sh | tail -1

pkill -x Blurt 2>/dev/null && sleep 0.5 || true
rm -rf "$DEST"
cp -R dist/Blurt.app "$DEST"
xattr -cr "$DEST"

if (( RESET )); then
  # Ad-hoc builds get a new signature every time, which leaves a stale (but "on") entry behind.
  tccutil reset Accessibility "$BUNDLE_ID" >/dev/null 2>&1 || true
fi

echo "Installed $DEST"
if (( LOGS )); then
  echo "Streaming logs (Ctrl-C quits Blurt)…"
  exec "$DEST/Contents/MacOS/Blurt"
else
  open "$DEST"
  (( RESET )) && echo "Accessibility was reset: re-enable Blurt in System Settings → Accessibility on wizard step 2 (or the popover's \"Finish setup…\")."
fi
exit 0
