// Puts a world (worlds.js) and a country into the game, so that a game can begin in another year, as a lesser nation, or as a country the player made.
/* Load after spies.js and before mapview.js. It works by changing the tables the other files read (MAP.R, POWERS, MINORS, GOV36, OPINIONS, CLAIMS, TREATIES36, ROADS, SMALL ...)
   just before a game begins or loads, and putting the 1936 tables back first. What was chosen is kept in S.cast: { w: world, me, own }. A save without it is a 1936 game of one of the nine.
   S.cast.v is the version of the later years' content (none = the first one, kept as it was for saves that began with it), S.cast.k the number their surprises are drawn from.
   G.fresh(who, seed, { w: 2000, own: {...} }) begins such a game. G.t0 is the day the world begins on (0 for 1936). */
'use strict';
G.cast = (() => {
const { RM, PID, N, clamp, sum } = G, S = () => G.S, AL = G.alt, HI = G.hi, POL = G.pol, CARDS = HI.CARDS, copy = o => structuredClone(o), yr = () => G.year();
const swap = (to, from) => { for (const k in to) delete to[k]; Object.assign(to, from); };
const hash = t => { let h = 7; for (const c of t) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h >>> 0; }, pick = (a, t) => a[hash(t) % a.length];
// ---- the 1936 tables, kept so that every game starts from them ----
const TABS = { POWERS, MINORS, GOV36, SUPPORT, OPINIONS, CLAIMS, WHO: G.ru.WHO, BASE: AL.BASE, NEWN }, O = { reg: MAP.R.map(r => [r.o, r.name, r.ind, r.mp, r.oil]), pid: PID.slice(), tre: TREATIES36.slice(), roads: { ...ROADS }, sides: { ...SIDES }, small: { ...SMALL }, lines: { ...LINES }, cards: Object.entries(CARDS), road: { ...AL.ROAD }, own: { ...(G.dec ? G.dec.OWN : {}) } };
for (const k in TABS) O[k] = copy(TABS[k]);
let now = { w: 1936, me: null }, W = WORLDS[1936], lesser = null; const nine = n => O.pid.includes(n);
// Industry a region may reach grows with time. This is the same rule as in sim.js.
const room = y => Math.max(1, 1 + (y - 1945) / 45);

// ---- strengths and weaknesses ----
const mixMods = l => { const m = {}; for (const x of l) for (const k in x) m[k] = Array.isArray(x[k]) ? x[k].map((v, i) => Math.round(v * ((m[k] || [])[i] ?? 1) * 1000) / 1000) : typeof x[k] == 'object' ? { ...m[k], ...x[k] } : k == 'mp' || k == 'home' || k == 'tension' || k == 'spd' ? (m[k] || 1) * x[k] : x[k]; return m; };
const gifts = (ps, ms) => { const l = ps.map(k => GIFTS.plus[k]).concat(ms.map(k => GIFTS.minus[k])), b = {}; let s, navy = 0; for (const g of l) { for (const k in g[3] || {}) k == 'navy' ? navy += g[3][k] : b[k] = k == 'oil' || k == 'shield' ? (b[k] || 0) + g[3][k] : (b[k] || 1) * g[3][k]; if (g[4]) s = g[4]; } return { plus: ps.map(k => GIFTS.plus[k].slice(0, 2)), minus: ms.map(k => GIFTS.minus[k].slice(0, 2)), m: mixMods(l.map(g => g[2] || {})), b, s, navy }; };
// Strengths for a country nobody wrote any for, read from its land.
const fromLand = n => { const rs = MAP.R.filter(r => r.o == n), t = rs.map(r => r.t), ind = sum(rs.map(r => r.ind)), mp = sum(rs.map(r => r.mp)), has = x => t.includes(x), P = [], M = [];
  if (has('mountain') || has('hills')) P.push('rock'); if (rs.every(r => !r.n.length)) P.push('sea'); if (rs.some(r => r.oil)) P.push('oil'); if (mp > 3.5) P.push('people'); if (rs.some(r => r.s.length)) P.push('sea'); P.push(pick(['words', 'guard', 'calm'], n), 'works');
  if (mp < 1.6) M.push('few'); if (!rs.some(r => r.oil)) M.push('dry'); if (has('desert') || has('jungle')) M.push('slow'); M.push(ind < 1 ? 'poor' : 'shy', 'dear'); return gifts([...new Set(P)].slice(0, 2), [...new Set(M)].slice(0, 2)); };
const TINTS = ['#c98f52', '#5fa49c', '#a5627f', '#7f86c4', '#b3a24d', '#809f70', '#c4755f', '#5f90b3', '#a072b3', '#98955f', '#57a470', '#b56f96'];
const leaderOf = (n, g, women) => { const p = G.ru.PEOPLE[G.ru.WHO[n]] || G.ru.PEOPLE.en, f = women ?? hash(n + W.id) % 100 < [6, 10, 30, 45][[1936, 1950, 2000, 2040].indexOf(W.id)], l0 = pick(p.l.filter(x => !x.includes('-')), n + 'l' + W.id), a = pick((f ? p.f : p.m).filter(x => !x.includes('-')), n + 'm' + W.id), l = f && p.fem ? p.fem(l0) : l0; return { t: { dem: pick(['President', 'Prime Minister'], n), com: f ? 'Chairwoman' : 'Chairman', fas: 'Leader', aut: 'General', mon: f ? 'Queen' : 'King' }[g], n: p.first ? l + ' ' + a : a + ' ' + l, f }; };

// ---- turning a lesser nation into a full power ----
const FLOOR = { 1936: 4.5, 1950: 14, 2000: 34, 2040: 60 };
const raise = (n, own) => { const m = MINORS[n], X = own ? { ...gifts(own.plus, own.minus), adj: own.adj, color: own.color } : NATIONS[n] || fromLand(n), rs = MAP.R.filter(r => r.o == n).map(r => r.id).sort((a, b) => RM[b].ind + RM[b].mp - RM[a].ind - RM[a].mp), g = GOV36[n] || 'dem', L = leaderOf(n, g), sea = rs.some(id => RM[id].s.length), was = sum(rs.map(id => RM[id].ind)), y = [1936, 1950, 2000, 2040].indexOf(W.id);
  const size = was * [1, 1.6, 5, 8][y] , hard = was < .35 ? 'Nearly impossible' : was < 1.4 ? 'Very hard' : was < 3 ? 'Hard' : 'Medium', i = Math.max([7, 12, 14, 13][y], Math.round(m[1] * [1.5, 1.5, 1.4, 1.4][y]));
  return { name: m[0], adj: X.adj || O.POWERS[n]?.adj || m[0], color: X.color || pick(TINTS, n), leader: `${L.t} ${L.n}`, cap: own ? own.regs[0] : rs[0], level: own ? 'Your own country' : hard, core: rs.slice(), falls: .9, navy: Math.round((sea ? [1.5, 2, 3.5, 5][y] : 0) + (X.navy || 0)), honour: .7, bold: .2, infl: 1, mp: 70 + Math.round(sum(rs.map(id => RM[id].mp)) * 12), mil: [i, [0, 1, 3, 5][y] + (size > 2 ? 1 : 0), Math.max(1, m[2]), [1, 2, 4, 7][y]].map((v, k) => v + ((!y && X.mil || [])[k] || 0)), make: [3, 1, 1, 1, 4, sea ? 1 : 0], plus: X.plus, minus: X.minus, mods: copy(X.m || {}), aims: [], buff: { ...X.b }, sta: X.s, tip: X.tip || 'You are small. Find out what the big ones want, and never have two enemies at once.', up: 1 }; };
// Spreads an army over the home regions: tanks and planes at the capital and the industry, infantry along the borders.
const spread = (n, P) => { const home = P.core.filter(id => RM[id].o == n), far = MAP.R.filter(r => r.o == n && !home.includes(r.id)).map(r => r.id), A = {}, w = id => (id == P.cap ? 2 : 1) + Math.min(3, RM[id].n.filter(x => RM[x].o != n).length) * .6 + Math.min(2, RM[id].ind * .1); for (const id of home.concat(far)) A[id] = [0, 0, 0, 0]; let inf = P.mil[0]; for (const id of far) if (inf > home.length * 2) { const k = Math.min(1 + (RM[id].mp > 1 ? 1 : 0), inf); A[id][0] = k; inf -= k; }
  P.mil.forEach((v, i) => { v = i ? v : inf; for (let k = 0; k < v; k++) { const id = home.slice().sort((a, b) => A[a][i] / w(a) - A[b][i] / w(b))[0]; A[id][i]++; } }); for (const id in A) if (!sum(A[id])) delete A[id]; return A; };

// ---- paths and cards ----
const wipe = () => { for (const id in CARDS) delete CARDS[id]; for (const id in AL.ROAD) delete AL.ROAD[id]; };
const late = (r, base) => ({ ...r, s: r.s.map(([t, e, m, o = {}], i) => { const q = { ...o }; if (q.y) q.y += base; if (q.y2) q.y2 += base; else if (!i) q.y2 = base + 22; return [t, e, m, q]; }) });
const named = (n, r) => ({ ...r, s: r.s.map(([t, e, m, o = {}]) => { if (!o.lead || o.lead.includes('|')) return [t, e, m, o]; const L = leaderOf(n + r.id, e.gov || 'dem', /woman/.test(o.lead)); const p = G.ru.WHO[n]; G.ru.WHO[n + r.id] = p; const q = leaderOf(n + r.id, e.gov || 'dem', /woman/.test(o.lead)); delete G.ru.WHO[n + r.id]; return [t, e, m, { ...o, lead: `${o.lead}|${q.n}${q.f && L ? '|f' : ''}` }]; }) });
// A road of a small country, rewritten for a player: what ran by itself becomes a card with the same effect.
const grown = (n, r, i) => { const g = (r.s.find(s => s[2].gov) || [0, 0, {}])[2].gov || ''; return { id: 'l' + i, name: r.name, g, odds: Math.min(25, r.odds), s: r.s.map(([t, , e, mo], j) => { const q = {}; for (const k in e) { const v = e[k]; if (k == 'arm') q.troops = [v[0], 0, v[1], 0]; else if (k == 'wild') { q.cause = v; } else if (k == 'takes') q.join = v; else if (k == 'infect') q.spread = [1.5, 8]; else if (k != 'pace') q[k] = v; } if (!Object.keys(q).length) q.sta = 5; return [t, q, Math.max(5, mo), j ? {} : { y: Math.ceil(r.from[0]), y2: Math.ceil(r.from[1]) }]; }) }; };
const KEEP = { 1936: null, 1950: ['SWI', 'BRA', 'TUR', 'ARG', 'ETH', 'MEX', 'SWE', 'GRE', 'IRL', 'TIB', 'MON', 'PER', 'SIA'], 2000: ['SWI', 'ARG', 'MEX', 'SWE', 'MON', 'SIA'], 2040: ['SWI', 'ARG', 'MON', 'SIA'] };
// Old roads may name a country that is gone by now, or one at war today: those are left out.
const tame = s => s[2].wild ? [s[0], s[1], { ...s[2], wild: s[2].wild.filter(m => MAP.R.some(r => r.o == m) && !(W.quiet || []).includes(m)) }, ...s.slice(3)] : s;
const smallFor = m => { const l = O.small[m]; if (W.id == 1936) return l || null; const more = (MORE('small')[m] || []).map(([name, a, b, odds, s]) => ({ name, from: [W.id + a, W.id + b], odds, s })), old = l && KEEP[W.id].includes(m) ? l.map(r => ({ ...r, from: [W.id + 1 + Math.max(0, r.from[0] - 1936), W.id + 30], s: now.v >= 2 ? r.s.map(tame) : r.s })) : []; return old.length + more.length ? old.concat(more) : null; };
// Version 2 of the later years (S.cast.v): every power gets wilder roads of its own, two of the shared roads, its own odd friendship, more small roads, and surprises drawn for this game (S.cast.k).
const MORE = k => now.v >= 2 && (ERAS.more[k] || {})[W.id] || {}, second = n => (MORE('roads')[n] || []).map(([id, name, g, odds, , s]) => ({ id, name, g, odds, s }));
const rich = (n, E) => { const own = (E[n] || []).map((r, i) => i ? r : { ...r, real: 1 }), got = own.concat(second(n)), few = E.all.filter(r => !got.some(q => q.id == r.id)).sort((a, b) => hash(n + a.id + W.id) % 997 - hash(n + b.id + W.id) % 997).slice(0, 2); return got.concat(few); };
const sayFor = (n, r, i) => { const m = now.v >= 2 && (MORE('roads')[n] || []).find(q => q[0] == r.id && q[1] == r.name); return m ? m[4] : now.v >= 2 && (MORE('say')[r.id] || ERAS.more.say.small[r.id]) || SAY[(hash(n) + i) % SAY.length]; };
const roll = (n, id) => { const h = Math.imul(hash(n + id) ^ (now.k || 0), 2654435761 | 0); return ((h ^ h >>> 13) >>> 0) % 1000 / 10; };
const SAY = [['Posters in every street', { sta: 6, slow: [.97, 2] }], ['A song for the new age', { inf: 6, sta: 3 }], ['A congress in the capital', { all: 3, sta: -4 }], ['Free seeds and big promises', { men: 20, ind: 1 }]];
const paths = () => {
  wipe(); const keep = {}; for (const [id, c] of O.cards) { const r = O.road[id]; if (r) { if (W.id != 1936 || !POWERS[r[0]] || !nine(r[0])) continue; AL.ROAD[id] = r; } else if (W.id >= 2000 && /^(us|su)_/.test(id)) continue; CARDS[id] = c; }
  swap(ROADS, W.id == 1936 ? O.roads : {}); swap(SIDES, W.id == 1936 ? O.sides : {}); swap(SMALL, {}); const OW = G.dec ? G.dec.OWN : {}; swap(OW, O.own);
  for (const m in MINORS) { const l = smallFor(m); if (l) SMALL[m] = l; }
  const E = ERAS[W.id] || {}; for (const n of PID) { if (W.id == 1936 && nine(n)) continue; const old = smallFor(n) || [], big = E[n] || E.all && !POWERS[n].up, far = PID.filter(p => p != n).sort((a, b) => G.dist(POWERS[b].cap, POWERS[n].cap) - G.dist(POWERS[a].cap, POWERS[n].cap))[hash(n) % 3], put = e => JSON.parse(JSON.stringify(e).replaceAll('"X"', `"${far}"`));
    const sd = big && MORE('sides')[n]; const l = big ? (now.v >= 2 ? rich(n, E) : (E[n] || []).concat(E.all)).map(r => late(r, W.id)) : old.map((r, i) => grown(n, r, i)).concat(ERAS.small.map(r => late(r, W.id))); ROADS[n] = l.map(r => named(n, r)); SIDES[n] = late(sd ? { id: sd[0], name: sd[1], odds: sd[2], s: sd[3] } : { ...ERAS.side, s: put(ERAS.side.s) }, W.id);
    for (const r of ROADS[n]) AL.make(n, r, 0); AL.make(n, SIDES[n], 1); OW[n] = {}; ROADS[n].forEach((r, i) => OW[n][r.id] = sayFor(n, r, i)); }
  for (const id in MORE('turns')) { const [who, t, e, m, y, odds, rep] = MORE('turns')[id]; if (who && !POWERS[who]) continue; CARDS[id] = { ...(who ? { who } : {}), t, m, ...(rep ? { rep } : {}), get d() { return AL.words(who || S().me, e); }, when: n => { const a = W.id + y + roll(n, id + 'y') / 20; return yr() >= a && (rep || yr() < a + 15) && roll(n, id) < odds * ({ real: .3, wild: 1.6 }[AL.mood()] || 1) && 'Nobody saw this coming'; }, do: n => AL.run(n, e) }; }
  if (lesser) for (const id in ERAS.cards) { const [t, e, m, rep, y] = ERAS.cards[id]; CARDS[id] = { who: lesser, t, m, ...(rep ? { rep } : {}), get d() { return AL.words(lesser, e); }, when: () => yr() >= W.id + y && (id != 'ln_big' || G.strength(lesser) > sum(G.powers().map(G.strength)) / G.powers().length && 'You have caught up with the great powers'), do: n => AL.run(n, e) }; } };

// ---- setting the stage ----
const clean = (t, max = 22) => String(t || '').normalize('NFC').replace(/[^\p{L}\p{M}\d '’.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max);
const set = c => {
  now = { w: WORLDS[c.w] ? +c.w : 1936, me: c.me || null, ...(c.own ? { own: c.own } : {}), ...(c.v ? { v: c.v, k: c.k } : {}) }; W = WORLDS[now.w]; lesser = null; G.t0 = W.day; const A = {};
  MAP.R.forEach((r, i) => { [r.o, r.name, r.ind, r.mp, r.oil] = O.reg[i]; }); for (const k in TABS) swap(TABS[k], copy(O[k])); PID.length = 0; PID.push(...O.pid); TREATIES36.length = 0; TREATIES36.push(...(W.treaties || O.tre)); swap(LINES, O.lines); for (const k in MORELINES) LINES[k] = MORELINES[k];
  for (const id in W.own || {}) RM[id].o = W.own[id]; for (const id in W.names || {}) RM[id].name = W.names[id]; for (const n in W.new || {}) { G.ru.WHO[n] = W.new[n][2]; GOV36[n] = W.new[n][1]; }
  const own = now.own; if (own) { own.regs = own.regs.filter(id => RM[id]); if (!own.regs.length) own.regs = ['ICE']; const was = RM[own.regs[0]].o; G.ru.WHO.OWN = G.ru.WHO[was] || 'en'; GOV36.OWN = own.gov; for (const id of own.regs) RM[id].o = 'OWN'; }
  // lesser nations: the ones that hold land in this world
  const held = new Set(MAP.R.map(r => r.o)); if (W.id != 1936) { swap(OPINIONS, W.op); swap(CLAIMS, {}); for (const n in SUPPORT) delete SUPPORT[n]; }
  for (const n of held) { if (POWERS[n]) continue; const d = (W.minor || {})[n]; if (n == 'OWN') MINORS.OWN = [own.name, 6, 1]; else if (d) { MINORS[n] = d.slice(0, 3); GOV36[n] = d[3]; } else if (!MINORS[n]) MINORS[n] = NEWN[n] ? [NEWN[n][0], 3, 0] : [(W.new || {})[n] ? W.new[n][0] : n, 3, 0]; if (!GOV36[n]) GOV36[n] = (NEWN[n] || [0, 0, 'aut'])[2]; }
  for (const n in MINORS) if (!held.has(n)) delete MINORS[n];
  // industry of this world
  const mul = 1.5 * room(W.id), lands = n => MAP.R.filter(r => r.o == n); if (W.id != 1936) for (const n of held) { const d = (W.minor || {})[n], p = (W.power || {})[n], l = lands(n), t = sum(l.map(r => r.ind)) || 1e-9, all = p && p.ind || d && d[4] || t * W.grow; for (const r of l) A[r.id] = Math.round((l.length > 1 || t > .01 ? r.ind / t : 1) * all * 100) / 100; }
  if (W.id != 1936) for (const r of MAP.R) r.oil = (W.oil || {})[r.id] ?? r.oil;
  // great powers of this world, then the player's country
  const lift = (n, x) => { POWERS[n] = { ...raise(n, x) }; delete MINORS[n]; PID.push(n); };
  for (const n of W.add || []) if (held.has(n)) lift(n);
  for (const n in W.power || {}) { const p = W.power[n], P = POWERS[n]; if (!P) continue; Object.assign(P, { aims: [], up: 0 }, copy(p)); P.buff = { ...P.buff }; if (p.gov) GOV36[n] = p.gov; if (p.sup) SUPPORT[n] = p.sup; if (!P.core.every(id => RM[id].o == n)) P.core = P.core.filter(id => RM[id].o == n); for (const id in p.oil || {}) RM[id].oil = p.oil[id]; }
  if (now.me && !POWERS[now.me] && MINORS[now.me]) { const n = now.me; lesser = n; lift(n, own); const l = lands(n), P = POWERS[n], t = sum(l.map(r => A[r.id] ?? r.ind)), want = own ? clamp(t * 1.3, FLOOR[W.id] * 1.5, FLOOR[W.id] * 3.5) : Math.max(t * (t > FLOOR[W.id] * 2 ? 1.1 : 1.6), FLOOR[W.id]), mp = sum(l.map(r => r.mp)), men = Math.max(mp * 1.4, 6); for (const r of l) { const q = ((A[r.id] ?? r.ind) + t * .05 + .01) / (t * (1 + .05 * l.length) + .01 * l.length); A[r.id] = Math.round(want * q * 100) / 100; r.mp = Math.round((mp ? r.mp / mp : 1 / l.length) * men * 10) / 10; if (W.id == 1936) r.ind = A[r.id]; }
    for (const p of PID) POWERS[p].aims = POWERS[p].aims.map(a => a[0] == n && a[3] == 'court' ? [n, a[1] + .5, a[2] * .7, 'war'] : a); }
  if (own) for (const n of PID) if (n != 'OWN') { const P = POWERS[n]; P.core = P.core.filter(id => RM[id].o == n); P.army = Object.fromEntries(Object.entries(P.army || {}).filter(x => RM[x[0]].o == n)); }
  if (W.id != 1936) for (const r of MAP.R) r.ind = Math.round((A[r.id] ?? r.ind) / mul * 100) / 100;
  for (const n of PID) { const P = POWERS[n]; if (P.mil && (W.id != 1936 || P.up)) P.army = spread(n, P); }
  // units only the cast may build
  const tpl = { _guard: 0, _armour: 0, _sky: 0, _guns: 0 }; for (const n of PID) if (!LINES[n]) { const k = own && n == 'OWN' && tpl[own.line] !== undefined ? own.line : '_guard'; LINES[n] = MORELINES[k]; tpl[k] = n; } for (const k in tpl) for (const v of MORELINES[k]) TYPES[v[0]].of = tpl[k] || '-'; if (G.te.KC) for (const k in G.te.KC) delete G.te.KC[k];
  if (W.id != 1936) for (const k in OPINIONS) if (!k.split('-').every(n => POWERS[n] || MINORS[n])) delete OPINIONS[k]; if (own) for (let i = TREATIES36.length; i--;) if (!TREATIES36[i].slice(0, 2).every(n => POWERS[n] || MINORS[n])) TREATIES36.splice(i, 1);
  for (const k in AL.BASE) delete AL.BASE[k]; for (const n in POWERS) AL.BASE[n] = [POWERS[n].name, POWERS[n].adj]; for (const n in MINORS) AL.BASE[n] = [MINORS[n][0]];
  now.ind = A; paths(); return now; };
const THE = /^(EGR|NOU|CAS|EAF)$/, art0 = globalThis.ARTICLE; globalThis.ARTICLE = n => { const a = art0(n); if (a != null) return a; if (n == 'SOV' && W.id >= 2000 || n == 'EGR' || n == 'NZD') return false; if (n == 'AUL' || n == 'PRU' || n == 'ARA') return /Union|Federation|Emirates|States/.test(G.nm(n)); return THE.test(n) && /Union|Federation|Republics/.test(G.nm(n)) ? true : null; };

// ---- after the game has dealt its own cards: armies of steel, ships, inventions, rulers and old friendships of this year ----
const after = s => {
  const H = s.hi, late = W.day > 0, y = [1936, 1950, 2000, 2040].indexOf(W.id); s.cast = { w: now.w, me: now.me, ...(now.own ? { own: now.own } : {}), ...(late && now.v ? { v: now.v, k: now.k } : {}) }; if (!late && !lesser) { delete s.cast; return; }
  for (const id in now.ind) s.r[id].ind = now.ind[id];
  if (late) { s.ten = W.ten; H.awake = 1; if (W.big) H.big = W.big; for (const n in s.n) { const r = s.n[n].r; if (r && POWERS[n]) { r.d = s.day - 150 - hash(n) % 1100; r.b = W.id - 46 - hash(r.n) % 18; } } if (W.cold) H.cold = { a: W.cold[0], b: W.cold[1], d: s.day - 900 }; if (N('CHN')) N('CHN').united = 1; for (const m in W.minor) { const b = W.minor[m][5]; if (b && s.n[m] && !POWERS[m]) { s.n[m].pup = b; s.n[m].loy = { [b]: 60 }; } } }
  const top = Math.max(...PID.map(n => sum(G.regs(n).map(id => s.r[id].ind))));
  for (const n of PID) { const P = POWERS[n], k = s.n[n]; if (!late && !P.up) continue; if (P.sta) k.sta = P.sta; for (const b in P.buff || {}) b == 'shield' ? HI.buff(n, 'shield', 1, P.buff[b]) : P.buff[b] && P.buff[b] != 1 && HI.buff(n, b, P.buff[b]);
    for (const id of P.done || []) { HI.P(n).done[id] = s.day - 4000; if (id == 'shield') HI.buff(n, 'shield', 1, 25); if (id == 'moon') H.moon = n; }
    if (late) { const weak = sum(G.regs(n).map(id => s.r[id].ind)) < top * .16, t = k.te; if (weak) for (const x of TECH) if (x.y > W.id - 4) delete t.done[x.id]; if (P.pj) { t.pj = P.pj; t.done.life = 1; } delete t.st; delete t.ok; }
    s.nv.f = s.nv.f.filter(f => f.n != n); k.nvs = 0; k.navy = Object.keys(G.nv.coast(n)).length ? P.navy : 0; G.nv.sync(n); for (let i = 0; i < 4 && k.navy < P.navy * .93 && k.navy; i++) { k.navy = P.navy; G.nv.sync(n); } for (const f of s.nv.f) if (f.n == n && !G.nv.count(f)) f.gone = 1; s.nv.f = s.nv.f.filter(f => !f.gone);
    if (late) { const L = G.bl.max(), put = (id, b, v) => { const q = s.r[id].b ||= {}; q[b] = Math.max(q[b] || 0, Math.min(L, v)); }, big = G.regs(n).filter(id => G.isCore(id, n)).sort((a, b) => s.r[b].ind - s.r[a].ind); big.forEach((id, i) => { put(id, 'rail', 1 + y); if (i < 4) { put(id, 'plant', y); put(id, 'aa', y); } if (i < 2) { put(id, 'air', y); put(id, 'lab', y); } }); const c = big.find(id => RM[id].s.length); if (c) put(c, 'port', 1 + y); } }
  if (late && s.nk) for (const n of PID) if (HI.P(n).done.shield != null) s.nk.n[n] = { d: s.day - 4000, w: y * 2 };
  G.te.settle(); if (lesser) { const k = s.n[lesser]; k.inf = 45; if (!POWERS[lesser].core.length) POWERS[lesser].core = G.regs(lesser); }
  if (W.id >= 2000 && G.sp) { G.sp.of(s.me); const x = s.sp, g = W.id >= 2040 ? 3 : 2; if (x) { x.first = 'USA'; x.fly = {}; for (const [n, aims] of [['USA', ['MOW', 'PEK', 'PAL']], ['SOV', ['NYC', 'PAR']], ['CHN', ['TOK']], ['FRA', ['EGY']]].concat(W.id >= 2040 ? [['IND', ['PEK']], ['NOU', ['ARK']]] : [])) if (s.n[n]) { x.fly[n] = 1; for (const aim of aims) x.sat.push({ i: ++x.id, n, g: n == 'USA' || W.id >= 2040 ? g : 1, aim, d: s.day, e: s.day + 1100 + hash(n + aim) % 1400 }); } } }
  G.tidy(); if (G.su && G.su.fresh) G.su.fresh(); if (late) { s.log = []; G.news(W.news, 'leak', []); G.story(W.news); } if (lesser) G.story(`${G.The(lesser)} steps onto the world stage.`); };

// ---- joining the game ----
const fresh0 = G.fresh, load0 = G.load; G.fresh = (p, seed, o = {}) => { set({ w: o.w || 1936, me: p, own: o.own, v: 2, k: hash(`${seed ?? Math.random()}${p}`) }); const s = fresh0(p, seed), on = G.onNews; G.onNews = (...a) => { if (on && a[0] == W.news) on(...a); }; try { after(s); } finally { G.onNews = on; } return s; };
G.load = o => { set(o.cast || { w: 1936, me: o.me }); return load0(o); };
// The computer makes no war plans between these pairs, so that no game repeats a real quarrel of today.
const YOUNG = { 1936: 0, 1950: 900, 2000: 1700, 2040: 1300 }; G.calm = (a, b) => W.day > 0 && (S().day < W.day + YOUNG[W.id] || (W.quiet || []).includes(b) || (W.calm || []).some(([x, y]) => x == a && y == b || x == b && y == a));
const month0 = HI.month; HI.month = m => { month0(m); if (W.day) for (const a of PID) { const k = S().n[a]; if (k && k.aims && a != S().me) for (const x of k.aims) if (x.auto && !x.off && G.calm(a, x.x) && !G.atWar(a, x.x)) x.off = true; } };
// Effects written for small countries also make sense when one of them is a power.
const FX = AL.FX, lean0 = FX.lean, wild0 = FX.wild; FX.lean = [(n, v) => { lean0[0](n, v); for (const m in v) if (G.isP(m) && G.alive(m)) { G.addOp(m, n, v[m] * .5); } }, v => { const a = Object.fromEntries(Object.entries(v).filter(x => !G.isP(x[0]))), b = Object.fromEntries(Object.entries(v).filter(x => G.isP(x[0]))); return [lean0[1](a), Object.keys(b).length ? FX.like[1](b) : ''].filter(Boolean).join(', '); }];
FX.wild = [(n, v) => { if (Array.isArray(v)) return wild0[0](n, v); const a = Object.fromEntries(Object.entries(v).filter(x => !G.isP(x[0]))); wild0[0](n, a); }, wild0[1]];
FX.unite = [(n, m) => { if (!G.alive(m) || G.isP(m)) return ''; N(m).pup = null; FX.join[0](n, [m]); }, m => G.alive(m) || !S() ? `${G.the(m)} joins your country without a fight` : ''];
for (const y in ERAS.more.sides) for (const n in ERAS.more.sides[y]) for (const q of ERAS.more.sides[y][n][3]) for (const m of q[1].ally || []) AL.COND['al' + m] = p => G.alive(m) && G.allied(p, m) && `Your friendship with ${G.the(m)} lasts`;
AL.COND.egrfree = n => G.alive('EGR') && !G.atWar(n, 'EGR') && (!G.boss('EGR') || G.boss('EGR') != S().me && (yr() > 1988 || G.op(G.boss('EGR'), n) > 8)) && 'The border guards look away';
// Countries a player can lead in the world that is set: [great powers, lesser nations], the written ones first.
const list = w => { const c = { ...now }; set({ w }); const pow = PID.slice(), low = Object.keys(MINORS).filter(n => !((W.minor || {})[n] || [])[5]).sort((a, b) => !!NATIONS[b] - !!NATIONS[a] || G.nm(a).localeCompare(G.nm(b))).map(n => n); set(c); return [pow, low]; };
return { set, list, clean, gifts, leaderOf, get now() { return now; }, get world() { return W; }, get lesser() { return lesser; }, nine, O };
})();
