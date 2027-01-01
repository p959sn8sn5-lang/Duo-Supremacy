// 3D unit models on the map. The pictures are in modelart.js (made once by tools/unit-models). They are drawn grey,
// painted in the country's colour the first time they are needed, and then kept, so moving the map only copies pictures.
// Hooks: mapview.js calls UM.on / armies / mover / fleet / sea, ui.js calls UM.unitPic / shipPic. Without this file the game uses plain shapes.
'use strict';
globalThis.UM = (() => {
const A = globalThis.MODEL_ART, ERA = ['36', '50', '2', '30', '99'], BASE = ['inf', 'tan', 'art', 'fig'], PAD = 6, K = 1 / (640 * A.k); // K turns "picture width" into a scale
// Strongest first: who stands in front of a mixed army.
const RANK = ['tan', 'bom', 'mis', 'fig', 'hel', 'art', 'ifv', 'dro', 'sco', 'mor', 'inf', 'sni'];
const FORM = { 1: [[0, 0, 1]], 2: [[-.17, -.1, .84], [.11, .04, 1]], 3: [[-.24, -.09, .8], [.19, -.15, .8], [0, .05, 1]] };
const SFORM = { 1: [[0, 0, 1]], 2: [[-.1, -.13, .72], [.05, .04, 1]], 3: [[-.2, -.13, .68], [.2, -.17, .68], [0, .05, 1]] };
let ready = false, spots = [], fights = {}, seas = {}; const img = new Image(); img.onload = () => { ready = true; globalThis.MV && (MV.dirty = true); document.dispatchEvent(new Event('models')); }; img.src = A.src;
const on = () => ready && MV.lay.model !== 0;
const era = () => { const t = G.te; if (t && t.era) return Math.max(0, Math.min(4, t.era() | 0)); const y = G.year(); return y < 1950 ? 0 : y < 1990 ? 1 : y < 2030 ? 2 : y < 2065 ? 3 : 4; };
// A power's own unit has its own picture (name starts with u). Until it exists, the ordinary unit it is like is shown.
const likeOf = t => ((globalThis.TYPES || {})[t] || (globalThis.SHIPS || {})[t] || {}).like, rank = t => { let i = RANK.indexOf(t); if (i < 0) i = RANK.indexOf(likeOf(t)) - .5; return i < -.5 ? 99 : i; };
const memo = {}; const key = (t, e = era()) => memo[t + e] ||= (() => { if (A.at['u' + t]) return 'u' + t; if (!ERA.some(x => A.at[x + t]) && likeOf(t)) return key(likeOf(t), e); for (let d = 0; d < 5; d++) for (const i of [e - d, e + d]) if (ERA[i] && A.at[ERA[i] + t]) return ERA[i] + t; return '36inf'; })();
// ---- paint ----
const SETS = new Map(); let fresh = 0; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const paint = (k, col, now) => {
  const id = k + col; let c = SETS.get(id); if (c) return c; if (!now && ++fresh > 14) { MV.dirty = true; return null; } // a few new ones per frame, so the map never stalls
  if (SETS.size > 620) SETS.delete(SETS.keys().next().value);
  const [x, y, w, h] = A.at[k], m = mk(w, h), q = m.getContext('2d'); q.fillStyle = MV.mix(MV.mix(col, '#ffffff', .42), '#cdbf9a', .1); q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(img, x, y + A.h, w, h, 0, 0, w, h);
  const a = mk(w, h), p = a.getContext('2d'); p.drawImage(img, x, y, w, h, 0, 0, w, h); p.globalCompositeOperation = 'multiply'; p.drawImage(m, 0, 0); p.globalCompositeOperation = 'destination-in'; p.drawImage(img, x, y, w, h, 0, 0, w, h);
  // a dark rim, so a unit stands out from land in the same colour
  c = mk(w + PAD * 2, h + PAD * 2); const o = c.getContext('2d'); o.shadowColor = '#04080b'; o.shadowBlur = 5; for (let i = 0; i < 3; i++) o.drawImage(a, PAD, PAD); o.shadowBlur = 0; o.drawImage(a, PAD, PAD); SETS.set(id, c); return c; };
const put = (c, k, col, x, y, w, flip) => { const m = paint(k, col); if (!m) return; const s = w * K, a = A.at[k]; if (flip) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(m, -(a[4] + PAD) * s, y - (a[5] + PAD) * s, m.width * s, m.height * s); c.restore(); } else c.drawImage(m, x - (a[4] + PAD) * s, y - (a[5] + PAD) * s, m.width * s, m.height * s); };
// ---- what stands on the map ----
const types = (n, u) => { const o = G.te && G.te.split ? G.te.split(n, u) : null; if (!o) return BASE.map((t, i) => [t, u[i]]).filter(x => x[1]); return Object.entries(o).filter(x => x[1]); };
// Up to three types, the strongest last so it is drawn in front.
const lead = (n, u) => types(n, u).sort((a, b) => rank(a[0]) - rank(b[0])).slice(0, 3).reverse();
const size = k => Math.max(42, Math.min(140, 66 * Math.sqrt(k))); // picture width in points; the model itself is a bit over half of it
const edge = n => n == G.S.me ? '#ffffff' : G.atWar(G.S.me, n) ? '#ff7a5c' : '#ffffff55', FONT = '700 14px "Barlow Condensed",sans-serif';
// The owner's plate: a number, or just a bar for a single unit.
const plate = (c, x, y, n, t, v) => { c.font = FONT; const one = t == 1, w = one ? 20 : Math.max(20, c.measureText(t).width + 10), h = one ? 5 : 16, l = x - w / 2; c.fillStyle = '#0008'; c.fillRect(l + 1, y + 1.5, w, h); c.fillStyle = one ? v.colOf(n) : v.mix(v.colOf(n), '#000000', .35); c.fillRect(l, y, w, h); c.strokeStyle = edge(n); c.lineWidth = n == G.S.me ? 1.6 : 1; c.strokeRect(l, y, w, h); if (!one) { c.fillStyle = n == G.S.me ? '#ffd48a' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + h / 2 + .5); } return { l, t: y, w, h }; };
const group = (c, x, y, w, n, L, v, flip, F = FORM) => { const f = F[L.length], col = v.colOf(n); L.forEach(([t], i) => put(c, key(t), col, x + f[i][0] * w * (flip ? -1 : 1), y + f[i][1] * w, w * f[i][2], flip)); };
const box = (x, y, w, m = 1) => ({ l: x - w * (.17 + .07 * m), t: y - w * (.2 + .03 * m), w: w * (.34 + .14 * m), h: w * (.28 + .03 * m) + 15 });
// Armies in regions, and both sides of each battle. o.has gets the regions with a model, so names move below the plate.
const armies = (c, v) => {
  fresh = 0; const { cam, sx, sy, RM, hit, boxes, onS, shown, okN } = v, S = G.S, me = S.me, W = size(cam.k), L = [];
  for (const r of MAP.R) { const x = sx(r.x), y = sy(r.y); if (!onS(x, y)) continue; const B = S.bat[r.id], R = S.r[r.id], fight = B && cam.k > 1; let j = 0;
    if (fight) { const a = B.att[0], u = [0, 0, 0, 0]; for (const q of B.att) q.u.forEach((z, i) => u[i] += z); const s = shown(u); if (G.units(s)) L.push({ id: r.id, x: x - W * .33, y: y + 6, n: a.n, u: s, p: 300 }); }
    for (const n of (G.sp ? G.sp.seen(r.id, Object.keys(R.st)) : Object.keys(R.st)).sort((a, b) => (b == me) - (a == me))) { const u = shown(R.st[n]); if (!G.units(u) || !okN(n) || n == 'XEN' && globalThis.OA || cam.k < 1 && !POWERS[n] && n != me) continue; L.push({ id: r.id, x: x + (fight ? W * (.33 + .42 * j) : j * W * .44), y: fight ? y + 6 : y, n, u, flip: fight, home: 1, p: (n == me ? 100 : POWERS[n] ? 20 : 0) + G.units(u) + (r.id == v.sel ? 500 : 0) + (fight ? 200 : 0) }); j++; } }
  L.sort((a, b) => b.p - a.p); const show = [], far = cam.k < 1.25;
  for (const i of L) { i.tot = G.units(i.u); i.l = lead(i.n, i.u); let ok = 0; if (far && !S.bat[i.id] && i.id != v.sel) { const m = show.find(o => o.n == i.n && o.w && !S.bat[o.id] && o.id != v.sel && Math.abs(o.x - i.x) < W * .62 && Math.abs(o.y - i.y) < W * .5); if (m) { m.tot += i.tot; i.u.forEach((q, j) => m.u[j] += q); m.l = lead(m.n, m.u); continue; } } for (const f of [1, .78, .6]) { if (W * f < 42 && f < 1) break; i.w = W * f; const b = box(i.x, i.y, i.w, i.l.length > 1 ? 1 : 0); if (!hit(b)) { boxes.push(b); ok = 1; break; } } if (!ok) { const b = { l: i.x - 11, t: i.y - 8, w: 22, h: 16 }; if (!hit(b)) { i.w = 0; boxes.push(b); ok = 1; } } if (ok) show.push(i); else if (i.n == me || cam.k > 1.5) { c.fillStyle = i.n == me ? '#f0b85a' : '#fff9'; c.beginPath(); c.arc(i.x, i.y, 3, 0, 7); c.fill(); } }
  show.sort((a, b) => a.y - b.y); for (const k in fights) delete fights[k]; for (const i of show) if (S.bat[i.id] && cam.k > 1) { const f = fights[i.id] ||= {}; if (i.home) { if (!f.d || G.atWar(i.n, S.bat[i.id].att[0].n)) f.d = i; } else f.a = i; }
  const BK = globalThis.BT && MV.lay.fx !== 0 ? BT.kick : () => 0;
  for (const i of show) if (i.w) { if (i.id == v.sel && i.n == me) { c.strokeStyle = '#f0b85a'; c.fillStyle = '#f0b85a2e'; c.lineWidth = 2; c.beginPath(); c.ellipse(i.x, i.y + 1, i.w * .32, i.w * .15, 0, 0, 7); c.fill(); c.stroke(); } group(c, i.x + (S.bat[i.id] ? BK(i.id, i.home, i.w) : 0), i.y, i.w, i.n, i.l, v, i.flip); if (i.home) v.has[i.id] = Math.max(v.has[i.id] || 0, i.w * .11 + (i.tot == 1 ? 17 : 27)); }
  for (const i of show) { const q = plate(c, i.x, i.w ? i.y + i.w * .11 : i.y - 8, i.n, i.tot == 1 && !i.w ? '1 ' : i.tot, v); if (i.home && S.cut && S.cut[i.n + i.id] != null) { const x = q.l + q.w + 2, y = q.t + 1; c.fillStyle = '#e2452f'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 12px Barlow,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', x, y + .5); } }
  spots = show.filter(i => i.w).map(i => ({ id: i.id, x: i.x, y: i.y, l: i.x - i.w * .2, t: i.y - i.w * .2, w: i.w * .4, h: i.w * .31 + (i.tot == 1 ? 5 : 16) })).reverse();
};
// A tap on a unit means its region, even where the model stands over the neighbour. A tap near a region's own middle stays with that region.
const tapAt = (x, y, r, near) => { if (!on() || r && near(r) < 16) return r; const s = spots.find(s => x > s.l && x < s.l + s.w && y > s.t && y < s.t + s.h); return s ? s.id : r; };
// Troops on the move. Over the sea they travel in a landing ship.
const mover = (c, x, y, n, u, dx, sea, v) => { const w = size(v.cam.k) * .85, tot = G.units(u), flip = dx < 0, boat = sea && u[0] + u[1] + u[2] > 0, L = boat ? null : lead(n, u); if (boat) put(c, key('am'), v.colOf(n), x, y, w * .85, flip); else group(c, x, y, w, n, L, v, flip); plate(c, x, y + w * .11, n, tot, v); return box(x, y, w, L && L.length > 1 ? 1 : 0); };
// Fleets: the three biggest kinds of ship, with the number of ships. s: {type: count}
const fleet = (c, x, y, n, s, cnt, v, flip, f = 1) => { const w = size(v.cam.k) * .95 * f, L = Object.keys(s).filter(k => s[k]).sort((a, b) => SHIPS[b].cost - SHIPS[a].cost).slice(0, 3).reverse().map(k => [k]); if (L.length) group(c, x, y, w, n, L, v, flip, SFORM); const q = plate(c, x, y + w * .11, n, cnt, v); return { l: Math.min(q.l, x - w * .3), t: y - w * .2, w: Math.max(q.w, w * .6), h: w * .31 + (cnt == 1 ? 6 : 17) }; };
// One plane of a country in the sky over a battle.
const PL = {}; const plane = (c, n, x, y, w, flip, v) => { const id = n + era() + (S0() / 60 | 0), t = PL[id] ||= (types(n, [0, 0, 0, 3]).find(q => !/mis|dro/.test(q[0])) || ['fig'])[0]; put(c, key(t), v.colOf(n), x, y, w, flip); }, S0 = () => G.S.day;
// Every fleet in one sea area, side by side. Returns the places to tap.
const sea = (c, x, y, show, v, z) => { const at = seas[z] = {}; const w = size(v.cam.k) * .95, out = [], per = w * .76; show.forEach(([n, o], i) => { const r = Math.floor(i / 3), m = Math.min(3, show.length - r * 3), px = x + (i % 3 - (m - 1) / 2) * per, py = y + w * .22 + 4 + r * w * .42; if (i && v.hit({ l: px - w * .2, t: py - w * .1, w: w * .4, h: w * .2 })) return; const hid = G.sp && !G.sp.seesSea(show.z, n), b = fleet(c, px, py, n, hid ? { dd: 1 } : o.s, hid ? '?' : o.k, v, n != G.S.me && G.atWar(G.S.me, n)); v.boxes.push(b); out.push(b); at[n] = { x: px, y: py, w }; }); return out; };
// ---- buildings: drawn into the land picture, so they cost nothing while the map moves ----
// Levels are in S.r[id].b. rail joins neighbours that both have it, wall follows borders with other countries, the rest stand on free ground.
const SHOW = ['silo', 'port', 'lab', 'air', 'plant', 'ref', 'fort', 'coast', 'aa', 'fuel'], NEW = () => era() > 1 ? 'n' : 'o', GRID = {};
let view = [], drawn = '', when = 0, later = 0;
const blv = (id, t) => ((G.sp ? G.sp.b(id) : G.S.r[id].b) || {})[t] || 0, sig = () => { let s = NEW(); for (const id of view) { const b = G.sp ? G.sp.b(id) : G.S.r[id].b; if (b) { s += id; for (const t in b) s += t + b[t]; } } return s; };
// Has something been built where we are looking? Asked before each drawing. The land is redrawn for it at most every 0.7 seconds.
const stale = () => { if (!ready || MV.lay.build === 0 || sig() == drawn) return false; const t = performance.now(); if (t - when > 700) return true; clearTimeout(later); later = setTimeout(() => { MV.dirty = true; }, 720); return false; };
const inside = (id, v) => GRID[id] ||= (() => { const b = v.BOX[id], o = [], n = 16, dx = (b[2] - b[0]) / n, dy = (b[3] - b[1]) / n, c = mk(1, 1).getContext('2d'), P = v.PATH[id], is = (x, y) => c.isPointInPath(P, x * 10, y * 10); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = b[0] + (i + .5) * dx, y = b[1] + (j + .5) * dy; if (is(x, y) && is(x - dx, y) && is(x + dx, y) && is(x, y + dy)) o.push([x, y]); } return o; })();
const land = (c, v) => {
  view = MAP.R.filter(r => v.seenAny(r.id)).map(r => r.id); drawn = sig(); when = performance.now(); if (!ready || MV.lay.build === 0) return;
  const S = G.S, { cam, RM, sx, sy } = v, k = cam.k, W = size(k), e = NEW(), px = 10 / k, D = (x, y, w, t, id) => { const q = paint(e + t, v.colOf(S.r[id].c), 1), s = w * K, a = A.at[e + t]; c.drawImage(q, x - (a[4] + PAD) * s, y - (a[5] + PAD) * s, q.width * s, q.height * s); };
  const flat = () => { const d = v.dpr; c.setTransform(d, 0, 0, d, d * v.mg, d * v.mg); }; c.lineCap = c.lineJoin = 'round';
  // railways
  flat(); const lone = new Set(); if (k > .7) { for (const id of view) { const l = blv(id, 'rail'); if (!l) continue; const a = RM[id]; let any = 0; for (const b of a.n) { const m = blv(b, 'rail'); if (!m) continue; any = 1; if (b < id && view.includes(b)) continue; const x1 = sx(a.x), y1 = sy(a.y); let dx = RM[b].x - a.x; if (dx > MAP.W / 2) dx -= MAP.W; if (dx < -MAP.W / 2) dx += MAP.W; const x2 = x1 + dx * k, y2 = sy(RM[b].y), w = Math.min(1.5, .7 + k * .18) * (1 + Math.min(l, m) * .06), go = (col, lw, dash) => { c.strokeStyle = col; c.lineWidth = lw * w; c.setLineDash(dash || []); c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + (y2 - y1) * .07, (y1 + y2) / 2 - dx * k * .07, x2, y2); c.stroke(); };
    c.lineCap = 'butt'; go('#05090dcc', 7); go(e == 'o' ? '#8a6a4c' : '#8fa0a6', 6, [1.6 * w, 2.6 * w]); go('#05090d', 3.6); go(e == 'o' ? '#c9ced0' : '#9fe4ff', 2.6); go('#39444a', 1); c.setLineDash([]); c.lineCap = 'round'; } if (!any) lone.add(id); } }
  // fortified borders
  const spots = []; for (const key in v.PAIR) { const [a, b] = key.split(','); if (S.r[a].c == S.r[b].c) continue; const la = blv(a, 'wall'), lb = blv(b, 'wall'), l = Math.max(la, lb); if (!l || !(view.includes(a) || view.includes(b))) continue; for (const i of v.shifts()) { v.at(c, i); const w = (.3 + .25 * Math.min(k, 2.4)) * (1 + l * .08); for (const [col, lw] of [['#05090d', 7], ['#8d9089', 5], ['#c9cac2', 2.2]]) { c.strokeStyle = col; c.lineWidth = lw * w * px; c.stroke(v.PAIR[key]); } }
    flat(); if (k > 1.2) for (const q of v.PAIR[key].seg) { const x = sx((+q[0] + +q[2]) / 20), y = sy((+q[1] + +q[3]) / 20); if (!spots.some(s => Math.hypot(s.x - x, s.y - y) < W * .5)) spots.push({ x, y, t: 'wall', w: W * .42, id: la >= lb ? a : b, l }); } }
  flat(); if (k > 1.25) for (const id of view) { const b = G.sp ? G.sp.b(id) : S.r[id].b; if (!b) continue; const L = SHOW.filter(t => b[t]).sort((p, q) => b[q] - b[p]); if (lone.has(id)) L.push('rail'); if (!L.length) continue;
    const max = k > 4.6 ? 11 : k > 3.3 ? 6 : 3, R = RM[id], cx = sx(R.x), cy = sy(R.y), got = [], free = (x, y) => Math.hypot(x - cx, (y - cy) * 1.15) > W * .43 && got.every(g => Math.hypot(x - g.x, (y - g.y) * 1.35) > W * .37), pick = l => { let best, bd = 1e9; for (const p of l) { const x = sx(p[0]), y = sy(p[1]); if (!free(x, y)) continue; const d = Math.hypot(x - cx, y - cy) + (y > cy ? W * .25 : 0); if (d < bd) bd = d, best = { x, y }; } return best; };
    for (const t of L.slice(0, max)) { const sea = (t == 'port' || t == 'coast') && v.COAST[id], p = sea && pick(sea) || pick(inside(id, v)) || (!got.length ? { x: cx - W * .3, y: cy - W * .16 } : 0); if (!p) continue; got.push(p); spots.push({ ...p, t, id, l: b[t], w: W * (.46 + .02 * b[t]), pip: 1 }); } }
  spots.sort((a, b) => a.y - b.y); for (const q of spots) { D(q.x, q.y, q.w, q.t, q.id); if (q.pip && k > 3) for (let i = 0; i < q.l; i++) { c.fillStyle = '#05090d'; c.fillRect(q.x + (i - q.l / 2) * 6 - .5, q.y + q.w * .2 - .5, 5, 5); c.fillStyle = '#f0b85a'; c.fillRect(q.x + (i - q.l / 2) * 6 + .5, q.y + q.w * .2 + .5, 3, 3); } }
};
// ---- small pictures for lists ----
const PIC = {}; const pic = (k, w, h, cls = '', any) => { if (any ? !ready : !on()) return ''; const n = G.S && G.S.me, id = k + n; if (!PIC[id]) { const m = paint(k, n ? MV.colOf(n) : '#8b9a7a', 1), c = mk(132, 84), q = c.getContext('2d'), s = Math.min(132 / m.width, 84 / m.height); q.imageSmoothingQuality = 'high'; q.drawImage(m, (132 - m.width * s) / 2, (84 - m.height * s) / 2, m.width * s, m.height * s); PIC[id] = c.toDataURL(); } return `<img class="${cls}" src="${PIC[id]}" width="${w}" height="${h}" alt="" style="flex:none;object-fit:contain;vertical-align:middle;width:${w}px;height:${h}px;margin-right:6px">`; };
const unitPic = i => i < 4 ? pic(key(BASE[i]), 38, 24) : '', typePic = (t, w = 44) => pic(key(t), w, w * .64), shipPic = (k, w = 40) => pic(key(k), w * 1.15, w * .6);
const buildPic = (t, w = 44) => A.at[NEW() + t] ? pic(NEW() + t, w, w * .64, '', 1) : '';
return { stand: (...a) => { fresh = 0; put(...a); }, on, fights, seas, plane, land, stale, buildPic, tapAt, armies, mover, fleet, sea, unitPic, typePic, shipPic, key, size, era, img, n: () => SETS.size };
})();
