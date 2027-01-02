// Let the generals run a whole war: one switch for each war, and one for all of them. They move every army, defend, attack, land from the sea, use fleets and planes, call up reserves and set the factories to weapons.
// It uses the generals of minister.js and ai.js. What is new: a whole war (an enemy with all its friends) is handed over in one go, armies far behind the front come along, and what was set before comes back afterwards.
// Peace terms, nuclear weapons and new wars always stay with the player. Rules and words only, the page is in warbossview.js. Loads after minister.js, rear.js and orders.js.
// S.bos = { all: 1 = new wars too, how: 2 win it | 1 hold our land, fleet, sky, home: 0 = leave fleets, planes, reserves and factories to the player, f: {enemy: how}, t: {region: day until the army there stays with the player}, was: {what was set before}, r: [regions we held], log: [{d, t, k}] }
'use strict';
G.bos = (() => {
const { RM, N, sum, isP, rn, the, The, alive, atWar, atPeace, enemies, allied, boss, strength, ground, regs } = G, S = () => G.S, me = () => G.S.me, M = G.min, KEEP = 90;
const X = () => S().bos ||= { all: 0, how: 2, f: {}, t: {}, log: [] }, has = () => S() && S().bos, real = n => n != 'XEN' && alive(n);
// Everyone who fights on the same side as e against us.
const side = e => { const E = enemies(me()).filter(real), L = new Set([e]); let go = 1; while (go) { go = 0; for (const x of E) if (!L.has(x)) for (const y of L) if (boss(x) == y || boss(y) == x || allied(x, y)) { L.add(x); go = 1; break; } } return [...L].filter(x => E.includes(x)); };
// The wars of the player, each named after its strongest enemy: [leader, everyone in it]
const wars = () => { const o = [], did = new Set(); for (const e of enemies(me()).filter(real).sort((a, b) => isP(b) - isP(a) || strength(b) - strength(a))) { if (did.has(e)) continue; const L = side(e); L.forEach(x => did.add(x)); o.push([e, L]); } return o; };
const runs = e => has() && S().bos.f[e] > 0 && atWar(me(), e), on = () => has() && Object.keys(S().bos.f).some(runs), wins = () => on() && X().how == 2;
const log = (t, k = '') => { const l = X().log; l.unshift({ d: S().day, t, k }); l.length = Math.min(l.length, 20); };
// ---------- handing over and taking back ----------
const set = () => { const x = X(), m = M.X(); for (const e in x.f) if (atWar(me(), e)) m.f[e] = x.how; }, tools = () => { const x = X(), m = M.X(), w = x.was ||= {};
  // Changed on another page meanwhile? Then that is the choice now, for this war and after it.
  if (S().nv) { if (w.nv === undefined) w.nv = S().nv.auto; else if (S().nv.auto !== w.nvs) { x.fleet = S().nv.auto ? 1 : 0; w.nv = S().nv.auto; } S().nv.auto = w.nvs = x.fleet === 0 ? 0 : 1; }
  if (w.fly === undefined) w.fly = m.fly ?? null; else if (!!m.fly != w.flys) { x.sky = m.fly ? 1 : 0; w.fly = m.fly ?? null; } w.flys = x.sky !== 0; m.fly = +w.flys; if (w.flys && x.how == 2) { if (w.air === undefined && !m.air && S().gen < 2) { w.air = ''; m.air = 'help'; } } else airback();
  const P = N(me()), big = enemies(me()).filter(e => x.f[e] && isP(e)).some(e => strength(e) > strength(me()) * .3); if (x.home !== 0 && big && !m.work && !P.w0 && w.mk == null) { w.mk = 1; G.warFooting(me()); } else if (x.home === 0) makeback(); };
const airback = () => { const w = X().was || {}, m = M.X(); if (w.air !== undefined) { if (m.air == 'help') m.air = ''; delete w.air; } }, makeback = () => { const w = X().was || {}, P = N(me()); if (w.mk) { if (P.w0) { P.w = P.w0; delete P.w0; } delete w.mk; } };
const back = () => { const w = X().was || {}, m = M.X(); if (w.nv !== undefined && S().nv) S().nv.auto = S().nv.auto === w.nvs ? w.nv : S().nv.auto; if (w.fly !== undefined && !!m.fly == w.flys) { if (w.fly == null) delete m.fly; else m.fly = w.fly; } airback(); makeback(); delete X().was; X().t = {}; };
const give = (e, v = 1, quiet) => { const x = X(), m = M.X(), L = side(e); if (!L.length) return false; for (const a of L) { if (v) { x.f[a] = 1; m.f[a] = x.how; } else { delete x.f[a]; delete m.f[a]; x.no = { ...x.no, [a]: 1 }; } } if (v) { for (const a of L) if (x.no) delete x.no[a]; x.r = regs(me()); tools(); if (!quiet) log(`Took over the war against ${the(e)}.`); } else { log(`Gave the war against ${the(e)} back to you.`); if (!on()) back(); } M.wake(); return true; };
const all = v => { const x = X(); x.all = v ? 1 : 0; for (const [e] of wars()) if (!!runs(e) != !!v) give(e, v); if (v) delete x.no; }, how = v => { X().how = +v == 1 ? 1 : 2; set(); if (on()) tools(); M.wake(); }, opt = (k, v) => { const x = X(); if (on()) tools(); x[k] = v ? 1 : 0; if (on()) tools(); };
// ---------- one army stays with the player ---------- for good (the lock of minister.js), or for a while after an order
const yours = id => !!has() && X().t[id] > S().day || M.kept(id), take = (id, v) => { const x = X(); delete x.t[id]; if (v) M.X().r[id] = 0; else if (M.X().r[id] === 0) delete M.X().r[id]; M.wake(); };
let inside = 0; const mark = (n, to) => { if (!inside && !G.peeking && n == me() && on()) X().t[to] = S().day + KEEP; };
const order0 = G.order; G.order = (n, f, t, u) => { const r = order0(n, f, t, u); if (r) mark(n, t); return r; }; const as0 = G.assault; G.assault = (n, t, l) => { const r = as0(n, t, l); if (r && r.length) mark(n, t); return r; };
// ---------- what the generals may move ---------- also armies that stand far behind, unless a front next door is the player's own
const runs0 = M.runs; M.runs = id => { if (!has() || !on()) return runs0(id); if (X().t[id] > S().day && S().r[id].st[me()]) return false; if (runs0(id)) return true; if (M.X().r[id] != null) return false; return !RM[id].n.some(a => { const c = S().r[a].c; return c != me() && atWar(me(), c) && !(M.front(c) > 0); }); };
const drops0 = M.drops; M.drops = () => drops0() || !!wins() && X().sky !== 0 && !M.X().nojump;
// ---------- time ---------- every five days, and only while they run a war
const reserves = () => { if (!G.rr || X().home === 0 || atPeace(me())) return; const E = enemies(me()).filter(e => runs(e)), us = G.side ? G.side(me(), E[0]) : strength(me()), r = sum(E.map(strength)) / (us + 1), s = G.rr.step(), want = G.homeLost(me()) > .05 ? 3 : r > 1 ? 2 : r > .5 ? 1 : 0; if (want > s && !G.rr.whyStep(s + 1) && N(me()).mp > 20 && G.rr.setStep(s + 1)) { const w = X().was ||= {}; w.cu ??= s; log(['', 'Called the officers back from leave.', 'Called up the first reserves.', 'Called up everyone who can fight.'][s + 1]); } };
const home = () => { const x = X(); if (x.cu == null || !atPeace(me())) return; const s = G.rr.step(); if (s <= x.cu) { delete x.cu; return; } if (!G.rr.whyStep(s - 1)) G.rr.setStep(s - 1); };
const check = () => { const x = X(), n = me(), E = enemies(n).filter(real); for (const e in x.f) if (!E.includes(e)) delete x.f[e]; for (const e in x.no || {}) if (!E.includes(e)) delete x.no[e]; for (const id in x.t) if (x.t[id] <= S().day) delete x.t[id];
  // Somebody new joined: a friend of an enemy they already fight, or any new war if they have them all.
  for (const [e, L] of wars()) { const some = L.some(a => x.f[a]), fresh = L.filter(a => !x.f[a] && !(x.no && x.no[a])); if (fresh.length && (some || x.all)) { for (const a of fresh) { x.f[a] = 1; M.X().f[a] = x.how; } if (some) log(`${fresh.map(The).join(' and ')} joined the war.`); else log(`Took over the war against ${the(e)}.`); x.r ||= regs(n); } }
  if (!on()) { if (x.was) { if (x.was.cu != null) x.cu = x.was.cu; back(); } delete x.r; return; } set(); tools(); reserves();
  const now = regs(n), was = new Set(x.r || now), s = new Set(now); const got = now.filter(a => !was.has(a)), lost = [...was].filter(a => !s.has(a)); if (got.length) log(`Took ${list(got)}.`, 'good'); if (lost.length) log(`Lost ${list(lost)}.`, 'bad'); x.r = now; };
const list = l => l.slice(0, 3).map(rn).join(l.length == 2 ? ' and ' : ', ') + (l.length > 3 ? ` and ${l.length - 3} more` : '');
const d0 = G.day; G.day = (...a) => { inside++; let r; try { r = d0(...a); } finally { inside--; } if (!has() || G.peeking || S().over || S().wt || !isP(me())) return r; const x = S().bos; if (x.cu != null && S().day % 10 == 4 && G.rr) home(); if ((x.all || x.was || Object.keys(x.f).length) && (S().day % 5 == 4 || x.nx)) check(); return r; };
// ---------- words ----------
const state = e => { const L = side(e), a = G.side ? G.side(me(), e) : strength(me()), b = sum(L.map(strength)), r = a / (b + 1); return r > 1.6 ? ['good', 'We are much stronger'] : r > 1.1 ? ['good', 'We are stronger'] : r > .85 ? ['hi', 'Both sides are about equal'] : r > .55 ? ['bad', 'They are stronger'] : ['bad', 'They are much stronger']; };
const does = e => !runs(e) ? 'You command this war yourself' : X().how == 2 ? 'Your generals want to win it' : 'Your generals hold our land';
return { X, has, side, wars, runs, on, wins, give, all, how, opt, yours, take, check, state, does, log, KEEP };
})();
