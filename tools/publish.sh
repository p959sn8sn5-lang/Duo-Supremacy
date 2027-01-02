#!/bin/bash
# The whole way to the web address: take in, pack, check, push, wait until it is live. tools/publish.sh <game folder> "<what changed>"
cd "$(dirname "$0")/.."; tools/update.sh "$1" || exit 1
git add -A; git commit -qm "$2" && git push -q origin main || exit 1
U=https://p959sn8sn5-lang.github.io/Duo-Supremacy
for i in $(seq 60); do sleep 3; curl -s "$U/?v=$RANDOM" | cmp -s - web/index.html && curl -s "$U/sw.js?v=$RANDOM" | cmp -s - web/sw.js && { rm -rf .live; cp -r web .live; echo "Live: $(grep -om1 'duo-[0-9a-f]*' web/sw.js)"; exit 0; }; done; echo "Pushed, but not live yet"; exit 1
