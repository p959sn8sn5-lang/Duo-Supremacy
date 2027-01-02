// Standing orders: simple rules the player switches on once and the staff follows without asking, and orders that wait for something to happen.
// Loads after know.js (it joins G.sift, so a question a rule answers never comes up), spies.js, siege.js and airlift.js. Rules and words only, the page is in ordersview.js.
// S.sto = { on: {rule: choice}, b: {region: {building: level}} what stood there, log: [{d, t}], w: [orders that wait], u: last id }. Nothing is saved or checked until the first rule is on.
// An order that waits: { i, k: 'hit' | 'back', f: [regions the troops stand in], to: target, c: what it waits for, x: a number for c, m: strength when it was given, d: day }
'use strict';
globalThis.STAND = {
  fort: { g: 'war', ic: 'tower', t: 'Rebuild what war destroys', d: 'Builders repair it as soon as the region is yours and quiet.', o: [['fort', 'Forts and guns'], ['all', 'Every building']] },
  guard: { g: 'war', ic: 'shield', t: 'Never leave it empty', d: 'If nobody stands guard, two units march there from the nearest place that can spare them.', o: [['cap', 'The capital'], ['fort', 'Capital and forts']] },
  stop: { g: 'war', ic: 'back', t: 'Break off hopeless attacks', d: 'Your troops go back before they are all lost.', o: [[.1, 'Almost lost'], [.25, 'Going badly']] },
  lift: { g: 'war', ic: 'crate', t: 'Feed the surrounded', d: 'Free planes fly food and ammunition to any army or city that is cut off.', o: [[1, 'Always']], on: () => !!G.al },
  gate: { g: 'war', ic: 'swords', t: 'Never open the gates', d: 'Hungry cities hold out, and nobody asks you about terms.', o: [[1, 'Always']], on: () => !!G.sg },
  fleet: { g: 'war', ic: 'ship', t: 'Bring damaged fleets home', d: 'They are repaired in port, then sail back to their old work.', o: [[.4, 'Badly damaged'], [.65, 'Damaged']] },
  calm: { g: 'home', ic: 'heart', t: 'Calm the people', d: 'A speech for 12 influence, at most once a month. It never uses your last 10.', o: [[35, 'Below 35%'], [50, 'Below 50%']] },
  spy: { g: 'home', ic: 'eye', t: 'Deal with caught spies', d: 'Sent home they bring you influence. Turned they lie for you, if it works.', o: [['swap', 'Send home'], ['turn', 'Turn them']] } };
// What an order can wait for. k: for which kind. x: numbers to choose from, with their words. on(to or region): makes sense here.
globalThis.WAITS = {
  odds: { k: 'hit', t: 'The odds are good', w: x => `once the chance to win reaches ${Math.round(x * 100)}%`, x: [[.55, '55%'], [.7, '70%'], [.85, '85%']] },
  fleet: { k: 'hit', t: 'Our fleet is there', w: () => 'once our fleet is off the coast', on: to => G.RM[to].s.length > 0 && G.nv.of(G.S.me).length > 0 },
  ally: { k: 'hit', t: 'An ally attacks too', w: () => 'once an ally fights there', on: () => G.nv.pals(G.S.me).length > 0 },
  ring: { k: 'hit', t: 'They are cut off', w: () => 'once no supplies reach them' },
  sky: { k: 'hit', t: 'The weather is good', w: () => 'once the weather is good', on: () => !!G.we },
  time: { k: 'hit', t: 'A day comes', w: x => `on ${G.dateText(x)}`, x: [[30, '30 days'], [60, '60 days'], [120, '120 days']] },
  half: { k: 'back', t: 'Too many have fallen', w: x => `when ${Math.round(x * 100)}% are left`, x: [[.7, '70% left'], [.5, 'Half left'], [.3, '30% left']] },
  near: { k: 'back', t: 'One way out is left', w: () => 'before the last way out closes' },
  lose: { k: 'back', t: 'The battle is being lost', w: () => 'when the battle is being lost' } };
