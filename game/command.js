// Commanders: generals and admirals with skills, who learn, get wounded, captured or killed, and are replaced for as long as the game runs.
// A general leads every battle in the region where they stand and in the regions next to it. An admiral leads one fleet.
// Everything is saved in S.cm. Commanders use their own dice, so the rest of an old game plays out as before.
'use strict';
/* Real people are only used where the name is safe to use. All Germans and Italians of the war years are invented. Everyone who comes later is invented.
   [name, woman?, born, land or sea, skills, level, face number] */
globalThis.FAMOUS = {
  JAP: [['Isoroku Yamamoto', 0, 1884, 'sea', ['car', 'bold'], 4, 51892]],
  USA: [['Chester Nimitz', 0, 1885, 'sea', ['hunt', 'car'], 3, 886], ['Omar Bradley', 0, 1893, 'land', ['sup'], 3, 894], ['Matthew Ridgway', 0, 1895, 'land', ['land'], 2, 1895]],
  GBR: [['Andrew Cunningham', 0, 1883, 'sea', ['bold'], 3, 1883], ['Bernard Montgomery', 0, 1887, 'land', ['gun'], 3, 1998], ['William Slim', 0, 1891, 'land', ['heat'], 3, 2004]],
  SOV: [['Georgy Zhukov', 0, 1896, 'land', ['arm', 'wall'], 4, 1896], ['Konstantin Rokossovsky', 0, 1896, 'land', ['gun'], 3, 2897]],
  FRA: [['Charles de Gaulle', 0, 1890, 'land', ['arm'], 3, 5013]],
  POL: [['Stanisław Maczek', 0, 1892, 'land', ['arm'], 3, 9135]],
  CHN: [['Sun Liren', 0, 1900, 'land', ['heat'], 3, 1902]],
};
// t: name, d: what it does, v: how much, f: when it counts (x.i is the unit type, or nothing when asked in general)
globalThis.CSKILL = {
  arm: { s: 'land', t: 'Tank expert', d: 'Tanks fight 15% better.', v: .15, f: x => x.i == null ? x.ter != 'mountain' && x.ter != 'jungle' : x.i == 1 },
  gun: { s: 'land', t: 'Gunner', d: 'Artillery fights 15% better.', v: .15, f: x => x.i == null || x.i == 2 },
  wall: { s: 'land', t: 'Stone wall', d: 'Troops defend 12% better.', v: .12, f: x => x.role == 'd' },
  city: { s: 'land', t: 'Siege master', d: 'Attacks on cities are 18% stronger.', v: .18, f: x => x.role == 'a' && x.ter == 'city' },
  rough: { s: 'land', t: 'Mountain fox', d: '14% better in mountains, hills and forest.', v: .14, f: x => /mountain|hills|forest/.test(x.ter) },
  heat: { s: 'land', t: 'Jungle and desert', d: '14% better in jungle and desert.', v: .14, f: x => /jungle|desert/.test(x.ter) },
  land: { s: 'land', t: 'Beach lander', d: 'Landings from the sea are 18% stronger.', v: .18, f: x => x.role == 'a' && !!x.sea },
  sup: { s: 'land', t: 'Quartermaster', d: 'Bad supply hurts only half as much.', v: 0, f: () => false },
  fast: { s: 'land', t: 'Never rests', d: 'Troops rest 5 days after taking a region, not 12.', v: 0, f: () => false },
  car: { s: 'sea', t: 'Carrier admiral', d: 'A fleet with carriers fights 15% better.', v: .15, a: 'gun', f: f => !!f.s.cv },
  bold: { s: 'sea', t: 'Gambler', d: 'The fleet fights 12% better, but this admiral runs a higher risk.', v: .12, a: 'gun', f: () => true },
  hunt: { s: 'sea', t: 'Submarine hunter', d: 'Hunts submarines 25% better.', v: .25, a: 'hunt', f: () => true },
  raid: { s: 'sea', t: 'Raider', d: 'Sinks 25% more trade.', v: .25, a: 'raid', f: () => true },
  amph: { s: 'sea', t: 'Landing expert', d: 'Helps landings 30% more.', v: .3, a: 'land', f: () => true },
};
globalThis.CRULE = { base: .03, xp: [0, 4, 12, 26, 48], kmd: 600, slots: 3, machines: 2060 }; // base: bonus per star. xp: points for each star. kmd: how far they travel in a day
G.cm = (() => {
const { RM, N, clamp, sum, rn, isP } = G, S = () => G.S, me = () => G.S.me, { the, The } = G, R = CRULE, K = CSKILL;
const M = () => S().cm, yr = () => G.lifeAt(), age = c => Math.floor(yr() - c.b), roll = () => { const s = M(); s.rs = s.rs + 0x6D2B79F5 | 0; let t = s.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(roll() * a.length)];
const hosts = () => [...new Set([...G.powers(), ...(G.alive(me()) ? [me()] : [])])], of = (n, t) => M().l.filter(c => c.n == n && (!t || c.t == t)), get = id => M().l.find(c => c.id == id);
const ADJ = {}, seas = () => { for (const r of MAP.R) ADJ[r.id] = new Set([...r.n, ...r.s]); }; seas();
const title = c => c.ai ? 'Battle mind' : c.t == 'sea' ? c.lv > 4 ? 'Grand Admiral' : 'Admiral' : c.lv > 4 ? 'Marshal' : 'General', full = c => `${title(c)} ${c.nm}`, stars = c => '★'.repeat(c.lv);
const fit = c => !(c.hurt > S().day) && !c.go;
// ---------- who is there ----------
const MIND = ['Argus', 'Atlas', 'Minerva', 'Oracle', 'Titan', 'Sibyl', 'Helios', 'Hydra', 'Kepler', 'Sphinx'];
const make = (n, t, o = {}) => {
  const p = G.ru.PEOPLE[G.ru.WHO[n]] || G.ru.PEOPLE.en, used = S().used = S().used || [], y = yr(), sk = Object.keys(K).filter(k => K[k].s == t), c = { id: ++S().uid, n, t, lv: 1, xp: 0, w: 0, d: S().day, sk: [] };
  if (o.real) { const [nm, f, b, , ks, lv, s] = o.real; Object.assign(c, { nm, f, b, s, lv, real: 1, sk: ks.slice(), lk: p.look }); used.push(G.ru.WHO[n] + nm); }
  else if (!o.human && y > R.machines && roll() < clamp(.12 + (y - R.machines) * .005, .12, .5)) Object.assign(c, { ai: 1, nm: pick(MIND) + ' ' + Math.floor(2 + roll() * 97), f: 0, b: Math.floor(y), s: Math.floor(roll() * 1e9), lk: 'pale', lv: 2, sk: [pick(sk)] });
  else { const f = roll() < clamp((y - 1950) * .006, 0, .45) ? 1 : 0; let nm = ''; for (let i = 0; i < 40; i++) { let l = pick(p.l); if (f && p.fem) l = p.fem(l); const a = pick(f ? p.f : p.m); nm = (p.first ? l + ' ' + a : a + ' ' + l).replace(/-/g, ' '); if (!used.includes(G.ru.WHO[n] + nm)) break; } used.push(G.ru.WHO[n] + nm); Object.assign(c, { nm, f, b: Math.floor(y - 40 - roll() * 14), s: Math.floor(roll() * 1e9), lk: p.mix ? pick(p.mix) : p.look, lv: roll() < .3 ? 2 : 1, sk: [pick(sk)] }); }
  if (G.os) G.os.teach(c); c.xp = R.xp[c.lv - 1]; return c; };
const slots = (n, t) => t == 'land' ? isP(n) ? R.slots : 1 : Math.min(2, Math.ceil(G.nv.of(n).filter(G.nv.count).length / 3));
const base = n => { const k = N(n), c = POWERS[n] && POWERS[n].cap; return c && S().r[c].c == n ? c : k.mus || G.bestMuster(n); };
const join = c => { M().l.push(c); if (c.t == 'land') c.at = base(c.n); else { const f = spare(c.n)[0]; c.at = f ? f.id : null; } bump(); return c; };
const spare = n => G.nv.of(n).filter(f => G.nv.count(f) && !M().l.some(c => c.t == 'sea' && c.at == f.id)).sort((a, b) => G.nv.value(b.s) - G.nv.value(a.s));
const hire = n => { let k = 0; for (const t of ['land', 'sea']) while (of(n, t).length < slots(n, t) && k++ < 9) join(make(n, t)); };
const fill = s => { if (!s || s.cm || G.S != s) return s; s.cm = { rs: (s.seed0 || s.seed || 7) ^ 0x5bd1e995, l: [], past: [], pow: [], auto: 1 };
  for (const n of hosts()) { for (const r of FAMOUS[n] || []) { const a = yr() - r[2]; if (a > 33 && a < 62 && of(n, r[3]).length < Math.max(1, slots(n, r[3]))) join(make(n, r[3], { real: r })); } hire(n); staff(n); } return s; };
// ---------- what they are worth ----------
let ver = 0, memo = null; const bump = () => { ver++; memo = null; G.nv && G.nv.touch(); };
const ready = n => { const k = S().day + '|' + ver; if (!memo || memo.k != k || memo.s != S()) memo = { k, s: S(), m: {} }; return memo.m[n] ||= M().l.filter(c => c.n == n && c.t == 'land' && c.at && fit(c)); };
const ctx = (id, role, sea) => ({ role, sea, ter: RM[id].t });
const gain = (c, x) => (G.os ? G.os.plus(c, x.role) : 0) + R.base * c.lv + sum(c.sk.map(k => K[k].s == 'land' && K[k].f(x) ? K[k].v : 0));
const lead = (n, id, role, sea) => { const l = ready(n); let b = null, v = -1; for (const c of l) if (c.at == id || ADJ[id].has(c.at)) { const g = gain(c, ctx(id, role, sea)) + (c.at == id ? .001 : 0); if (g > v) v = g, b = c; } return b; };
// How much better unit type i of country n fights in region id. 1 is normal.
const mul = (n, id, role, i, sea, from) => { if (!S() || !S().cm || n == 'XEN') return 1; const c = lead(n, id, role, sea); if (!c) return 1; const x = ctx(id, role, sea); x.i = i; let v = 1 + gain(c, x); if (c.sk.includes('sup')) { const s = G.su.mul(n, from && G.access(n, S().r[from].c) ? from : id); if (s < 1) v *= (1 + s) / 2 / s; } return v; };
const ofFleet = id => { if (!S() || !S().cm) return S() && S().cm; const K = G.kept; if (!K || typeof id != 'number') return M().l.find(c => c.t == 'sea' && c.at == id); let m = K.boats; if (!m) { m = K.boats = new Map(); for (const c of M().l) if (c.t == 'sea' && c.at != null && !m.has(c.at)) m.set(c.at, c); } return m.get(id); };
const sea = (f, a) => { if (!f.id || !S().cm) return 1; const c = ofFleet(f.id); if (!c || !fit(c)) return 1; return 1 + (a == 'gun' ? R.base * c.lv : 0) + sum(c.sk.map(k => K[k].s == 'sea' && K[k].a == a && K[k].f(f) ? K[k].v : 0)); };
// For the battle card: who leads on each side.
const vs = (B, id, own) => { const A = [...new Set(B.att.map(a => a.n))].map(n => lead(n, id, 'a', B.att.some(a => a.n == n && a.sea))).filter(Boolean).sort((a, b) => b.lv - a.lv)[0], D = lead(own, id, 'd'); return !A && !D ? '' : A && D ? `${full(A)} against ${full(D)}` : `${full(A || D)} leads the ${A ? 'attack' : 'defence'}`; };
// ---------- moving them ----------
const post = (c, at, man) => { if (c.t == 'sea') { const o = ofFleet(at), was = c.at; if (o && o != c) { o.at = was; delete o.man; } c.at = at; } else if (c.at != at || c.go) { if (c.at == at) delete c.go; else { const d = c.at ? 1 + Math.ceil(G.dist(c.at, at) / R.kmd) : 2; c.go = { to: at, d: S().day + d }; } } if (man) c.man = 1; bump(); return c; };
const staff = n => { // where the general staff wants everyone
  const mine = of(n), day = S().day; if (!mine.length) return; const war = !G.atPeace(n), man = c => c.man;
  const sl = mine.filter(c => c.t == 'sea'); for (const c of sl) { const f = c.at && G.nv.of(n).find(f => f.id == c.at); if (!f || !G.nv.count(f)) { const s = spare(n)[0]; c.at = s ? s.id : null; delete c.man; } else if (!man(c)) { const s = spare(n)[0]; if (s && G.nv.value(s.s) > G.nv.value(f.s) * 1.6) c.at = s.id; } }
  const gs = mine.filter(c => c.t == 'land'); for (const c of gs) if (!c.go && (!c.at || !G.access(n, S().r[c.at].c))) { const b = base(n); if (b) post(c, b); }
  if (war && gs.some(c => !man(c))) { const V = {}, add = (id, v) => { if (G.access(n, S().r[id].c)) V[id] = (V[id] || 0) + v; };
    for (const id in S().bat) { const B = S().bat[id], own = S().r[id], a = B.att.filter(x => x.n == n); if (a.length) { const w = 4 + sum(a.map(x => G.ground(x.u))); for (const f of new Set(a.map(x => x.from))) add(f, w); } else if (own.c == n || own.st[n] && B.att.some(x => G.atWar(x.n, n))) add(id, 4 + G.ground(own.st[n] || [0, 0, 0, 0]) + sum(B.att.map(x => G.ground(x.u)))); }
    for (const r of MAP.R) { const u = S().r[r.id].st[n]; if (u && G.ground(u) && r.n.some(a => G.atWar(n, S().r[a].c))) add(r.id, .5 + .3 * G.ground(u)); }
    const near = (a, b) => !!a && (a == b || ADJ[a].has(b)); for (const c of gs.filter(man)) for (const id in V) if (near(c.go ? c.go.to : c.at, id)) V[id] *= .3;
    for (const c of gs.filter(c => !man(c)).sort((a, b) => b.lv - a.lv)) { const here = c.go ? c.go.to : c.at, sc = id => V[id] * (1 + .5 * sum(c.sk.map(k => K[k].f({ role: 'd', ter: RM[id].t }) ? K[k].v : 0))) - (here ? G.dist(here, id) / 1500 : 0) + (here && near(here, id) ? V[id] * .4 : 0), b = Object.keys(V).sort((x, y) => sc(y) - sc(x))[0]; if (!b) break; if (!c.go && here != b && sc(b) > (V[here] ? sc(here) * 1.3 : 0) + .3) post(c, b); const at = c.go ? c.go.to : c.at; for (const id in V) if (near(at, id)) V[id] *= .25; } }
  bump(); };
// ---------- what battles do to them ----------
const tell = (t, k, c, big) => { const mine = c.n == me(), foe = G.atWar(c.n, me()); if (mine || foe || big) G.news(t, k || (mine ? 'bad' : foe ? 'good' : ''), [c.n]); if (big) G.story(t); };
const WHY = { killed: 'fell in battle', sunk: 'went down with the flagship', taken: 'was captured', old: 'retired', died: 'died' };
const snap = c => ({ n: c.n, t: c.t, nm: c.nm, f: c.f, s: c.s, b: c.b, lk: c.lk, lv: c.lv, w: c.w, sk: c.sk, ai: c.ai, d: c.d, real: c.real, ex: c.ex });
const lose = (c, why, x = {}) => {
  const m = M(), t = `${full(c)} of ${the(c.n)} ${c.ai && why == 'killed' ? 'was destroyed in battle' : WHY[why]}${x.at ? (why == 'sunk' ? ' in the ' : why == 'taken' ? ' in ' : ' at ') + x.at : ''}${x.by && why == 'taken' ? ` by ${the(x.by)}` : ''}${why == 'old' || why == 'died' ? ` at the age of ${age(c)}` : ''}.`;
  m.l = m.l.filter(o => o != c); bump(); m.past.push({ ...snap(c), e: S().day, why }); const own = m.past.filter(p => p.n == c.n); if (own.length > 10) m.past.splice(m.past.indexOf(own[0]), 1);
  if (why == 'taken') { m.pow.push({ c, by: x.by, d: S().day }); if (N(x.by) && N(x.by).inf != null) N(x.by).inf = Math.min(150, N(x.by).inf + 10); }
  tell(t + (why == 'taken' && x.by == me() ? ' You gain 10 influence.' : ''), why == 'old' || why == 'died' ? '' : 0, c, c.lv > 3);
  if (c.n == me() && of(c.n, c.t).length < Math.max(1, slots(c.n, c.t)) && !S().over) { const a = make(c.n, c.t, { human: 1 }); let b = make(c.n, c.t); for (let i = 0; i < 5 && b.sk[0] == a.sk[0]; i++) b = make(c.n, c.t); G.stop({ k: 'cdr', o: { ...snap(c), e: S().day }, why, tx: t, p: [a, b], at: c.t == 'land' ? c.at : null }); }
};
const choose = (e, i) => { const c = e.p[i]; c.d = S().day; join(c); if (e.at && c.t == 'land' && G.access(c.n, S().r[e.at].c)) c.at = e.at; bump(); return c; };
const wound = (c, at) => { c.hurt = S().day + 40 + Math.floor(roll() * 70); bump(); tell(`${full(c)} of ${the(c.n)} was ${c.ai ? 'damaged' : 'wounded'} at ${at} and is out until ${G.dateText(c.hurt).replace(/^\d+ /, '')}.`, 0, c); };
const learn = (c, v, x) => { c.xp += v; while (c.lv < 5 && c.xp >= R.xp[c.lv]) { c.lv++; let t = `${full(c)} of ${the(c.n)} now has ${c.lv} stars`; if (c.lv == 3 || c.lv == 5 || !c.sk.length) { const a = Object.keys(K).filter(k => K[k].s == c.t && !c.sk.includes(k)), good = a.filter(k => K[k].v && (c.t == 'sea' ? K[k].f(x) : K[k].f(x) && k != 'gun')), k = pick(roll() < .7 && good.length ? good : a); if (k) { c.sk.push(k); t += ` and a new skill: ${K[k].t.toLowerCase()}`; } } if (c.n == me()) tell(t + '.', 'good', c, c.lv == 5); else if (c.lv == 5) G.story(t + '.'); bump(); } };
// sim.js calls this after every land battle, before anyone else hears of it. was: who held the region.
const ended = (id, won, B, was) => {
  if (!S().cm) return; const big = clamp(((B.la || 0) + (B.ld || 0)) / 5, 0, 1), at = rn(id), A = [...new Set(B.att.map(a => a.n).concat(B.an || []))].map(n => lead(n, id, 'a', B.att.some(a => a.n == n && a.sea))).filter(Boolean), D = lead(was, id, 'd');
  if (B.fought) { const go = (c, win, dealt, role, by) => { c.b1 = (c.b1 || 0) + 1; if (win) c.w++; learn(c, clamp(dealt * .35, .2, 3) + (win ? .6 * big : 0), { role, ter: RM[id].t, sea: B.att.some(a => a.sea) }); const near = c.at == id ? 1 : role == 'a' ? .8 : .35, r = roll(), k = (win ? .016 : .05) * near * big, w = (win ? .035 : .09) * near * big; if (r < k) { lose(c, 'killed', { at }); return 0; } if (r < k + w) wound(c, at); return 1; };
    for (const c of A) if (go(c, won, B.ld || 0, 'a', was) && won && c.n == (S().r[id].c) && !c.go) { c.at = id; if (c.sk.includes('fast') && S().r[id].rs && S().r[id].rs.n == c.n) S().r[id].rs.d = Math.min(S().r[id].rs.d, S().day + 5); bump(); }
    if (D && M().l.includes(D)) go(D, !won, B.la || 0, 'd', B.an); }
  // whoever still stands in a lost region gets away, or not
  if (won) for (const c of M().l.filter(c => c.t == 'land' && c.at == id && !c.go && G.atWar(c.n, S().r[id].c))) { if (roll() < .12) lose(c, 'taken', { at, by: S().r[id].c }); else { const n = G.bestMuster(c.n), near = [...ADJ[id]].find(a => S().r[a].c == c.n) || n; if (near) { c.at = near; bump(); } } }
};
const seaEnded = (A, B, la, lb, win, z) => { if (!S().cm) return; for (const [L, lost, dealt, w] of [[A, la, lb, win > 0], [B, lb, la, win < 0]]) for (const f of L) { const c = ofFleet(f.id); if (!c || !fit(c)) continue; if (w) c.w++; c.b1 = (c.b1 || 0) + 1; learn(c, clamp(dealt * .5, .2, 3) + (w ? .6 : 0), f); const gone = !G.nv.count(f), k = (gone ? .4 : lost ? .012 + .01 * Math.min(4, lost) : 0) * (w ? .5 : 1) * (c.sk.includes('bold') ? 1.5 : 1); if (roll() < k) lose(c, 'sunk', { at: SEAS[f.z][0] }); } };
// ---------- time ----------
const tick = () => { const m = M(); if (!m) return; const d = S().day; for (const c of m.l) { if (c.go && d >= c.go.d) { if (G.access(c.n, S().r[c.go.to].c)) c.at = c.go.to; else c.at = base(c.n); delete c.go; bump(); } if (c.hurt && c.hurt <= d) { delete c.hurt; bump(); } } if (d % 5 == 1) for (const n of hosts()) if (!G.atPeace(n)) staff(n); };
const month = () => {
  const m = M(), s = S(); if (!m) return; const H = hosts();
  for (const c of m.l.slice()) if (!G.alive(c.n)) { // the country is gone. The best of them fight on for someone else.
    const cap = POWERS[c.n] && POWERS[c.n].cap, own = cap && s.r[cap].c, h = c.lv > 2 && own && H.filter(p => p != own && G.atWar(p, own) && (G.op(p, c.n) > 0 || G.op(c.n, p) > 10) && of(p, c.t).length < slots(p, c.t) + 1).sort((a, b) => G.strength(b) - G.strength(a))[0]; if (h && !m.l.some(x => x.ex == c.n)) { const t = `${full(c)} escapes from ${the(c.n)} and fights on for ${the(h)}.`; c.ex = c.n; c.n = h; delete c.go; delete c.man; c.at = c.t == 'land' ? base(h) : (spare(h)[0] || {}).id || null; G.news(t, h == me() ? 'good' : '', [h]); G.story(t); bump(); } else { m.l = m.l.filter(x => x != c); bump(); } }
  for (const c of m.l) if (c.ex && G.alive(c.ex) && !G.boss(c.ex) && c.n != c.ex && H.includes(c.ex) && !G.atWar(c.n, c.ex)) { const t = `${full(c)} returns from exile to a free ${G.nm(c.ex)}.`; c.n = c.ex; delete c.ex; delete c.go; delete c.man; c.at = c.t == 'land' ? base(c.n) : (spare(c.n)[0] || {}).id || null; G.news(t, '', [c.n]); G.story(t); bump(); }
  for (const p of m.pow.slice()) { if (!G.alive(p.c.n)) m.pow = m.pow.filter(x => x != p); else if (!G.atWar(p.c.n, p.by)) { m.pow = m.pow.filter(x => x != p); m.past = m.past.filter(x => !(x.nm == p.c.nm && x.n == p.c.n && x.why == 'taken')); delete p.c.go; delete p.c.man; delete p.c.hurt; if (of(p.c.n, p.c.t).length <= slots(p.c.n, p.c.t)) { join(p.c); if (p.c.n == me()) G.news(`${full(p.c)} comes home from captivity.`, 'good', [me()]); } } }
  for (const c of m.l.slice()) { if (c.ai || !m.l.includes(c)) continue; const a = age(c); if (a > 60 && roll() < .0005 * Math.pow(1.11, a - 60)) lose(c, 'died'); else if (a > 66 && (G.atPeace(c.n) ? roll() < .03 : a > 74 && roll() < .04)) lose(c, 'old'); }
  for (const n of H) { const wait = s.q.some(q => q.k == 'cdr'); for (const t of ['land', 'sea']) if (of(n, t).length < slots(n, t) && !(n == me() && wait) && (n == me() || roll() < .5)) { const c = join(make(n, t)); if (n == me()) G.news(`${full(c)} takes a command.`, 'good', [n]); } staff(n); } };
const look = c => ({ s: c.s, f: c.f, age: clamp(yr() - c.b, 30, 84), look: c.lk, mil: 1, sea: c.t == 'sea', gov: 'aut', year: G.cy(), ...(G.off ? { fam: G.old.FAM[c.n] } : {}), tint: POWERS[c.n] ? POWERS[c.n].color : '#5b6e75', mood: c.n == me() ? .15 : G.atWar(c.n, me()) ? -.6 : 0 });
(G.drops ||= []).push(bump); // mindview.js: the world changed without the rules being called
return { seas, fill, of, get, age, title, full, stars, fit, slots, make, mul, sea, lead, ofFleet, vs, post, staff, ended, seaEnded, lose, choose, learn, tick, month, look, hosts, ready, spare, WHY, near: (n, id) => lead(n, id, 'd') };
})();
if (G.S) G.cm.fill(G.S);
