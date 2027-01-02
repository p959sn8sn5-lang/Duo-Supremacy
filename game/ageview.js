// The looks of an age. SKIN: what the panels are made of, from bronze and parchment to steel and glass. MT: the map as people of the age drew it, more exact with each century.
// Nothing here changes a rule or a save. cmdart.js asks SKIN for the colours of the metal, styleview.js asks MT for the map style "As your age drew it".
'use strict';
globalThis.SKIN = (() => {
// until: last year. mood: which of the three old moods it belongs to. h, s, l: the metal. edge, hi, lo, ink, dim as in cmdart.js.
const L = [
  { k: 'bronze', t: 'Bronze and parchment', until: 500, h: 30, s: .7, l: .96, edge: '#a8743a', hi: '#edb95a', lo: '#b3803a', ink: '#f6ecd6', dim: '#cdb994' },
  { k: 'oak', t: 'Oak and iron', until: 1450, h: 20, s: .62, l: .94, edge: '#8b8175', hi: '#e2b25c', lo: '#a97c38', ink: '#f1e8da', dim: '#c6b8a4' },
  { k: 'gilt', t: 'Mahogany and gold', until: 1789, h: 8, s: .66, l: .93, edge: '#b8924a', hi: '#f0c668', lo: '#b88a3a', ink: '#f7eddc', dim: '#d2bba4' },
  { k: 'rivet', t: 'Cast iron and brass', until: 1913, h: 150, s: .2, l: .9, edge: '#a5803e', hi: '#ecb452', lo: '#b28134', ink: '#eeece0', dim: '#bcbfae' },
  { k: 'steel', t: 'Steel', until: 1949, h: 72, s: .2, l: .98, edge: '#85734a', hi: '#e6b650', lo: '#b98a30', ink: '#eeece2', dim: '#bdbba9' },
  { k: 'slate', t: 'Painted metal', until: 1989, h: 208, s: .3, l: .96, edge: '#66788a', hi: '#efb64a', lo: '#bd8527', ink: '#eef2f5', dim: '#b0bcc6' },
  { k: 'screen', t: 'Dark screens', until: 2034, h: 222, s: .34, l: .84, edge: '#5a6f95', hi: '#f2bb52', lo: '#bd8527', ink: '#eff3fa', dim: '#aebad0' },
  { k: 'glass', t: 'Glass', until: 1e9, h: 196, s: .6, l: .88, edge: '#62b4cc', hi: '#ffcb6b', lo: '#c08f35', ink: '#f2fbff', dim: '#b2d0da' }];
const root = document.documentElement; let pick = 'auto'; try { const k = localStorage.getItem('duo-skin'); if (L.some(x => x.k == k)) pick = k; } catch {}
const year = () => { try { if (G.S) return G.cy(); } catch {} return null; }, now = () => { if (pick != 'auto') return L.find(x => x.k == pick); const y = year(); return y == null ? L[4] : L.find(x => y <= x.until); };
// ---------- what is worked into the frames ----------
const url = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`, svg = (w, h, b) => url(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`), wave = (d, c, w = 1.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const BAND = {
  bronze: [26, 34, wave('M0 25h20V10H7v9h6v-4', '#f2c77a66', 2) + wave('M20 25h6', '#f2c77a66', 2)],
  oak: [64, 34, wave('M0 9c20-3 40 3 64 0M0 18c24 4 38-4 64 0M0 27c18-3 44 3 64 0', '#0005', 1.2) + '<circle cx="32" cy="17" r="3.6" fill="#a39a8d"/><circle cx="31" cy="16" r="1.3" fill="#e6dfd4"/>'],
  gilt: [44, 34, wave('M0 17c8-13 16-13 22 0s14 13 22 0M0 17c8 13 16 13 22 0s14-13 22 0', '#f0cc7a59', 1.6) + '<circle cx="22" cy="17" r="2.2" fill="#f0cc7a99"/>'],
  rivet: [26, 34, '<circle cx="13" cy="6" r="2.3" fill="#0009"/><circle cx="12.4" cy="5.4" r="1.8" fill="#c9a25e"/><circle cx="13" cy="28" r="2.3" fill="#0009"/><circle cx="12.4" cy="27.4" r="1.8" fill="#c9a25e"/>'],
  glass: [8, 34, '<path d="M0 0h1v34H0z" fill="#aef1ff14"/>'],
  screen: [4, 4, '<path d="M0 0h4v1H0z" fill="#9fc0ff0d"/>'] };
const css = document.createElement('style'); globalThis.CA && CA.own.add(css);
const fade = 'linear-gradient(90deg,#000 0,#000c 26%,#0000 38%,#0000 62%,#000c 74%,#000)';
css.textContent = `.desk.pc #dhead{position:relative;isolation:isolate}${Object.entries(BAND).map(([k, [w, h, b]]) => `.desk.pc[data-skin=${k}] #dhead:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:${svg(w, h, b)} 0 0/${w}px ${h}px repeat-x;-webkit-mask:${fade};mask:${fade}}`).join('')}
.desk.pc[data-skin=screen] #dhead:before{background-repeat:repeat;-webkit-mask:none;mask:none}
.desk.pc:is([data-skin=bronze],[data-skin=oak],[data-skin=gilt]) #app #panel{border-width:3px;border-style:ridge}
.desk.pc[data-skin=bronze] :is(#view,#start) .card{background:linear-gradient(#e8cf9a17,#e8cf9a0a),linear-gradient(#0005,#0003)}
.desk.pc[data-skin=rivet] #app #panel{border-width:3px;border-style:double}
.desk.pc[data-skin=screen]{--plate:linear-gradient(var(--m3),var(--m2))}.desk.pc[data-skin=screen] #app #panel{border-width:1px}
.desk.pc[data-skin=glass]{--plate:linear-gradient(#bff1ff26,#bff1ff12);--rim:inset 0 1px 0 #d8f8ff59,inset 0 0 0 1px #9fe6ff2b,0 0 0 1px #0008}
.desk.pc[data-skin=glass] #app #panel{border-width:1px;background:linear-gradient(115deg,#bdf1ff1f,#bdf1ff05 30%,#bdf1ff12 31%,#0000 62%),linear-gradient(color-mix(in srgb,var(--m2) 88%,#0000),color-mix(in srgb,var(--m0) 90%,#0000));box-shadow:0 0 0 1px #0009,inset 0 0 0 1px #d0f7ff29,0 0 22px #58cbe82e,0 10px 34px #000c}
.desk.pc[data-skin=glass] :is(#dtop,#dnav,#cflag,#dcorner){background:linear-gradient(#bdf1ff1a,#bdf1ff05),color-mix(in srgb,var(--m1) 92%,#0000)}
.desk.pc[data-skin=glass] #dhead{background:linear-gradient(#bdf1ff33,#bdf1ff12)}`;
document.head.append(css);
addEventListener('load', () => { globalThis.CA && CA.own.add(css); document.head.append(css); });
const key = () => now().k, mood = () => now(); let put = ''; const mark = () => { const k = key(); if (k != put) { put = k; root.dataset.skin = k; } }; mark(); setInterval(mark, 1000);
const set = k => { pick = L.some(x => x.k == k) ? k : 'auto'; try { localStorage.setItem('duo-skin', pick); } catch {} mark(); globalThis.CA && CA.heed(); MV.dirty = true; };
(globalThis.SETS ||= []).push({ g: 'Video', t: 'Panels', d: 'What windows and bars are made of. They follow the age you live in, or stay as you choose.', o: [['auto', 'Follow the age'], ...L.map(x => [x.k, x.t])], get: () => pick, put: set, std: 'auto', on: () => true });
return { L, key, mood, set, get pick() { return pick; } };
})();

globalThis.MT = (() => {
const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, TAU = 6.2832, MW = () => MAP.W * 10, MH = () => MAP.H * 10;
// blob: how far the coast is rounded off, in tenths of a map unit. It gets smaller as maps get better.
const ERA = [
  { k: 'pap', until: 500, n: 'A papyrus map, drawn from the tales of sailors.', sea: '#cdb27a', land: '#e3cd97', line: '#6b43241f', border: [['#7a2f1c', 2.2]], own: '#8a1f12', ink: ['#4a2412', '#ecd9a6'], relief: 0, blob: 62, wash: .5, paper: '#d9bf88', pen: '#5a3216', wave: '#7d5a2e' },
  { k: 'ill', until: 1450, n: 'A painted map from a monastery, with gold and blue water.', sea: '#3f6f86', land: '#ecdcae', line: '#5b3a1f2e', border: [['#f0d68a', 3.4], ['#8a2a20', 1.5]], own: '#8a1f12', ink: ['#4a1d14', '#f3e3b6'], relief: 0, blob: 44, wash: .42, paper: '#ecdcae', pen: '#2c1c10', wave: '#a9d0d6' },
  { k: 'sail', until: 1750, n: 'A sailor’s chart with compass lines. The coasts get better.', sea: '#dccb9f', land: '#ead9ae', line: '#5b3f2355', border: [['#e9dbb6', 4.2], ['#6a3a1c', 1.7]], own: '#3a1d0c', ink: ['#3a2413', '#eadcb8'], relief: .25, blob: 22, wash: .45, paper: '#e6d6ae', pen: '#4a2f16', wave: '#8a6a3a' },
  { k: 'atl', until: 1913, n: 'A school atlas with soft colours and a measured grid.', sea: '#c9dbdc', land: '#f3ead2', line: '#4a463a66', border: [['#ffffffb0', 4.6], ['#7d3f4a', 1.6]], own: '#4a2a2f', ink: ['#33302a', '#f6f0df'], relief: .26, blob: 8, wash: .36, paper: '#f3ead2', pen: '#3f5f6a', wave: '#6f949c' },
  { k: 'war', until: 1949, n: 'The table of a war room.' },
  { k: 'grd', until: 1989, n: 'A printed staff map, measured from the air.', sea: '#a9bcc0', land: '#d3d2b8', line: '#3c443f88', border: [['#e9e7d2', 4.4], ['#2e3a35', 1.7]], own: '#1f2b27', ink: ['#232a26', '#e8e6d0'], relief: .66, blob: 0, wash: .52, paper: '#c9c8a4', pen: '#50686c', wave: '#5d777b' },
  { k: 'sat', until: 2034, n: 'Photographed from space.' },
  { k: 'hol', until: 1e9, n: 'A map of light, measured to the centimeter.', sea: '#03121c', land: '#0c3442', line: '#5fe3ff70', border: [['#03121c', 4.6], ['#9df1ff', 1.5]], own: '#ffe3a0', ink: ['#dffaff', '#021019'], relief: .42, blob: 0, wash: .6, paper: '#06202c', pen: '#4fd8f5', wave: '#1d6f86' }];
const by = Object.fromEntries(ERA.map(e => [e.k, e])), era = () => { const k = globalThis.MS && MS.cur; if (k && by[k]) return by[k]; let y = 1936; try { if (G.S) y = G.cy(); } catch {} return ERA.find(e => y <= e.until); }, of = () => { let y = 1936; try { if (G.S) y = G.cy(); } catch {} return ERA.find(e => y <= e.until).k; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// ---------- water and paper, drawn once and repeated ----------
const TILE = {}, tile = (c, k) => TILE[k] ||= (() => { const E = by[k], n = 256, s = mk(n, n), q = s.getContext('2d'); let i = 7; const r = () => (i = i * 16807 % 2147483647) / 2147483647; q.fillStyle = E.sea; q.fillRect(0, 0, n, n); q.lineCap = 'round';
  if (k == 'hol') { q.strokeStyle = '#37c8e81f'; q.lineWidth = 1; q.beginPath(); for (let a = 0; a <= n; a += 32) { q.moveTo(a + .5, 0); q.lineTo(a + .5, n); q.moveTo(0, a + .5); q.lineTo(n, a + .5); } q.stroke(); return c.createPattern(s, 'repeat'); }
  if (k != 'atl' && k != 'grd') for (let j = 0; j < 420; j++) { const x = r() * n, y = r() * n, a = r() * 3, l = 2 + r() * 7; q.strokeStyle = r() < .6 ? '#5a3a1420' : '#fff3cf24'; q.lineWidth = .8; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); }
  if (k == 'pap' || k == 'ill') { q.strokeStyle = E.wave + (k == 'ill' ? '66' : '55'); q.lineWidth = 1.5; for (let y = 16; y < n; y += 32) for (let x = (y / 32 | 0) % 2 * 32; x < n; x += 64) { q.beginPath(); q.moveTo(x + 6, y); q.quadraticCurveTo(x + 13, y - 8, x + 20, y); q.quadraticCurveTo(x + 27, y + 7, x + 34, y); q.stroke(); } }
  return c.createPattern(s, 'repeat'); })();
// ---------- hills and trees in ink, where the land has them ----------
const pen = mk(8, 8).getContext('2d'), SPOT = {}; (G.onMap ||= []).push(() => { for (const k in SPOT) delete SPOT[k]; });
const HILL = { mountain: [1, 8], hills: [0, 6], forest: [2, 8], jungle: [3, 8], desert: [4, 5] }, spots = r => SPOT[r.id] ||= (() => { const t = HILL[r.t]; if (!t) return []; const b = MV.shapes.BOX[r.id], P = MV.shapes.PATH[r.id], o = []; let s = 0; for (const c of r.id) s = s * 31 + c.charCodeAt(0); const many = Math.min(26, t[1] + (b[2] - b[0]) * (b[3] - b[1]) / 900); for (let i = 0; i < 160 && o.length < many; i++) { const x = b[0] + hash(s, i) * (b[2] - b[0]), y = b[1] + hash(i, s + 3) * (b[3] - b[1]); if (Math.abs(x - r.x) < 16 && Math.abs(y - r.y) < 12 || o.some(p => Math.hypot(p[0] - x, p[1] - y) < 9)) continue; if ([[-5, 2], [5, 2], [0, -6]].every(e => pen.isPointInPath(P, (x + e[0]) * 10, (y + e[1]) * 10))) o.push([x, y, hash(i, 9)]); } return o.sort((a, b) => a[1] - b[1]); })();
const glyph = (c, k, x, y, z) => { if (k < 2) { const h = (k ? 62 : 34) * z, w = (k ? 46 : 44) * z; c.moveTo(x - w, y); if (k) { c.lineTo(x - w * .1, y - h); c.lineTo(x + w, y); c.moveTo(x - w * .1, y - h); c.lineTo(x + w * .18, y - h * .25); c.moveTo(x + w * .12, y - h * .78); c.lineTo(x + w * .42, y - h * .12); } else { c.quadraticCurveTo(x, y - h * 2, x + w, y); c.moveTo(x + w * .2, y - h * .8); c.quadraticCurveTo(x + w * .55, y - h * .5, x + w * .5, y - h * .1); } } else if (k == 4) { c.moveTo(x - 40 * z, y); c.quadraticCurveTo(x - 14 * z, y - 26 * z, x + 8 * z, y - 2 * z); c.quadraticCurveTo(x + 30 * z, y - 18 * z, x + 48 * z, y); } else { c.moveTo(x, y); c.lineTo(x, y - 16 * z); c.moveTo(x + 15 * z, y - 30 * z); c.ellipse(x, y - 30 * z, 15 * z, (k == 2 ? 20 : 13) * z, 0, 0, TAU); } };
// A compass with its lines, and the grid of later maps.
const ROSE = [[.2, .62], [.47, .8], [.88, .34], [.66, .2]], rhumb = (c, E, px) => { c.lineWidth = 1 * px; c.strokeStyle = '#8a4a2a30'; c.beginPath(); for (const [x, y] of ROSE) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.moveTo(x * MW(), y * MH()); c.lineTo(x * MW() + Math.cos(a) * 9000, y * MH() + Math.sin(a) * 9000); } c.stroke(); };
const rose = (c, x, y, r, E) => { c.save(); c.translate(x, y); c.lineWidth = r * .03; c.strokeStyle = E.pen; for (const q of [1, .82]) { c.beginPath(); c.arc(0, 0, r * .62 * q, 0, TAU); c.stroke(); } for (let i = 0; i < 16; i++) { const l = i % 4 == 0 ? 1 : i % 2 == 0 ? .7 : .45, a = i / 16 * TAU - TAU / 4, w = .17 * l; for (const s of [-1, 1]) { c.fillStyle = s < 0 ? (i % 4 ? '#a5552e' : '#8a2a1c') : '#f1e2b8'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l); c.lineTo(Math.cos(a + s * .39) * r * w, Math.sin(a + s * .39) * r * w); c.closePath(); c.fill(); c.stroke(); } } c.restore(); };
const beast = (c, x, y, z, E) => { c.save(); c.translate(x, y); c.scale(z, z); c.strokeStyle = E.k == 'ill' ? '#e8dca8' : E.pen; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-120, 10); c.quadraticCurveTo(-120, -60, -84, -60); c.quadraticCurveTo(-50, -56, -56, 10); c.moveTo(-30, 10); c.quadraticCurveTo(-4, -74, 24, 10); c.moveTo(48, 10); c.quadraticCurveTo(68, -46, 90, 10); c.moveTo(110, 8); c.lineTo(132, -24); c.lineTo(138, 4); c.moveTo(-120, -50); c.lineTo(-144, -44); c.moveTo(-102, -62); c.lineTo(-96, -76); c.stroke(); c.restore(); };
const grid = (c, px, col, w) => { c.strokeStyle = col; c.lineWidth = w * px; c.beginPath(); for (let i = 0; i <= 36; i++) { const x = i / 36 * MW(); c.moveTo(x, 0); c.lineTo(x, MH()); } for (let y = 0; y <= 18; y++) { const v = y / 18 * MH(); c.moveTo(0, v); c.lineTo(MW(), v); } c.stroke(); };
const under = (c, ids, px) => { const E = era(), k = E.k, p = tile(c, k); p.setTransform(new DOMMatrix().scale(k == 'hol' ? 6 : 5)); c.fillStyle = p; c.fillRect(0, 0, MW() + 12, MH()); c.save(); c.lineJoin = c.lineCap = 'round';
  if (k == 'sail') rhumb(c, E, px); if (k == 'atl' || k == 'grd') grid(c, px, E.pen + '30', .9);
  const b = E.blob, ring = (w, col) => { c.strokeStyle = col; c.lineWidth = w; for (const q of ids) c.stroke(q); };
  if (k == 'atl') for (const [w, a] of [[16, '26'], [10, '38'], [5, '4d']]) ring(b + w * Math.max(6, px), '#4f8f9f' + a); else if (k == 'grd') for (const [w, a] of [[14, '20'], [7, '33']]) ring(w * Math.max(6, px), '#3f6a74' + a); else if (k == 'hol') for (const [w, a] of [[16, '18'], [9, '2e'], [4.5, '80']]) ring(w * Math.max(4, px), '#35cdf0' + a);
  else { ring(b + 8 * px + 26, E.wave + '3d'); ring(b + 5.2 * px, E.pen + '4d'); }
  if (b) { ring(b + 2.6 * px, E.pen); ring(b, E.land); }
  c.fillStyle = E.land; for (const q of ids) c.fill(q);
  if (k == 'sail' || k == 'ill') rose(c, .31 * MW(), .7 * MH(), 330, E), rose(c, .71 * MW(), .72 * MH(), 250, E); if (b > 20) for (const [x, y, z] of [[.245, .42, 1.5], [.12, .66, 1.9], [.55, .84, 1.7], [.93, .6, 1.5]]) beast(c, x * MW(), y * MH(), z, E); c.restore(); return true; };
const tint = f => { const E = era(); return MV.mix(f, E.paper, k0(E)); }, k0 = E => MV.mode == 'own' ? E.wash : E.wash * .55;
const over = (c, PATH, px, seen) => { const E = era(); if (E.relief) LK.over(c, PATH, px, MV.cam.k, seen, E.relief); if (E.blob > 20) { c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = E.pen + 'b0'; c.lineWidth = Math.max(4.5, .9 * px); c.beginPath(); for (const r of MAP.R) { const t = HILL[r.t]; if (!t || !seen(r.id)) continue; for (const [x, y, v] of spots(r)) glyph(c, t[0], x * 10, y * 10, .85 + v * .4); } c.stroke(); c.restore(); } };
const own = k => !!by[k] && !!by[k].sea; // war and sat are painted by styleview.js
return { of, era, by, own, under, tint, over };
})();
