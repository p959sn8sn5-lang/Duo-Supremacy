// Money: what every country earns in a year (GDP), taxes, the state's budget, treasury and debt, and money spent abroad.
// Industry still pays for troops, ships and buildings. Money is a second layer: it decides how well the country grows, learns, fights and keeps calm.
/* Load after faith.js, glory.js, market.js and old.js, before book.js. Everything is in S.ec, old saves get it by themselves, it has its own dice.
   Money is counted in units: a year's GDP of a modern country is about twelve times its monthly industry, so one unit is worth about one industry.
   `money` turns units into dollars (silver before 1800) for the screen. Below zero the treasury is debt: nobody has both.
   With everything at the middle step nothing changes for the other rules, and a finance minister runs it until the player moves a slider. */
'use strict';
globalThis.ECON = { // all the numbers to tune. Lists with five numbers: one for each step of a slider
  year: [-336, 1450, 1800, 1936, 1950, 2000, 2040],
  unit: [.05, .09, .5, 4, 3.8, 3.3, 3.5],                // billion dollars for one unit
  poor: [800, 850, 1000, 620, 650, 900, 1500],         // dollars a year a person makes without any industry
  rate: [.08, .08, .11, .2, .26, .33, .36],            // share of GDP a state collects at normal taxes
  credit: [.5, .5, .9, 1.5, 1.5, 1.6, 1.6],            // debt, in years of GDP, at which nobody lends any more
  share: { mil: .26, edu: .15, hea: .17, wel: .3, pol: .12 }, // normal budget
  tax: [.6, .8, 1, 1.2, 1.4], cost: [.4, .7, 1, 1.35, 1.8], extra: 1.05, // extra: a normal year leaves a little over
  taxCalm: [6, 3, 0, -5, -11], taxGrow: [.03, .016, 0, -.022, -.05],
  fight: [-.1, -.04, 0, .02, .04], arms: [0, 0, 0, .05, .13], armsPrice: 1.35, // more industry for the army, and what it costs
  learn: [-.22, -.1, 0, .09, .16], eduGrow: [-.05, -.02, 0, .018, .032],
  men: [-.2, -.08, 0, .07, .13], heaGrow: [-.03, -.012, 0, .01, .018],
  calm: [-9, -4, 0, 4, 7], catch: [.9, .96, 1, 1.02, 1.03], wall: [1.35, 1.15, 1, .88, .78], polGrow: [-.02, -.008, 0, .005, .008],
  war: .5, smallWar: .2, rest: 24,                      // money for one unit of army upkeep in a war, and months the economy needs to follow
  lend: [.01, .06],                                    // yearly interest without debt, and what is added up to the limit
  back: .06, loan: .05, loanMo: 60, stake: .08, stakes: 3, lands: 5, bar: 365, // yearly return, interest on loans between states, their months, one investment (share of its GDP), most of them in one country, in how many countries, days between gifts
  ask: 1400, gap: 1100, booty: .15,
  debts: { 1936: { GBR: .9, FRA: .8, USA: .4, GER: .4, JAP: .55, ITA: .8, POL: .25, CHN: .35 }, 1950: { USA: .75, GBR: 1.1, FRA: .4, ITA: .3, JAP: .15, GER: .1, POL: .2, CHN: .2, SOV: .2 }, 2000: { USA: .55, JAP: 1.05, ITA: 1, GBR: .4, GER: .58, FRA: .58, CHN: .23, SOV: .55, IND: .7, BRA: .65, POL: .36 }, 2040: { USA: 1.1, JAP: 1.3, ITA: 1.1, GBR: .9, FRA: 1, GER: .5, CHN: .7, IND: .7, BRA: .8, SOV: .2, POL: .5 } },
  // people in 1936, in millions. A region not listed has 9 for each point of recruits
  people: { BER: 17, HAM: 11, RHI: 17, BAV: 12, SIL: 8, EPR: 2.5, POZ: 6, WAR: 9, KRA: 7, LWO: 7, WIL: 5, PAR: 15, LOR: 8, BRE: 9, LYO: 10, COR: .3, ALG: 10, MOR: 7, SYR: 3.5, WAF: 15, EQA: 5, MAD: 4, IDC: 23, LON: 19, SCO: 6.5, MID: 22, GIB: .02, MLT: .25, CYP: .4, EGY: 16, SUD: 6, PAL: 5, KEN: 17, NIG: 25, RSA: 10, DEL: 180, BOM: 110, BUR: 65, MAL: 5, AUS: 6.8, NZL: 1.6, QUE: 8, VAN: 3, NYC: 36, CHI: 36, TEX: 40, CAL: 15, ALA: .07, HAW: .4, PHI: 15, TOK: 33, OSA: 37, KOR: 22, MAN: 35, TAI: 5, PAC: .1, PEK: 110, NAN: 110, WUH: 85, CAN: 60, CHU: 80, XIA: 25, SIN: 4, INM: 5, MOW: 43, LEN: 12, ARK: 2, MIN: 9, KIE: 24, DON: 9, CAU: 15, VOL: 17, URA: 12, KAZ: 15, NOV: 8, IRK: 3, YAK: .4, VLA: 2, MIL: 19, ROM: 16, SIC: 6, SAR: 1, LBY: .9, SOM: 2, ETH: 16, AUT: 6.7, CZE: 11, SVK: 3.5, HUN: 9, ROU: 19, YUG: 15, BUL: 6, GRE: 7, ALB: 1, TUR: 16, SPA: 25, POR: 7, AGO: 3.5, MOZ: 4.5, BEL: 8.3, CGO: 11, NED: 8.5, INW: 60, INE: 8, SWI: 4.2, DEN: 3.7, ICE: .12, GRL: .02, NOR: 2.9, SWE: 6.3, FIN: 3.6, BAL: 5.5, IRL: 3, PER: 15, AFG: 7, ARA: 7, SIA: 14, MON: .8, TIB: 1.2, MEX: 18, CEN: 8, CUB: 12, VEN: 12, AND: 13, BRA: 39, ARG: 18 },
  // how many times as many live there in 2000 and in 2040, by part of the world
  grow: { far: [2.6, 2.6, 'PEK NAN WUH CAN CHU XIA INM TIB MON KOR MAN TAI'], asia: [3.5, 4.8, 'DEL BOM BUR IDC MAL PHI INW INE SIA SIN AFG PER'], east: [4.6, 7.5, 'EGY PAL SYR ARA ALG MOR LBY TUR'], afr: [5, 11, 'WAF EQA MAD SUD KEN NIG RSA SOM ETH AGO MOZ CGO'], lat: [4.3, 5.3, 'MEX CEN CUB VEN AND BRA ARG'], new: [2.3, 3, 'AUS NZL QUE VAN NYC CHI TEX CAL ALA HAW'], jap: [1.8, 1.55, 'TOK OSA'], eur: [1.3, 1.25, ''] } };
