// Patents: who finds an invention first may sell it, share it or guard it, and can go after those who copy it.
/* Load after econ.js and tech.js. Saved in S.pt, old saves get it by themselves, it has its own dice. The player and the computer powers follow the same rules.
   Who owns an invention is never saved: it is the country that knew it first, until the patent runs out.
   S.pt: def {country: 'guard' | 'sell' | 'share'} for everything it finds, pol {country: {invention: the same}} for one, lic {invention: {country: day}} paid for or got for free, cp [{ id, by, of, d, st: '' | 'paid' | 'no' | 'let' }] copied */
'use strict';
globalThis.PATENT = { // all the numbers to tune
  years: 12, guard: 1.2, other: 1.05, sold: .72, free: .72,  // how long one lasts; research time of the others when it is guarded, when it is for sale and they didn't buy, when they did, when it is shared
  fee: .0035, like: .25,                                      // price of a license, as a share of the buyer's GDP; what a friend thinks of it each month
  copy: .5, copyAI: .012, mad: [12, 8], caught: .7,           // work saved by copying; chance each month that a power copies; opinion and trust lost; chance that it comes out
  fine: 2.5, askMad: 6, war: .5 };                            // what a copier pays, in licenses; what asking costs when they refuse
G.pt = (() => { if (!G.ec || !G.te) return undefined;
const { N, clamp, sum, isP, alive, powers, boss, atWar, the, The } = G, S = () => G.S, me = () => S().me, C = G.ec, E = G.te, K = PATENT, POL = G.pol;
const X = () => { const s = S(); return s.pt ||= { def: {}, pol: {}, lic: {}, cp: [], m: s.day, sd: ((s.seed0 || s.seed || 7) ^ 90210) | 0, t0: s.day }; };
const rnd = () => { const x = X(); let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const on = () => S() && S().pt;
// ---------- who owns what ----------
let memo = {}; const day = (n, id) => { const t = E.info(id); return t.end || !E.k(n) ? null : E.k(n).done[id]; };
const owner = id => { const key = S().seed0 + '|' + S().day; if (memo.k != key) memo = { k: key, o: {} }; if (id in memo.o) return memo.o[id]; let b = null, d = 1e9; for (const n of Object.keys(S().n)) if (isP(n)) { const q = day(n, id); if (q != null && q < d) { d = q; b = n; } } return memo.o[id] = b && alive(b) && d > (G.t0 || 0) + 1 && d + K.years * 365 > S().day && d > 1 ? b : null; };
const ends = id => day(owner(id), id) + K.years * 365, of = n => E.k(n) ? Object.keys(E.k(n).done).filter(id => owner(id) == n).sort((a, b) => E.k(n).done[b] - E.k(n).done[a]) : [];
const ai = n => G.enemies(n).some(isP) || S().ten > 65 ? 'guard' : C.debt(n) > .4 || POL.gov(n) == 'dem' ? 'sell' : 'guard', base = n => X().def[n] || (n == me() ? 'sell' : ai(n)), rule = (n, id) => (X().pol[n] || {})[id] || base(n), friend = (a, b) => G.allied(a, b) || boss(a) == b || boss(b) == a;
const fee = n => C.gdp(n) * K.fee, had = (n, id) => (X().lic[id] || {})[n], free = (n, id) => { const o = owner(id); return !!o && rule(o, id) == 'share' && friend(o, n); };
// How long the others need: read by the research file.
const slow = (n, id) => { if (!on()) return 1; const o = owner(id); if (!o || o == n) return 1; if (had(n, id)) return K.sold; if (free(n, id)) return K.free; return rule(o, id) == 'guard' ? K.guard : K.other; };
const stale = n => { const q = E.k(n); if (q) delete q.tm; }, setDef = (n, r) => { X().def[n] = r; delete X().pol[n]; powers().forEach(stale); }, set = (n, id, r) => { (X().pol[n] ||= {})[id] = r; powers().forEach(stale); };
// ---------- buying and copying ----------
const whyBuy = (n, id) => { const o = owner(id); return !o || o == n ? 'Nobody owns this' : had(n, id) ? 'You have bought it' : atWar(n, o) ? 'You are at war' : rule(o, id) == 'guard' ? 'They don’t sell it' : G.op(o, n) < -40 ? 'They don’t trust you' : C.purse(n) < fee(n) ? 'You can’t pay for it' : ''; };
const buy = (n, id) => { if (whyBuy(n, id)) return false; const o = owner(id), v = fee(n); C.K(n).m -= v; C.K(o).m += v; (X().lic[id] ||= {})[n] = S().day; stale(n); G.addOp(o, n, 2); C.touch(); if (o == me()) { X().got = (X().got || 0) + v; X().new = (X().new || 0) + v; } return true; };
const copied = (n, id) => X().cp.find(c => c.id == id && c.by == n), whyCopy = (n, id) => { const o = owner(id); return !o || o == n ? 'Nobody owns this' : copied(n, id) ? 'You have copied it already' : had(n, id) || free(n, id) ? 'You may use it anyway' : !E.fits(n, id) ? 'You can’t use it yet' : ''; };
const copy = (n, id) => { if (whyCopy(n, id)) return null; const o = owner(id), g = E.k(n).pg ||= {}, seen = rnd() < K.caught; X().cp.push({ id, by: n, of: o, d: S().day, st: seen ? '' : 'hid' }); g[id] = (g[id] || 0) + K.copy; if (seen) { G.addOp(o, n, -K.mad[0]); G.addTr(o, n, -K.mad[1]); } if (g[id] >= 1) E.learn(n, id); return { seen, o }; };
const thieves = n => X().cp.filter(c => c.of == n && !c.st && alive(c.by) && isP(c.by)), fine = c => fee(c.by) * K.fine, odds = c => clamp(.45 + (G.op(c.by, c.of) + 10) / 160 + Math.log(Math.max(.05, G.strength(c.of)) / Math.max(.05, G.strength(c.by))) * .12 + (boss(c.by) == c.of ? .5 : 0), .05, .95);
const ask = c => { const p = rnd() < odds(c), v = Math.min(fine(c), Math.max(0, C.purse(c.by))); if (p && v > 0) { c.st = 'paid'; C.K(c.by).m -= v; C.K(c.of).m += v; G.addOp(c.by, c.of, -2); (X().lic[c.id] ||= {})[c.by] = S().day; } else { c.st = 'no'; G.addOp(c.by, c.of, -K.askMad); G.addOp(c.of, c.by, -K.askMad); } C.touch(); return p ? v : 0; };
const ban = c => { c.st = 'let'; return G.mk ? G.mk.ban(c.of, c.by, ' over stolen inventions') : false; }, forgive = c => { c.st = 'let'; G.addOp(c.by, c.of, 6); };
// ---------- every month ----------
const month = () => { const x = X(), d = S().day, m = me(); if (x.m == d) return; x.m = d; x.cp = x.cp.filter(c => c.d + K.years * 365 > d); if (x.cp.length > 60) x.cp = x.cp.slice(-60); for (const id in x.lic) if (!owner(id)) delete x.lic[id]; for (const n in x.pol) for (const id in x.pol[n]) if (owner(id) != n) delete x.pol[n][id]; if (x.new && d % 360 < 30) { G.news(`Other countries paid you ${C.money(x.new)} for your inventions in the last year.`, 'good', [m]); x.new = 0; }
  for (const n of powers()) { if (!E.k(n)) continue; const a = of(n).some(id => rule(n, id) == 'share'); if (a) for (const b of powers()) if (b != n && friend(n, b) && G.op(b, n) < 60) G.addOp(b, n, K.like);
    if (n == m) continue; for (const id of E.k(n).go) { const o = owner(id); if (!o || o == n || had(n, id) || free(n, id)) continue; if (!whyBuy(n, id)) { if (G.op(n, o) > -25 && C.debt(n) < C.credit(n) * .6 && rnd() < .2) buy(n, id); }
      else if (!copied(n, id) && rnd() < K.copyAI * (POL.gov(n) == 'dem' ? .5 : 1.5) * (G.op(n, o) < 0 ? 1.6 : .7)) { const r = copy(n, id); if (r && r.seen && o == m) G.news(`${The(n)} copies your invention “${E.info(id).name}”.`, 'bad', [n]); } }
    for (const c of thieves(n)) if (c.by != m && rnd() < .15) ask(c); else if (c.by == m && rnd() < .15 && !S().over) { c.st = 'no'; G.addOp(n, m, -4); G.news(`${The(n)} is furious that you copied “${E.info(c.id).name}”.`, 'bad', [n]); if (G.mk && G.op(n, m) < -20 && rnd() < K.war) G.mk.ban(n, m, ' over stolen inventions'); } } };
// Spies who copy the work of others leave a trace too.
const c0 = E.copy; E.copy = (a, n) => { const b = { ...(E.k(a).pg || {}) }, r = c0(a, n); if (r && on()) { const t = Object.keys(E.T).find(id => E.T[id].name == r && owner(id) == n); if (t && !copied(a, t)) X().cp.push({ id: t, by: a, of: n, d: S().day, st: 'hid' }); } return r; };
const mo0 = G.mn.month; G.mn.month = () => { mo0(); if (!S().over) month(); };
(G.advice ||= []).push(['patents', n => { if (!on()) return; const c = thieves(n)[0]; return c ? [{ k: 'do', w: 36, t: `${The(c.by)} copied your invention`, d: `“${E.info(c.id).name}”. You can make them pay, stop trading with them or let it go.`, a: 'patents', b: 'Patents' }] : []; }]);
return { X, owner, of, ends, rule, base, set, setDef, fee, had, free, slow, whyBuy, buy, whyCopy, copy, copied, thieves, fine, odds, ask, ban, forgive, month };
})();
