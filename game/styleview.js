// The looks of the map: four styles (command map, parchment, war room table, satellite) and three ways to colour countries (friendship, wealth, age).
// mapview.js asks MS for every colour of the land picture, so a style costs nothing while the map moves. Kept on the device under duo-style.
'use strict';
globalThis.MS = (() => {
const S = () => G.S, me = () => G.S.me, mix = (a, b, t) => MV.mix(a, b, t);
const STYLES = {
  cmd: { t: 'Command map', sea: '#0b1a21' },
  sat: { t: 'Satellite', sea: '#06142a', line: '#0006', border: [['#02060acc', 4.4], ['#fff3c9', 1.6]], own: '#ffffffb0', ink: ['#ffffff', '#05090d'] },
  hol: { t: 'Situation room', mt: 'hol', sea: '#03121c' },
  grd: { t: 'Staff map', mt: 'grd', sea: '#a9bcc0' },
  atl: { t: 'School atlas', mt: 'atl', sea: '#c9dbdc' },
  old: { t: 'Old parchment', sea: '#d8c59a', land: '#e6d6ae', line: '#5b3f2380', border: [['#e9dbb6', 4.6], ['#5a2f18', 1.9]], own: '#3a1d0c', ink: ['#3a2413', '#eadcb8'], relief: .55 },
  war: { t: 'War room table', sea: '#4a2f1d', land: '#d9ccb0', line: '#1f140c99', border: [['#1a0f07', 4.4], ['#f6ead0', 1.5]], own: '#fff6dfb0', ink: ['#2a1a0e', '#efe3c8'], relief: .5 },
  time: { t: 'As your age drew it', sea: '#d8c59a' },
  // the satellite style stands above, after the command map
};
let style = 'cmd', pic = null, ver = 0; try { const k = localStorage.getItem('duo-style'); if (STYLES[k]) style = k; } catch {}
const cur = () => globalThis.MT && style == 'time' ? MT.of() : STYLES[style].mt || style, drawn = () => globalThis.MT && MT.own(cur()), X = () => drawn() ? MT.by[cur()] : STYLES[cur()], plain = () => style == 'cmd';
// ---------- the satellite picture, fetched when it is first needed ----------
const sat = () => { if (pic) return pic.ok; pic = {}; const use = d => { if (!d) return; const i = new Image(); i.onload = () => { pic.i = i; if (matchMedia('(hover:hover) and (pointer:fine)').matches) { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); pic.i = c; } pic.ok = 1; ver++; MV.dirty = true; }; i.src = d; i.decode && i.decode().catch(() => {}); }; if (globalThis.SAT_ART) use(SAT_ART); else ART.get('satart').then(use); return false; };
// ---------- paper and wood, drawn once ----------
const TEX = {}; const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77);
const tile = (c, k) => TEX[k] ||= (() => { const n = 512, s = document.createElement('canvas'); s.width = s.height = n; const q = s.getContext('2d'), wrap = (x, y, r, f) => { for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (x + a > -r && x + a < n + r && y + b > -r && y + b < n + r) { q.save(); q.translate(x + a, y + b); f(); q.restore(); } };
  if (k == 'paper') { q.fillStyle = '#d8c59a'; q.fillRect(0, 0, n, n); for (let i = 0; i < 60; i++) { const r = 30 + rnd() * 90, x = rnd() * n, y = rnd() * n, dark = rnd() < .5; wrap(x, y, r, () => { const g = q.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, dark ? '#9a7a4420' : '#fff3cf24'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect(-r, -r, r * 2, r * 2); }); }
    q.lineCap = 'round'; for (let i = 0; i < 900; i++) { const x = rnd() * n, y = rnd() * n, a = rnd() * 3.2, l = 3 + rnd() * 9; wrap(x, y, 12, () => { q.strokeStyle = rnd() < .6 ? '#7d5c2e22' : '#fff6d833'; q.lineWidth = .8; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * l, Math.sin(a) * l); q.stroke(); }); } }
  else { const P = 4, h = n / P; for (let p = 0; p < P; p++) { const l = 21 + rnd() * 7; q.fillStyle = `hsl(${20 + rnd() * 6},46%,${l}%)`; q.fillRect(0, p * h, n, h); q.save(); q.beginPath(); q.rect(0, p * h, n, h); q.clip(); for (let i = 0; i < 46; i++) { const y = p * h + rnd() * h, a = 1 + rnd() * 5, f = rnd() * 6.3; q.strokeStyle = rnd() < .6 ? '#1a0c0530' : '#a06a3a26'; q.lineWidth = .7 + rnd() * 2; q.beginPath(); for (let x = -8; x <= n + 8; x += 16) { const t = x / n * Math.PI * 2; q.lineTo(x, y + Math.sin(t + f) * a + Math.sin(t * 2 + f) * a * .5); } q.stroke(); } q.restore(); q.fillStyle = '#120804aa'; q.fillRect(0, p * h, n, 1.6); q.fillStyle = '#c08a5222'; q.fillRect(0, p * h + 1.6, n, 1.2); } }
  return c.createPattern(s, 'repeat'); })();
