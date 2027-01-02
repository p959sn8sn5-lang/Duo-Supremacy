// Three things a country decides about its army: how many shells it keeps, how long people serve, and sending everyone home in peace with one order.
// G.amo (shells, every power) saved in S.amo, G.svc (service, every power, and peace time, only the player) saved in S.svc. They join the other rules by wrapping their functions. Loads after rear.js and depot.js. Screens: serviceview.js.
/* S.amo = { a: {power: shells in store}, m: the player's choice, missing means it runs by itself, c: {power: industry spent on shells this month}, u: {power: shells used a day, smoothed}, t: day of the last warning }
   S.svc = { t: {power: years of service 1 to 3, missing is 2}, d: {power: day of the last change}, h: peace time {n, d, r: {region: [units at home]}, hand: 1 when the player calls them back, q: day they are back} } */
'use strict';
globalThis.SHELLS = { // all the numbers to tune
  eat: [1, 1.6, 4, 2], part: .2, // what each kind of unit fires in a day of battle, share of an army that fights on a hard day. Together they make "a day of hard fighting"
  cost: .0035, // industry for one shell
  way: { low: [45, .01], mid: [90, .03], high: [180, .055] }, start: 90, // days to keep in store, and the largest share of industry that goes into it
  thin: 30, atk: .35, def: .2, save: .5 }; // below so many days guns are rationed; strength lost in attack and in defence when nothing is left, and how much less they fire then
