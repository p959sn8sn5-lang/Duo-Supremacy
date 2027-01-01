// Lesser nations: what they think, the deals they make with great powers, their own votes at summits, and the messages they send.
'use strict';
{
const S = () => G.S, N = G.N, me = () => S().me, { the, The, nm, clamp, rn } = G, POL = G.pol, SM = G.sm, HI = G.hi;
const fill = s => { if (!s.mn) s.mn = { d: {}, ev: 0, seen: {}, sw: {} }; return s; };
const M = () => S().mn, list = () => Object.keys(S().n).filter(n => !G.isP(n) && G.alive(n)), lesser = () => list().filter(n => !G.boss(n) && !(G.cw && G.cw.reb(n)));
/* Deals, kept as letters in S.mn.d[small country][power]: t trade, o oil, g protection, b bases, p pact.
   loy: loyalty needed first. cost: influence. now: loyalty gained at once. mo, cap: loyalty gained every month, up to cap. */
const DEAL = {
  t: { t: 'Trade deal', cost: 8, loy: 0, now: 5, mo: .5, cap: 45 }, o: { t: 'Buy its oil', cost: 10, loy: 15, now: 3, mo: .3, cap: 45 },
  g: { t: 'Promise to protect it', cost: 0, loy: 0, now: 20, mo: .4, cap: 65 }, b: { t: 'Bases on its soil', cost: 12, loy: 40, now: 0, mo: 0, cap: 0 }, p: { t: 'Alliance', cost: 20, loy: 60, now: 10, mo: .3, cap: 85 } };
const str = (m, n) => (M().d[m] || {})[n] || '', has = (m, n, k) => str(m, n).includes(k), loy = (m, n) => N(m).loy[n] || 0;
const warm = (m, n, v, cap = 95) => { if (!G.alive(m) || G.isP(m)) return; const l = N(m).loy, x = l[n] || 0; l[n] = v > 0 ? Math.max(x, Math.min(cap, x + v)) : Math.max(0, x + v); };
const oilOf = m => G.sum(G.regs(m).map(id => G.RM[id].oil)), tradeOf = m => Math.round(Math.max(.2, G.indOf(m) * .13) * 10) / 10;
const covets = (n, m) => G.isP(n) && ((CLAIMS[n] || []).some(id => S().r[id].o == m) || N(n).aims.some(a => !a.off && a.x == m && a.how == 'war' && G.year() > a.y - 3));
// How a small country feels about a power, about -100 to 100.
const feel = (m, n) => G.atWar(m, n) ? -100 : clamp(loy(m, n) + POL.aff(POL.gov(m), POL.gov(n)) * 1.2 - (covets(n, m) ? 32 : 0) + (N(n).cred || 0) * 1.5 + (has(m, n, 'g') ? 8 : 0), -100, 100);
const threat = m => G.powers().filter(p => !G.boss(p) && covets(p, m)).sort((a, b) => G.strength(b) - G.strength(a))[0];
const why = (m, n, k) => {
  const D = DEAL[k]; if (has(m, n, k)) return 'You have this deal.'; if (G.atWar(m, n)) return 'You are at war.'; if (G.boss(m)) return `${The(G.boss(m))} decides for it.`; if (feel(m, n) < -25) return 'It doesn’t trust you.';
  if (k == 't' && Object.values(M().d[m] || {}).filter(x => x.includes('t')).length > 1) return 'It already trades with two powers.'; if (k == 'o') { if (!oilOf(m)) return 'no oil'; if (Object.values(M().d[m] || {}).some(x => x.includes('o'))) return 'Another power buys its oil.'; }
  if (k == 'p' && Object.values(M().d[m] || {}).some(x => x.includes('p'))) return 'It is allied with another power.';
  if (k == 'g' && n == 'USA' && !G.t0 && S().ten < 30) return 'Your neutrality laws forbid it until world tension reaches 30.'; if (loy(m, n) < D.loy) return `It needs to be ${D.loy}% loyal to you first.`; if (N(n).inf < D.cost) return `You need ${D.cost} influence.`; return ''; };
const sign = (m, n, k, free) => {
  if (!free && why(m, n, k)) return false; const D = DEAL[k]; if (!free) N(n).inf -= D.cost; (M().d[m] = M().d[m] || {})[n] = str(m, n).replace(k, '') + k; warm(m, n, D.now, 90);
  if (k == 'g') for (const p of G.powers()) if (p != n && covets(p, m)) G.addOp(p, n, -6);
  const t = { t: `${The(m)} and ${the(n)} signed a trade deal.`, o: `${The(m)} now sells its oil to ${the(n)}.`, g: `${The(n)} promised to protect ${the(m)}.`, b: `${The(m)} opened its bases to ${the(n)}.`, p: `${The(m)} and ${the(n)} became allies.` }[k]; G.news(t, n == me() ? 'good' : '', [n, m]); if (k != 't' && k != 'o') G.story(t); return true; };
const drop = (m, n, k) => { if (!has(m, n, k)) return; M().d[m][n] = str(m, n).replace(k, ''); if (!M().d[m][n]) delete M().d[m][n]; warm(m, n, k == 'g' || k == 'p' ? -35 : -12); if (k == 'g') for (const o of lesser()) warm(o, n, -4); if (k == 'b') G.tidy(); };
const arms = (m, n) => { const u = N(n).mus && S().r[N(n).mus].st[n]; if (!u || u[0] < 3) return false; u[0] -= 2; const id = G.regs(m).sort((a, b) => S().r[b].ind - S().r[a].ind)[0]; G.st(id, m)[0] += 2; warm(m, n, 15, 80); return true; };
// what the deals are worth to a power every month
let memo = {}; const sums = () => { const k = S().seed0 + S().me + S().day; if (memo.k != k) { memo = { k, i: {}, o: {} }; for (const m in M().d) if (G.alive(m)) for (const n in M().d[m]) { if (has(m, n, 't')) memo.i[n] = (memo.i[n] || 0) + tradeOf(m); if (has(m, n, 'o')) memo.o[n] = (memo.o[n] || 0) + oilOf(m); } } return memo; };
const inc = n => M() ? sums().i[n] || 0 : 0, oil = n => M() ? sums().o[n] || 0 : 0;

// ---------- votes at the summit ----------
const vw = m => POL.size(m) > 2 ? 2 : 1, hash = (m, id) => { let h = id * 2654435761 | 0; for (const c of m) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000 - .5; };
const mlean = (m, q) => {
  const g = POL.gov(m), dem = g == 'dem', L = POL.leans(m); let v = -5 + hash(m, q.id || 1) * 44 + ((q.push || {})[m] || 0);
  switch (q.k) {
    case 'chair': v += feel(m, q.x) * .9 - 20; break; case 'sanction': v += -feel(m, q.x) * .8 - 12 + ((N(q.x).cred || 0) < -3 ? 16 : 0) + (S().ten > 50 ? 8 : 0); break;
    case 'peace': v += 24; break; case 'disarm': v += 6 + (dem ? 10 : 0); break; case 'guard': v += q.x == m ? 200 : 16 + (dem ? 8 : 0); break; case 'ret': v += 12 - feel(m, q.y) * .7; break;
    case 'trade': v += dem ? 14 : g == 'com' ? -26 : -2; break; case 'quiet': v += 8; break; case 'open': v += 4; }
  if (L && L != me() && q.w) v += SM.lean(L, q) * clamp(loy(m, L) / 100, .2, 1) * .5; if (L && L == me() && q.my) v += q.my * loy(m, L) * .6; v = clamp(v, -100, 100); return G.fr ? G.fr.vote(m, q, v) : v; };
const LOB = 4; const lobby = (n, m, q, d) => { if (!q || N(n).inf < LOB || G.boss(m) || G.atWar(n, m)) return false; N(n).inf -= LOB; (q.push = q.push || {})[m] = (q.push[m] || 0) + d * clamp(22 + feel(m, n) * .35, 8, 50); return true; };
const mvote = (q, my) => { const r = {}; q.my = my; for (const m of lesser()) { const pl = (q.pl || {})[m], v = mlean(m, q); r[m] = pl || (v > 8 ? 1 : v < -8 ? -1 : 0); } delete q.my; return r; };

// ---------- wars ----------
// a attacked b. Protectors and pact partners react.
const attacked = (a, b) => {
  const D = M().d; for (const m in D) for (const n in D[m]) if ((m == b && n == a) || (m == a && n == b)) { const g = has(m, n, 'g') || has(m, n, 'p'); delete D[m][n]; if (g && a == n) { N(a).cred = (N(a).cred || 0) - 3; for (const o of lesser()) warm(o, a, -12); for (const p of G.powers()) G.addTr(p, a, -12); } }
  if (G.isP(b)) { for (const m of lesser()) if (m != a && has(m, b, 'p') && !G.atWar(m, a) && G.addWar(m, a)) { const t = `${The(m)} honours its pact and fights beside ${the(b)}.`; G.news(t, 'war', [b, m]); G.story(t); } return; }
  if (!G.isP(a)) return; for (const n of Object.keys(D[b] || {})) { if (!has(b, n, 'g') && !has(b, n, 'p') || n == a || G.atWar(n, a) || !G.alive(n)) continue;
    if (n == me()) { if (!G.boss(n)) G.stop({ k: 'event', id: 'gplea', c: { m: b, r: a } }); continue; } const ok = !G.boss(n) && !G.canWar(n, a) && !G.allied(n, a) && G.rnd() < .25 + POWERS[n].honour * .55 - (G.strength(a) > G.strength(n) * 1.8 ? .25 : 0) - (G.reach(n, a) || G.reach(n, b) ? 0 : .2);
    if (ok) G.declare(n, a, `, to protect ${the(b)}`); else fail(b, n); } };
const fail = (m, n) => { if (M().d[m]) delete M().d[m][n]; N(n).cred = (N(n).cred || 0) - 2; for (const o of lesser()) warm(o, n, -10); for (const p of G.powers()) if (p != n) G.addTr(p, n, -8); N(m).loy[n] = 0; const t = `${The(n)} promised to protect ${the(m)}, and did nothing.`; G.news(t, n == me() ? 'bad' : '', [n, m]); G.story(t); };
const guards = m => Object.keys(M().d[m] || {}).filter(n => has(m, n, 'g') || has(m, n, 'p')); // who protects it

// ---------- messages to the player. Same format as the choices in history.js; who: whose portrait shows ----------
const any = f => { const l = lesser().filter(m => !G.atWar(m, me()) && f(m)); return l.length ? G.pick(l) : null; }, inf = (n, v) => N(n).inf = clamp(N(n).inf + v, 0, 150), low = v => N(me()).inf < v;
const bump = (m, n, v) => warm(m, n, v, 90);
const near = m => lesser().filter(o => o != m && G.reach(m, o));
const EV = {
  mtrade: { who: 'm', on: () => { const m = any(m => !why(m, me(), 't') || (feel(m, me()) > -15 && !has(m, me(), 't') && why(m, me(), 't').startsWith('You need'))); return m && { m }; }, show: c => [`${The(c.m)} wants to trade`, `“Your factories need what we grow and dig up. Our people need your machines.”`, [['Agree', `A trade deal, free of charge: ${tradeOf(c.m)} industry a month, and it warms to you over time.`], ['Ask for more', 'Maybe you get 12 influence on top. Maybe it walks away.'], ['No, thank you', 'It likes you a little less.']]], do: (n, c, i) => { if (i == 0) { sign(c.m, n, 't', 1); return ''; } if (i == 1) { if (G.rnd() < .5) { sign(c.m, n, 't', 1); inf(n, 12); return `${The(c.m)} agreed to everything.`; } bump(c.m, n, -8); return `${The(c.m)} took its offer elsewhere.`; } bump(c.m, n, -5); return ''; } },
  mguard: { who: 'm', on: () => { const m = any(m => threat(m) && threat(m) != me() && !has(m, me(), 'g') && feel(m, me()) > -10 && !(me() == 'USA' && S().ten < 30)); return m && { m, r: threat(m) }; }, show: c => [`${The(c.m)} asks for protection`, `“${The(c.r)} is looking at our land. If you stood behind us, it would think twice.”`, [['Promise to protect it', `If ${the(c.r)} attacks, you are expected to fight. ${The(c.m)} moves much closer to you.`], ['Send rifles instead', 'Costs 2 infantry from your capital. It is grateful.'], ['Stay out of it', 'It looks for another friend.']]], off: (c, i) => i == 1 && !(N(me()).mus && (S().r[N(me()).mus].st[me()] || [0])[0] > 2), do: (n, c, i) => { if (i == 0) { sign(c.m, n, 'g', 1); return ''; } if (i == 1) { arms(c.m, n); return `The rifles arrived in ${the(c.m)}.`; } bump(c.m, n, -12); bump(c.m, c.r, 10); return ''; } },
  mvote: { who: 'm', on: () => { const k = S().sm; if (!k.mo || k.open || k.day - S().day < 8) return null; const m = any(m => !k.mo.some(q => (q.pl || {})[m]) && feel(m, me()) > -20), q = G.pick(k.mo); return m && { m, q: q.id }; }, show: c => { const q = SM.find(c.q); return [`${The(c.m)} offers its vote`, `“About ‘${q ? SM.title(q) : 'the motion'}’. We have no strong feelings, and a hole in our budget.”`, [['Buy a yes', `Costs 6 influence. ${vw(c.m) > 1 ? 'Two votes' : 'One vote'} for yes.`], ['Buy a no', `Costs 6 influence. ${vw(c.m) > 1 ? 'Two votes' : 'One vote'} for no.`], ['Not this time', 'Nothing changes.']]]; }, off: (c, i) => i < 2 && (low(6) || !SM.find(c.q)), do: (n, c, i) => { const q = SM.find(c.q); if (i > 1 || !q) return ''; inf(n, -6); (q.pl = q.pl || {})[c.m] = i ? -1 : 1; bump(c.m, n, 3); return `${The(c.m)} will vote ${i ? 'no' : 'yes'}.`; } },
  mrow: { who: 'm', on: () => { const m = any(m => near(m).length); if (!m) return null; return { m, a: G.pick(near(m)) }; }, show: c => [`${The(c.m)} and ${the(c.a)} quarrel`, `“${The(c.a)} moved the border stones again. You are a great power. Tell them to move them back.”`, [[`Side with ${the(c.m)}`, `${The(c.m)} warms to you. ${The(c.a)} turns away.`], [`Side with ${the(c.a)}`, `${The(c.a)} warms to you. ${The(c.m)} turns away.`], ['Bring both to one table', 'Costs 8 influence. Both like you more, and so does the world.']]], off: (c, i) => i == 2 && low(8), do: (n, c, i) => { if (i == 2) { inf(n, -8); bump(c.m, n, 12); bump(c.a, n, 12); S().sm.p[n] = (S().sm.p[n] || 0) + 1; return 'They signed the map you drew.'; } const [a, b] = i ? [c.a, c.m] : [c.m, c.a]; bump(a, n, 22); bump(b, n, -25); return `${The(a)} thanks you.`; } },
  mbase: { who: 'm', on: () => { const m = any(m => loy(m, me()) >= 30 && !has(m, me(), 'b')); return m && { m }; }, show: c => [`${The(c.m)} offers you a base`, '“The harbour is deep and the airfield is long. We would sleep better with your flag next to ours.”', [['Accept', 'Your troops may cross its land and stay there. If they fight from there, it joins your war.'], ['Decline politely', 'Nothing changes.']]], do: (n, c, i) => { if (!i) sign(c.m, n, 'b', 1); return ''; } },
  mgift: { who: 'm', on: () => { const m = any(m => loy(m, me()) >= 45); return m && { m }; }, show: c => [`A gift from ${the(c.m)}`, '“You stood by us when it was not popular. We have not forgotten.”', [['Ask for volunteers', '2 infantry join your army.'], ['Ask for a good word', '10 influence.'], ['Say it was nothing', 'It is moved: 15% more loyal.']]], do: (n, c, i) => { if (i == 0) { const id = N(n).mus; if (id) G.st(id, n)[0] += 2; return 'The volunteers have arrived.'; } if (i == 1) { inf(n, 10); return ''; } bump(c.m, n, 15); return `${The(c.m)} will remember.`; } },
  mcoup: { who: 'm', on: () => { const m = any(m => N(m).sta < 42); return m && { m }; }, show: c => [`${The(c.m)} is close to revolt`, `“The garrison has stopped answering the telephone. We need money today, not next week.”`, [['Send money', 'Costs 10 influence. The government survives and owes you.'], ['Back the other side', `Costs 6 influence. ${POL.gov(c.m) == POL.gov(me()) ? 'New people take over and owe you.' : 'It may get a government like yours.'}`], ['Do nothing', 'Whatever happens, happens without you.']]], off: (c, i) => i == 0 && low(10) || i == 1 && low(6), do: (n, c, i) => { const m = c.m; if (i == 0) { inf(n, -10); N(m).sta = 62; bump(m, n, 28); return 'The garrison answers again.'; } if (i == 1) { inf(n, -6); if (G.rnd() < .6) { if (POL.gov(m) != POL.gov(n)) POL.setGov(m, POL.gov(n), ` with help from ${the(n)}`); else G.ru.change(m, 'ousted'); N(m).sta = 50; bump(m, n, 30); return 'The new government sends its thanks.'; } bump(m, n, -40); return 'It failed, and your letters were found.'; } return ''; } },
  gplea: { who: 'm', on: () => null, show: c => [`${The(c.r)} attacks ${the(c.m)}`, `“You gave us your word. We are asking you to keep it.”`, [['Keep your promise', `You declare war on ${the(c.r)}.`], ['Break it', `${The(c.m)} is left alone. Every lesser nation is less loyal to you, and every power trusts you less.`]]], off: (c, i) => i == 0 && !!G.canWar(me(), c.r), do: (n, c, i) => { if (i == 0) { G.declare(n, c.r, `, to protect ${the(c.m)}`); for (const o of lesser()) bump(o, n, 5); bump(c.m, n, 30); return ''; } fail(c.m, n); return ''; } },
};
for (const id in EV) HI.EV[id] = { when: () => null, ...EV[id] };
const event = n => {
  const k = M(), soon = S().sm.mo && !S().sm.open; if (S().day - k.ev < (soon ? 45 : G.year() > 1950 ? 300 : 200) || S().q.length || G.enemies(n).some(G.isP) || G.boss(n) || G.rnd() > (soon ? .5 : .16)) return;
  const l = Object.keys(EV).filter(id => S().day - (k.seen[id] ?? -9e9) > (id == 'mvote' ? 60 : 900)).map(id => ({ id, c: EV[id].on() })).filter(x => x.c); if (!l.length) return; const e = l.find(x => x.id == 'mvote') || G.pick(l); k.ev = S().day; k.seen[e.id] = S().day; G.stop({ k: 'event', id: e.id, c: e.c }); };

// ---------- every month ----------
const cap = m => 2 + G.regs(m).length + G.indOf(m) * 1.3 + POL.size(m) * 1.5 + Math.max(0, G.year() - 1936) * .06;
const month = () => {
  const s = S(), D = M().d;
  for (const m in D) for (const n in D[m]) { // deals end when the friendship does
    if (!G.alive(m) || !G.alive(n) || G.boss(m) && G.boss(m) != n || G.atWar(m, n)) { delete D[m][n]; continue; } for (const k of str(m, n)) { const d = DEAL[k]; if (d.mo) warm(m, n, d.mo, d.cap); }
    if (feel(m, n) < -40) { delete D[m][n]; const t = `${The(m)} ended its deals with ${the(n)}.`; G.news(t, n == me() ? 'bad' : '', [n, m]); continue; }
    if (has(m, n, 'b') || has(m, n, 'p')) for (const e of G.enemies(n)) if (G.isP(e) && !G.atWar(m, e) && G.regs(m).some(id => G.ground(s.r[id].st[n]) && G.adj(id).some(a => s.r[a].c == e)) && G.addWar(m, e)) { const t = `${The(m)} is drawn into the war, because ${the(n)} fights from its soil.`; G.news(t, 'war', [n, m]); G.story(t); } }
  for (const m of list()) if (!G.regs(m).length) { for (const r of MAP.R) if (s.r[r.id].o == m) G.give(r.id, s.r[r.id].c); G.kill(m); } // nothing left to rule
  for (const m of list()) { const war = !G.atPeace(m), r = N(m); r.pr = (r.pr || 0) + (.06 + G.indOf(m) * .05) * (war ? 1.6 : 1); if (r.pr >= 1) { r.pr = 0; let t = 0; for (const id of G.regs(m)) t += G.ground(s.r[id].st[m]); if (t < cap(m) * (war ? 1.25 : 1)) { const id = G.regs(m).sort((a, b) => G.ground(s.r[a].st[m]) - G.ground(s.r[b].st[m]) + (s.r[b].ind - s.r[a].ind))[0]; if (!s.bat[id]) G.st(id, m)[POL.size(m) > 1 && G.rnd() < .22 ? 2 : 0]++; } } }
  // other powers make deals too
  for (const n of G.powers()) { if (n == me() || G.boss(n) || G.rnd() > .2) continue; const need = G.oil(n).r < 1, aim = new Set(N(n).aims.filter(a => !a.off).map(a => a.x)), l = lesser().filter(m => !aim.has(m) && !G.atWar(m, n) && feel(m, n) > -20); if (!l.length) continue;
    const m = l.map(m => ({ m, v: loy(m, n) * .5 + (G.reach(n, m) ? 25 : 0) + POL.aff(POL.gov(m), POL.gov(n)) + (need && oilOf(m) ? 30 : 0) + G.rnd() * 50 })).sort((a, b) => b.v - a.v)[0].m, h = N(n).inf > 30;
    for (const k of ['o', 'p', 'b', 'g', 't']) { if (why(m, n, k) || k == 'o' && !need || k == 'b' && G.rnd() > .2 || k == 'g' && (!threat(m) || guards(m).length || G.rnd() > POWERS[n].honour * .35) || k != 'g' && !h) continue; sign(m, n, k); break; } }
  if (s.sm.mo && !s.sm.open) for (const n of G.powers()) { if (n == me() || N(n).inf < 25 || G.boss(n)) continue; const q = s.sm.mo.slice().sort((a, b) => Math.abs(SM.lean(n, b)) - Math.abs(SM.lean(n, a)))[0], d = Math.sign(SM.lean(n, q)); if (Math.abs(SM.lean(n, q)) < 30) continue; for (let i = 0; i < 3; i++) { const m = G.pick(lesser()); if (m && mlean(m, q) * d < 15 && mlean(m, q) * d > -45) lobby(n, m, q, d); } }
  event(me()); };
G.mn = { fill, list, lesser, DEAL, str, has, loy, feel, why, sign, drop, arms, oilOf, tradeOf, inc, oil, vw, mlean, mvote, lobby, LOB, attacked, fail, guards, threat, covets, month, warm };
if (G.S) fill(G.S);
}
