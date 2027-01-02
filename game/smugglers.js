// Smugglers: bans and high taxes feed a black market. Hunt it, ignore it or quietly use it.
/* Load after econ.js and market.js. Saved in S.smg: b {country: size as a share of GDP}, p {country: 'hunt' | 'ignore' | 'use'}. Old saves get it by themselves, it has its own dice. */
'use strict';
globalThis.SMUGGLE = { // all the numbers to tune
  base: .01, tax: [-.01, -.005, 0, .03, .07], police: [.035, .015, 0, -.006, -.01], ban: 1.1, out: .9, sanction: .05, top: .18, // what feeds it: taxes, a small police budget, your own bans, the bans of others
  hunt: .3, use: 1.35, speed: .07,       // how large it gets when you hunt or use it; how fast it changes
  leak: .8, crime: 45, ease: .14, easeUse: .22, // tax lost for each share of GDP; stability lost; how much of the economy it saves from the bans
  raid: .0035, cut: .09, talk: .02 };   // yearly cost of the hunt; what you earn from using it; chance each month that it comes out
G.smg = (() => { if (!G.ec) return undefined;
const { N, clamp, sum, isP, alive, powers, the, The } = G, S = () => G.S, me = () => S().me, C = G.ec, K = SMUGGLE, POL = G.pol;
const X = () => { const s = S(); if (!s.smg) { s.smg = { b: {}, p: {}, m: s.day, sd: ((s.seed0 || s.seed || 7) ^ 5150) | 0 }; for (const n of powers()) s.smg.b[n] = goal(n) * .5; } return s.smg; };
const rnd = () => { const x = X(); let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const on = () => S() && S().smg, pol = n => on() && S().smg.p[n] || (n == me() ? 'ignore' : POL.gov(n) == 'dem' ? 'hunt' : 'ignore');
// What feeds it. [share of GDP, why]
const bans = n => { const no = (S().mk || {}).no || {}; let a = 0, b = 0; for (const x in no) if (alive(x)) for (const y of no[x]) if (x == n && alive(y)) a += C.weight(y, n); else if (y == n) b += C.weight(x, n); return [a, b]; };
const feed = n => { const k = C.K(n), [a, b] = bans(n); return [[K.base, 'Some smuggling is always there'], [K.tax[k.t], k.t > 2 ? 'High taxes' : 'Low taxes'], [K.police[k.b.pol], k.b.pol < 2 ? 'Too few police' : 'Many police'], [Math.min(.09, a * K.ban), 'Your own trade bans'], [Math.min(.08, b * K.out), 'Countries that refuse to trade with you'], [G.sm.rule('sanction', n) ? K.sanction : 0, 'Sanctions of the world']].filter(x => Math.abs(x[0]) > .0005); };
const raw = n => clamp(sum(feed(n).map(x => x[0])), .002, K.top), goal = n => raw(n) * ({ hunt: K.hunt, use: K.use, ignore: 1 }[pol(n)]), size = n => on() ? S().smg.b[n] || 0 : 0;
const taxed = n => C.gdp(n) / 12 * C.rate() * ECON.tax[C.K(n).t];
const cash = (n, p = pol(n)) => { const b = size(n), M = C.gdp(n) / 12; return !on() ? 0 : -b * K.leak * taxed(n) - (p == 'hunt' ? M * K.raid : 0) + (p == 'use' ? b * K.cut * M * C.rate() / .25 : 0); }, calm = (n, p = pol(n)) => -Math.min(9, size(n) * K.crime) - (p == 'hunt' && raw(n) > .06 ? 1.5 : 0), eco = (n, p = pol(n)) => { const [a, b] = bans(n); return Math.min(a + b + (G.sm.rule('sanction', n) ? .03 : 0), size(n) * (p == 'use' ? K.easeUse : K.ease)) * 1; };
const set = (n, p) => { X().p[n] = p; C.touch(); };
const month = () => { const x = X(), d = S().day, m = me(); if (x.m == d) return; x.m = d; for (const n of powers()) { const was = x.b[n] || 0, now = x.b[n] = Math.round((was + (goal(n) - was) * K.speed) * 1e5) / 1e5; if (n == m) { if (was < .06 && now >= .06) G.news('Smugglers run a black market in your cities. It costs you taxes and order.', 'bad', [m]); else if (was >= .04 && now < .04) G.news('The black market in your country has shrunk.', 'good', [m]); }
    if (pol(n) == 'use' && now > .01 && rnd() < K.talk) { x.out = x.out || {}; x.out[n] = d; N(n).sta = clamp(N(n).sta - (POL.gov(n) == 'dem' ? 7 : 4), 0, 100); const l = powers().filter(o => o != n && !G.allied(o, n)); for (const o of l) G.addOp(o, n, -4); const t = `It comes out that the government of ${the(n)} earns money with smugglers.`; if (n == m) { G.news('It comes out that your government earns money with smugglers. Other countries are angry, and so are your people.', 'bad', [m]); G.story(t); } else if (G.op(m, n) < 0) G.news(t, '', [n]); }
    if (n != m && rnd() < .03) { const g = POL.gov(n), p = g == 'dem' || N(n).sta < 35 ? 'hunt' : feed(n).some(f => /refuse|Sanctions/.test(f[1])) && raw(n) > .05 ? 'use' : raw(n) > .05 ? 'hunt' : 'ignore'; if (p != pol(n)) x.p[n] = p; } } C.touch(); };
const mo0 = G.mn.month; G.mn.month = () => { mo0(); if (!S().over) month(); };
(G.purses ||= []).push({ t: 'Smugglers', m: cash, calm, eco, why: 'Smugglers' });
(G.advice ||= []).push(['smugglers', n => on() && size(n) > .055 && pol(n) == 'ignore' ? [{ k: 'do', w: 37, t: 'Smugglers take a large share', d: `They move ${Math.round(size(n) * 100)}% of your economy past the tax office. Hunt them, or take what feeds them away: ${feed(n).sort((a, b) => b[0] - a[0])[0][1].toLowerCase()}.`, a: 'econ', b: 'Economy' }] : []]);
return { X, pol, set, feed, raw, goal, size, cash, calm, eco, month };
})();
