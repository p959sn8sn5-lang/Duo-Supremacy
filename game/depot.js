// Storage: ships and machines put away in peace, which cost next to nothing, and called back when a war comes. Only for the player. Rules only, the screens are in depotview.js.
// Saved in S.dep = { n owner, s: { ship type: how many }, t: [0, tanks, guns, planes], q: [{ d: day they are ready, s, t }], g: age they were stored in, auto: come back by themselves, war: 1 while the war that woke them goes on }.
'use strict';
// wake: days until stored things are ready again. ship: industry saved each month for every point a ship costs. keep: what stored machines still cost of their upkeep. most: the largest saving, as a share of industry. rust: share of machines that are too old to use after an age has passed.
globalThis.DEPOT = { wake: 30, ship: .0035, keep: .15, most: .06, rust: .25 };
G.dep = (() => {
const { RM, N, sum, isP, alive, enemies, The, the, rn } = G, NV = G.nv, S = () => G.S, me = () => G.S.me, K = DEPOT, PRICE = [10, 28, 18, 20];
const has = () => S() && S().dep && S().dep.n == me(), age = () => G.dz ? G.dz.period() : G.age();
const big = () => enemies(me()).some(e => isP(e) || e == 'XEN'), fresh = () => ({ n: me(), s: {}, t: [0, 0, 0, 0], q: [], g: age(), auto: 1, war: big() ? 1 : 0 }), X = () => has() ? S().dep : S().dep = fresh();
const look = () => has() ? S().dep : null, boats = s => sum(Object.values(s)), any = () => { const d = look(); return !!d && !!(boats(d.s) || sum(d.t)); };
// Designs of the player keep their plans while such a ship is stored, see arms.js.
const holds = k => { const d = S() && S().dep; return !!d && !!(d.s[k] || d.q.some(q => q.s[k])); };
// ---------- putting away ----------
const old = k => !NV.canBuild(k, me()), calm = f => !f.p && !(f.hp < .3) && NV.homes(me()).includes(f.z) && !enemies(me()).some(e => NV.at(e, f.z) > 0);
const fleets = k => NV.of(me()).filter(f => calm(f) && (!k || f.s[k])), ships = k => sum(fleets(k).map(f => f.s[k]));
// The number the other files read follows the real ships, the same way as when a fleet is disbanded.
const settle = v => { const P = N(me()); P.navy = P.nvs = Math.max(0, (P.navy || 0) + v); NV.touch(); NV.sync(me()); };
const take = (f, k, x) => { f.s[k] -= x; if (!f.s[k]) delete f.s[k]; f.w[k] = Math.max(0, (f.w[k] || 0) - x); if (!f.w[k]) delete f.w[k]; }, empty = () => { const V = S().nv; V.f = V.f.filter(f => f.n != me() || NV.count(f) || sum(Object.values(f.w))); };
const putShips = (k, x = 1) => { const d = X(); let n = 0; for (const f of fleets(k).sort((a, b) => a.hp - b.hp)) { const y = Math.min(x - n, f.s[k]); if (y <= 0) break; take(f, k, y); n += y; } if (!n) return 0; d.s[k] = (d.s[k] || 0) + n; empty(); settle(-NV.value({ [k]: n })); return n; };
const putFleet = f => { if (!calm(f) || !NV.count(f)) return 0; const d = X(), s = { ...f.s }; for (const k in s) d.s[k] = (d.s[k] || 0) + s[k]; S().nv.f = S().nv.f.filter(x => x != f); settle(-NV.value(s)); return boats(s); };
const stacks = i => G.regs(me()).map(id => [id, (S().r[id].st[me()] || [])[i] || 0]).filter(x => x[1] && !S().bat[x[0]] && !G.resting(x[0], me())), troops = i => sum(stacks(i).map(x => x[1]));
// Machines leave the quietest places first: no foreign land next door, then the largest pile.
const putTroops = (i, x = 1) => { const d = X(), edge = id => RM[id].n.some(a => !G.access(me(), S().r[a].c)) ? 1 : 0; let n = 0; for (const [id, h] of stacks(i).sort((a, b) => edge(a[0]) - edge(b[0]) || b[1] - a[1])) { const y = Math.min(x - n, h); if (y <= 0) break; S().r[id].st[me()][i] -= y; n += y; } d.t[i] += n; return n; };
const putOld = () => { let n = 0; for (const k in NV.boats(me())) if (old(k)) n += putShips(k, 99); return n; };
// ---------- bringing back ----------
const back = (s, t) => { const d = X(), q = { d: S().day + K.wake, s: {}, t: [0, 0, 0, 0] }; for (const k in s) { const x = Math.min(s[k], d.s[k] || 0); if (!x) continue; q.s[k] = x; d.s[k] -= x; if (!d.s[k]) delete d.s[k]; } (t || []).forEach((v, i) => { const x = Math.min(v, d.t[i]); q.t[i] = x; d.t[i] -= x; }); if (!boats(q.s) && !sum(q.t)) return null; const o = d.q.find(o => o.d == q.d); if (o) { for (const k in q.s) o.s[k] = (o.s[k] || 0) + q.s[k]; q.t.forEach((x, i) => o.t[i] += x); return o; } d.q.push(q); return q; };
const all = () => { const d = X(); return back({ ...d.s }, d.t.slice()); };
const say = (s, t) => [NV.ships(s), ...[1, 2, 3].filter(i => t[i]).map(i => `${t[i]} ${t[i] == 1 ? UNITS[i].one || UNITS[i].name.toLowerCase().replace(/s$/, '') : UNITS[i].name.toLowerCase()}`)].filter(Boolean).join(', ');
const serve = q => { const n = me(), c = NV.homes(n), L = NV.of(n).filter(f => !f.p && c.includes(f.z)); const s = { ...q.s }, v = NV.value(s);
  for (const k in s) for (const f of L) { const x = Math.min(s[k], (f.w[k] || 0) - (f.s[k] || 0)); if (x > 0) { f.s[k] = (f.s[k] || 0) + x; s[k] -= x; } } // gaps in the fleets first
  for (const k in s) if (!s[k]) delete s[k]; if (boats(s)) { const T = NV.types(n), sub = Object.keys(s).every(k => SHIPS[k].raid > SHIPS[k].gun), t = sub && T.includes('subs') ? 'subs' : ['battle', 'escort', ...T].find(t => T.includes(t)); const f = NV.found(n, t, c[0], { ...s }, s); f.nm = 'Reserve Fleet'; if (L.some(x => x.nm == f.nm)) f.nm += ' ' + f.no; }
  if (v) settle(v); if (sum(q.t)) { const m = N(n).mus && S().r[N(n).mus].c == n ? N(n).mus : G.bestMuster(n); if (m) q.t.forEach((x, i) => G.st(m, n)[i] += x); } G.news(`Back from storage: ${say(q.s, q.t)}.`, 'good', [n]); };
// ---------- money ---------- ships have no running costs of their own in the budget, so a stored ship pays a little back. Stored machines drop out of the army's upkeep.
const unit = () => { const m = G.mil(me()); return m ? G.upkeep(me()) / m : 0; }, saved = () => { const d = look(); if (!d) return 0; const q = unit() || .007, base = q / .007; return Math.min(K.most * G.output(me()), sum(Object.keys(d.s).map(k => SHIPS[k] ? d.s[k] * SHIPS[k].cost * K.ship * base : 0)) + sum(d.t.map((x, i) => x * PRICE[i])) * q * (1 - K.keep)); };
// What the budget has to be told: machines are gone from the upkeep already, so only the difference counts.
const entry = () => { const d = look(); return d ? saved() - sum(d.t.map((x, i) => x * PRICE[i])) * (unit() || .007) : 0; };
const inc0 = G.mn.inc; G.mn.inc = n => inc0(n) + (has() && n == me() && any() ? entry() : 0);
// ---------- time ----------
const seat = () => POWERS[me()] && POWERS[me()].cap, tick = () => { const s = S(); if (!s.dep) return; if (s.dep.n != me()) { delete s.dep; return; } const d = s.dep, n = me(); if (!alive(n)) return;
  for (const q of d.q.slice()) if (s.day >= q.d) { d.q = d.q.filter(x => x != q); serve(q); }
  const w = big(); if (!w) d.war = 0; else if (!d.war) { d.war = 1; if (d.auto && any()) { const q = all(); if (q) G.news(`War! Everything in storage is being made ready: ${say(q.s, q.t)}. It will serve by ${G.dateText(q.d)}.`, 'good', [n]); } }
  const c = seat(); if (c && s.r[c] && s.r[c].c != n && (any() || d.q.length)) { const o = { s: { ...d.s }, t: d.t.slice() }; for (const q of d.q) { for (const k in q.s) o.s[k] = (o.s[k] || 0) + q.s[k]; q.t.forEach((x, i) => o.t[i] += x); } d.s = {}; d.t = [0, 0, 0, 0]; d.q = []; G.news(`${rn(c)} has fallen, and everything in storage with it: ${say(o.s, o.t)}.`, 'bad', [n]); }
  if (s.day % 30 == 17) { const a = age(); if (a > d.g) { const k = Math.pow(1 - K.rust, a - d.g), t0 = sum(d.t); d.t = d.t.map(x => Math.floor(x * k + .5)); d.g = a; const l = t0 - sum(d.t); if (l) G.news(`A new age has begun. ${l} of the ${t0} machines in your storage are too old to use.`, '', [n]); } } };
const day0 = G.day; G.day = (...a) => { const r = day0(...a); if (S() && S().dep && !S().over) tick(); return r; };
(G.advice ||= []).push(['depot', () => { if (has() && any() && big()) return { k: 'bad', w: 64, t: 'You are at war, but part of your forces sleeps', d: `In storage: ${say(look().s, look().t)}. Call them back now, because getting ready takes time.`, a: 'depot', b: 'Open storage' }; if (big() || !isP(me()) || has() && S().dep.q.length) return null; const b = NV.boats(me()), x = sum(Object.keys(b).filter(old).map(ships)); return x > 3 && !enemies(me()).length ? { k: 'do', w: 18, t: `${x} of your ships are out of date`, d: 'In peace they can wait in storage, which saves money, and come back when a war starts.', a: 'depot', b: 'Open storage' } : null; }]);
return { look, X, any, holds, old, calm, ships, troops, putShips, putFleet, putTroops, putOld, back, all, say, saved, entry, tick, big, boats };
})();
