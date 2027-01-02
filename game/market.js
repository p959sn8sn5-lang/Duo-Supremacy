// The world market for oil, steel and food. Every ten days each country counts what it makes and needs, buys what it lacks from countries that have
// some to spare, and ships it by rail or over the safest seas. Wars, closed canals, sanctions and bad harvests cut supply, and prices follow.
// Paid in industry, so there is no new currency. It joins the other rules by wrapping their functions: no other rule file needs an edit.
'use strict';
globalThis.GOODS = { // price: industry for one unit in normal times. use, lack: what it is for, what happens without it
  o: { name: 'Oil', price: .3, use: 'Tanks, planes and ships burn it first, then your factories.', lack: 'Without it, factories slow down, and later tanks and planes fight weaker.' },
  s: { name: 'Steel', price: .16, use: 'Factories turn it into tanks, guns, ships and more factories.', lack: 'Without it, they all cost more.' },
  f: { name: 'Food', price: .12, use: 'Your people and your recruits eat it.', lack: 'Without it, you lose stability and get fewer recruits.' } };
globalThis.MARKET = { // all the numbers to tune
  steel: { RHI: 5, SIL: 1.5, HAM: .5, BER: .4, LOR: 3.2, LYO: .4, PAR: .6, ALG: .5, MID: 3.6, SCO: 1.5, LON: .3, AUS: 1.2, RSA: .8, QUE: 1.2, DEL: .8, BOM: .4, MAL: .5, CHI: 14, NYC: 6, TEX: 3, CAL: .6, PHI: .3, TOK: .5, OSA: .7, MAN: 1.2, KOR: .3, PEK: .5, WUH: .7, NAN: .3, DON: 3.5, URA: 3, KIE: 1, NOV: .8, MOW: .6, CAU: .3, MIL: 1.1, ROM: .2, KRA: 1.3, WAR: .3, SWE: 3.4, NOR: .8, BEL: 2.2, CZE: 1.6, SPA: 1.2, AUT: .8, YUG: .5, TUR: .5, HUN: .3, BRA: 1.2, MEX: .5, VEN: .3, AND: .6, ARG: .4, NED: .4, FIN: .2, CGO: .5, GRE: .1, POR: .2 },
  food: { LON: .4, MID: .45, SCO: .8, RHI: .6, BER: .75, SIL: 1.2, EPR: 1.8, BAV: 1.05, HAM: 1, TOK: .5, OSA: .7, KOR: 1.3, TAI: 1.6, MAN: 1.5, NOR: .6, SWI: .5, BEL: .6, NED: 1.1, DEN: 2.6, AUT: .75, CZE: .95, ROM: .75, MIL: .92, SIC: 1.1, LBY: .5, GRE: .7, POR: .9, FIN: .8, SWE: .95, PAR: 1.1, BRE: 1.4, LOR: .9, ALG: 1.2, POZ: 1.5, LWO: 1.2, KRA: .9, HUN: 1.5, ROU: 1.75, YUG: 1.15, BUL: 1.3, TUR: 1.15, KIE: 1.8, DON: 1.1, VOL: 1.3, MOW: .8, LEN: .5, ARK: .5, URA: .8, NOV: 1.4, YAK: .5, VLA: .8, NYC: .8, CHI: 2, TEX: 1.35, CAL: 1.3, ALA: .4, HAW: 1.5, PHI: 1.1, QUE: 1.6, VAN: 3.5, AUS: 2.6, NZL: 4, RSA: 1.1, PAL: .8, ARA: .5, PER: .95, BUR: 1.2, MAL: .7, IDC: 1.3, SIA: 1.8, PEK: .95, ARG: 3.8, BRA: 1.4, CUB: 2.6, CEN: 1.4, AND: .9, IRL: 2.4, ICE: 1.5, MON: 1.3, BAL: 1.3, TIB: .9, GRL: .5 },
  eat: .2, forge: .9, heavy: [.35, 1.3, 1, .8, .8, 1.3], // food for one unit of population, steel for one unit of output, steel in each kind of factory order
  store: 6, purse: .22, cut: .6, wells: .02, // months a full reserve lasts, the most of its output a country spends, what a seller keeps of the price, yearly growth of small countries' wells
  civil: .12, ships: .1, motor: 40, // oil for one unit of output and of navy, and the years in which cars and lorries add as much again. Electric cars bring it down after 2005
  idle: .15, steelHurt: .6, hungerMen: .55, hungerSta: 3.2 };
