// Worn-out armies: who lost troops in battle, where fresh ones come from, and a quiet place to rest. Only for the player. Rules only, the buttons are in refillview.js.
// A named army remembers how strong it was before its battles (a.hi). Fresh troops are ones that no named army has, far from the enemy, and new ones from the factories.
// Saved in S.rf = { on: keep sending until everyone is full, one: [army numbers asked for one by one] }; a march that brings fresh troops carries m.rf = army number.
'use strict';
globalThis.REFILL = { days: 75, tired: .5, worn: .9, old: 1095 }; // days: longest way for fresh troops. tired: below this share an army should rest. worn: below this it counts as worn. old: after so many days without a battle the army is used to its size
G.rf = (() => {
const { RM, sum, ground, rn } = G, M = G.am, K = REFILL, S = () => G.S, me = () => G.S.me, X = () => S().rf ||= { on: 0, one: [] }, st = id => S().r[id].st[me()] || [0, 0, 0, 0];
const full = a => Math.min(Math.max(a.hi || 0, a.u), M.size(me())), share = a => full(a) ? a.u / full(a) : 1, coming = a => sum(S().mv.filter(m => m.rf == a.i && m.n == me()).map(m => ground(m.u))), lack = a => Math.max(0, full(a) - a.u - coming(a));
const worn = () => M.of(me()).filter(a => share(a) < K.worn && full(a) - a.u >= 1).sort((a, b) => share(a) - share(b));
const foes = id => RM[id].n.concat(RM[id].s).some(a => G.atWar(me(), S().r[a].c)), safe = id => G.access(me(), S().r[id].c) && !S().bat[id] && !RM[id].n.some(a => G.atWar(me(), S().r[a].c));
// Troops without a name in a safe region. One stays where people are unhappy.
const spare = id => { const u = st(id).slice(0, 3), g = ground(u); if (!g || !safe(id) || G.resting(id, me())) return [0, 0, 0]; let keep = sum(M.at(id, me()).map(a => a.u)) + (S().r[id].c == me() && (S().r[id].un || 0) > 20 ? 1 : 0); for (const i of [0, 2, 1]) { const x = Math.min(keep, u[i]); u[i] -= x; keep -= x; } return u; };
const way = (from, to, u) => { const p = G.route(me(), from, to); return p ? G.tripDays(me(), p, u) : 1e9; };
const sources = a => MAP.R.map(r => r.id).filter(id => id != a.at && S().r[id].st[me()] && ground(spare(id))).sort((x, y) => G.dist(x, a.at) - G.dist(y, a.at)).slice(0, 8);
const can = a => a.at && !S().bat[a.at] && G.su.level(me(), a.at) < 2 && G.access(me(), S().r[a.at].c);
// Sends what there is. Gives [units sent, how many armies got some, units still missing].
const fill = L => { let n = 0, k = 0, left = 0; for (const a of L) { let need = lack(a); if (need && can(a)) { let got = 0; for (const id of sources(a)) { if (!need) break; const s = spare(id), u = [0, 0, 0, 0]; let w = need; while (w > 0 && sum(s)) { const i = [0, 1, 2].sort((x, y) => s[y] - s[x])[0]; s[i]--; u[i]++; w--; } if (way(id, a.at, u) > K.days) continue; const m = G.order(me(), id, a.at, u); if (!m) continue; m.rf = a.i; got += ground(m.u); need -= ground(m.u); } if (got) { n += got; k++; } } left += need; } return [n, k, left]; };
const all = () => { X().on = 1; return fill(worn()); }, one = a => { const x = X(); if (!x.one.includes(a.i)) x.one.push(a.i); return fill([a]); }, stop = () => { S().rf = { on: 0, one: [] }; }, wanted = a => !!(S().rf && (S().rf.on || S().rf.one.includes(a.i)));
// The nearest quiet region of their own country with good supply.
const haven = a => a.at && !S().bat[a.at] && !G.resting(a.at, me()) ? G.regs(me()).filter(id => id != a.at && safe(id) && !G.su.level(me(), id)).sort((x, y) => G.dist(a.at, x) - G.dist(a.at, y)).slice(0, 5).map(id => [id, way(a.at, id, st(a.at))]).filter(x => x[1] < K.days).sort((x, y) => x[1] - y[1])[0] || null : null;
const rest = a => { const h = haven(a); if (!h) return null; const u = st(a.at).slice(); if (S().r[a.at].c == me() && u[0] && ground(u) > 1) u[0]--; const m = G.order(me(), a.at, h[0], u); if (!m) return null; one(a); return h; };
const tired = a => share(a) < K.tired && a.at && foes(a.at);
// How strong an army was before its battles.
const note = () => { for (const a of M.of(me())) if (a.b || a.at && S().bat[a.at]) { a.hi = Math.max(a.hi || 0, a.u); a.hd = S().day; } else if (a.hi && S().day - (a.hd || 0) > K.old) delete a.hi; };
const e0 = M.ended; M.ended = (id, won, B, own) => { for (const a of M.of(me())) if (a.b == id || a.at == id) { a.hi = Math.max(a.hi || 0, a.u); a.hd = S().day; } return e0(id, won, B, own); };
const tick = () => { const s = S(); if (s.day % 5 != 4) return; note(); const x = s.rf; if (!x || !x.on && !x.one.length) return; const W = worn(); x.one = x.one.filter(i => W.some(a => a.i == i)); if (x.on && !W.length) { x.on = 0; G.news('Your armies are back at full strength.', 'good', [me()]); } fill(x.on ? W : W.filter(a => x.one.includes(a.i))); };
const day0 = G.day; G.day = (...a) => { const r = day0(...a); if (S() && !S().over) tick(); return r; };
(G.advice ||= []).push(['refill', n => { if (n != me() || S().rf && S().rf.on || !M) return null; const W = worn(), a = W.find(a => share(a) < .7); return a ? { k: 'do', w: 47, t: W.length > 1 ? `${W.length} armies are worn out` : `${a.nm} is worn out`, d: 'Fresh troops from behind the lines can bring them back to full strength.', a: 'refill', b: 'Show worn-out armies' } : null; }]);
return { X, full, share, lack, coming, worn, fill, all, one, stop, wanted, haven, rest, tired, can, safe, spare };
})();
