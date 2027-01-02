// Supply. It runs itself: food and fuel flow from the capital over friendly land and open sea. Armies that are far away weaken a
// little, armies that are cut off weaken a lot and then melt away. Works for every country at war.
'use strict';
globalThis.SUPPLY = { far: 1500, mul: [1, .85, .8, .62, .42], days: [7, 25], melt: 40 }; // far: distance cost where supply gets thin. mul: good, thin, cut off now / after days[0] / after days[1]. melt: days until units are lost
G.su = (() => {
const { RM, N, adj, dist, bySea, access, isCore, regs, atPeace } = G, L = SUPPLY, S = () => G.S, me = () => G.S.me;
let memo = {}, seen = null;
const ROUGH = { mountain: 1.7, jungle: 1.8, desert: 1.5, hills: 1.2, forest: 1.2, plains: 1, city: 1 };
const own = (id, n) => { const R = S().r[id]; return R.c == n && R.o == n; };
// Where supply starts: the capital, or the best region left.
const hub = n => { const c = regs(n).filter(id => own(id, n)), cap = POWERS[n] && POWERS[n].cap; return c.includes(cap) ? cap : c.sort((a, b) => S().r[b].ind + isCore(b, n) * 9 - S().r[a].ind - isCore(a, n) * 9)[0]; };
const seaOpen = (n, a, b) => G.nv ? G.nv.open(n, a, b) : !G.enemies(n).some(e => G.navyOf(e) > 2 && G.seaRatio(n, e) < .28);
// {id: [cost, from]} for every region supply can reach.
const calc = n => G.still(() => calc0(n)), calc0 = n => {
  const way = {}, clear = (x, b) => way[G.nv ? G.nv.edge(x, b) : x + b] ??= seaOpen(n, x, b);
  const D = {}, h = hub(n); if (!h) return D; D[h] = [0, null]; const open = [h], row = [D[h]], done = new Set(); // row: the entry in D of each one in open
  while (open.length) {
    let k = 0; for (let i = 1, v = row[0][0]; i < row.length; i++) if (row[i][0] < v) v = row[k = i][0]; const a = open.splice(k, 1)[0]; row.splice(k, 1); if (done.has(a)) continue; done.add(a);
    const put = (b, d) => { const o = D[b]; if (!o) { row.push(D[b] = [d, a]); open.push(b); } else if (d < o[0] && !done.has(b)) { o[0] = d; o[1] = a; row.push(o); open.push(b); } }, d0 = D[a][0], sea = a.endsWith('~'), x = sea ? a.slice(0, -1) : a; // 'XXX~' is a ship off the coast of XXX
    for (const b of G.fy ? G.fy.lanes(x) : RM[x].s) if (clear(x, b)) put(b + '~', d0 + dist(x, b) * .1 + 20);
    if (sea) { if (access(n, S().r[x].c)) put(x, d0 + 60); continue; }
    for (const b of RM[x].n) { const R = S().r[b], c = R.c; if (access(n, c)) put(b, d0 + dist(x, b) * (ROUGH[RM[b].t] || 1) * (isCore(b, n) ? .2 : R.o == c ? .4 : 1) * (R.raz ? 1.4 : 1) * (G.we ? G.we.haul(n, b) : 1) / G.bl.rail(x, b)); }
  } return D;
};
const map = n => { if (seen != S()) { memo = {}; seen = S(); } const m = memo[n]; if (m && S().day - m.d < 4 && S().day >= m.d) return m.m; const D = calc(n); memo[n] = { d: S().day, m: D }; return D; };
const cut = () => S().cut ||= {};
// 0 good, 1 thin, 2 cut off. A cut-off home region with factories still feeds its own defenders.
const level = (n, id) => { if (n == 'XEN') return 0; const e = map(n)[id]; if (e) return e[0] > L.far * G.te.mul(n, 'sup') ? 1 : 0; return own(id, n) && S().r[id].ind >= 2 ? 1 : 2; };
const since = (n, id) => { const d = cut()[n + id]; return d == null ? 0 : S().day - d; };
const mul = (n, id) => { if (atPeace(n) || n == 'XEN') return 1; const l = level(n, id); return l < 2 ? L.mul[l] : L.mul[since(n, id) >= L.days[1] ? 4 : since(n, id) >= L.days[0] ? 3 : 2]; };
// The way supply takes to a region, capital first.
const way = (n, id) => { const m = map(n), p = []; for (let a = id, k = 0; a && m[a] && k++ < 60; a = m[a][1]) p.unshift([a.replace('~', ''), m[a][0]]); return p.filter((x, i) => !i || x[0] != p[i - 1][0]); };
const tick = () => { // every five days
  if (S().day % 5 != 2) return; const C = cut(), on = {}; memo = {}; // land taken since the last look must not count as cut off
  G.still(() => { for (const r of MAP.R) { const s = S().r[r.id].st; for (const n in s) if (!memo[n] && n != 'XEN' && G.ground(s[n]) && G.alive(n) && !atPeace(n)) map(n); } }); // all at once is quicker
  for (const r of MAP.R) { const R = S().r[r.id]; for (const n in R.st) { const u = R.st[n]; if (!G.ground(u) || !G.alive(n) || n == 'XEN' || atPeace(n) || level(n, r.id) < 2) continue; const k = n + r.id; on[k] = 1;
    if (C[k] == null) { C[k] = S().day; if (G.isP(n)) { if (n == me()) G.news(`Your troops in ${r.name} are cut off from supply.`, 'bad', [n]); else if (G.atWar(n, me()) && G.ground(u) > 2) G.news(`${G.The(n)}’s troops in ${r.name} are cut off.`, 'good', [n]); } }
    else if (S().day - C[k] >= L.melt && (S().day - C[k]) % 10 < 5) { const i = [0, 1, 2].filter(i => u[i]).sort((a, b) => u[b] - u[a])[0], x = Math.max(1, Math.round(u[i] * .12)); u[i] -= x; if (n == me()) G.news(`Hunger in ${r.name} cost you ${x} ${UNITS[i].name.toLowerCase()}.`, 'bad', [n]); } } }
  for (const k in C) if (!on[k]) delete C[k];
};
(G.drops ||= []).push(page => { if (page) memo = {}; }); // mindview.js: the world changed without the rules being called
return { map, level, since, mul, way, tick, hub, fresh: () => { memo = {}; } };
})();
