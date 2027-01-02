// Forests and farmland: cut the forests for quick wood and fields, or keep them and avoid floods and poor soil later.
/* Load after econ.js. Saved in S.ld: r {region: [trees, soil]} both 0 to 100, p {country: 'cut' | 'mix' | 'keep'}, pl {region: months of planting left}. Old saves get it by themselves, it has its own dice. */
'use strict';
globalThis.LAND = { // all the numbers to tune
  trees: { forest: 85, jungle: 90, hills: 55, mountain: 50, plains: 55, city: 15, desert: 0 }, // as nature left it
  past: [[-400, .95], [1, .9], [1000, .85], [1500, .75], [1850, .6], [1936, .55], [2000, .5]], soil: [[-400, 95], [1500, 85], [1936, 75], [2000, 70]], // how much is left in which year
  cut: .45, grow: .16, mid: .5,           // trees lost each month when you cut, gained when you keep; the share that is kept in between
  wear: .4, rest: .22, thin: .3,          // soil lost each month where few trees stand, and won back elsewhere; below which share of trees that starts
  fields: .027, poor: .055, wood: .007, calm: 2, tired: .05, // growth from open fields; loss from poor soil; yearly wood as a share of GDP; stability from kept forests
  flood: .006, hit: .3, now: [.4, .09], plant: [30, .035] }; // chance of a flood each month on bare land; damage; cut at once: share of the trees, and the money as a share of what the region earns in a year; planting: months, cost
