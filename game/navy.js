// The navy. Ships serve in fleets, fleets sit in sea areas and do a job there. Fleet types follow how the US Navy groups its ships.
'use strict';
// cost: industry. gun: strength in a sea battle. raid: sinking trade. hunt: finding submarines and raiders. land: help for landings. need: research that brings it. old: research that ends it.
globalThis.SHIPS = {
  cv: { name: 'Carrier', many: 'carriers', cost: 40, gun: 1, raid: .2, hunt: .2, land: .5, d: 'Its planes strike far beyond gun range. Grows stronger through the 1940s.' },
  bb: { name: 'Battleship', many: 'battleships', cost: 34, gun: 1.05, raid: .2, hunt: 0, land: .5, old: 'ddg', d: 'The heaviest guns, and hard to sink. Shells the coast for landings.' },
  ca: { name: 'Cruiser', many: 'cruisers', cost: 16, gun: .42, raid: .5, hunt: .1, land: .2, old: 'vls', d: 'Fast and far-ranging. Good at everything, best at nothing.' },
  dd: { name: 'Destroyer', many: 'destroyers', cost: 8, gun: .17, raid: .2, hunt: .35, land: .08, old: 'ddg', d: 'Screens the big ships and hunts submarines.' },
  ff: { name: 'Frigate', many: 'frigates', cost: 6, gun: .09, raid: .05, hunt: .42, land: .03, d: 'Cheap convoy guard. Finds submarines better than anything its price.' },
  sub: { name: 'Submarine', many: 'submarines', cost: 9, gun: .17, raid: 1, hunt: .08, land: 0, old: 'ssn', d: 'Sinks enemy trade from below. Weak once it is found.' },
  am: { name: 'Landing ship', many: 'landing ships', cost: 9, gun: .02, raid: 0, hunt: 0, land: .55, need: 'am', d: 'Carries troops and tanks straight onto a beach.' },
  ssn: { name: 'Nuclear submarine', many: 'nuclear submarines', cost: 22, gun: .75, raid: 2.6, hunt: .7, land: .05, need: 'ssn', d: 'Stays under for months. Feared by every surface ship.' },
  ddg: { name: 'Missile destroyer', many: 'missile destroyers', cost: 17, gun: .7, raid: .3, hunt: .6, land: .3, need: 'ddg', d: 'One ship that guards the sky, the sea and below.' },
  usv: { name: 'Drone ship', many: 'drone ships', cost: 6, gun: .3, raid: .3, hunt: .35, land: .08, need: 'usv', d: 'No crew. Cheap enough to lose, and it scouts ahead of the fleet.' },
  uuv: { name: 'Underwater drone', many: 'underwater drones', cost: 5, gun: .17, raid: .7, hunt: .55, land: 0, need: 'uuv', d: 'Waits silently for weeks, then strikes or listens.' },
  cvd: { name: 'Drone carrier', many: 'drone carriers', cost: 32, gun: 1.7, raid: .6, hunt: .5, land: .8, need: 'cvd', d: 'Launches swarms of drones instead of pilots.' },
};
// s: ships at the start. Newer ships take the place of older ones as research brings them, see `comp`.
if (globalThis.OLDSHIPS) Object.assign(SHIPS, OLDSHIPS); // ships before 1936, see oldworld.js
globalThis.FLEETS = {
  carrier: { name: 'Carrier Strike Group', job: 'control', d: 'One carrier, guarded by a cruiser, destroyers and a submarine. Wins battles at sea.', s: { cv: 1, ca: 1, dd: 4, sub: 1 } },
  battle: { name: 'Surface Action Group', job: 'control', d: 'Gun and missile ships without a carrier. Holds a sea and shells the coast.', s: { bb: 2, ca: 1, dd: 3 } },
  subs: { name: 'Submarine Squadron', job: 'raid', d: 'Submarines only. Sinks the trade of an enemy and slips away from big fleets.', s: { sub: 6 } },
  escort: { name: 'Escort Group', job: 'escort', d: 'Destroyers and frigates. Keeps your trade and supply ships alive.', s: { dd: 2, ff: 5 } },
  amph: { name: 'Amphibious Ready Group', job: 'control', d: 'Landing ships with guards. Troops who land in its sea fight much better.', s: { am: 3, ca: 1, dd: 2 }, need: 'am' },
  drone: { name: 'Unmanned Squadron', job: 'control', d: 'Drone ships and underwater drones with one frigate to lead them.', s: { usv: 6, ff: 1 }, need: 'usv' },
};
// Sea areas: [name, x, y on the map, neighbors].
globalThis.SEAS = {
  NSE: ['North Sea', 1846, 408, ['NAT', 'BAL', 'ARC']], BAL: ['Baltic Sea', 1996, 388, ['NSE']], ARC: ['Norwegian Sea', 1800, 245, ['NSE', 'NAT']], NAT: ['North Atlantic', 1440, 560, ['NSE', 'ARC', 'MED', 'CAR', 'SAT']],
  MED: ['Mediterranean', 2046, 644, ['NAT', 'IND']], CAR: ['Caribbean', 1010, 850, ['NAT', 'SAT', 'EPA']], SAT: ['South Atlantic', 1640, 1130, ['NAT', 'CAR', 'IND']], IND: ['Indian Ocean', 2520, 1060, ['MED', 'SAT', 'SCS', 'SPA']],
  SCS: ['South China Sea', 2935, 880, ['IND', 'ECS', 'CPA', 'SPA']], ECS: ['East China Sea', 3070, 725, ['SCS', 'NPA', 'CPA']], NPA: ['North Pacific', 3440, 500, ['ECS', 'CPA', 'EPA']], CPA: ['Central Pacific', 3450, 830, ['NPA', 'ECS', 'SCS', 'SPA', 'EPA']],
  EPA: ['Eastern Pacific', 430, 800, ['NPA', 'CPA', 'CAR']], SPA: ['Coral Sea', 3390, 1230, ['CPA', 'SCS', 'IND']],
};
globalThis.SEAJOBS = { control: ['Control the sea', 'Fights enemy fleets here. Opens the way for your landings and supply, and blocks theirs.'], escort: ['Guard convoys', 'Protects your trade and supply here, and hunts raiders.'], raid: ['Raid shipping', 'Sinks enemy trade here and avoids big battles.'], port: ['Stay in port', 'Safe from most attacks. Damage is repaired twice as fast.'] };
G.nv = (() => {
const { RM, PID, N, clamp, sum, rnd, pick, isP, alive, enemies, atWar, allies, shareFoe, powers, the, The } = G, S = () => G.S, me = () => G.S.me, ZK = Object.keys(SEAS), SK = Object.keys(SHIPS), ORD = {}, OWN = {}, sorted = w => Object.keys(w).sort((a, b) => ORD[a] - ORD[b]), learn = () => { for (const n in OWN) delete OWN[n]; SK.forEach((k, i) => { ORD[k] = i; const n = SHIPS[k].of; if (n) (OWN[n] ||= []).push(k); }); }; learn();
// how much a country lives from the sea
const TRADE = { USA: .18, GER: .14, JAP: .38, SOV: .06, ITA: .24, GBR: .42, FRA: .22, POL: .08, CHN: .1 };
const START = { USA: [['carrier', 'EPA', { cv: 1, ca: 1, dd: 3 }], ['carrier', 'NAT', { cv: 1, ca: 1, dd: 3 }], ['battle', 'CPA', { bb: 3, ca: 1, dd: 2 }], ['subs', 'CPA', { sub: 4 }], ['escort', 'NAT', { dd: 2, ff: 4 }], ['escort', 'CAR', { dd: 1, ff: 3 }]],
  GBR: [['battle', 'NSE', { bb: 3, ca: 2, dd: 3 }], ['carrier', 'NAT', { cv: 1, ca: 1, dd: 3 }], ['battle', 'MED', { bb: 2, ca: 2, dd: 2 }], ['escort', 'NAT', { dd: 2, ff: 3 }], ['escort', 'NSE', { dd: 2, ff: 3 }], ['escort', 'IND', { dd: 2, ff: 3 }], ['subs', 'NSE', { sub: 3 }]],
  JAP: [['carrier', 'ECS', { cv: 2, ca: 1, dd: 3 }], ['battle', 'ECS', { bb: 2, ca: 2, dd: 3 }], ['amph', 'ECS', { am: 3, ca: 1, dd: 2 }], ['subs', 'NPA', { sub: 3 }], ['escort', 'ECS', { dd: 3, ff: 1 }]],
  FRA: [['battle', 'MED', { bb: 2, ca: 1, dd: 3 }], ['battle', 'NAT', { bb: 1, ca: 2, dd: 2 }], ['subs', 'NAT', { sub: 5 }]], ITA: [['battle', 'MED', { bb: 2, ca: 1, dd: 3 }], ['subs', 'MED', { sub: 6 }], ['escort', 'MED', { dd: 2, ff: 3 }]],
  GER: [['battle', 'NSE', { bb: 1, ca: 2, dd: 1 }], ['subs', 'NSE', { sub: 5 }]], SOV: [['subs', 'BAL', { sub: 5 }], ['escort', 'BAL', { dd: 2, ff: 3 }]], POL: [['escort', 'BAL', { dd: 2, ff: 1 }], ['subs', 'BAL', { sub: 2 }]], CHN: [] };
const WISH = { USA: ['carrier', 'escort', 'subs', 'carrier', 'amph', 'battle'], GBR: ['escort', 'carrier', 'battle', 'subs', 'amph'], JAP: ['carrier', 'escort', 'amph', 'subs', 'battle'], GER: ['subs', 'subs', 'battle', 'subs', 'escort'], ITA: ['subs', 'battle', 'escort', 'amph'], SOV: ['subs', 'escort', 'subs', 'battle'], FRA: ['battle', 'escort', 'carrier', 'subs'], POL: ['subs', 'escort', 'battle'], CHN: ['escort', 'subs', 'battle', 'amph'] };
const MAXF = 12; // fleets the computer keeps
// ---- geography ----
const near = (x, y) => { let b, bd = 1e9; for (const z of ZK) { let dx = Math.abs(SEAS[z][1] - x); dx = Math.min(dx, MAP.W - dx); const d = Math.hypot(dx, (SEAS[z][2] - y) * 1.3); if (d < bd) bd = d, b = z; } return b; };
const FIX = { 'COR-LYO': 'MED', 'ARA-PER': 'IND', 'ARA-ETH': 'IND', 'LON-NYC': 'NAT', 'LON-QUE': 'NAT', 'BRE-NYC': 'NAT', 'NYC-POR': 'NAT', 'BRE-LON': 'NSE', 'LON-PAR': 'NSE', 'BEL-LON': 'NSE', 'LON-NED': 'NSE', 'GIB-LON': 'NAT', 'BRE-MOR': 'NAT', 'GIB-MOR': 'NAT', 'GIB-POR': 'NAT', 'GIB-WAF': 'NAT', 'IRL-MID': 'NAT', 'ICE-SCO': 'ARC', 'NOR-SCO': 'NSE', 'DON-TUR': 'MED', 'DON-ROU': 'MED', 'DEN-NOR': 'NSE', 'HAM-NOR': 'NSE', 'HAM-LON': 'NSE', 'ALA-YAK': 'NPA', 'CAL-HAW': 'EPA', 'ALA-HAW': 'EPA', 'AUS-RSA': 'IND', 'KEN-MAD': 'IND', 'MAD-MOZ': 'IND', 'MAD-RSA': 'IND', 'AND-CAL': 'EPA', 'BRA-POR': 'NAT', 'CUB-NYC': 'CAR', 'GRL-QUE': 'NAT', 'GRL-ICE': 'ARC', 'HAW-TOK': 'CPA', 'HAW-PHI': 'CPA', 'HAW-NZL': 'SPA', 'TOK-VLA': 'ECS', 'PAC-TOK': 'CPA', 'AUS-NZL': 'SPA', 'AUS-INE': 'SPA', 'AUS-PAC': 'SPA' };
const EZ = {}, RZ = {}, RW = {}, EC = {}, seas = () => { for (const o of [EZ, RZ, RW, EC]) for (const k in o) delete o[k]; for (const r of MAP.R) for (const b of r.s) { const k = [r.id, b].sort().join('-'); if (!EZ[k]) { let dx = RM[b].x - r.x; if (dx > MAP.W / 2) dx -= MAP.W; if (dx < -MAP.W / 2) dx += MAP.W; EZ[k] = FIX[k] || near(((r.x + dx / 2) % MAP.W + MAP.W) % MAP.W, (r.y + RM[b].y) / 2); } const w = RW[r.id] ||= {}; w[EZ[k]] = (w[EZ[k]] || 0) + 1; } for (const k in RW) RZ[k] = Object.keys(RW[k]).sort((a, b) => RW[k][b] - RW[k][a]); }; seas(); // RZ: seas a region touches, its main sea first
const edge = (a, b) => { const m = EC[a] ||= {}; return b in m ? m[b] : m[b] = EZ[[a, b].sort().join('-')] || (RZ[b] || RZ[a] || [])[0]; };
const path = (a, b) => { const P = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x == b) break; for (const y of SEAS[x][3]) if (!(y in P)) { P[y] = x; q.push(y); } } const p = []; for (let x = b; x; x = P[x]) p.unshift(x); return p; };
const hop = (a, b) => { let dx = Math.abs(SEAS[a][1] - SEAS[b][1]); dx = Math.min(dx, MAP.W - dx); return Math.max(4, Math.round(Math.hypot(dx, SEAS[a][2] - SEAS[b][2]) / 75)); };
const sail = (a, b) => { const p = path(a, b); let d = 0; for (let i = 1; i < p.length; i++) d += hop(p[i - 1], p[i]); return d; };
const coast = n => { const o = {}; for (const id of G.regs(n)) (RZ[id] || []).forEach((z, i) => o[z] = (o[z] || 0) + (S().r[id].ind + 1 + (G.isCore(id, n) ? 6 : 0)) * (i ? .35 : 1)); return o; };
const homes = n => { const c = coast(n), k = Object.keys(c).sort((a, b) => c[b] - c[a]); return k.length ? k : ['NAT']; };
// ---- fleets ----
const F = () => S().nv.f, of = n => F().filter(f => f.n == n), count = f => sum(Object.values(f.s)), value = s => { let v = 0; for (const k in s) if (s[k]) v += s[k] * SHIPS[k].cost; return v / 40; }, boats = n => { const o = {}; for (const f of of(n)) for (const k in f.s) if (f.s[k]) o[k] = (o[k] || 0) + f.s[k]; return o; };
const ships = s => sorted(s).filter(k => s[k]).map(k => `${s[k]} ${s[k] == 1 ? SHIPS[k].name.toLowerCase() : SHIPS[k].many}`).join(', ');
const knows = (n, id) => !id || G.te.has(n, id), canBuild = (k, n = me()) => (SHIPS[k].age || 5) == G.age() && (!SHIPS[k].of || SHIPS[k].of == n) && knows(n, SHIPS[k].need) && !(SHIPS[k].old && knows(n, SHIPS[k].old));
const comp = (t, n = me()) => { if (G.age() < 5) return G.old.comp(t, n); const w = { ...FLEETS[t].s }, K = id => knows(n, id), to = (a, b, f) => { if (w[a]) { w[b] = (w[b] || 0) + Math.max(1, Math.round(w[a] * f)); delete w[a]; } }; if (K('ssn')) to('sub', 'ssn', .5); if (K('ddg')) { to('dd', 'ddg', .6); to('bb', 'ddg', 1); } if (K('vls')) to('ca', 'ddg', 1); if (K('usv') && /carrier|battle|escort/.test(t)) w.usv = 3; if (K('uuv') && /subs|escort|drone/.test(t)) w.uuv = t == 'drone' ? 5 : 3; if (K('cvd')) to('cv', 'cvd', 1); const mine = OWN[n] ? OWN[n].filter(k => canBuild(k, n)) : []; for (let i = 0; i < mine.length; i++) { const k = mine[i], l = SHIPS[k].like; if (!w[l]) continue; if (l == 'bb' || l == 'ddg') { w[k] = 1; if (!--w[l]) delete w[l]; } else { let more = 1; for (let j = i + 1; j < mine.length; j++) if (SHIPS[mine[j]].like == l) more++; w[k] = Math.max(1, Math.round(w[l] / more)); if ((w[l] -= w[k]) < 1) delete w[l]; } } return w; };
const types = (n = me()) => Object.keys(FLEETS).filter(t => G.age() < 5 ? OLDFLEETS[t] : knows(n, FLEETS[t].need));
const found = (n, t, z, w, s = {}) => { const V = S().nv, f = { id: ++S().uid, n, t, no: (V.no[n + t] = (V.no[n + t] || 0) + 1), s: { ...s }, w: { ...w }, z, job: FLEETS[t].job, hp: 1 }; V.f.push(f); memo = null; return f; };
const name = f => f.nm || `${FLEETS[f.t].name} ${f.no}`;
const lacks = f => { for (const k in f.w) if ((f.s[k] || 0) < (f.w[k] || 0)) return true; return false; }, missing = f => lacks(f) ? sorted(f.w).filter(k => (f.s[k] || 0) < (f.w[k] || 0) && canBuild(k, f.n)) : [], next = n => { const l = of(n); if (l.some(f => f.first)) l.sort((a, b) => (b.first || 0) - (a.first || 0)); for (const f of l) { const m = missing(f); if (m.length) return [f, m.find(k => !f.s[k]) || m[0]]; } return null; };
const price = (n, k) => SHIPS[k].cost * G.cost(n, 5) / 40 * (isP(n) ? G.bl.yard(n) : 1), left = f => sum(Object.keys(f.w).map(k => Math.max(0, (f.w[k] || 0) - (f.s[k] || 0)) * (canBuild(k, f.n) ? price(f.n, k) : 0)));
const busy = n => n != me() || S().nv.auto || !!next(n); // is there anything for the shipyards to do?
const build = n => { const P = N(n); for (let i = 0; i < 9; i++) { let x = next(n); if (!x) { if (n != me() || S().nv.auto) plan(n); x = next(n); } if (!x) { P.pr[5] = Math.min(P.pr[5], 40); return; } const [f, k] = x, c = price(n, k); if (P.pr[5] < c) return; P.pr[5] -= c; f.s[k] = (f.s[k] || 0) + 1; memo = null; refitDone(f); if (n == me() && !missing(f).length) G.news(`${name(f)} is ready in the ${SEAS[f.z][0]}.`, 'good', [n]); } };
const refitDone = f => { if (f.refit && !missing(f).length) { for (const k in f.s) if (!f.w[k]) delete f.s[k]; delete f.refit; } };
const refit = f => { const w = comp(f.t, f.n); if (JSON.stringify(w) == JSON.stringify(f.w)) return false; f.w = w; f.refit = 1; return true; };
const plan = n => { const l = of(n), L = WISH[n] || WISH.CHN; if (!Object.keys(coast(n)).length) return;
  if (l.length >= MAXF || l.length > 4 && l.some(f => !canBuildAll(f.w, n))) { const o = l.find(f => !canBuildAll(f.w, n) || JSON.stringify(comp(f.t, n)) != JSON.stringify(f.w)); if (o && refit(o)) return; if (l.length >= MAXF) return; }
  const made = S().nv.made[n] = (S().nv.made[n] || 0) + 1; let t = knows(n, 'usv') && made % 3 == 0 ? 'drone' : L[made % L.length]; if (!types(n).includes(t)) t = G.age() < 5 ? 'battle' : 'escort'; found(n, t, homes(n)[0], comp(t, n)); };
