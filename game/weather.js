// Weather: seasons on land, storms at sea, and what they do to battles, planes, marching, supply and fleets.
// Everything follows from the date and the game's seed, so only that seed is saved (S.we) and forecasts always come true.
// a: how much weaker attackers fight (infantry, tanks, guns). d: defenders away from home. air: planes kept on the ground. mv: slower marching. su: supply costs more.
globalThis.WX = {
  deep: { n: 'Deep winter', c: '#e8f1f6', a: [.2, .35, .15], d: .2, air: .5, mv: .5, su: .5, cold: 1 },
  snow: { n: 'Snow', c: '#a9c3d1', a: [.1, .2, .05], d: .08, air: .3, mv: .25, su: .2, cold: 1 },
  mud: { n: 'Mud', c: '#8a6a44', a: [.1, .4, .25], d: 0, air: .1, mv: .6, su: .5 },
  wet: { n: 'Monsoon', c: '#3f78a8', a: [.2, .4, .2], d: .05, air: .5, mv: .5, su: .4 },
  rain: { n: 'Rain and fog', c: '#6f8790', a: [.05, .1, .05], d: 0, air: .4, mv: .1, su: 0 },
  heat: { n: 'Extreme heat', c: '#e0913a', a: [.12, .2, .05], d: .05, air: .1, mv: .15, su: .25, hot: 1 },
  dust: { n: 'Sandstorms', c: '#cdb06a', a: [.05, .15, .1], d: 0, air: .5, mv: .2, su: .1, hot: 1 },
  storm: { n: 'Storms', c: '#5b6fb5', land: .35, sail: .5, fight: .5 },
};
G.we = (() => {
const S = () => G.S, { RM } = G, W = WX, MD = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], dn = s => { const [m, d] = s.split('-'); return MD[m - 1] + +d; };
// Each zone: regions, then seasons [kind, first day, last day]. The first one that fits counts.
const Z = [
  ['ARK YAK NOV IRK URA LEN FIN ALA', 'deep 11-20 3-25, mud 4-5 5-5, snow 10-20 11-20'],
  ['GRL', 'deep 10-1 4-30'],
  ['MOW VOL MIN VLA', 'deep 12-1 3-10, mud 10-8 11-10, snow 11-10 12-1, mud 3-20 4-30'],
  ['KIE DON', 'snow 12-1 2-28, mud 10-20 11-20, mud 3-5 4-15'],
  ['POZ WAR KRA LWO WIL EPR BAL SVK ROU', 'snow 12-10 2-25, mud 3-1 3-25'],
  ['SWE NOR QUE VAN MAN MON INM KAZ TIB ICE', 'snow 11-25 3-10'],
  ['SIN', 'snow 11-25 3-5, heat 6-10 8-25'],
  ['SWI AUT CAU YUG TUR KOR AFG CHI', 'snow 12-10 2-28'],
  ['BER HAM SIL BAV CZE HUN BUL DEN', 'snow 12-28 2-12, rain 11-10 12-28'],
  ['PAR LOR BRE BEL NED RHI LON MID SCO IRL', 'rain 11-10 2-12'],
  ['DEL BOM BUR IDC SIA', 'wet 6-1 9-25'],
  ['CAN TAI', 'wet 5-10 8-20'],
  ['NAN WUH CHU', 'wet 6-8 7-15'],
  ['PHI', 'wet 7-1 10-15'],
  ['MAL INW INE MAD', 'wet 11-15 2-28'],
  ['NIG ETH CEN', 'wet 6-1 9-25'],
  ['EQA CGO', 'wet 9-20 12-10'],
  ['VEN', 'wet 5-1 7-31'],
  ['BRA', 'wet 1-1 4-15'],
  ['KEN', 'wet 3-20 5-25'],
  ['EGY LBY ALG', 'heat 6-1 9-5, dust 3-10 4-25'],
  ['SYR PAL ARA PER', 'heat 6-1 9-10, dust 3-20 4-25'],
  ['SUD WAF', 'heat 4-1 6-25, dust 12-20 2-10'],
  ['SOM', 'heat 6-1 8-31'],
  ['AUS', 'heat 12-10 2-20'],
  ['AND', 'snow 6-10 8-25'],
], CAL = {}; Z.forEach(([l, s], z) => { const q = s.split(', ').map(x => { const [k, a, b] = x.split(' '); return [k, dn(a), dn(b)]; }); for (const id of l.split(' ')) CAL[id] = { z, q }; });
// Seas: storm season, chance for each ten days in it, chance outside it.
const SEA = { NAT: ['10-1', '3-20', .5], NSE: ['11-1', '2-28', .5], BAL: ['11-1', '2-28', .35], ARC: ['10-1', '4-20', .6], MED: ['11-1', '2-28', .35], CAR: ['8-1', '10-31', .5], SAT: ['6-1', '8-31', .3], IND: ['6-1', '9-20', .55], SCS: ['7-1', '11-15', .45], ECS: ['7-1', '10-10', .5], NPA: ['11-1', '3-20', .5], CPA: ['7-1', '11-15', .3], EPA: ['11-1', '2-28', .15], SPA: ['6-1', '8-31', .3] }; for (const z in SEA) SEA[z] = [dn(SEA[z][0]), dn(SEA[z][1]), SEA[z][2]];
const sd = () => S().we ??= S().seed >>> 0, hash = s => { let h = 2166136261 ^ sd(); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h ^= h >>> 13; return ((h = Math.imul(h, 3266489909)) ^ h >>> 16) >>> 0; }, chance = s => hash(s) / 4294967296;
const yd = d => { const t = G.date(d), y = t.getUTCFullYear(); return [y, MD[t.getUTCMonth()] + t.getUTCDate()]; }, inside = (x, a, b) => a <= b ? x >= a && x <= b : x >= a || x <= b;
// -1 mild, 0 normal, 1 hard. Winters are named after the autumn they start in. Four hard European winters are real ones.
const part = id => RM[id].x < 1400 ? 'America' : RM[id].x < 2400 ? 'Europe' : 'Asia';
const winter = (y, p) => p == 'Europe' && [1939, 1941, 1946, 1962].includes(y) ? 1 : (v => v < .25 ? -1 : v < .75 ? 0 : 1)(chance('w' + y + p) - (G.cl ? G.cl.mild() : 0));
const calc = (id, d) => {
  const C = CAL[id]; if (!C) return ''; const [y, x] = yd(d), v = winter(x > 182 ? y : y - 1, part(id)), jit = Math.round(chance('j' + y + C.z) * 12 - 6), fix = n => (n + 364) % 365 + 1;
  for (const [k, a, b] of C.q) { const cold = W[k].cold && id != 'AND', s = cold ? v * 10 : jit, hx = W[k].hot && G.cl ? G.cl.longer() : 0; if (!inside(x, fix(cold ? a - s : a + s - hx), fix(b + s + hx))) continue; if (cold && k == 'snow') { const mid = inside(x, 355, 50); if (v > 0 && mid && C.z < 7) return 'deep'; if (v < 0 && C.z == 8) return 'rain'; } return v > 0 && k == 'rain' && inside(x, 5, 40) ? 'snow' : k; }
  return '';
};
const calcSea = (z, d) => { const q = SEA[z]; if (!q) return ''; const o = hash('o' + z) % 10, b = Math.floor((d + o) / 10), x = yd(b * 10 - o)[1]; return chance(z + b) < (inside(x, q[0], q[1]) ? q[2] : .06) * (G.cl ? G.cl.stormy() : 1) ? 'storm' : ''; };
let shift = null, memo = {}; const today = () => shift ?? S().day, tab = d => { const k = sd() + "|" + d + (G.cl ? G.cl.stamp() : ""); return memo[d] && memo[d].k == k ? memo[d] : (Object.keys(memo).length > 500 && (memo = {}), memo[d] = { k, t: {} }); };
const kind = (id, d = today()) => { const t = tab(d).t; return t[id] ??= id[0] == '~' ? calcSea(id.slice(1), d) : calc(id, d); }, sea = (z, d) => kind('~' + z, d); // seas carry a ~, because BAL is both a sea and a region
// Ask anything as if it were another day.
const on = (d, f) => { const s = shift; shift = d; try { return f(); } finally { shift = s; } };
// Day the weather here changes next, at most 400 days ahead. good: first day without bad weather.
const until = (id, d = today(), good) => { const k = kind(id, d); for (let i = 1; i < 400; i++) { const q = kind(id, d + i); if (good ? !q : q != k) return d + i; } return 0; };
// Used to it: cold countries in snow, desert countries in heat, everybody in their own land, and Japan's jungle troops in the monsoon.
const COLD = 'SOV FIN SWE NOR MON', HOT = 'ARA EGY LBY SOM ETH SAH SUD', used = (n, k, id) => S().r[id].o == n || W[k].cold && COLD.includes(n) || W[k].hot && HOT.includes(n) || k == 'wet' && !!G.mod(n).jungle;
const soft = () => Math.max(.5, 1 - Math.max(0, G.year(today()) - 1950) / 150); // newer gear copes better: half the effect from 2025
const cut = (v, n, k, id) => v * soft() * (n && used(n, k, id) ? .5 : 1);
const land = (n, i, role, id) => { const k = n != 'XEN' && kind(id); if (!k) return 1; return 1 - (role == 'a' ? cut(W[k].a[i], n, k, id) : S().r[id].o == n ? 0 : cut(W[k].d, n, k, id)); };
const wave = (ship, from, id) => ship && G.nv && sea(G.nv.edge(from || id, id)) ? 1 - W.storm.land * soft() : 1;
const mul = (n, i, role, id, ship, from) => land(n, i, role, id) * (role == 'a' && n != 'XEN' ? wave(ship, from, id) : 1);
const air = id => { const k = kind(id); return k ? 1 - W[k].air * soft() : 1; };
const slow = (n, a, b, ship) => { const k = n == 'XEN' ? '' : ship ? sea(G.nv.edge(a, b)) : kind(b); return !k ? 1 : ship ? 1 + W.storm.sail * soft() : 1 + cut(W[k].mv, n, k, b); };
const haul = (n, id) => { const k = kind(id); return k ? 1 + cut(W[k].su, n, k, id) : 1; };
const sail = z => sea(z) ? 1 + W.storm.sail * soft() : 1;
const frost = id => W[kind(id)]?.cold; // winter losses of an army deep in Russia
// The computer waits for better weather if it comes within ten weeks.
const patience = (n, id) => { const k = kind(id); if (!k || used(n, k, id)) return 0; const u = until(id, today(), 1); return u && u - today() < 70 ? .35 * soft() : 0; };
// News when the season turns where you are fighting, and a forecast for the winter.
const tick = () => {
  const s = S(), m = s.me, E = G.enemies(m); if (!E.length) return; const d = s.day, [y, x] = yd(d);
  if (x == 314) { const P = [...new Set(MAP.R.filter(r => (W[kind(r.id, d + 60)] || {}).cold && G.ground(s.r[r.id].st[m])).map(r => part(r.id)))].filter(p => winter(y, p) > 0); if (P.length) G.news(`Forecasters expect a hard winter in ${P.join(' and ')}. Snow comes early and stays late.`, 'bad', [m]); }
  const T = {}; for (const r of MAP.R) { const k = kind(r.id, d); if (!k || k == 'rain' || kind(r.id, d - 1) == k) continue; const R = s.r[r.id]; if (G.ground(R.st[m]) && (R.o != m || r.n.some(a => E.includes(s.r[a].c))) || E.includes(R.c) && r.n.some(a => G.ground(s.r[a].st[m]))) (T[k] ||= []).push(r.name); }
  for (const k in T) { const l = T[k], t = l.length > 3 ? l.slice(0, 2).join(', ') + ` and ${l.length - 2} more regions` : l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]; G.news(`${{ deep: 'Deep winter grips', snow: 'Snow falls in', mud: 'The roads turn to mud in', wet: 'The monsoon reaches', heat: 'Extreme heat hits', dust: 'Sandstorms hit' }[k]} ${t}. Attacks there are weaker now.`, 'bad', [m]); }
};
return { kind, sea, on, until, used, soft, mul, land, wave, air, slow, haul, sail, frost, patience, tick, winter, part, cut, SEA, CAL, id: sd };
})();
