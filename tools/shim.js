// Added in front of the game by pack.js. The game itself is not changed.
// iPhone app: keeps a second copy of every save in the app's own files, because iOS may clear web storage.
// Home screen version: asks the browser to keep saves, and works offline through sw.js.
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';

const SLOTS = ['save-a.json', 'save-b.json'], native = Capacitor.isNativePlatform();
const real = { set: Storage.prototype.setItem };

if (native) {
  // Two files, written in turn: if the phone stops in the middle of one, the other is still whole. Each holds everything the game keeps (names starting with "duo").
  const mine = k => k.startsWith('duo'), where = { directory: Directory.Library, encoding: Encoding.UTF8 }, all = {};
  let turn = 0, busy = false, dirty = false, last = '';
  const flush = async () => {
    if (busy || !dirty) return;
    dirty = false; const keep = JSON.stringify(all); if (keep === last) return;
    busy = true;
    try { await Filesystem.writeFile({ path: SLOTS[turn], ...where, data: JSON.stringify({ at: Date.now(), keep }) }); turn ^= 1; last = keep; } catch (e) { console.warn('save copy failed', e); }
    busy = false; flush();
  };
  Storage.prototype.setItem = function (k, v) {
    // Write the file copy even when web storage is full.
    if (this === localStorage && mine(String(k))) { all[k] = String(v); dirty = true; ready.then(flush); }
    return real.set.call(this, k, v);
  };
  const restore = async () => {
    const found = [];
    for (let i = 0; i < 2; i++) try { const r = JSON.parse((await Filesystem.readFile({ path: SLOTS[i], ...where })).data); found.push({ at: r.at, keep: r.keep, o: JSON.parse(r.keep), i }); } catch { /* missing or half written */ }
    found.sort((a, b) => b.at - a.at);
    let back = 0;
    if (found.length) { const f = found[0]; turn = f.i ^ 1; last = f.keep; for (const k in f.o) if (!(k in all)) { all[k] = f.o[k]; if (localStorage.getItem(k) == null) try { real.set.call(localStorage, k, f.o[k]); back++; } catch { /* full */ } } }
    // Parts of the game read their settings while the page loads, so load it again with everything in place.
    if (back) { location.reload(); await new Promise(() => {}); }
  };
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k)) all[k] = localStorage.getItem(k); }
  const ready = restore().catch(() => {});
  // The game waits for this before its first screen.
  window.claude = { hot: { ready: start => Promise.race([ready, new Promise(r => setTimeout(r, 3000))]).then(() => { start(null); requestAnimationFrame(() => requestAnimationFrame(() => SplashScreen.hide().catch(() => {}))); }) } };
} else if (location.protocol == 'https:' || location.hostname == 'localhost') {
  navigator.storage?.persist?.().catch(() => {});
  navigator.serviceWorker?.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => r.active?.postMessage('music'), 4000)).catch(() => {});
}
// iOS reports the new size a few frames after the phone is opened, closed or brought back. Tell the game again once it has settled.
let w = innerWidth, h = innerHeight; const settle = () => { if (innerWidth != w || innerHeight != h) { w = innerWidth; h = innerHeight; dispatchEvent(new Event('resize')); } };
const later = () => { for (const ms of [60, 250, 700]) setTimeout(settle, ms); };
window.visualViewport?.addEventListener('resize', later); document.addEventListener('visibilitychange', later); addEventListener('pageshow', later);