G.ld = (() => { if (!G.ec) return undefined;
const { N, RM, clamp, sum, isP, alive, powers, the, The, rn, regs } = G, S = () => G.S, me = () => S().me, C = G.ec, K = LAND, POL = G.pol, r1 = v => Math.round(v * 10) / 10;
const line = (l, y) => { if (y <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (y < l[i][0]) { const a = l[i - 1], b = l[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return l[l.length - 1][1]; };
const cap = id => K.trees[RM[id].t] ?? 50, X = () => { const s = S(); if (!s.ld) { const y = G.cy(); s.ld = { r: {}, p: {}, pl: {}, m: s.day, sd: ((s.seed0 || s.seed || 7) ^ 24680) | 0 }; for (const r of MAP.R) s.ld.r[r.id] = [r1(cap(r.id) * line(K.past, y)), r1(line(K.soil, y))]; } return s.ld; };
const rnd = () => { const x = X(); let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const on = () => S() && S().ld, left = id => cap(id) ? clamp(X().r[id][0] / cap(id), 0, 1) : 0, soil = id => X().r[id][1], pol = n => on() && S().ld.p[n] || 'mix', lands = n => regs(n).filter(id => cap(id));
// Averages of a country, larger regions count more.
let memo = {}; const avg = n => { const k = S().seed0 + '|' + S().ld.m + '|' + regs(n).length + n + (X().v || 0); if (memo[n] && memo[n].k == k) return memo[n]; let w = 0, t = 0, s = 0, e = 0, f = 0; for (const id of lands(n)) { const q = S().r[id].ind + 1, a = left(id), b = soil(id) / 100; w += q; t += q * a; s += q * b; f += q * K.fields * (1 - a) * b; e -= q * K.poor * Math.max(0, .6 - b); } return memo[n] = { k, w, trees: w ? t / w : 0, soil: w ? s / w : 0, fields: w ? f / w : 0, poor: w ? e / w : 0 }; };
const eco = n => { if (!on()) return 0; const a = avg(n); return a.fields + a.poor - K.fields * (1 - line(K.past, G.cy())) * line(K.soil, G.cy()) / 100; }, // the last part: what is normal in that year
  cash = n => { if (!on()) return 0; const a = avg(n); return C.gdp(n) / 12 * K.wood * ({ cut: Math.min(1, a.trees * 2.5), mix: a.trees * .5, keep: 0 }[pol(n)]); }, calm = n => !on() ? 0 : pol(n) == 'keep' && avg(n).trees > .4 ? K.calm : 0;
const set = (n, p) => { X().p[n] = p; C.touch(); };
// ---------- one region ----------
const worth = id => C.gdp(S().r[id].c) * (S().r[id].ind + 1) / (G.output(S().r[id].c) + regs(S().r[id].c).length), whyCut = id => !cap(id) ? 'Nothing grows here' : left(id) < .3 ? 'Too few trees are left' : S().bat[id] ? 'There is fighting here' : '', gain = id => worth(id) * K.now[1] * Math.min(1, left(id) * 1.4), price = id => worth(id) * K.plant[1], whyPlant = id => !cap(id) ? 'Nothing grows here' : X().pl[id] ? 'They are planting already' : left(id) > .9 ? 'The forest is as large as it can be' : C.purse(S().r[id].c) < price(id) ? 'You can’t pay for it' : '';
const bump = () => { X().v = ((X().v || 0) + 1) % 1e6; C.touch(); }, cut = id => { if (whyCut(id)) return 0; const v = gain(id), q = X().r[id]; C.K(S().r[id].c).m += v; q[0] = r1(Math.max(0, q[0] - cap(id) * K.now[0])); delete X().pl[id]; bump(); return v; }, plant = id => { if (whyPlant(id)) return false; C.K(S().r[id].c).m -= price(id); X().pl[id] = K.plant[0]; bump(); return true; };
// ---------- every month ----------
const month = () => { const x = X(), m = me(); if (x.m == S().day) return; x.m = S().day;
  for (const r of MAP.R) { const id = r.id, c = S().r[id].c, k = cap(id), q = x.r[id]; if (!k) continue; const p = isP(c) ? pol(c) : 'mix', a = q[0] / k; if (x.pl[id]) { q[0] += k * .018; if (--x.pl[id] <= 0) { delete x.pl[id]; if (c == m) G.news(`Young trees stand all over ${rn(id)}.`, 'good', [m]); } } else q[0] += p == 'cut' ? -K.cut * k / 60 : p == 'keep' ? K.grow * k / 60 : a > K.mid ? -.05 : .04; q[0] = Math.round(clamp(q[0], 0, k) * 100) / 100;
    q[1] = Math.round(clamp(q[1] + (q[0] / k < K.thin ? -K.wear : q[0] / k > .6 ? K.rest : q[1] > 50 ? -K.tired : 0), 5, 100) * 100) / 100;
    if (q[0] / k < .25 && c != 'XEN' && rnd() < K.flood * (r.t == 'plains' || r.t == 'hills' || r.t == 'mountain' || r.t == 'jungle' ? 1 : .4)) { q[1] = Math.max(5, q[1] - 6); const t = G.od && G.od.hit ? G.od.hit(id, K.hit) : ''; if (c == m) { G.news(`No forest holds the rain in ${rn(id)} any more. Mud and water come down the slopes. ${t}`, 'bad', [m]); if (!x.fl || S().day - x.fl > 3000) { x.fl = S().day; G.story(`The bare hills of ${rn(id)} came down with the rain.`); } } } }
  for (const n of powers()) if (n != m && rnd() < .02) { const a = avg(n), p = a.soil < .45 || G.cy() > 1970 && POL.gov(n) == 'dem' ? 'keep' : a.trees > .45 && (C.debt(n) > .3 || !G.atPeace(n) || rnd() < .4) ? 'cut' : 'mix'; if (p != pol(n)) x.p[n] = p; }
  if (!x.told && avg(m).soil < .5) { x.told = 1; G.news('Your soil is getting poor. Fields need trees around them, or they blow and wash away.', 'bad', [m]); } C.touch(); };
const mo0 = G.mn.month; G.mn.month = () => { mo0(); if (!S().over) month(); };
(G.purses ||= []).push({ t: 'Wood', m: cash, calm, eco, why: 'Forests and farmland' });
(G.advice ||= []).push(['land', n => on() && avg(n).soil < .5 && pol(n) != 'keep' ? [{ k: 'do', w: 35, t: 'Your soil is getting poor', d: `It costs you ${Math.abs(avg(n).poor * 100).toFixed(1)}% of your economy. Keep your forests, or plant new ones in the barest regions.`, a: 'econ', b: 'Economy' }] : []]);
return { X, cap, left, soil, pol, set, avg, eco, cash, calm, whyCut, gain, cut, whyPlant, price, plant, lands, month };
})();
