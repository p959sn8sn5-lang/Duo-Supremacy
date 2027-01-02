// Who is in control: the player, or somebody who works for them, for every department, war, army and fleet. Changes nothing by itself. Loads after cabinet.js and warboss.js. The page and the marks are in chargeview.js.
'use strict';
G.who = (() => {
const S = () => G.S, me = () => G.S.me, M = G.min, C = G.adv, MEN = { army: 'Generals', navy: 'Admirals' };
const B = () => G.bos, old = k => k in M.MINS, pol = k => k == 'police', has = k => pol(k) ? !!(G.mpo && G.mpo.X) : old(k) ? M.list().includes(k) : k == 'tree' ? !!G.tree : k == 'trade' ? !!G.ec : !!CABINET[k];
const chief = t => G.cm && S().cm ? G.cm.of(me(), t).sort((a, b) => b.lv - a.lv)[0] : null, led = k => { const c = k == 'army' ? chief('land') : k == 'navy' ? chief('sea') : null; return { t: c ? G.cm.full(c) : MEN[k], k, c }; }; // the highest officer speaks for all of them
// Everything answers the same: null is the player, otherwise { t: who, k: department, c: the general or admiral if one is there }
const dept = k => (pol(k) ? S().mpo && G.mpo.C(me()).a : old(k) ? M.serves(k) : C.works(k)) ? k in MEN ? led(k) : { t: pol(k) ? 'Police chief' : (old(k) ? M.MINS[k] : CABINET[k].t), k } : null;
const army = id => { const u = S().r[id].st[me()]; if (!u || !M.runs(id) || M.kept(id)) return null; const c = G.cm && S().cm ? G.cm.of(me(), 'land').find(c => c.at == id && !c.go) || G.cm.lead(me(), id, 'd') : null; return { t: c ? G.cm.full(c) : 'Generals', k: 'army', c }; };
const fleet = f => { if (!S().nv.auto || f.man) return null; const c = G.cm && G.cm.ofFleet ? G.cm.ofFleet(f.id) : null; return { t: c ? G.cm.full(c) : 'Admirals', k: 'navy', c }; };
const war = e => B() && B().runs(e) ? led('army') : null;
const armies = () => { const n = me(), o = []; for (const r of MAP.R) { const u = S().r[r.id].st[n], g = u ? G.ground(u) : 0; if (g > 0) o.push([r.id, g]); } return o.sort((a, b) => b[1] - a[1]); }, fleets = () => G.nv ? G.nv.of(me()).filter(f => G.nv.count(f)) : [], DEPTS = () => ['army', 'navy', 'air', 'police', 'econ', 'work', 'build', 'lab', 'home', 'tree', 'trade', 'heal', 'fore', 'spy', 'faith', 'star'].filter(has);
// ---------- giving and taking ----------
const give = (k, v) => { if (pol(k)) G.mpo.setAuto(v ? 1 : 0); else if (old(k)) M.give(k, v ? 1 : 0); else C.give(k, v ? 1 : 0); };
const setArmy = (id, v) => { if (B() && B().has()) delete S().bos.t[id]; const r = M.X().r; if (v) { if (r[id] === 0) delete r[id]; if (!M.runs(id)) M.hand(id, 1); } else { delete r[id]; if (M.runs(id)) r[id] = 0; } M.wake(); };
// One fleet can go to the admirals while the others stay: those are then marked as the player's.
const setFleet = (f, v) => { if (v) { if (!S().nv.auto) { S().nv.auto = 1; for (const x of fleets()) x.man = 1; if (B() && B().on()) { B().opt('fleet', 1); } } delete f.man; } else f.man = 1; };
const all = v => { for (const k of DEPTS()) if (!!dept(k) != !!v) give(k, v); if (!v) for (const k of C.KEYS) C.give(k, 0); const r = M.X().r; for (const id in r) if (v ? r[id] === 0 : r[id]) delete r[id]; if (v) for (const f of fleets()) delete f.man; if (B() && (v || B().has())) B().all(v ? 1 : 0); M.wake(); };
// [what the player runs, what others run]: departments, and each war
const count = () => { const o = [0, 0]; for (const k of DEPTS()) o[dept(k) ? 1 : 0]++; if (B()) for (const [e] of B().wars()) o[war(e) ? 1 : 0]++; return o; };
return { led, dept, army, fleet, war, armies, fleets, DEPTS, give, setArmy, setFleet, all, count, has };
})();
