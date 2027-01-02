// Added in front of the game by pack.js. The game itself is not changed.
// iPhone app: keeps a second copy of every save in the app's own files, because iOS may clear web storage.
// Home screen version: asks the browser to keep saves, and works offline through sw.js.
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { SplashScreen } from '@capacitor/splash-screen';

const SLOTS = ['save-a.json', 'save-b.json'], native = Capacitor.isNativePlatform();
const real = { set: Storage.prototype.setItem, remove: Storage.prototype.removeItem };

if (native) {
  // Two files, written in turn: if the phone stops in the middle of one, the other is still whole. Each holds everything the game keeps (names starting with "duo").
  const mine = k => k.startsWith('duo'), where = { directory: Directory.Library, encoding: Encoding.UTF8 }, all = {}, gone = new Set();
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
    if (this === localStorage && mine(String(k))) { all[k] = String(v); gone.delete(String(k)); dirty = true; ready.then(flush); }
    return real.set.call(this, k, v);
  };
  // Something the game removes, such as an old campaign, has to go from the copy too, or it would come back.
  Storage.prototype.removeItem = function (k) {
    if (this === localStorage && mine(String(k))) { delete all[k]; gone.add(String(k)); dirty = true; ready.then(flush); }
    return real.remove.call(this, k);
  };
  const restore = async () => {
    const found = [];
    for (let i = 0; i < 2; i++) try { const r = JSON.parse((await Filesystem.readFile({ path: SLOTS[i], ...where })).data); found.push({ at: r.at, keep: r.keep, o: JSON.parse(r.keep), i }); } catch { /* missing or half written */ }
    found.sort((a, b) => b.at - a.at);
    let back = 0;
    if (found.length) { const f = found[0]; turn = f.i ^ 1; last = f.keep; for (const k in f.o) if (!(k in all) && !gone.has(k)) { all[k] = f.o[k]; if (localStorage.getItem(k) == null) try { real.set.call(localStorage, k, f.o[k]); back++; } catch { /* full */ } } }
    // Parts of the game read their settings while the page loads, so load it again with everything in place.
    if (back) { location.reload(); await new Promise(() => {}); }
  };
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k)) all[k] = localStorage.getItem(k); }
  const ready = restore().catch(() => {});
  // The game waits for this before its first screen.
  window.claude = { hot: { ready: start => Promise.race([ready, new Promise(r => setTimeout(r, 3000))]).then(() => { start(null); requestAnimationFrame(() => requestAnimationFrame(() => SplashScreen.hide().catch(() => {}))); }) } };
} else if (location.protocol == 'https:' || location.hostname == 'localhost') {
  navigator.storage?.persist?.().catch(() => {});
  navigator.serviceWorker?.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(r => { setTimeout(() => r.active?.postMessage({ music: 1, pc: matchMedia('(hover:hover) and (pointer:fine)').matches }), 4000); setInterval(look, 15 * 60e3); addEventListener('online', look); document.addEventListener('visibilitychange', () => document.hidden || look()); }).catch(() => {});
  // A new version is on the phone. On the start screen it opens at once; in a game the player chooses when, and the save carries on.
  // Which ages are being played: the open game first, then every saved campaign. sw.js lets go of pictures and music of the others after a while.
  const ages = () => { try { if (!G.S || !document.getElementById('start').hidden) return; const y = CP.list().map(m => /(\d+)( BC)?\D*$/.exec(m.date)).map(x => x ? x[2] ? -x[1] : +x[1] : NaN); navigator.serviceWorker.controller?.postMessage({ ages: [G.cy(), ...y] }); } catch {} }; setTimeout(ages, 45e3); setInterval(ages, 5 * 60e3);
  const look = () => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
  const show = () => { if (document.getElementById('fresh')) return; const st = document.getElementById('start'); if (!st || !st.hidden) return location.reload();
    const b = document.createElement('button'); b.id = 'fresh'; b.textContent = 'New version: tap to update'; b.onclick = () => location.reload(); document.body.append(b); };
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data && e.data.v) { e.ports[0]?.postMessage('ok'); if (e.data.v != VERSION) show(); } });
}
// Which version this is and how much of the screen it gets. The About page can show it: DUO_INFO().
window.DUO_INFO = () => { const f = document.getElementById('floor'), a = document.getElementById('app').getBoundingClientRect(); return `Version ${VERSION.slice(0, 4)}, page ${innerWidth} × ${innerHeight}, game ${Math.round(a.width)} × ${Math.round(a.height)}${f ? ', full height ' + Math.round(f.getBoundingClientRect().height) : ''}, screen ${screen.width} × ${screen.height}`; };

// ---------- always use the whole screen ----------
// iOS can leave a full-screen web page one status bar too short at the start, after turning the phone, or after a visit to another app.
// 1. It gives the height back only when the page is as tall as the screen, so an unseen box keeps it that tall (see .whole in pack.js).
// 2. If it stays short a second later, changing the viewport line for two frames makes iOS measure again.
// 3. The new size can arrive late and without notice, so the game is told once more when it changes.
const whole = native || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let floor = null; const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '') && document.activeElement.type != 'range';
if (whole) { document.documentElement.classList.add('whole'); floor = document.createElement('div'); floor.id = 'floor'; document.documentElement.append(floor); }
const missing = () => floor ? Math.round(floor.getBoundingClientRect().height - innerHeight) : 0;
let w = innerWidth, h = innerHeight; const settle = () => { if (innerWidth != w || innerHeight != h) { w = innerWidth; h = innerHeight; dispatchEvent(new Event('resize')); } };
let tries = 0, timer = 0; const nudge = () => {
  settle(); if (native || typing() || document.hidden || missing() < 2 || tries++ > 3) return;
  const m = document.querySelector('meta[name=viewport]'), was = m.content; m.content = was.replace('viewport-fit=cover', 'viewport-fit=auto');
  requestAnimationFrame(() => requestAnimationFrame(() => { m.content = was; setTimeout(settle, 120); })); timer = setTimeout(nudge, 1100);
};
const later = () => { for (const ms of [60, 250, 700]) setTimeout(settle, ms); if (whole) { tries = 0; clearTimeout(timer); timer = setTimeout(nudge, 1000); } };
window.visualViewport?.addEventListener('resize', later); document.addEventListener('visibilitychange', later); addEventListener('pageshow', later); matchMedia('(orientation: portrait)').addEventListener('change', later);