G.mk = (() => {
const { N, RM, clamp, sum, isP, powers, alive, atWar, enemies, allied, boss, the, The, rn } = G, M = MARKET, GK = ['o', 's', 'f'], S = () => G.S, me = () => G.S.me, yr = () => Math.max(1936, G.year());
const IND0 = {}; for (const r of MAP.R) IND0[r.id] = r.ind; const first = { ...IND0 }, base = old => { Object.assign(IND0, first); if (old) for (const r of MAP.R) IND0[r.id] = r.ind * 1.5; };
// pol: the player's choice for each good (auto, stock, even, sell). no: who refuses to trade with whom. rs: reserves. p: price against normal. k: what counts as normal. h: short harvests and the like.
const X = () => { const s = S(); return s.mk ||= { pol: { o: 'auto', s: 'auto', f: 'auto' }, no: {}, rs: {}, n: {}, p: { o: 1, s: 1, f: 1 }, k: {}, hi: { o: [], s: [], f: [] }, h: {}, w: {}, say: {}, hun: {}, ev: s.day, sd: (s.seed0 || s.seed || 1) | 0, oil: 0 }; };
const hash = s => { let h = X().sd; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const countries = () => Object.keys(S().n).filter(alive), rule = (k, x) => G.sm.rule(k, x);
let own = {}, pal = {}; let dm = {}; const regs = n => own[n] || [], friend = (a, b) => { const m = pal[a] ||= {}; return m[b] ??= +allied(a, b); };
let raw = 0, C = null, CS = null; // C: what the last count found. It is not saved, `calc` makes it again.

// ---------- what a country makes and needs ----------
let ys = {}; const allOver = y => { const k = X().sd + '|' + y; if (ys.k != k) ys = { k, v: hash('all' + y) }; return ys.v; };
const harvest = id => { const y = Math.floor(G.year() + .35), h = X().h[id]; return (.86 + .28 * hash(id + y)) * (.95 + .1 * allOver(y)) * (h && h[0] > S().day ? h[1] : 1); };
const works = id => { const R = S().r[id]; return S().bat[id] ? .15 : R.raz ? .3 : 1; };
// How much industry grew since 1936: in a country, or in the whole world. Mines and mills grow along.
let gr = {}; const grow = (n, id) => { const v = gr[n] ??= (() => { const l = n == '*' ? MAP.R.map(r => r.id) : regs(n); return clamp(sum(l.map(id => S().r[id].ind)) / (sum(l.map(id => IND0[id])) || 1), .1, 60); })(); return !id || IND0[id] < .2 ? v : Math.min(v, v * .5 + .5 * clamp(S().r[id].ind / IND0[id], 0, 60)); };
const made = (g, id, n) => g == 'o' ? RM[id].oil : g == 's' ? (M.steel[id] || 0) * (isP(n) ? grow(n, id) * (S().r[id].o == n ? 1 : .6) : .2 + .8 * grow('*')) * works(id) : (M.food[id] ?? 1) * M.eat * RM[id].mp * harvest(id) * (S().bat[id] ? .6 : 1);
const mills = n => isP(n) ? .5 + .5 * G.prodMod(n) : 1;
const thrift = () => 1 / (1 + .01 * Math.max(0, yr() - 1945)), forge = n => thrift() * forge0(n), forge0 = n => { if (!isP(n)) return G.indOf(n) * .3 * .5 * (1 + .012 * (yr() - 1936)); const w = N(n).w, t = sum(w) || 1; return G.indOf(n) * .3 * G.prodMod(n) * M.forge * (w.reduce((a, x, i) => a + x * M.heavy[i], 0) / t || .3); };
// Oil that factories, cars and ships want, on top of tanks and planes.
const motor = n => (isP(n) ? (o => o * M.civil / (1 + o / 250))(G.output(n)) : G.indOf(n) * .04) * (.5 + clamp((yr() - 1936) / M.motor, 0, 1)) * clamp(1 - (yr() - 2005) / 60, .25, 1) + (isP(n) ? G.navyOf(n) * M.ships : 0);
// ---------- seas and rails ----------
const GATE = { 'IND-MED': ['EGY', 'the Suez Canal'], 'CAR-EPA': ['CEN', 'the Panama Canal'], 'MED-NAT': ['GIB', 'Gibraltar'], 'BAL-NSE': ['DEN', 'the Danish straits'] };
const GP = {}, shut = (n, a, b) => { const g = (GP[a] ||= {})[b] ??= GATE[[a, b].sort().join('-')] || 0; return g && atWar(n, S().r[g[0]].c) ? g : null; };
// Share of the ships of country n that are lost in one sea.
const danger = (n, z) => (dm[C.war[n].length || isP(n) ? n : ''] ||= {})[z] ??= danger0(n, z);
let pn = null; const pals = n => pn ? pn[n] ||= G.nv.pals(n) : G.nv.pals(n);
const danger0 = (n, z) => { const V = G.nv, es = enemies(n).filter(isP); let v;
  if (es.length) { const fr = [n, ...pals(n)], r = sum(es.map(e => V.at(e, z, 'raid'))), h = sum(fr.map(p => V.at(p, z, 'hunt'))), g = sum(es.map(e => V.at(e, z))), d = sum(fr.map(p => V.at(p, z))); v = r / (r + h * 1.1 + 1.5) * .8 + Math.max(0, (g - d) / (g + d + 1)) * .75; }
  else { const r = sum(C.fight.map(p => V.at(p, z, 'raid'))); v = r / (r + 4) * .22; }
  return clamp(v * (1 - Math.min(.6, isP(n) ? G.te.eff(n, 'trade') || 0 : 0)) + (G.sg ? G.sg.block(n, z) : 0) + (G.pr ? G.pr.sea(n, z) : 0), 0, .95); };
// Best way in from every sea: [share that arrives, next sea on the way]
const ways = (n, seas) => { if (C.war[n].length || isP(n)) return ways0(n, seas); const k = seas.join(); return same[k] ||= ways0(n, seas); }; let same = {}; // small countries at peace with the same coasts have the same ways
const ways0 = (n, seas) => { const D = {}, open = [], row = []; for (const z of seas) { row.push(D[z] = [1 - danger(n, z) * .5, null]); open.push(z); } const done = new Set();
  while (open.length) { let k = 0; for (let i = 1; i < row.length; i++) if (row[i][0] > row[k][0]) k = i; const a = open.splice(k, 1)[0], va = row.splice(k, 1)[0][0]; if (done.has(a)) continue; done.add(a);
    for (const b of SEAS[a][3]) { if (done.has(b) || shut(n, a, b)) continue; const v = va * (1 - danger(n, b) * .5) * .985, o = D[b]; if (!o) { row.push(D[b] = [v, a]); open.push(b); } else if (v > o[0]) { o[0] = v; o[1] = a; row.push(o); open.push(b); } } } return D; };
// Where trains from the capital can go: own land without limit, other countries a few regions deep.
const rails = n => { const mine = regs(n), cap = isP(n) && mine.includes(POWERS[n].cap) ? POWERS[n].cap : mine.slice().sort((a, b) => S().r[b].ind + RM[b].mp - S().r[a].ind - RM[a].mp)[0], D = new Int8Array(ON.length).fill(99), to = [], foe = {}; if (!cap) return { D, to }; const q = [IX[cap]]; D[q[0]] = 0; to.push(q[0]);
  for (let i = 0; i < q.length; i++) { const a = q[i], l = NB[a]; for (let j = 0; j < l.length; j++) { const b = l[j], c = ON[b], d = c == n ? D[a] : D[a] + 1; if (d > 5 || D[b] <= d || c == 'XEN' || (foe[c] ??= atWar(n, c))) continue; if (D[b] == 99) to.push(b); D[b] = d; q.push(b); } } return { D, to }; };
// The map as numbers, made new for every count: IX place of a region in MAP.R, NB its neighbours, ON who holds it. rails: D how many countries deep, 99 is out of reach; to: regions in the order they were reached.
let IX = {}, NB = [], ON = []; const plot = () => { IX = {}; const R = S().r; MAP.R.forEach((r, i) => IX[r.id] = i); NB = MAP.R.map(r => RM[r.id].n.map(b => IX[b])); ON = MAP.R.map(r => R[r.id].c); };
let free = false; const noTrade = (a, b) => atWar(a, b) || !free && ((X().no[a] || []).includes(b) || (X().no[b] || []).includes(a)) || C.war[b].some(e => friend(a, e)) || C.war[a].some(e => friend(b, e));

// ---------- the count ----------
const count = n => {
  const mine = regs(n), rail = rails(n), home = mine.filter(id => rail.D[IX[id]] < 99), away = mine.length == home.length ? [] : mine.filter(id => rail.D[IX[id]] == 99), RZ = G.nv.RZ, coast = new Set(); for (const id of home) if (RZ[id]) for (const z of RZ[id]) coast.add(z); let seas = [...coast]; if (!seas.length) seas = [...new Set(rail.to.filter(i => rail.D[i] < 3).flatMap(i => RZ[MAP.R[i].id] || []))];
  const way = ways(n, seas), c = { rail: new Set(), way, made: {}, need: {}, lost: {}, port: {} }; for (const i of rail.to) c.rail.add(ON[i]);
  for (const g of GK) { const src = {}; let here = 0, over = 0, lost = 0; for (const id of home) { const v = made(g, id, n); here += v; if (v) for (const z of G.nv.RZ[id] || []) src[z] = 1; }
    for (const id of away) { const v = made(g, id, n), eat = g == 'f' ? M.eat * RM[id].mp : 0, x = v - eat; if (x <= 0) continue; const a = Math.max(0, ...(G.nv.RZ[id] || []).map(z => (way[z] || [0])[0])); for (const z of G.nv.RZ[id] || []) src[z] = 1; over += x * a; lost += x * (1 - a); }
    c.made[g] = (here + over) * (g == 's' ? mills(n) : 1); c.lost[g] = lost; c.port[g] = Object.keys(src); }
  c.need.f = M.eat * sum(home.map(id => RM[id].mp)); c.need.s = forge(n);
  if (isP(n)) { raw = 1; const o = G.oil(n); raw = 0; c.base = o.have; c.made.o = Math.max(0, o.have - c.lost.o); c.army = o.need; c.civ = motor(n); c.need.o = c.army + c.civ; } else { const sold = Object.values((S().mn.d || {})[n] || {}).some(x => x.includes('o')); c.need.o = motor(n); c.made.o = sold ? 0 : c.made.o * (1 + M.wells * (yr() - 1936) + .6 * (grow('*') - 1)) * (X().oil > S().day ? .35 : 1); }
  return c; };
const cap = (n, g) => g == 'o' ? isP(n) ? G.bl.tank(n) : 0 : isP(n) ? Math.max(4, M.store * ((C && C.c[n] || X().n[n] || {}).need || {})[g] || 4) : 0;
const held = (n, g) => g == 'o' ? isP(n) ? G.bl.stock(n) : 0 : ((X().rs[n] || {})[g] || 0);
// What the trade minister does when nobody decides for them.
const minister = (n, g) => enemies(n).some(isP) || S().ten > 62 ? 'stock' : X().p[g] > 1.6 && held(n, g) > cap(n, g) * .5 && g != 'o' ? 'sell' : 'even';
const policy = (n, g) => n == me() && X().pol[g] != 'auto' ? X().pol[g] : minister(n, g);
const calc = () => {
  dm = {}; same = {}; free = rule('trade'); plot(); own = {}; gr = {}; for (const r of MAP.R) (own[S().r[r.id].c] ||= []).push(r.id); pal = {};
  const x = X(), L = countries(); C = { c: {}, war: {}, fight: powers().filter(p => enemies(p).some(isP)), t: [], lane: {} }; CS = S();
  for (const n of L) C.war[n] = enemies(n); pn = {}; G.still(() => { for (const n of L) C.c[n] = count(n); }); pn = null;
  const shutOut = {}, closed = (a, b) => { const m = shutOut[a] ||= {}; return m[b] ??= noTrade(a, b); };
  for (const g of GK) { const sell = {}, buy = {}, extra = {};
    for (const n of L) { const c = C.c[n], d = c.made[g] - c.need[g]; c[g] = { buy: 0, got: 0, sold: 0, paid: 0, earn: 0 };
      if (!isP(n)) { if (d > .02) sell[n] = d; else if (d < -.02) buy[n] = -d; continue; }
      const p = policy(n, g), h = held(n, g), full = cap(n, g), goal = full * (p == 'stock' ? 1 : p == 'even' ? .5 : 0), room = Math.max(0, goal - h), want = Math.min(room / 4, c.need[g] * .4 + .5);
      if (d >= 0) { const keep = Math.min(d, want), s = d - keep + (p == 'sell' && g != 'o' ? h / 5 : 0); if (s > .02) sell[n] = s; if (keep < want && p == 'stock') extra[n] = want - keep; } else { buy[n] = -d; if (p != 'sell') extra[n] = want * (p == 'stock' ? 1 : .4); } if (extra[n]) buy[n] ||= 0; }
    if (g == 'o' && G.wb) for (const n in sell) sell[n] *= G.wb.tap(n); // the oil club
    const sm = {}, san = n => n in sm ? sm[n] : sm[n] = rule('sanction', n), kind = {}, L2 = Object.keys(sell).map((s, i) => ({ s, i, p: isP(s), san: san(s), v: sell[s], port: C.c[s].port[g] })), left = L2.map(x => x.v), ask = left.map(() => 0); let D = 0, got = 0, reach = 0;
    for (const b in buy) { const c = C.c[b], price = GOODS[g].price * x.p[g], max = isP(b) ? G.output(b) * M.purse / (g == 'o' ? 1.6 : 2.4) / price : 1e9; let w = buy[b]; if (san(b)) w *= .35; D += buy[b] + (extra[b] || 0) * .6; w = Math.min(w, max); const e = san(b) ? 0 : Math.min(extra[b] || 0, max - w);
      const from = [], sb = san(b), pb = isP(b), way = c.way; let up = 0, all = 0; for (const o of L2) { const s = o.s; if (s == b || closed(s, b) || o.san && !sb || sb && o.p) continue; const land = c.rail.has(s); let a = land ? 1 : 0, z = null; if (!land) for (const p of o.port) { const w = way[p]; if (w && w[0] > a) a = w[0], z = p; } if (a < .12) continue; from.push({ s, i: o.i, a, z, f: a * a * (land ? 1.4 : 1) * (friend(s, b) ? 1.6 : 1) * (pb && !o.p && G.mn.has(s, b, 't') ? 2.5 : 1), q: 0, v: 0, take: 0 }); up += o.v * a; all += o.v; }
      kind[b] = { w, e, from, r: up / (all || 1) }; }
    const KL = Object.values(kind); for (let k = 0; k < 6; k++) { if (k == 4) for (const b in kind) kind[b].w = Math.max(0, kind[b].w) + kind[b].e; ask.fill(0); for (const K of KL) { if (K.w < .01) continue; let t = 0; for (const q of K.from) t += left[q.i] * q.f; if (t <= 0) continue; for (const q of K.from) { q.q = K.w / Math.max(.3, q.a) * left[q.i] * q.f / t; ask[q.i] += q.q; } }
      for (const K of KL) for (const q of K.from) { if (!q.q) continue; const v = q.q * Math.min(1, left[q.i] / ask[q.i]); q.v += v; K.w -= v * q.a; q.q = 0; q.take = v; } for (const K of KL) for (const q of K.from) { if (q.take) left[q.i] = Math.max(0, left[q.i] - q.take); q.take = 0; } }
    for (const b in kind) for (const q of kind[b].from) if (q.v > .005) { const c = C.c[b][g], e = C.c[q.s][g], deal = isP(b) && !isP(q.s) && G.mn.has(q.s, b, 't') ? .85 : 1, pay = q.v * GOODS[g].price * x.p[g] * deal * (san(b) ? 2 : 1) * (rule('trade') ? .9 : 1); c.buy += q.v; c.got += q.v * q.a; c.paid += pay; e.sold += q.v; e.earn += pay * M.cut; got += q.v * q.a; C.t.push({ g, s: q.s, b, v: q.v, a: q.a, z: q.z }); if (q.z) { let z = q.z; for (let i = 0; z && i < 15; i++) { C.lane[z] = (C.lane[z] || 0) + q.v; z = (C.c[b].way[z] || [])[1]; } } }
    const wt = sum(Object.values(kind).map(K => K.w + .01)), all = sum(Object.values(sell)); reach = all * (sum(Object.values(kind).map(K => K.r * (K.w + .01))) / (wt || 1) || 1);
    C[g] = { D, S: all, got, reach: D ? reach : all, ratio: (D + 5) / ((D ? reach : all) + 5) }; }
  // what it means for each country, kept in the save because the other rules ask for it all the time
  x.n = {}; for (const n of L) { const c = C.c[n], r = g => c.need[g] > .01 ? clamp((c.made[g] + c[g].got + held(n, g) * 1.2) / c.need[g], 0, 1) : 1; if (!isP(n)) { const f = r('f'); if (f < .93) x.n[n] = { f: Math.round(f * 100) / 100 }; continue; }
    const all = c.made.o + c.o.got + Math.min(held(n, 'o') * .5, Math.max(0, c.need.o - c.made.o - c.o.got)), base = c.base, civ = clamp(c.civ > .01 ? (all - c.army) / c.civ : 1, 0, 1);
    x.n[n] = { o: Math.round((Math.max(c.made.o + c.o.got - c.civ, Math.min(c.made.o + c.o.got, c.army)) - base) * 100) / 100, q: civ, s: r('s'), f: r('f'), m: Math.round((sum(GK.map(g => c[g].earn)) - sum(GK.map(g => c[g].paid)) - G.output(n) * M.idle * (1 - civ)) * 100) / 100, b: Math.round((sum(GK.map(g => c[g].earn)) - sum(GK.map(g => c[g].paid))) * 100) / 100, need: { s: c.need.s, f: c.need.f } }; }
  return C; };
const now = () => { if (!C || CS != S()) calc(); return C; };
// Ten days of trade: fill or use the reserves, move the prices.
const step = () => { const x = X(), d = S().day;
  if (S().od) for (const m of S().od.m) { const e = { dust: [300, .35], flood: [200, .6], freeze: [200, .6], ash: [300, .55], storm: [120, .8], wave: [150, .75], fire: [150, .8], beasts: [150, .7] }[m.k]; if (e && !(x.h[m.id] && x.h[m.id][2] == m.d)) x.h[m.id] = [d + e[0], e[1], m.d]; } for (const k in x.h) if (x.h[k][0] <= d) delete x.h[k];
  calc(); for (const n of powers()) { const c = C.c[n], r = x.rs[n] ||= { s: c.need.s * 3, f: c.need.f * 3 }; for (const g of ['s', 'f']) r[g] = clamp(r[g] + (c.made[g] + c[g].got - c.need[g] - c[g].sold) / 3, 0, Math.max(r[g] * .97, cap(n, g))); }
  for (const g of GK) { const q = C[g].ratio; x.k[g] ??= q; x.k[g] += (q - x.k[g]) * .012; const t = clamp(Math.pow(q / x.k[g], 1.5), .45, 4.5); const was = x.p[g]; x.p[g] = Math.round((was + (t - was) * .22) * 1000) / 1000; tell(g, was); }
  if (d % 30 < 10) for (const g of GK) { const h = x.hi[g]; h.push(Math.round(x.p[g] * 100) / 100); if (h.length > 36) h.shift(); } };
// Why a price is high, in words.
const reason = g => { const x = X(), dry = Object.keys(x.h).filter(id => x.h[id][1] < .7), gate = Object.values(GATE).filter(([id]) => enemies(S().r[id].c).some(isP)), lost = C && sum(C.t.filter(t => t.g == g).map(t => t.v)) ? 1 - sum(C.t.filter(t => t.g == g).map(t => t.v * t.a)) / sum(C.t.filter(t => t.g == g).map(t => t.v)) : 0;
  if (g == 'o' && x.oil > S().day) return 'The oil countries are holding back.'; if (lost > .15) return `One ship in ${Math.max(2, Math.round(1 / lost))} doesn’t arrive.`; if (g == 'f' && dry.length) return `Harvests failed in ${dry.slice(0, 2).map(rn).join(' and ')}.`; if (C && C.fight.length > 1) return gate.length ? `War makes the seas and ${gate[0][1]} unsafe.` : 'The war takes all it can get.'; return Object.values(x.no).some(l => l.length) ? 'Some countries no longer trade with each other.' : 'Everybody wants it at once.'; };
const tell = (g, was) => { const x = X(), p = x.p[g], s = x.say[g] || 0; if (S().day < (G.t0 || 0) + 60) return; if (p > 1.5 && s < 1) { x.say[g] = 1; G.news(`${GOODS[g].name} costs ${Math.round((p - 1) * 100)}% more than usual. ${reason(g)}`, 'bad', []); } else if (p > 2.6 && s < 2) { x.say[g] = 2; const t = `The price of ${GOODS[g].name.toLowerCase()} is ${Math.round(p * 10) / 10} times what it was. ${reason(g)}`; G.news(t, 'bad', []); G.story(t); } else if (p < 1.15 && s > 0) { x.say[g] = 0; G.news(`${GOODS[g].name} is back to its usual price.`, 'good', []); } };

// ---------- refusing to trade ----------
const refuses = (a, b) => (X().no[a] || []).includes(b);
const ban = (a, b, why = '') => { if (a == b || refuses(a, b)) return false; (X().no[a] ||= []).push(b); G.addOp(b, a, -14); G.addTr(b, a, -5); if (!isP(b)) G.mn.warm(b, a, -15); G.news(`${The(a)} stopped all trade with ${the(b)}${why}.`, b == me() ? 'bad' : '', [a, b]); C = null; return true; };
const lift = (a, b) => { if (!refuses(a, b)) return false; X().no[a] = X().no[a].filter(x => x != b); if (!X().no[a].length) delete X().no[a]; G.addOp(b, a, 7); G.news(`${The(a)} trades with ${the(b)} again.`, b == me() ? 'good' : '', [a, b]); C = null; return true; };
// Share of what b buys that comes from a, for one good or for the one where it hurts most: [share, good]
const grip = (a, b) => { now(); let best = [0, null]; for (const g of GK) { const c = (C.c[b] || {})[g]; if (!c || !c.got) continue; const v = sum(C.t.filter(t => t.g == g && t.s == a && t.b == b).map(t => t.v * t.a)) / C.c[b].need[g]; if (v > best[0]) best = [v, g]; } return best; };
// What moves between two countries: [[good, amount, 1 if a sells]]
const between = (a, b) => { now(); return C.t.filter(t => t.s == a && t.b == b || t.s == b && t.b == a).map(t => [t.g, t.v * (t.b == a ? t.a : 1), t.s == a ? 1 : 0]).filter(x => x[1] >= .05); };
const short = n => { if (!isP(n)) return (X().n[n] || {}).f < .9 ? ['f'] : []; const q = X().n[n] || {}; return GK.filter(g => g == 'o' ? G.oil(n).r < .98 || q.q < .95 : q[g] < .97); };

// ---------- every month ----------
const month = () => { const x = X(), d = S().day; now();
  for (const a in x.no) { if (!alive(a)) { delete x.no[a]; continue; } x.no[a] = x.no[a].filter(alive); if (!x.no[a].length) delete x.no[a]; }
  for (const n of powers()) { const f = (x.n[n] || {}).f ?? 1; if (f < .97) { N(n).sta = clamp(N(n).sta - (1 - f) * M.hungerSta, 0, 100); if (n == me() && !(x.say.hun > d - 300)) { x.say.hun = d; G.news(`There is not enough food. You lose stability and get fewer recruits.`, 'bad', [n]); } }
    if (n == me() && (x.n[n] || {}).s < .9 && !(x.say.ste > d - 1500)) { x.say.ste = d; G.news(`Your factories are short of steel. Tanks, guns, ships and new factories cost more.`, 'bad', [n]); }
    if (n == me() || boss(n)) continue;
    for (const o of powers()) if (o != n && !atWar(n, o)) { const v = G.op(n, o); if (!refuses(n, o)) { if (v < -45 && S().ten > 32 && G.rnd() < .07) ban(n, o); } else if (v > -18 && G.rnd() < .15) lift(n, o); }
    // a hungry power without many scruples looks for oil by force
    if (!x.hun[n] && G.pol.gov(n) != 'dem' && POWERS[n].bold > .55 && yr() > 1938 && G.oil(n).r < .7 && Object.keys(x.no).some(a => refuses(a, n)) && enemies(n).filter(isP).length < 2 && G.rnd() < .06) { const t = Object.keys(S().n).filter(m => alive(m) && !isP(m) && !boss(m) && !allied(n, m) && !atWar(n, m) && sum(regs(m).map(id => RM[id].oil)) > 2).map(m => [m, Math.min(...regs(m).filter(id => RM[id].oil).map(id => G.dist(id, POWERS[n].cap)))]).sort((a, b) => a[1] - b[1])[0]; if (t && t[1] < 6500) { x.hun[n] = d; N(n).aims.push({ x: t[0], y: yr() + .2, w: .35, how: 'war' }); const s = `${The(n)} is running out of oil and looks at ${the(t[0])}.`; G.news(s, 'war', [n, t[0]]); G.story(s); } } }
  for (const m in x.n) if (!isP(m) && alive(m)) { const f = x.n[m].f; N(m).sta = clamp((N(m).sta ?? 60) - (1 - f) * 2, 0, 100); }
  // after 1958 the oil countries may act together
  if (yr() > 1958 && d - x.oil > 4400 && G.rnd() < .01) { const l = oilmen(); if (l.length > 3) { x.oil = d + 420; C = null; const t = `The oil countries cut their exports together, led by ${the(l[0])}.`; G.news(t, 'bad', [l[0]]); G.story(t); if (!S().q.length) G.stop({ k: 'event', id: 'mkoil', c: { m: l[0] } }); } }
  event(); };
const oilmen = () => G.mn.lesser().filter(m => G.mn.oilOf(m) > 0).sort((a, b) => G.mn.oilOf(b) - G.mn.oilOf(a));

// ---------- choices that turn up. Same format as in history.js ----------
const inf = (n, v) => N(n).inf = clamp(N(n).inf + v, 0, 150), EV = {
  mkfam: { who: 'm', on: () => { if (held(me(), 'f') < cap(me(), 'f') * .3 || short(me()).includes('f')) return null; const l = G.mn.lesser().filter(m => (X().n[m] || {}).f < .86 && !atWar(m, me()) && G.mn.feel(m, me()) > -40); return l.length ? { m: G.pick(l) } : null; }, show: c => [`${The(c.m)} is hungry`, '“The bakers open at four now, and the queue is there at three. You have grain. We have noticed.”', [['Send grain', 'A third of your food reserve. It becomes 22% more loyal, and steadier.'], ['Send grain, for a favour', 'A third of your food reserve, and you get 12 influence.'], ['Say you have none', 'It likes you less.']]], do: (n, c, i) => { const r = X().rs[n]; if (i < 2) { r.f *= .67; N(c.m).sta = clamp(N(c.m).sta + 12, 0, 100); } if (i == 0) { G.mn.warm(c.m, n, 22, 90); return `The first train of grain reached ${the(c.m)}.`; } if (i == 1) { inf(n, 12); return `${The(c.m)} eats, and owes you.`; } G.mn.warm(c.m, n, -8); return ''; } },
  mkask: { who: 'r', on: () => { now(); const n = me(), l = []; for (const r of powers()) if (r != n && !atWar(r, n) && G.op(r, n) > -15) for (const a of powers()) if (a != n && a != r && !refuses(n, a) && (atWar(r, a) || G.op(r, a) < -45) && between(n, a).some(t => t[2])) l.push({ r, a }); return l.length ? G.pick(l) : null; }, show: c => [`${The(c.r)} asks you to stop a trade`, `“Every ship you send to ${the(c.a)} comes back to us as shells. Close your ports to them.”`, [['Agree', `All your trade with ${the(c.a)} ends. ${The(c.r)} likes you more, ${the(c.a)} less.`], ['Agree, for a price', 'The same, and you get 10 influence. They are less grateful.'], ['Trade is trade', `${The(c.r)} likes you less.`]]], do: (n, c, i) => { if (i == 2) { G.addOp(c.r, n, -10); return ''; } ban(n, c.a); G.addOp(c.r, n, i ? 6 : 18); G.addTr(c.r, n, i ? 0 : 6); if (i) inf(n, 10); return ''; } },
  mkoil: { who: 'm', on: () => null, show: c => ['The taps are closed', `“For fifty years you set the price of our oil. We have bought a calculator.” ${The(c.m)} and the other oil countries sell a third of what they did.`, [['Win them over', 'Costs 25 influence. They open the taps again for everyone.'], ['Save fuel at home', 'Costs 6 stability. Your fuel stores are filled first.'], ['Wait it out', 'Oil stays dear for about a year.']]], off: (c, i) => i == 0 && N(me()).inf < 25, do: (n, c, i) => { if (i == 0) { inf(n, -25); X().oil = S().day; C = null; for (const m of oilmen()) G.mn.warm(m, n, 6, 90); return 'The tankers are loading again. The papers call it your doing.'; } if (i == 1) { N(n).sta = clamp(N(n).sta - 6, 0, 100); N(n).fs = G.bl.tank(n); return 'Sundays are quiet, and the tanks are full.'; } return ''; } } };
for (const id in EV) G.hi.EV[id] = { when: () => null, ...EV[id] };
const event = () => { const x = X(), d = S().day; if (d - x.ev < 420 || S().q.length || boss(me()) || S().over || G.rnd() > .12) return; for (const id of G.rnd() < .5 ? ['mkfam', 'mkask'] : ['mkask', 'mkfam']) { const c = EV[id].on(); if (c) { x.ev = d; G.stop({ k: 'event', id, c }); return; } } };

// ---------- joining the other rules ----------
const on = n => S() && S().mk && S().mk.n[n];
const oil0 = G.mn.oil; G.mn.oil = n => oil0(n) + (!raw && on(n) ? S().mk.n[n].o || 0 : 0);
const inc0 = G.mn.inc; G.mn.inc = n => inc0(n) + (on(n) ? S().mk.n[n].m || 0 : 0);
const steel = (n, i) => on(n) && S().mk.n[n].s < 1 ? 1 + M.steelHurt * (1 - S().mk.n[n].s) * M.heavy[i] : 1, cost0 = G.te.cost; G.te.cost = (n, i) => cost0(n, i) * steel(n, i);
const men0 = G.pol.men; G.pol.men = n => men0(n) * (on(n) && S().mk.n[n].f < 1 ? 1 - M.hungerMen * (1 - S().mk.n[n].f) : 1);
const tick0 = G.su.tick; G.su.tick = () => { tick0(); if (S().day % 10 == 8 || !S().mk) step(); };
const month0 = G.mn.month; G.mn.month = () => { month0(); if (!S().over) month(); };
const about0 = G.sm.MO.trade.d; G.sm.MO.trade.d = m => about0(m) + ' Goods cost a tenth less, and nobody may refuse to trade.';
(G.drops ||= []).push(() => { C = null; }); // mindview.js: the world changed without the rules being called
return { base, X, now, calc, step, count: n => now().c[n], policy, minister, set: (g, p) => { X().pol[g] = p; C = null; calc(); }, cap, held, short, ban, lift, refuses, grip, between, danger: (n, z) => { now(); return danger(n, z); }, shut, GATE, reason: g => { now(); return reason(g); }, price: g => X().p[g], money: n => on(n) ? S().mk.n[n].b || 0 : 0, idle: n => on(n) && isP(n) ? M.idle * (1 - (S().mk.n[n].q ?? 1)) : 0, steel, EV, GK,
  hurt: (id, days, f) => { X().h[id] = [S().day + days, f, S().day]; } }; // for other parts: a region's harvest drops to f for some days
})();
