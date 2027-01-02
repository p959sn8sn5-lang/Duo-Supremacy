// Governments, parties, stability, laws, influence abroad, and what happens to beaten nations.
'use strict';
/* Every nation has one of these. cost: units and factories. pop: starting support for each government is in SUPPORT below. */
globalThis.GOVS = {
  dem: { name: 'Democracy', adj: 'democratic', color: '#4f86c6', title: 'Prime Minister', plus: '20% more influence and 5% more industry.', minus: 'Starting a war costs 15 stability. No total draft in peace, no censorship.', infl: 1.2, prod: 1.05 },
  com: { name: 'Communist state', adj: 'communist', color: '#b5404a', title: 'Chairman', plus: 'Factories cost 20% less and 15% more recruits.', minus: 'Other governments distrust it. No free press.', fac: .8, mp: 1.15 },
  fas: { name: 'Fascist state', adj: 'fascist', color: '#8b6239', title: 'Leader', plus: 'Army units and planes cost 8% less.', minus: 'Its attacks raise tension by a quarter more, and stability falls 2 a month in any long war. No free press.', unit: .92, tens: 1.25 },
  aut: { name: 'Authoritarian state', adj: 'authoritarian', color: '#8f935a', title: 'General', plus: 'Foreign politics spread half as fast here.', minus: '10% less influence.', infl: .9, wall: .5 },
  mon: { name: 'Monarchy', adj: 'monarchist', color: '#8d6bb3', title: 'Regent', plus: '8 more stability.', minus: '5% less industry.', prod: .95, sta: 8 },
};
globalThis.GOV36 = { USA: 'dem', GER: 'fas', JAP: 'aut', SOV: 'com', ITA: 'fas', GBR: 'dem', FRA: 'dem', POL: 'aut', CHN: 'aut', ETH: 'mon', AUT: 'aut', CZE: 'dem', HUN: 'aut', ROU: 'mon', YUG: 'mon', BUL: 'mon', GRE: 'mon', ALB: 'mon', TUR: 'aut', SPA: 'dem', POR: 'aut', BEL: 'dem', NED: 'dem', SWI: 'dem', DEN: 'dem', NOR: 'dem', SWE: 'dem', FIN: 'dem', BAL: 'aut', IRL: 'dem', PER: 'mon', AFG: 'mon', ARA: 'mon', SIA: 'aut', MON: 'com', TIB: 'mon', MEX: 'aut', CAM: 'aut', CAR: 'aut', VEN: 'aut', PRU: 'aut', BRA: 'aut', ARG: 'aut' };
// Support in 1936 where it differs from the usual split, in the order dem, com, fas, aut, mon.
globalThis.SUPPORT = { USA: [82, 4, 4, 8, 2], GER: [14, 12, 62, 8, 4], JAP: [12, 4, 22, 50, 12], SOV: [6, 80, 2, 8, 4], ITA: [10, 12, 60, 6, 12], GBR: [74, 5, 5, 4, 12], FRA: [58, 20, 14, 5, 3], POL: [28, 8, 8, 54, 2], CHN: [14, 24, 4, 54, 4], SPA: [44, 20, 14, 16, 6], AUT: [20, 8, 28, 40, 4], CZE: [68, 12, 12, 6, 2], HUN: [14, 8, 24, 46, 8], ROU: [20, 6, 24, 10, 40], GRE: [30, 10, 6, 18, 36] };
globalThis.LAWS = {
  draft: { name: 'Army', opts: [['Volunteers', '30% fewer recruits, 5 more stability'], ['Draft', 'Normal'], ['Total draft', '70% more recruits, 7% less industry, 10 less stability']] },
  eco: { name: 'Economy', opts: [['Civilian', 'Factories cost 20% less, units 10% more, 5 more stability'], ['Mixed', 'Normal'], ['War economy', 'Units cost 12% less, factories 25% more, 8 less stability']] },
  press: { name: 'Press', opts: [['Free', '15% more influence, but foreign politics spread 30% faster here'], ['Guided', 'Normal'], ['Censored', 'Foreign politics spread half as fast, 15% less influence, 5 more stability']] },
};
{
const S = () => G.S, N = G.N, GK = Object.keys(GOVS), clamp = G.clamp, { the, The, nm } = G;
const origin = id => S().r[id].og || G.RM[id].o;                                  // who held it in 1936
const gov = n => N(n) && N(n).gov, GV = n => GOVS[gov(n)] || GOVS.aut;
const leader = n => G.ru.full(n);
// Saves from before this system get it filled in.
const fill = s => {
  for (const n in s.n) { const k = s.n[n]; if (k.gov) continue; k.gov = GOV36[n] || 'aut'; const p = SUPPORT[n] || GK.map(g => g == k.gov ? 66 : g == 'mon' || g == 'fas' ? 6 : 11); const t = G.sum(p); k.sup = {}; GK.forEach((g, i) => k.sup[g] = p[i] / t * 100); k.sta = n == 'FRA' ? 48 : n == 'CHN' || n == 'SPA' ? 42 : 62; if (POWERS[n]) { k.law = { draft: n == 'USA' || n == 'GBR' ? 0 : 1, eco: 1, press: k.gov == 'dem' ? 0 : k.gov == 'com' || k.gov == 'fas' ? 2 : 1 }; k.cred = 0; } }
  return s; };
// How well two governments get on.
const aff = (a, b) => a == b ? 10 : [a, b].includes('com') ? [a, b].includes('fas') ? -14 : -8 : [a, b].includes('fas') ? [a, b].includes('dem') ? -10 : 0 : 0;
const staMul = n => { const s = N(n).sta; return s < 20 ? .7 : s < 35 ? .85 : s > 75 ? 1.05 : 1; };
const law = (n, k) => N(n).law ? N(n).law[k] : 1;
const prod = n => (GV(n).prod || 1) * staMul(n) * (law(n, 'draft') == 2 ? .93 : 1) * G.hi.mul(n, 'prod');
const infl = n => (GV(n).infl || 1) * [1.15, 1, .85][law(n, 'press')] * (N(n).sta < 35 ? .8 : 1) * G.hi.mul(n, 'infl') * (G.te ? G.te.mul(n, 'infl') : 1);
const men = n => (GV(n).mp || 1) * [.7, 1, 1.7][law(n, 'draft')];
const price = (n, i) => i < 4 ? (GV(n).unit || 1) * [1.1, 1, .88][law(n, 'eco')] * G.hi.mul(n, 'unit') : i == 4 ? (GV(n).fac || 1) * [.8, 1, 1.25][law(n, 'eco')] : 1;
const wall = n => G.hi.mul(n, 'wall') * (GV(n).wall || 1) * [1.3, 1, .5][law(n, 'press')] * (G.ec ? G.ec.wall(n) : 1);
const allowed = (n, k, v) => { const g = gov(n), w = !G.atPeace(n); if (k == 'press' && v == 2 && g == 'dem') return 'A democracy can’t censor'; if (k == 'press' && v == 0 && (g == 'com' || g == 'fas')) return 'This government allows no free press'; if (k == 'draft' && v == 2 && g == 'dem' && !w) return 'Voters accept this only in a war'; if (k == 'eco' && v == 2 && g == 'dem' && !w && S().ten < 40) return 'Needs a war or tension of 40'; return ''; };
const LAWCOST = 20, setLaw = (n, k, v) => { if (N(n).inf < LAWCOST || allowed(n, k, v)) return false; N(n).inf -= LAWCOST; N(n).law[k] = v; return true; };

const shift = (n, g, v) => { const s = N(n).sup; v = Math.min(v, 100 - s[g]); const rest = 100 - s[g]; if (rest <= 0) return; for (const k of GK) if (k != g) s[k] -= s[k] / rest * v; s[g] += v; };
// What pulls stability up or down. [value, reason]
const mood = n => { const k = N(n), a = [[50, 'Starting point']]; const add = (v, t) => { if (Math.round(v)) a.push([v, t]); };
  add((k.sup[k.gov] - 50) * .5, 'Support for the government'); add(GV(n).sta || 0, 'Crown'); add([5, 0, -10][law(n, 'draft')], 'Army law'); add([5, 0, -8][law(n, 'eco')], 'Economy law'); add([0, 0, 5][law(n, 'press')], 'Press law');
  if (!G.atPeace(n)) { const w = S().war.filter(w => w.a == n || w.b == n), d = Math.max(...w.map(w => S().day - w.d)) / 365; if (!G.pp || !G.isP(n)) add(-Math.min(18, d * (gov(n) == 'fas' ? 9 : 5)), 'Tired of war'); } if (G.pp && G.isP(n)) add(G.pp.tired(n), 'Tired of war'); if (G.isP(n)) add(-G.homeLost(n) * 60, 'Home regions lost'); if (G.boss(n)) add(-12, 'Foreign control'); if (G.tree && G.tree.calm && G.isP(n)) add(G.tree.calm(n), 'The leading faction'); if (G.dy && G.isP(n)) add(G.dy.calm(n), 'The ruler'); if (G.gl) add(G.gl.fx(n, 'calm'), 'World wonders'); for (const f of G.moods || []) for (const x of f(n)) add(...x); if (G.ec && G.isP(n)) for (const x of G.ec.calm(n)) add(...x); if (G.pp) for (const x of G.pp.mood(n)) add(...x); if (G.fa) add(G.fa.calm(n), 'Faith and culture'); return a; };
const moodSum = n => clamp(G.sum(mood(n).map(x => x[0])), 0, 100);

const setGov = (n, g, how = '') => {
  const k = N(n), old = k.gov; if (old == g || !GOVS[g]) return; k.gov = g; if (k.sup[g] < 56) shift(n, g, 56 - k.sup[g]);
  if (G.isP(n)) {
    for (const o of G.powers()) if (o != n) { const d = (aff(g, gov(o)) - aff(old, gov(o))) * 1.6; k.base[o] = (k.base[o] || 0) + d; N(o).base[n] = (N(o).base[n] || 0) + d; G.addOp(n, o, d); G.addOp(o, n, d); }
    for (const l in LAWS) if (allowed(n, l, k.law[l])) k.law[l] = 1;
    if (g == 'dem') k.aims.forEach(a => a.off = true); // a new democracy drops the old war plans
    else if (old == 'dem') { const seen = new Set(); for (const c of CLAIMS[n] || []) { const o = S().r[c].o; if (o != n && !seen.has(o) && G.alive(o) && seen.size < 2) { seen.add(o); k.aims.push({ x: o, y: G.year() + 1 + G.rnd() * 1.5, w: .4, how: 'war', off: false }); } } }
  }
  G.ru.change(n, how.includes('on orders') || how.includes('set up by') ? 'foreign' : how.includes('election') ? 'vote' : 'revolt', { quiet: 1, g: old });
  const t = `${The(n)} became a ${GOVS[g].name.toLowerCase().replace('authoritarian state', 'n authoritarian state')}${how}.`.replace('a n ', 'an '); G.news(t, n == S().me ? '' : 'leak', [n]); G.story(t);
  if (n != S().me && G.isP(n) && !G.boss(n)) G.stop({ k: 'news', title: `New government in ${the(n)}`, text: `${t} ${leader(n)} takes power.`, who: [n], ru: 1 });
};
// Spread your own politics in another country.
const spreadCost = o => (G.isP(o) ? 15 : 10) * (G.sm.rule('quiet') ? 2 : 1), size = m => G.kept ? G.keep('size', m, size0) : size0(m), size0 = m => 1 + (G.sum(G.regs(m).map(id => G.RM[id].ind)) > 1.5 ? 1 : 0) + (G.sum(G.regs(m).map(id => G.RM[id].mp)) > 4.5 ? 1 : 0);
let nk = '', nc = {}; const near = (n, o) => { const k = S().seed0 + '|' + S().me + Math.floor(S().day / 30); if (k != nk) nk = k, nc = {}; return nc[n + o] ??= G.reach(n, o); };
const spreadGain = (n, o) => G.hi.mul(n, 'spread') * (G.isP(o) ? 5 : 13) * wall(o) * (near(n, o) ? 1 : .55) * (N(o).sta < 35 ? 1.4 : N(o).sta > 70 ? .75 : 1);
const spread = (n, o) => {
  if (N(n).inf < spreadCost(o) || !G.alive(o) || G.atWar(n, o)) return null; N(n).inf -= spreadCost(o); const same = gov(o) == gov(n), v = spreadGain(n, o); shift(o, gov(n), v);
  if (same) { N(o).sta = clamp(N(o).sta + 4, 0, 100); G.addOp(o, n, 6); } else { N(o).sta = clamp(N(o).sta - 3, 0, 100); G.addOp(o, n, -7); }
  if (!G.isP(o)) { N(o).loy[n] = Math.min(95, (N(o).loy[n] || 0) + 5); if (!same && N(o).sup[gov(n)] > 50) { setGov(o, gov(n), `, backed by ${the(n)}`); N(o).loy[n] = Math.min(95, N(o).loy[n] + 25); G.tension(1.5, 'A government was backed from outside'); } }
  return v; };
const rally = n => { if (N(n).inf < 12) return false; N(n).inf -= 12; shift(n, gov(n), 5); N(n).sta = clamp(N(n).sta + 5, 0, 100); return true; };
const reform = (n, g) => { if (N(n).inf < 40 || N(n).sup[g] < 30 || g == gov(n) || G.boss(n)) return false; N(n).inf -= 40; setGov(n, g, ' by reform'); N(n).sta = clamp(N(n).sta - 18, 5, 100); return true; };

// Which great power a small country leans to, and everyone's political points.
const leans = m => { if (G.boss(m)) return G.boss(m); const l = N(m).loy; let b = null, v = 0; for (const x in l) if (l[x] >= 20 && l[x] > v && G.isP(x) && G.alive(x)) v = l[x], b = x; return b; };
const points = n => { const a = [['Stability at home', N(n).sta / 10], ['Great power allies', G.allies(n).filter(x => G.isP(x) && G.boss(x) != n).length * 3]]; let f = 0, v = 0; for (const m in S().n) { if (m == n || !G.alive(m)) continue; if (G.boss(m) == n) v += G.isP(m) ? 5 : size(m) * 2; else if (!G.isP(m) && leans(m) == n) f += size(m) * (gov(m) == gov(n) ? 2 : 1); } a.push(['Small countries on your side', f], ['Vassals', v], ['Summit votes', S().sm.p[n] || 0], ['Leading the council', S().sm.chair == n ? 5 : 0], ['Kept and broken promises', N(n).cred || 0]); return a; };
const total = n => G.kept ? G.keep('total', n, total0) : total0(n), total0 = n => Math.max(0, G.sum(points(n).map(x => x[1])));

// ---------- unrest and what to do with land you took ----------
const isForeign = (id, n) => origin(id) != n;
const eff = (id, n) => { const R = S().r[id]; return R.ind * G.bl.plant(id) * (R.o == n ? 1 : .5) * (R.un ? 1 - R.un / 160 : 1); };
const calm = (id, g) => { const R = S().r[id]; R.un = origin(id) == R.c ? 0 : g ? 60 : 45; };
const raze = (id, n) => { const R = S().r[id], got = Math.max(0, R.ind * .8); R.ind = Math.round(R.ind * 2) / 10; R.raz = S().day + 1; delete R.b; R.un = Math.max(R.un || 0, 85); N(n).pr[4] += 0; N(n).loot = (N(n).loot || 0) + got * 6; return got; };
const outrage = (n, v) => { for (const p of G.powers()) if (p != n) { G.addOp(p, n, -v); N(p).base[n] = (N(p).base[n] || 0) - v * .4; } N(n).sta = clamp(N(n).sta - (gov(n) == 'dem' ? 15 : 6), 0, 100); };
const lands = n => { const K = G.kept; if (!K) return MAP.R.map(r => r.id).filter(id => origin(id) == n); const t = K.lands ||= MAP.R.reduce((o, r) => ((o[origin(r.id)] ||= []).push(r.id), o), {}); return t[n] ? t[n].slice() : []; };
// Bring a fallen country back on land that `by` holds.
const revive = (n, by, how) => {
  const k = N(n), ids = lands(n).filter(id => S().r[id].c == by); if (!ids.length || G.alive(n)) return false; k.alive = 1; k.pup = how == 'vassal' ? by : null; k.sta = 50; if (!G.isP(n)) k.loy = how == 'rebel' ? {} : { [by]: 70 };
  if (G.isP(n)) { k.pr = [0, 0, 0, 0, 0, 0]; k.mp = 60; k.w = [3, 1, 1, 1, 3, 0]; k.aims.forEach(a => a.off = true); k.op[by] = 20; k.base[by] = 20; k.tr[by] = 55; }
  for (const id of ids) { const R = S().r[id]; R.un = 0; G.give(id, n); } if (G.isP(n)) k.mus = G.bestMuster(n); const c = G.isP(n) ? k.mus : ids.sort((a, b) => S().r[b].ind - S().r[a].ind)[0]; G.st(c, n)[0] += how == 'rebel' ? 2 : 1;
  if (how == 'vassal') for (const e of G.enemies(by)) G.addWar(n, e); G.tidy(); return true; };
// The choice after a victory: annex, vassal, free (new government) or raze.
const fate = (n, by, how) => {
  G.hi.mark(by, 'won', n); const s = S(), held = () => MAP.R.map(r => r.id).filter(id => s.r[id].o == n); let t = '';
  if (how == 'vassal' || how == 'free') {
    if (!G.isP(n)) { for (const id of held()) if (G.access(by, s.r[id].c)) { s.r[id].c = n; G.st(id, n); } for (const e of G.enemies(n)) G.peace(n, e, 'none'); if (G.regs(n).length) { const c = G.regs(n).sort((a, b) => s.r[b].ind - s.r[a].ind)[0]; G.st(c, n)[0] += 1; } N(n).loy = { [by]: 80 }; N(n).pup = how == 'vassal' ? by : null; if (how == 'vassal') for (const e of G.enemies(by)) G.addWar(n, e); G.tidy(); }
    else { G.settle(n, by, 'puppet'); if (how == 'free') N(n).pup = null; }
    if (how == 'free') { setGov(n, gov(by), `, set up by ${the(by)}`); N(n).sta = 45; if (G.isP(n)) { N(n).aims.forEach(a => a.off = true); G.addOp(n, by, 90); G.addTr(n, by, 30); N(n).base[by] = 45; G.sign({ a: n, b: by, sec: false, cl: [{ k: 'ally', from: n, to: by }] }); } t = `${The(by)} gave ${the(n)} a new ${GV(by).adj} government and set it free.`; }
    else t = `${The(n)} is now a vassal of ${the(by)}.`;
  } else {
    const ids = held(); if (G.isP(n)) G.settle(n, by, 'annex'); else { for (const id of ids) { s.r[id].o = s.r[id].c; } G.kill(n); G.tidy(); }
    for (const id of ids) if (s.r[id].c == by) calm(id, 1); G.tension(3, 'A beaten country was divided');
    if (how == 'raze') { let g = 0; for (const id of ids) if (s.r[id].c == by && origin(id) == n) g += raze(id, by); G.tension(10, 'A country was stripped bare'); outrage(by, 22); t = `${The(by)} stripped ${the(n)} of its industry and left it in ruins.`; } else t = `${The(by)} annexed ${the(n)}.`;
  }
  G.news(t, 'war', [n, by]); G.story(t); for (const id of G.regs(by)) G.dueLand(id);
};
const aiFate = (n, by) => { const g = gov(by), r = G.rnd(), claim = (CLAIMS[by] || []).some(id => S().r[id].o == n); return claim ? 'annex' : g == 'dem' ? r < .6 ? 'free' : r < .85 ? 'vassal' : 'annex' : g == 'com' ? r < .45 ? 'annex' : r < .8 ? 'vassal' : 'free' : r < .6 ? 'annex' : r < .93 ? 'vassal' : 'raze'; };
const release = (n, by, how) => { const ok = revive(n, by, how); if (ok) { if (how == 'free') setGov(n, gov(by), `, set up by ${the(by)}`); const t = `${The(by)} restored ${the(n)} as ${how == 'vassal' ? 'its vassal' : 'a free country'}.`; G.news(t, 'good', [n, by]); G.story(t); if (how == 'free' && by == S().me) G.tension(-4, 'A country was set free'); } return ok; };
const absorb = (n, by) => { if (G.boss(n) != by || N(by).inf < 40) return false; N(by).inf -= 40; const ids = G.regs(n); for (const id of ids) { const u = S().r[id].st[n]; G.give(id, by); if (u) u.forEach((x, i) => G.st(id, by)[i] += x); delete S().r[id].st[n]; calm(id); } for (const r of MAP.R) if (S().r[r.id].o == n) S().r[r.id].o = S().r[r.id].c; G.kill(n); G.tidy(); G.tension(4, 'A vassal was swallowed'); const t = `${The(by)} annexed its vassal ${nm(n)}.`; G.news(t, 'war', [n, by]); G.story(t); return true; };
const impose = (n, by) => { if (G.boss(n) != by || gov(n) == gov(by) || N(by).inf < 30) return false; N(by).inf -= 30; setGov(n, gov(by), `, on orders from ${the(by)}`); N(n).sta = clamp(N(n).sta - 10, 5, 100); return true; };
const letGo = (n, by) => { if (G.boss(n) != by) return false; N(n).pup = null; if (G.isP(n)) { G.addOp(n, by, 60); G.addTr(n, by, 25); N(n).base[by] = 35; } else N(n).loy[by] = 80; for (const e of G.enemies(n)) if (G.atWar(by, e)) G.peace(n, e, 'none'); G.tidy(); const t = `${The(by)} gave ${the(n)} its independence.`; G.news(t, 'good', [n, by]); G.story(t); return true; };

// ---------- every month ----------
const month = () => {
  const s = S(), me = s.me, all = Object.keys(s.n).filter(G.alive);
  for (const n of all) {
    const k = N(n), m = moodSum(n); k.sta = clamp(k.sta + clamp(m - k.sta, -2.2, 1.6), 0, 100); if (k.sta > 55) shift(n, k.gov, .25); else if (k.sta < 35) { const o = GK.filter(g => g != k.gov).sort((a, b) => k.sup[b] - k.sup[a])[0]; shift(n, o, .9); }
    if (k.loot && G.isP(n)) { const g = Math.min(k.loot, 12); k.loot -= g; const w = k.w, t = G.sum(w) || 1; for (let i = 0; i < 6; i++) k.pr[i] += g * w[i] / t; }
  }
  // stable great powers slowly pull their neighbours towards their own politics
  for (const p of G.powers()) if (N(p).sta > 50) for (const m of all) if (m != p && !G.atWar(p, m) && near(p, m)) shift(m, gov(p), (G.isP(m) ? .03 : .05) * wall(m));
  for (const n of all) {
    if (!G.alive(n)) continue; const k = N(n), g = GK.filter(g => g != k.gov).sort((a, b) => k.sup[b] - k.sup[a])[0], v = k.sup[g], lead = v - k.sup[k.gov]; if (G.boss(n) && k.gov == gov(G.boss(n))) continue; if (s.day < (k.cr || 0)) continue;
    if ((lead > (G.isP(n) ? 0 : 8) && G.rnd() < (G.isP(n) ? .25 : .12)) || (k.sta < 28 && v > 24 && G.rnd() < (G.isP(n) ? .12 : .03))) {
      if (n == me) { k.cr = s.day + 800; if (!(G.cw && G.cw.mine(g))) G.stop({ k: 'crisis', g }); }
      else if (k.gov == 'dem' && lead > 0 && k.sta > 35) setGov(n, g, ' after an election'); else if (G.cw && G.cw.turn(n, g)) ; else { setGov(n, g, ' after a revolution'); k.sta = 42; for (const r of MAP.R) { const u = s.r[r.id].st[n]; if (u) u[0] = Math.ceil(u[0] * .8); } }
      if (n != me) k.cr = s.day + (G.isP(n) ? 700 : 1200);
    }
  }
  // unrest in annexed land
  for (const r of MAP.R) { const R = s.r[r.id]; if (!R.un) continue; const n = R.c, u = R.st[n], guard = G.ground(u); R.un = Math.max(0, R.un - (guard > 1 ? 1.8 : .7) * (GOV36[origin(r.id)] == gov(n) ? 1.5 : 1)); if (origin(r.id) == n && !R.col) R.un = 0; if (!R.un) delete R.col;
    if (R.un > 45 && !s.bat[r.id] && G.rnd() < .05 && !(G.mpo && G.mpo.hold(r.id))) { if (guard) { if (u[0] > 1) { u[0]--; if (n == me) G.news(`An uprising in ${r.name} cost you an infantry unit.`, 'bad', [n]); } } else if (G.hi.rebel(r.id, n)) ; else if (G.regs(n).length > 1) { const o = origin(r.id); if (!G.alive(o) && !G.isP(o)) { const only = lands(o).filter(id => s.r[id].c == n && id != r.id); revive(o, n, 'rebel'); const t = `${r.name} rose up and threw out ${the(n)}. ${The(o)} is free again.`; G.news(t, n == me ? 'bad' : '', [n, o]); G.story(t); if (n == me) G.stop({ k: 'news', title: `You lost ${r.name}`, text: t + ' You had no ground troops there to keep order.', who: [n] }); } } } }
  for (const n of G.powers()) if (n != me) think(n);
};
const think = n => {
  const k = N(n), w = G.enemies(n).some(G.isP), want = { draft: w ? 2 : n == 'USA' || n == 'GBR' ? S().ten > 35 ? 1 : 0 : 1, eco: w ? 2 : k.sta < 45 ? 0 : 1, press: gov(n) == 'dem' ? 0 : k.sta < 50 || gov(n) != 'aut' ? 2 : 1 };
  if (k.sta < 30) { want.draft = 1; } for (const l in want) if (k.law[l] != want[l] && k.inf > LAWCOST + 5 && !allowed(n, l, want[l]) && G.rnd() < .3) { setLaw(n, l, want[l]); break; }
  if (k.sta < 42 && k.inf > 20 && G.rnd() < .5) rally(n); if (G.boss(n)) return;
  if (k.inf > 32 && G.rnd() < .25) { const ms = Object.keys(S().n).filter(m => !G.isP(m) && G.alive(m) && !G.boss(m) && !G.atWar(n, m) && near(n, m) && (gov(m) != gov(n) || N(m).sup[gov(n)] < 60)); if (ms.length) spread(n, G.pick(ms)); else if (G.rnd() < .3) { const ps = G.powers().filter(o => o != n && gov(o) != gov(n) && near(n, o) && !G.atWar(n, o)); if (ps.length) spread(n, G.pick(ps)); } }
};
G.pol = { revive, GK, gov, GV, leader, fill, aff, prod, infl, men, price, allowed, LAWCOST, setLaw, mood, setGov, spreadCost, spreadGain, spread, rally, reform, leans, points, total, size, eff, raze, outrage, fate, aiFate, release, absorb, impose, letGo, month, origin, lands, near, shift, calm };
if (G.S) fill(G.S);
}
