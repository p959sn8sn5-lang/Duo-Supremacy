#!/bin/bash
# usage: jobs.sh OUT < list of args ; runs 4 at once
out=$1; : > $out; xargs -P 4 -L 1 timeout ${TMO:-900} node tools/campaign.js >> $out 2>> $out.err