const canBuildAll = (w, n) => Object.keys(w).every(k => canBuild(k, n));
// Free ships worth `v` navy points, from history cards and older saves.
const gift = (n, v) => { let b = v * 40 + 3, got = {}; for (let i = 0; i < 90 && b >= 5; i++) { const x = next(n) || (plan(n), next(n)); if (!x) break; let [f, k] = x; if (SHIPS[k].cost > b) { const g = of(n).find(f => missing(f).some(k => SHIPS[k].cost <= b)), q = g && missing(g).find(k => SHIPS[k].cost <= b); if (!q) break; f = g; k = q; } b -= SHIPS[k].cost; f.s[k] = (f.s[k] || 0) + 1; got[k] = (got[k] || 0) + 1; refitDone(f); } memo = null; return got; };
const sink = (f, k) => { f.s[k]--; if (!f.s[k]) delete f.s[k]; memo = null; };
const shed = (n, v) => { let b = v * 40; for (let i = 0; i < 60 && b > 4; i++) { const f = pick(of(n).filter(count)); if (!f) return; const k = pick(Object.keys(f.s)); b -= SHIPS[k].cost; sink(f, k); } };
// `navy` stays the one number the other files read and add to. This keeps it equal to the real ships.
const sync = n => { const P = N(n); if (P.nvs == null) P.nvs = 0; const d = (P.navy || 0) - P.nvs; if (d > .01) { const g = gift(n, d); if (n == me() && S().day - (G.off ? G.t0 : 0) > 5 && Object.keys(g).length) G.news(`New ships join your navy: ${ships(g)}.`, 'good', [n]); } else if (d < -.01) shed(n, -d); P.navy = P.nvs = Math.round(sum(of(n).map(f => value(f.s))) * 100) / 100; };
// ---- strength ----
const era = (k, n) => (k == 'cv' ? 1 + G.te.eff(n, 'cv') : k == 'bb' && G.te.has(n, 'deck') ? .85 : 1) * (G.te.eff(n, 'nav') || 1);
const st = (f, a) => { if (!G.kept || !f.id) return st0(f, a); const m = (G.kept.ships ||= new Map()), o = m.get(f) || {}; if (o[a] !== undefined) return o[a]; m.set(f, o); return o[a] = st0(f, a); }, st0 = (f, a) => sum(Object.keys(f.s).map(k => f.s[k] * SHIPS[k][a] * (a == 'gun' ? era(k, f.n || me()) : a == 'hunt' || a == 'raid' ? G.te.mul(f.n || me(), a) : 1))) * (.4 + .6 * f.hp) * (G.cm ? G.cm.sea(f, a) : 1);
const here = f => !f.p && f.job != 'port';
let memo = null, mday = -1, mS = null;
const tab = () => { if (memo && mday == S().day && mS == S()) return memo; mday = S().day; mS = S(); memo = { z: {}, n: {}, side: {} }; G.still(() => { for (const f of F()) { const g = st(f, 'gun'); memo.n[f.n] = (memo.n[f.n] || 0) + g; if (!here(f)) continue; const Z = (memo.z[f.z] ||= {}), c = Z[f.n] ||= { gun: 0, raid: 0, hunt: 0, land: 0, n: 0 }; c.gun += g * (f.job == 'raid' ? .35 : f.job == 'escort' ? .8 : 1); c.raid += st(f, 'raid') * (f.job == 'raid' ? 1 : .15); c.hunt += st(f, 'hunt') * (f.job == 'escort' ? 1.3 : f.job == 'raid' ? .2 : .8); c.land += f.job == 'control' ? st(f, 'land') : 0; c.n++; } }); return memo; };
const at = (n, z, a = 'gun') => (((tab().z[z] || {})[n]) || {})[a] || 0;
const pals = n => G.kept ? G.keep('pals', n, pals0) : pals0(n), pals0 = n => { const w = S().war, foes = []; for (const x of w) if (x.a == n) foes.push(x.b); else if (x.b == n) foes.push(x.a); if (!foes.length) return []; const c = new Set(); for (const x of w) { if (foes.includes(x.a)) c.add(x.b); if (foes.includes(x.b)) c.add(x.a); } c.delete(n); const A = [], B = []; for (const x in S().n) if (c.has(x) && alive(x)) { if (G.allied(n, x)) A.push(x); else if (n != 'XEN' && x != 'XEN' && !atWar(n, x)) B.push(x); } return A.concat(B); };
// Strength of a country and its friends in one sea. Fleets elsewhere count a third, because they can come.
const side = (n, z) => { const t = tab(), k = n + (z || '*'); if (t.side[k] != null) return t.side[k]; const one = x => z ? at(x, z) + .33 * ((t.n[x] || 0) - at(x, z)) : t.n[x] || 0; return t.side[k] = one(n) + .7 * sum(pals(n).map(one)); };
const share = (n, foe, z) => { const a = side(n, z), b = side(foe, z); return a + b > .05 ? a / (a + b) : .5; };
const land = (n, z) => z ? at(n, z, 'land') + sum(pals(n).map(x => at(x, z, 'land'))) : 0;
const canLand = (n, foe, z) => side(foe, z) <= 2.5 * side(n, z) || side(foe, z) <= 1.2;
const shut = {}; const open = (n, a, b) => { const z = edge(a, b), ours = 2.8 * side(n, z); return !(G.kept ? G.keep('enemies', n, enemies) : enemies(n)).some(e => { const f = side(e, z); return f > 1.2 && f > ours; }); };
// Share of industry lost because trade ships are sunk or can't sail.
const loss = n => (S().nv.h || {})[n] || 0;
const calcLoss = n => G.still(() => loss0(n)), loss0 = n => { if (!isP(n) || G.atPeace(n)) return 0; const c = coast(n), tot = sum(Object.values(c)) || 1, es = enemies(n), ps = [n, ...pals(n)]; let v = 0; for (const z in c) { const r = sum(es.map(e => at(e, z, 'raid'))), h = sum(ps.map(p => at(p, z, 'hunt'))), g = sum(es.map(e => at(e, z))), d = sum(ps.map(p => at(p, z))); v += c[z] / tot * clamp(r / (r + h * 1.1 + 1.5) * 1.1 + Math.max(0, (g - d) / (g + d + 1)) * .5, 0, 1); } return Math.round(clamp(v * (TRADE[n] || .1) * 1.3 * (1 - Math.min(.6, G.te.eff(n, 'trade'))), 0, .45) * 1000) / 1000; };
// ---- orders ----
const send = (f, z) => { if (f.p) { const a = f.p[f.i]; if (z == a) { delete f.p; f.z = a; memo = null; return true; } f.z = a; } if (f.z == z) { delete f.p; memo = null; return true; } f.p = path(f.z, z); f.i = 0; f.d0 = S().day; f.d1 = S().day + hop(f.p[0], f.p[1]); memo = null; return true; };
const setJob = (f, j) => { f.job = j; memo = null; };
const goal = f => f.p ? f.p[f.p.length - 1] : f.z;
const scrap = f => { const V = S().nv; V.f = V.f.filter(x => x != f); N(f.n).nvs = N(f.n).navy = Math.max(0, N(f.n).navy - value(f.s)); memo = null; sync(f.n); };
const retreat = f => { const h = homes(f.n), z = h.find(z => !enemies(f.n).some(e => at(e, z) > at(f.n, z) + .5)) || h[0]; f.rest = S().day + 40; f.job = 'port'; send(f, z); };
// Where the computer's admirals send their fleets.
const admirals = n => G.still(() => admirals0(n)), admirals0 = n => { // fleets get orders here, but no ship, war or treaty changes
  const mine = of(n).filter(f => count(f) && !(n == me() && f.man)), es = enemies(n).filter(isP), h = homes(n); if (!mine.length) return;
  const o = n == me() && G.min ? G.min.sea() : null, c = o && !o.home ? Object.fromEntries(Object.entries(coast(n)).map(([z, v]) => [z, v * o.c])) : coast(n), back = f => { const t = h[(f.no - 1) % Math.min(3, h.length)]; if (goal(f) != t) send(f, t); f.job = o && o.home ? 'port' : es.length ? f.job : FLEETS[f.t].job; };
  if (!es.length || o && o.home) { for (const f of mine) if (!(f.rest > S().day)) back(f); return; }
  const T = tab(), at = (x, z, a = 'gun') => ((T.z[z] || {})[x] || {})[a] || 0; // only this country's own fleets get orders below, and it asks about the others
  const tgt = {}; for (const e of es) for (const [z, v] of Object.entries(coast(e))) tgt[z] = (tgt[z] || 0) + v * (TRADE[e] || .1) * 4 * (o ? o.t * (e == o.x ? 1.8 : 1) : 1); const foeAt = z => sum(es.map(e => at(e, z))), plan = {};
  for (const f of mine.sort((a, b) => st(b, 'gun') - st(a, 'gun'))) { if (f.rest > S().day || f.p && S().day - f.d0 < 9) continue; if (f.hp < .45) { retreat(f); continue; }
    const dist = z => sail(f.p ? f.p[f.i] : f.z, z) * .12, best = (o, w) => { let b, v = -Infinity; for (const k in o) { const x = w(k); if (x > v) v = x, b = k; } return b; }; let z, j = FLEETS[f.t].job;
    if (f.t == 'subs') z = best(tgt, z => tgt[z] - dist(z) * .8 - (plan[z] || 0) * 2 - sum(es.map(e => at(e, z, 'hunt'))) * .7);
    else if (f.t == 'escort') z = best(c, z => c[z] * .25 + sum(es.map(e => at(e, z, 'raid'))) * 3 - (plan[z] || 0) * 4 - dist(z));
    else { const all = { ...tgt, ...c }, g = st(f, 'gun'); z = best(all, z => { const foe = foeAt(z), us = (plan[z] || 0) + g + sum(pals(n).map(p => at(p, z))) * .7; return (c[z] || 0) * .28 + (tgt[z] || 0) * .3 + (foe ? us > foe * 1.1 ? 4 : us > foe * .7 ? 0 : -14 : 0) - dist(z) - (plan[z] || 0) * (foe > (plan[z] || 0) ? 0 : 1.5); }); if (foeAt(z) > 1.6 * ((plan[z] || 0) + g + .5)) { z = h[0]; j = foeAt(z) > 2.2 * ((plan[z] || 0) + g) ? 'port' : 'control'; } }
    if (!z) z = h[0]; plan[z] = (plan[z] || 0) + st(f, 'gun') + (f.t == 'subs' || f.t == 'escort' ? 1 : 0); f.job = j; if (goal(f) != z) send(f, z); memo = null; }
};
// ---- battles ----
const clash = z => {
  const l = F().filter(f => f.z == z && !f.p && count(f)); if (l.length < 2) return; const pairs = []; for (const a of l) for (const b of l) if (a.id < b.id && atWar(a.n, b.n)) pairs.push([a, b]); if (!pairs.length) return;
  const sneaky = f => f.job == 'raid' || f.job == 'port'; let p = 0; for (const [a, b] of pairs) p = Math.max(p, a.job == 'port' && b.job == 'port' ? 0 : a.job == 'port' || b.job == 'port' ? .004 : sneaky(a) && sneaky(b) ? .004 : sneaky(a) || sneaky(b) ? .02 + .01 * st(sneaky(a) ? b : a, 'hunt') : .06); if (rnd() > Math.min(p, .1) * (G.we && G.we.sea(z) ? WX.storm.fight : 1)) return;
  const [x, y] = pick(pairs), A = l.filter(f => f == x || f.n != y.n && !atWar(f.n, x.n) && atWar(f.n, y.n) && !sneaky(f)), B = l.filter(f => f == y || !A.includes(f) && !atWar(f.n, y.n) && A.some(a => atWar(a.n, f.n)) && !sneaky(f));
  const air = f => sum((Object.keys(RZ).filter(id => RZ[id].includes(z))).map(id => ((S().r[id].st[f.n] || [])[3]) || 0)) * (G.we && G.we.sea(z) ? 0 : .05), pow = L => (sum(L.map(f => st(f, 'gun'))) + Math.min(1, sum([...new Set(L.map(f => f.n))].map(n => air({ n })))) + (L.some(f => f.t == 'subs') ? .3 : 0)) * (.6 + .8 * rnd()), pa = pow(A) * (G.cb ? G.cb.sea(A, B, z) : 1), pb = pow(B) * (G.cb ? G.cb.sea(B, A, z) : 1), lost = [{}, {}];
  const hurt = (L, v, o) => { v *= .22; for (let i = 0; i < 40 && v > 0; i++) { const c = L.filter(count); if (!c.length) break; const f = pick(c), k = pick(Object.keys(f.s).flatMap(k => Array(Math.min(6, f.s[k])).fill(k))), c0 = SHIPS[k].cost / 40 * (SHIPS[k].hull || 1); if (v >= c0 * .7 || rnd() < v / c0 * .7) { v -= c0; sink(f, k); o[k] = (o[k] || 0) + 1; } else { f.hp = Math.max(.15, f.hp - v / Math.max(.3, value(f.s))); v = 0; } } };
  const va = sum(A.map(f => value(f.s))), vb = sum(B.map(f => value(f.s))); hurt(B, Math.min(pa, vb * 1.6), lost[1]); hurt(A, Math.min(pb, va * 1.6), lost[0]); const la = sum(Object.values(lost[0])), lb = sum(Object.values(lost[1]));
  const win = pa > pb * 1.25 ? 1 : pb > pa * 1.25 ? -1 : 0; if (G.cm) G.cm.seaEnded(A, B, la, lb, win); for (const f of win > 0 ? B : win < 0 ? A : []) if (count(f) && f.job != 'raid' && f.job != 'port') retreat(f);
  const mineA = A.some(f => f.n == me()), mineB = B.some(f => f.n == me()); if (la + lb && (mineA || mineB || la + lb > 4)) { const big = L => L.slice().sort((a, b) => st(b, 'gun') - st(a, 'gun'))[0].n, a = mineA ? me() : big(A), b = mineB ? me() : big(B), tell = (n, o) => `${The(n)} lost ${ships(o) || 'nothing'}`, ok = mineA ? win > 0 : mineB ? win < 0 : 0, t = `Battle in the ${SEAS[z][0]}: ${mineB ? tell(b, lost[1]) + '. ' + tell(a, lost[0]) : tell(a, lost[0]) + '. ' + tell(b, lost[1])}.`; G.news(t, mineA || mineB ? ok ? 'good' : win ? 'bad' : 'war' : '', [a, b]); if (la + lb > 5) G.story(t); } if (G.onSea) { const top = L => L.slice().sort((a, b) => st(b, 'gun') - st(a, 'gun'))[0].n; G.onSea({ z, a: mineA ? me() : top(A), b: mineB ? me() : top(B), la, lb, win }); } S().nv.last = { z, d: S().day, n: ((S().nv.last || {}).n || 0) + 1 };
};
const tick = () => {
  const V = S().nv; for (const n of powers()) sync(n);
  for (const f of V.f) if (f.p && S().day >= f.d1) { f.i++; f.z = f.p[f.i]; if (f.i >= f.p.length - 1) delete f.p; else { f.d0 = S().day; f.d1 = S().day + Math.round(hop(f.p[f.i], f.p[f.i + 1]) * (G.we ? G.we.sail(f.p[f.i]) : 1)); } memo = null; }
  if (S().day % 10 == 4) { V.f = V.f.filter(f => alive(f.n) && (count(f) || sum(Object.values(f.w)))); for (const f of V.f) { f.hp = Math.min(1, f.hp + (f.job == 'port' ? .1 * (G.dk ? G.dk.rate(f) : 1) : G.we && !f.p && G.we.sea(f.z) ? -.02 : .04) * (isP(f.n) ? G.bl.dock(f.n) : 1)); if (f.rest && f.rest <= S().day) { delete f.rest; if (f.job == 'port') f.job = FLEETS[f.t].job; } } memo = null; }
  if (!S().war.some(w => isP(w.a) && isP(w.b))) { if (S().day % 60 == 9) { V.h = {}; for (const n of powers()) if (n != me() || V.auto) admirals(n); } return; }
  for (const z of ZK) clash(z);
  if (S().day % 10 == 6) { V.h = {}; for (const n of powers()) { if (n != me() || V.auto) admirals(n); const h = calcLoss(n); if (h) V.h[n] = h; } if (V.h[me()] > .08 && !(V.warn > S().day - 200)) { V.warn = S().day; G.news(`Enemy ships cost you ${Math.round(V.h[me()] * 100)}% of your industry. Guard your convoys.`, 'bad', [me()]); } }
};
const fill = o => { if (!o || o.nv) return o; const was = G.S; o.nv = { f: [], no: {}, made: {}, h: {}, auto: 1 }; return o; };
// First day with ships: hand out the starting fleets, then match the number in older saves.
const begin = () => { for (const n of PID) { if (!alive(n) || N(n).nvs != null) continue; N(n).nvs = 0; for (const [t, z, s] of START[n] || []) { if ((N(n).navy || 0) < 1) break; found(n, t, z, s, s); } N(n).nvs = Math.round(sum(of(n).map(f => value(f.s))) * 100) / 100; if (S().day < (G.off ? G.t0 : 0) + 2) N(n).navy = N(n).nvs; sync(n); } };
return { F, of, name, count, value, ships, boats, comp, types, canBuild, found, missing, left, price, build, busy, plan, refit, gift, sync, st, at, side, share, land, canLand, open, edge, coast, homes, loss, send, setJob, goal, sail, path, hop, scrap, admirals, tick, fill, begin, RZ, next, pals, touch: () => { memo = null; }, seas, keys: () => { SK.length = 0; SK.push(...Object.keys(SHIPS)); learn(); } };
})();
