// Interest and prices, the credit rating, and corruption. One small layer on top of econ.js.
/* Load after finance.js (or growth.js), before book.js. Everything is in S.mb, old saves get it by themselves, it has its own dice. Every great power follows the same rules. Nothing here ever stops the clock.
   n: for each power r interest step 0 to 4 (2 is normal), rd day of the last change, c corruption 0 to 100, o 1: investigators at work, g grade 0 (A) to 4 (E), up last move of the grade, vis day until which a visit counts,
   cd day of the last clean-up, hit {who: day until which it hurts}.   au: 1 the minister sets the interest for the player.   y: day of the next judging */
'use strict';
globalThis.BANK = { // all the numbers to tune. Lists with five numbers: one for each step of the slider
  rate: { grow: [.03, .015, 0, -.015, -.03], debt: [-.015, -.008, 0, .01, .022], up: [.42, .2, 0, 0, 0], down: [0, 0, 0, .03, .065], boom: .3, war: .12, wait: 180 }, // growth, interest on debt, prices added each month (they fade 4.5% a month by themselves), share of the rise taken away each month
  grade: { from: [72, 55, 38, 16, -999], limit: [1.15, 1, .9, .75, .55], cost: [.75, 1, 1.25, 1.6, 2.1], base: 60, visit: 8, price: 10 }, // points needed, how much can be borrowed, what it costs, influence for a visit
  dirt: { norm: 28, gov: { dem: 23, mon: 29, com: 33, aut: 35, fas: 34 }, old: 3, poor: [.35, 22, -4, 8], pol: [14, 6, 0, -5, -9], war: 6, office: 12, pull: .03, steal: .15, fight: .001, learn: .002, eco: .0004, // what it drifts to (poor: from which share of the richest country, points for it, least, most), how fast, and for each point above normal: share of spending in percent, fighting, research, growth
    officeCost: .025, officeSta: 2, clean: 10, gap: 540, cheer: 2, year: 365, hurt: { army: .06, state: .06, money: .012 }, inf: 12, mood: 14 } }; // investigators: share of normal spending and stability. A clean-up: points, days between two, stability, how long it hurts, how much