const flood = (c, k, s) => { const p = tile(c, k); p.setTransform(new DOMMatrix().scale(s)); c.fillStyle = p; c.fillRect(0, 0, MAP.W * 10, MAP.H * 10); };
// ---------- what mapview.js asks ----------
// Below the land. ids: the regions in view. True when the sea is done.
const under = (c, PATH, px, seen) => { if (plain()) return false; const ids = MAP.R.filter(r => seen(r.id)).map(r => PATH[r.id]), style = cur(); if (drawn()) return MT.under(c, ids, px);
  if (style == 'sat') { if (sat()) { c.imageSmoothingQuality = 'high'; c.drawImage(pic.i, 0, 0, MAP.W * 10 + 12, MAP.H * 10); return true; } return false; }
  if (style == 'old') { flood(c, 'paper', 4.2); const s = Math.max(6, px); for (const [w, a] of [[17, '#8a673520'], [10.5, '#8a673530'], [4.6, '#7a552a66']]) { c.strokeStyle = a; c.lineWidth = w * s * .8; for (const p of ids) c.stroke(p); } return true; }
  flood(c, 'wood', 6.4); const d = Math.min(46, px * 3.4); c.save(); for (const [k, a] of [[1.5, '#00000038'], [.9, '#0000005c']]) { c.setTransform(c.getTransform().translate(k == 1.5 ? d * 1.5 : -d * .6, k == 1.5 ? d * 1.8 : -d * .8)); c.fillStyle = a; for (const p of ids) c.fill(p); } c.restore(); return true; };
// The colour of a region, f: what the filter says. The satellite photo shines through.
const tint = f => { if (drawn()) return MT.tint(f); switch (cur()) { case 'old': return mix(f, '#ead9ae', .5); case 'war': return mix(f, '#e2d5b8', .42); case 'sat': return mix(f, f, 0).replace('rgb', 'rgba').replace(')', MV.mode == 'own' ? ',.24)' : ',.6)'); } return f; };
const over = (c, PATH, px, seen) => { const style = cur(); if (drawn()) return MT.over(c, PATH, px, seen); if (style == 'sat') { LK.over(c, PATH, px, MV.cam.k, seen, 0); return; } LK.over(c, PATH, px, MV.cam.k, seen, X().relief);
  if (style == 'old') { const p = tile(c, 'paper'); p.setTransform(new DOMMatrix().scale(4.2)); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .5; c.fillStyle = p; for (const r of MAP.R) if (seen(r.id)) c.fill(PATH[r.id]); c.restore(); }
  if (style == 'war') { c.save(); c.strokeStyle = '#fff4d655'; c.lineWidth = 2.2 * px; c.translate(px * .9, px * .9); for (const r of MAP.R) if (seen(r.id)) c.stroke(PATH[r.id]); c.restore(); } };
