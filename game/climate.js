// A changing climate: smoke from industry slowly warms the world, the sea rises, and summits argue about who pays.
/* Load after faith.js (and econ.js), before book.js. Everything is saved in S.cl, old saves get it by themselves. It uses no dice of the game: what looks random follows from the seed.
   It joins the other rules by wrapping POL.eff (industry of a region), G.te.eff (oil need), G.gl.month (time) and G.sm (motions). Costs are money and go through the budget in econ.js.
   Before about 1965 nobody notices anything and nothing changes. */
'use strict';
globalThis.CLIMATE = { // all the numbers to tune
  smoke: 8.1e-6,                                        // degrees a year for one unit of industry without any clean energy
  temp: [[1800, 0], [1936, .2], [1950, .27], [2000, .8], [2040, 1.9], [2100, 3.4]], sea: [[1900, 0], [1936, .05], [2000, .18], [2040, .45], [2100, 1.3]], // where a game that starts or is loaded in that year begins
  rise: [.0045, .001], heal: .0008,                     // meters a year for each degree, and for each degree squared. heal: share of the warming that fades each year
  wake: [.45, 1960], talk: .6,                          // warming and year at which people notice, and at which summits talk about it
  from: .4, heat: .025, cold: .5, top: .35,             // industry lost to heat: above this warming, how much, how far cold lands gain, the most
  drown: .5, deep: 1.2, free: .2,                       // most of a low region's industry the sea takes, meters for most of that, meters nobody feels
  plan: [0, .005, .012], aim: [.35, .75, 1], speed: [.012, .025, .045], oil: .3, kept: .4, // clean energy: share of GDP, how much of what is possible it reaches, how fast, oil saved at 100%, cost once it is reached
  wall: [0, .002, .006], build: [.003, .014, .038],     // sea walls: share of GDP, meters a year
  pay: .01, all: .003, fund: [.045, .035], years: 10, cool: .06, dim: .02, // who pays: one polluter, or everyone. Meters of wall a year everywhere. Shading the sky: degrees a year, industry lost everywhere
  ask: 3650 };
