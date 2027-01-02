// Spare parts: tanks and planes wear out on marches and in battle, and workshops make them whole again while they rest. Runs by itself for every power.
// G.prt, saved in S.prt. Loads after service.js (the player's choice for shells counts for parts too). Screens: partsview.js. Before 1800 the same rules are about horses and wagons.
/* S.prt = { w: {region: {power: wear of the machines there, 0 new to 1 falling apart}}, p: {power: parts in store, 1 repairs one machine completely}, c: {power: industry spent a month, smoothed}, t: day of the last warning }
   A march keeps its wear in m.w, an attacking army in a.w. */
'use strict';
globalThis.FITTING = { // all the numbers to tune
  march: .012, ship: .002, fight: .012, most: .35, // wear of a day on the road, on a ship or train of planes, in battle; strength lost by machines that fall apart
  mend: .014, shop: .35, away: .5, hungry: .4, // repaired in a day of rest, more for each workshop, railway or airfield level here, in foreign land, without good supply
  cost: .22, store: { low: .25, mid: .5, high: 1 }, rate: { low: .004, mid: .01, high: .02 } }; // industry for a complete repair, repairs kept in store for each machine, largest share of industry
G.prt = (() => {
const { RM, clamp, isP, alive, access, powers } = G, K = FITTING, S = () => G.S, me = () => G.S.me, R = id => S().r[id], day = () => S().day, X = () => S().prt ||= { w: {}, p: {}, c: {} }, get = () => S() && S().prt || null, n1 = u => u ? u[1] + u[3] : 0;
const old = () => (G.cy ? G.cy() : G.year()) < 1800, at = (id, n) => { const x = get(); return x && x.w[id] && x.w[id][n] || 0; }, put = (id, n, v) => { const w = X().w; if (v > .005) (w[id] ||= {})[n] = Math.round(clamp(v, 0, 1) * 1e4) / 1e4; else if (w[id]) { delete w[id][n]; if (!Object.keys(w[id]).length) delete w[id]; } };
const join = (id, n, k, v) => { if (!RM[id] || !k) return; const all = n1(R(id).st[n]); if (all) put(id, n, (at(id, n) * Math.max(0, all - k) + v * Math.min(k, all)) / all); };
// What machines lose now. An attacking army is asked for by the place it came from.
const wear = (n, id, role, from) => { if (role == 'a') { const B = S().bat[id], a = B && B.att.find(a => a.n == n && a.from == from); return a && a.w != null ? a.w : from ? at(from, n) : 0; } return at(id, n); }, mul = (n, i, role, id, from) => (i == 1 || i == 3) && isP(n) && get() ? 1 - K.most * wear(n, id, role, from) : 1;
const shop = id => Math.max(G.bl.lv(id, 'plant') || 0, G.bl.lv(id, 'rail') || 0, G.bl.lv(id, 'air') || 0), pace = (n, id) => K.mend * (1 + K.shop * shop(id)) * (R(id).c == n ? 1 : K.away) * (G.su && G.su.level(n, id) ? K.hungry : 1);
const way = n => G.amo ? G.amo.way(n) : 'mid', room = (n, m) => Math.max(2, m * K.store[way(n)]);
let count = {}, seen = '', moves = [], fights = []; // kept from the last morning only
const machines = () => { const o = {}; for (const r of MAP.R) { const st = R(r.id).st; for (const n in st) if (n1(st[n])) o[n] = (o[n] || 0) + n1(st[n]); } for (const m of S().mv) if (n1(m.u)) o[m.n] = (o[m.n] || 0) + n1(m.u); for (const id in S().bat) for (const a of S().bat[id].att) o[a.n] = (o[a.n] || 0) + n1(a.u); return o; };
const tick = () => { const s = S(), x = X(), k = s.seed0 + '|' + s.me; if (seen != k || day() % 5 == 0) { count = machines(); if (seen != k) moves = fights = []; seen = k; } for (const n of powers()) x.p[n] ??= room(n, count[n] || 0);
  const nowM = new Set(s.mv), nowA = new Set(); for (const id in s.bat) for (const a of s.bat[id].att) nowA.add(a);
  // Marches that ended since yesterday: into a battle, or into the troops already there.
  for (const m of moves) if (!nowM.has(m)) { const to = m.p[m.p.length - 1], B = s.bat[to], a = B && B.att.find(a => a.n == m.n && a.from == m.p[m.p.length - 2]); if (a && !access(m.n, R(to).c)) a.w = Math.max(a.w || 0, m.w); else join(R(to).st[m.n] ? to : m.p[m.i], m.n, n1(m.u), m.w); }
  for (const [id, a] of fights) if (!nowA.has(a)) join(R(id).st[a.n] && R(id).c != 'XEN' && access(a.n, R(id).c) ? id : a.from, a.n, n1(a.u), a.w || 0);
  moves = []; for (const m of s.mv) if (isP(m.n) && n1(m.u)) { if (m.w == null) m.w = at(m.p[0], m.n); const a = m.p[m.i], b = m.p[m.i + 1]; m.w = Math.min(1, m.w + (m.safe || b && RM[a] && !RM[a].n.includes(b) ? K.ship : K.march)); moves.push(m); }
  fights = []; for (const id in s.bat) { const B = s.bat[id]; for (const a of B.att) if (isP(a.n) && n1(a.u)) { a.w = Math.min(1, (a.w ?? at(a.from, a.n)) + (B.fought ? K.fight : 0)); fights.push([id, a]); } if (B.fought) for (const n in R(id).st) if (isP(n) && n1(R(id).st[n])) put(id, n, at(id, n) + K.fight); }
  // Repairs, as far as there are parts.
  const used = {}; for (const id in x.w) for (const n in x.w[id]) { const u = R(id) && R(id).st[n], k = n1(u); if (!k || !isP(n) || !alive(n)) { put(id, n, 0); continue; } if (s.bat[id]) continue; const v = Math.min(x.w[id][n], pace(n, id), (x.p[n] || 0) / k); if (v <= 0) continue; x.p[n] -= v * k; used[n] = (used[n] || 0) + v * k; put(id, n, x.w[id][n] - v); }
  for (const n of powers()) { if (!alive(n)) continue; const gap = room(n, count[n] || 0) - x.p[n], made = gap > 0 ? Math.min(gap, G.output(n) * K.rate[way(n)] / K.cost / 30) : 0; x.p[n] += made; x.c[n] = (x.c[n] || 0) * .97 + made * K.cost * .9; if (x.c[n] < 1e-5) x.c[n] = 0; }
  const n = me(); if (isP(n) && day() % 5 == 0 && count[n] > 4 && ready(n) < .6 && !(x.t > day() - 400)) { x.t = day(); G.news(old() ? 'Your horses are tired and the wagons creak. Armies that rest get strong again.' : 'Many of your tanks and planes need repairs. Armies that rest at home get strong again.', 'bad', [n]); } };
// Worn places of a country: [region, wear, machines], the worst first. ready: share of the fighting power its machines have, 1 is new
const worn = n => { const x = get(); return x ? Object.keys(x.w).filter(id => x.w[id][n] > .08 && R(id)).map(id => [id, x.w[id][n], n1(R(id).st[n])]).filter(a => a[2]).sort((a, b) => b[1] * b[2] - a[1] * a[2]) : []; }, ready = n => { const x = get(); let v = 0; if (!x) return 1; for (const id in x.w) if (x.w[id][n]) v += x.w[id][n] * n1(R(id).st[n]); for (const m of S().mv) if (m.n == n && m.w) v += m.w * n1(m.u); for (const id in S().bat) for (const a of S().bat[id].att) if (a.n == n && a.w) v += a.w * n1(a.u); return clamp(1 - v / Math.max(1, machines()[n] || 0), 0, 1); };
const rest = (n, id) => S().bat[id] ? Infinity : Math.ceil(at(id, n) / pace(n, id)), bill = n => get() && get().c[n] || 0, full = n => clamp((get() && get().p[n] || 0) / room(n, machines()[n] || 0), 0, 1), word = () => old() ? 'Horses and wagons' : 'Tanks and planes', name = () => old() ? 'Fodder and horseshoes' : 'Spare parts';
{ const f = G.we.mul; G.we.mul = (n, i, role, id, sea, from) => f(n, i, role, id, sea, from) * mul(n, i, role, id, from); const g = G.mn.inc; G.mn.inc = n => g(n) - (isP(n) ? bill(n) : 0); const d = G.day; G.day = (...a) => { const r = d(...a); if (S() && !S().over) tick(); return r; }; }
return { K, X, at, put, wear, mul, pace, shop, worn, ready, rest, bill, full, word, name, old, tick };
})();
