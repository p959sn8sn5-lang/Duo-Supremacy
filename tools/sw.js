// Keeps the whole game on the phone. pack.js fills in both versions; each changes only when its files do.
const C = 'duo-VERSION', M = 'duomusic', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const SONGS = [];
const V = C.slice(4);
// The page has to be the one that belongs to this version: a half-updated server would otherwise leave an old page here for good.
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { const c = await caches.open(C), r = await fetch('./?v=' + V, { cache: 'reload' }); if (!r.ok || !(await r.clone().text()).includes('"' + V + '"')) throw Error('page and version differ'); await c.put('./', r); await c.addAll(FILES.slice(1).map(f => new Request(f, { cache: 'reload' })));
  // An update brings the newer form of art that is already here along before it takes over, so the game is whole even if the internet is gone a moment later. Art that is all new follows in the background, and a first visit waits for nothing.
  if ((await caches.keys()).some(x => x.startsWith('duo-') && x != C)) { const m = await caches.open(M); for (const s of SONGS) if (s.startsWith('art/') && !await m.match(s) && await m.match(s, { ignoreSearch: true })) await m.add(new Request(s, { cache: 'reload' })); } })()); });
// Tell open pages. Versions from before this don't answer, so they are opened again here.
const tell = c => new Promise(ok => { const m = new MessageChannel(), t = setTimeout(() => ok(c.navigate(c.url).catch(() => {})), 1500); m.port1.onmessage = () => { clearTimeout(t); ok(); }; c.postMessage({ v: V }, [m.port2]); });
self.addEventListener('activate', e => e.waitUntil((async () => { const k = (await caches.keys()).filter(x => x.startsWith('duo-') && x != C), old = k.length > 0; await Promise.all(k.map(x => caches.delete(x))); await clients.claim(); if (old) for (const c of await clients.matchAll({ type: 'window' })) tell(c); })()));
// The page asks for the art and music a few seconds after each start. Each file carries its own fingerprint (?v=), so only new or changed pieces are downloaded. A broken download just goes on next time.
// Before January 2027 the music sat in one cache per version (duomusic-...), without fingerprints. Pieces there that are still the same are moved over.
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
let busy = null; const songs = async () => { const c = await caches.open(M), before = (await caches.keys()).filter(x => x.startsWith('duomusic-'));
  for (const s of SONGS) if (!await c.match(s)) try { let r; for (const b of before) { const x = await (await caches.open(b)).match(s.split('?')[0]); if (x && await print(x.clone()) == s.split('=')[1]) r = x; } if (r) await c.put(s, r); else await c.add(new Request(s, { cache: 'reload' })); } catch { return; }
  const keep = new Set(SONGS.map(s => new URL(s, location).href)); for (const q of await c.keys()) if (!keep.has(q.url)) await c.delete(q); for (const b of before) await caches.delete(b); };
self.addEventListener('message', e => { if (e.data == 'music') e.waitUntil(busy = busy || songs().finally(() => busy = null)); });
self.addEventListener('fetch', e => { if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  // Art and music: this version's copy, then the internet, then an older copy. What was fetched early is kept, so it isn't downloaded twice.
  const f = new URL(e.request.url).pathname.slice(new URL('./', location).pathname.length), s = SONGS.find(s => s.split('?')[0] == f);
  if (s) return e.respondWith((async () => { const c = await caches.open(M), r = await c.match(s); if (r) return r; try { const n = await fetch(s, { cache: 'no-cache' }); if (!n.ok) throw 0; e.waitUntil(c.put(s, n.clone())); return n; } catch { return await caches.match(f, { ignoreSearch: true }) || Response.error(); } })());
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)).catch(() => e.request.mode == 'navigate' ? caches.match('./') : Response.error())); });
