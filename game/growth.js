// Steady growth: in modern times a new factory costs more, so rich countries grow a few percent a year and poor ones catch up.
/* Load after econ.js, before book.js. Saves nothing. Wraps the price of factories only (G.cost(n, 4)); before 1900 nothing changes.
   `G.gw.mul(n)` is how many times the old price a factory costs now. Projects paid with money feel less of it (see econ.js, works). */
'use strict';
globalThis.GROWTH = { year: [1900, 1936, 1950, 2000, 2040, 2050, 2070], mul: [1, 1.5, 2.6, 4.6, 5.5, 11, 16], poor: .45, top: .6, park: .8 }; // mul: for a rich country. poor: part of the extra price a very poor one pays. top: share of the richest at which a country counts as rich
G.gw = (() => { if (!G.ec) return undefined;
const E = GROWTH, line = y => { const Y = E.year, M = E.mul; if (y <= Y[0]) return 1; for (let i = 1; i < Y.length; i++) if (y < Y[i]) return M[i - 1] + (M[i] - M[i - 1]) * (y - Y[i - 1]) / (Y[i] - Y[i - 1]); return M[M.length - 1]; };
let m = { k: '' }; // how rich, looked at once a month: 0 very poor, 1 rich
const rich = n => { const S = G.S, k = S.seed0 + '|' + Math.floor(S.day / 30) + '|' + S.me; if (m.k != k) { m = { k, v: {} }; const l = G.powers().map(p => [p, G.ec.head(p)]), t = l.map(a => a[1]).sort((a, b) => b - a)[Math.min(1, l.length - 1)] || 1; for (const [p, h] of l) m.v[p] = G.clamp(h / t / E.top, 0, 1); } return m.v[n] ?? 1; };
const mul = n => { const a = line(G.cy()) - 1; return a > 0 && G.isP(n) ? 1 + a * (E.poor + (1 - E.poor) * rich(n)) : 1; };
const cost0 = G.te.cost; G.te.cost = (n, i) => cost0(n, i) * (i == 4 ? mul(n) : 1);
// An industry park gives 8% of what the region makes, so in modern times it costs about as much as the factories it stands for. p: its old price
const park = (id, p) => { const R = G.S.r[id], m = mul(R.c); return m > 1 ? Math.max(1, E.park * .08 * R.ind * G.cost(R.c, 4) / p) : 1; };
return { park, mul, rich, line };
})();
