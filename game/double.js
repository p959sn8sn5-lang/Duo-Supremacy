// Double agents: a captured spy can be turned. Then you choose what his old masters hear. They do the same to yours, and you are not told.
// Rules and words only, the pages are in doubleview.js. Loads after spies.js. Saved in S.sp: dbl (double agents), fe (who waits in the wrong place), dr (own dice).
//   A double agent: i, n (country that is fooled), by (country he works for), a (the person), d (since), tr (how far they believe him, 0 to 1), nx (day of the next message), bad (they know, and use him against you), ck (day the test ends)
//   A spy of the player that was turned: a.tw (country he works for now), a.ck (day the check ends), a.ok (day of the last clean check)
'use strict';
globalThis.DBLIES = {
  truth: { t: 'Something true', d: 'A small real secret. They believe the next message more, but they also learn a little about you.', c: 5, tr: -.25 },
  peace: { t: '“We have no plans against you”', d: 'They won’t attack you for a year.', c: 5, tr: .12, peace: 1 },
  feint: { t: '“The attack comes somewhere else”', d: 'For three months their troops gather in the wrong place, and fight 12% worse everywhere else.', c: 8, tr: .3, war: 1, place: 1 },
  mole: { t: '“One of your spies works for us”', d: 'They lock up their own best spy.', c: 6, tr: .22 },
  plans: { t: 'Drawings that don’t work', d: 'They lose half of what they know about the thing they research.', c: 6, tr: .25 },
};
globalThis.DBRULE = { max: 3, wait: 60, trust: .65, feint: 91, slow: .88, warned: 1.06, check: 6, days: 30, silent: .3, back: .25, find: [.02, .09], flip: .45 }; // wait: days between two messages. slow, warned: how those fight who were fooled, or who saw through it. check: influence for a check. silent, back: chance that a spy of the player who is caught, or who comes home from prison, was turned. find: a month, that a double agent is found out: fixed, and for missing trust. flip: of those, how many are turned back
G.da = (() => {
const { RM, N, clamp, sum, rn, isP, the, The, nm, alive, regs, atWar, allied, access } = G, P = G.sp, K = DBRULE, S = () => G.S, me = () => G.S.me, X = P.X, day = () => G.S.day;
const roll = () => { const x = X(); x.dr = (x.dr ?? ((S().seed0 || S().seed || 1) ^ 0x3b9d17)) + 0x6D2B79F5 | 0; let t = x.dr; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(roll() * a.length)];
const all = () => S() && S().sp && S().sp.dbl || [], of = by => all().filter(d => d.by == by), get = i => all().find(d => d.i == i), on = (by, n) => all().find(d => d.by == by && d.n == n);
const log = (t, k = '') => { X().log.push({ d: day(), t, k }); }, tell = (t, k, who) => { log(t, k); G.news(t, k, who); };
const drop = d => { X().dbl = all().filter(x => x != d); };
const room = (by, n) => !on(by, n) && of(by).length < K.max && alive(n) && isP(n) && !allied(by, n);
const add = (by, n, a, tr, bad) => { const d = { i: a.i, n, by, a: { i: a.i, c: a.c, p: a.p, k: a.k }, d: day(), tr, nx: day() + 10 }; if (bad) d.bad = 1; (X().dbl ||= []).push(d); return d; };
// ---------- turning a captured spy ----------
const turnWhy = n => on(me(), n) ? `You already have a double agent against ${the(n)}.` : of(me()).length >= K.max ? `You can lead ${K.max} double agents at most.` : allied(me(), n) ? 'They are your ally.' : '';
// Called by spies.js for the prisoner j of the player. Returns the news.
const turn = j => { const n = j.n, m = me(); if (roll() >= P.turnOdds()) { G.addOp(n, m, -8); return 'The spy said yes, and was gone the next morning.'; }
  P.setNet(n, m, P.net(n, m) * .25); P.setNet(m, n, P.net(m, n) + 15); add(m, n, j.a, K.trust, roll() < .12); return `“${j.a.c}” now works for you. ${The(n)} still trusts this spy. Choose what it hears next.`; };
// ---------- messages ----------
const ready = d => day() >= d.nx, heads = d => clamp(.3 + d.tr * .7, .1, .97);
// Where they could believe an attack comes: their regions that we can reach, those with few troops first.
const places = (by, n) => { const g = id => { const u = S().r[id].st[n]; return u ? G.ground(u) : 0; }; const L = regs(n).filter(id => !S().bat[id]).map(id => [id, RM[id].n.some(a => access(by, S().r[a].c)) ? 0 : RM[id].s.length ? 1 : 2, g(id)]).filter(x => x[1] < 2); return L.sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 8).map(x => x[0]); };
const work = n => { const k = G.te && G.te.k(n), g = k && k.pg || {}; return Object.keys(g).filter(t => g[t] > .05 && !k.done[t]).sort((a, b) => g[b] - g[a])[0]; };
const why = (d, k) => { const L = DBLIES[k], n = d.n, by = d.by; if (!ready(d)) return `The next message can go out in ${Math.max(1, d.nx - day())} days.`; if (L.war && !atWar(by, n)) return 'Only in a war.'; if (L.peace && atWar(by, n)) return 'You are at war with them.'; if (k == 'peace' && P.lied(n, by)) return 'They still believe it.'; if (k == 'feint' && fooled(n)) return 'They still wait in the wrong place.'; if (k == 'feint' && !places(by, n).length) return 'There is no place they would believe.'; if (k == 'mole' && !P.free(n).length) return 'They have no spies left.'; if (k == 'plans' && !work(n)) return 'They are not working on anything now.'; if (k == 'truth' && d.tr > .93) return 'They believe every word already.'; return N(by).inf < L.c ? `You need ${L.c} influence.` : ''; };
const fe = n => { const f = X().fe; return f && f[n]; }, fooled = n => { const f = fe(n); return f && f.u > day() ? f : null; };
// Their troops really go there. Only for countries the computer leads.
const march = (n, t, by) => { if (n == me()) return; let k = 0; for (const id of regs(n)) { if (id == t || k > 3 || S().bat[id] || !RM[id].n.some(a => S().r[a].c == by)) continue; const u = S().r[id].st[n]; if (!u || u[0] < 4) continue; if (G.order(n, id, t, [Math.floor(u[0] * .3), 0, 0, 0])) k++; } };
const DO = {
  truth: d => { P.setNet(d.n, d.by, P.net(d.n, d.by) + 6); return `${The(d.n)} checked it, and it was true. It trusts ${d.a.c} more now.`; },
  peace: d => { if (!d.bad) X().lie[d.n + d.by] = Math.max(X().lie[d.n + d.by] || 0, day() + 365); return `${The(d.n)} believes you have no plans. It should not attack you for a year.`; },
  feint: (d, t) => { (X().fe ||= {})[d.n] = { t, u: day() + K.feint, ...d.bad ? { no: 1 } : {} }; if (!d.bad) march(d.n, t, d.by); return `${The(d.n)} expects your attack in ${rn(t)}. Strike somewhere else in the next three months.`; },
  mole: d => { if (!d.bad) { const a = P.free(d.n).sort((a, b) => b.k - a.k)[0]; if (a) X().a[d.n] = P.of(d.n).filter(b => b != a); P.setNet(d.n, d.by, P.net(d.n, d.by) * .5); P.touch(); } return `${The(d.n)} has locked up one of its own spies. It was the best one they had.`; },
  plans: d => { const t = work(d.n), g = G.te.k(d.n).pg; if (!d.bad && t) g[t] *= .5; const T = G.te.T && (Array.isArray(G.te.T) ? G.te.T.find(x => x.id == t) : G.te.T[t]); return `${The(d.n)} built it exactly as drawn. ${T && T.name ? `Its work on “${T.name}” is thrown back by half.` : 'It did not work.'}`; },
};
const gone = (d, t) => { drop(d); if (d.by == me()) { G.addOp(d.n, me(), -6); tell(t, 'bad', [me(), d.n]); } };
// Sends a message. Returns what happened, in words.
const use = (d, k, t) => { if (why(d, k) || DBLIES[k].place && !RM[t]) return ''; const L = DBLIES[k], mine = d.by == me(), n = d.n; N(d.by).inf -= L.c; d.nx = day() + K.wait; const ok = d.bad || k == 'truth' || roll() < heads(d); let s;
  if (ok) { s = DO[k](d, t); d.tr = clamp(d.tr - L.tr * (d.bad ? .4 : 1), .05, .97); if (mine) log(s, 'good'); if (d.bad && mine && k != 'truth') d.odd = day() + 25 + Math.floor(roll() * 30); return s; }
  d.tr = clamp(d.tr - .25, .05, 1); if (roll() < .3) { s = `${The(n)} saw through the lie. ${d.a.c} was led away the same evening.`; gone(d, s); return s; } s = `${The(n)} didn’t believe it. ${d.a.c} must be careful now.`; if (mine) log(s, 'bad'); return s; };
const stop = d => { drop(d); const t = `You no longer use ${d.a.c}. The line to ${the(d.n)} is dead.`; if (d.by == me()) log(t); return t; };
// ---------- checking people ----------
const skill = () => Math.min(.3, sum(P.at(me(), me()).filter(a => !a.tw).map(a => .03 * P.rank(a)))), sure = () => .55 + skill();
const checkWhy = a => a.ck ? 'This check is still going on.' : a.jail ? 'This spy is in prison.' : a.m ? 'This spy is busy.' : N(me()).inf < K.check ? `You need ${K.check} influence.` : '';
const check = a => { if (checkWhy(a)) return false; N(me()).inf -= K.check; a.ck = day() + K.days; return true; };
const checked = (a, d) => { delete a.ck; const m = me(); if (d ? d.bad : a.tw) if (roll() < sure()) { if (d) { drop(d); const t = `${d.a.c} was lying to you. ${The(d.n)} knew everything you sent, and laughed about it. You cut the line.`; tell(t, 'bad', [m, d.n]); return; } const c = a.tw; log(`${a.c} works for ${the(c)}.`, 'bad'); X().auto && !a.man ? mole(a, room(m, c) ? 'fool' : 'trial') : G.stop({ k: 'spy', w: 'mole', i: a.i, c }); return; }
  a.ok = day(); if (d) d.ok = day(); log(`You had ${d ? d.a.c : a.c} watched for a month and found nothing wrong.`); };
// What to do with a spy of yours who works for them.
const mole = (a, how) => { const m = me(), c = a.tw; if (!c) return ''; X().a[m] = P.of(m).filter(b => b != a); P.touch(); let t;
  if (how == 'fool' && room(m, c)) { add(m, c, a, .75); t = `${a.c} tells ${the(c)} only what you want now. They have no idea.`; }
  else if (how == 'trial') { G.addOp(c, m, -6); for (const p of G.powers()) if (p != c && p != m) G.addTr(p, c, -4); t = `${a.c} stood trial. Every power now knows what ${the(c)} did, and trusts it less.`; }
  else t = `${a.c} got a small house by the sea and a new name.`; tell(t, 'good', [m, c]); return t; };
// ---------- what the others do to you ----------
const twist = (a, c) => { a.tw = c; a.td = day(); delete a.m; };
const silent = (a, c) => { if (!isP(c) || a.tw || G.boss(c) == me() || roll() >= K.silent) return false; twist(a, c); P.setNet(me(), c, P.net(me(), c) * .9); log(`${a.c} had trouble in ${the(c)}, but got away.`); return true; }, back = (a, c) => { if (isP(c) && !a.tw && roll() < K.back) twist(a, c); };
const mine = c => P.at(me(), c), blind = c => { const l = mine(c); return l.length > 0 && l.every(a => a.tw == c); };
// What your people tell you about the plans of c, when all of them there lie. Empty: the truth.
const story = c => { if (!S().sp || !blind(c)) return ''; const p = G.ai.plan(c), o = G.powers().filter(x => x != c && x != me() && !allied(c, x)), h = (day() / 200 | 0) + c.charCodeAt(0) + c.charCodeAt(1); return p == me() ? h % 2 || !o.length ? 'They plan no attack for now.' : `Their generals are studying maps of ${the(o[h % o.length])}.` : h % 3 ? 'They plan no attack for now.' : 'They are planning to attack you.'; };
// Every few months a spy writes home. Spies who were turned write too.
const report = () => { const m = me(); for (const c of G.powers()) { if (c == m || P.net(m, c) < P.SEE.plan || roll() > .1) continue; const l = mine(c); if (!l.length) continue; const a = pick(l); let t = P.planText(c);
  if (atWar(m, c)) { const b = regs(c).filter(id => RM[id].n.some(q => access(m, S().r[q].c))).sort((x, y) => G.ground(S().r[y].st[c] || [0, 0, 0]) - G.ground(S().r[x].st[c] || [0, 0, 0])); if (!b.length) continue; t = `Most of their troops stand in ${rn(a.tw == c ? b[b.length - 1] : b[0])}.`; } log(`${a.c} writes from ${the(c)}: “${t}”`); } };
// A power that catches a spy of another power.
const ai = (by, n, a) => { if (isP(by) && room(by, n) && roll() < .3) add(by, n, a, K.trust); };
// ---------- time ----------
const lead = d => { const n = d.n, by = d.by; if (!ready(d) || d.man || roll() > .35 || N(by).inf < (by == me() ? 30 : 15)) return; const can = k => !why(d, k); if (d.tr < .5) { if (can('truth')) use(d, 'truth'); return; }
  if (can('feint')) { const f = regs(n).filter(id => S().bat[id] && S().bat[id].att.some(a => a.n == by)), L = places(by, n).filter(id => !f.some(x => RM[x].n.includes(id))); if (L.length) use(d, 'feint', L[L.length - 1]); return; } if (can('peace') && G.ai.plan(n) == by) { use(d, 'peace'); return; } const L = ['mole', 'plans'].filter(k => can(k) && d.tr > .7); if (L.length) use(d, pick(L)); else if (d.tr < .8 && can('truth')) use(d, 'truth'); };
const month = () => { const x = X(), m = me(); if (x.fe) for (const n in x.fe) if (x.fe[n].u <= day()) delete x.fe[n];
  for (const d of all().slice()) { if (!alive(d.n) || !alive(d.by) || allied(d.by, d.n) || G.boss(d.by)) { drop(d); if (d.by == m && alive(m)) log(`${d.a.c} is not needed any more and retires.`); continue; } d.tr = clamp(d.tr + .015, 0, .97);
    if (d.odd && day() >= d.odd) { delete d.odd; if (d.by == m && roll() < .7) log(`Strange: ${the(d.n)} acts as if ${d.a.c}’s last message was never believed.`, 'bad'); }
    if (!d.bad && roll() < K.find[0] + (1 - d.tr) * K.find[1]) { if (roll() < K.flip) d.bad = 1; else { gone(d, `${The(d.n)} found out about ${d.a.c}. You lost your double agent there.`); continue; } }
    if (d.by != m || x.auto) lead(d); }
  for (const a of P.of(m)) if (a.tw) { if (!alive(a.tw) || G.boss(a.tw) == m) { delete a.tw; continue; } P.setNet(a.tw, m, P.net(a.tw, m) + 3); }
  if (x.auto && !G.boss(m) && N(m).inf > 35) { const l = P.free(m).filter(a => !a.ck && !a.m && day() - (a.ok ?? a.d) > 700); if (l.length && roll() < .12) check(pick(l)); } report(); };
const tick = () => { for (const a of P.of(me()).slice()) if (a.ck && day() >= a.ck) checked(a); for (const d of all().slice()) if (d.ck && day() >= d.ck) { const e = d; checked(e, e); } };
const test = d => { if (d.ck || N(me()).inf < K.check) return false; N(me()).inf -= K.check; d.ck = day() + K.days; return true; };
const m0 = G.hi.month; G.hi.month = q => { if (!S().over) { X(); month(); } m0(q); }; const t0 = G.su.tick; G.su.tick = () => { t0(); if (S().sp) tick(); };
const mul0 = G.su.mul; G.su.mul = (n, id) => { const v = mul0(n, id), q = S().sp, f = q && q.fe && q.fe[n]; return !f || f.u <= S().day || f.t == id ? v : v * (f.no ? K.warned : K.slow); };
// Odd things that an attentive player can notice.
(G.advice ||= []).push(['double', n => { if (n != me() || !S().sp || S().sp.auto) return []; const d = of(n).find(d => ready(d)), a = P.of(n).find(a => !a.ck && (a.fl || 0) > 1); return [a && { k: 'do', w: 40, t: `Is ${a.c} still on your side?`, d: 'Two missions in a row went wrong. Have this spy watched for a month.', a: 'agent:' + a.i, b: 'Look' }, d && { k: 'do', w: 30, t: `${d.a.c} waits for a message`, d: `Choose what ${the(d.n)} hears next.`, a: 'double:' + d.i, b: 'Choose' }].filter(Boolean); }]);
return { K, all, of, get, on, room, add, turn, turnWhy, ready, heads, places, why, use, stop, fooled, check, checkWhy, test, sure, mole, twist, silent, back, blind, story, ai, month, tick, lead };
})();
