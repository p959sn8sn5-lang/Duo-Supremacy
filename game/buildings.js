// Buildings in every region. Levels are in S.r[id].b, such as {fort: 2, rail: 1}. Each country works on one building at a time, paid from a share of
// its industry (N(n).cs). N(n).cq is the list of orders, N(n).cp the work done on the first one. Engineers choose when the list is empty.
'use strict';
globalThis.BUILD = { // cost: industry for level 1, each next level costs 1.7 times more. up: text for one level
  fort: { name: 'Forts', cost: 9, d: 'Attackers fight 10% worse here for each level. Artillery is only half as troubled.' }, wall: { name: 'Fortified border', cost: 8, d: 'Attackers who come over land fight 8% worse for each level, and need longer to cross.' }, coast: { name: 'Coastal guns', cost: 8, d: 'Landings from the sea fight 15% worse for each level.' },
  aa: { name: 'Anti-aircraft guns', cost: 7, d: 'Enemy planes help a fifth less for each level. Can shoot down missiles.' }, air: { name: 'Airfield', cost: 9, d: 'Planes based here fight 12% better for each level.' }, silo: { name: 'Missile silo', cost: 26, tech: 'mis', d: 'Loads one missile every four months, and holds one for each level. Each level reaches further.' },
  rail: { name: 'Railway', cost: 7, d: 'Troops and supply move faster between regions with railways.' }, fuel: { name: 'Fuel storage', cost: 6, d: 'Saves 12 oil for each level in good times and uses it when oil runs short.' }, plant: { name: 'Industry park', cost: 15, d: 'This region makes 8% more industry for each level.' },
  ref: { name: 'Oil refinery', cost: 15, d: 'One more oil a month for each level where there is oil, and a third of that elsewhere.' }, lab: { name: 'Research campus', cost: 18, d: 'Your research runs 2% faster for each level, up to 30% in all.' }, port: { name: 'Naval base', cost: 12, d: 'Ships cost 3% less for each level, up to 30% in all, and repair faster.' } };
