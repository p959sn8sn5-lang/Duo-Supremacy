// Keeps the whole game on the phone. pack.js fills in both versions; each changes only when its files do.
const C = 'duo-VERSION', M = 'duomusic', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
const SONGS = [];
const AGES = {};
// ---------- less room ----------
// Art, music and voices are text that holds pictures and sound, so they shrink by a quarter when packed (gzip), and nothing is lost. A piece is only kept packed if unpacking gives back every byte; otherwise it stays as it came.
const PK = 'x-packed', day = () => Math.floor(Date.now() / 864e5), pass = (b, T) => new Response(new Blob([b]).stream().pipeThrough(new T('gzip'))).arrayBuffer();
const shrink = async r => { const b = await r.arrayBuffer(), h = { 'content-type': r.headers.get('content-type') || 'text/javascript' }; try { const z = await pass(b, CompressionStream), x = new Uint8Array(await pass(z, DecompressionStream)), y = new Uint8Array(b); if (z.byteLength < y.length && x.length == y.length && x.every((v, i) => v == y[i])) return new Response(z, { headers: { ...h, [PK]: '1' } }); } catch {} return new Response(b, { headers: h }); };
const plain = async r => r && r.headers.get(PK) ? new Response(await pass(await r.arrayBuffer(), DecompressionStream), { headers: { 'content-type': r.headers.get('content-type') } }) : r;
const bring = async (c, s) => { const r = await fetch(new Request(s, { cache: 'reload' })); if (!r.ok) throw Error(s); await c.put(s, await shrink(r)); };
// Pieces of ages that were played and then left alone for two weeks go, and come back with the next game of that age. AGES (from pack.js) says which years a piece is for: [from, to, starts in between]. Anything not listed stays.
// What is known, in the cache 'duoage': at { decade: last day played }, hold: years of the open game and of every saved campaign, use { piece: last day it was shown }. An age that was never played stays, so it can start without internet. Saves are not in here and are never touched.
// The fine coasts are only shown on a computer (fineview.js). A phone doesn't fetch them ahead; if it ever asks for one, it gets it.
const PC = /^art\/(finemap|hill\d+)\.js/;
const REST = 14, memo = async () => { try { return await (await (await caches.open('duoage')).match('ages')).json(); } catch { return { at: {}, hold: [], use: {} }; } }; let turn = Promise.resolve();
const note = f => turn = turn.then(async () => { const m = await memo(); if (f(m) !== false) await (await caches.open('duoage')).put('ages', new Response(JSON.stringify(m))); }).catch(() => {});
const rests = (s, m) => { const a = AGES[s.split('?')[0]]; if (!a) return false; const [from, to, starts] = a, now = day(), near = y => y >= from - 100 && y < to, l = Object.entries(m.at).map(([d, t]) => [+d, t]), old = t => now - t > REST; return l.some(([d]) => d + 9 >= from && d + 9 < to) && starts.every(y => Math.floor(y / 10) * 10 in m.at) && l.every(([d, t]) => !near(d) && !near(d + 9) || old(t)) && !m.hold.some(near) && old(m.use[s.split('?')[0]] || 0); };
const V = C.slice(4);
// The page has to be the one that belongs to this version: a half-updated server would otherwise leave an old page here for good.
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { const c = await caches.open(C), r = await fetch('./?v=' + V, { cache: 'reload' }); if (!r.ok || !(await r.clone().text()).includes('"' + V + '"')) throw Error('page and version differ'); await c.put('./', r); await c.addAll(FILES.slice(1).map(f => new Request(f, { cache: 'reload' })));
  // An update brings the newer form of art that is already here along before it takes over, so the game is whole even if the internet is gone a moment later. Art that is all new follows in the background, and a first visit waits for nothing.
  if ((await caches.keys()).some(x => x.startsWith('duo-') && x != C)) { const m = await caches.open(M); for (const s of SONGS) if (s.startsWith('art/') && !await m.match(s) && await m.match(s, { ignoreSearch: true })) await bring(m, s); } })()); });
