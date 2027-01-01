#!/bin/sh
# Puts this project and the newest game together in one folder, ready to push to GitHub. tools/repo.sh <folder> [game folder]
set -e; here=$(cd "$(dirname "$0")/.." && pwd); game=${2:-$here/../playtest-1/game}; mkdir -p "$1"
cd "$here" && tar cf - --exclude=node_modules --exclude=www --exclude=web --exclude=build --exclude=.git --exclude=symlinks --exclude=ios/App/App/public . | (cd "$1" && tar xf -)
rm -rf "$1/game" && cp -R "$game" "$1/game" && echo "Ready: $1"