G.bl = (() => {
const { N, RM, clamp, sum, rnd, pick, isP, regs, powers, the, The, atPeace, atWar, enemies, allied, access, adj, dist, isCore } = G, S = () => G.S, me = () => G.S.me, BK = Object.keys(BUILD), LOAD = 120;
const at = id => S().r[id].b || {}, lv = (id, k) => (S().r[id].b || {})[k] || 0, max = () => 2 + G.te.era(), room = id => (G.off ? 4 : 3) + Math.min(4, Math.floor(Math.sqrt(S().r[id].ind))), price = (id, k) => BUILD[k].cost * Math.pow(1.7, lv(id, k)) * (k == 'rail' && G.mod(S().r[id].c).road || 1);
const total = (n, k) => sum(regs(n).map(id => lv(id, k))), sea = id => RM[id].s.length > 0;
const why = (n, id, k) => { const R = S().r[id]; if (R.c != n) return 'Not your region'; if (S().bat[id]) return 'There is a battle here'; if (BUILD[k].tech && !G.te.has(n, BUILD[k].tech)) return `Needs “${G.te.T[BUILD[k].tech].name}”`; if (/coast|port/.test(k) && !sea(id)) return 'Needs a coast'; if (lv(id, k) + (N(n).cq || []).filter(q => q[0] == id && q[1] == k).length >= max()) return 'As big as this era allows';
  const kinds = new Set([...Object.keys(at(id)), ...(N(n).cq || []).filter(q => q[0] == id).map(q => q[1])]); return !kinds.has(k) && kinds.size >= room(id) ? 'No room left' : ''; };
// ---- what they do ----
const own = (id, n) => S().r[id].c == n || allied(S().r[id].c, n);
const hold = (id, i, bySea) => 1 / (1 + (.1 * lv(id, 'fort') + (bySea ? .15 * lv(id, 'coast') : .08 * lv(id, 'wall'))) * (i == 2 ? .5 : 1)), sky = id => 1 / (1 + .2 * lv(id, 'aa')), wing = id => 1 + .12 * lv(id, 'air');
const fast = (a, b, n) => own(a, n) && own(b, n) ? 1 + .15 * Math.min(lv(a, 'rail'), lv(b, 'rail')) : 1 / (1 + .1 * (atWar(n, S().r[b].c) ? lv(b, 'wall') : 0)), rail = (a, b) => 1 + .35 * Math.min(lv(a, 'rail'), lv(b, 'rail'));
const plant = id => 1 + .08 * lv(id, 'plant'), oil = n => isP(n) ? sum(regs(n).map(id => lv(id, 'ref') * (RM[id].oil ? 1 : .34))) : 0, lab = n => 1 + Math.min(.3, .02 * total(n, 'lab')), yard = n => 1 - Math.min(.3, .03 * total(n, 'port')), dock = n => 1 + Math.min(1, .1 * total(n, 'port'));
const tank = n => 12 * total(n, 'fuel'), stock = n => Math.min(N(n).fs || 0, tank(n));
// ---- work ----
const spend = n => isP(n) && (N(n).cq || []).length ? N(n).cs || 0 : 0;
const order = (n, id, k) => { if (why(n, id, k)) return false; (N(n).cq ||= []).push([id, k]); return true; };
// What goes into the first order in a month. In the first two ages a small state needs at most SLOW months for one building, or its first workshop would take centuries on the calendar.
const SLOW = 15, pace = (n, o) => { const cs = N(n).cs || 0, out = G.net(n) * cs; return cs > 0 && o && G.cy() < 1450 ? Math.max(out, price(...o) / SLOW * Math.min(1, cs / .1)) : out; };
const months = (n, i = 0) => { const q = N(n).cq || []; let c = -(N(n).cp || 0), t = 0; for (let j = 0; j <= i && q[j]; j++) { const p = price(...q[j]) + c, out = pace(n, q[j]); if (!(out > 0)) return 999; if (p > 0) { t += p / out; c = 0; } else c = p; } return t; };
const near = id => adj(id).filter(a => RM[id].n.includes(a));
// What would help most right now. Used by every computer power, and by the player's engineers.
const choose = n => { const war = !atPeace(n), o = G.oil(n), L = [], big = regs(n).sort((a, b) => S().r[b].ind - S().r[a].ind), foes = new Set(powers().filter(p => p != n && !allied(n, p) && (atWar(n, p) || G.op(n, p) < -15 || G.op(p, n) < -15))), cap = POWERS[n].cap, air = !!G.dg && G.dg.foes(n), planes = id => ((S().r[id].st[n] || [])[3] || 0);
  const add = (id, k, v) => { if (n == me() && G.min) v *= G.min.build(id, k); if (v > 0 && !why(n, id, k)) L.push([v / Math.pow(price(id, k), .75) * (.8 + .4 * rnd()), id, k]); };
  for (const id of regs(n)) { const R = S().r[id], r = RM[id], i = R.ind, home = isCore(id, n) || R.o == n, edge = near(id).filter(a => foes.has(S().r[a].c)), hot = edge.some(a => atWar(n, S().r[a].c)); if (!home && !hot) continue;
    if (edge.length) { const w = (hot ? 2.2 : 1) * (1 + Math.min(2, i / 5)); add(id, 'fort', w * 1.5); add(id, 'wall', w * 1.5); if (BUILD.mine) add(id, 'mine', (hot ? 2 : .15) * w); if (BUILD.watch) add(id, 'watch', 1.3 * w); add(id, 'air', planes(id) * .35); add(id, 'rail', 1.1 * w); } else if (planes(id)) add(id, 'air', planes(id) * .2);
    if (sea(id) && i >= 2) { add(id, 'coast', (war && enemies(n).some(e => isP(e) && G.navyOf(e) > 3) ? .5 : .12) * i); } if (i >= 3) { add(id, 'aa', (war ? .32 : .08) * i); add(id, 'rail', .5 + i * .06); }
    if (G.dg) { const w = G.dg.want(n, id, i, war, air); add(id, 'shel', w.shel); add(id, 'deep', w.deep); }
    add(id, 'plant', i * .5); add(id, 'ref', (r.oil ? 3 : .9) * (o.r < 1 ? 3 : o.have < o.need * 1.3 ? 1.5 : .4)); add(id, 'fuel', i >= 1 && tank(n) < o.need * 8 ? (o.have > o.need ? 1.1 : .3) : 0); }
  for (const id of big.slice(0, 4)) add(id, 'lab', total(n, 'lab') < 15 ? 4 : 0); const c = big.filter(sea).slice(0, 4); for (const id of c) add(id, 'port', total(n, 'port') < 10 ? G.navyOf(n) * .25 + .5 : 0); if (total(n, 'silo') < 4 + 2 * G.te.era()) for (const id of big.slice(0, 8)) add(id, 'silo', id == cap ? 1 : 4);
  return L.sort((a, b) => b[0] - a[0])[0]; };
const done = (n, id, k) => { const b = S().r[id].b ||= {}; b[k] = (b[k] || 0) + 1; if (k == 'silo' && S().r[id].mt == null) S().r[id].mt = S().day; if (n == me()) G.news(`${BUILD[k].name} in ${G.rn(id)} finished${b[k] > 1 ? `, level ${b[k]}` : ''}.`, 'good', [n]); G.su.fresh(); };
const auto = n => n != me() || !S().bl || S().bl.auto || G.min && G.min.builds();
const day = n => { const P = N(n), q = P.cq ||= []; while (q.length && (S().r[q[0][0]].c != n || lv(...q[0]) >= max())) { q.shift(); } if (!q.length && auto(n) && P.cs > 0 && S().day % 5 == 1) { const c = choose(n); if (c) q.push([c[1], c[2], 1]); } if (!q.length) return; if (S().bat[q[0][0]]) return;
  P.cp = (P.cp || 0) + pace(n, q[0]) / 30.4; const c = price(...q[0]); if (P.cp >= c) { P.cp -= c; if (P.cp > c) P.cp = c; const [id, k] = q.shift(); done(n, id, k); } };
const tick = () => { for (const n of powers()) { day(n); if (n != me() && S().day % 30 == 4) N(n).cs = enemies(n).some(isP) ? .1 : .14; const t = tank(n); if (t) { const o = G.oil(n), d = (o.have - o.need) / 30.4; N(n).fs = clamp((N(n).fs || 0) + d, 0, t); } }
  if (S().day % 5 == 3) for (const n of powers()) if (n != me() || (G.min ? G.min.rockets() : S().gen)) { const es = enemies(n).filter(G.alive); if (es.length) { const s = ready(n); if (s.length) { const t = aim(n, s); if (t) strike(n, t); } } } };
// ---- missiles ----
const loaded = id => { const R = S().r[id], l = lv(id, 'silo'); return l ? clamp(Math.floor((S().day - (R.mt ?? S().day)) / LOAD), 0, l) : 0; }, reach = id => 350 + 250 * lv(id, 'silo'), ready = n => regs(n).filter(id => loaded(id) > 0);
const from = (n, t) => ready(n).filter(id => dist(id, t) <= reach(id)).sort((a, b) => reach(a) - reach(b))[0];
const aim = (n, l) => { let best = null, bv = 4; for (const r of MAP.R) { const R = S().r[r.id]; if (!atWar(n, R.c) || !l.some(id => dist(id, r.id) <= reach(id))) continue; const v = G.units(R.st[R.c] || [0, 0, 0, 0]) * (S().bat[r.id] ? 1.6 : .8) + R.ind * .5 - lv(r.id, 'aa') * 1.5; if (v > bv) { bv = v; best = r.id; } } return best; };
// One missile: kills about an eighth of the troops, breaks factories and buildings. Guns may stop it.
const strike = (n, t) => { const f = from(n, t), R = S().r[t]; if (!f || !atWar(n, R.c)) return null; const F = S().r[f]; F.mt = Math.max(F.mt ?? 0, S().day - LOAD * lv(f, 'silo')) + LOAD; const who = R.c, stop = rnd() < Math.min(.75, .14 * lv(t, 'aa')); let kill = 0, broke = [], ind = 0;
  if (!stop) { for (const m in R.st) if (atWar(n, m)) R.st[m] = R.st[m].map(x => { const k = Math.min(x, Math.floor(x * (.08 + .1 * rnd()) * (G.dg ? G.dg.folk(t) : 1) + rnd())); kill += k; return x - k; }); ind = Math.round(Math.min(R.ind * .12, 3) * (G.dg ? G.dg.work(t) : 1) * 10) / 10; R.ind -= ind; for (const k in R.b || {}) if (rnd() < .35) { broke.push(BUILD[k].name.toLowerCase()); if (!--R.b[k]) delete R.b[k]; } G.tension(1, 'Attacks on buildings'); }
  const txt = stop ? `Guns in ${G.rn(t)} shot down a missile from ${the(n)}.` : `A missile from ${the(n)} hit ${G.rn(t)}: ${kill || 'no'} ${kill == 1 ? 'unit' : 'units'} lost${broke.length ? `, and damage to ${broke.join(' and ')}` : ''}.`; if (n == me() || who == me()) G.news(txt, (who == me()) == stop ? 'good' : 'bad', [n, who]); G.onStrike && G.onStrike(f, t, stop); return { stop, kill, ind, broke }; };
// ---- changes of owner ----
const taken = id => { const R = S().r[id], b = R.b; if (b) { for (const k of ['fort', 'wall', 'coast', 'aa', 'silo']) if (b[k]) { b[k] = Math.floor(b[k] / 2); if (!b[k]) delete b[k]; } R.mt = S().day; } };
const fill = o => { if (!o || o.bl) return o; o.bl = { auto: 1 }; const put = (id, k, v = 1) => { if (o.r[id]) (o.r[id].b ||= {})[k] = v; }; for (const n of G.PID) { const P = POWERS[n], x = o.n[n]; x.cs = n == o.me ? .1 : .14; x.cq = []; x.cp = 0; x.fs = 0; for (const r of MAP.R) if (r.o == n && r.ind >= 4) put(r.id, 'rail'); put(P.cap, 'rail'); const c = MAP.R.filter(r => r.o == n && r.s.length && r.ind >= 2).sort((a, b) => b.ind - a.ind)[0]; if (c) put(c.id, 'port'); for (const id in P.mods.fort || {}) put(id, 'fort'); } return o; };
const remove = (id, k) => { const b = S().r[id].b; if (b) delete b[k]; };
return { at, lv, max, room, price, total, why, hold, sky, wing, fast, rail, plant, oil, lab, yard, dock, tank, stock, spend, order, months, pace, choose, tick, loaded, reach, ready, from, strike, taken, fill, remove, LOAD };
})();
