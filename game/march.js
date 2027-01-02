// The right to march through: a country lets an army cross its land for a while, for a price. G.wy, saved in S.mwy.
// sim.js asks G.wy.may in `access`, so routes, supply and orders follow by themselves. Great powers sign it as a treaty clause (`pass`), lesser nations as a deal. Loads after nerve.js. Screens: marchview.js.
'use strict';
globalThis.MARCH = { // all the numbers to tune
  term: 180, warn: 30, grace: 30, // days it lasts, days of warning before the end, days to leave after it
  op: 12, tr: 10, world: 3, raid: .7, // every month your troops stay: opinion and trust of the owner, trust of everyone else, chance that a unit is lost to raids
  war: .6, guard: .22, memory: 3650, shame: 16, // highest chance a month that the owner attacks, that a protector does, how long others remember it, how much dearer that makes the next right
  blame: .05, ask: .12 }; // chance a month that your enemy attacks the country that lets you through, that a power at war asks a lesser nation
G.wy = (() => {
const { N, RM, clamp, sum, rnd, isP, alive, powers, atWar, atPeace, enemies, access, allied, shareFoe, units, ground, the, The, nm, rn, adj, regs } = G, K = MARCH, S = () => G.S, me = () => G.S.me, day = () => G.S.day, own = id => G.S.r[id].c;
const X = () => S().mwy ||= { p: {}, bad: {}, on: 0 }, get = (n, c) => { const w = S().mwy, q = w && w.p[n]; return q && q[c] || null; }, may = (n, c) => !!get(n, c) && !atWar(n, c);
const list = () => { const w = S().mwy, l = []; if (w) for (const n in w.p) for (const c in w.p[n]) l.push([n, c, w.p[n][c]]); return l; };
const free = (n, c) => n == c || allied(n, c) || shareFoe(n, c) || /[bp]/.test(((S().mn || { d: {} }).d[c] || {})[n] || ''); // may cross anyway
const at = (n, c) => regs(c).filter(id => units(S().r[id].st[n] || [0, 0, 0, 0])), going = (n, c) => S().mv.some(m => m.n == n && own(m.p[m.i]) == c), there = (n, c) => at(n, c).length > 0 || going(n, c), men = (n, c) => sum(at(n, c).map(id => units(S().r[id].st[n])));
const near = (n, c) => regs(c).some(id => adj(id).some(a => access(n, own(a)))), edge = (n, c) => at(n, c).some(id => adj(id).some(a => atWar(n, own(a))));
const bad = n => ((S().mwy || { bad: {} }).bad[n] || []).filter(d => d > day() - K.memory).length, until = (d = K.term) => G.dateText(day() + d), str = n => G.strength(n), loves = (n, e) => allied(n, e) || (isP(n) && G.op(n, e) > 45);
// Why c is worth crossing for n: an enemy it can't reach otherwise, or one more road to him.
const need = (n, c) => { let v = 0; for (const e of enemies(n)) { if (e == 'XEN' || !alive(e)) continue; if (!regs(c).some(id => adj(id).some(a => own(a) == e))) continue; v = Math.max(v, G.reach(n, e) ? 12 : isP(e) ? 30 : 20); } return v; };
// What the clause is worth to great power n, and the reason in words. Called by ai.js.
const worth = (n, c) => { const x = c.to, o = c.from; if (free(x, o)) return [0, 'the way is open already']; if (n == x) { const v = need(n, o); return [v, v ? 'they need the road' : 'they don’t need your roads']; }
  if (atWar(n, x)) return [-999, 'you are at war']; const L = [[-9 * clamp(str(x) / (str(n) + 1), .3, 2.5), 'they fear your army would not leave'], [-bad(x) * K.shame, 'your troops stayed too long in another country']]; if ((CLAIMS[x] || []).some(id => S().r[id].o == n && own(id) == n)) L.push([-14, 'you claim their land']); const r = get(x, n); if (r) L.push([-5 * (r.k || 1), 'your army has been there long enough']);
  let plus = 0; for (const e of enemies(x)) { if (!alive(e) || e == 'XEN') continue; if (loves(n, e)) return [-400, `they would never let you attack ${the(e)}`]; const h = G.op(n, e); if (isP(n) && h < -20) plus += 8; else L.push([-4 - 6 * clamp(str(e) / (str(n) + 1), 0, 2), `they fear the anger of ${the(e)}`]); } if (G.nap(n, x)) plus += 4; L.sort((a, b) => a[0] - b[0]); return [sum(L.map(l => l[0])) + plus + G.op(n, x) * .1, L[0][1]]; };

// ---------- asking ----------
const whyNot = (n, c) => { if (!alive(c) || c == 'XEN' || n == c) return 'no'; if (atWar(n, c)) return 'You are at war.'; if (free(n, c)) return 'free'; const b = G.boss(c); if (b && b != n) return `${The(b)} decides for it.`; if (!near(n, c)) return 'Too far away. Your troops have no road to it.'; const r = get(n, c); if (r && !r.st && !r.g && r.u - day() > 60) return 'have'; return ''; };
// What c wants in return. { no: why it refuses } or { l: [[price clause or null, words]], why }. Prices of lesser nations: inf influence, pay money, g a promise to protect it.
const fair = v => v < .1 ? Math.ceil(v * 1000) / 1000 : v < 1 ? Math.ceil(v * 100) / 100 : Math.ceil(v * 10) / 10;
const terms = (n, c) => { const no = whyNot(n, c); if (no) return { no }; if (isP(c)) { const P = { k: 'pass', from: c, to: n }, D = cl => ({ a: n, b: c, sec: false, cl }), j = G.ai.judge(c, D([P])); if (j.score >= 0) return { l: [[null]], why: j.why }; const w = worth(c, P); if (w[0] < -300) return { no: up(w[1]) + '.' };
    const out = {}, try1 = (k, xs) => { for (const x of xs) { const q = { k, from: n, to: c, x }; if (G.ai.judge(c, D([P, q])).score >= 0) { out[k] = q; return; } } }, sp = G.ec.spare(n), o = G.oil(n), put = Math.floor(G.output(n) * .45);
    if (sp > 0) try1('pay', [.1, .2, .35, .5, .75, 1].map(f => Math.floor(sp * f * 1000) / 1000).filter(x => x > 0)); try1('ind', [1, 2, 3, 4, 6, 9, 13].filter(x => x <= put)); try1('oil', [1, 2, 3, 4, 6].filter(x => x <= o.have - o.need)); if (!G.nap(n, c)) try1('nap', [undefined]); const s = G.spare(n).n; try1('men', [1, 2, 3, 4].filter(x => x <= s)); const l = Object.values(out); return l.length ? { l: l.map(q => [q]), why: up(w[1]) + '.' } : { no: up(w[1]) + '.', hard: 1 }; }
  const f = G.mn.feel(c, n), g = G.mn.guards(c).find(p => p != n && (G.op(p, n) < -20 || atWar(p, n))), e = enemies(n).find(e => alive(e) && (allied(c, e) || e != 'XEN' && G.mn.loy(c, e) > 55)); if (g) return { no: `${The(g)} protects it and would never allow it.` }; if (e) return { no: `It would never let you attack ${the(e)}.` }; if (f < -35) return { no: 'It doesn’t trust you at all.' };
  const r = get(n, c), fear = enemies(n).some(e => isP(e) && e != 'XEN'), h = bad(n); if (h > 2) return { no: 'Your troops stayed too long in other countries. Nobody small opens a gate to you now.' }; if (f > 55 && !h && !r) return { l: [[null]], why: 'It is your friend and asks for nothing.' };
  const v = clamp(22 - f * .22 + (fear ? 7 : 0) + h * 10 + (r ? 5 : 0) + G.pol.size(c), 8, 70), m = fair(G.ec.gdp(c) * .0016 * v), l = [[{ k: 'inf', x: Math.round(v) }]]; if (m <= G.ec.spare(n)) l.push([{ k: 'pay', x: m }]); if (!G.mn.why(c, n, 'g')) l.push([{ k: 'g' }]);
  return { l, why: h ? 'It has heard that your troops don’t always go home.' : fear ? 'It fears your enemy will hold it responsible.' : f < 0 ? 'It is not sure your army will leave again.' : 'It wants something for its trouble.' }; };
const up = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const can = (n, q) => !q || (q.k == 'inf' ? N(n).inf >= q.x : q.k == 'pay' ? G.ec.spare(n) + 1e-6 >= q.x : true);
const open = (n, c, t) => { const w = X(), q = w.p[n] ||= {}, r = q[c], d = day(); q[c] = { d, u: Math.max(d, r && !r.st && !r.g ? r.u : d) + K.term, k: r ? (r.k || 1) + 1 : 1 }; if (t) q[c].t = t; if (r && r.st) note(n); return q[c]; };
const note = n => { const b = X().bad; (b[n] = (b[n] || []).filter(d => d > day() - K.memory)).push(day()); };
// n takes price number i of c.
const agree = (n, c, i) => { const T = terms(n, c), o = T.l && T.l[i], again = !!get(n, c); if (!o || !can(n, o[0])) return false; const q = o[0];
  if (isP(c)) { G.sign({ a: n, b: c, sec: false, cl: [{ k: 'pass', from: c, to: n }, ...(q ? [q] : [])] }); return true; }
  if (q && q.k == 'inf') N(n).inf -= q.x; if (q && q.k == 'pay') G.ec.settle(n, c, q.x); if (q && q.k == 'g') G.mn.sign(c, n, 'g'); open(n, c); if (q) { const L = N(c).loy; L[n] = clamp((L[n] || 0) + 2, 0, 90); }
  for (const e of enemies(n)) if (isP(e)) { const L = N(c).loy; if (L[e]) L[e] = Math.max(0, L[e] - 10); } const t = `${The(c)} ${again ? 'lets' : 'opens its roads to'} the army of ${the(n)}${again ? ' stay' : ''} until ${G.dateText(get(n, c).u)}.`; G.news(t, n == me() ? 'good' : atWar(n, me()) ? 'bad' : '', [c, n]); return true; };
const sign0 = G.sign; G.sign = d => { const t = sign0(d); for (const c of t.cl) if (c.k == 'pass' && !c.end) { const r = open(c.to, c.from, t.id); c.until = r.u; } return t; };

// ---------- the end, and what happens if they stay ----------
const shut = (n, c) => { const w = X(), q = w.p[n]; if (!q || !q[c]) return; const r = q[c]; if (r.st) note(n); delete q[c]; if (!Object.keys(q).length) delete w.p[n]; if (r.t) { const t = S().tre.find(t => t.id == r.t); if (t) for (const k of t.cl) if (k.k == 'pass' && !k.end) k.end = 'done'; } };
const leave = (n, c) => { const k = men(n, c); shut(n, c); G.tidy(); if (k && isP(c) && !atWar(n, c)) G.addOp(c, n, 4); return k; };
const ask = (id, c) => G.stop({ k: 'event', id: 'wy_' + id, c }), hosts = (n, c) => the(c);
const over = (n, c, r) => { const k = men(n, c), m = me(); if (!there(n, c)) { shut(n, c); if (n == m) G.news(`Your right to march through ${the(c)} is over. None of your troops were left there.`, '', [n, c]); return; }
  r.g = day() + K.grace; if (n == m) return ask('over', { a: c }); const stay = rnd() < clamp((isP(n) ? POWERS[n].bold : .2) * .35 * clamp(str(n) / (str(c) + 1), .2, 1.5) + (edge(n, c) ? .12 : 0) - (isP(n) ? POWERS[n].honour : .5) * .15, .01, .4);
  if (!stay) { leave(n, c); if (c == m) G.news(`The army of ${the(n)} has left your land, as it promised.`, 'good', [n, c]); } else r.g = day(); };
const friends = c => isP(c) ? G.allies(c).filter(isP) : G.mn.guards(c);
// One month of unwanted guests.
const press = (n, c, r) => { const m = me(), mon = r.sm = (r.sm || 0) + 1; G.addOp(c, n, -K.op); G.addTr(c, n, -K.tr); for (const p of powers()) if (p != n && p != c) { G.addTr(p, n, -K.world); G.addOp(p, n, -2); } if (!isP(c)) N(c).loy[n] = Math.max(0, (N(c).loy[n] || 0) - 15); G.tension(1);
  const l = at(n, c).sort((a, b) => ground(S().r[b].st[n]) - ground(S().r[a].st[n])), u = l[0] && S().r[l[0]].st[n]; if (u && u[0] > 0 && rnd() < K.raid) { u[0]--; r.lost = (r.lost || 0) + 1; if (n == m) G.news(`Somebody burns a supply camp of yours near ${rn(l[0])} at night. You lose 1 infantry.`, 'bad', [n, c]); }
  if (c == m) { if (mon % 2 == 1) ask('guest', { a: n }); return; }
  if (mon < 2) { if (n == m) G.news(`${The(c)} tells every embassy that your army will not leave.`, 'bad', [n, c]); return; }
  const side = str(c) + sum(friends(c).filter(p => p != n).map(p => str(p) * .5)), bold = isP(c) ? POWERS[c].bold : .15;
  if (!G.canWar(c, n) && rnd() < clamp((side / (str(n) + 1) - .55) * (.35 + bold * .5), 0, K.war)) return void G.declare(c, n, ', because its army would not leave');
  for (const p of friends(c)) if (p != n && p != m && isP(p) && !allied(p, n) && !G.canWar(p, n) && str(p) > str(n) * .7 && rnd() < K.guard) return void G.declare(p, n, `, to free ${the(c)} from its army`);
  if (n == m && mon == 2) G.news(`${The(c)} is looking for friends who would drive your army out.`, 'bad', [n, c]); };
const step = (n, c, r) => { const d = day(), m = me(); if (!alive(n) || !alive(c) || atWar(n, c)) { if (r.st && alive(n)) note(n); delete r.st; return shut(n, c); } if (free(n, c)) return shut(n, c);
  if (r.t && d % 5 == 0 && !r.g && !r.st) { const t = S().tre.find(t => t.id == r.t), k = t && t.cl.find(k => k.k == 'pass'); if (k && k.end == 'broken') r.u = Math.min(r.u, d); }
  if (r.st) { if (!there(n, c)) { shut(n, c); if (n == m || c == m) G.news(n == m ? `Your last soldiers leave ${the(c)}. Nobody waves. It will be remembered.` : `The army of ${the(n)} has finally left your land.`, n == m ? '' : 'good', [n, c]); return; } if (d - r.st >= 30 * ((r.sm || 0) + 1)) press(n, c, r); return; }
  if (r.g) { if (!there(n, c)) { shut(n, c); if (n == m) G.news(`Your troops are out of ${the(c)}. It thanks you for keeping your word.`, 'good', [n, c]); return; } if (d >= r.g) { r.st = d; delete r.g; r.sm = 0; const t = `The army of ${the(n)} has not left ${the(c)}, although its time is up.`; G.news(t, n == m || c == m ? 'bad' : '', [n, c]); G.story(t); if (c == m) ask('guest', { a: n }); } return; }
  if (d >= r.u) return over(n, c, r); if (n == m && !r.w && r.u - d <= K.warn && there(n, c)) { r.w = 1; G.news(`Your right to march through ${the(c)} ends on ${G.dateText(r.u)}. ${men(n, c)} of your units are still there.`, 'bad', [n, c]); } };
// Once a month: enemies blame the country that lets an army through, and powers at war ask lesser nations.
const month = () => { for (const [n, c, r] of list()) if (!r.st && !atPeace(n) && edge(n, c)) for (const e of enemies(n)) if (isP(e) && e != me() && !G.canWar(e, c) && !allied(e, c) && str(e) > str(c) && at(n, c).some(id => adj(id).some(a => own(a) == e)) && rnd() < K.blame) { G.declare(e, c, `, because it lets the army of ${the(n)} through`); break; }
  for (const n of powers()) { if (n == me() || atPeace(n) || G.boss(n) || S().mwy && S().mwy.p[n] || rnd() > K.ask) continue; const e = enemies(n).find(e => isP(e) && !G.reach(n, e)); if (!e) continue; const c = G.mn.lesser().find(c => !free(n, c) && need(n, c) >= 30 && near(n, c)); if (!c) continue; const T = terms(n, c), i = T.l ? T.l.findIndex(([q]) => !q || q.k != 'g' && can(n, q)) : -1; if (i >= 0) agree(n, c, i); } };
const tick0 = G.su.tick; G.su.tick = () => { tick0(); const w = S().mwy; if (w) for (const n in w.p) for (const c in w.p[n]) { const r = w.p[n] && w.p[n][c]; if (r) step(n, c, r); if (S().over) return; } if (day() % 30 == 17) month(); };
// A power at war puts a road on the table of another great power. Called by ai.js.
const schemes = (n, L) => { if (atPeace(n) || G.boss(n)) return; for (const o of powers()) { if (o == n || atWar(n, o) || G.boss(o) || free(n, o) || get(n, o) || need(n, o) < 20 || !near(n, o)) continue; const P = { k: 'pass', from: o, to: n }, sp = G.ec.spare(n), cl = [P]; if (o != me() || rnd() < .5) { if (sp > .2) cl.push({ k: 'pay', from: n, to: o, x: Math.floor(sp * 40) / 100 }); else cl.push({ k: 'ind', from: n, to: o, x: Math.max(1, Math.round(G.output(n) * .08)) }); } else cl.push({ k: 'ind', from: n, to: o, x: Math.max(1, Math.round(G.output(n) * .1)) }); for (let i = 0; i < 3; i++) L.push({ a: n, b: o, cl, sec: false }); } };
const wishes = (n, o, add) => { if (!atPeace(n) && !atWar(n, o) && !free(n, o) && !get(n, o) && need(n, o) >= 20 && near(n, o)) add('pass', o, n); };

// ---------- questions ----------
const gone = ['The road is empty', 'The soldiers have gone home.', [['Good', 'Nothing more happens.']]];
const EV = {
  wy_over: { who: 'a', show: c => { const r = get(me(), c.a), k = r ? men(me(), c.a) : 0; if (!r || !k) return gone; return [`Your time in ${the(c.a)} is up`, `“You asked to march through. ${k} of your units are still here.” You have until ${G.dateText(r.g || day())} to leave.`, [['Bring them home', `All ${k} units go back to your own land. ${The(c.a)} thinks better of you.`], ['They are on their way', `You move them yourself before ${G.dateText(r.g || day())}, or ask for more time.`], ['They stay', `${The(c.a)} and everyone else will trust you less and less. Raids cost you soldiers, and it may come to war.`]]]; },
    do: (n, c, i) => { const r = get(n, c.a); if (!r) return ''; if (i == 0) { leave(n, c.a); return 'Your troops march home, with flags and music.'; } if (i == 1) return ''; r.g = day(); return 'The officers unpack again.'; } },
  wy_guest: { who: 'a', show: c => { const n = c.a, m = me(), r = get(n, m), k = r ? men(n, m) : 0; if (!r || !k) return gone; const p = Math.round(go(n) * 100), no = G.canWar(m, n); return [`The army of ${the(n)} is still here`, `${k} units stand in ${at(n, m).slice(0, 3).map(rn).join(', ')}. Their time is up. “We need a little longer”, says their general, and orders new curtains.`, [['Tell them to leave now', `They go with a chance of about ${p}%. If they laugh at you, you lose 4 stability.`], ['Let them pay for it', `They stay until ${until()} and pay you ${G.ec.money(rent(n))}.`], ['Look away', 'You lose 2 stability. The question comes back later.'], ['Throw them out', no || `You declare war on ${the(n)}. Nobody will blame you much.`]]]; },
    off: (c, i) => i == 3 && !!G.canWar(me(), c.a) || i == 1 && rent(c.a) <= 0, do: (n, c, i) => { const g = c.a; if (!get(g, n)) return ''; const sta = v => N(n).sta = clamp(N(n).sta + v, 0, 100); if (i == 0) { if (rnd() < go(g)) { leave(g, n); return `The army of ${the(g)} packs its curtains and marches home.`; } sta(-4); return `They laugh. The army of ${the(g)} stays where it is.`; } if (i == 1) { G.ec.settle(g, n, rent(g)); open(g, n); return `${The(g)} pays, and stays a while longer.`; } if (i == 2) { sta(-2); return ''; } const t = S().ten; G.declare(n, g, ', to throw out its army'); S().ten = t + (S().ten - t) / 2; for (const p of powers()) if (p != n && p != g) G.addOp(p, n, 6); return ''; } } };
const go = n => clamp(.35 + (str(me()) / (str(n) + 1) - .8) * .4 + (isP(n) ? POWERS[n].honour - .5 : 0) * .4, .08, .9), rent = n => Math.floor(G.ec.spare(n) * .4 * 100) / 100;
for (const k in EV) EV[k].when = () => null; Object.assign(G.hi.EV, EV);
// The player takes back a right it gave.
const revoke = (n, c) => { const r = get(n, c); if (!r || r.g || r.st) return; G.addOp(n, c, -10); G.addTr(n, c, -8); r.u = Math.min(r.u, day() + K.grace); };
return { X, K, may, get, list, free, at, men, there, near, bad, need, worth, whyNot, terms, can, agree, leave, revoke, schemes, wishes, until };
})();
