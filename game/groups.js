// Army groups: several armies (armies.js) tied together under one name, which move and attack on one order. Only for the player. Rules only, the screens are in depotview.js.
// Saved in S.grp = { u: last number, l: [{ i, nm, a: [army numbers], to: region they are about to attack, d: day of that order }] }.
'use strict';
globalThis.GRULE = { most: 4, armies: 16, wait: 150, need: .75 }; // most: groups. armies: named armies the player may have when they are tied. wait: days a group gathers at most. need: strength against theirs below which a gathered group holds back
G.grp = (() => {
const { RM, sum, rn, ground, The, the } = G, M = G.am, K = GRULE, S = () => G.S, me = () => G.S.me;
const all = () => S() && S().grp ? S().grp.l : [], X = () => S().grp ||= { u: 0, l: [] }, get = i => all().find(g => g.i == i), armies = g => g.a.map(M.get).filter(a => a && a.n == me()), of = a => all().find(g => g.a.includes(a.i));
const places = g => [...new Set(armies(g).filter(a => a.at && !a.b && !a.v && !S().bat[a.at]).map(a => a.at))], troops = id => { const u = S().r[id].st[me()]; return u ? u.slice(0, 4) : [0, 0, 0, 0]; }, size = g => sum(armies(g).map(a => a.u));
// ---------- tying ---------- `ids`: regions. Troops there without a name get one.
const spots = () => MAP.R.map(r => r.id).filter(id => !S().bat[id] && (M.at(id, me()).length || ground(troops(id)) >= ARULE.found)).sort((a, b) => ground(troops(b)) - ground(troops(a)));
const armyAt = id => { const l = M.at(id, me()); if (l.length || S().bat[id] || ground(troops(id)) < ARULE.found || M.of(me()).length >= K.armies) return l; return [M.make(me(), id, '')]; };
const name = () => { const u = new Set(all().map(g => g.nm)); return ['First', 'Second', 'Third', 'Fourth', 'Fifth'].map(x => x + ' Army Group').find(x => !u.has(x)) || 'Army Group'; };
const tie = (nm, ids, g) => { const keep = g ? armies(g).filter(a => !a.at || S().bat[a.at]).map(a => a.i) : [], L = [...new Set([...keep, ...ids.flatMap(armyAt).map(a => a.i)])]; if (L.length < 2) return null; if (!g) { if (all().length >= K.most) return null; g = { i: ++X().u }; X().l.push(g); } g.nm = M.clean(nm) || g.nm || name(); g.a = L; for (const o of all().slice()) if (o != g) { o.a = o.a.filter(i => !L.includes(i)); if (!o.a.length) untie(o); } return g; };
const untie = g => { const x = X(); x.l = x.l.filter(o => o != g); };
// ---------- one order ----------
// Somebody stays behind when many leave.
const pack = (from, foe) => { const u = troops(from); if (foe) u[3] = 0; if (ground(u) >= 5 && u[0] && S().r[from].c == me()) u[0]--; return u; };
const gates = to => { const n = me(), A = G.adj(to).filter(a => G.access(n, S().r[a].c) && !S().bat[a]), L = A.filter(a => !G.bySea(a, to)); return L.length ? L : A.filter(a => G.canLand(n, S().r[to].c, G.nv.edge(a, to))); };
const trip = (from, to, u) => { const p = G.route(me(), from, to); return p ? G.tripDays(me(), p, u) : null; };
// What would happen: { err } or { foe, go: [[from, gate or target, days, units]], days, late: how many can't come }.
const plan = (g, to) => { const n = me(), c = S().r[to].c, foe = G.atWar(n, c); if (!foe && !G.access(n, c)) return { err: `You are not at war with ${the(c)}, and your troops may not enter.` }; const P = places(g); if (!P.length) return { err: 'All its armies are on the move or in battle. Wait until they arrive.' };
  const E = foe ? gates(to) : [to], o = []; if (!E.length) return { err: `There is no way for them into ${rn(to)}.` }; let rest = 0, no = 0;
  for (const f of P) { if (G.resting(f, n)) { rest = Math.max(rest, G.resting(f, n)); if (!E.includes(f)) { no++; continue; } } const u = pack(f, foe); if (!ground(u)) { no++; continue; } if (E.includes(f)) { o.push([f, f, 0, u]); continue; } const e = E.slice().sort((a, b) => G.dist(f, a) - G.dist(f, b)).slice(0, 2).map(e => [e, trip(f, e, u)]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1])[0]; if (!e) { no++; continue; } o.push([f, e[0], e[1], u]); }
  if (!o.length) return { err: rest ? `They just took this region and rest until ${G.dateText(rest)}.` : `None of them finds a way to ${rn(to)} through friendly land.` }; if (!foe && o.every(x => x[0] == to)) return { err: `They are in ${rn(to)} already.` };
  const near = o.every(x => x[0] == x[1]), leg = foe ? Math.max(...o.map(x => G.legDays(n, x[1], to, x[3]))) : 0; return { foe, go: o, late: no, near: foe && near && !rest, days: Math.max(rest ? rest - S().day : 0, ...o.map(x => x[2])) + leg }; };
const force = (to, L) => { const o = {}; for (const [, e, , u] of L) { const q = o[e] ||= { n: me(), u: [0, 0, 0, 0], sea: G.bySea(e, to), from: e }; u.forEach((x, i) => q.u[i] += x); } return Object.values(o); };
const strike = (g, to, L) => { delete g.to; delete g.d; const ms = G.assault(me(), to, L); return ms.length; };
const send = (g, to) => { const p = plan(g, to); if (p.err) return p; delete g.to; delete g.d; if (!p.foe) { let n = 0; for (const [f, , , u] of p.go) if (f != to && G.order(me(), f, to, u)) n++; return n ? p : { err: 'They can’t leave now.' }; }
  if (p.near) return strike(g, to, p.go.map(x => [x[0], x[3]])) ? p : { err: 'They can’t attack now.' };
  g.to = to; g.d = S().day; for (const [f, e, , u] of p.go) if (f != e) G.order(me(), f, e, u); return p; };
const halt = g => { delete g.to; delete g.d; };
// Once everyone stands at the border, they attack together.
const run = g => { const to = g.to, n = me(), c = S().r[to].c, tell = (t, k = '') => { halt(g); G.news(t, k, [n]); }; if (!G.atWar(n, c)) return tell(G.access(n, c) ? `${rn(to)} is in friendly hands. ${g.nm} waits for orders.` : `${g.nm} calls off its attack: you are not at war with ${the(c)}.`);
  const E = gates(to), A = armies(g), L = places(g), late = S().day - g.d > K.wait; if (!E.length) return tell(`${g.nm} can no longer get to ${rn(to)}.`, 'bad'); if (!late && (A.some(a => a.v || a.b) || L.some(f => E.includes(f) && G.resting(f, n)))) return;
  const H = L.filter(f => E.includes(f) && !G.resting(f, n)).map(f => [f, pack(f, 1)]).filter(x => ground(x[1])); if (!H.length) return tell(`${g.nm} could not gather for the attack on ${rn(to)}.`, 'bad');
  if (!S().bat[to] && G.ratio(to, force(to, H.map(([f, u]) => [f, f, 0, u])), c) < K.need) return tell(`${g.nm} stands at the border, but ${rn(to)} is too strong now. It waits for orders.`, 'bad');
  if (strike(g, to, H)) G.news(`${g.nm} attacks ${rn(to)}.`, 'good', [n]); };
const tick = () => { const s = S(); if (!s.grp || s.day % 2) return; for (const g of s.grp.l.slice()) { g.a = armies(g).map(a => a.i); if (!g.a.length) { untie(g); G.news(`Nothing is left of ${g.nm}.`, 'bad', [me()]); continue; } if (g.to) run(g); } };
const day0 = G.day; G.day = (...a) => { const r = day0(...a); if (S() && S().grp && !S().over) tick(); return r; };
return { all, get, armies, of, places, size, spots, tie, untie, name, plan, force, send, halt, tick, troops, full: () => all().length >= K.most };
})();
