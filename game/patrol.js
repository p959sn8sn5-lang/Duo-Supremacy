// Reserves that hurry to where the line bends, scouts over the border, and what a refused offer costs: a fight for every street.
// G.rsv saved in S.rsv, G.sct saved in S.sct, the siege part saves h (they fight for every street) and wk (day you last asked to walk out) in S.sg.si. Loads after rear.js and siege.js. Screens: patrolview.js.
/* S.rsv = { h: {region where a reserve waits: 1}, o: [out now {f: home, to, u: [units sent], d: day, q: day the danger was last seen}] }
   S.sct = { p: [on the way {to, f: from, d, e: day they are back}], s: {region: last day you see it}, l: {region: day of the last patrol}, ai: day another country's patrol was last caught } */
'use strict';
globalThis.PATROL = { // all the numbers to tune
  bend: .8, more: 1.3, far: 25, quiet: 15, most: 6, // how strong an attack must be against the defenders before a reserve leaves, and before a second one follows; the longest march in days; quiet days until they go home; places for reserves
  days: 4, see: 30, again: 15, risk: .1, units: .012, watch: .06, top: .6, sorry: [6, -3], deny: [-10, 1.5], rival: .02, // days a patrol needs, days you then see the land, days between two patrols to one place, risk of being caught, more for each unit and watchtower; influence and opinion if you say sorry; opinion and tension if you deny it; chance a month that a rival looks at you
  street: 1.12, ruin: .1, leave: 30 }; // defense of a garrison that fights for every street, industry lost when it is stormed, days between two requests to walk out
{ const { N, RM, clamp, sum, isP, alive, atWar, atPeace, enemies, allied, access, powers, regs, ground, units, the, The, rn, rnd } = G, K = PATROL, S = () => G.S, me = () => G.S.me, R = id => S().r[id], day = () => S().day, wrap = (o, k, f) => { const was = o[k]; o[k] = (...a) => f(was, ...a); };
// ---------- reserves ----------
G.rsv = (() => { const X = () => S().rsv ||= { h: {}, o: [] }, get = () => S() && S().rsv || null, home = id => !!(get() && get().h[id]), homes = () => get() ? Object.keys(get().h) : [], out = () => get() ? get().o : [], mine = id => R(id) && R(id).st[me()] || [0, 0, 0, 0];
const why = id => home(id) ? '' : !access(me(), R(id).c) ? 'Not your land' : ground(mine(id)) < 2 ? 'Needs two units' : homes().length >= K.most ? `${K.most} places are the most` : '';
const mark = (id, v) => { if (!v) { if (get()) delete get().h[id]; return true; } if (why(id)) return false; X().h[id] = 1; return true; };
// Everyone but one unit, the guard.
const free = id => { const u = mine(id).slice(0, 4); if (S().bat[id] || G.resting(id, me())) return null; const i = [0, 2, 1].find(i => u[i]); if (i != null) u[i]--; return ground(u) ? u : null; };
// Where the line bends: our own or a friend's region under attack, the worst first. [region, strength of the attack, 1 is even]
const bends = () => { const n = me(), o = []; for (const id in S().bat) { const B = S().bat[id]; if (!RM[id] || !B.att.length || !(R(id).c == n || ground(mine(id))) || !access(n, R(id).c)) continue; const v = G.ratio(id, B.att, R(id).c); if (v >= K.bend) o.push([id, v]); } return o.sort((a, b) => b[1] - a[1]); };
const go = () => { const n = me(), x = get(); let L = null; for (const id of homes()) { if (!RM[id] || !access(n, R(id).c)) { delete x.h[id]; continue; } if (x.o.some(o => o.f == id)) continue; const u = free(id); if (!u) continue; L ||= bends(); let best = null; for (const [to, v] of L) { if (to == id || x.o.some(o => o.to == to) && v < K.more) continue; const p = G.route(n, id, to); if (!p) continue; const d = G.tripDays(n, p, u); if (d <= K.far && (!best || d / v < best.d / best.v)) best = { to, d, v }; } if (!best) continue;
    if (!G.order(n, id, best.to, u)) continue; x.o.push({ f: id, to: best.to, u, d: day(), q: day() + best.d }); G.news(`The reserve in ${rn(id)} hurries to ${rn(best.to)}, where the line bends. It needs ${best.d} days.`, 'good', [n]); } };
const tick = () => { const x = get(); if (!x || !isP(me())) return; for (const o of x.o.slice()) { const at = R(o.to), danger = S().bat[o.to] || at && RM[o.to].n.some(a => S().bat[a] && R(a).c == me()); if (danger) o.q = Math.max(o.q, day()); const coming = S().mv.some(m => m.n == me() && m.p[m.p.length - 1] == o.to); if (!at || !access(me(), at.c) || !x.h[o.f] || !access(me(), R(o.f).c)) { x.o = x.o.filter(q => q != o); continue; } if (coming || day() - o.q < K.quiet || G.resting(o.to, me())) continue;
    const u = mine(o.to), w = o.u.map((v, i) => Math.min(v, u[i])); if (sum(u) - sum(w) < 1) { const i = [0, 2, 1, 3].find(i => w[i]); if (i != null) w[i]--; } x.o = x.o.filter(q => q != o); if (units(w) && G.order(me(), o.to, o.f, w)) G.news(`It is quiet again at ${rn(o.to)}. The reserve goes back to ${rn(o.f)}.`, '', [me()]); } if (!atPeace(me())) go(); };
return { X, home, homes, out, why, mark, bends, tick, free }; })();
// ---------- scouts ----------
G.sct = (() => { const X = () => S().sct ||= { p: [], s: {}, l: {} }, get = () => S() && S().sct || null, from = id => RM[id].n.filter(a => R(a) && access(me(), R(a).c) && ground(R(a).st[me()] || [0, 0, 0]) && !S().bat[a])[0] || null, on = id => get() && get().p.find(p => p.to == id) || null;
const why = id => { const c = R(id).c, n = me(); if (c == n || c == 'XEN' || allied(n, c) || access(n, c) || G.fg && !G.fg.land(id)) return 'no'; if (on(id)) return 'They are on the way'; if (!from(id)) return 'None of your troops stand beside it'; const l = get() && get().l[id]; return l != null && day() - l < K.again ? `They are on guard until ${G.dateText(l + K.again)}` : ''; };
const eyes = id => G.bl.lv(id, 'watch') || 0, risk = id => clamp(K.risk + K.watch * eyes(id) + K.units * sum(Object.entries(R(id).st).map(([, u]) => units(u))), .05, K.top);
// What the player may know beforehand: the real risk only for land they can see.
const word = id => { const v = G.sp && !G.sp.sees(id) ? null : risk(id); return v == null ? 'unknown' : v < .18 ? 'low' : v < .35 ? 'some' : 'high'; };
const send = id => { if (why(id)) return false; const x = X(); x.p.push({ to: id, f: from(id), d: day(), e: day() + K.days }); x.l[id] = day(); return true; };
const list = id => Object.entries(R(id).st).filter(([, u]) => units(u)).map(([, u]) => u).reduce((a, u) => a.map((v, i) => v + u[i]), [0, 0, 0, 0]);
const back = p => { const x = X(), id = p.to, c = R(id).c, n = me(); if (c == n || allied(n, c)) return; if (rnd() < risk(id)) { if (atWar(n, c)) { G.news(`Your patrol in ${rn(id)} was caught. Nobody came back.`, 'bad', [n]); const u = R(p.f) && R(p.f).st[n]; if (u && u[0] > 1) u[0]--; return; } G.stop({ k: 'patrol', id, c, now: 1 }); return; }
  x.s[id] = day() + K.see; for (const a of RM[id].n) if (R(a).c == c) x.s[a] = Math.max(x.s[a] || 0, day() + K.see); if (G.sp && G.sp.touch) G.sp.touch(); const u = list(id), t = u.map((v, i) => v ? `${v} ${UNITS[i].name.toLowerCase()}` : '').filter(Boolean).join(', '), b = ['fort', 'wall', 'mine'].filter(k => G.bl.lv(id, k)).map(k => BUILD[k].name.toLowerCase()); G.news(`Your patrol is back from ${rn(id)}. ${t ? `It counted ${t}` : 'It met no troops at all'}${b.length ? `, and saw: ${b.join(', ')}` : ''}.`, 'good', [n]); };
// Caught in peace: 1 you say sorry, 0 you deny it.
const answer = (c, v) => { if (!alive(c)) return; if (v) { N(me()).inf = Math.max(0, N(me()).inf - K.sorry[0]); like(c, K.sorry[1]); } else { like(c, K.deny[0]); G.tension(K.deny[1], 'A patrol was caught at a border'); } }, like = (c, v) => { if (isP(c)) G.addOp(c, me(), v); else if (N(c).loy) N(c).loy[me()] = Math.max(0, (N(c).loy[me()] || 0) + v); };
const seen = () => { const x = get(); return x ? Object.keys(x.s).filter(id => x.s[id] > day() && RM[id]) : []; };
// Rivals look at you as well. You hear of it when your guards catch them.
const rivals = () => { const n = me(); if (!isP(n) || (get() && get().ai > day() - 400)) return; for (const p of powers()) { if (p == n || !alive(p) || !atPeace(p) || atWar(p, n) || G.op(p, n) > -15 || rnd() > K.rival) continue; const id = regs(n).find(a => RM[a].n.some(b => R(b).c == p && ground(R(b).st[p] || [0, 0, 0]))); if (!id || rnd() > .4 + .15 * eyes(id)) continue; X().ai = day(); G.news(`Your guards caught a patrol from ${the(p)} near ${rn(id)}. Somebody there wants to know how strong you are.`, 'bad', [n, p]); return; } };
const tick = () => { const x = get(); if (!x) return; for (const p of x.p.slice()) if (day() >= p.e) { x.p = x.p.filter(q => q != p); back(p); } if (day() % 30 == 9) for (const k of ['s', 'l']) for (const id in x[k]) if (x[k][id] < day() - 60) delete x[k][id]; };
if (G.tk) wrap(G.tk, 'spotted', f => { const v = f(), l = seen(); if (!l.length) return v; const o = new Set(v); l.forEach(id => o.add(id)); return o; });
return { X, why, on, from, risk, word, send, answer, seen, rivals, tick }; })();
// ---------- walk out, or every street ----------
G.wlk = (() => { const at = id => G.sg && G.sg.at(id), street = id => { const s = at(id); return !!(s && s.h); };
const fight = id => { const s = at(id); if (!s || s.h) return; s.h = 1; if (G.fw) G.fw.setHouse(id, 1); };
for (const o of [G.sg, G.lw]) if (o) wrap(o, 'offer', (f, by, id) => { const r = f(by, id); if (r === false) fight(id); return r; });
// The player's own garrison asks to leave with its weapons. They like to have the city at once, but not to meet a large army again.
const chance = id => { const s = at(id); if (!s || s.n == me()) return 0; const n = s.n, g = ground(R(id).st[me()] || [0, 0, 0]); return clamp(.35 + .35 * s.f - Math.min(.3, g * .02) + (isP(n) && POWERS[n] ? (POWERS[n].honour - .5) * .4 : 0), .05, .9); };
const why = id => { const s = at(id); return !s || R(id).c != me() ? 'no' : s.wk > day() - K.leave ? `Ask again on ${G.dateText(s.wk + K.leave)}` : ''; };
const ask = id => { if (why(id)) return null; const s = at(id); s.wk = day(); if (rnd() < chance(id)) { G.sg.fall(id, s.n, true); return true; } return false; };
wrap(G.we, 'mul', (f, n, i, role, id, ...a) => f(n, i, role, id, ...a) * (role == 'd' && street(id) ? K.street : 1)); wrap(G.bl, 'taken', (f, id) => { if (street(id) && S().bat[id]) R(id).ind = Math.round(R(id).ind * (1 - K.ruin) * 100) / 100; f(id); });
const tick = () => { if (G.fw) for (const id in S().bat) if (street(id)) { const c = G.fw.city(id); if (c && !c.h) c.h = 1; } };
return { street, fight, chance, why, ask, tick }; })();
wrap(G, 'day', (f, ...a) => { const r = f(...a), s = S(); if (!s || s.over) return r; if (s.rsv && s.day % 2) G.rsv.tick(); G.sct.tick(); if (s.sg && s.war.length) G.wlk.tick(); if (s.day % 30 == 23) G.sct.rivals(); return r; });
if (G.min && G.min.runs) wrap(G.min, 'runs', (f, id) => G.rsv.home(id) ? false : f(id)); } // generals leave a reserve alone
