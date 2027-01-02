// Turns the lines in specialkit.js into units. Each nation is filled up to at least five lines, most great powers to seven. Loaded after special.js.
// Only nations in this game get them, and only for this age and the next. Ids: nation, underscore, line, step, like rma_31. Step 1 to 4 = the ages before 1936, 5 to 9 = the eras since.
// They need no orders: they join the mix of an army or a fleet like any other unit. Nothing is saved.
'use strict';
globalThis.KIT = (() => {
const R = KITROADS, AGES = 4, W = 3, LEAST = 5, EDGE = .05; // EDGE: what a great power's unit has on top
const GROUND = { m: ['mountain', 'hills'], j: ['jungle'], d: ['desert'], f: ['forest'], o: ['plains'], h: ['hills', 'forest'], c: ['city'] };
const NEED = [[0, 'medic', 'netw', 'exo', 'golem'], [0, 'mbt', 'ceram', 'ghost', 'grav'], [0, 'mis', 'shell', 'rail', 'grav'], [0, 'super', 'stealth', 'hyper', 'edge'], [0, 'ddg', 'vls', 'uuv', 'force']], SUB = [0, 'ssn', 'vls', 'uuv', 'force'];
const SPARE = ['shield', 'horse', 'engine', 'watch', 'raid', 'hawk', 'hunt']; // for a nation that nobody wrote lines for, such as one born in a civil war
const low = n => n.toLowerCase(), r2 = x => Math.round(x * 100) / 100, one = s => s.replace(/^(.*?ship)s of/, '$1 of').replace(/ies$/, 'y').replace(/([^s])s$/, '$1');
const plans = {}, made = {}, big = n => !!(KITNOW[n] || KITOLD[n]);
// a nation's extra lines: { road, names: nine of them, some empty, d, on }
const plan = n => plans[n] ||= (() => { const l = [], P = n in MINORS ? MINORS[n] : POWERS[n] ? [POWERS[n].name, POWERS[n].adj] : [n, n];
  const add = (road, d, ground, now, theme) => l.push({ road, d, now, theme, on: /^(shield|raid|hunt|beast)$/.test(road) ? GROUND[ground] : /^(horse|heavy)$/.test(road) ? ['plains'] : null });
  const read = (s, at) => { const [g, ...v] = s.split('|'); v.forEach((x, i) => { const [t, road, ...d] = x.split(':'); add(road, d.join(':'), g, 0, t); }); };
  const s = KITOLD[n] || KITSMALL[n] || KITLORE[n]; if (s) read(s);
  if (KITNOW[n] && !s) { const v = KITNOW[n].split(/\|(?=[a-z]+:)/); for (const x of v) { const [road, names, ...d] = x.split(':'); add(road, d.join(':'), 'h', names.split('|'), P[1] || P[0]); } }
  const has = SPECIAL.all[n] ? SPECIAL.all[n].filter(x => x.length).length : 0, used = l.map(x => x.road);
  for (const road of SPARE) { if (l.length + has >= LEAST) break; if (!used.includes(road)) add(road, R[road][2], 'h', 0, P[1] || P[0]); }
  return l; })();
const title = (L, i) => i > AGES && L.now ? L.now[i - AGES - 1] : `${L.theme} ${R[L.road][i > AGES ? 6 : 4].split('|')[i > AGES ? i - AGES - 1 : i - 1]}`;
const put = (n, q, i) => { const id = `${low(n)}_${q + 3}${i}`; if (TYPES[id] || SHIPS[id]) return 0; const L = plan(n)[q], [k, x, good] = R[L.road], now = i > AGES, e = i - AGES - 1, like = R[L.road][now ? 5 : 3].split(' ')[now ? e : i - 1], name = title(L, i), plus = big(n) ? EDGE : 0;
  const o = { of: n, like, name, d: L.d, good, line: q + 3, kit: 1, era: now ? e : i, ...(now ? {} : { age: i }) }, need = L.road == 'prowl' ? SUB : NEED[k]; if (now) { if (need[e]) o.need = need[e]; if (e < 4) o.old = need[e + 1]; if (L.pic) o.pic = L.pic + (e + 1); }
  if (k == 4) { const b = { ...SHIPS[like] }, s = one(name); for (const a of ['need', 'old', 'w', 'age']) delete b[a]; for (const a in x) b[a] = r2(b[a] * (x[a] + (a == 'cost' ? 0 : plus))); SHIPS[id] = { ...b, ...o, name: s, many: low(name) }; }
  else { const b = { a: 1.03, df: 1.03, ...x }; b.a = r2(b.a + plus); b.df = r2(b.df + plus); if (now) b.a = r2(b.a + e * .02); b.c = r2((b.c || 1) * Math.min(1.15, Math.max(.8, TYPES[like].c || 1))); if (L.road == 'hawk' && e > 2) b.m = 0; TYPES[id] = { k, w: W, ...b, ...o, ...(L.on ? { on: L.on } : {}) }; }
  return 1; };
const clear = () => { G.nv.keys(); for (const k in G.te.KC) delete G.te.KC[k]; if (G.S) G.nv.touch(); };
// make(nation, all): this age and the next, or all nine
const steps = all => { if (all) return [1, 2, 3, 4, 5, 6, 7, 8, 9]; const a = G.age(); return a < AGES ? [a, a + 1] : a == AGES ? [4, 5, 6, 7, 8, 9] : [5, 6, 7, 8, 9]; };
const make = (n, all) => { const key = all ? 9 : G.age(); if (made[n] == 9 || made[n] == key) return 0; made[n] = key; let c = 0; plan(n).forEach((L, q) => { for (const i of steps(all)) if (i <= AGES || R[L.road]) c += put(n, q, i); }); return c; };
const ready = () => { let c = 0; const s = G.S; for (const n in s.n) if (s.n[n].alive !== 0 && s.n[n].alive !== false) c += make(n); if (c) clear(); return c; };
// A saved fleet may hold ships of a nation that is gone: they must be known before the save is read.
const meet = o => { let c = 0; for (const f of o && o.nv && o.nv.f || []) for (const w of [f.s, f.w]) for (const id in w) if (!SHIPS[id] && /^\w+_\d\d$/.test(id)) { const n = id.split('_')[0].toUpperCase(); if (POWERS[n] || MINORS[n] || KITLORE[n] || KITOLD[n] || KITSMALL[n] || KITNOW[n]) c += make(n, 1); } if (c) clear(); };
const fresh0 = G.fresh, load0 = G.load, day0 = G.day;
G.fresh = (...a) => { const r = fresh0(...a); ready(); return r; };
G.load = o => { meet(o); const r = load0(o); ready(); return r; };
let at = -99, age = 0; G.day = (...a) => { const r = day0(...a), s = G.S; if (G.age() != age || Math.abs(s.day - at) > 9) { age = G.age(); at = s.day; ready(); } return r; };
// every line of a nation, for its card
const ids = (n, q) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `${low(n)}_${q + 3}${i}`).filter(x => TYPES[x] || SHIPS[x]), of0 = SPECIAL.of;
SPECIAL.of = n => { if (make(n, 1)) clear(); return [...of0(n), ...plan(n).map((L, q) => ids(n, q))].filter(l => l.length); };
// what an invention brings: one line of news instead of a stop for each
const came = (n, tech) => { const l = []; for (const T of [TYPES, SHIPS]) for (const id in T) if (T[id].kit && T[id].of == n && T[id].need == tech) l.push(T[id].many || T[id].name); if (l.length) G.news(`Your special units move with the times: ${l.join(', ')}.`, 'good', [n]); };
return { plan, make, ready, came, title, count: n => of0(n).filter(l => l.length).length + plan(n).length };
})();