globalThis.TERMS = { 1: { t: 'One year', men: .85, fit: .97, work: 1.01, mood: 3 }, 2: { t: 'Two years', men: 1, fit: 1, work: 1, mood: 0 }, 3: { t: 'Three years', men: 1.15, fit: 1.03, work: .97, mood: -4 }, cost: 10, wait: 180 };
globalThis.HOMEY = { stay: .25, edge: .5, cost: .25, back: 10, mood: 3 }; // who stays at their post inland and at a border, what a soldier at home costs, days until they are back, stability
{ const { N, RM, clamp, sum, isP, alive, atPeace, enemies, powers, regs, ground, access, isCore, rn } = G, S = () => G.S, me = () => G.S.me, R = id => S().r[id], day = () => S().day, wrap = (o, k, f) => { const was = o[k]; o[k] = (...a) => f(was, ...a); };
// ---------- shells ----------
G.amo = (() => { const K = SHELLS, X = () => S().amo ||= { a: {}, c: {}, u: {} }, eat = u => u[0] * K.eat[0] + u[1] * K.eat[1] + u[2] * K.eat[2] + u[3] * K.eat[3];
let size = {}, fit = {}, key = '', recount = 0; // kept from the last morning
const count = () => { const o = {}; for (const r of MAP.R) { const st = R(r.id).st; for (const n in st) o[n] = (o[n] || 0) + eat(st[n]); } for (const m of S().mv) o[m.n] = (o[m.n] || 0) + eat(m.u); for (const id in S().bat) for (const a of S().bat[id].att) o[a.n] = (o[a.n] || 0) + eat(a.u); return o; };
let sized = ''; const fresh = () => { const k = S().seed0 + S().me + day(); if (key == k) return; key = k; const z = S().seed0 + S().me + Math.floor(day() / 5); if (sized != z || !recount) { sized = z; recount = 1; size = count(); } fit = {}; const x = X(); for (const n of powers()) { if (x.a[n] == null) x.a[n] = a0(n); fit[n] = clamp(days(n) / K.thin, 0, 1); } };
const need = n => Math.max(6, (size[n] || 0) * K.part), a0 = n => need(n) * K.start, days = n => (X().a[n] || 0) / need(n);
// By itself it keeps a normal store, and works flat out when a war empties it.
const auto = n => n != me() || !X().m, way = n => auto(n) ? !atPeace(n) && days(n) < 65 ? 'high' : 'mid' : X().m, goal = (n, w = way(n)) => K.way[w][0];
const rate = (n, w = way(n)) => G.output(n) * K.way[w][1] / K.cost / 30; // shells a day at full work
const level = n => fit[n] ?? 1, short = n => 1 - level(n), mul = (n, role) => 1 - short(n) * (role == 'a' ? K.atk : K.def);
const tick = () => { const s = S(), x = X(), P = powers(); key = ''; fresh(); const use = {}; for (const id in s.bat) { const B = s.bat[id]; if (!B.fought) continue; for (const a of B.att) if (isP(a.n)) use[a.n] = (use[a.n] || 0) + eat(a.u); const c = R(id).c; for (const n in R(id).st) if (isP(n) && (n == c || B.att.some(a => G.atWar(a.n, n)))) use[n] = (use[n] || 0) + eat(R(id).st[n]); }
  for (const n of P) { if (!alive(n)) continue; const u = (use[n] || 0) * (1 - K.save * short(n)); x.u[n] = (x.u[n] || 0) * .97 + u * .03; if (x.u[n] < .01) x.u[n] = 0; const room = goal(n) * need(n) - (x.a[n] - u), made = room > 0 ? Math.min(room, rate(n)) : 0; x.a[n] = Math.max(0, x.a[n] - u + made); x.c[n] = (x.c[n] || 0) * .97 + made * K.cost * 30 * .03; }
  const n = me(); if (isP(n) && days(n) < K.thin && x.u[n] > 0 && !(x.t > day() - 300)) { x.t = day(); G.news(`Your guns are running out of ${word()}. Attacks get weaker until the factories catch up.`, 'bad', [n]); } };
const word = () => { const y = G.cy ? G.cy() : G.year(); return y < 1400 ? 'arrows' : y < 1860 ? 'powder and shot' : y < 2080 ? 'shells' : 'power cells'; };
const set = w => { const x = X(); if (w == 'auto') delete x.m; else if (K.way[w]) x.m = w; }, bill = n => (X().c[n] || 0);
// How long the store lasts at the present rate of fire: days, or Infinity when the factories keep up.
const lasts = n => { const x = X(), l = (x.u[n] || 0) - rate(n); return x.u[n] && l > 0 ? x.a[n] / l : Infinity; };
const anew = () => { recount = 0; key = ''; fresh(); }; return { K, X, fresh, anew, tick, need, days, level, mul, auto, way, goal, rate, set, bill, lasts, word }; })();
// ---------- who serves, and for how long ----------
G.svc = (() => { const X = () => S().svc ||= { t: {}, d: {} }, get = () => S() && S().svc || null, term = n => get() && get().t[n] || 2, T = n => TERMS[term(n)];
const why = (n, t) => { const x = get(), d = x && x.d[n] != null ? x.d[n] + TERMS.wait - day() : 0; return term(n) == t ? 'no' : d > 0 ? `Again in ${d} days` : N(n).inf < TERMS.cost ? `Costs ${TERMS.cost} influence` : ''; };
const set = (n, t) => { if (!TERMS[t] || !TERMS[t].t || why(n, t)) return false; N(n).inf -= TERMS.cost; X().t[n] = +t; X().d[n] = day(); return true; };
const recruits = n => sum(regs(n).map(id => RM[id].mp * (isCore(id, n) ? .3 : .09))) * G.te.mul(n, 'mp') * G.pol.men(n) * (atPeace(n) ? 1 : 1.35);
// What another choice would bring: nothing is changed while it is worked out.
const guess = (n, law, t) => { const L = N(n).law, x = X(), l0 = L.draft, t0 = x.t[n]; const one = () => [recruits(n), G.pol.prod(n), [5, 0, -10][L.draft] + T(n).mood]; const now = one(); L.draft = law; x.t[n] = t; const then = one(); L.draft = l0; if (t0) x.t[n] = t0; else delete x.t[n]; return { men: then[0], work: then[1] / now[1] - 1, mood: then[2] - now[2] }; };
const think = () => { for (const n of powers()) { if (n == me() || !alive(n) || N(n).inf < 30) continue; const s = N(n).sta, w = !atPeace(n), t = s < 38 ? 1 : w && s > 48 ? 3 : 2; if (t != term(n)) set(n, t); } };
// ---------- peace time ----------
const home = () => { const h = get() && get().h; return h && h.n == me() ? h : null; }, at = h => h ? Object.values(h.r).reduce((a, u) => a.map((v, i) => v + u[i]), [0, 0, 0, 0]) : [0, 0, 0, 0], H = HOMEY;
const edge = id => RM[id].n.some(a => R(a).c != me() && !access(me(), R(a).c));
const plan = () => { const n = me(), r = {}, go = [0, 0, 0, 0], stay = [0, 0, 0, 0]; for (const q of MAP.R) { const id = q.id, u = R(id).st[n]; if (!u || !sum(u)) continue; if (S().bat[id]) { u.forEach((v, i) => stay[i] += v); continue; } const own = R(id).c == n, k = own ? edge(id) || !isCore(id, n) ? H.edge : H.stay : 0, l = u.map(v => v - Math.ceil(v * k)); u.forEach((v, i) => { go[i] += l[i]; stay[i] += v - l[i]; }); if (sum(l)) r[id] = l; } return { r, go, stay }; };
const whyHome = () => home() ? 'They are home already' : !atPeace(me()) || enemies(me()).length ? 'Only in peace' : !sum(plan().go) ? 'Nobody can be spared' : '';
const PRICE = [10, 28, 18, 20], worth = u => sum(u.map((v, i) => v * PRICE[i])), unit = n => { const m = G.mil(n); return m ? G.upkeep(n) / m : .007; };
const saves = u => worth(u) * unit(me()) * (1 - H.cost), owe = () => { const h = home(); return h ? worth(at(h)) * unit(me()) * H.cost : 0; };
const stand = () => { if (whyHome()) return 0; const n = me(), p = plan(); for (const id in p.r) p.r[id].forEach((v, i) => R(id).st[n][i] -= v); X().h = { n, d: day(), r: p.r }; G.amo.anew(); return sum(p.go); };
const call = () => { const h = home(); if (!h || h.q) return 0; h.q = day() + H.back; return sum(at(h)); };
const back = () => { const h = home(), n = me(); let moved = 0; for (const id in h.r) { const ok = RM[id] && (R(id).c == n || access(n, R(id).c)) && !(S().bat[id] && R(id).c != n), to = ok ? id : N(n).mus && R(N(n).mus).c == n ? N(n).mus : G.bestMuster(n); if (!to) continue; if (!ok) moved++; h.r[id].forEach((v, i) => { if (v) G.st(to, n)[i] += v; }); } const k = sum(at(h)); delete get().h; G.amo.anew(); G.news(`${k} units are back at their posts.${moved ? ` ${moved == 1 ? 'One post is' : `${moved} posts are`} no longer yours, so they gather in ${rn(G.N(n).mus || G.bestMuster(n))}.` : ''}`, 'good', [n]); };
const tick = () => { const x = get(); if (!x || !x.h) return; if (x.h.n != me()) { delete x.h; return; } const h = x.h; if (!h.q && !h.hand && enemies(me()).length) { call(); G.news(`War! Every soldier at home is called back. They reach their posts by ${G.dateText(h.q)}.`, 'bad', [me()]); } if (h.q && day() >= h.q) return back(); if (!h.q && G.rr && G.rr.step() && !G.rr.whyStep(G.rr.step() - 1)) G.rr.setStep(G.rr.step() - 1); }; // called-up reserves go home one step at a time
return { X, term, T, why, set, recruits, guess, think, home, at, plan, whyHome, saves, owe, stand, call, tick, H }; })();
// ---------- joining the other rules ----------
const A = G.amo, V = G.svc; wrap(G.we, 'mul', (f, n, i, role, ...a) => f(n, i, role, ...a) * (isP(n) ? A.mul(n, role) * V.T(n).fit : 1)); wrap(G.pol, 'men', (f, n) => f(n) * (isP(n) ? V.T(n).men : 1)); wrap(G.pol, 'prod', (f, n) => f(n) * (isP(n) ? V.T(n).work : 1));
wrap(G.mn, 'inc', (f, n) => f(n) - (S().amo && isP(n) ? A.bill(n) : 0) - (n == me() ? V.owe() : 0)); (G.moods ||= []).push(n => { const o = []; if (isP(n)) { const t = V.T(n).mood; if (t) o.push([t, 'Years of service']); if (n == me() && V.home()) o.push([HOMEY.mood, 'The soldiers are home']); } return o; });
wrap(G, 'day', (f, ...a) => { const r = f(...a), s = S(); if (!s || s.over) return r; A.tick(); V.tick(); if (s.day % 30 == 21) V.think(); return r; });
(G.advice ||= []).push(['shells', n => n == me() && isP(n) && S().amo && !atPeace(n) && A.days(n) < 45 && S().amo.u[n] ? { k: 'bad', w: 58, t: `Your ${A.word()} last ${Math.round(A.days(n))} more days of hard fighting`, d: 'Under 30 days your attacks get weaker. Fight in fewer places, or let the factories make more.', a: 'shells', b: 'Open' } : null]);
G.advice.push(['gohome', n => n == me() && isP(n) && !V.whyHome() && S().ten < 35 && !(S().svc && S().svc.seen) && day() - (S().warDay || 0) > 400 && V.saves(V.plan().go) > G.output(n) * .04 ? { k: 'do', w: 14, t: 'Your army could go home', d: 'The world is calm. One order sends most soldiers home and saves industry, and they are back in ten days.', a: 'service', b: 'Look' } : null]); }