G.cl = (() => {
const { N, RM, clamp, sum, isP, alive, powers, boss, the, The, rn, regs } = G, S = () => G.S, me = () => G.S.me, K = CLIMATE, POL = G.pol, SM = G.sm;
const line = (l, y) => { if (y <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (y < l[i][0]) { const [a, v] = l[i - 1], [b, w] = l[i]; return v + (w - v) * (y - a) / (b - a); } return l[l.length - 1][1]; };
const hash = t => { let h = (S().seed0 ?? 7) | 0; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; }, r3 = v => Math.round(v * 1e3) / 1e3, r5 = v => Math.round(v * 1e5) / 1e5, r8 = v => Math.round(v * 1e8) / 1e8;

// ---------- what a country can do with what it knows ----------
// Clean share that is possible: water power first, then reactors, sunlight and fusion. Above 100% takes smoke back out of the air.
const TECHS = [['atom', .2], ['solar', .32], ['fusion', .35], ['anti', .1]], has = (n, t) => isP(n) && !!N(n).te && G.te.has(n, t), cap = n => .1 + sum(TECHS.map(([t, v]) => has(n, t) ? v : 0)), next = n => { const t = TECHS.find(([t]) => !has(n, t)); return t && G.te.T[t[0]]; };
// t: warming, s: sea level in meters, y: calendar year counted so far, n: powers {g clean share, p clean plan, w wall plan, q smoke made so far, a smoke of a year}, w: height of sea walls by region, mv: regions whose people moved inland,
// ru: what summits decided, wx: warming the weather follows, changed once a year, h: [year, warming, sea], k: smoke of everyone in a year, told: what the player has heard.
const X = () => S().cl ??= make(), make = () => { const y = G.cy(), t = line(K.temp, y), s = line(K.sea, y); return { t, s, y, t0: y, n: {}, w: { NED: .5 }, mv: {}, ru: [], wx: t, h: [[r3(y), r3(t), r3(s)]], k: 0, told: t >= K.wake[0] ? 1 : 0, big: [1.5, 2.5, 4].filter(v => t >= v).length, ask: -9e9, sum: 0, last: {} }; };
const P = n => X().n[n] ??= { g: r3(cap(n) * (G.cy() >= 2030 ? .5 : .33)), p: 0, w: 0, q: 0, a: 0 };
const awake = () => !!S().cl && S().cl.told > 0;

// ---------- where it hurts ----------
// How low the land lies: 1 is a country behind dykes.
const LOW = { NED: 1, PAC: 1, BUR: .8, IDC: .6, EGY: .6, NAN: .6, DEN: .5, BEL: .5, SIA: .5, CAN: .5, INW: .45, HAM: .4, TEX: .4, LON: .35, CUB: .35, TOK: .35, PEK: .35, PHI: .35, NIG: .35, MIL: .35, MOZ: .3, OSA: .3, INE: .3, MAL: .3, NYC: .25, VEN: .25, BOM: .25, WAF: .25, LEN: .25, POZ: .25, SIL: .2, TAI: .2, MLT: .2, BRA: .2, ARG: .2, ARA: .2, KOR: .15, BAL: .15, MID: .15, KIE: .15, AUS: .12, CAL: .1, BRE: .1 };
const low = id => RM[id] ? LOW[id] || 0 : 0, wall = id => X().w[id] || 0, over = id => low(id) ? Math.max(0, X().s - K.free - wall(id)) : 0; // meters of water above the walls
// 1 near the equator, 0 around Paris and Moscow, below 0 further north. Deserts suffer more.
const zone = id => { const d = Math.abs(RM[id].y - 1000); return clamp((560 - d) / 320, -.7, 1) + (RM[id].t == 'desert' ? .2 : 0); };
const heatOf = (id, t = X().t) => { const h = Math.max(0, t - K.from), z = zone(id), v = K.heat * Math.pow(h, 1.5) * z * (z < 0 ? K.cold : 1); return clamp(v, -.12, K.top); }, seaOf = id => { const o = over(id); return o ? low(id) * K.drown * (1 - Math.exp(-o / K.deep)) * (X().mv[id] ? .5 : 1) : 0; };
// Share of its industry each region loses. Counted once a month, because it is asked for thousands of times a day.
let L = {}, LK = null, no = 0; const count = () => { LK = S().cl; L = {}; no++; const sky = rule('sky') ? K.dim : 0; for (const r of MAP.R) { const v = clamp(heatOf(r.id) + seaOf(r.id) + sky, -.12, .6); if (Math.abs(v) > 1e-4) L[r.id] = v; } }, tab = () => { const c = S() && S().cl; if (!c) return {}; if (c !== LK) count(); return L; }, loss = id => tab()[id] || 0;
const harm = n => { const l = tab(); let a = 0, b = 0; for (const id of regs(n)) { const i = S().r[id].ind; a += i * (l[id] || 0); b += i; } return b ? a / b : 0; }, part = (n, f) => { let a = 0, b = 0; for (const id of regs(n)) { const i = S().r[id].ind; a += i * f(id); b += i; } return b ? a / b : 0; };
const eff0 = POL.eff; POL.eff = (id, n) => { const v = tab()[id]; return v ? eff0(id, n) * (1 - v) : eff0(id, n); };
const te0 = G.te.eff; G.te.eff = (n, e) => e == 'need' && S().cl && S().cl.n[n] && awake() ? te0(n, e) + K.oil * clamp(S().cl.n[n].g, 0, 1) : te0(n, e);

// ---------- smoke ----------
const dirt = y => { const q = clamp((y - 1780) / 156, 0, 1); return q * q * (3 - 2 * q); }, ind = l => sum(l.map(id => S().r[id].ind));
const smoke = dy => { const c = X(), d = dirt(c.y); let all = 0, own = 0; const G0 = []; for (const n of powers()) { const p = P(n), i = ind(regs(n)); own += i; G0.push(p.g); p.a = r8(K.smoke * d * i * (1 - p.g)); p.q = r8(p.q + p.a * dy); all += p.a; } const rest = Math.max(0, sum(MAP.R.map(r => S().r[r.id].ind)) - own); all += K.smoke * d * rest * (1 - .6 * sum(G0) / (G0.length || 1)); c.k = r8(all); };
const speed = () => X().k - X().t * K.heal - (rule('sky') ? K.cool : 0), ahead = y => Math.max(0, X().t + speed() * (y - G.cy())); // warming in a later year, if everybody goes on like this
const share = n => { const t = sum(powers().map(o => Math.max(0, P(o).a))); return t ? Math.max(0, P(n).a) / t : 0; }, blame = n => { const t = sum(powers().map(o => Math.max(0, P(o).q))); return t ? Math.max(0, P(n).q) / t : 0; }, worst = () => powers().filter(n => !boss(n)).sort((a, b) => P(b).q - P(a).q)[0];

// ---------- plans and what they cost ----------
const rule = k => S().cl && S().cl.ru.find(r => r.k == k && r.u > S().day), bound = n => { const r = rule('cut'); return r && !(r.out || []).includes(n) ? 1 : 0; }, goal = (n, p = P(n).p) => cap(n) * K.aim[p], coast = n => clamp(part(n, low) * 4, 0, 1);
const parts = n => { if (!S().cl || !awake() || !isP(n)) return { clean: 0, wall: 0, fund: 0 }; const p = P(n), pay = rule('pay'), all = rule('all'); return { clean: K.plan[p.p] * (p.g >= goal(n) - .005 ? K.kept : 1), wall: K.wall[p.w] * coast(n), fund: pay && pay.x == n ? K.pay : all && !(all.out || []).includes(n) ? K.all : 0 }; };
const bill = (n, M) => { const b = parts(n); return (b.clean + b.wall + b.fund) * M; }; // M: GDP of a month. Called by the budget in econ.js
if (!G.ec) { const s0 = G.bl.spend; G.bl.spend = n => s0(n) + (S().cl ? bill(n, 2) : 0); } // a game without money pays in industry
const once = (n, v) => { if (G.ec) G.ec.K(n).m -= G.ec.gdp(n) * v; }, sta = (n, v) => N(n).sta = clamp(N(n).sta + v, 5, 100);
const setPlan = (n, v) => { P(n).p = clamp(Math.round(v), bound(n), 2); }, setWall = (n, v) => { P(n).w = clamp(Math.round(v), 0, 2); };
const grow = dy => { const c = X(), f = rule('pay') ? K.fund[0] : rule('all') ? K.fund[1] : 0; for (const n of powers()) { const p = P(n), t = goal(n), was = p.g; if (p.p < bound(n)) p.p = 1; p.g = r5(p.g < t ? Math.min(t, p.g + K.speed[p.p] * dy) : Math.max(t, p.g - .004 * dy)); if (p.g >= .8 && was < .8 && !c.first) first(n); }
  for (const r of MAP.R) { const id = r.id; if (!low(id)) continue; const n = S().r[id].c, v = (isP(n) ? K.build[P(n).w] : K.build[0]) + f, top = Math.max(c.s + .4, wall(id)); c.w[id] = r5(Math.min(top, wall(id) + v * dy)); } };
const first = n => { const c = X(); c.first = n; S().sm.p[n] = (S().sm.p[n] || 0) + 5; if (G.gl) G.gl.deed(n, 2, 'know', 'First to live without smoke'); const t = `${The(n)} is the first great power that runs almost without smoke.`; G.story(t); if (n == me()) G.stop({ k: 'news', title: 'The chimneys are cold', text: 'You are the first great power that runs almost without smoke. Others come to see how you did it. 5 political points.', who: [n] }); else G.news(t, '', [n]); };

// ---------- summits ----------
const op = (a, b) => G.op(a, b), dem = n => POL.gov(n) == 'dem' ? 1 : 0, warring = n => G.enemies(n).some(isP), feel = id => Math.max(0, loss(id));
// What a power thinks of each motion. Cold lands that gain, and big polluters, see it differently from hot and low ones.
const want = (n, m) => { const h = harm(n), p = P(n), x = m.x; switch (m.k) {
  case 'cl_cut': return h * 420 + dem(n) * 14 + p.g * 45 + (p.p ? 14 : -10) - share(n) * 70 - (warring(n) ? 30 : 0) - 8;
  case 'cl_pay': return n == x ? -95 : (G.allied(n, x) ? -42 : 14) + h * 260 - op(n, x) * .4 - blame(n) * 60;
  case 'cl_all': return h * 320 + dem(n) * 8 + (n == worst() ? 32 : 0) - 10 - (warring(n) ? 20 : 0);
  case 'cl_sky': return h * 260 - (h < 0 ? 35 : 0) - 14 + X().t * 6 - p.g * 15; } return 0; };
const wantS = (c, m) => { const h = harm(c); return m.k == 'cl_pay' ? 16 + h * 300 - G.mn.feel(c, m.x) * .35 : m.k == 'cl_cut' ? 4 + h * 420 : m.k == 'cl_all' ? 14 + h * 260 : h * 260 - 4; }; // lesser nations
const MO = SM.MO, ten = `${K.years} years`, pct = v => `${Math.round(v * 1000) / 10}%`;
MO.cl_cut = { t: () => 'Cut the smoke', d: () => `For ${ten}, every power must build clean energy. It costs each about ${pct(K.plan[1])} of its GDP a year.` };
MO.cl_pay = { t: m => `Make ${the(m.x)} pay for the sea`, d: m => `${The(m.x)} made the most smoke. It pays ${pct(K.pay)} of its GDP for ${ten}, and sea walls rise on every low coast.` };
MO.cl_all = { t: () => 'Everyone pays for the sea', d: () => `Every power pays ${pct(K.all)} of its GDP for ${ten}, and sea walls rise on every low coast.` };
MO.cl_sky = { t: () => 'Shade the sky', d: () => `Planes spread fine dust high up. The world cools by about ${Math.round(K.cool * K.years * 10) / 10}° in ${ten}, but there is less sun: ${pct(K.dim)} less industry everywhere.` };
const mine = m => m && String(m.k).startsWith('cl_'), quiet = () => X().t < K.talk || !awake();
const open = () => { if (quiet()) return []; const l = [], v = SM.voters(), w = worst(); if (!rule('cut') && v.some(n => !P(n).p && P(n).g < Math.min(.7, goal(n, 1) - .02))) l.push({ k: 'cl_cut' }); if (!rule('pay') && !rule('all') && X().s > K.free) { if (w && P(w).q > 0 && v.includes(w)) l.push({ k: 'cl_pay', x: w }); l.push({ k: 'cl_all' }); } if (!rule('sky') && X().t > 2 && G.cy() > 2035) l.push({ k: 'cl_sky' }); return l; };
// A motion carries its votes with it, because summit.js knows nothing about the weather.
const fill = (m, by) => { m.id = ++S().uid; m.by = by; m.w = {}; m.push = {}; for (const n of powers()) m.w[n] = Math.round(want(n, m) + (hash(n + m.id) - .5) * 16); for (const c of G.mn.lesser()) m.push[c] = Math.round(wantS(c, m)); S().sm.mo.push(m); return m; };
const agenda = () => { const k = S().sm, c = X(); if (!k.mo || k.open || c.sum == k.no) return; c.sum = k.no; if (hash('z' + k.no) > .75) return; const v = SM.voters().filter(n => n != me()); let b = null; for (const m of open()) { const by = v.slice().sort((a, b) => want(b, m) - want(a, m))[0]; if (!by) continue; const w = want(by, m) + hash(m.k + k.no) * 25 - (c.last[m.k] == k.no - 1 ? 45 : 0); if (want(by, m) > 12 && (!b || w > b.w)) b = { m, by, w }; } if (!b) return;
  if (k.mo.length > 3) { const i = k.mo.findLastIndex(m => !['chair', 'peace'].includes(m.k)); if (i >= 0) k.mo.splice(i, 1); } c.last[b.m.k] = k.no; fill(b.m, b.by); };
const lean0 = SM.lean; SM.lean = (n, m) => mine(m) && (m.w || {})[n] == null ? lean0(n, { ...m, push: m.push || {}, w: { ...m.w, [n]: want(n, m) } }) : lean0(n, m); const ml0 = G.mn.mlean; G.mn.mlean = (c, m) => mine(m) && (m.push || {})[c] == null ? ml0(c, { ...m, push: { [c]: wantS(c, m) } }) : ml0(c, m);
const mine0 = SM.mine, prop0 = SM.propose, extra = () => S().sm.mo ? open().filter(m => m.x != me() && !S().sm.mo.some(q => q.k == m.k)) : []; SM.mine = () => mine0().concat(extra());
SM.propose = i => { const n = mine0().length; if (i < n) return prop0(i); const k = S().sm, m = extra()[i - n]; if (!m || k.asked || N(me()).inf < SM.ASK) return false; N(me()).inf -= SM.ASK; k.asked = 1; fill(m, me()); return true; };
const enact = (m, out) => { const c = X(), k = m.k.slice(3), until = S().day + Math.round(K.years * 365.25), say = t => { out.push(t); G.news(t, '', m.x ? [m.x] : []); };
  if (k == 'pay' && m.x != me() && hash('r' + m.id) > .35 + POWERS[m.x].honour * .6) { N(m.x).cred = (N(m.x).cred || 0) - 3; for (const p of powers()) if (p != m.x) G.addOp(p, m.x, -10); const t = `${The(m.x)} refuses to pay for the sea. The world will remember it.`; say(t); return G.story(t); }
  c.ru = c.ru.filter(r => r.k != k); c.ru.push({ k, x: m.x, u: until, out: [] }); if (k == 'cut') { for (const n of powers()) if (!P(n).p) P(n).p = 1; say('Every power starts to build clean energy.'); } if (k == 'pay' || k == 'all') say('Work begins on sea walls all over the world.'); if (k == 'sky') { say('The first planes take off. Sunsets turn red.'); count(); } };
const apply0 = SM.apply; SM.apply = (m, r, obey) => { const out = apply0(m, r, obey); if (mine(m) && r.pass) enact(m, out); return out; };
// Walking away from what a summit decided.
const canQuit = (n, k) => { const r = rule(k); return !!r && k != 'sky' && !(r.out || []).includes(n) && (k != 'pay' || r.x == n); };
const quit = (n, k) => { if (!canQuit(n, k)) return false; const r = rule(k); if (k == 'pay') X().ru = X().ru.filter(q => q != r); else (r.out ||= []).push(n); N(n).cred = (N(n).cred || 0) - 3; for (const p of powers()) if (p != n) { G.addOp(p, n, -10); G.addTr(p, n, -6); } const t = `${The(n)} walks out of the climate agreement.`; G.news(t, n == me() ? 'bad' : '', [n]); G.story(t); return true; };

// ---------- storms, fires and droughts ----------
const hot = () => Math.max(0, (S().cl ? S().cl.wx : 0) - K.from), NAT0 = {}; let RATE0 = null;
const wild = () => { if (!G.od) return; const h = hot(), q = { storm: .35, flood: .3, fire: .5, dust: .4, freeze: -.18 }; for (const k in q) { const o = G.od.NAT[k], b = NAT0[k] ??= { w: o.w, v: o.v.slice() }; o.w = Math.max(.3, b.w * (1 + q[k] * h)); o.v = b.v.map(v => Math.min(1, v + (k == 'freeze' ? 0 : .05 * h))); } RATE0 ??= Object.fromEntries(Object.entries(G.od.RATE).map(([k, r]) => [k, r.nat])); for (const k in RATE0) G.od.RATE[k].nat = RATE0[k] * Math.min(1.5, 1 + .1 * h); };
const dry = () => { const h = hot(), m = S().day; if (!h || !G.mk || !G.mk.hurt || hash('d' + m) > .025 * h) return; const l = MAP.R.filter(r => zone(r.id) > .3 && RM[r.id].mp >= 1), r = l[Math.floor(hash('e' + m) * l.length)]; if (!r) return; G.mk.hurt(r.id, 240, .6); if (S().r[r.id].c == me()) G.news(`The harvest in ${r.name} dries up in the heat.`, 'bad', [me()]); };
// For weather.js: shorter winters, longer heat, more storms.
const mild = () => S() && S().cl ? .11 * hot() : 0, longer = () => S() && S().cl ? Math.min(25, 6 * hot()) : 0, stormy = () => S() && S().cl ? 1 + .12 * hot() : 1, stamp = () => S() && S().cl && hot() ? S().cl.wx : '';

// ---------- what the player hears ----------
const BIG = [['Summers nobody remembers', 'The world is 1.5° warmer than it was before the factories. Harvests fail in the south, and the north plants its first vines.'], ['The maps are out of date', 'The world is 2.5° warmer. Low coasts flood every winter, and ships sail past the North Pole in August.'], ['A different planet', 'The world is 4° warmer. Some cities are empty at noon, and others have the sea in the cellar.']];
const seen = () => { const c = X(); if (!c.told && c.t >= K.wake[0] && G.cy() >= K.wake[1]) { c.told = 1; G.story('Scientists showed that smoke from industry is warming the world.'); G.stop({ k: 'news', title: 'The world is getting warmer', text: `Scientists have measured it for years: smoke from factories warms the whole planet, and the sea will follow. It is slow. Hot and low countries will feel it first, and cold ones may even gain. You find it under Politics, Climate.`, who: [me()] }); }
  if (c.big < 3 && c.t >= [1.5, 2.5, 4][c.big] + .02) { const [t, d] = BIG[c.big++]; G.story(`${t}: the world was ${[1.5, 2.5, 4][c.big - 1]}° warmer than before the factories.`); G.stop({ k: 'news', title: t, text: d, who: [me()] }); } };
const wet = n => regs(n).filter(id => seaOf(id) > .035 && S().r[id].ind >= .3).sort((a, b) => seaOf(b) * S().r[b].ind - seaOf(a) * S().r[a].ind);
const tide = () => { const c = X(), n = me(); if (boss(n) || !awake() || P(n).w > 1 || S().day - c.ask < K.ask || S().q.length > 2 || !G.cw) return; const id = wet(n).find(id => !c.mv[id] && !(c.asked || {})[id]); if (!id) return; c.ask = S().day; (c.asked ||= {})[id] = 1; G.stop({ k: 'event', id: 'cl_tide', c: { id } }); };
const EV = { tide: { show: c => [`The sea is in the streets of ${rn(c.id)}`, `Every high tide comes a little further. The fish market now has fish in it at night too.`, [['Build sea walls', `On all your low coasts, as fast as you can. About ${pct(K.wall[2] * coast(me()))} of your GDP a year, until you change it.`], ['Move people inland', `Costs 1% of a year’s GDP once. The sea takes half as much from your low regions, for good. 3 stability lost.`], ['Trust the old walls', 'Costs nothing. 3 stability lost, and the water stays.']]],
  do: (n, c, i) => { if (i == 0) { setWall(n, 2); return 'Ten thousand people with wheelbarrows, and one very old engineer who smiles for the first time in years.'; } sta(n, -3); if (i == 1) { once(n, .01); for (const id of regs(n)) if (low(id)) X().mv[id] = 1; count(); return 'Whole streets move uphill, with the street signs and the lamp posts.'; } return 'The mayor buys a boat.'; } } };
if (G.cw) G.cw.reg('cl_', EV);

// ---------- the other rulers ---------- once a year
const think = n => { const p = P(n), h = harm(n), broke = G.ec ? G.ec.debt(n) / G.ec.credit(n) : 0, a = h * 5 + X().t * .12 + dem(n) * .14 + hash(n + 'c') * .35 - (warring(n) ? .5 : 0) - Math.max(0, broke - .4); setPlan(n, a > .75 ? 2 : a > .38 ? 1 : 0); const s = part(n, seaOf); setWall(n, broke > .9 ? 0 : s > .02 ? 2 : s > .003 || X().s > .35 && coast(n) > .3 ? 1 : 0); };
const month = () => { const c = X(), y = G.cy(), dy = clamp(y - c.y, 0, 60), d = S().day; if (!dy || c.m == d) return; c.m = d; c.y = r5(y); smoke(dy); c.t = r5(clamp(c.t + speed() * dy, 0, 9)); c.s = r5(c.s + (K.rise[0] * c.t + K.rise[1] * c.t * c.t) * dy); c.ru = c.ru.filter(r => r.u > d); if (awake()) grow(dy);
  if (Math.floor(y) != Math.floor(y - dy)) { c.wx = r3(c.t); wild(); if (awake()) for (const n of powers()) if (n != me()) think(n); const q = c.h[c.h.length - 1]; if (y - q[0] >= 2) { c.h.push([r3(y), r3(c.t), r3(c.s)]); if (c.h.length > 160) c.h = c.h.filter((_, i) => i % 2 == 0 || i > 120); } }
  count(); seen(); if (awake()) { dry(); if (G.pp && G.pp.push) for (const id in L) if (L[id] > .05) G.pp.push(id, Math.min(.01, L[id] * .03)); // people leave (people.js)
    agenda(); tide(); const r = rule('pay'); if (r && alive(r.x)) for (const m of G.mn.lesser()) if (low(regs(m)[0] || '')) G.mn.warm(m, r.x, .3, 45); } };
const m0 = G.gl.month; G.gl.month = () => { m0(); if (!S().over) month(); };
const load0 = G.load; G.load = o => { const r = load0(o); wild(); return r; }; const fresh0 = G.fresh; G.fresh = (...a) => { const r = fresh0(...a); wild(); return r; };

(G.advice ||= []).push(['climate', n => { if (!isP(n) || !awake()) return; const o = [], p = P(n), w = wet(n), v = part(n, seaOf), a = 'climate', b = 'Climate'; if (w.length && p.w < 2) o.push({ k: 'bad', w: Math.min(75, 38 + Math.round(v * 400)), t: `The sea is taking ${rn(w[0])}`, d: `It costs ${w.length > 1 ? 'your low regions' : 'the region'} up to ${Math.round(seaOf(w[0]) * 100)}% of their industry. Higher sea walls win it back.`, a, b });
  if (!p.p && cap(n) > .25) o.push({ k: 'good', w: 34, t: 'Clean energy would pay off', d: `It saves up to ${Math.round(K.oil * 100)}% of the oil your army needs, and slows the warming that ${harm(n) > .01 ? `costs you ${Math.round(harm(n) * 100)}% of your industry` : 'others suffer from'}.`, a, b }); return o; }]);
{ let was = 0; (G.drops ||= []).push(() => { const k = JSON.stringify(S().cl || 0); if (k != was) { was = k; LK = null; } }); } // mindview.js: the world changed without the rules being called
return { X, P, think, K: CLIMATE, LOW, low, wall, over, zone, heatOf, seaOf, loss, harm, part, count, get no() { return no; }, cap, next, goal, share, blame, worst, speed, ahead, rule, bound, parts, bill, coast, setPlan, setWall, want, open, quit, canQuit, awake, wet, mild, longer, stormy, stamp, month, EV };
})();
