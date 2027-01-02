// Airlifts: planes that fly food and ammunition to troops or a city that nothing else can reach. An airlift is one more kind of air campaign (air.js), so
// planes, bases, losses and the save are shared with it. It only adds c.fed (share of what they need that arrives) and c.gone to the campaign in S.ac.
// Loads after air.js and siege.js. Joins supply by wrapping G.su.mul and G.su.tick. Rules and words only, pictures are in planview.js.
'use strict';
globalThis.LIFTRULE = { carry: 3, far: .4, field: .12, most: 1.4, eat: .25, risk: 3.2, guns: .5, fed: .85, rise: 1.15, least: .35 }; // carry: units that one plane feeds. far: lost at the end of the planes' reach. field, most: gain for each level of an airfield where they land. eat: what one industry worth of people needs. risk: how much easier heavy planes are to shoot down. guns: how much enemy guns next door count. fed: strength of cut-off troops with all they need. rise: how fast a fully fed city fills its stores. least: below this share rivals don't try
AIRJOBS.lift = { t: 'Fly in supplies', n: 'Airlift to ', w: .05, d: 'Brings food and ammunition to troops and cities that are surrounded. The planes are slow and easy to shoot down.' };
G.al = (() => {
const { RM, N, clamp, sum, rn, isP, dist, access, atWar, enemies, allied, alive, ground, the, The } = G, K = LIFTRULE, C = G.ac, S = () => G.S, me = () => G.S.me, R = id => S().r[id];
const of = t => C.all().filter(c => c.k == 'lift' && c.t == t), any = () => C.all().some(c => c.k == 'lift'), share = t => any() ? Math.min(1, sum(of(t).map(c => c.fed || 0))) : 0;
const mine = (n, t) => Object.keys(R(t).st).filter(m => (m == n || allied(n, m)) && ground(R(t).st[m])), inside = (n, t) => sum(mine(n, t).map(m => ground(R(t).st[m])));
// Is there somebody of ours who gets nothing by land or sea?
const ring = t => !!(G.sg && G.sg.at(t)), needs = (n, t) => !!R(t) && access(n, R(t).c) && !G.atPeace(R(t).c) && (ring(t) || mine(n, t).some(m => G.su.level(m, t) == 2));
// Planes must start where food still arrives.
const from = (n, id, t) => id != t && !ring(id) && G.su.level(R(id).c, id) < 2;
const why = (n, t) => needs(n, t) ? '' : 'Supplies still get there by land or sea.';
const need = (n, t) => Math.max(2, inside(n, t) + R(t).ind * K.eat);
// What one plane brings, in units fed: less far away, in bad weather and under attack, more where it can land.
const load = (n, t, b, s = 1) => b ? K.carry * (1 - K.far * clamp(dist(b, t) / C.reach(), 0, 1)) * (G.we ? G.we.air(t) : 1) * Math.min(K.most, 1 + K.field * G.bl.lv(t, 'air')) * (.45 + .55 * s) : 0;
const sky = (n, t) => { const [a, b] = C.sky(n, t); return b > .5 ? a / (a + b) : 1; };
const would = (n, t, p) => clamp(p * load(n, t, C.base(n, t, 'lift'), sky(n, t)) / need(n, t), 0, 1), want = (n, t) => { const l = load(n, t, C.base(n, t, 'lift'), sky(n, t)); return l ? clamp(Math.ceil(need(n, t) * 1.05 / l), 1, 40) : 1; };
const guns = (n, t) => K.guns * sum(RM[t].n.filter(a => atWar(n, R(a).c)).map(a => G.bl.lv(a, 'aa')));
// Every five days, called by air.js: first this, which says if the campaign goes on, then the losses, then land().
const go = c => { const n = c.n, own = R(c.t).c, t = rn(c.t); c.fed = 0; if (!alive(n) || G.atPeace(n)) return true;
  if (!access(n, own)) { C.end(c, `${t} has fallen. The airlift is over.`, 'bad'); return false; }
  if (!needs(n, c.t)) { c.gone = (c.gone || 0) + 1; if (c.gone < 2) return true; const d = S().day - c.d; C.end(c, `Supplies reach ${t} by land or sea again. The airlift is over after ${d} days.`, 'good'); if (d > 90) G.story(`Planes kept ${t} alive for ${d} days, until the way was open again.`); return false; }
  delete c.gone; if (c.auto && c.lost > 14) { C.end(c); return false; } return true; };
const land = (c, s, b) => { c.fed = Math.round(clamp(C.have(c) * load(c.n, c.t, c.b, b > .5 ? s : 1) / need(c.n, c.t), 0, 1) * 100) / 100; };
// ---------- what it does ----------
const mul0 = G.su.mul; G.su.mul = (n, id) => { const v = mul0(n, id); if (v >= K.fed || !any() || G.atPeace(n) || n == 'XEN') return v; const o = of(id).filter(c => c.n == n || allied(c.n, n)); if (!o.length || G.su.level(n, id) < 2) return v; return v + (K.fed - v) * Math.min(1, sum(o.map(c => c.fed || 0))); };
// Before supply and sieges count their five days: the clock of hunger stands still for the part that is flown in.
const tick0 = G.su.tick; G.su.tick = () => { if (S().day % 5 == 2 && any()) for (const t of new Set(C.all().filter(c => c.k == 'lift').map(c => c.t))) { const f = share(t); if (!f) continue; const s = G.sg && G.sg.at(t); if (s) s.f = Math.min(1, s.f + 5 / G.sg.stock(t) * f * K.rise); const q = S().cut; if (q) for (const m in R(t).st) if (q[m + t] != null && of(t).some(c => c.n == m || allied(c.n, m))) q[m + t] = Math.min(S().day, q[m + t] + Math.round(5 * f)); } tick0(); };
const feeds = (n, t) => of(t).some(c => c.fed && (c.n == n || allied(c.n, n)));
// ---------- the computer, and the player's air staff ----------
const places = n => { const L = new Set(G.sg ? Object.keys(S().sg ? S().sg.si : {}) : []); for (const k in S().cut || {}) { const t = k.slice(-3); if (RM[t] && (k == n + t || allied(n, k.slice(0, -3)))) L.add(t); } return [...L].filter(t => needs(n, t)); };
const think = n => { const F = C.idle(n), M = C.all(); if (F < 2 || !C.can(n)) return;
  // shoot at theirs
  for (const c of M) if (c.k == 'lift' && atWar(n, c.n) && F > 2 && !M.some(o => o.n == n && o.k == 'sky' && o.t == c.t) && C.near(n, c.t) && (atWar(n, R(c.t).c) || access(n, R(c.t).c))) { C.start(n, 'sky', c.t, clamp(Math.round(F * .5), 2, 12), 1); return; }
  if (M.some(c => c.n == n && c.k == 'lift' && c.auto)) return; let best = null; for (const t of places(n)) { if (share(t) > .8 || of(t).some(c => c.n == n)) continue; const v = inside(n, t) + R(t).ind * .5 + (isP(R(t).c) && POWERS[R(t).c].cap == t ? 8 : 0); if (v < 4 || best && v <= best.v || !C.near(n, t, 'lift') || sky(n, t) < .3) continue; best = { t, v }; }
  if (!best) return; const p = Math.min(want(n, best.t), Math.floor(F * .7)); if (p && would(n, best.t, p) >= K.least) C.start(n, 'lift', best.t, p, 1); };
const began = c => { const own = R(c.t).c; if (c.n == me()) { if (c.auto) G.news(`Your air staff flies supplies into ${rn(c.t)}.`, 'good', [c.n]); } else if (own == me()) G.news(`${The(c.n)} flies supplies into ${rn(c.t)} for you.`, 'good', [c.n, me()]); else if (atWar(c.n, me()) && (S().sg && (S().sg.si[c.t] || {}).n == me() || RM[c.t].n.some(a => R(a).c == me()))) G.news(`${The(c.n)} flies supplies into ${rn(c.t)}. Win the skies there to stop it.`, 'bad', [c.n, me()]); };
// ---------- words ----------
const pc = v => Math.round(v * 100) + '%', say = c => { const s = C.sky(c.n, c.t), q = s[0] / (s[0] + s[1]), bad = s[1] > .5 && q < .45; if (c.gone) return 'The way is open again, so the planes will come home.'; if (c.fed == null) return 'The first planes are being loaded.'; return `They bring ${pc(c.fed)} of what is needed.${bad ? ' The enemy shoots many of them down. Win the skies there.' : G.we && G.we.air(c.t) < .7 ? ' Bad weather keeps many on the ground.' : c.fed < .7 ? ' Send more planes.' : ''}`; };
(G.advice ||= []).push(['airlift', n => { if (G.atPeace(n) || !C.can(n) || C.idle(n) < 2) return []; const t = places(n).filter(t => share(t) < .5 && !of(t).some(c => c.n == n) && inside(n, t) + R(t).ind * .5 > 2 && C.near(n, t, 'lift')).sort((a, b) => inside(n, b) - inside(n, a))[0]; return t ? [{ k: 'bad', w: 62, t: `${rn(t)} is surrounded`, d: `${inside(n, t) ? `${inside(n, t)} units there get` : 'It gets'} no food or ammunition. Your planes can fly it in.`, a: `airnew:${t}:lift`, b: 'Fly in supplies' }] : []; }]);
return { feeds, from, needs, why, need, inside, want, would, share, of, go, land, guns, places, think, began, say, K };
})();