G.ec = (() => {
const { N, RM, clamp, sum, isP, alive, powers, boss, atWar, enemies, the, The, regs } = G, S = () => G.S, me = () => G.S.me, E = ECON, KEYS = ['mil', 'edu', 'hea', 'wel', 'pol'], POL = G.pol, r2 = v => Math.round(v * 100) / 100;
const cy = () => G.cy(), line = (l, y = cy()) => { const Y = E.year; if (y <= Y[0]) return l[0]; for (let i = 1; i < Y.length; i++) if (y < Y[i]) { const q = (y - Y[i - 1]) / (Y[i] - Y[i - 1]); return l[i - 1] * Math.pow(l[i] / l[i - 1], q); } return l[l.length - 1]; };
const unit = () => line(E.unit), rate = () => line(E.rate);

// ---------- money on the screen ----------
const num = v => v >= 99.5 ? Math.round(v).toLocaleString('en-US') : v >= 9.95 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
const coin = bn => { const a = Math.abs(bn), t = a >= .9995e3 ? num(a / 1e3) + ' trillion' : a >= .9995 ? num(a) + ' billion' : a >= .9995e-3 ? num(a * 1e3) + ' million' : a > 0 ? Math.round(a * 1e6) + ' thousand' : '0'; return cy() < 1800 ? t + ' silver' : '$' + t; };
const money = v => (v < 0 ? '−' : '') + coin(v * unit()), per = v => (cy() < 1800 ? '' : '$') + (Math.round(v / (v > 2000 ? 100 : 10)) * (v > 2000 ? 100 : 10)).toLocaleString('en-US') + (cy() < 1800 ? ' silver' : '');

// ---------- people and what they make ----------
const KIND = {}; for (const k in E.grow) for (const id of E.grow[k][2].split(' ')) if (id) KIND[id] = k;
const folk = id => { const y = cy(), old = RM[id].mp * .55, a = E.people[id] ?? RM[id].mp * 9; if (y < 1936) { const q = clamp((y + 336) / 2272, 0, 1); return old * Math.pow(Math.max(a, .01) / Math.max(old, .01), Math.pow(q, 2.2)); } const g = E.grow[KIND[id] || 'eur'], f = y < 2000 ? Math.pow(g[0], (y - 1936) / 64) : y < 2040 ? g[0] * Math.pow(g[1] / g[0], (y - 2000) / 40) : g[1] * (1 + .15 * clamp((y - 2040) / 60, 0, 1)); return a * f; };
const people = n => sum(regs(n).map(id => folk(id) * (1 + (S().pp && S().pp.w[id] || 0)))); // millions
let mid = { k: '' }; const state = () => S().seed0 + '|' + S().day + me(), lesser = () => { const k = state(); if (mid.k != k) { const l = powers().map(n => G.te.mul(n, 'prod')); mid = { k, v: 1 + (sum(l) / (l.length || 1) - 1) * .6 }; } return mid.v; };
const skill = n => POL.prod(n) * G.sm.prod(n) * G.te.mul(n, 'prod'); // laws and inventions. The economy feels a change over about three years (k.e), the factories at once
const made = n => isP(n) ? G.indOf(n) * .3 * (S().ec && S().ec.n[n] && S().ec.n[n].e || skill(n)) * 12 : G.indOf(n) * .3 * lesser() * 12;
let memo = { k: '' }; const gdp = n => { const k = state() + (S().ec ? S().ec.v || 0 : 0); if (memo.k != k) memo = { k }; return memo[n] ??= Math.max(.5, made(n) + people(n) * line(E.poor) / 1000 / unit()); };
const head = n => { const p = people(n); return p > .001 ? gdp(n) * unit() * 1000 / p : 0; }; // dollars for each person

// ---------- what is saved ----------
/* n: for each power t tax step, b budget steps, m treasury (below zero: debt), g how well the economy runs (1 is normal), p rising prices in percent, bad nobody lends until this day,
   h GDP of the last 13 months. inv: investments {country: {power: [paid, how often]}}. ln: loans between states. cy: good and bad times in the world. */
const X = () => { const s = S(); if (!s.ec) { s.ec = { auto: 1, n: {}, inv: {}, ln: [], w: [], cy: 0, gift: {}, ask: s.day, hit: -9e9, sd: ((s.seed0 || s.seed || 7) ^ 90817) | 0 }; const d = E.debts[s.cast && s.cast.w || 1936] || {}; if (s.day - (G.t0 || 0) < 45) for (const n in d) if (s.n[n] && isP(n)) K(n).m = -d[n] * gdp(n); } return s.ec; };
const K = n => { const s = S().ec || X(); return s.n[n] ||= { t: 2, b: { mil: 2, edu: 2, hea: 2, wel: 2, pol: 2 }, m: .03 * gdp(n), g: 1, p: 0, bad: 0, h: [] }; };
const rnd = () => { const x = X(); let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const has = n => S() && S().ec && isP(n) && S().ec.n[n];

// ---------- the budget ----------
const debt = n => Math.max(0, -K(n).m) / gdp(n), credit1 = () => line(E.credit), credit = n => line(E.credit) * (G.mb ? G.mb.limit(n) : 1) * (K(n).bad > S().day ? .35 : 1) * (N(n).sta < 30 ? .85 : 1) * (G.fm ? 1 + G.fm.fx(n, 'lend') * .4 : 1), broke = n => has(n) && debt(n) >= credit(n) - 1e-9;
// What a country can still pay at once: what it has, and what bankers would lend it.
const purse = n => Math.max(0, K(n).m + credit(n) * .9 * gdp(n)), interest = n => G.mb ? G.mb.cost(n, interest0(n)) : interest0(n), interest0 = n => (G.fm ? 1 - G.fm.fx(n, 'lend') : 1) * E.lend[0] + (G.fm ? 1 - G.fm.fx(n, 'lend') : 1) * E.lend[1] * clamp(debt(n) / line(E.credit), 0, 1.5) + (K(n).bad > S().day ? .05 : 0);
const step = (n, k) => { const k0 = K(n).b[k]; return broke(n) ? Math.min(1, k0) : k0; }; // nobody lends: everything is cut
const big = n => enemies(n).some(e => isP(e) || e == 'XEN' || G.cw && G.cw.foe(n, e)), armsOf = n => E.arms[step(n, 'mil')] * G.output(n);
// Other files can bring money in or cost it, move the economy or the mood: { t, m: n => money a month, eco: n => growth, calm: n => stability, why }.
const purses = G.purses ||= [], added = (n, k) => purses.filter(p => p[k]).map(p => [p[k](n), p.why || p.t]), extras = (n, o) => { o.more = has(n) ? purses.filter(p => p.m).map(p => [p.t, p.m(n)]).filter(x => x[1]) : []; for (const [, v] of o.more) if (v > 0) o.in += v; else o.out -= v; };
const budget = n => { const k = K(n), M = gdp(n) / 12, R = rate() * M, o = { tax: R * E.tax[k.t] * E.extra * E.catch[step(n, 'pol')] * (N(n).sta < 35 ? .85 : 1) * (G.fm ? 1 - G.fm.leak(n) : 1), firms: G.fm ? G.fm.cash(n) : 0, trib: 0, back: 0, war: 0, loans: 0 };
  for (const v in S().n) { const b = S().n[v].pup; if (!b || !alive(v)) continue; if (b == n) o.trib += gdp(v) / 12 * rate() * .15; if (v == n) o.trib -= M * rate() * .15; }
  for (const c in X().inv) { const q = X().inv[c][n]; if (q) o.back += q[0] * E.back / 12; } for (const l of X().ln) { if (l.a == n) o.loans += l.x * (1 + E.loan * E.loanMo / 24) / E.loanMo; if (l.b == n) o.loans -= l.x * (1 + E.loan * E.loanMo / 24) / E.loanMo; }
  for (const c of KEYS) o[c] = R * E.share[c] * E.cost[step(n, c)]; o.arms = armsOf(n) * E.armsPrice; if (!G.atPeace(n)) o.war = G.upkeep(n) * (big(n) ? E.war : E.smallWar); o.int = k.m < 0 ? -k.m * interest(n) / 12 : 0; o.rob = G.pr ? G.pr.robbed(n) : 0;
  o.in = o.tax + Math.max(0, o.trib) + o.back + Math.max(0, o.firms) + Math.max(0, o.loans); o.out = sum(KEYS.map(c => o[c])) + o.rob + o.arms + o.war + o.int + Math.max(0, -o.trib) + Math.max(0, -o.firms) + Math.max(0, -o.loans); o.cli = G.cl ? G.cl.bill(n, M) : 0; o.out += o.cli; extras(n, o); o.net = o.in - o.out; return o; };
// A promise about one line of the budget: the minister keeps the job and leaves that line alone for a while.
const grant = (n, k, i) => { const a = X().auto; set(n, k, i); if (a && n == me()) { X().auto = a; (K(n).ho ||= {})[k] = S().day + 730; } };
// Trade a country loses because others refuse to trade with it, as a share of its GDP.
const weight = (a, b) => { let all = 0; for (const n in S().n) if (n != b && alive(n)) all += gdp(n); return Math.min(.06, .22 * gdp(a) / (all || 1)); };
const shut = n => { const mk = S().mk; let v = 0; if (mk) for (const a in mk.no) if (alive(a)) for (const b of mk.no[a]) { if (b == n) v += weight(a, n); else if (a == n && alive(b)) v += weight(b, n) * .6; } return Math.min(.1, v) + (G.sm.rule('sanction', n) ? .03 : 0); };
// Where the economy is heading, with reasons. [change, why]
const causes = n => { const k = K(n), b = budget(n), M = gdp(n) / 12, a = [[E.taxGrow[k.t], 'Taxes'], [E.eduGrow[step(n, 'edu')], name('edu')], [E.heaGrow[step(n, 'hea')], name('hea')], [E.polGrow[step(n, 'pol')], 'Corruption and crime'], [-Math.min(.07, Math.max(0, b.int / M - .03)), 'Interest on the debt'], [-Math.min(.07, k.p * .0022), 'Rising prices'], [-shut(n), 'Closed markets'], [X().cy * .035, X().cy > 0 ? 'Good times in the world' : 'Hard times in the world'], ...added(n, 'eco')]; const inv = sum(Object.values(X().inv).map(q => q[n] ? q[n][1] : 0)); a.push([Math.min(.02, inv * .0015), 'Investments abroad']); if (G.fm) a.push([G.fm.eco(n), 'Large companies']); return a.filter(x => Math.abs(x[0]) >= .0005); };
const goal = n => clamp(1 + sum(causes(n).map(x => x[0])), .75, 1.15);
const calm = n => has(n) ? [...added(n, 'calm'), [E.taxCalm[K(n).t], 'Taxes'], [E.calm[step(n, 'wel')], name('wel')], [-Math.min(12, K(n).p * .3), 'Rising prices'], ...(G.fm ? G.fm.calm(n) : [])].filter(x => x[0]) : [];
const grew = n => { const h = K(n).h; return h.length > 12 ? gdp(n) / h[h.length - 13] - 1 : null; };

// ---------- words ----------
const OLDN = { mil: 'Army pay', edu: 'Schools and scholars', hea: 'Water and healers', wel: 'Bread for the poor', pol: 'City watch' }, NEWN_ = { mil: 'Military', edu: 'Education', hea: 'Health', wel: 'Welfare', pol: 'Police' }, name = k => k == 'tax' ? 'Taxes' : (cy() < 1800 ? OLDN : NEWN_)[k], LEVEL = ['Very low', 'Low', 'Normal', 'High', 'Very high'];
const pc = v => Math.round(Math.abs(v) * 100) + '%', more = (v, a, b) => v ? (v > 0 ? a : b) : '';
// What a step of a slider does, in one line.
const does = (k, i) => i == 2 ? { tax: 'Higher taxes cost stability and growth.', mil: 'More makes troops fight better and buys extra arms.', edu: 'More speeds up research and growth.', hea: 'More brings more recruits.', wel: 'More keeps people calm.', pol: 'More means less theft, unrest and foreign meddling.' }[k] : {
  tax: () => `${Math.abs(E.taxCalm[i])} ${E.taxCalm[i] > 0 ? 'more' : 'less'} stability, and the economy grows ${i < 2 ? 'faster' : 'slower'}.`,
  mil: () => E.arms[i] ? `Troops fight ${pc(E.fight[i])} better, and money buys ${pc(E.arms[i])} more industry.` : `Troops fight ${pc(E.fight[i])} worse.`,
  edu: () => `Research runs ${pc(E.learn[i])} ${i > 2 ? 'faster' : 'slower'}, and so does the economy, a little.`, hea: () => `${pc(E.men[i])} ${i > 2 ? 'more' : 'fewer'} recruits.`, wel: () => `${Math.abs(E.calm[i])} ${i > 2 ? 'more' : 'less'} stability.`,
  pol: () => i > 2 ? 'Less is stolen, unrest fades sooner, and foreign politics spread slower.' : 'More is stolen, and foreign politics spread faster.' }[k]();
const times = () => { const v = X().cy; return v > .55 ? 'Boom' : v < -.55 ? 'Slump' : 'Steady'; };

// ---------- what a government can do ----------
const touch = () => { const x = X(); x.v = (x.v || 0) + 1; }, pay = (n, v) => { K(n).m -= v; };
const set = (n, k, i) => { i = clamp(Math.round(i), 0, 4); if (k == 'tax') K(n).t = i; else if (KEYS.includes(k)) K(n).b[k] = i; if (n == me()) X().auto = 0; };
// New factories, paid with money: a few at a time, ready in half a year.
const works = n => { const k = Math.max(1, Math.round(G.indOf(n) / 70)); return { k, cost: k * G.cost(n, 4) * 1.3 * Math.pow(G.gw ? G.gw.mul(n) : 1, -.6) }; }, sites = n => regs(n).filter(id => { const R = S().r[id]; return R.o == n && !S().bat[id] && (G.isCore(id, n) || RM[id].ind >= 1) && R.ind < (RM[id].ind * 2.2 + 1.5) * Math.max(1, 1 + (G.year() - 1945) / 45); });
const whyWorks = n => X().w.filter(w => w.n == n).length > 1 ? 'Two projects are running already' : !sites(n).length ? 'There is no room for more factories' : purse(n) < works(n).cost ? 'Nobody lends you that much' : '';
const build = n => { if (whyWorks(n)) return false; const w = works(n); pay(n, w.cost); X().w.push({ n, k: w.k, d: S().day + 180 }); return w; };
const mint = n => { const v = gdp(n) * .05; K(n).m += v; K(n).p = Math.min(90, K(n).p + 12); return v; }, whyMint = n => K(n).p > 60 ? 'Nobody trusts your money as it is' : '';
// Abroad.
const stakeOf = (n, c) => ((X().inv[c] || {})[n] || [0, 0]), owned = n => Object.values(X().inv).filter(q => q[n]).length, gifts = n => Object.keys(X().gift).filter(k => k.startsWith(n) && k.length == n.length + 3 && !isP(k.slice(n.length)) && S().day - X().gift[k] < 365).length, price = (n, c) => gdp(c) * E.stake, gold = (n, c) => isP(c) ? Math.min(gdp(n) * .01, gdp(c) * .04) : Math.max(gdp(c) * .03, Math.min(gdp(n) * .0015, gdp(c) * .1)) * (1 + .6 * gifts(n));
const wait = (n, c) => (X().gift[n + c] || -9e9) + E.bar - S().day, open = (n, c) => !alive(c) || n == c ? 'This country is gone' : atWar(n, c) ? 'You are at war' : '';
const whyStake = (n, c) => open(n, c) || (isP(c) || boss(c) && boss(c) != n ? `${The(boss(c) || c)} doesn’t let you` : stakeOf(n, c)[1] >= E.stakes ? 'You own as much there as they allow' : !stakeOf(n, c)[1] && owned(n) >= E.lands ? `You can look after ${E.lands} countries at once` : G.mk && G.mk.refuses(n, c) ? 'You refuse to trade with them' : G.mn.feel(c, n) < -25 ? 'They don’t trust you' : purse(n) < price(n, c) ? 'Nobody lends you that much' : '');
const stake = (n, c) => { if (whyStake(n, c)) return 0; const v = price(n, c), q = (X().inv[c] ||= {})[n] ||= [0, 0]; pay(n, v); q[0] += v; q[1]++; G.mn.warm(c, n, 6, 45); return v; };
const whyGive = (n, c) => open(n, c) || (wait(n, c) > 0 ? 'They had your help not long ago' : purse(n) < gold(n, c) ? 'Nobody lends you that much' : '');
const give = (n, c) => { if (whyGive(n, c)) return 0; const v = gold(n, c); pay(n, v); X().gift[n + c] = S().day; if (isP(c)) { K(c).m += v; const q = clamp(v / (gdp(c) * .02), .25, 1); G.addOp(c, n, 12 * q); G.addTr(c, n, 4 * q); } else { G.mn.warm(c, n, 8, 45); N(c).sta = clamp((N(c).sta ?? 60) + 5, 0, 100); } return v; };
const lent = (n, c) => X().ln.find(l => l.a == n && l.b == c), sumOf = (n, c) => Math.min(gdp(n) * .05, gdp(c) * .1);
const whyLend = (n, c) => open(n, c) || (lent(n, c) ? 'They still owe you' : G.op(c, n) < -25 ? 'They want nothing from you' : K(c).bad > S().day ? 'They just stopped paying their debts' : purse(n) < sumOf(n, c) ? 'Nobody lends you that much' : '');
const lend = (n, c) => { if (whyLend(n, c)) return 0; const v = sumOf(n, c); pay(n, v); K(c).m += v; X().ln.push({ a: n, b: c, x: v, mo: E.loanMo }); G.addOp(c, n, 8); G.addTr(c, n, 3); return v; };
// Money on the deal table: up to 6% of a year's GDP in one year.
const spare = n => { const k = K(n); return Math.max(0, Math.min(gdp(n) * .06 - (k.pd > S().day - 365 ? k.ps || 0 : 0), purse(n))); };
const settle = (a, b, v) => { v = Math.min(v, spare(a)); const k = K(a); k.ps = (k.pd > S().day - 365 ? k.ps || 0 : 0) + v; k.pd = S().day; pay(a, v); K(b).m += v; return v; };
// What a payment is worth to country n in a deal: less and less the larger it is.
const worth = (v, mine) => mine ? -v * .62 * (1 + v / 60) : 62 * (1 - Math.exp(-v * .5 / 62));

// ---------- the finance minister ---------- for the computer, and for the player until they take over
const plan = n => { const k = K(n), d = debt(n), c = credit(n), q = d / c, rich = k.m / gdp(n), s = N(n).sta, w = big(n), net = budget(n).net / gdp(n) * 12, o = { tax: 2, mil: 2, edu: 2, hea: 2, wel: 2, pol: 2 };
  if (w) { o.mil = q < .5 ? 4 : q < .75 ? 3 : 2; o.tax = s > 48 ? 3 : 2; } else { o.tax = q > .3 && (net < .004 || k.t > 2) && s > 38 ? 3 : q > .55 && s > 55 ? (k.t > 3 || net < .002 ? 4 : 3) : rich > .2 ? 1 : 2; if (q > .6) o.mil = 1; }
  if (q > .7) { o.edu = o.hea = 1; if (s > 55) o.wel = 1; } else if (!w) { if (rich > .05) o.edu = 3; if (rich > .1) o.hea = 3; } if (s < 44 && q < .7) o.wel = 3; if (s < 34 && q < .5) o.wel = 4; if (s < 45 && q < .6) o.pol = 3; if (!G.min || q >= .5 || s <= 40) return o; const o2 = G.min.budget(n, { ...o }); if (w || rich > .1) return o2; const b = k.b; k.b = { ...b, ...o2 }; const left = budget(n).net / gdp(n) * 12; k.b = b; return left > -.03 || q < .35 ? o2 : o; };
const think = n => { const k = K(n), o = plan(n); for (const c in o) { const a = c == 'tax' ? k.t : k.b[c], v = a + Math.sign(o[c] - a); if (v == a || k.ho && k.ho[c] > S().day) continue; if (c == 'tax') { if (S().day - (k.td || -999) < 150) continue; k.t = v; k.td = S().day; } else k.b[c] = v; }
  const r = k.m / gdp(n); if (!big(n) && r > .02 && k.m > works(n).cost * 1.5 && !X().w.some(w => w.n == n) && rnd() < .25) build(n);
  if (n != me() && !boss(n) && r > .06 && rnd() < .08) { const l = G.mn.lesser().filter(c => G.reach(n, c) && !whyStake(n, c) && price(n, c) < k.m * .5 && !N(n).aims.some(a => !a.off && a.x == c)); if (l.length) stake(n, l[Math.floor(rnd() * l.length)]); } };

// ---------- when nobody lends any more ----------
const out = { cut: n => { const k = K(n); k.b.mil = Math.min(k.b.mil, 1); k.b.edu = k.b.hea = k.b.wel = 1; k.t = Math.max(k.t, 3); k.m *= .9; N(n).sta = clamp(N(n).sta - 5, 0, 100); }, print: n => { const k = K(n); k.m *= .6; k.p = Math.min(90, k.p + 32); },
  stop: n => { const k = K(n); k.m *= .35; k.bad = S().day + 2000; N(n).sta = clamp(N(n).sta - 12, 0, 100); for (const o of powers()) if (o != n) { G.addOp(o, n, -6); G.addTr(o, n, -10); } for (const l of X().ln.filter(l => l.b == n)) { G.addOp(l.a, n, -18); G.addTr(l.a, n, -20); if (l.a == me()) G.news(`${The(n)} will never pay back what you lent it.`, 'bad', [n]); } X().ln = X().ln.filter(l => l.b != n); const t = `${The(n)} stopped paying its debts.`; G.news(t, n == me() ? 'bad' : '', [n]); G.story(t); } };
const crisis = n => { const k = K(n); if (!broke(n) || S().day - (k.cr ?? -9e9) < E.gap || n == me() && S().q.length > 2) return; k.cr = S().day; if (n == me()) { G.stop({ k: 'event', id: 'ec_debt', c: {} }); return; } const r = rnd(); (N(n).sta > 50 && r < .4 ? out.cut : r < .7 && k.p < 30 ? out.print : out.stop)(n); };
const EV = { ec_debt: { when: () => null, who: 'me', show: () => ['Nobody lends to you any more', `Your debt is ${Math.round(debt(me()) * 100)}% of what the country makes in a year. ${cy() < 1800 ? 'The moneylenders have stopped answering your letters.' : 'The last auction of your bonds found no buyers.'} Until this is solved, all spending is cut.`, [['Save everywhere', 'Taxes go up and spending goes down. 5 less stability now, a tenth of the debt is paid at once.'], [cy() < 1800 ? 'Put less silver in the coins' : 'Print the money', 'The debt shrinks by 40%. Prices rise a lot, which costs stability and growth until it passes.'], ['Stop paying', 'Two thirds of the debt are gone. 12 less stability, every power trusts you less, and borrowing stays hard for years.']]], do: (n, c, i) => { (i == 0 ? out.cut : i == 1 ? out.print : out.stop)(n); touch(); return ['The ministers now share one car.', 'The presses run day and night.', 'The bankers leave by the back door.'][i]; } },
  ec_ask: { when: () => null, who: 'r', show: c => [`${The(c.r)} asks for a loan`, `“Wars are won with money, and ours is running out. You would have it back, with interest.”`, [['Lend it', `${money(sumOf(me(), c.r))}, paid back over five years at ${Math.round(E.loan * 100)}% interest. They like you more.`], ['Give it to them', 'The same sum, as a gift. They won’t forget it.'], ['Keep your money', 'They like you a little less.']]], off: (c, i) => i < 2 && purse(me()) < sumOf(me(), c.r), do: (n, c, i) => { if (i == 0) { lend(n, c.r); return ''; } if (i == 1) { const v = sumOf(n, c.r); pay(n, v); K(c.r).m += v; G.addOp(c.r, n, 24); G.addTr(c.r, n, 12); return ''; } G.addOp(c.r, n, -5); return ''; } } };
for (const id in EV) G.hi.EV[id] = EV[id];
const ask = () => { const n = me(), x = X(), d = S().day; if (d - x.ask < E.ask || S().q.length || boss(n) || !G.atPeace(n) && big(n) || debt(n) > .6 * credit(n)) return; const l = powers().filter(r => r != n && !boss(r) && big(r) && G.op(r, n) > 5 && debt(r) > .35 * credit(r) && !whyLend(n, r)); if (!l.length || rnd() > .15) return; x.ask = d; G.stop({ k: 'event', id: 'ec_ask', c: { r: l[Math.floor(rnd() * l.length)] } }); };

// ---------- every month ----------
const world = () => { const x = X(); if (cy() < 1800) { x.cy = 0; return; } const was = x.cy; x.cy = clamp(x.cy * .975 + (rnd() - .5) * .22, -1, 1); const say = (t, k) => { if (S().day - x.hit < 900) return; x.hit = S().day; G.news(t, k, []); G.story(t); }; if (was > -.55 && x.cy <= -.55) say('Banks close their doors, and a slump spreads around the world.', 'bad'); else if (was < .55 && x.cy >= .55) say('Business is booming all over the world.', 'good'); };
const abroad = () => { const x = X(); for (const c in x.inv) for (const n in x.inv[c]) { const own = alive(c) && alive(n); if (own && !atWar(n, c) && !(boss(c) && boss(c) != n && atWar(n, boss(c)))) { G.mn.warm(c, n, .1 * x.inv[c][n][1], 45); continue; } if (n == me()) G.news(alive(c) ? `${The(c)} took everything you owned there.` : `What you owned in ${the(c)} is lost.`, 'bad', [n]); delete x.inv[c][n]; } for (const c in x.inv) if (!Object.keys(x.inv[c]).length) delete x.inv[c];
  for (const l of x.ln) { if (!alive(l.a) || !alive(l.b) || atWar(l.a, l.b)) { l.mo = 0; if (l.a == me()) G.news(`${G.nm(l.b)} will not pay back your loan.`, 'bad', [l.b]); } else if (--l.mo <= 0 && l.a == me()) G.news(`${The(l.b)} paid back your loan.`, 'good', [l.b]); } x.ln = x.ln.filter(l => l.mo > 0);
  for (const w of x.w) if (w.d <= S().day && alive(w.n)) { const l = sites(w.n).sort((a, b) => S().r[b].ind - S().r[a].ind).slice(0, 4); if (l.length) { for (let i = 0; i < w.k; i++) S().r[l[i % l.length]].ind += 1; if (w.n == me()) G.news(`New factories opened in ${l.slice(0, Math.min(w.k, 4)).map(G.rn).join(', ')}.`, 'good', [w.n]); } } x.w = x.w.filter(w => w.d > S().day && alive(w.n)); };
const month = () => { const x = X(), d = S().day; if (x.m == d) return; x.m = d; touch(); world(); abroad(); for (const n in x.n) if (!alive(n)) delete x.n[n];
  const ey = clamp(cy() - (x.ey ?? cy()), 0, 9); x.ey = r2(cy()); for (const n of powers()) { const k = K(n), v = skill(n); k.e = Math.round((k.e ? k.e + (v - k.e) * (1 - Math.exp(-ey / 3)) : v) * 1e4) / 1e4; } touch();
  for (const n of powers()) { const k = K(n), y = gdp(n), b = budget(n); k.h.push(r2(y)); if (k.h.length > 13) k.h.shift(); k.m = r2(k.m + b.net); const lim = -credit(n) * 1.15 * y; if (k.m < lim) k.m = r2(Math.max(k.m, lim * 2) * .7 + lim * .3); // lenders write off what they will never see, for instance after half the country is lost
    k.p = Math.max(0, r2(k.p * .955 + (b.net < 0 && -b.net * 12 / y > .1 ? .25 : 0))); k.g = Math.round((k.g + (goal(n) - k.g) / E.rest) * 1e5) / 1e5; const un = step(n, 'pol'); if (un != 2) for (const id of regs(n)) { const R = S().r[id]; if (R.un) R.un = Math.max(0, R.un + (un > 2 ? -.4 * (un - 2) : .3 * (2 - un))); }
    if (n != me() || x.auto) think(n); crisis(n); }
  const q = debt(me()) / credit(me()), k = K(me()); if (q > .7 && q < 1 && !(k.say > d - 2000)) { k.say = d; G.news('Your debt is growing fast, and bankers are getting nervous. Look at the economy page.', 'bad', [me()]); }
  ask(); touch(); };

// ---------- joining the other rules ----------
const on = n => has(n) ? S().ec.n[n] : null;
const prod0 = POL.prod; POL.prod = n => { const k = on(n); return prod0(n) * (k ? k.g : 1); };
const men0 = POL.men; POL.men = n => men0(n) * (on(n) ? 1 + E.men[step(n, 'hea')] : 1);
const lab0 = G.bl.lab; G.bl.lab = n => lab0(n) * (on(n) ? 1 + E.learn[step(n, 'edu')] : 1);
const inc0 = G.mn.inc; G.mn.inc = n => inc0(n) + (on(n) && K(n).b.mil > 2 ? armsOf(n) : 0);
const fight = n => on(n) ? 1 + E.fight[step(n, 'mil')] : 1, wall = n => on(n) ? E.wall[step(n, 'pol')] : 1;
if (G.gl) { const m0 = G.gl.mul; G.gl.mul = (n, i, role, id) => m0(n, i, role, id) * fight(n); }
const mo0 = G.mn.month; G.mn.month = () => { mo0(); if (!S().over) month(); };
// The treasury of a beaten country goes to the winner.
const fate0 = POL.fate; POL.fate = (n, by, how) => { const v = isP(by) && /annex|raze/.test(how) && alive(n) ? gdp(n) * E.booty * (how == 'raze' ? 1.6 : 1) : 0; const r = fate0(n, by, how); if (v && alive(by)) { K(by).m += v; if (by == me()) G.news(`Your troops brought home ${money(v)} from the treasury of ${the(n)}.`, 'good', [by]); } return r; };

(G.advice ||= []).push(['money', n => { if (!has(n)) return; const o = [], q = debt(n) / credit(n), b = budget(n), y = gdp(n), a = 'econ', w = 'Economy', k = K(n), rich = k.m / y;
  if (q > .65) o.push({ k: 'bad', w: Math.min(82, 40 + q * 40), t: q >= 1 ? 'Nobody lends to you any more' : 'Your debt is close to the limit', d: `It is ${Math.round(debt(n) * 100)}% of GDP, and lending stops at ${Math.round(credit(n) * 100)}%. ${b.net < 0 ? 'It still grows every month.' : 'It is shrinking, slowly.'}`, a, b: w, fix: () => ({ t: b.net < 0 ? 'Spend less than you take in' : 'Keep paying down the debt', d: b.arms ? 'Extra arms are the largest cost you can cut. Move the army slider back to normal as soon as it is safe.' : 'Raise taxes one step, or cut where you can bear it.', a, b: w }) });
  else if (rich > .08) o.push({ k: 'good', w: 38, t: `${money(k.m)} lie idle in your treasury`, d: 'New factories at home, better schools, or a stake in a friendly country would all pay you back.', a, b: w });
  if (k.p > 15) o.push({ k: 'bad', w: 45, t: `Prices rise ${Math.round(k.p)}% a year`, d: 'That costs stability and growth. It fades by itself when you stop minting extra money.', a, b: w }); return o; }]);
return { grant, rate, X, K, KEYS, gdp, head, people, budget, causes, goal, calm, debt, credit, credit1, broke, purse, interest, step, grew, name, LEVEL, does, times, money, say: money, coin, per, unit, set, works, whyWorks, build, mint, whyMint, stakeOf, price, gold, whyStake, stake, whyGive, give, lent, sumOf, whyLend, lend, spare, settle, worth, plan, month, fight, wall, shut, weight, touch, out };
})();
