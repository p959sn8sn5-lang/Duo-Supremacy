# The Windows game

`Duo Supremacy.exe`: the same packed game as the home screen version in its own window. One file, no installer, no account. The page is shown by WebView2, a part of Windows 11 (Windows 10 usually has it too; the program offers Microsoft's page if it is missing).

- Everything is inside the program, so it plays offline. First start unpacks to `%LOCALAPPDATA%\DuoSupremacy`.
- **Updates**: at the start and every half hour it reads `sw.js` at the game's web address, downloads only the changed pieces (`Parts.cs`, lists made by `tools/parts.js` when the game is published; without them whole files), and checks each file's fingerprint. Files that stayed the same are not written again. On the start screen the new version opens by itself; in a game a button offers it. So publishing the home screen version updates the Windows game too. The names in `sw.js` (`'duo-<version>'` and `const SONGS = [...]`) must keep their form.
- **Campaigns** belong to the address `https://duo-supremacy.example` inside the program (never change it) and don't depend on where the program file is. A second copy is written to `saves\` every two minutes and when closing, and put back if the first is lost.
- **Room on disk**: a little after the start Windows packs the game's files (`compact /exe:lzx`), never the campaigns.
- F11, F or the button: full screen, remembered for next time. Quit is in the menu.

## Build and test
`node tools/pack.js game`, then `node windows/build.js web`. Needs the .NET 8 SDK, on any system. `windows.yml` builds it on a Windows machine and plays it with `test.js`.

The program is not signed (that costs money every year), so a copy downloaded from the internet gets a blue "Windows protected your PC" window: More info, Run anyway.
