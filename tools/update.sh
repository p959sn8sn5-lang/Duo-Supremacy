#!/bin/bash
# Takes in the newest game, packs it and checks it, all parts at once. tools/update.sh <game folder>
# Ends with 0 = good to publish (rows marked LOOKS are only cosmetic), 1 = something is broken.
set -e; cd "$(dirname "$0")/.."; T=$(mktemp -d); [ -d .live ] && cp -r .live "$T/old"
[ -f "$1/index.html" ] && [ ! "$1" -ef game ] || { echo "No game in: $1"; exit 1; }
rm -rf game; cp -R "$1" game; node tools/pack.js game
R=0; P=()
for n in home computer turning app; do ONLY=$n node tools/check.js > "$T/$n.txt" 2>&1 & P+=($!); done
[ -d "$T/old" ] && { node tools/oldsave.js "$T/old" > "$T/save.txt" 2>&1 & P+=($!); }
for p in "${P[@]}"; do C=0; wait "$p" || C=$?; [ $C = 0 ] || [ $C = 2 ] || R=1; done
cat "$T"/*.txt > /tmp/duo-check.txt; grep -vE '^(ok|All good|Works)' /tmp/duo-check.txt || true; [ $R = 0 ] && echo "Good to publish" || echo "BROKEN, not published"; rm -rf "$T"; exit $R
