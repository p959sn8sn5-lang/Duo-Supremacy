// The arms race: what you have and what a rival has, month by month, and where both are heading. Rules only, the page is arsenalview.js.
// The past comes from the charts of the history book (graphs.js), which also keeps tanks and atom bombs from now on. What is hidden stays a guess: with too few spies a rival's line is the guess of G.sp.num, never the truth.
'use strict';
G.rc = (() => {
const C = G.gr, S = () => G.S, me = () => G.S.me, YR = 365.25, cl = (v, a, b) => Math.max(a, Math.min(b, v));
C.KINDS.tank = { get t() { return UNITS[1].name; }, d: 'The fastest and hardest hitting troops of the age.', f: n => G.count(n, 1), sum: 1, fog: 1 };
C.KINDS.bomb = { t: 'Atom bombs', d: 'Bombs ready to use.', f: n => G.nk ? G.nk.bombs(n) : 0, fog: 1, on: () => !!S().nk };
// One line for each part of the picture. all: army, planes and ships by what they cost to build.
const COST = { army: 1, air: 2.4, navy: 3.2 }, KINDS = ['all', 'army', 'tank', 'air', 'navy', 'bomb', 'ind', 'tech'], HIDE = /^(army|tank|air|navy|bomb)$/;
const title = k => k == 'all' ? 'Whole arsenal' : k == 'army' ? 'Ground troops' : C.KINDS[k].t, about = k => k == 'all' ? 'Army, planes and ships together, by what they cost to build.' : C.KINDS[k].d;
const today = (k, n) => k == 'all' ? Object.keys(COST).reduce((t, x) => t + today(x, n) * COST[x], 0) : +C.KINDS[k].f(n) || 0;
const open = n => n == me() || !G.sp || !G.sp.guess || G.sp.knows(n);
// What the player is told today: [value, lowest, highest]. The truth always lies between the last two: a guess is .72 to 1.32 times the truth, rounded.
const told = (k, n) => { if (k == 'all' && !open(n)) return Object.keys(COST).map(x => told(x, n).map(v => v * COST[x])).reduce((a, b) => a.map((v, i) => v + b[i])); const v = today(k, n); if (open(n) || !HIDE.test(k)) return [v, v, v]; if (v < 1) return [0, 0, 1]; const g = G.sp.guess(n, v, 9), s = g < 8 ? 2 : g < 30 ? 5 : g < 120 ? 10 : 50; return [g, Math.max(0, (g - s / 2) / 1.32), (g + s / 2) / .72]; };
const book = () => { const g = (S().hb || {}).g; return g && g.t ? g : { t: [], v: {} }; };
// The first month something was written down. Games from before this pack have no tanks or bombs in their book.
const since = (g, k) => { const v = g.v[k]; if (!v) return g.t.length; let m = g.t.length; for (const n in v) for (let i = 0; i < g.t.length; i++) if (C.unpack(v[n].slice(0, 3), g.t.length)[i] > 0) { m = Math.min(m, i); break; } return m; };
const raw = (g, k, n) => g.v[k] && g.v[k][n] ? C.unpack(g.v[k][n], g.t.length) : Array(g.t.length).fill(0);
// {t: days, a: your numbers, b: theirs as far as you know, lo, hi: between what, sure}
const pair = (k, n) => { const g = book(), m = me(), P = k == 'all' ? Object.keys(COST) : [k], from = Math.max(...P.map(x => since(g, x))), t = g.t.map(x => parseInt(x, 36)), now = S().day, sum = c => P.map(x => { const l = raw(g, x, c).map(v => v * (k == 'all' ? COST[x] : 1)); return l; }).reduce((a, b) => a.map((v, i) => v + b[i]));
  const A = sum(m), B = P.map(x => { const q = told(x, n), v = today(x, n), w = k == 'all' ? COST[x] : 1, f = v > 0 ? q.map(z => z / v) : [1, 1, 1]; return f.map(f => raw(g, x, n).map(z => z * f * w)); }).reduce((a, b) => a.map((l, j) => l.map((v, i) => v + b[j][i])));
  const cut = l => l.slice(from), T = cut(t), a = cut(A), [b, lo, hi] = B.map(cut), q = told(k, n); if (T.length && T[T.length - 1] >= now) for (const l of [T, a, b, lo, hi]) l.pop(); T.push(now); a.push(today(k, m)); b.push(q[0]); lo.push(q[1]); hi.push(q[2]); return { k, t: T, a, b, lo, hi, sure: open(n) || !HIDE.test(k) && k != 'all' }; };
// How much is added in a day, from the last four years. A straight line through them, held to today's number.
const LOOK = 4 * YR, AHEAD = 10 * YR, slope = (t, v) => { const z = t.length - 1, i0 = t.findIndex(d => d >= t[z] - LOOK), n = z - i0 + 1; if (n < 3 || t[z] - t[i0] < 300) return null; let x = 0, y = 0, p = 0, q = 0; for (let i = i0; i <= z; i++) { x += t[i]; y += v[i]; } x /= n; y /= n; for (let i = i0; i <= z; i++) { p += (t[i] - x) * (v[i] - y); q += (t[i] - x) ** 2; } return p / q; };
const at = (v, s, d) => Math.max(0, v + s * d), last = l => l[l.length - 1];
/* The guess: {lead: 1 you, -1 they, 0 level, next: 1 or -1 who pulls ahead, day, sa, sb: change in a year, sure: would it also hold if the spies are off?}. null: nothing to see yet. */
const guess = p => { const a = last(p.a), b = last(p.b), lo = last(p.lo), hi = last(p.hi); if (!(a > 0 || b > 0)) return null; const near = Math.abs(a - b) <= Math.max(a, b) * .04, lead = near ? 0 : a > b ? 1 : -1, sa = slope(p.t, p.a), sb = slope(p.t, p.b), dim = a >= lo && a <= hi && hi > lo; if (sa == null || sb == null) return { lead, next: 0, early: 1, sure: !dim };
  const o = { lead, next: 0, sa: sa * YR, sb: sb * YR, sure: !dim }, d = (a - b) / (sb - sa), cross = near ? 0 : d; if (near) { const g = at(a, sa, 2 * YR) - at(b, sb, 2 * YR); if (Math.abs(g) > Math.max(a, b) * .05) o.next = Math.sign(g), o.day = last(p.t); } else if (cross > 0 && cross <= AHEAD && isFinite(cross)) { o.next = -lead; o.day = last(p.t) + cross; } const wide = at(a, sa, 3 * YR) - at(b, sb, 3 * YR); o.grow = Math.abs(wide) > Math.abs(a - b) * 1.05 ? 1 : Math.abs(wide) < Math.abs(a - b) * .95 ? -1 : 0; return o; };
const kinds = n => KINDS.filter(k => k == 'all' || (k != 'bomb' || S().nk) && (k != 'tech' && k != 'bomb' && k != 'tank' || G.isP(n)) && (k != 'bomb' || today(k, me()) > 0 || today(k, n) > 0 && open(n)) && (k != 'bomb' && k != 'tank' || C.KINDS[k]));
const race = n => { const L = kinds(n).map(k => { const p = pair(k, n); return { ...p, g: guess(p) }; }).filter(p => p.g || p.k == 'all'), turn = L.filter(p => p.k != 'all' && p.g && p.g.next).sort((x, y) => x.g.day - y.g.day); return { n, L, turn }; };
return { KINDS, title, about, today, told, open, pair, guess, race, slope, AHEAD };
})();
