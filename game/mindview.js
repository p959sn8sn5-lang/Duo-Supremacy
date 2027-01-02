// The rivals think in the background. A second copy of the rules runs in a worker, on its own processor core: it works out the next day ahead of time,
// and the page only takes over what changed. Nothing is decided differently: the same rules run, with the same dice (S.seed).
// The page's state is always the true one. It goes to the worker before every day; a day that was worked out before the player touched anything is thrown away.
// If anything goes wrong, or there is no worker, G.day() runs in the page as before. Add ?mind=off to the address to switch it off.
'use strict';
globalThis.MIND = (() => {
// ---------- what changed between two states ---------- both halves use this. A change of an object: { s: {k: new value}, d: [gone], m: {k: change inside}, o: [order of all keys] }. Of a list: the same, n: its new length, or { a: [whole list] }.
const tools = () => {
  const own = Object.prototype.hasOwnProperty, plain = x => x !== null && typeof x == 'object';
  const diff = (a, b) => { // a: as the other side has it. b: as it should be
    if (Array.isArray(b)) { const n = b.length, l = a.length; if (n != l && l && n && plain(b[0]) && plain(a[0]) && diff(a[0], b[0])) return { a: b }; let s, m, hit = 0; for (let i = 0; i < n; i++) { const x = a[i], y = b[i]; if (i < l && Object.is(x, y)) continue; if (i < l && plain(x) && plain(y) && Array.isArray(x) == Array.isArray(y)) { const q = diff(x, y); if (q) { (m ||= {})[i] = q; hit++; } } else { (s ||= {})[i] = y; hit++; } } return hit || n != l ? { ...(s && { s }), ...(m && { m }), n } : undefined; }
    let s, d, m; const kb = Object.keys(b), ka = Object.keys(a); for (const k of ka) if (!own.call(b, k)) (d ||= []).push(k);
    let i = 0, mixed = false; for (const k of kb) { if (!own.call(a, k)) { (s ||= {})[k] = b[k]; continue; } while (i < ka.length && !own.call(b, ka[i])) i++; if (ka[i++] !== k || s && late(s, a)) mixed = true; const x = a[k], y = b[k]; if (Object.is(x, y)) continue; if (plain(x) && plain(y) && Array.isArray(x) == Array.isArray(y)) { const q = diff(x, y); if (q) (m ||= {})[k] = q; } else (s ||= {})[k] = y; }
    return s || d || m || mixed ? { ...(s && { s }), ...(d && { d }), ...(m && { m }), ...(mixed && { o: kb }) } : undefined; };
  const late = (s, a) => { for (const k in s) if (!own.call(a, k)) return true; return false; }; // a new key in front of an old one: the order has to be sent
  const put = (a, c) => { if (c.a) { const was = new Map(); for (const x of a) if (plain(x) && x.id !== undefined) was.set(x.id, x); a.length = 0; for (const y of c.a) { const x = plain(y) && y.id !== undefined ? was.get(y.id) : 0; if (x && !Array.isArray(y)) { for (const k in x) delete x[k]; a.push(Object.assign(x, y)); was.delete(y.id); } else a.push(y); } return a; }
    if (c.n !== undefined && a.length > c.n) a.length = c.n; if (c.d) for (const k of c.d) delete a[k]; if (c.m) for (const k in c.m) put(a[k], c.m[k]); if (c.s) for (const k in c.s) a[k] = c.s[k]; if (c.n !== undefined) a.length = c.n; if (c.o) { const v = {}; for (const k of c.o) v[k] = a[k]; for (const k of c.o) delete a[k]; for (const k of c.o) a[k] = v[k]; } return a; };
  // A copy in which nothing is shared: two lists may hold the same thing in the worker, and a change meant for one must not reach the other.
  const solo = x => { if (!plain(x)) return x; if (Array.isArray(x)) { const o = new Array(x.length); for (let i = 0; i < x.length; i++) if (i in x) o[i] = solo(x[i]); return o; } const o = {}; for (const k in x) o[k] = solo(x[k]); return o; };
  // Kept with the campaign by screen files alone: wrecks on the map, chosen faces, reports from the front. No rule reads them, so a change there doesn't make the days worked out ahead wrong.
  const PAGE = ['mo', 'pf', 'wrep'];
  // A short number for the whole state, to see whether both sides have the same world. The time played (tp) and the clock of the last visit (cu.t) run on by themselves and don't count.
  const sum = S => { const o = { ...S }; for (const k of PAGE) delete o[k]; if ('tp' in o) o.tp = 0; if (o.cu && 't' in o.cu) o.cu = { ...o.cu, t: 0 }; const j = JSON.stringify(o); let a = 5381, b = 52711; for (let i = 0; i < j.length; i++) { const c = j.charCodeAt(i); a = Math.imul(a, 33) ^ c; b = Math.imul(b, 31) + c | 0; } return j.length + '.' + a + '.' + b; };
  return { diff, put, solo, sum };
};
// Things the rules keep outside the save and that both halves must have alike: how rich each region can get (ages of old), and the special units of a power that rose later.
const both = () => { let sent = '', n0 = -1; const rich = () => MAP.R.map(r => [r.ind, r.mp, r.oil]), count = () => Object.keys(TYPES).length + Object.keys(SHIPS).length, kit = id => /^[a-z]+_\d\d$/.test(id) && (globalThis.KIT || 0).make;
  return { rich, lay: l => { if (l) MAP.R.forEach((r, i) => { [r.ind, r.mp, r.oil] = l[i]; }); sent = JSON.stringify(rich()); },
    land: () => { const l = rich(), t = JSON.stringify(l); if (t == sent) return undefined; sent = t; return l; },
    units: () => { const n = count(); if (n == n0) return undefined; n0 = n; return [...Object.keys(TYPES), ...Object.keys(SHIPS)].filter(kit); },
    know: l => { if (l && l.some(id => !TYPES[id] && !SHIPS[id])) KIT.ready(); if (l) for (const id of l) if (!TYPES[id] && !SHIPS[id]) SPECIAL.of(id.split('_')[0].toUpperCase()); } }; };
// ---------- the worker ----------
const mind = (io, tools, both) => { const T = tools(), W = globalThis, B = both(); let sid = 0, ev = [], feats = null; const box = {};
  W.localStorage = { getItem: k => k in box ? box[k] : null, setItem: (k, v) => { box[k] = String(v); if (k == 'duo-feats') { feats = String(v); ev.push(['feats', feats]); } }, removeItem: k => { delete box[k]; } };
  const copy = x => { try { return structuredClone(x); } catch { return JSON.parse(JSON.stringify(x)); } };
  // What the rules tell the screens is written down and told again in the page. Files of rules that listen too (the history book, the war book, the line-up) already did so here.
  const hooks = () => { for (const h of ['onNews', 'onBattle', 'onStrike', 'onSmall', 'onOver', 'onSea', 'onFeat', 'onNote', 'onChallenge']) { const f = h == 'onSea' ? G[h] : 0; G[h] = (...a) => { if (f) f(...a); if (h == 'onNews' && G.kn && G.kn.hear) G.kn.hear(...a); ev.push([h, copy(a)]); }; } const d0 = G.declare; G.declare = (a, b, ...z) => { const was = G.S && G.atWar(a, b), r = d0(a, b, ...z); if (!was && G.atWar(a, b)) ev.push(['onWar', [a, b]]); return r; }; };
  // Days ahead: while the page still plays the last one, the next ones are worked out already, each from the one before. So a heavy day (the first of a month) is ready in time.
  let run = { id: 0, left: 0 }, due = false; const later = io.later || (f => setTimeout(f)), done = () => G.S.q.length > 0 || !!G.S.over;
  const one = (from, touch) => { const base = T.sum(from); ev = []; G.day(); io.post({ t: 'day', id: run.id, base, touch, c: T.diff(from, G.S), ev, land: B.land(), units: B.units(), end: done() }); };
  const next = () => { if (due || run.left < 1 || done()) return; due = true; later(() => { due = false; if (run.left < 1 || done()) return; run.left--; const id = run.id; try { one(T.solo(G.S), 0); } catch (e) { return io.post({ t: 'bad', id, e: String(e && e.stack || e).slice(0, 600) }); } next(); }); };
  io.on = d => { try {
    if (d.t == 'boot') { const bad = []; for (const [i, s] of d.src.entries()) try { (0, eval)(s); } catch (e) { bad.push(i); } if (!W.G || !G.day || !G.load) throw Error('no rules'); if (G.hb) G.hb.earn = () => { ev.push(['earn', []]); return []; }; /* achievements are judged in the page: screens add their own */ hooks(); return io.post({ t: 'ready', bad, keys: Object.keys(G).length }); }
    if (d.t == 'more') { if (d.id == run.id) { run.left++; next(); } return; } if (d.t != 'day') return;
    run = { id: d.id, left: 0 }; if (d.feats !== undefined && d.feats !== feats) { feats = box['duo-feats'] = d.feats; if (G.hb && G.hb.again) G.hb.again(); } const seen = d.S; let touch = 0;
    // Another campaign, or days worked out ahead that no longer fit: read the page's world in anew, as when a campaign opens.
    if (d.sid != sid || G.S.day != seen.day) { sid = d.sid; G.load(T.solo(seen)); for (const f of G.drops || []) f(0); B.lay(d.land); } else { const S = G.S; if ('tp' in seen) S.tp = seen.tp; else delete S.tp; const c = T.diff(S, seen); if (c) { touch = 1; T.put(S, T.solo(c)); if (T.diff(S, seen)) { G.load(T.solo(seen)); B.lay(d.land); } else for (const f of G.drops || []) f(0); } }
    one(seen, touch); run.left = d.ahead || 0; next();
  } catch (e) { io.post({ t: 'bad', id: d.id, e: String(e && e.stack || e).slice(0, 600) }); } };
};
if (!globalThis.document) return { tools, mind, both };

// ---------- the page ----------
const T = tools(), B = both(), pc = () => document.documentElement.classList.contains('pc'); let late = false, slow = 0, io = null, ok = false, /* late: a phone gets the worker only once the days take long, a PC from the start */ dead = false, sid = 0, S0 = null, id = 0, chain = null, got = [], was = '', wasMade = '', t0 = 0; const st = { days: 0, own: 0, lost: 0, ms: 0, loads: 0 };
// Things the rules keep outside the save (names, maps of an age, moved capitals, new unit types): when one of these changes, the page reads the game in anew, as it does when a campaign opens.
const tx = x => { const t = x ? JSON.stringify(x) : ''; return t == '{}' || t == '[]' ? '' : t; }, outside = s => [s.ag, s.sea, tx(s.cast && { ...s.cast, up: 0 }), tx(s.rg && s.rg.cap), tx(s.cn), tx(s.hi && s.hi.alt && s.hi.alt.nm), G.dz && s.dz && s.dz.v !== undefined ? G.dz.period() : ''].join('|'), made = s => [Object.values((s.dz || {}).n || {}).map(l => l.map(r => r.at ? '' : r.i).join()).join(';').replace(/^[;,]+$/, ''), tx(s.dz && s.dz.o).length].join('|'); // made: unit types that somebody designed
// Reads the game in anew without telling the map to draw itself again, unless the land itself is another one.
const reread = s => { const land = () => MAP.R.map(r => r.id + r.d.length).join(), a = land(), l = G.onMap; G.onMap = []; try { G.load(s); } finally { G.onMap = l; } if (land() != a) for (const f of l || []) f(); };
const stop = why => { dead = true; ok = false; chain = null; got = []; if (io) { try { io.terminate(); } catch {} io = null; } if (why) console.warn('The rivals think in the page again: ' + why); };
// How many days ahead: three on a PC, two on a phone. A day only counts if the page's world is, to the letter, the one it was worked out from: any order, answer or change in between throws the days ahead away.
const ask = () => { if (!ok || chain || !G.S || G.S.over || G.S.q.length) return; const s = G.S; if (s != S0) { S0 = s; sid++; was = outside(s); wasMade = made(s); } let feats; try { feats = localStorage.getItem('duo-feats') || '{}'; } catch {} got = []; chain = { id: ++id, t: performance.now() }; try { io.postMessage({ t: 'day', id, sid, S: s, feats, land: B.rich(), ahead: pc() ? 3 : 2 }); } catch (e) { stop(String(e)); } };
const take = r => { const s = G.S; if (r.c) T.put(s, T.solo(r.c)); B.know(r.units); B.lay(r.land); for (const f of G.drops || []) f(1); const now = outside(s); if (now != was) { reread(s); B.lay(r.land); was = outside(s); S0 = G.S; st.loads++; wasMade = made(s); } const m = made(s); if (m != wasMade) { wasMade = m; G.dz.again(); }
  G.replay = 1; try { for (const [h, a] of r.ev) { if (h == 'feats') { try { const n = JSON.parse(a), o = JSON.parse(localStorage.getItem('duo-feats') || '{}'), w = { ...n._w, ...o._w }; localStorage.setItem('duo-feats', JSON.stringify({ ...n, ...o, ...(Object.keys(w).length && { _w: w }) })); } catch {} /* what the page earned meanwhile stays */ if (G.hb && G.hb.again) G.hb.again(); } else if (h == 'earn') { if (G.hb && G.hb.earn) G.hb.earn(); } else if (G[h]) try { G[h](...a); } catch (e) { console.error(e); } } } finally { G.replay = 0; } };
// One day. True: it has passed. False: it is still being worked out, ask again in the next picture.
const day = () => { if (!ok || G.S.wt) { st.own++; const t = performance.now(); G.day(); if (!late && performance.now() - t > 60 && ++slow > 2) { late = true; start(); } return true; } if (G.S != S0) { chain = null; got = []; }
  if (got.length) { const r = got.shift(), t = performance.now(); if (T.sum(G.S) == r.base) { take(r); st.days++; st.ms += performance.now() - t; if (G.S != S0 || r.end) { chain = null; got = []; } else if (chain) { chain.t = performance.now(); try { io.postMessage({ t: 'more', id: chain.id }); } catch (e) { stop(String(e)); } } return true; } st.lost++; chain = null; got = []; }
  if (chain) { if (performance.now() - chain.t > 8000) { stop('no answer'); G.day(); return true; } return false; } ask(); return !chain ? (G.day(), true) : false; };
// Files that build the screen stay out of the worker.
const SCREEN = /\bdocument\.(getElementById|createElement|addEventListener|documentElement|body|head|querySelector)/;
const text = async () => { const l = [...document.scripts].filter(s => !s.type || /javascript/.test(s.type)), out = []; for (const s of l) { let t = s.src ? /\/(art|music)\//.test(s.src) ? '' : await fetch(s.src).then(r => { if (!r.ok) throw Error(s.src); return r.text(); }) : s.textContent; if (SCREEN.test(t) || /data:(image|audio)/.test(t.slice(0, 3000))) t = ''; out.push(t); } return out; };
const start = async () => { if (dead || io || !globalThis.Worker || /[?&]mind=off/.test(location.search) || (navigator.hardwareConcurrency || 1) < 3 || !pc() && !late) return; try { const src = await text(), code = `const io={post:m=>postMessage(m),on:0};(${mind})(io,${tools},${both});onmessage=e=>io.on(e.data);`, u = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); io = new Worker(u); t0 = performance.now();
    io.onerror = e => stop(e.message || 'no worker'); io.onmessage = e => { const d = e.data; if (d.t == 'ready') { ok = true; st.boot = Math.round(performance.now() - t0); st.bad = d.bad; return; } if (d.t == 'bad') return stop(d.e); if (d.t == 'day' && chain && d.id == chain.id) { st.wait = performance.now() - chain.t; chain.t = performance.now(); got.push(d); } }; io.postMessage({ t: 'boot', src }); } catch (e) { stop(String(e)); } };
addEventListener('load', () => setTimeout(start, 2500));
document.addEventListener('visibilitychange', () => { if (chain) chain.t = performance.now(); }); // time asleep is not time without an answer
return { day, st, start, stop, get on() { return ok; }, get io() { return io; }, get idle() { return !chain || got.length > 0; }, get ready() { return got.length; }, tools, mind, both, take, outside };
})();
