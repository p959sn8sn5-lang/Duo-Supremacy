# Duo Supremacy on the iPhone

Wraps the game in `game/` without changing it. Two results from the same files:

- `web/`: home screen version. One page, works offline after the first opening.
- `www/` + `ios/`: real iPhone app (Capacitor 9, Xcode 27.1, iOS 16 and later, iPhone only).

"Duo Supremacy" and `com.duosupremacy.game` are working names, set in `capacitor.config.json`. The id can't change after the first App Store Connect upload.

## When the game changes
Needs Node 24.
```
npm ci
node tools/pack.js game            # playtest version, with the testing tools
node tools/pack.js game --release  # App Store version, without "Try one now"
node tools/check.js [folder for pictures]   # both Duo screens, offline, saves
tools/publish.sh <game folder> "what changed"  # all in one: take in, pack, check, push, wait until live
tools/update.sh <game folder>                # the same without publishing
```
`tools/parts.js web` (run on GitHub, `web.yml`) writes `web/parts/`, small lists for the Windows game. Phones and browsers never load them.

`pack.js` stops with a reason if something no longer fits. The version number is in `package.json`.

## On GitHub
- `web.yml`: puts `web/` on GitHub Pages at every push to main.
- `iphone.yml`: started by hand. Makes an unsigned app file and a picture from an iPhone Duo simulator. With "send" ticked it makes the release version and uploads to TestFlight. That needs the secrets ASC_KEY_P8, ASC_KEY_ID, ASC_ISSUER_ID and APPLE_TEAM_ID.

## Saves
The game keeps writing to `localStorage`. `tools/shim.js` copies everything the game keeps (names starting with "duo") to two files in the app (Library folder), written in turn, and puts the newest whole one back if iOS cleared web storage. Saves don't move between the Claude link, the home screen version and the app.

## Sound
Music in `game/music/` stays in separate files. The home screen version fetches it in the background after the first opening (about 20 MB). The app uses the "ambient" sound setting, so it follows the silent switch, and tells the game when other music plays. Files in `game/art/` work the same way and come before the music. Each file has a fingerprint, so an update downloads only the files that changed.

## Updates
An open game looks for a new version when it comes back to the screen. On the start screen it opens by itself, in a game a button offers it. `DUO_INFO()` gives the version and sizes for the About page.

## Duo screens
Measured on a real Duo: clock and camera take 84 points on the right when sideways and 82 at the top when upright, and 34 at the bottom are for the home bar. The home screen version uses the `black-translucent` status bar, which others report keeps the full size on the open Duo. That setting is read when the icon is added, so after changing it the icon has to be removed and added again.

On a real Duo the home screen version has an edge on the right that a web page can't draw on (seen 2027-01-01). `pack.js` colours it like the side panel. The installed app is set up to use the whole screen.

After turning the phone, iOS can leave the page about 82 points too short. `tools/shim.js` ("always use the whole screen") and the `#floor` box keep it full height, and make iOS measure again if it stays short.

## NOT tested
The app compiles on a GitHub Mac but has never run on a phone. The home screen version opens on a real Duo. The checks use Chrome with Duo sizes and a stand-in for the phone's files.

## Room on the phone
`sw.js` keeps art, music and voices packed (gzip, nothing is lost). Pieces of ages that were played, then left alone for two weeks and not used by a saved campaign, leave the phone and come back with the next game of that age. Ages that were never played stay, so they start without internet. `YEARS` in `tools/pack.js` says which years a piece is for; give new era files a line there. A file without a line always stays.
