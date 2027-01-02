// The clock slows by itself: time eases down when something starts near the player's borders, and comes back to the chosen speed when it is quiet.
/* Changes no rule and saves nothing in the campaign. ui.js asks ms() how long a day takes, calls step() every picture, look() after every day and hud() with the rest of the bar.
   Another file can add a reason: (globalThis.NEAR ||= []).push(n => [{ k: 'flood' + id, t: 'Flood near Paris', id, days: 8, big: 1 }])
   k: once per trouble. t: short words for the map. id: region to show. days: how long at most. big: also during a great war of the player's own, and without the quiet weeks between two small ones. */
'use strict';
globalThis.SC = (() => {
const K = { slow: 2.5, least: 600, most: 3000, // a day takes this many times longer, at least and at most so many milliseconds
  again: 60, rest: 45, calm: 15, min: 3, // days until the same trouble counts again, between two small ones, between two big ones, and the shortest stretch
  mass: [1.6, 6, 1.2], ease: 900 }; // troops gathering: times more than usual, plus so many, and against the player's own troops there. ease: milliseconds from one speed to the other
const KEY = 'duo-slow', { RM, atWar, allied, ground } = G, S = () => G.S, me = () => G.S.me, R = id => S().r[id];
let on = 1, of = null, now = null, last = -9e9, seen = {}, usual = {}, lookAt = -9e9, f = 0, base = 600; try { if (localStorage.getItem(KEY) === '0') on = 0; } catch {}
const see = (id, n) => !(G.hides || []).some(h => { try { return h('region', id); } catch { return false; } }) && (!n || !G.sp || G.sp.sees(id, n));
const friend = n => n == me() || allied(n, me()) || G.boss(n) == me() || G.boss(me()) == n;
// Everything that is going on at the border today.
const troubles = () => {
  const m = me(), s = S(), out = [], own = G.regs(m), mine = new Set(own), next = new Set(), rn = G.rn, add = (k, t, id, days, big) => out.push({ k, t, id, days, big });
  for (const id of own) for (const x of RM[id].n) if (!mine.has(x)) next.add(x);
  for (const id in s.bat) { const B = s.bat[id]; if (!B.att.length || B.att.some(a => a.n == m)) continue; if (mine.has(id)) add('hit' + id, `${rn(id)} is under attack`, id, 10, 1); else if (next.has(id) && see(id)) add('bat' + id, `Fighting near ${rn(id)}`, id, 8); }
  for (const q of s.mv) { const to = q.p[q.p.length - 1]; if (mine.has(to) && ground(q.u) >= 1 && atWar(q.n, m) && (!G.sp || G.sp.seesMove(q))) add('come' + to, `Enemy troops near ${rn(to)}`, to, 6, 1); }
  for (const id of next) if (R(id).c == 'XEN') { add('xen', `Visitors near ${rn(id)}`, id, 12, 1); break; }
  const by = {}; for (const id of next) (by[R(id).c] ||= []).push(id);
  for (const w of s.war) { if (w.a == m || w.b == m) continue; const a = by[w.a] ? w.a : by[w.b] ? w.b : null; if (a && a != 'XEN' && s.day - w.d < 20) add('war' + [w.a, w.b].sort(), `War next door: ${G.nm(a)}`, by[a][0], 12); }
  const c = s.hw && s.hw.cl; if (c && c.id) add('clash' + c.o, `Shots at the border near ${rn(c.x)}`, c.x, 12);
  for (const b of s.pr && s.pr.b || []) if (b.k == 'land' && (mine.has(b.at) || next.has(b.at)) && see(b.at)) add('raid' + b.id, `Raiders near ${rn(b.at)}`, b.at, 6);
  // Somebody brings far more troops to the border than usual.
  const dt = Math.min(60, Math.max(0, s.day - lookAt)); lookAt = s.day; for (const n in by) { if (n == 'XEN' || !G.isP(n) || friend(n)) { delete usual[n]; continue; } let v = 0, at = null, top = 0, guard = 0; const g = new Set();
    for (const id of by[n]) { if (!see(id, n)) continue; const u = ground(R(id).st[n]); v += u; if (u > top) { top = u; at = id; } for (const x of RM[id].n) if (mine.has(x)) g.add(x); } for (const x of g) guard += ground(R(x).st[m]);
    const was = usual[n]; if (was == null) { usual[n] = v; continue; } if (at && !atWar(n, m) && v > was * K.mass[0] + K.mass[1] && v > guard * K.mass[2]) add('mass' + n, `Troops gather near ${rn(at)}`, at, 14, 1); usual[n] = was + (v - was) * dt / 60; }
  for (const h of globalThis.NEAR || []) try { out.push(...(h(m) || [])); } catch {}
  return out; };
// After each day. The first look at a campaign only takes note of what is already going on.
const look = () => { const s = S(); if (!s || G.peeking) return; if (of != s || s.day < lookAt) { of = s; now = null; seen = {}; usual = {}; last = -9e9; lookAt = s.day; for (const t of troubles()) seen[t.k] = s.day; return; }
  if (!on || s.wt || s.over) { now = null; return; } const l = troubles(), d = s.day, war = G.pace() == 1;
  if (now) { const still = l.some(t => t.k == now.k); if (d - now.d >= now.days || !still && d - now.d >= K.min) { now = null; last = d; } }
  for (const t of l) { const old = seen[t.k]; seen[t.k] = d; if (old != null && d - old < K.again || now && (now.big || !t.big) || war && !t.big || d - last < (t.big ? K.calm : K.rest)) continue; now = { ...t, d }; } };
const ms = b => { base = b; return b + (Math.max(b, Math.min(Math.max(b * K.slow, K.least), K.most)) - b) * f; };
// Eases from one speed to the other. Gives back how much longer a day takes now, so that troops on the march don't jump.
const step = (dt, run) => { const to = now && on && of == S() ? 1 : 0; if (f == to || !run) return 1; const b = base, a = ms(b); f = to > f ? Math.min(1, f + dt / K.ease) : Math.max(0, f - dt / K.ease); return ms(b) / a; };
// Full speed again. The trouble that is going on now doesn't slow the clock a second time.
const go = () => { if (now) last = S().day; now = null; }, picked = (was, is) => { if (is > was) go(); };
const put = x => { on = +x ? 1 : 0; if (!on) now = null; try { localStorage.setItem(KEY, on); } catch {} };
let el = null, word = '';
const hud = () => { const t = now && of == S() && !S().over && !S().q.length ? now.t : ''; if (!el) { if (!t) return; el = document.createElement('div'); el.id = 'slowb'; el.setAttribute('role', 'status'); document.getElementById('hud').prepend(el);
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !now) return; if (b.dataset.sc == 'see') { MV.goTo(now.id, Math.max(MV.cam ? MV.cam.k : 0, 2.4)); } else { go(); hud(); } }); }
  const pc = !!document.querySelector('#dright #clock'); if (pc ? el.parentElement.id != 'app' : el.previousElementSibling?.id != 'clock') pc ? document.getElementById('app').append(el) : document.getElementById('clock').after(el);
  if (t == word) return; word = t; el.hidden = !t; if (t) el.innerHTML = `<button data-sc="see"${now.id ? '' : ' disabled'}><b>Slower</b> ${t}</button><button data-sc="go" aria-label="Back to normal speed">${'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 5l9 7-9 7zM12 5l9 7-9 7z"/></svg>'}</button>`; };
