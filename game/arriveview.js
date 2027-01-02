// Shows when things arrive: a small date under everything of yours that moves on the map, the page "On the move", and a line in the region they are going to. Rules in arrive.js.
'use strict';
globalThis.AR = (() => {
const R = G.ar, { RM, rn, the, The, nm } = G, S = () => G.S, me = () => G.S.me, KEY = 'duo-arrive', GOLD = '#f6cf84', RED = '#ffab94'; let U = null, on = true; try { on = localStorage.getItem(KEY) != '0'; } catch {}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), cap = t => t[0].toUpperCase() + t.slice(1);
const units = u => u.map((k, i) => k ? `${k} ${k == 1 ? UNITS[i].one : UNITS[i].name.toLowerCase()}` : '').filter(Boolean).join(', '), sea = z => SEAS[z][0];
const called = m => { const a = G.am && G.am.of ? G.am.of(m.n).filter(a => a.v == m.id) : []; return a.length == 1 ? a[0].nm || '' : ''; };
// ---------- on the map ----------
const side = x => { const w = MAP.W; return ((x + w * 1.5) % w) - w / 2; };
// A date under the thing, or above it, or nothing at all where there is no room. It never covers a unit, and names keep clear of it.
const tag = (c, v, x, y, d, foe, pack) => {
  if (!v.onS(x, y)) return; const t = R.short(d), z = MV.tx || 1, h = Math.round(17 * z); c.font = `600 ${Math.round(12.5 * z)}px Barlow,sans-serif`; const w = Math.ceil(c.measureText(t).width) + 12 + (pack ? 15 : 0);
  const under = pack ? [] : v.boxes.filter(b => b && x > b.l - 2 && x < b.l + b.w + 2 && y > b.t - 6 && y < b.t + b.h + 8), own = under.length ? { l: Math.min(...under.map(b => b.l)), t: Math.min(...under.map(b => b.t)), r: Math.max(...under.map(b => b.l + b.w)), b: Math.max(...under.map(b => b.t + b.h)) } : null;
  const hit = b => v.boxes.some(o => o && !under.includes(o) && b.l < o.l + o.w + 1 && b.l + b.w + 1 > o.l && b.t < o.t + o.h && b.t + b.h > o.t), mid = own ? (own.l + own.r) / 2 : x, b = (own ? [own.b + 1, own.t - h - 1] : pack ? [y - h / 2] : [y + 13, y - 13 - h]).map(t => ({ l: mid - w / 2, t, w, h })).find(b => !hit(b)); if (!b) return;
  c.fillStyle = '#0a151beb'; c.beginPath(); c.roundRect(b.l, b.t, w, h, h / 2); c.fill(); const col = foe ? RED : GOLD;
  if (pack) { const X = b.l + 6, Y = b.t + h / 2 - 5; c.strokeStyle = col; c.lineWidth = 1.4; c.strokeRect(X + .5, Y + .5, 10, 9); c.beginPath(); c.moveTo(X + .5, Y + 3.5); c.lineTo(X + 10.5, Y + 3.5); c.moveTo(X + 5.5, Y + 3.5); c.lineTo(X + 5.5, Y + 6.5); c.stroke(); }
  c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(t, b.l + 6 + (pack ? 15 : 0), b.t + h / 2 + 1); v.boxes.push(b); v.taps.push({ ...b, ar: 1 }); };
const map = (c, v) => {
  const s = S(); if (!on || !s || !s.mv) return; const lay = MV.lay, now = s.day + (v.frac || 0), k = v.cam.k, part = (a, b) => Math.max(0, Math.min(1, (now - a) / Math.max(1, b - a))), lerp = (a, b, t) => { const x = v.sx(a[0]), y = v.sy(a[1]); return [x + side(b[0] - a[0]) * k * t, y + (v.sy(b[1]) - y) * t]; }, xy = id => [RM[id].x, RM[id].y];
  c.save();
  for (const m of s.mv) { const mine = m.n == me(); if (!mine && !R.coming(m)) continue; if (!G.units(m.u.map((x, i) => lay[i == 3 ? 'air' : 'army'] ? x : 0))) continue; const a = xy(m.p[m.i]), b = xy(m.p[m.i + 1]), t = part(m.d0, m.d1); let [x, y] = lerp(a, b, t); if (G.fy && !m.drop) { const q = G.fy.at(m.p[m.i], m.p[m.i + 1], t, m.fly); x = v.sx(q[0]); y = v.sy(q[1]); }
    if (m.drop && !m.back && globalThis.BPV) { const q = lerp(a, b, 0), z = lerp(a, b, 1); y -= 4 * Math.hypot(q[0] - z[0], q[1] - z[1]) * .16 * t * (1 - t); } tag(c, v, x, y, mine ? R.army(m) : Math.max(s.day, m.d1), !mine || R.hostile(m)); }
  if (lay.navy && G.nv && s.nv) for (const f of s.nv.f) if (f.n == me() && f.p && G.nv.count(f)) { const a = SEAS[f.p[f.i]], b = SEAS[f.p[f.i + 1]]; tag(c, v, ...lerp([a[1], a[2]], [b[1], b[2]], part(f.d0, f.d1)), R.fleet(f)); }
  if (lay.army) for (const g of R.ships()) { const l = R.lane(g); if (l && l.a != l.b) tag(c, v, ...lerp(xy(l.a), xy(l.b), part(l.d0, l.d1)), Math.max(s.day, g.d), false, 1); }
  c.restore(); };
const tap = () => { if (U && !S().q.length && !S().over) U.go('moves'); };
// ---------- the list ----------
const what = x => x.k == 'a' ? (x.n == me() ? called(x) || units(x.u) : `${nm(x.n)}: ${units(x.u)}`) : x.k == 'f' ? x.f.name || G.nv.name && G.nv.name(x.f) || 'Fleet' : x.k == 'g' ? (x.n == me() ? `${units(x.u)} for ${the(x.b)}` : `${units(x.u)} from ${the(x.n)}`) : x.k == 'x' ? 'Expedition' : `Voyage of ${x.who}`;
const where = x => x.k == 'a' ? `${x.back ? 'Back to' : x.foe ? x.drop ? 'Jumps over' : 'Attacks' : x.drop ? 'Flies to' : 'To'} ${rn(x.to)}` : x.k == 'f' ? `To ${sea(x.to)}` : x.k == 'g' ? x.n == me() ? 'A gift of arms' : 'Arms for you' : x.k == 'x' ? `To ${G.ic.name(x.id)}` : 'Home again, if all goes well';
const row = x => { const a = x.k == 'x' ? 'farmap' : x.k == 'v' ? 'finds' : `argo:${x.k}:${x.id}`, n = called(x), sub = where(x) + (x.k == 'a' && x.n == me() && n ? `, ${units(x.u)}` : ''); return `<button data-a="${a}"><div style="display:flex;gap:10px;align-items:baseline"><span style="flex:1;min-width:0">${esc(cap(what(x)))}<small>${esc(sub)}</small></span><span style="text-align:right;flex:none;max-width:48%"><b class="${x.foe ? 'bad' : 'hi'}">${G.dateText(x.at)}</b><small>${R.left(x.at)}</small></span></div></button>`; };
const page = () => { const l = R.list(), mine = l.filter(x => x.n == me()), them = l.filter(x => x.n != me()), part = (t, l) => l.length ? `<h3 style="margin-top:14px">${t}</h3><div class="list">${l.map(row).join('')}</div>` : ''; return `${U.back()}<h2>On the move</h2><p class="sm dim">${l.length ? 'The next to arrive comes first. Tap one to see it on the map. Storms, mud and enemies can change the day.' : 'Nothing is on its way. Troops, fleets and arms for friends show up here, with the day they arrive.'}</p>${part('On their way to you', them)}${part(them.length ? 'Yours' : '', mine).replace('<h3 style="margin-top:14px"></h3>', '')}`; };
// In the region: who is on the way here.
const region = id => { const l = R.into(id); return l.length ? `<div class="card"><h3>On the way here</h3>${l.slice(0, 4).map(x => `<div class="row sm"><span>${esc(cap(what(x)))}</span><b class="${x.foe && x.n != me() ? 'bad' : 'hi'}" style="flex:none">${G.dateText(x.at)}</b></div>`).join('')}${l.length > 4 ? `<div class="btns">${U.btn(`All ${l.length}`, 'moves', 'flat')}</div>` : ''}</div>` : ''; };
// The list on the right of the PC screen.
const pc = line => { const l = R.list(); return l.slice(0, 5).map(x => line(x.k == 'x' ? 'farmap' : x.k == 'v' ? 'finds' : `argo:${x.k}:${x.id}`, x.k == 'a' ? called(x) || rn(x.to) : x.k == 'f' ? what(x) : x.k == 'g' ? `Arms ${x.n == me() ? 'for' : 'from'} ${the(x.n == me() ? x.b : x.n)}` : what(x), R.short(x.at), null, x.foe ? 'bad' : '')).concat(l.length > 5 ? [line('moves', `${l.length - 5} more`, '')] : []); };
const go = (k, id) => { const s = S(); let a, b, t; if (k == 'a') { const m = s.mv.find(m => m.id == id); if (!m) return U.render(); a = RM[m.p[m.i]]; b = RM[m.p[m.i + 1]]; t = (s.day - m.d0) / Math.max(1, m.d1 - m.d0); a = [a.x, a.y]; b = [b.x, b.y]; if (G.fy && !m.drop) a = b = G.fy.at(m.p[m.i], m.p[m.i + 1], Math.max(0, Math.min(1, t)), m.fly); }
  else if (k == 'f') { const f = s.nv.f.find(f => f.id == id); if (!f || !f.p) return U.render(); a = SEAS[f.p[f.i]].slice(1, 3); b = SEAS[f.p[f.i + 1]].slice(1, 3); t = (s.day - f.d0) / Math.max(1, f.d1 - f.d0); }
  else { const g = R.ships()[id], l = g && R.lane(g); if (!l) return U.render(); a = [RM[l.a].x, RM[l.a].y]; b = [RM[l.b].x, RM[l.b].y]; t = (s.day - l.d0) / Math.max(1, l.d1 - l.d0); }
  t = Math.max(0, Math.min(1, t)); MV.cam.x = a[0] + side(b[0] - a[0]) * t; MV.cam.y = a[1] + (b[1] - a[1]) * t; MV.cam.k = Math.max(MV.cam.k, 1.6); MV.panBy(0, 0); MV.dirty = true; };
(globalThis.SCREENS ||= []).push(u => { U = u; u.V.moves = page; u.A.moves = () => u.go('moves'); u.A.argo = go; });
(globalThis.SETS ||= []).push({ g: 'Video', t: 'Arrival days on the map', d: 'A small date under everything of yours that is on the move.', get: () => on, put: x => { on = !!+x; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {} MV.dirty = true; } });
(G.pages ||= []).push({ g: 'War', t: 'On the move', a: 'moves', w: 'arrive arrival eta when day date marching sailing travel troops army fleet delivery convoy shipment way', on: () => !!S() && G.isP(me()) });
return { map, tap, region, pc, get on() { return on; } };
})();