// ---------- countries by friendship, wealth and age ----------
const LOVE = ['#a8322a', '#b8693a', '#6d7478', '#5d93ad', '#2f7fb8'], BEST = '#d9a441', RICH = ['#3a2f45', '#6a4a6b', '#a8655f', '#dd9a4e', '#ffe08a'], AGES = ['#b07a45', '#a8863a', '#a68a34', '#6f8a3c', '#3f8a6a', '#3a86a8', '#5a78c8', '#8a68c8', '#c868b0'], scale = (L, t) => { t = Math.max(0, Math.min(.9999, t)) * (L.length - 1); return mix(L[t | 0], L[(t | 0) + 1], t % 1); };
const love = c => c == 'XEN' ? -100 : G.atWar(me(), c) ? -100 : G.isP(c) ? G.op(c, me()) : G.mn ? G.mn.feel(c, me()) : 0;
let memo = { d: -1 }; const M = () => memo.d == S().day && memo.S == S() ? memo : memo = { d: S().day, S: S(), age: {}, rich: null };
// Wealth: money made per person when the economy is in the game, otherwise industry for each region.
const rich = () => { const m = M(); if (m.rich) return m.rich; const o = {}, n = {}; for (const r of MAP.R) { const R = S().r[r.id]; o[R.c] = (o[R.c] || 0) + R.ind; n[R.c] = (n[R.c] || 0) + 1; } const ec = G.ec && G.ec.head; for (const c in o) { let v = o[c] / n[c]; if (ec && c != 'XEN') try { v = G.ec.head(c) || 0; } catch {} o[c] = v; } const l = Object.values(o).sort((a, b) => a - b); for (const c in o) o[c] = l.length < 2 ? .5 : (l.indexOf(o[c]) + l.lastIndexOf(o[c])) / 2 / (l.length - 1); return m.rich = o; };
// The age a power lives in is the newest one it knows at least three inventions of. Small countries are not followed by the game: they live in the age of most powers, or up to one behind when they are poor.
const AN = () => OLDAGES.slice(1, 5).map(a => a.name).concat(G.te.ERAS), one = t => t.old ? G.old.ageAt(t.y) - 1 : 4 + G.te.era(t.y), low = () => G.off ? 0 : 4;
const power = n => { const k = G.te.k(n), c = []; if (!k) return low(); for (const id in k.done) { const t = G.te.T[id]; if (t && t.y) { const a = one(t); c[a] = (c[a] || 0) + 1; } } for (let a = 8; a >= low(); a--) { let s = 0; for (let i = a; i < 9; i++) s += c[i] || 0; if (s >= 3 || a == low()) return a + Math.min(.98, (c[a] || 0) / Object.values(G.te.T).filter(t => t.y && one(t) == a).length); } return low(); };
const old = n => { const m = M().age; if (n in m) return m[n]; if (G.isP(n)) return m[n] = power(n) + .002; const l = G.powers().map(p => old(p)).sort((a, b) => a - b), t = l.length ? l[l.length >> 1] : low(); const r = rich()[n] ?? 1; return m[n] = Math.max(low(), t - (1 - r) * .9) + r * .001; };
// Within an age, countries further behind are darker.
const age = n => old(n) | 0, shade = n => { const m = M(); m.ord ||= [...new Set(MAP.R.map(r => S().r[r.id].c))].map(old).sort((a, b) => a - b); const l = m.ord, v = old(n); return mix(AGES[v | 0], '#0e1a22', l.length < 2 ? 0 : .5 * (1 - l.indexOf(v) / (l.length - 1))); };
const fill = (id, mode) => { const c = S().r[id].c; if (mode == 'rel') return c == me() ? BEST : scale(LOVE, (love(c) + 100) / 200); if (mode == 'rich') return scale(RICH, rich()[c] ?? 0); if (mode == 'age') return shade(c); return mode == 'own' && !plain() ? globalThis.NL ? NL.shade(c) : MV.colOf(c) : ''; };
// How the clear nation lines of linesview.js look on each style: the edge of a country brighter (lit) or stronger (deep), and the line between.
const EDGE = { sat: ['lit', '#05080a'], hol: ['lit', '#020a10'], grd: ['deep', '#1b2320'], atl: ['deep', '#3b2a30'], war: ['deep', '#1a0f07'], old: ['deep', '#3a1d0c'], sail: ['deep', '#3a1d0c'], ill: ['deep', '#3a140e'], pap: ['deep', '#4a1c10'] };
const legend = m => m == 'rel' ? [[BEST, 'You'], [LOVE[0], 'Hates you, or at war'], [LOVE[1], 'Dislikes you'], [LOVE[2], 'Neutral'], [LOVE[3], 'Likes you'], [LOVE[4], 'Close friend']] : m == 'rich' ? [[RICH[0], 'Poorest'], [RICH[1], 'Poor'], [RICH[2], 'In the middle'], [RICH[3], 'Rich'], [RICH[4], 'Richest']] : m == 'age' ? [...new Set(MAP.R.map(r => age(S().r[r.id].c)))].sort((a, b) => a - b).map(a => [AGES[a], AN()[a]]) : null;
Object.assign(MV.MODES, { rel: 'Friendship', rich: 'Wealth', age: 'Ages' });
const NOTE = { rel: 'How each country feels about you.', rich: 'The richest countries shine brightest.', age: 'The newest age each country has reached with its inventions. Darker countries are further behind.' };
// ---------- the choice of style, in the map filters ----------
const row = btn => `<h3 style="margin-top:10px">Map style</h3><div class="chips">${Object.entries(STYLES).map(([k, x]) => btn(x.t, 'mstyle:' + k, style == k ? 'on' : '')).join('')}</div>`;
const set = k => { if (!STYLES[k]) return; style = k; try { localStorage.setItem('duo-style', k); } catch {} MV.fresh(); };
(globalThis.SETS ||= []).push({ g: 'Video', t: 'Map style', d: 'How the map is painted.', o: Object.keys(STYLES).map(k => [k, STYLES[k].t || STYLES[k][0]]), get: () => style, put: set, std: 'cmd', on: () => true });
return { get edge() { return plain() ? null : EDGE[cur()] || null; }, get cur() { return cur(); }, STYLES, NOTE, under, over, tint, fill, legend, row, set, key: () => style + cur() + ver, get plain() { return plain(); }, get style() { return style; }, get sea() { return X().sea; }, get line() { return X().line; }, get border() { return X().border; }, get own() { return X().own; }, get ink() { return X().ink; } };
})();
