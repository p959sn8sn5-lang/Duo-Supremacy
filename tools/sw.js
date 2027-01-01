// Keeps the whole game on the phone. pack.js fills in both versions; each changes only when its files do.
const C = 'duo-VERSION', M = 'duomusic-VERSION', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const SONGS = [];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('duo') && x != C && x != M).map(x => caches.delete(x)))).then(() => clients.claim())));
// The page asks for the music a few seconds after each start. Pieces that are already here are skipped, so a broken download just goes on next time.
let busy = null; const songs = async () => { const c = await caches.open(M); for (const s of SONGS) if (!await c.match(s)) try { await c.add(new Request(s, { cache: 'reload' })); } catch { return; } };
self.addEventListener('message', e => { if (e.data == 'music') e.waitUntil(busy = busy || songs().finally(() => busy = null)); });
self.addEventListener('fetch', e => { if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)).catch(() => e.request.mode == 'navigate' ? caches.match('./') : Response.error())); });
