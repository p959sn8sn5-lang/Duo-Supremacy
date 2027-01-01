#!/bin/sh
# Takes in the newest game, packs and checks it. Then commit and push: the web address updates itself. tools/update.sh <game folder>
set -e; cd "$(dirname "$0")/.."; rm -rf game && cp -R "$1" game && node tools/pack.js game
if node tools/check.js > /tmp/duo-check.txt; then R=0; else R=1; fi; grep -v '^ok' /tmp/duo-check.txt || true; exit $R