G.sto = (() => {
const { RM, N, adj, sum, rn, isP, access, atWar, atPeace, enemies, allied, alive, ground, units, the, The } = G, S = () => G.S, me = () => G.S.me, R = id => S().r[id], MAX = 8, WALLS = ['fort', 'wall', 'coast', 'aa'];
const X = () => { const s = S(); return s.sto ||= { on: {}, b: {}, log: [], w: [], u: 0 }; }, has = () => S() && S().sto, rule = k => has() && has().on[k] || 0, regs = () => G.regs(me()), mine = id => R(id).c == me();
const log = (t, kind = '') => { const l = X().log; l.unshift({ d: S().day, t }); l.length = Math.min(l.length, 12); G.news(t, kind, [me()]); };
const kinds = () => rule('fort') == 'all' ? Object.keys(BUILD) : WALLS;
const set = (k, v) => { const L = STAND[k]; if (!L) return; const o = L.o.find(o => String(o[0]) == String(v)); if (!o) { delete X().on[k]; if (k == 'fort') X().b = {}; return; } X().on[k] = o[0]; if (k == 'fort') note(); };
// ---------- rebuilding ---------- what stood in each region is kept until it stands again, also while somebody else holds it
const note = () => { const B = X().b, K = kinds(); for (const id of regs()) { const now = R(id).b || {}, o = B[id] ||= {}; for (const k of K) if ((now[k] || 0) > (o[k] || 0)) o[k] = now[k]; if (!Object.keys(o).length) delete B[id]; } };
const lost = () => { const o = [], K = kinds(); for (const id in X().b) if (R(id) && mine(id)) for (const k of K) { const d = (X().b[id][k] || 0) - G.bl.lv(id, k); if (d > 0) o.push([id, k, d]); } return o; };
const fort = () => { note(); const n = me(), q = N(n).cq ||= [], did = {}; let c = 0; for (const [id, k, d] of lost()) { let open = d - q.filter(e => e[0] == id && e[1] == k && !e[2]).length; while (open-- > 0 && q.length < 24 && !S().bat[id]) { const w = G.bl.why(n, id, k); if (w) { if (/No room|As big/.test(w)) X().b[id][k] = G.bl.lv(id, k); break; } q.splice(Math.min(q.length, 1 + c++), 0, [id, k]); (did[id] ||= new Set()).add(BUILD[k].name.toLowerCase()); } }
  for (const id in did) log(`Your builders repair ${rn(id)}: ${[...did[id]].join(', ')}.`, 'good'); };
// ---------- guards ---------- places run by generals are their business
const runs = id => G.min ? G.min.runs(id) : S().gen > 0, busy = id => S().bat[id] || G.resting(id, me()) || G.bp && G.bp.busy(id) || G.min && G.min.kept(id) || waits().some(w => w.f.includes(id));
const posts = () => { const c = isP(me()) ? POWERS[me()].cap : null, L = c && mine(c) ? [c] : []; if (rule('guard') == 'fort') for (const id of regs()) if (id != c && (G.bl.lv(id, 'fort') || G.bl.lv(id, 'wall') || G.bl.lv(id, 'coast'))) L.push(id); return L; }, men = id => ground(R(id).st[me()] || [0, 0, 0]);
const guard = () => { const n = me(), P = posts(), keep = new Set(P); let k = 0; for (const id of P) { if (k > 2) return; if (men(id) || runs(id) || S().bat[id] || S().mv.some(m => m.n == n && m.p[m.p.length - 1] == id)) continue;
  const from = regs().filter(a => a != id && !busy(a) && men(a) > (keep.has(a) ? 3 : 2) && !(RM[a].n.some(b => atWar(n, R(b).c)) && men(a) < 6)).sort((a, b) => G.dist(a, id) - G.dist(b, id)).slice(0, 4);
  for (const a of from) { const u = R(a).st[n], t = [0, 0, 0, 0]; let l = 2; for (const i of [0, 2, 1]) { const x = Math.min(l, u[i]); t[i] = x; l -= x; } if (G.order(n, a, id, t)) { k++; log(`Two units march from ${rn(a)} to guard ${rn(id)}.`); break; } } } };
// ---------- battles ---------- the chance the attackers have now
const chance = id => { const B = S().bat[id]; return B && B.att.length ? G.odds(id, B.att.map(a => ({ n: a.n, u: a.u, sea: a.sea, from: a.from })), R(id).c, 30).win : 0; };
const stop = () => { for (const id of Object.keys(S().bat)) { const B = S().bat[id]; if (!B.att.length || B.att.some(a => a.n != me()) || S().day - B.d < 6 || !atWar(me(), R(id).c) || runs(B.att[0].from) || G.bp && B.att.some(a => G.bp.busy(a.from))) continue; if (chance(id) < rule('stop')) { const t = rn(id); G.retreat(id); log(`Your troops broke off the attack on ${t}. It could not be won.`, 'bad'); } } };
// ---------- fleets ---------- admirals do this themselves for the fleets they lead
const safe = f => { const h = G.nv.homes(f.n); return h.find(z => !enemies(f.n).some(e => G.nv.at(e, z) > G.nv.at(f.n, z) + .5)) || h[0]; };
const fleet = () => { const V = S().nv; if (!V) return; for (const f of G.nv.of(me())) { if (f.so) { if (f.job != 'port') { delete f.so; continue; } if (f.hp > .95) { const o = f.so; delete f.so; G.nv.setJob(f, o.j); G.nv.send(f, o.z); log(`${G.nv.name(f)} is repaired and sails back to the ${SEAS[o.z][0]}.`, 'good'); } continue; }
  if (V.auto && !f.man || f.job == 'port' || f.hp >= rule('fleet') || !G.nv.count(f)) continue; const z = safe(f); f.so = { j: f.job, z: G.nv.goal(f) }; G.nv.setJob(f, 'port'); G.nv.send(f, z); log(`${G.nv.name(f)} is damaged and comes home for repairs.`); } };
// ---------- the rest ----------
const lift = () => { const n = me(), C = G.ac; if (!G.al || atPeace(n) || !C.can(n)) return; for (const t of G.al.places(n)) { const F = C.idle(n); if (F < 1) return; if (G.al.of(t).some(c => c.n == n) || G.al.share(t) > .8 || G.al.inside(n, t) + R(t).ind * .5 < 2 || !C.near(n, t, 'lift')) continue; const p = Math.min(F, G.al.want(n, t)); if (G.al.would(n, t, p) < .2) continue; if (C.start(n, 'lift', t, p)) log(`Your planes fly supplies into ${rn(t)}.`, 'good'); } };
const calm = () => { const n = me(), P = N(n); if (!isP(n) || P.sta >= rule('calm') || P.inf < 22 || S().day - (X().cd ?? -99) < 30) return; if (G.pol.rally(n)) { X().cd = S().day; log(`Your speech calmed the people. Stability is ${Math.round(P.sta)}%.`, 'good'); } };
const held = {}; // questions a rule answers: true if it is settled
held.siege = e => rule('gate') && (log(`${rn(e.id)} refused to surrender, as you ordered.`), true);
held.spy = e => { const v = rule('spy'); if (!v || e.w != 'got') return false; const j = G.sp.X().jail.find(j => j.i == e.i); if (!j) return false; if (v == 'turn' && G.da && !G.da.room(me(), j.n)) return G.sp.judge(e.i, 'swap'), note2(j.n, 'sent home'), true; const t = G.sp.judge(e.i, v); note2(j.n, v == 'swap' ? 'sent home' : /gone/.test(t) ? 'asked to change sides, and was gone the next morning' : 'turned'); return true; };
const note2 = (n, how) => { const l = X().log; l.unshift({ d: S().day, t: `A spy from ${the(n)} was ${how}.` }); l.length = Math.min(l.length, 12); };
const s0 = G.sift; G.sift = o => has() && !G.peeking && !S().wt && held[o.k] && held[o.k](o) ? 2 : s0 ? s0(o) : 0;
// ---------- orders that wait ----------
const waits = () => has() && has().w || [], last = {}, army = id => R(id) && R(id).st[me()] || [0, 0, 0, 0], take = id => { const u = army(id).slice(0, 4); u[3] = 0; if (u[0] > 1) u[0]--; return u; };
const near = to => adj(to).filter(a => ground(army(a)) && access(me(), R(a).c)), zone = to => (G.nv.RZ[to] || [])[0];
const why = (k, f, to, c) => { const W = WAITS[c]; if (!W || W.k != k) return 'Choose what it waits for'; if (waits().length >= MAX) return `${MAX} orders are the most`; if (!f.length || !f.some(a => ground(army(a)))) return 'Nobody is here to follow it'; if (k == 'hit' && (!R(to) || access(me(), R(to).c) && R(to).c == me())) return 'That is yours already'; return ''; };
const add = (k, f, to, c, x) => { if (why(k, f, to, c)) return null; const s = X(), w = { i: ++s.u, k, f: f.slice(), c, d: S().day }; if (k == 'hit') w.to = to; if (WAITS[c].x) w.x = c == 'time' ? S().day + +x : +x; if (k == 'back') { w.m = ground(army(f[0])); s.w = s.w.filter(o => !(o.k == 'back' && o.f[0] == f[0])); } else s.w = s.w.filter(o => !(o.k == 'hit' && o.to == to && o.f.join() == w.f.join())); s.w.push(w); return w; };
const drop = i => { if (has()) has().w = has().w.filter(w => w.i != i); }, at = id => waits().filter(w => w.k == 'hit' && w.to == id || w.f.includes(id));
// From where they can attack today.
const ready = w => w.f.filter(a => ground(take(a)) && !G.resting(a, me()) && !(S().bat[a] && mine(a)) && adj(w.to).includes(a) && !(G.bySea(a, w.to) && !G.canLand(me(), R(w.to).c, G.nv.edge(a, w.to)))), force = (w, F = ready(w)) => F.map(a => ({ n: me(), u: take(a), sea: G.bySea(a, w.to), from: a }));
const odds = w => { const F = force(w), B = S().bat[w.to]; return F.length ? G.odds(w.to, [...F, ...B ? B.att.map(a => ({ n: a.n, u: a.u, sea: a.sea, from: a.from })) : []], R(w.to).c, 40).win : 0; };
const exits = id => adj(id).filter(a => access(me(), R(a).c) && !S().bat[a]), safest = id => { const q = a => Number(RM[id].n.includes(a)) * 6 - RM[a].n.filter(b => atWar(me(), R(b).c)).length * 2 + Math.min(5, men(a)) + (mine(a) ? 2 : 0); return exits(id).sort((a, b) => q(b) - q(a))[0]; };
const met = w => { const id = w.f[0], o = w.to && R(w.to).c; switch (w.c) {
  case 'odds': return S().day % 4 < 2 && odds(w) >= w.x; case 'time': return S().day >= w.x; case 'sky': return !G.we || !G.we.kind(w.to);
  case 'fleet': { const z = [...new Set([zone(w.to), ...w.f.filter(a => G.bySea(a, w.to)).map(a => G.nv.edge(a, w.to))])]; return G.nv.of(me()).some(f => !f.p && f.job != 'port' && G.nv.count(f) && z.includes(f.z)); }
  case 'ally': return !!S().bat[w.to] && S().bat[w.to].att.some(a => a.n != me() && allied(a.n, me())); case 'ring': return G.su.level(o, w.to) == 2;
  case 'half': return ground(army(id)) <= w.m * w.x; case 'near': return RM[id].n.some(a => atWar(me(), R(a).c)) && exits(id).length < 2; case 'lose': return !!S().bat[id] && S().day - S().bat[id].d > 2 && access(me(), R(id).c) && chance(id) > .65; } return false; };
const tick = () => { for (const w of waits().slice()) { const n = me(), id = w.f[0]; w.f = w.f.filter(a => R(a) && access(n, R(a).c) && (units(army(a)) || S().mv.some(m => m.n == n && m.p[m.p.length - 1] == a))); if (!w.f.length || S().day - w.d > 1460) { drop(w.i); if (w.k == 'hit') log(`Your order to attack ${rn(w.to)} is off. ${w.f.length ? 'It waited for four years.' : 'The troops for it are gone.'}`); continue; }
  if (w.k == 'hit') { const o = R(w.to).c; if (access(n, o)) { drop(w.i); continue; } if (!atWar(n, o)) { if (!alive(o)) drop(w.i); continue; } const F = ready(w); if (!F.length || !met(w)) continue; const M = G.assault(n, w.to, F.map(a => [a, take(a)])); if (M.length) { drop(w.i); log(`Your troops attack ${rn(w.to)}, as you ordered: ${w.c == 'time' ? 'the day has come' : WAITS[w.c].t.toLowerCase()}.`, 'war'); } }
  else { const g = ground(army(id)); if (!g) continue; w.m = Math.max(w.m, g); if (!met(w)) continue; const to = safest(id); if (!to) continue; drop(w.i); if (G.order(n, id, to, army(id).slice())) log(`Your troops leave ${rn(id)} for ${rn(to)}, as you ordered.`, 'bad'); } } };
// ---------- time ----------
const JOBS = { fort, guard, stop, fleet, lift, calm };
const day = () => { const s = S(); if (!has() || s.over || s.wt || G.peeking || !isP(me()) || !alive(me())) return; const d = s.day; if (s.sto.w.length && d % 2 == 0) tick(); if (d % 5 == 3) for (const k in JOBS) if (s.sto.on[k]) try { JOBS[k](); } catch (e) { console.error('standing orders', k, e); } };
const d0 = G.day; G.day = (...a) => { const r = d0(...a); day(); return r; };
// ---------- words ---------- what a rule can't do right now, or what it has to do
const say = k => { const n = me(); if (!rule(k)) return ''; if (k == 'fort') { const l = lost(); if (l.length && !(N(n).cs > 0)) return '!Your builders get no industry. Give them a share under Construction.'; return l.length ? `To repair: ${[...new Set(l.map(e => rn(e[0])))].slice(0, 3).join(', ')}.` : ''; }
  if (k == 'guard') { const e = posts().filter(id => !men(id) && !runs(id)); return e.length ? `Empty now: ${e.slice(0, 3).map(rn).join(', ')}.` : ''; } if (k == 'lift' && !G.ac.can(n)) return '!You need planes for this.'; if (k == 'fleet' && !G.nv.of(n).length) return '!You have no fleets.'; if (k == 'calm' && N(n).sta < rule(k) && N(n).inf < 22) return '!Not enough influence right now.'; return ''; };
const text = w => w.k == 'hit' ? `Attack ${rn(w.to)} ${WAITS[w.c].w(w.x)}` : `Leave ${rn(w.f[0])} ${WAITS[w.c].w(w.x)}`;
const state = w => { if (w.k == 'back') { const g = ground(army(w.f[0])); return `${g} of ${w.m} units are here.`; } const n = me(), o = R(w.to).c; if (!atWar(n, o)) return `Waits for a war with ${the(o)}.`; const F = ready(w); if (!F.length) return w.f.some(a => G.resting(a, n)) ? 'The troops rest.' : w.f.some(a => G.bySea(a, w.to)) ? 'Enemy fleets rule the sea.' : 'The troops are not ready.'; return w.c == 'odds' ? `The chance is ${Math.round(odds(w) * 100)}% now.` : `From ${w.f.map(rn).join(', ')}.`; };
const list = g => Object.keys(STAND).filter(k => STAND[k].g == g && (!STAND[k].on || STAND[k].on())), count = () => has() ? Object.keys(has().on).length : 0;
return { X, rule, set, list, count, say, lost, posts, chance, waits, near, why, add, drop, at, ready, odds, met, state, text, tick, day, exits, MAX };
})();
