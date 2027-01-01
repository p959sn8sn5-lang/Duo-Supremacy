// Keeps the whole game on the phone. pack.js fills in both versions; each changes only when its files do.
const C = 'duo-VERSION', M = 'duomusic-VERSION', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const SONGS = [];
const V = C.slice(4);
// The page has to be the one that belongs to this version: a half-updated server would otherwise leave an old page here for good.
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { const c = await caches.open(C), r = await fetch('./?v=' + V, { cache: 'reload' }); if (!r.ok || !(await r.clone().text()).includes('"' + V + '"')) throw Error('page and version differ'); await c.put('./', r); await c.addAll(FILES.slice(1).map(f => new Request(f, { cache: 'reload' }))); })()); });
// Tell open pages. Versions from before this don't answer, so they are opened again here.
const tell = c => new Promise(ok => { const m = new MessageChannel(), t = setTimeout(() => ok(c.navigate(c.url).catch(() => {})), 1500); m.port1.onmessage = () => { clearTimeout(t); ok(); }; c.postMessage({ v: V }, [m.port2]); });
self.addEventListener('activate', e => e.waitUntil((async () => { const k = (await caches.keys()).filter(x => x.startsWith('duo') && x != C && x != M), old = k.some(x => x.startsWith('duo-')); await Promise.all(k.map(x => caches.delete(x))); await clients.claim(); if (old) for (const c of await clients.matchAll({ type: 'window' })) tell(c); })()));
// The page asks for the music a few seconds after each start. Pieces that are already here are skipped, so a broken download just goes on next time.
let busy = null; const songs = async () => { const c = await caches.open(M); for (const s of SONGS) if (!await c.match(s)) try { await c.add(new Request(s, { cache: 'reload' })); } catch { return; } };
self.addEventListener('message', e => { if (e.data == 'music') e.waitUntil(busy = busy || songs().finally(() => busy = null)); });
self.addEventListener('fetch', e => { if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)).catch(() => e.request.mode == 'navigate' ? caches.match('./') : Response.error())); });
