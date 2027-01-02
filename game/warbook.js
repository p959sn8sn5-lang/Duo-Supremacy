// What a war cost: counts every war of the player while it runs, closes it with a report, and remembers the best victory of each for a painting.
/* Load after heroes.js (or peace.js), before book.js. Everything is in S.wc, old saves get it by themselves. It changes no rule: it only watches, by wrapping G.pc.note, G.onSea and G.su.tick.
   c: wars still going on, p: finished ones, newest last, v: paintings, no: last number given.
   A war: { id, d: first day, z: last day, e: { enemy: [day it came in, 1 if it attacked first, last day, how it ended for it] }, m: who held each region at the start (only while it runs), lo: units lost, ki: units of theirs, ls and ks: ships,
     n: battles, w: battles won, b: the weightiest battles, st: [stability before, after], in: [industry before, after], g and l: [regions won or lost, [the biggest]], res: 'won' | 'lost' | 'even', key: index in b of the one that decided it, pw: prisoners taken, v: number of its painting }.
   A battle: { r: region or z: sea, o: enemy, d, a: 1 if the player attacked, w: 1 won, n: own losses, k: theirs, s: [units at the start, own and theirs], c: 1 if it was for a capital }.
   A painting: { id, w: war, r or z, o, d, a, n, k, s, u: [own units by type, theirs], x: weight, e: how the units look (1 to 4 before 1936, then 5 and up) }. */
'use strict';
globalThis.WARBOOK = { // all the numbers to tune
  tell: { days: 30, loss: 2 }, keep: { wars: 24, pics: 18, battles: 4, open: 10 }, quiet: 2, apart: 90, // tell: shorter wars with fewer losses end without a page. quiet: days after the last shot. apart: a new enemy within this many days belongs to the same war
  paint: { least: 5, sea: 2 } }; // units on both sides, or ships sunk, that make a battle worth painting
