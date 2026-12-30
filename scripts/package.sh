#!/usr/bin/env bash
# Builds the app and produces dist/Blurt.zip and dist/Blurt.dmg.
# Universal (Apple Silicon + Intel) by default; UNIVERSAL=0 builds for this Mac only.
set -euo pipefail
cd "$(dirname "$0")/.."

UNIVERSAL="${UNIVERSAL:-1}" ./scripts/build_app.sh

rm -f dist/Blurt.zip dist/Blurt.dmg
ditto -c -k --keepParent dist/Blurt.app dist/Blurt.zip

# dmgbuild lays out the install window (artwork, icon positions). It lives in a private venv.
DMGBUILD_VERSION="2.0.0"
VENV=".build/dmgbuild-$DMGBUILD_VERSION"
if [[ ! -x "$VENV/bin/dmgbuild" ]]; then
  python3 -m venv "$VENV"
  "$VENV/bin/pip" install --quiet --disable-pip-version-check "dmgbuild==$DMGBUILD_VERSION"
fi
"$VENV/bin/dmgbuild" -s scripts/dmg_settings.py -D app=dist/Blurt.app "Blurt" dist/Blurt.dmg >/dev/null

echo
ls -lh dist/Blurt.zip dist/Blurt.dmg