// Tell open pages. Versions from before this don't answer, so they are opened again here.
const tell = c => new Promise(ok => { const m = new MessageChannel(), t = setTimeout(() => ok(c.navigate(c.url).catch(() => {})), 1500); m.port1.onmessage = () => { clearTimeout(t); ok(); }; c.postMessage({ v: V }, [m.port2]); });
self.addEventListener('activate', e => e.waitUntil((async () => { const k = (await caches.keys()).filter(x => x.startsWith('duo-') && x != C), old = k.length > 0; await Promise.all(k.map(x => caches.delete(x))); await clients.claim(); if (old) for (const c of await clients.matchAll({ type: 'window' })) tell(c); })()));
// The page asks for the art and music a few seconds after each start. Each file carries its own fingerprint (?v=), so only new or changed pieces are downloaded. A broken download just goes on next time.
// Before January 2027 the music sat in one cache per version (duomusic-...), without fingerprints. Pieces there that are still the same are moved over.
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
let busy = null; const songs = async () => { const c = await caches.open(M), before = (await caches.keys()).filter(x => x.startsWith('duomusic-'));
  await turn; const m = await memo(), away = self.navigator.onLine === false ? [] : SONGS.filter(s => rests(s, m)); for (const s of away) await c.delete(s);
  for (const s of SONGS) if (!away.includes(s) && (m.pc || !PC.test(s)) && !await c.match(s)) try { let r; for (const b of before) { const x = await (await caches.open(b)).match(s.split('?')[0]); if (x && await print(x.clone()) == s.split('=')[1]) r = x; } if (r) await c.put(s, await shrink(r)); else await bring(c, s); } catch { return; }
  const keep = new Set(SONGS.map(s => new URL(s, location).href)); for (const q of await c.keys()) if (!keep.has(q.url)) await c.delete(q); for (const b of before) await caches.delete(b);
  // What came before packing existed is packed here, one piece at a time. No download.
  for (const s of SONGS) { const r = await c.match(s); if (r && !r.headers.get(PK)) { const n = await shrink(r); if (!n.headers.get(PK)) break; await c.put(s, n); } } };
self.addEventListener('message', e => { const y = e.data && e.data.ages; if (Array.isArray(y) && y.length && y.every(Number.isFinite)) e.waitUntil(note(m => { m.at[Math.floor(y[0] / 10) * 10] = day(); m.hold = y; }).then(() => busy = busy || songs().finally(() => busy = null))); if (e.data == 'music' || e.data && e.data.music) e.waitUntil(note(m => { const p = e.data.pc ? 1 : 0; if ((m.pc || 0) == p) return false; m.pc = p; }).then(() => busy = busy || songs().finally(() => busy = null))); });
self.addEventListener('fetch', e => { if (e.request.method != 'GET' || new URL(e.request.url).origin != location.origin) return;
  // Art and music: this version's copy, then the internet, then an older copy. What was fetched early is kept, so it isn't downloaded twice.
  const f = new URL(e.request.url).pathname.slice(new URL('./', location).pathname.length), s = SONGS.find(s => s.split('?')[0] == f);
  if (s) return e.respondWith((async () => { const c = await caches.open(M); if (AGES[f]) e.waitUntil(note(m => { if (m.use[f] == day()) return false; m.use[f] = day(); })); const r = await c.match(s); if (r) try { return await plain(r); } catch {} try { const n = await fetch(s, { cache: 'no-cache' }); if (!n.ok) throw 0; const k = n.clone(); e.waitUntil(shrink(k).then(x => c.put(s, x))); return n; } catch { return await plain(await caches.match(f, { ignoreSearch: true })).catch(() => 0) || Response.error(); } })());
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)).catch(() => e.request.mode == 'navigate' ? caches.match('./') : Response.error())); });
