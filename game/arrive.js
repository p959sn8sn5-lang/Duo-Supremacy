// The day everything on the move gets there: troops, paratroopers, fleets, arms for friends, expeditions and voyages (G.ar). Rules only, nothing is saved. The screens are in arriveview.js.
'use strict';
G.ar = (() => {
const S = () => G.S, me = () => G.S.me, day = () => G.S.day, { RM, rn } = G;
// Troops: the leg they are on, and then the legs that follow, at the speed of today's roads and weather.
const army = m => { let d = m.d1; for (let i = m.i + 1; i < m.p.length - 1; i++) d += G.legDays(m.n, m.p[i], m.p[i + 1], m.u); return Math.max(day(), d); };
const fleet = f => f.p ? Math.max(day(), f.d1 + G.nv.sail(f.p[f.i + 1], G.nv.goal(f))) : null;
const end = m => m.p[m.p.length - 1], hostile = m => G.atWar(m.n, S().r[end(m)].c);
// An army of somebody else: only what the map shows anyway, the region it is marching into now.
const coming = m => m.n != me() && G.atWar(m.n, me()) && S().r[m.p[m.i + 1]].c == me() && (!G.sp || G.sp.seesMove(m));
const ships = () => (S().wf && S().wf.ship || []).filter(s => s.a == me() || s.b == me());
const port = n => S().n[n] && G.wf.port(n) || G.regs(n)[0] || POWERS[n] && POWERS[n].cap;
// A shipment remembers only the day it lands, so the start is worked out from the distance.
const lane = s => { const a = port(s.a), b = port(s.b); if (!a || !b) return null; const len = WARFR.arms.days + Math.round(G.dist(a, b) / 400); return { a, b, d0: s.d - len, d1: s.d }; };
// Everything of the player, and everything seen on its way to the player, the next one first. k: a army, f fleet, g goods, x expedition, v voyage.
const list = () => { const o = [], n = me();
  for (const m of S().mv) if (m.n == n) o.push({ k: 'a', id: m.id, u: m.u, n, from: m.p[m.i], to: end(m), at: army(m), foe: hostile(m), back: !!m.back, drop: !!m.drop }); else if (coming(m)) o.push({ k: 'a', id: m.id, u: m.u, n: m.n, from: m.p[m.i], to: m.p[m.i + 1], at: Math.max(day(), m.d1), foe: true, drop: !!m.drop });
  if (G.nv && S().nv) for (const f of S().nv.f) if (f.n == n && f.p && G.nv.count(f)) o.push({ k: 'f', id: f.id, n, f, from: f.p[f.i], to: G.nv.goal(f), at: fleet(f) });
  ships().forEach((s, i) => o.push({ k: 'g', id: i, n: s.a, b: s.b, u: s.u, at: Math.max(day(), s.d) }));
  const x = G.ic && G.ic.trip && G.ic.trip(n); if (x) o.push({ k: 'x', id: x.id, n, at: x.e }); const v = G.fi && G.fi.trip && G.fi.trip(n); if (v) o.push({ k: 'v', id: v.g, n, who: v.n, at: v.e });
  return o.sort((a, b) => a.at - b.at); };
const into = id => list().filter(x => x.k == 'a' && x.to == id || x.k == 'g' && x.b == me() && port(me()) == id);
// Words. In the old calendar a day of the game is longer than a day, so there it counts months.
const cut = d => G.dateText(d).match(/^(\d+ )?(\S+) (.+)$/) || ['', '', G.dateText(d), ''], short = d => { const a = cut(d), b = cut(day()); return (a[1] || '') + a[2].slice(0, 3) + (a[3] != b[3] ? ' ' + a[3] : ''); };
const left = d => { const k = Math.max(0, d - day()); if (!cut(day())[1]) { const m = Math.round((G.cy(d) - G.cy()) * 12); return m < 1 ? 'within a month' : m < 24 ? `about ${m} month${m == 1 ? '' : 's'}` : `about ${Math.round(m / 12)} years`; } return k < 1 ? 'today' : k == 1 ? 'tomorrow' : k < 90 ? `in ${k} days` : k < 720 ? `in about ${Math.round(k / 30.4)} months` : `in about ${Math.round(k / 365)} years`; };
return { army, fleet, coming, ships, lane, list, into, short, left, end, hostile };
})();
