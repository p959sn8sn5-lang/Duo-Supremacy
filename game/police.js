// Military police: companies stationed in a region bring its unrest down month by month, stop uprisings, and steady the country at home. From the city watch of 336 BC to the far future (G.mpo, saved in S.mpo).
// Rules and words only, the screens are in cmdpolice.js. Every great power follows the same rules; rivals place theirs by themselves, and a minister can do it for the player.
// They are no army unit: no place in army lists, no part in battles. When a region falls they are gone. Needs people.js. Own dice. Loads before book.js. Old saves need nothing.
'use strict';
globalThis.POLICE = { // the numbers to tune. Per month, and for each company, unless it says otherwise
  max: 3, mp: 5, back: .6, keep: .003, most: .3, // mp: recruits for one. back: the share that returns when it goes home. keep: industry it costs. most: what all of them may cost together
  calm: 1.1, firm: 1.6, floor: [1, .75, .5, .25], hold: .33, // calm: unrest it takes away. firm: how much better a firm manner works. floor: how much of the unrest of a strict hand is left with 0 to 3 companies. hold: chance to stop an uprising
  home: 1, homeMax: 5, homeFrom: 75, homeSpan: 25, // stability for a company at home. Fades to nothing where people are content
  name: .1, people: .5, trust: .5, // what a firm manner costs: your name with other powers for each region, goodwill of the people who live there, trust at home
  odds: .035, gap: 540, kindOdds: .03, kindGap: 900, want: [12, 30, 50], go: 3, share: .1, rival: .05 }; // want: unrest from which a minister sends 1, 2, 3. go: below this they go home. share, rival: industry a minister or a rival spends on them at most
