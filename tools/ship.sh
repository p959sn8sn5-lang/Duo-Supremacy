#!/bin/sh
# copy the working build to the shared folder
cd "$(dirname "$0")/.." && D=/mnt/project-files/playtest-1 && node tools/onefile.js "Play test 1.html" && cp "Play test 1.html" README.md $D/ && cp -r game/* $D/game/ && cp tools/*.js tools/*.sh $D/tools/ && ls $D/game