G.mb = (() => { if (!G.ec) return undefined;
const { N, clamp, sum, isP, alive, powers, boss, atPeace, enemies, The } = G, S = () => G.S, me = () => S().me, C = G.ec, F = BANK, R = F.rate, Q = F.grade, D = F.dirt, r2 = v => Math.round(v * 100) / 100, big = n => enemies(n).some(e => isP(e) || e == 'XEN');
const X = () => { const s = S(); return s.mb ||= { m: s.day, n: {}, au: 1, y: s.day + 365, sd: ((s.seed0 || s.seed || 7) ^ 55511) | 0 }; }, on = n => S() && S().mb && isP(n) && S().mb.n[n];
const P = n => { const x = X(); let k = x.n[n]; if (!k) { k = x.n[n] = { r: 2, rd: -9e9, c: 25, o: 0, g: 1, up: 0, vis: 0, cd: -9e9, hit: {} }; k.c = r2(goal(n)); k.g = gradeOf(score(n)); } return k; };
const rnd = () => { const x = X(); let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sta = (n, v) => { N(n).sta = clamp(N(n).sta + v, 5, 100); }, inf = (n, v) => { N(n).inf = clamp((N(n).inf || 0) + v, 0, 150); };

// ---------- interest ---------- who shares money follows the one who founded it
const old = () => G.cy() < 1800, head = n => { const u = G.wb && G.wb.unionOf && S().wb ? G.wb.unionOf(n) : null; return u && u.h != n && isP(u.h) && alive(u.h) ? u.h : n; }, rate = n => on(head(n)) ? S().mb.n[head(n)].r : 2;
const NAMES = () => old() ? ['Mostly copper', 'Less silver', 'As usual', 'More silver', 'Pure silver'] : ['Very low', 'Low', 'Normal', 'High', 'Very high'];
const whyRate = n => head(n) != n ? `${The(head(n))} decides for everyone who shares the money` : '', setRate = (n, i) => { if (whyRate(n)) return false; const k = P(n); i = clamp(Math.round(i), 0, 4); if (i == k.r) return false; k.r = i; k.rd = S().day; C.touch(); return true; };
// How far prices move in a month, and where they end up if nothing changes.
const push = (n, i = rate(n)) => R.up[i] + Math.max(0, C.X().cy - .3) * R.boom + (big(n) ? R.war : 0), rest = (n, i = rate(n)) => push(n, i) / (.045 + R.down[i]), prices = n => C.K(n).p;
const wish = n => { const p = prices(n), q = C.debt(n) / (C.credit(n) || 1), w = C.X().cy; return p > 22 ? 4 : p > 10 ? 3 : p > 5 && P(n).r > 2 ? 3 : p < 5 && (w < -.4 || q > .65) ? 1 : 2; };
const bank = n => { const k = P(n), v = wish(n); if (v != k.r && head(n) == n && S().day - k.rd >= R.wait) setRate(n, k.r + Math.sign(v - k.r)); };

// ---------- the grade ---------- lenders look once a year and move it one step at most
const reasons = n => { const k = C.K(n), x = S().mb.n[n], c = x ? x.c : D.norm, y = C.gdp(n), g = C.grew(n), a = [[12 - 55 * clamp(C.debt(n) / C.credit1(n), 0, 1.4), C.debt(n) > .01 ? 'Your debt' : 'No debt'], [clamp((N(n).sta - 55) * .3, -12, 12), 'Calm at home'], [clamp(C.budget(n).net * 12 / y * 300, -7, 6), 'The yearly books'], [g == null ? 0 : clamp(g * 150, -8, 6), 'Growth'], [big(n) ? -6 : 0, 'A great war'], [-Math.min(15, k.p * .5), 'Rising prices'], [-clamp((c - D.norm) * .25, -5, 12), 'Corruption'], [k.bad > S().day ? -35 : 0, 'Debts you never paid'], [x && x.vis > S().day ? Q.visit : 0, 'Your visit to the lenders']]; return a.filter(q => Math.abs(q[0]) >= .5); };
const score = n => Q.base + sum(reasons(n).map(q => q[0])), gradeOf = v => Q.from.findIndex(q => v >= q), grade = n => isP(n) && alive(n) && n != 'XEN' ? P(n).g : 1, letter = i => 'ABCDE'[i], WORD = ['Excellent', 'Good', 'Fair', 'Weak', 'Very poor'];
const limit = n => on(n) && !(C.K(n).bad > S().day) ? Q.limit[S().mb.n[n].g] : 1, cost = (n, v) => on(n) ? Math.max(.002, v * Q.cost[S().mb.n[n].g] + R.debt[rate(n)]) : v;
const move = (n, g) => { const k = P(n), was = k.g; if (g == was) return; k.g = g; k.up = g < was ? 1 : -1; C.touch(); if (n == me()) G.news(`Lenders now give you ${g == 0 || g == 4 ? 'an' : 'a'} ${letter(g)}. ${g < was ? 'Borrowing gets cheaper.' : 'Borrowing gets dearer.'}`, g < was ? 'good' : 'bad', [n]); };
const judge = () => { for (const n of powers()) { const k = P(n), g = gradeOf(score(n)); move(n, k.g + Math.sign(g - k.g)); } };
const whyVisit = n => P(n).vis > S().day ? 'You have seen them already' : N(n).inf < Q.price ? `Needs ${Q.price} influence` : '', visit = n => { if (whyVisit(n)) return false; inf(n, -Q.price); P(n).vis = X().y + 1; return true; };

// ---------- corruption ----------
let top = { d: -1 }; const wealth = n => { if (top.d != S().day || top.s != S()) top = { d: S().day, s: S(), v: Math.max(...powers().map(C.head)) || 1 }; return clamp((D.poor[0] - C.head(n) / top.v) * D.poor[1], D.poor[2], D.poor[3]); };
const causes = n => { const v = G.pol.gov(n), x = S().mb && S().mb.n[n]; return [[D.gov[v] ?? 28, 'How you are governed'], [old() ? D.old : 0, 'Nobody writes things down'], [wealth(n), wealth(n) > 0 ? 'Officials earn too little' : 'Officials earn well'], [D.pol[C.step(n, 'pol')], C.name('pol')], [clamp((55 - N(n).sta) * .25, -8, 8), N(n).sta < 55 ? 'Unrest' : 'Calm at home'], [big(n) ? D.war : 0, 'War, and nobody counts'], [x && x.o ? -D.office : 0, 'Investigators']].filter(q => Math.abs(q[0]) >= .5); };
const goal = n => clamp(sum(causes(n).map(q => q[0])), 3, 90), dirt = n => isP(n) && alive(n) && n != 'XEN' ? P(n).c : D.norm, over = n => (on(n) ? S().mb.n[n].c : D.norm) - D.norm, stolen = n => dirt(n) * D.steal / 100, hurt = (n, k) => on(n) && S().mb.n[n].hit[k] > S().day ? D.hurt[k] : 0;
const WHO = () => ({ army: { t: 'The generals', d: 'Boots that were paid for three times.' }, state: { t: old() ? 'The scribes' : 'The officials', d: 'Stamps that cost extra.' }, money: { t: old() ? 'The merchants' : 'The tycoons', d: 'Bridges that exist only on paper.' } });
const word = v => v < 12 ? 'Very clean' : v < 25 ? 'Clean' : v < 40 ? 'Some' : v < 60 ? 'A lot' : 'Everywhere';
const whyClean = n => S().day - P(n).cd < D.gap ? `Again from ${G.dateText(P(n).cd + D.gap)}` : boss(n) ? 'You answer to another power' : P(n).c < 6 ? 'There is hardly anything to find' : '';
const clean = (n, k) => { if (whyClean(n) || !D.hurt[k]) return false; const x = P(n); x.cd = S().day; x.c = r2(Math.max(2, x.c - D.clean)); x.hit[k] = S().day + D.year; sta(n, D.cheer); if (k == 'state') inf(n, -D.inf); if (G.fc) { G.fc.move(n, k, -D.mood); G.fc.touch(); } C.touch(); return true; };
const office = (n, v) => { P(n).o = v ? 1 : 0; C.touch(); }, spend = n => C.gdp(n) / 12 * C.rate();

// ---------- every month ----------
const month = () => { const x = X(), d = S().day; if (x.m == d) return; x.m = d; for (const n in x.n) if (!alive(n)) delete x.n[n];
  for (const n of powers()) { const k = P(n), e = C.K(n), i = rate(n); e.p = clamp(r2(e.p * (1 - R.down[i]) + push(n, i)), 0, 90); k.c = r2(k.c + (goal(n) - k.c) * D.pull); if (e.bad > d && k.g < 4 && e.bad != k.bd) { k.bd = e.bad; move(n, 4); }
    if (n != me() || x.au) bank(n); if (n == me() || boss(n)) continue; const q = C.debt(n) / (C.credit(n) || 1);
    if (!k.o && k.c > 38 && N(n).sta > 50 && q < .6) office(n, 1); else if (k.o && (k.c < 20 || N(n).sta < 38)) office(n, 0); if (k.c > 42 && atPeace(n) && N(n).sta > 40 && !whyClean(n) && rnd() < .03) clean(n, ['army', 'state', 'money'][Math.floor(rnd() * 3)]); }
  if (d >= x.y) { x.y = d + 365; judge(); } C.touch(); };

// ---------- joining the other rules ----------
const mo0 = G.mn.month; G.mn.month = () => { mo0(); if (!S().over) month(); };
const lab0 = G.bl.lab; G.bl.lab = n => lab0(n) * (on(n) ? clamp(1 - over(n) * D.learn, .8, 1.1) : 1);
const fight = n => on(n) ? 1 - over(n) * D.fight - hurt(n, 'army') : 1; if (G.gl) { const m0 = G.gl.mul; G.gl.mul = (n, i, role, id) => m0(n, i, role, id) * fight(n); }
const lost = n => on(n) ? -over(n) * D.steal / 100 * spend(n) : 0;
(G.purses ||= []).push({ t: 'Stolen money', m: n => Math.min(0, lost(n)), why: 'More vanishes than in a normal country. Fight corruption to get it back.' }, { t: 'Honest officials', m: n => Math.max(0, lost(n)), why: 'Less is stolen than in a normal country.' }, { t: 'Investigators', m: n => on(n) && S().mb.n[n].o ? -D.officeCost * spend(n) : 0, calm: n => on(n) && S().mb.n[n].o ? -D.officeSta : 0, why: 'Investigators' }, { t: 'Officials on trial', m: n => -hurt(n, 'state') * spend(n), why: 'Taxes come in late while officials stand in court.' },
  { t: 'Interest', eco: n => on(head(n)) ? R.grow[rate(n)] : 0, why: 'Interest' }, { t: 'Corruption', eco: n => on(n) ? -over(n) * D.eco : 0, why: 'Corruption' }, { t: 'Tycoons on trial', eco: n => -hurt(n, 'money'), why: 'Businesspeople on trial' });
(G.advice ||= []).push(['bank', n => { if (!on(n)) return []; const o = [], k = P(n), a = 'econ', b = 'Economy', p = prices(n); if (!X().au && p > 8 && k.r < 2) o.push({ k: 'bad', w: 46, t: 'Cheap money drives prices up', d: `They rise ${Math.round(p)}% a year. Raise the interest to calm them.`, a, b }); if (k.c > 45) o.push({ k: 'bad', w: 43, t: 'A lot of your money is stolen', d: `About ${Math.round(stolen(n) * 100)} of every 100 you spend. Send investigators, or put somebody on trial.`, a, b }); if (k.g > 2) o.push({ k: 'bad', w: 42, t: `Lenders give you ${k.g == 4 ? 'an' : 'a'} ${letter(k.g)}`, d: `You pay ${Math.round((Q.cost[k.g] - 1) * 100)}% more interest and can borrow less. Less debt and a calm country help most.`, a, b }); return o; }]);
return { X, P, K: F, rate, head, NAMES, whyRate, setRate, push, rest, wish, reasons, score, gradeOf, grade, letter, WORD, limit, cost, whyVisit, visit, causes, goal, dirt, stolen, hurt, WHO, word, whyClean, clean, office, spend, fight, lost, judge, month, big };
})();
