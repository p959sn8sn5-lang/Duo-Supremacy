// The finished look of the map: mountains and sea floor, country names across their land, and the icons.
// mapview.js calls LK.under (sea), LK.over (relief) and LK.names while it draws the land picture, so none of this costs anything while the map moves.
'use strict';
globalThis.LK = (() => {
const A = globalThis.LAND_ART, pic = k => { const i = new Image(); i.onload = () => { i.ok = 1; n++; globalThis.MV && (MV.dirty = true); document.dispatchEvent(new Event('land')); }; i.src = A[k]; return i; };
let n = 0; const IM = A ? { relief: pic('relief'), sea: pic('sea'), rough: pic('rough') } : {}; const ok = k => IM[k] && IM[k].ok;
let all = null, rough = null;
// c: a canvas whose units are map units times 10. One call for each copy of the world that is in view.
const under = c => { if (!ok('sea')) return; c.imageSmoothingQuality = 'high'; c.drawImage(IM.sea, 0, 0, MAP.W * 10 + 12, MAP.H * 10); };
const over = (c, PATH, px, k) => { c.save(); c.globalCompositeOperation = 'hard-light'; c.imageSmoothingQuality = 'high';
  if (ok('relief')) { c.globalAlpha = .8; c.drawImage(IM.relief, 0, 0, MAP.W * 10, MAP.H * 10); }
  if (ok('rough') && k > 1.1) { all ||= (() => { const p = new Path2D(); for (const id in PATH) p.addPath(PATH[id]); return p; })(); rough ||= c.createPattern(IM.rough, 'repeat'); rough.setTransform(new DOMMatrix().scale(1.15)); c.globalAlpha = Math.min(.5, (k - 1.1) * .5); c.fillStyle = rough; c.fill(all); }
  c.restore(); };

// ---- country names ----
// A small picture of the world where each region has its own number tells which land lies under a letter.
const Q = .4, GW = Math.round(MAP.W * Q), GH = Math.round(MAP.H * Q), IDS = MAP.R.map(r => r.id); let grid = null; const cells = {}, memo = {}, small = new Set();
const makeGrid = PATH => { const s = document.createElement('canvas'); s.width = GW; s.height = GH; const c = s.getContext('2d', { willReadFrequently: true }); c.setTransform(Q / 10, 0, 0, Q / 10, 0, 0); IDS.forEach((id, i) => { c.fillStyle = `rgb(${i + 1},0,0)`; c.fill(PATH[id]); }); const d = c.getImageData(0, 0, GW, GH).data; grid = new Uint8Array(GW * GH); for (let i = 0; i < grid.length; i++) if (d[i * 4 + 3] > 250) { grid[i] = d[i * 4]; (cells[grid[i]] ||= []).push(i); } };
// The biggest place for a name of len letters on this land: [x, y, angle, height of a letter, map units]
const place = (ids, len) => { const key = ids.join() + len; if (key in memo) return memo[key]; const on = new Uint8Array(256), C = []; for (const id of ids) { const i = IDS.indexOf(id) + 1; on[i] = 1; const a = cells[i] || []; for (const q of a) C.push(q); } let best = null, top = 3 * Q; const step = Math.max(1, C.length / 70), wide = .78;
  for (let i = step / 2; i < C.length; i += step) { const q = C[i | 0], x = q % GW, y = q / GW | 0; for (const a of [0, -.17, .17, -.34, .34, -.5, .5]) { const co = Math.cos(a), si = Math.sin(a); for (;;) { const h = top * 1.12 * (1 + Math.abs(a) * .5), w = h * len * wide / 2; if (h > 60) break; let miss = 0, tot = 0; for (let u = -5; u <= 5; u++) for (const v of [-.5, 0, .5]) { const px = Math.round(x + co * w * u / 5 - si * h * v), py = Math.round(y + si * w * u / 5 + co * h * v); tot++; if (px < 0 || py < 0 || px >= GW || py >= GH || !on[grid[py * GW + px]]) miss++; } if (miss > tot * .1) break; top = h / (1 + Math.abs(a) * .5); best = [x / Q, y / Q, a, h / Q]; } } }
  return memo[key] = best; };
const lands = () => { const S = G.S, seen = new Set(), L = []; for (const r of MAP.R) { if (seen.has(r.id)) continue; const o = S.r[r.id].c, ids = [r.id]; seen.add(r.id); for (let i = 0; i < ids.length; i++) for (const b of G.RM[ids[i]].n) if (!seen.has(b) && S.r[b].c == o) { seen.add(b); ids.push(b); } if (o && o != 'XEN') L.push([o, ids.sort()]); } return L; };
const names = (c, PATH, sx, sy, k, W, H, mg) => { if (!grid) makeGrid(PATH); const near = k > 1.5, fade = near ? Math.max(0, .3 - (k - 1.5) * .22) : .5; small.clear(); if (fade < .05) return; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const main = {};
  for (const [o, ids] of lands().sort((a, b) => b[1].length - a[1].length)) { const t = (G.nm(o) || '').toUpperCase(), p = t && place(ids, t.length); if (!p) continue; const px = Math.min(near ? 46 : 38, p[3] * k), first = !main[o]; main[o] = 1; if (near && ids.length < 2) continue; if (first && px < 9.5) small.add(o); if (px < (first ? 9.5 : 15) || px * t.length > W * 1.5) continue; const x = sx(p[0]), y = sy(p[1]), w = px * t.length * .8 / 2; if (x < -mg - w || x > W + mg + w || y < -mg - 60 || y > H + mg + 60) continue;
    c.save(); c.translate(x, y); c.rotate(p[2]); c.font = `700 ${px.toFixed(1)}px "Barlow Condensed",sans-serif`; const ws = [...t].map(q => c.measureText(q).width), gap = px * .3, tot = ws.reduce((a, b) => a + b, 0) + gap * (t.length - 1); let u = -tot / 2; const at = []; for (const q of ws) { at.push(u + q / 2); u += q + gap; }
    c.globalAlpha = fade; c.strokeStyle = '#05090d'; c.lineWidth = Math.max(2, px * .13); [...t].forEach((q, i) => c.strokeText(q, at[i], 0)); c.globalAlpha = Math.min(1, fade * 1.6); c.fillStyle = '#f6efdf'; [...t].forEach((q, i) => c.fillText(q, at[i], 0)); c.restore(); }
};
// Is this place on the map under a button or a bar? Names stay clear of them. Looked up twice a second at most.
let rects = [], rt = 0; const hid = b => { const t = performance.now(); if (t - rt > 500) { rt = t; rects = [...document.querySelectorAll('#clock,#res,#zoom button,#bats:not([hidden]),#toasts div')].map(e => e.getBoundingClientRect()).filter(r => r.width); } return rects.some(r => b.l < r.right && b.l + b.w > r.left && b.t < r.bottom && b.t + b.h > r.top); };
// Names and owners that decide how the land picture looks.
const key = () => n + (MV.lay.names ? 'n' : '') + Object.keys(G.S.n).filter(x => G.S.n[x].nm).map(x => G.S.n[x].nm).join();

// ---- icons, one family: 24 by 24, two-point lines ----
const P = { play: '<path d="M7 4.500v15L19.500 12z" fill="currentColor" stroke-linejoin="round"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4" stroke-linecap="butt"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', home: '<path d="M4 11.500 12 4.500l8 7M6.500 10v9.500h11V10"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', back: '<path d="m14.500 5-7 7 7 7"/>', down: '<path d="m6 9.500 6 6 6-6"/>', up: '<path d="m6 14.500 6-6 6 6"/>', rank: '<path d="M9 20V5h6v15M3 20v-8h6M15 9.500h6V20M2 20h20"/>', eye: '<path d="M2 12q4.500-6.500 10-6.500T22 12q-4.500 6.500-10 6.500T2 12z"/><circle cx="12" cy="12" r="2.800"/>', layers: '<path d="m12 3.500 9 4.700-9 4.700-9-4.700zM3.500 12.500l8.500 4.400 8.500-4.400M3.500 16.500 12 21l8.500-4.500"/>',
  world: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500q4 3.500 4 8.500t-4 8.500q-4-3.500-4-8.500t4-8.500z"/>', nation: '<path d="M5 21V4M5 5q4-2 7.500 0T20 5v9q-4 2-7.500 0T5 14"/>', lab: '<path d="M9.500 3.500v6L4.500 18q-1 2.500 1.500 2.500h12q2.500 0 1.500-2.500l-5-8.500v-6M8 3.500h8M7.500 14.500h9"/>', navy: '<circle cx="12" cy="5" r="2"/><path d="M12 7v13.500M8 10.500h8M4 13.500q1 7 8 7t8-7"/>', politics: '<path d="M3.500 9.500 12 4l8.500 5.500zM5.500 12.500v5M10 12.500v5M14 12.500v5M18.500 12.500v5M3.500 20.500h17"/>', treaties: '<path d="M6 3.500h9l3.500 3.500v13.500H6zM9.500 9h5M9.500 12.500h5"/><path d="M9.500 17q1.500-2 2.500 0t2.500-.5"/>', history: '<path d="M12 6.500Q8.500 4 3.500 4.500v13.500Q8.500 17.500 12 20q3.500-2.500 8.500-2V4.500Q15.500 4 12 6.500zM12 6.500V20"/>' };
const icon = (k, s = 22) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const TABS = { world: 'world', home: 'nation', lab: 'lab', navy: 'navy', politics: 'politics', treaties: 'treaties', news: 'history' };
return { under, over, names, key, icon, TABS, IM, ok, small, hid };
})();