if (globalThis.document && document.head) { const st = document.createElement('style'); st.textContent = `#hud>#slowb{pointer-events:auto;display:flex;align-items:stretch;width:max-content;max-width:100%;border-color:#8b6f3c}html.desk.pc #app>#slowb{zoom:var(--dz,1)}#app>#slowb{position:absolute;right:256px;top:100px;z-index:2;display:flex;background:#0b161cf0;border:1px solid #8b6f3c;border-radius:2px}#app>#slowb button{min-height:34px}.desk #app>#slowb{max-width:300px}.desk #app:has(>#slowb:not([hidden])) #toasts{margin-top:44px}#slowb[hidden]{display:none!important}#slowb button{background:none;box-shadow:none;border:0;min-height:44px;padding:4px 12px;font-size:14px;line-height:1.2;text-align:left;color:inherit}#slowb b{color:var(--hi);margin-right:3px}#slowb button+button{border-left:1px solid var(--line);flex:none;width:46px;padding:0;display:grid;place-items:center;color:var(--hi)}`; document.head.append(st); }
(globalThis.SETS ||= []).push({ g: 'Gameplay', t: 'Slow down near trouble', d: 'Time slows by itself when something starts near your borders. When it’s quiet again, it goes back to your speed.', get: () => on, put, std: 1 });
(G.ency ||= []).push(() => [{ id: 'r:slowclock', g: 'Rules', t: 'The clock slows by itself', d: 'When an attack, a war next door or an army at your border starts, time runs slower for a few days. A line under the clock says why. Tap it to see the place, or the arrows to go on at your own speed.', w: 'You can turn it off in Settings, under Gameplay.' }]);
return { K, look, ms, step, go, picked, put, hud, troubles, get now() { return now; }, get on() { return on; }, get f() { return f; } };
})();
