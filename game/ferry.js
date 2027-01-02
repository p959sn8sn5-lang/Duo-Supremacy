// Ways out for troops that stand apart from the rest of their country: by ship past any coast that isn't hostile, by plane between two airfields, or the neighbor to ask for a road. G.fy, nothing is saved.
// sim.js asks G.fy.ship when there is no ordinary way, and G.fy.fly when planes are quicker. Loads after march.js and navy.js. Screens: ferryview.js.
'use strict';
globalThis.FERRY = { from: 1700, air: 1940, lift: 4, load: 2, // year from which the extra ports work, year of the first transport planes, infantry units for each level of airfield, days to load
  // Ports on real coasts that have no sea lane of their own. Only for moving troops between friendly places, never for landings.
  pier: { LEN: 'FIN BAL SWE EPR', ARK: 'NOR', FIN: 'SWE', POZ: 'SWE EPR SIL DEN', EPR: 'BAL', CAU: 'TUR DON ROU', BUL: 'ROU DON TUR GRE', YUG: 'ALB ROM GRE', SPA: 'GIB BRE POR MOR', MIL: 'COR LYO ROM', EQA: 'NIG CGO', AGO: 'CGO RSA', SUD: 'ETH EGY ARA', BUR: 'BOM MAL', VAN: 'CAL ALA', MEX: 'CAL TEX CUB', SIA: 'IDC MAL', MAN: 'KOR PEK', PEK: 'NAN', VLA: 'KOR', WAF: 'NIG', ARG: 'BRA', CEN: 'CAL AND' } };