// How they are called. [year, name of the force, one company, short]
globalThis.POLICENAMES = [[-9999, 'City watch', 'a company of the watch', 'Watch'], [1350, 'Town guards', 'a company of town guards', 'Guards'], [1750, 'Mounted constables', 'a company of constables', 'Constables'], [1900, 'Military police', 'a company of military police', 'Police'], [2035, 'Military police with drones', 'a company with drones', 'Police'], [2120, 'Peace wardens', 'a company of wardens', 'Wardens']];
globalThis.POLICEWAYS = { calm: { t: 'Walk the streets', d: 'They know the bakers by name. Slow, but nobody gets hurt.' }, firm: { t: 'Firm hand', d: 'Curfews and searches. Unrest falls faster, but people and other leaders think less of you.' } };
G.mpo = (() => {
const { N, clamp, sum, isP, regs, powers, alive, boss, allied, the, The, rn, nm } = G, K = POLICE, S = () => G.S, me = () => G.S.me, POL = G.pol, PP = G.pp, r1 = v => Math.round(v * 10) / 10;
// r: region -> [who sent them, how many]. c: for every power f (firm), t (all), h (at home), a (1: a minister places them, player only)
const X = () => { const s = S(); return s.mpo ||= { sd: ((s.seed || 1) * 71 + 13) | 0, r: {}, c: {}, e: s.day, k: s.day }; }, has = () => S() && S().mpo, C = n => X().c[n] ||= { f: n != me() && (POL.gov(n) == 'fas' || POL.gov(n) == 'com') ? 1 : 0, t: 0, h: 0, a: 0 };
const rnd = () => { const g = S().mpo; g.sd = (g.sd + 0x6D2B79F5) | 0; let t = Math.imul(g.sd ^ g.sd >>> 15, 1 | g.sd); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
const row = () => { const y = G.cy(); let r = POLICENAMES[0]; for (const q of POLICENAMES) if (y >= q[0]) r = q; return r; }, name = () => row()[1], one = () => row()[2], short = () => row()[3];
const at = id => { const g = has(), q = g && g.r[id]; return q && S().r[id] && S().r[id].c == q[0] ? q[1] : 0; }, home = id => !PP.people(id), un = id => S().r[id].un || 0;
const lands = n => Object.keys(X().r).filter(id => X().r[id][0] == n && at(id)), tally = n => { const c = C(n), l = lands(n); c.t = sum(l.map(at)); c.h = sum(l.filter(home).map(at)); return c; };
const firm = n => has() && X().c[n] ? !!X().c[n].f : false, strict = id => { const w = PP.people(id), h = w && PP.hand(S().r[id].c, w); return h == 'hard' || h == 'iron'; };
// ---------- sending and calling home ----------
const why = (n, id) => S().r[id].c != n ? 'Not your land' : boss(n) && POL.origin(id) != n && S().r[id].o != n ? 'You answer to another power' : at(id) >= K.max ? `${K.max} is enough for one region` : S().bat[id] ? 'There is a battle going on' : N(n).mp < K.mp ? `Needs ${K.mp} recruits` : '';
const add = (n, id) => { if (why(n, id)) return false; const k = at(id); N(n).mp -= K.mp; X().r[id] = [n, k + 1]; tally(n); return true; }, drop = (n, id) => { const k = at(id); if (!k || S().r[id].c != n) return false; N(n).mp += K.mp * K.back; if (k > 1) X().r[id] = [n, k - 1]; else delete X().r[id]; tally(n); return true; };
const setWay = (n, k) => { const c = C(n), v = k == 'firm' ? 1 : 0; if (c.f == v) return false; c.f = v; return true; }, setAuto = v => { C(me()).a = v ? 1 : 0; if (v) place(me(), K.share); }, auto = id => !!has() && !!(C(me()).a || S().min && S().min.r && S().min.r[id] === 1);
// ---------- what they do ----------
const cost = n => { const c = has() && X().c[n]; return c ? Math.min(K.most, c.t * K.keep) : 0; }, calm = (id, k = at(id), f = firm(S().r[id].c)) => k * K.calm * (f ? K.firm : 1);
const floor = (id, k = at(id)) => strict(id) ? r1((PEOPLE.floor[G.ground(S().r[id].st[S().r[id].c]) > 1 ? 1 : 0] + (PP.hand(S().r[id].c, PP.people(id)) == 'iron' ? 15 : 0)) * K.floor[k]) : 0; // where the hand is strict, some unrest stays
const stable = (n, h = (has() && X().c[n] || { h: 0 }).h) => Math.min(K.homeMax, h * K.home * (firm(n) ? K.firm : 1)) * clamp((K.homeFrom - N(n).sta) / K.homeSpan, 0, 1);
// Called by politics.js when people rise up. true: the police stopped it.
const hold = id => { const k = at(id); if (!k || rnd() >= K.hold * k) return false; const n = S().r[id].c; if (n == me()) G.news(`${name()} stopped an uprising in ${rn(id)} before it began.`, 'good', [n]); return true; };
// ---------- a minister, or a rival, places them ----------
const need = id => home(id) ? 0 : un(id) >= K.want[2] ? 3 : un(id) >= K.want[1] ? 2 : un(id) >= K.want[0] ? 1 : 0;
const place = (n, share, only) => { const ok = id => !only || only(id), L = regs(n).filter(ok), sta = N(n).sta, big = L.filter(home).sort((a, b) => S().r[b].ind - S().r[a].ind), want = id => home(id) ? 0 : need(id), spare = id => N(n).mp >= K.mp * 3 && cost(n) + K.keep <= share;
  for (const id of L) { const k = at(id); if (k && (home(id) ? sta > 62 : un(id) < K.go)) drop(n, id); }
  for (const id of L.filter(id => !home(id) && want(id) > at(id)).sort((a, b) => un(b) - un(a)).slice(0, n == me() ? 9 : 3)) while (at(id) < want(id) && spare()) if (!add(n, id)) break;
  if (sta < 42) for (const id of big.slice(0, 2)) if (at(id) < 2 && spare()) { add(n, id); break; } };
// ---------- questions ---------- only for the player, and rare
const ask = (id, c) => G.stop({ k: 'event', id: 'mpo_' + id, c }), sta = (n, v) => { N(n).sta = clamp(N(n).sta + v, 5, 100); }, trust = (n, v) => { const p = PP.P(n); p.tr = clamp(p.tr + v, 0, 100); }, like = (n, w, v) => { if (!w || !alive(w)) return; if (isP(w)) G.addOp(w, n, v); else G.mn.warm(w, n, v, 80); }, world = (n, v) => { for (const p of powers()) if (p != n && alive(p) && !allied(p, n)) G.addOp(p, n, POL.gov(p) == 'dem' ? v : v / 2); }, stir = (id, v) => { if (!home(id)) S().r[id].un = clamp(un(id) + v, 0, 90); };
const EV = {
  hurt: { show: c => [`A bad night in ${rn(c.at)}`, `A crowd stood in the market, and the patrol lost its nerve. Three people are hurt. The captain says that it was dark. The baker, who saw it all, says that it was noon.`, [['Put the captain before a judge', 'People trust you more. One company goes home.'], ['Stand by your men', `Unrest rises by 15 there, and other leaders think less of you.`], ['Pay for the doctors', 'Unrest falls by 5 there.', 8]]],
    do: (n, c, i) => { if (i == 0) { trust(n, 6); drop(n, c.at); return 'The captain gets a fair trial, which is more than he expected.'; } if (i == 1) { stir(c.at, 15); trust(n, -6); world(n, -4); if (home(c.at)) sta(n, -3); return 'You read a short statement. Nobody claps, not even the patrol.'; } stir(c.at, -5); return 'The bill is long and very tidy. You pay all of it.'; } },
  feast: { show: c => [`An invitation in ${rn(c.at)}`, `${name()} in ${rn(c.at)} are asked to a wedding. The whole street will be there. A year ago the same street threw turnips at them.`, [['Let them go, and send a present', 'Unrest falls by 10 there, and the people like you more.', 4], ['Duty comes first', 'Nothing changes.']]],
    do: (n, c, i) => { if (i) return 'They stand outside in the rain. Somebody brings them cake anyway.'; stir(c.at, -10); like(n, PP.people(c.at), 6); return 'They dance badly and stay until morning. The report says: nothing to report.'; } } };
if (G.cw) G.cw.reg('mpo_', EV);
// ---------- time ----------
const month = () => { const x = X(), d = S().day; if (x.k == d) return; x.k = d; const m = me(); for (const id in x.r) if (!at(id)) delete x.r[id]; for (const n in x.c) if (!alive(n)) delete x.c[n];
  for (const n of powers()) { const c = C(n), L = lands(n); let f = 0; for (const id of L) if (!home(id)) { const u = un(id), g = floor(id); if (u > g) S().r[id].un = r1(Math.max(g, u - calm(id))); if (c.f) { f++; like(n, PP.people(id), -K.people); } }
    if (c.f && c.h) trust(n, -K.trust); if (f) for (const p of powers()) if (p != n && !allied(p, n) && G.op(p, n) > -35) G.addOp(p, n, -K.name * Math.min(4, f) * (POL.gov(p) == 'dem' ? 1.6 : 1));
    if (n != m) { if (rnd() < .02) c.f = PP.hand && PP.ruled(n).some(([w]) => PP.hand(n, w) == 'hard') ? 1 : 0; place(n, K.rival); } else if (c.a) place(n, K.share); else if (S().min && S().min.r && Object.values(S().min.r).some(v => v === 1)) place(n, K.share, auto); tally(n); }
  if (S().over || !alive(m) || !isP(m) || S().q.length > 1 || G.cw && G.cw.war && G.cw.war(m)) return; const L = lands(m); if (!L.length) return;
  if (firm(m) && d > x.e + K.gap && rnd() < K.odds * Math.min(4, L.length)) { x.e = d; return ask('hurt', { at: pick(L) }); } const q = L.filter(id => !home(id) && un(id) < 30); if (!firm(m) && q.length && d > x.e + K.kindGap && rnd() < K.kindOdds * Math.min(4, q.length)) { x.e = d; ask('feast', { at: pick(q) }); } };
if (G.gl) { const t0 = G.gl.month; G.gl.month = () => { t0(); if (!S().over) month(); }; }
{ const p0 = POL.prod; POL.prod = n => p0(n) * (1 - cost(n)); }
(G.moods ||= []).push(n => { const v = isP(n) ? stable(n) : 0; return v > .4 ? [[r1(v), name()]] : []; });
(G.advice ||= []).push(['police', n => { if (!isP(n) || n != me() || has() && C(n).a) return; const id = regs(n).filter(id => un(id) > 35 && !at(id) && !home(id) && !why(n, id)).sort((a, b) => un(b) - un(a))[0]; return id ? [{ k: 'bad', w: 52, t: `${rn(id)} is restless`, d: `Station ${one()} there: unrest falls by ${K.calm} more every month, for ${K.mp} recruits. Or let a minister do it.`, a: 'police', b: name() }] : undefined; }]);
return { X, C, K, at, home, lands, tally, firm, strict, why, add, drop, setWay, setAuto, auto, cost, calm, floor, stable, hold, need, place, name, one, short, month, EV, un };
})();
