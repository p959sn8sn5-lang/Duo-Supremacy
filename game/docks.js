// The docks: your damaged fleets queue in port, and you choose which goes first. G.dk, saved in S.dk = { q: [fleet ids in order] }. Joins navy.js, loads after it.
// A fleet sent in from the sea keeps f.dk = { j: its job, z: its sea, m: whether you command it } and goes back by itself. Only for the player; other powers repair as before. Screen: docksview.js.
'use strict';
globalThis.DOCKS = { most: 4, each: 2, fast: 1.8, slow: .5, fit: .98, bad: .85 }; // berths at most, port levels for one more berth, repair in a berth and while waiting compared with an ordinary port, fit enough to leave, damaged enough to be listed while at sea
G.dk = (() => {
const { clamp, isP } = G, K = DOCKS, NV = G.nv, S = () => G.S, me = () => G.S.me, X = () => S().dk ||= { q: [] }, fleet = id => NV.F().find(f => f.id == id && f.n == me());
const berths = n => clamp(1 + Math.floor(G.bl.total(n, 'port') / K.each), 1, K.most), hurt = f => f.hp < K.fit && NV.count(f) > 0, here = f => f.job == 'port' && !f.p && hurt(f);
// Those you put in order come first, then whoever is hurt most.
const list = () => { const q = S().dk ? S().dk.q : [], at = f => { const i = q.indexOf(f.id); return i < 0 ? 1e6 : i; }; return NV.of(me()).filter(here).sort((a, b) => at(a) - at(b) || a.hp - b.hp || a.id - b.id); }, coming = () => NV.of(me()).filter(f => f.dk && f.p && hurt(f)), sea = () => NV.of(me()).filter(f => f.job != 'port' && !f.dk && f.hp < K.bad && NV.count(f)).sort((a, b) => a.hp - b.hp);
const rate = f => f.n != me() || !isP(f.n) ? 1 : list().indexOf(f) < berths(f.n) ? K.fast : K.slow, days = f => Math.max(10, Math.ceil((K.fit - f.hp) / (.1 * rate(f) * G.bl.dock(f.n))) * 10);
const order = ids => { const L = list().map(f => f.id); X().q = [...ids.filter(i => L.includes(i)), ...L.filter(i => !ids.includes(i))]; }, place = (id, i) => { const L = list().map(f => f.id).filter(x => x != id); L.splice(clamp(i, 0, L.length), 0, id); order(L); };
const port = f => NV.homes(f.n).slice().sort((a, b) => NV.sail(f.z, a) - NV.sail(f.z, b))[0], call = f => { if (!f || f.n != me() || f.dk || !hurt(f)) return false; f.dk = { j: f.job, z: NV.goal(f), m: f.man ? 1 : 0 }; delete f.rest; f.man = 1; NV.setJob(f, 'port'); NV.send(f, port(f)); return true; };
const out = f => { const d = f.dk; if (!d) return; delete f.dk; if (!d.m) delete f.man; NV.setJob(f, d.j); if (d.z != f.z || f.p) NV.send(f, d.z); };
const tick = () => { if (S().day % 10 != 5 || !isP(me())) return; for (const f of NV.of(me())) if (f.dk) { if (f.job != 'port') { if (!f.dk.m) delete f.man; delete f.dk; } else if (!hurt(f)) { out(f); G.news(`${NV.name(f)} is repaired and sails for the ${SEAS[NV.goal(f)][0]}.`, 'good', [f.n]); } } if (S().dk && S().dk.q.length) { const L = list().map(f => f.id); S().dk.q = S().dk.q.filter(i => L.includes(i)); } };
{ const t = G.su.tick; G.su.tick = (...a) => { const r = t(...a); if (!S().over) tick(); return r; }; }
return { K, X, fleet, berths, hurt, list, coming, sea, rate, days, order, place, call, out, port, tick };
})();
