#!/bin/sh
# Every check together, 4 at a time. sh tools/all.sh rules|screens|both [older game folders for the save check]. Output in /tmp/r, only trouble is printed.
cd "$(dirname "$0")/.."; mkdir -p /tmp/r; W=${1:-both}; shift; OLD=${*:-/tmp/old /tmp/old6 /tmp/old13 /tmp/old15 /tmp/old18 /tmp/old19 /tmp/old21 /tmp/old22 /tmp/old23 /tmp/old24 /tmp/old25 /tmp/old26 /tmp/old27 /tmp/old28 /tmp/old29 /tmp/old30 /tmp/old31 /tmp/old32 /tmp/old33 /tmp/old35 /tmp/old36 /tmp/old37 /tmp/old38 /tmp/old39 /tmp/old40 /tmp/old41 /tmp/old42 /tmp/old43 /tmp/old44 /tmp/old45 /tmp/old46 /tmp/old48 /tmp/old49}; L=/tmp/r/list; : >$L
for f in game/*.js; do node --check $f || echo "BAD SYNTAX $f"; done
[ $W = screens ] || cat >>$L <<X
os|node tools/oldsave.js $OLD
odd|node tools/odd.js
cards|node tools/cards.js
dec|node tools/decisions.js
odds|node tools/odds.js
spies|node tools/spies.js
auto|node tools/autoplay.js 2 12
falls|node tools/falls.js 1 6 10
marketcheck|node tools/marketcheck.js /tmp/old17
civil|node tools/civil.js 0
nuke|node tools/nuke.js
space|node tools/space.js 0 1
worlds|node tools/worlds.js 60
rivals|node tools/rivals.js 1 15 FRA 1
oldrivals|node tools/oldrivals.js /tmp/old18
oldcrisis|node tools/oldcrisis.js /tmp/old17
X
[ $W = screens ] || for f in weather book command table glory people graphs greats living thinkcheck tree plan speciallist econcheck firmscheck minister airlift pirates arms ties double siege tricks nerve warfriends afterwar heroes winrules climate ages society richescheck patentscheck landcheck keeprules knowrules lineuprules officers reign morepowers unknown march orders warplan factions mend slowclock airlift double landsalecheck arriverules quiet promises warbook album depot refill orders warplan warfare rear fronts truces blocs cabinet waters warboss police founded works specialkit seawar charm growthcheck granarycheck $RULES; do echo "$f|node tools/$f.js" >>$L; done
[ $W = rules ] || { node tools/mksave.js FRA 12; export SAVE=/tmp/long.json; } >/dev/null; [ $W = rules ] || for f in t7 t10 t11 t12 t13 t14 t15 t16 t17 t18 t19 t20 t21 t22 t23 t24 t25 t26 touch spyshot monkey weathershot bookmore bookshot names cmdshot marketshot crisisshot rvshot startshot monkey2 real gloryshot newsletter paceshot nation side silent camps mainmenu easy advshot faithshot dynastyshot challengetap peopleshot graphshot graphend rewind desk ease easepc greatshot greatpc special treeplay treedesk planshot plandesk places themes voices films around climateshot societyshot richesshot landshot patentsshot agesshot keep keeppc know knowpc lineup lineuppc reignshot spaceshot spacepc marchshot keys pause cmdcheck hintcheck factionshot fleetcheck ordersshot warplanshot startcheck officershot armycheck ctlcheck warbossshot flags mendshot slowshot airliftshot doubleshot landsaleshot arrive arrivepc quietshot warbookshot albumshot warcheck depotdesk depotshot warpack savebutton seawarshot ordersshot warplanshot warworks rearshot frontshot policeshot bubbles cabinetshot four fourpc foundedshot worksshot specialshot front senses deskcheck tencheck scrollcheck $SCREENS; do echo "$f|node tools/$f.js" >>$L; done
xargs -d '\n' -P4 -I{} sh -c 'x="{}"; n=${x%%|*}; timeout 900 ${x#*|} >/tmp/r/$n 2>&1; c=$?; [ $c = 0 ] || echo "EXIT $c $n"' <$L
cd /tmp/r; for n in $(cut -d'|' -f1 $L); do grep -HnE "PAGE ERROR|CONSOLE|BAD|PROBLEM|NOCLICK|FAIL|MISMATCH|overflow|Error:|Timeout|undefined|NaN" $n | grep -v ", 0 problems" | cut -c1-200 | head -4; done