G.wc = (() => {
const { N, RM, sum, isP, alive, boss, allied, atWar, enemies, the, The, nm, regs, rn } = G, S = () => G.S, me = () => G.S.me, K = WARBOOK, day = () => S().day, r1 = v => Math.round(v * 10) / 10;
const X = () => S().wc ||= { no: 0, c: [], p: [], v: [] }, real = n => n && n != 'XEN' && (isP(n) || !!MINORS[n] || !!S().n[n]), has = () => !!(S() && S().wc);
const ind = n => r1(sum(regs(n).map(id => S().r[id].ind))), cap = id => Object.keys(POWERS).find(n => POWERS[n].cap == id), capNow = id => { const n = cap(id); return n && S().n[n] ? n : ''; };
const open = n => has() ? X().c.find(w => w.e[n] && w.e[n][2] == null) || X().c.find(w => w.e[n]) : null, get = id => has() ? [...X().c, ...X().p].find(w => w.id == +id) : null, live = w => X().c.includes(w);

// ---------- wars begin and end ----------
const begin = (n, d) => { const x = X(), w = { id: ++x.no, d, e: {}, m: MAP.R.map(r => S().r[r.id].c).join(), lo: 0, ki: 0, ls: 0, ks: 0, n: 0, w: 0, b: [], st: [Math.round(N(me()).sta)], in: [ind(me())] }; x.c.push(w); return w; };
// Whose war is it? An enemy that comes to help another one, or comes soon after, joins that war. Anyone else starts a new one.
const join = n => { const x = X(), q = S().war.find(w => w.a == n && w.b == me() || w.b == n && w.a == me()), d = q && q.d != null ? q.d : day(), old = x.c.find(w => w.e[n]); if (old) { old.e[n].length = 2; delete old.z; return old; }
  const w = x.c.find(w => w.z == null && Object.keys(w.e).some(e => w.e[e][2] == null && (allied(e, n) || boss(n) == e || boss(e) == n || Math.abs(d - w.e[e][0]) < K.apart))) || begin(n, d); w.e[n] = [d, q && q.a == n ? 1 : 0]; return w; };
const how = n => !alive(n) ? 'gone' : boss(n) == me() ? 'vassal' : boss(me()) == n ? 'master' : 'peace';
const land = w => { const then = w.m ? w.m.split(',') : [], g = [], l = [], m = me(); if (then.length != MAP.R.length) return [g, l]; MAP.R.forEach((r, i) => { const c = S().r[r.id].c; if (c == m && w.e[then[i]]) g.push(r.id); else if (then[i] == m && c != m && (w.e[c] || w.e[boss(c)])) l.push(r.id); }); const big = (a, b) => RM[b].ind - RM[a].ind; return [g.sort(big), l.sort(big)]; };
const worth = l => sum(l.map(id => 1 + RM[id].ind / 3 + (capNow(id) ? 6 : 0)));
// Who won? Land, beaten enemies, and who had to give in.
const verdict = w => { const [g, l] = land(w), E = Object.values(w.e), v = worth(g) - worth(l) + 3 * E.filter(e => /gone|vassal/.test(e[3])).length - 99 * E.filter(e => e[3] == 'master').length; return !alive(me()) ? 'lost' : v > 0 ? 'won' : v < 0 ? 'lost' : 'even'; };
// The battle that decided it: big, for a place that mattered, won by the side that won the war, and rather late than early.
const weigh = (b, w) => (b.n + b.k + .3 * sum(b.s)) * (1 + (b.r ? RM[b.r].ind : 4) / 12) * (b.c ? 1.8 : 1) * (1 + .35 * (b.d - w.d) / Math.max(30, (w.z ?? day()) - w.d)), side = (b, res) => res == 'even' || (res == 'won') == !!b.w;
const decider = (w, res) => { let k = -1, v = 0; w.b.forEach((b, i) => { const q = weigh(b, w) * (side(b, res) ? 1 : .15); if (q > v) v = q, k = i; }); return k; };
const trim = (w, n) => { if (w.b.length <= n) return; const q = res => w.b.filter(b => side(b, res)).sort((a, b) => weigh(b, w) - weigh(a, w)).slice(0, Math.max(1, n >> 1)), keep = new Set([...q('won'), ...q('lost')]); w.b = w.b.filter(b => keep.has(b)); };
const close = w => { const x = X(), [g, l] = land(w); w.res = verdict(w); w.g = [g.length, g.slice(0, 6)]; w.l = [l.length, l.slice(0, 6)]; w.st[1] = Math.round(N(me()).sta); w.in[1] = ind(me()); const k = decider(w, w.res), key = w.b[k]; w.b = w.b.map((b, i) => [weigh(b, w) * (i == k ? 99 : 1), b]).sort((a, b) => b[0] - a[0]).slice(0, K.keep.battles).map(q => q[1]); if (key) w.key = w.b.indexOf(key); w.lo = r1(w.lo); w.ki = r1(w.ki); delete w.m;
  x.c = x.c.filter(q => q != w); if (!w.n && !w.ls && !w.ks && !g.length && !l.length) { x.v = x.v.filter(p => p.w != w.id); return; } // nothing ever happened
  x.p.push(w); if (x.p.length > K.keep.wars) { const q = x.p.slice(0, -4).sort((a, b) => a.lo + a.ki - b.lo - b.ki)[0]; x.p = x.p.filter(p => p != q); }
  if (!S().over && (w.z - w.d >= K.tell.days && (w.n || g.length || l.length) || w.lo + w.ki + w.ls + w.ks >= K.tell.loss || g.length || l.length)) G.stop({ k: 'news', pc: 1, wc: w.id, title: title(w) + ' is over', text: brief(w) }); };
const watch = () => { const m = me(); if (!isP(m) && !alive(m)) return; if (!has() && !enemies(m).some(real)) return; const x = X(), now = enemies(m).filter(real);
  for (const n of now) { const w = x.c.find(w => w.e[n]); if (!w || w.e[n][2] != null) join(n); }
  for (const w of x.c.slice()) { for (const n in w.e) { const e = w.e[n]; if (e[2] == null && !now.includes(n)) { e[2] = day(); e[3] = how(n); } else if (e[2] != null && e[3] == 'peace' && day() - e[2] <= K.quiet) e[3] = how(n); }
    if (Object.values(w.e).some(e => e[2] == null)) { delete w.z; continue; } w.z ??= day(); if (day() - w.z >= K.quiet && !(G.pc && Object.keys(w.e).some(n => G.pc.waiting(n)))) close(w); }
  // Who is fighting where, as long as it lasts: after the battle the losers are gone, and nobody could paint them.
  for (const id in S().bat) { const B = S().bat[id], R = S().r[id], mine = B.att.find(a => a.n == m); if (!mine && R.c != m) continue; const a = [0, 1, 2, 3].map(i => sum(B.att.map(q => q.u[i] || 0))), d = [0, 1, 2, 3].map(i => sum(Object.keys(R.st).filter(n => B.att.some(q => atWar(q.n, n))).map(n => R.st[n][i] || 0))), big = (o, n) => !o || sum(n) >= sum(o) ? n : o; B.pu = B.pu ? [big(B.pu[0], a), big(B.pu[1], d)] : [a, d]; } };

// ---------- battles ----------
const types = (n, u) => { u = u.map(v => Math.max(0, Math.round(v))); if (!sum(u)) u[0] = 1; let o = null; try { o = G.te.split(n, u); } catch {} if (!o || !sum(Object.values(o))) o = { inf: sum(u) }; return Object.fromEntries(Object.entries(o).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5)); };
const note = (w, b, u) => { w.n++; if (b.w) w.w++; w.b.push(b); trim(w, K.keep.open); if (!b.w) return; const x = X(), v = r1(weigh(b, { d: b.d, z: b.d })), old = x.v.find(p => p.w == w.id); if (b.r ? sum(b.s) < K.paint.least : b.n + b.k < K.paint.sea) return; if (old && old.x >= v) return;
  const p = { id: old ? old.id : ++x.no, w: w.id, ...(b.r ? { r: b.r } : { z: b.z }), o: b.o, d: b.d, a: b.a, n: b.n, k: b.k, s: b.s, u, x: v, e: G.age() < 5 ? G.age() : 5 + (G.te.era ? G.te.era() : 0) }; if (old) x.v[x.v.indexOf(old)] = p; else x.v.push(p); w.v = p.id; if (x.v.length > K.keep.pics) { const q = x.v.filter(q => q != p).sort((a, b) => a.x - b.x)[0]; x.v = x.v.filter(p => p != q); } };
const ended = (id, won, B, was) => { const m = me(); if (!B || !B.fought) return; const an = B.an || B.att[0] && B.att[0].n, mine = B.att.find(a => a.n == m), att = an == m || !!mine; if (!att && was != m) return; const foe = att ? was : an; if (!real(foe) || foe == m) return; const w = open(foe) || (atWar(foe, m) ? join(foe) : null); if (!w) return;
  const t = sum(B.att.map(a => G.ground(a.u) + .5)) || 1, part = att ? mine && B.att.length > 1 ? (G.ground(mine.u) + .5) / t : mine || an == m ? 1 : 0 : 1, lo = (att ? B.la || 0 : B.ld || 0) * part, ki = (att ? B.ld || 0 : B.la || 0) * part; w.lo += lo; w.ki += ki; if (won == att) w.pw = r1((w.pw || 0) + (G.ps ? ki * AFTER.held.share : 0));
  const pu = B.pu || [B.att.length ? [0, 1, 2, 3].map(i => sum(B.att.map(a => a.u[i] || 0))) : [B.a0 || 1, 0, 0, 0], [B.d0 || 1, 0, 0, 0]], s = [B.a0 || sum(pu[0]), B.d0 || sum(pu[1])].map(Math.round), b = { r: id, o: foe, d: day(), a: att ? 1 : 0, w: won == att ? 1 : 0, n: r1(lo), k: r1(ki), s: att ? s : s.reverse() }; if (capNow(id)) b.c = 1;
  note(w, b, b.w ? att ? [types(m, pu[0]), types(foe, pu[1])] : [types(m, pu[1]), types(foe, pu[0])] : null); };
const boats = (n, z) => { const o = {}; for (const f of G.nv.of(n)) if (!z || f.z == z) for (const k in f.s) if (f.s[k]) o[k] = (o[k] || 0) + f.s[k]; const l = Object.entries(o).sort((a, b) => SHIPS[b[0]].cost - SHIPS[a[0]].cost).slice(0, 4); return Object.fromEntries(l); };
const sea = e => { const m = me(), A = e.a == m; if (!A && e.b != m) return; const foe = A ? e.b : e.a, w = open(foe); if (!w || !(e.la + e.lb)) return; const n = A ? e.la : e.lb, k = A ? e.lb : e.la, v = A ? e.win : -e.win; w.ls += n; w.ks += k; if (!v) return; const mine = boats(m, e.z), his = boats(foe, e.z), some = (o, x) => Object.keys(o).length ? o : boats(x);
  const q = { z: e.z, o: foe, d: day(), a: A ? 1 : 0, w: v > 0 ? 1 : 0, n, k, s: [sum(Object.values(mine)) + n, sum(Object.values(his)) + k] }; note(w, q, [some(mine, m), some(his, foe)]); };

// ---------- words ----------
const list = l => l.length < 2 ? l.join('') : l.length < 4 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : `${l.slice(0, 2).join(', ')} and ${l.length - 2} others`, foes = w => Object.keys(w.e).sort((a, b) => isP(b) - isP(a) || w.e[a][0] - w.e[b][0]), pl = (k, t) => `${k} ${t}${k == 1 ? '' : 's'}`, num = v => v > 0 && v < .5 ? 'under 1' : String(Math.round(v)), units = v => v > 0 ? `${num(v)} unit${v < 1.5 ? '' : 's'}` : 'no units';
const title = w => `The war with ${list(foes(w).map(the))}`, place = b => b.r ? rn(b.r) : (SEAS[b.z] || ['the open sea'])[0], where = b => b.r ? `in ${rn(b.r)}` : `in the ${place(b)}`, battle = b => b.r ? `Battle of ${/^(Land|Lands|Kingdom|Isle|Gates?) of /.test(rn(b.r)) ? 'the ' : ''}${rn(b.r)}` : `Battle of the ${place(b)}`;
const span = w => { const a = G.yn(w.d), b = G.yn(w.z ?? day()); return a == b ? a : `${a} to ${b}`; }, /* already in calendar time: the hard space keeps oldview.js from stretching it again */ long = w => { const a = G.cy(w.d), b = G.cy(w.z ?? day()), y = b - a; return (y < 2 ? pl(Math.max(1, Math.round(y * 12)), 'month') : pl(Math.round(y), 'year')).replace(' ', '\u00a0'); };
const result = w => w.res == 'won' ? 'You won' : w.res == 'lost' ? 'You lost' : w.res == 'even' ? 'Nobody won' : 'Still going on';
const brief = w => `${result(w)}. It took ${long(w)}. You lost ${units(w.lo)}, they lost ${units(w.ki)}.${w.g[0] ? ` You gained ${pl(w.g[0], 'region')}.` : ''}${w.l[0] ? ` You gave up ${pl(w.l[0], 'region')}.` : ''}`;
// Everything one page needs, for a finished war or one that still goes on.
const report = w => { const on = live(w), [g, l] = on ? land(w) : [], key = on ? decider(w, 'even') : w.key; return { on, res: on ? verdict(w) : w.res, g: on ? [g.length, g.slice(0, 6)] : w.g, l: on ? [l.length, l.slice(0, 6)] : w.l, st: on ? [w.st[0], Math.round(N(me()).sta)] : w.st, in: on ? [w.in[0], ind(me())] : w.in, key: key >= 0 ? w.b[key] : null }; };
// Why that one? One sentence.
const reason = (w, b) => { const R = report(w), big = w.b.every(o => o == b || o.n + o.k <= b.n + b.k), last = (w.z ?? day()) - b.d < Math.max(40, ((w.z ?? day()) - w.d) * .2); return b.c && b.r ? b.w && b.a ? `It took the capital of ${the(cap(b.r))}.` : b.w ? 'It saved the capital.' : b.a ? 'The capital held, and the attack broke there.' : 'It cost you your capital.' : w.n == 1 ? 'It was the only battle of this war.' : big && last ? 'The biggest battle of the war, and nearly the last.' : big ? 'No other battle of this war was as big.' : last ? R.on ? 'The latest, and it changed the front.' : 'After it, nobody had much left to fight with.' : `It settled who would hold ${b.r ? 'this land' : 'this sea'}.`; };
const pics = () => has() ? X().v.slice().sort((a, b) => b.x - a.x) : [], pic = id => has() ? X().v.find(p => p.id == +id) : null, all = () => has() ? [...X().c, ...X().p.slice().reverse()] : [];

const tick0 = G.su.tick; G.su.tick = () => { tick0(); if (!S().over) watch(); };
if (G.pc) { const n0 = G.pc.note; G.pc.note = (id, won, B, was) => { n0(id, won, B, was); ended(id, won, B, was); }; }
const sea0 = G.onSea; G.onSea = e => { if (sea0) sea0(e); sea(e); }; // battle.js sets its own later and the screen file puts this one back
(G.pages ||= []).push({ g: 'War', t: 'Wars and paintings', a: 'wc', w: 'cost losses casualties report ended gallery picture mosaic photograph decided battle history', on: () => true });
return { X, has, open, get, live, all, pics, pic, land, report, reason, title, place, where, battle, span, long, result, brief, foes, units, num, ended, sea, watch, join, types };
})();
