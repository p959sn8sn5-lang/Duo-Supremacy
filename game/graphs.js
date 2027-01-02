// The numbers behind the charts: every nation's army, industry, influence and so on, from the first month to the last. No drawing in here.
// Saved inside the history book (S.hb.g), so a finished campaign keeps its charts on the shelf. Screens are in graphview.js.
'use strict';
G.gr = (() => {
const S = () => G.S, { N, isP } = G, MAX = 160, FIRST = 3; // at most MAX points in time. When full, every second one goes and the step doubles, so a save never grows past a fixed size
const free = n => isP(n) && !G.boss(n);
/* One line per kind of chart. f: the number for a nation today. all: lesser nations too. sum: can be shown as a share of the world. tol: a smaller change than this is not written down.
   on: leave the chart out when false. fog: what spies should have to find out. New kinds may be added from any file: G.gr.KINDS.myname = {...}. */
const KINDS = {
  gdp: { t: 'GDP', d: 'Everything the country earns in a year, in the money of that day.', f: n => G.ec.gdp(n) * (G.ec.unit ? G.ec.unit() : 1), all: 1, sum: 1, on: () => !!(G.ec && G.ec.gdp), say: (v, y) => { const t = G.ec && G.ec.coin ? G.ec.coin(v) : String(Math.round(v)); return y < 1800 && t[0] == '$' ? t.slice(1) + ' silver' : y >= 1800 && / silver$/.test(t) ? '$' + t.slice(0, -7) : t; } },
  ind: { t: 'Industry', d: 'What the factories make in a month.', f: n => isP(n) ? G.output(n) : G.indOf(n) * .3, all: 1, sum: 1, dec: 1 },
  army: { t: 'Army', d: 'Ground troops. Tanks and artillery count for more.', f: n => G.sum([0, 1, 2].map(i => G.count(n, i) * UNITS[i].cost)) / 10, all: 1, sum: 1, fog: 1 },
  air: { t: 'Air force', d: 'Planes.', f: n => G.count(n, 3), all: 1, sum: 1, fog: 1 },
  navy: { t: 'Navy', d: 'Strength at sea.', f: n => G.navyOf(n), all: 1, sum: 1, fog: 1 },
  tech: { t: 'Technology', d: 'Inventions known. Each giant project counts as four.', f: n => G.te.score(n) },
  pol: { t: 'Politics', d: 'Share of the world’s political points, with what allies lend.', f: n => free(n) ? G.sm.shareOf(n) * 100 : 0, pct: 1 },
  inf: { t: 'Influence', d: 'Influence earned in a month.', f: n => isP(n) ? 4 * ((POWERS[n] || {}).infl || 1) * G.pol.infl(n) : 0, sum: 1, dec: 1 },
  sta: { t: 'Stability', d: 'How steady the country is, out of 100.', f: n => N(n).sta, top: 100 },
};
const kinds = () => Object.keys(KINDS).filter(k => { try { return !KINDS[k].on || KINDS[k].on(); } catch { return false; } });

// ---------- what is saved ----------
/* S.hb.g: {s: months between points, c: months since the last one, t: days ["rs", ...] (base 36), v: {kind: {nation: "changes"}}}.
   A change is three signs: which point in time, then the number. Numbers are kept on a sliding scale, exact to about a third of a percent from 0 to 300 billion. */
const A0 = (() => { let s = ''; for (let i = 35; i < 127; i++) if (i != 92) s += String.fromCharCode(i); return s; })(), Z = A0.length, W = (() => { let s = A0; for (let i = 192; i < 292; i++) s += String.fromCharCode(i); return s; })(), IX = new Map([...W].map((c, i) => [c, i]));
const K = Math.log(1 + 3e11 * 20) / (Z * Z - 1), pack = v => { const q = Math.max(0, Math.min(Z * Z - 1, Math.round(Math.log(1 + Math.max(0, v || 0) * 20) / K))); return A0[Math.floor(q / Z)] + A0[q % Z]; }, open = (a, b) => (Math.exp((IX.get(a) * Z + IX.get(b)) * K) - 1) / 20;
const last = s => s ? open(s[s.length - 2], s[s.length - 1]) : 0;
const unpack = (s, n) => { const o = Array(n).fill(0); for (let i = 0; s && i < s.length; i += 3) { const a = IX.get(s[i]), v = open(s[i + 1], s[i + 2]), z = i + 3 < s.length ? IX.get(s[i + 3]) : n; for (let j = a; j < z && j < n; j++) o[j] = v; } return o; };
const near = (k, n, a, b) => a == b || a > 0 && b > 0 && Math.abs(a - b) <= Math.max(a, b) * (isP(n) ? .015 : .05);
const write = (s, k, n, i, v) => near(k, n, last(s), v) ? s : (s || '') + W[i] + pack(v);
const thin = g => { const n = g.t.length, keep = i => i % 2 == 0, m = Math.ceil(n / 2); for (const k in g.v) for (const c in g.v[k]) { const a = unpack(g.v[k][c], n); let s = ''; for (let i = 0; i < n; i += 2) { const q = pack(a[i]); if (q != (s ? s.slice(-2) : pack(0))) s += W[i / 2] + q; } if (s) g.v[k][c] = s; else delete g.v[k][c]; } g.t = g.t.filter((_, i) => keep(i)); g.s *= 2; g.c = (n - 1) % 2 ? g.s / 2 : 0; };
const today = k => { const o = {}; for (const n of Object.keys(S().n)) if (G.alive(n) && (isP(n) || KINDS[k].all)) { let v = 0; try { v = +KINDS[k].f(n); } catch {} if (v > 0 && isFinite(v)) o[n] = v; } return o; };
const point = () => { const h = G.hb.get(), g = h.g ||= { s: FIRST, c: 0, t: [], v: {} }, i = g.t.length; for (const k of kinds()) { const v = today(k), o = g.v[k] ||= {}; for (const n of new Set([...Object.keys(o), ...Object.keys(v)])) { const s = write(o[n], k, n, i, v[n] || 0); if (s) o[n] = s; } } g.t.push(S().day.toString(36)); if (g.t.length >= MAX) thin(g); };
const tick = () => { const g = (S().hb || {}).g; if (!g) return; if (++g.c >= g.s) { g.c = 0; point(); } };

// ---------- reading it ----------
// Land comes from the map the book keeps, so it also exists for games from before the charts.
const land = (b, F) => { const t = [], v = {}, n = b.hb.R.length || 1, step = Math.max(1, Math.ceil(F.length / 300)); F.forEach((f, i) => { if (i % step && i < F.length - 1) return; const c = {}; for (const id in f.own) { const o = f.own[id]; if (!o || o == '-') continue; const m = f.pup[o] || o; c[m] = (c[m] || 0) + 100 / n; } const j = t.length; t.push(f.d); for (const m in c) (v[m] ||= [])[j] = c[m]; }); return { t, v: fill(v, t.length) }; };
const fill = (v, n) => { for (const k in v) v[k] = Array.from({ length: n }, (_, i) => v[k][i] || 0); return v; };
/* Everything one chart needs: {t: [day], v: {nation: [number]}}, or null when there is nothing. b: a book of bookview.js, F: its film. Today is added for the game being played. */
const read = (b, k, F) => { let r; if (k == 'land') r = land(b, F); else { const g = b.hb.g; if (!g || !g.v[k] || !KINDS[k]) return null; const n = g.t.length, v = {}; for (const c in g.v[k]) v[c] = unpack(g.v[k][c], n); r = { t: g.t.map(x => parseInt(x, 36)), v };
    if (b.now && !b.over && b.d > r.t[n - 1]) { const q = today(k); r.t.push(b.d); for (const c of new Set([...Object.keys(v), ...Object.keys(q)])) (v[c] ||= Array(n).fill(0)).push(q[c] || 0); } }
  if (k == 'land' && r.t.length && b.d > r.t[r.t.length - 1]) { r.t.push(b.d); for (const c in r.v) r.v[c].push(r.v[c][r.v[c].length - 1]); } return r.t.length ? r : null; };
const share = r => { if (!r) return null; const all = r.t.map((_, i) => G.sum(Object.values(r.v).map(a => a[i]))), v = {}; for (const n in r.v) v[n] = r.v[n].map((x, i) => all[i] ? x / all[i] * 100 : 0); return { t: r.t, v }; };
// Which charts a book has.
const has = b => ['land', ...kinds().filter(k => b.hb.g && b.hb.g.v[k] && Object.keys(b.hb.g.v[k]).length)];
KINDS.land = { t: 'Land', d: 'Share of the world’s regions, vassals included.', f: () => 0, pct: 1, on: () => false };

const month0 = G.hi.month; G.hi.month = mon => { month0(mon); try { tick(); } catch (e) { console.error(e); } };
// The first point is the day the game begins, or for an older save the day it is played again.
const day0 = G.day; G.day = (...a) => { const s = S(); if (s && s.n && !s.over && !(s.hb && s.hb.g)) try { point(); } catch (e) { console.error(e); } return day0(...a); };
return { KINDS, kinds, read, share, has, point, pack, unpack, today, thin };
})();
