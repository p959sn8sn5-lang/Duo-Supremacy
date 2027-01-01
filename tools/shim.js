// Added in front of the game by pack.js. The game itself is not changed.
// iPhone app: keeps a second copy of every save in the app's own files, because iOS may clear web storage.
// Home screen version: asks the browser to keep saves, and works offline through sw.js.
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';

const KEY = 'duo1936-1', SLOTS = ['save-a.json', 'save-b.json'], native = Capacitor.isNativePlatform();
const real = { set: Storage.prototype.setItem };

if (native) {
  // Two files, written in turn: if the phone stops in the middle of one, the other is still whole.
  let turn = 0, busy = false, next = null, last = '';
  const flush = async () => {
    if (busy || next == null) return;
    busy = true; const data = next; next = null;
    try { await Filesystem.writeFile({ path: SLOTS[turn], directory: Directory.Library, encoding: Encoding.UTF8, data: JSON.stringify({ at: Date.now(), save: data }) }); turn ^= 1; last = data; } catch (e) { console.warn('save copy failed', e); }
    busy = false; flush();
  };
  Storage.prototype.setItem = function (k, v) {
    // Write the file copy even when web storage is full.
    if (k == KEY && this === localStorage && v !== last) { next = String(v); flush(); }
    return real.set.call(this, k, v);
  };
  const restore = async () => {
    const found = [];
    for (let i = 0; i < 2; i++) try { const r = JSON.parse((await Filesystem.readFile({ path: SLOTS[i], directory: Directory.Library, encoding: Encoding.UTF8 })).data); JSON.parse(r.save); found.push({ ...r, i }); } catch { /* missing or half written */ }
    found.sort((a, b) => b.at - a.at);
    if (!found.length) return;
    turn = found[0].i ^ 1; last = found[0].save;
    if (!localStorage.getItem(KEY)) try { real.set.call(localStorage, KEY, found[0].save); } catch { /* full */ }
  };
  // The game waits for this before its first screen.
  const wait = restore().catch(() => {});
  window.claude = { hot: { ready: start => Promise.race([wait, new Promise(r => setTimeout(r, 3000))]).then(() => { start(null); requestAnimationFrame(() => requestAnimationFrame(() => SplashScreen.hide().catch(() => {}))); }) } };
} else if (location.protocol == 'https:' || location.hostname == 'localhost') {
  navigator.storage?.persist?.().catch(() => {});
  navigator.serviceWorker?.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => r.active?.postMessage('music'), 4000)).catch(() => {});
}
// iOS reports the new size a few frames after the phone is opened, closed or brought back. Tell the game again once it has settled.
let w = innerWidth, h = innerHeight; const settle = () => { if (innerWidth != w || innerHeight != h) { w = innerWidth; h = innerHeight; dispatchEvent(new Event('resize')); } };
const later = () => { for (const ms of [60, 250, 700]) setTimeout(settle, ms); };
window.visualViewport?.addEventListener('resize', later); document.addEventListener('visibilitychange', later); addEventListener('pageshow', later);
