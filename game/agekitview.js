// Shared by the screens of the world and ages parts: pictures, small lines that lead to a page, and a place where a part can bring its screens (SCREENS, called at the end of ui.js). No rules in here.
'use strict';
globalThis.SCREENS ||= []; globalThis.MAPMODES ||= {};
globalThis.AK = (() => {
const n1 = v => Math.round(v * 10) / 10, C = (x, y, r, f, o = 1) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${f}"${o < 1 ? ` opacity="${n1(o)}"` : ''}/>`, R = (x, y, w, h, f, e = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${f}" ${e}/>`, P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`, L = (d, s, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, Math.abs(Math.sin(i * 12.9898 + 4) * 43758.5453) % 1, Math.abs(Math.sin(i * 78.233 + 1) * 12543.123) % 1)).join(''), sky = (a, b) => `<defs><linearGradient id="SKY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${R(0, 0, 320, 120, 'url(#SKY)')}`, stars = n => many(n, (i, a, b) => C(a * 320, b * 74, .6 + a * b, '#fff', .4 + b * .6));
const man = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})">${C(0, -25, 4.5, '#e9c3a0')}${P('M-5-19h10l2 12H-7z', f)}${L('M-3-7-4 0M3-7l1 7', f, 3)}</g>`;
// A page that stands on the picture shelf of oddart.js can be shown above any card: art: 'name'.
const art = o => { if (globalThis.OA) Object.assign(OA.A, o); }, banner = (k, cls) => globalThis.OA ? OA.banner(k, cls) : '';
let U = null; const line = (a, t, s, bad) => `<button class="fold" data-a="${a}"><b>${t}</b><span class="sm ${bad ? 'bad' : 'dim'}">${s} ›</span></button>`;
// Puts something in front of the first card of a page, or at its end.
const before = (h, x) => { const i = h.search(/<button class="fold|<div class="card|<div class="list/); return i < 0 ? h + x : h.slice(0, i) + x + h.slice(i); }, wrap = (V, k, f) => { const v = V[k]; if (v) V[k] = a => f(v(a), a || {}); };
const seg = (o, on, act, no = () => '') => `<div class="seg" style="margin:8px 0 6px">${Object.keys(o).map(k => U.btn(o[k].t, act + k, on == k ? 'on' : '', on != k && no(k))).join('')}</div>`;
SCREENS.push(u => { U = u; });
return { C, R, P, L, many, sky, stars, man, art, banner, line, before, wrap, seg };
})();