G.fy = (() => {
const { RM, N, sum, access, atWar, enemies, adj, dist, bySea, units, ground, the, The, rn, isP, alive, regs } = G, K = FERRY, S = () => G.S, me = () => G.S.me, own = id => G.S.r[id].c;
// ---------- the sea ----------
let P = null; const pier = id => { if (!P) { P = {}; for (const a in K.pier) for (const b of K.pier[a].split(' ')) { (P[a] ||= []).push(b); (P[b] ||= []).push(a); } } return G.cy() >= K.from && P[id] ? P[id].filter(b => RM[b]) : []; };
const lanes = id => { const e = pier(id); return e.length ? [...new Set([...RM[id].s, ...e])] : RM[id].s; }, port = id => lanes(id).length > 0;
const clear = (n, a, b) => !G.nv || !S().nv || G.nv.open(n, a, b);
// Shortest way with ships passing any coast. X~ is a ship off the coast of X. Every stop that is left in the answer is friendly.
const ship = (n, from, to) => { if (from == to || !RM[from] || !RM[to] || !access(n, own(to)) || n == 'XEN') return null; const k = S().day + '|' + n + from + to + own(from); if (memo.s != S() || memo.d != S().day) memo = { s: S(), d: S().day, v: {} }; if (k in memo.v) { const p = memo.v[k]; return p ? Object.assign(p.slice(), { fy: 1 }) : null; }
  const may = {}, ok = id => may[own(id)] ??= access(n, own(id)), way = {}, free = (a, b) => way[a + b] ??= clear(n, a, b), D = { [from]: 0 }, prev = {}, open = [from], done = new Set(); let end = null;
  while (open.length) { let i = 0; for (let j = 1; j < open.length; j++) if (D[open[j]] < D[open[i]]) i = j; const a = open.splice(i, 1)[0]; if (done.has(a)) continue; done.add(a); if (a == to) { end = a; break; } const sea = a.endsWith('~'), x = sea ? a.slice(0, -1) : a, put = (b, d) => { if (!done.has(b) && !(D[b] <= d)) { D[b] = d; prev[b] = a; open.push(b); } };
    if (sea && ok(x)) put(x, D[a] + 60); if (!sea) for (const b of RM[x].n) if (ok(b)) put(b, D[a] + dist(x, b) + 60); for (const b of lanes(x)) if (!atWar(n, own(b)) && free(x, b) || b == to && free(x, b)) put(b + '~', D[a] + dist(x, b) * .6 + (sea ? 20 : 60)); }
  let p = null; if (end) { p = []; for (let a = end; a; a = prev[a]) if (!a.endsWith('~')) p.unshift(a); } memo.v[k] = p; return p ? Object.assign(p.slice(), { fy: 1 }) : null; };
let memo = { v: {} };
// The line a ship follows between two ports that are not next to each other: through the middle of the seas it crosses. null for an ordinary leg.
const LINE = {}; const pts = (a, b) => { if (!RM[a] || !RM[b] || RM[a].n.includes(b) || RM[a].s.includes(b)) return null; const k = a + b + MAP.R.length + (G.cy() >= K.from); if (k in LINE) return LINE[k]; const D = { [a]: 0 }, prev = {}, open = [a], done = new Set(); while (open.length) { let i = 0; for (let j = 1; j < open.length; j++) if (D[open[j]] < D[open[i]]) i = j; const x = open.splice(i, 1)[0]; if (done.has(x)) continue; done.add(x); if (x == b) break; for (const y of lanes(x)) { const d = D[x] + dist(x, y); if (!(D[y] <= d)) { D[y] = d; prev[y] = x; open.push(y); } } } if (D[b] == null) return LINE[k] = null; const h = [b]; while (h[0] != a) h.unshift(prev[h[0]]);
  const o = [{ x: RM[a].x, y: RM[a].y }]; let z0 = ''; for (let i = 1; i < h.length; i++) { const z = G.nv.edge(h[i - 1], h[i]); if (z && z != z0 && SEAS[z]) o.push({ x: SEAS[z][1], y: SEAS[z][2], z }); z0 = z; } o.push({ x: RM[b].x, y: RM[b].y }); return LINE[k] = o; };
const len = (A, B) => { let dx = Math.abs(A.x - B.x); dx = Math.min(dx, MAP.W - dx); return Math.hypot(dx, A.y - B.y) * 11 * Math.max(.35, Math.cos((A.y + B.y) / 2 / MAP.H * 2.4 - 1.35)); }, far = (a, b) => { const o = pts(a, b); return o ? Math.max(dist(a, b), sum(o.slice(1).map((q, i) => len(o[i], q)))) : dist(a, b); };
const seas = p => { const o = []; for (let i = 1; i < p.length; i++) if (bySea(p[i - 1], p[i])) for (const z of (pts(p[i - 1], p[i]) || []).map(q => q.z).concat(pts(p[i - 1], p[i]) ? [] : G.nv.edge(p[i - 1], p[i]))) if (z && !o.includes(z)) o.push(z); return o; };
// Where something is on that line, t from 0 to 1.
const at = (a, b, t, sky) => { const o = !sky && pts(a, b) || [RM[a], RM[b]], L = o.slice(1).map((q, i) => len(o[i], q)); let d = t * sum(L), i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const A = o[i], B = o[i + 1], v = L[i] ? Math.min(1, d / L[i]) : 1; return [A.x + (((B.x - A.x + MAP.W * 1.5) % MAP.W) - MAP.W / 2) * v, A.y + (B.y - A.y) * v]; };
// ---------- the air ----------
const field = id => G.bl.lv(id, 'air'), room = (a, b) => K.lift * Math.min(field(a), field(b));
// Infantry flies between two airfields, planes by themselves go anywhere friendly. p: the ordinary way, if there is one.
const fly = (n, from, to, u, p) => { if (p && !p.fy || from == to || !access(n, own(to)) || S().bat[to]) return 0; const g = ground(u); if (!g) return p || !u[3] ? 0 : hop(n, from, to); if (G.cy() < K.air || u[1] || u[2] || u[0] > room(from, to) || dist(from, to) > G.ac.reach()) return 0; const d = K.load + hop(n, from, to); return !p || d < G.tripDays(n, p, u) ? d : 0; };
const hop = (n, a, b) => Math.max(2, Math.round(2 + dist(a, b) / (2 * UNITS[3].kmd)));
// The quickest way of all. { p, d, how: land, ship or air }
const trip = (n, from, to, u) => { const p = G.route(n, from, to), f = fly(n, from, to, u, p); return f ? { p: [from, to], d: f, how: 'air' } : p ? { p, d: G.tripDays(n, p, u), how: p.fy ? 'ship' : 'land' } : null; };
// ---------- what is missing ----------
const island = (n, from, c) => { const s = new Set([from]), q = [from]; while (q.length) for (const b of RM[q.pop()].n) if (!s.has(b) && (access(n, own(b)) || own(b) == c)) { s.add(b); q.push(b); } return s; };
const cutoff = (n, from) => { const cap = isP(n) && own(POWERS[n].cap) == n ? POWERS[n].cap : regs(n).sort((a, b) => S().r[b].ind - S().r[a].ind)[0]; return cap && from != cap && !island(n, from).has(cap) ? cap : null; };
// Neighbors whose land alone would join the two places.
const ask = (n, from, to) => [...new Set([...island(n, from)].flatMap(a => RM[a].n).map(own))].filter(c => c != n && c != 'XEN' && alive(c) && !atWar(n, c) && !access(n, c) && island(n, from, c).has(to));
const why = (n, from, to) => { const A = [...island(n, from)], B = [...island(n, to)], pa = A.filter(port), pb = B.filter(port), c = ask(n, from, to); let t = ''; if (!pa.length) t = `${rn(from)} has no port`; else if (!pb.length) t = `${rn(to)} has no port`; else { const z = pa.flatMap(a => lanes(a).filter(b => !clear(n, a, b)).map(b => G.nv.edge(a, b)))[0] || pb.flatMap(a => lanes(a).filter(b => !clear(n, a, b)).map(b => G.nv.edge(a, b)))[0]; t = z ? `Enemy fleets close ${SEAS[z][0].replace(/^(The )?/, 'the ')}` : 'No ship knows a way there yet'; }
  const more = []; if (c.length) more.push(`${c.slice(0, 2).map(the).join(' or ')} could let them march through`); if (G.cy() >= K.air) { const x = [from, to].filter(i => !field(i)); if (x.length && dist(from, to) <= G.ac.reach()) more.push(`infantry could fly with an airfield in ${x.map(rn).join(' and ')}`); } return { t: t + '.' + (more.length ? ' ' + more.join(', or ').replace(/^./, q => q.toUpperCase()) + '.' : ''), ask: c }; };
// The place on the mainland they reach first.
const shore = (n, from, u) => { const cap = cutoff(n, from); if (!cap) return null; const L = [...island(n, cap)].filter(id => own(id) == n && !S().bat[id]).sort((a, b) => dist(a, from) - dist(b, from)), T = [...new Set([...L.slice(0, 3), ...L.filter(port).slice(0, 4), ...L.filter(field).slice(0, 2), cap])]; let b = null; for (const t of T) { const q = trip(n, from, t, u); if (q && (!b || q.d < b.d)) b = { to: t, ...q }; } return b || { to: L[0] || cap, d: 0 }; };
return { K, lanes, port, pier, ship, pts, far, seas, at, fly, trip, room, cutoff, island, ask, why, shore };
})();
