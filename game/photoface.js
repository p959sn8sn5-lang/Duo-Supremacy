// Realistic portraits. Takes the place of the drawn faces in portrait.js, which stay as the picture shown until the files have arrived, or without internet.
// Every face is an invented person, painted once (see /mnt/project-files/portraits/README.md) and kept in art/face*.js as { id: [at about 42, at about 70, some also at about 21] }. Ages in between are a blend of the two.
// The faces used in a campaign are kept in G.S.pf, so a ruler keeps the same face for life and two rulers rarely share one.
'use strict';
if (globalThis.FACE && globalThis.document) {
const drawn = FACE.svg, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), url = new Map(), wait = new Map(), MEMO = new Map();
// set: [file, global]. The key is the first letter of every id in it.
const SETS = { a: ['facea', 'FACE_A'], m: ['facem', 'FACE_M'], r: ['facer', 'FACE_R'], 1: ['face1', 'FACE_1'], 2: ['face2', 'FACE_2'], 3: ['face3', 'FACE_3'], k: ['facek', 'FACE_K'], h: ['faceh', 'FACE_H'] };
const HERE = '12ah'; /* sets in art/, filled in by install.js */ let blobs = true; const ask = {}, have = s => globalThis[SETS[s][1]] || (ask[s] ||= ART.get(SETS[s][0]).then(swap), null);
const src = (id, i) => { const k = id + i; if (!url.has(k)) { const b = atob(globalThis[SETS[id[0]][1]][id][i]), a = new Uint8Array(b.length); for (let j = 0; j < a.length; j++) a[j] = b.charCodeAt(j); const u = blobs ? URL.createObjectURL(new Blob([a], { type: 'image/avif' })) : 'data:image/avif;base64,' + globalThis[SETS[id[0]][1]][id][i], im = new Image(); im.onerror = () => { if (blobs && u[0] == 'b') { blobs = false; url.clear(); } }; im.src = u; url.set(k, [u, im]); } return url.get(k)[0]; }; // the Image is kept, so that the browser does not unpack it again on every redraw
const OLDFAM = { pale: ['celt', 'nord'], south: ['lat', 'hel'], east: ['han', 'yam'], brown: ['prs', 'pun'], deep: ['nil'] };
// ids by set, people and kind, such as 'a_lat_k': ['a_lat_k0', ...]
const list = s => { const g = globalThis[SETS[s][1]]; if (!MEMO.has(s)) { const m = {}; for (const id in g) (m[id.replace(/\d+$/, '')] ||= []).push(id); MEMO.set(s, m); } return MEMO.get(s); };
const eraOf = y => y < 500 ? 'a' : y < 1450 ? 'm' : y < 1800 ? 'r' : y < 1960 ? '1' : y <= 2035 ? '2' : '3';
const kindOf = (o, old) => o.sea ? 'n' : o.mil ? o.f ? old ? 'f' : 'q' : old ? 'g' : 'h' : o.f ? 'f' : o.bare ? 'c' : o.gov == 'mon' ? 'k' : old ? o.gov == 'aut' ? 'g' : 'c' : /aut|com|fas/.test(o.gov) && o.s % 100 < 62 ? 'u' : 'c';
const hash = t => { let h = 7; for (const c of t) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return (h ^ h >>> 12) >>> 0; };
// what to look for, best first. Each: [set, name]
const want = o => { if (o.kid) return !HERE.includes('k') ? [] : [['k', `k_${o.year < 1800 ? 'o' : 'n'}${o.look}_${o.f ? 'f' : 'm'}${o.age < 8 ? 4 : 12}`]];
  const e = eraOf(o.year), old = /[amr]/.test(e), k = kindOf(o, old), ks = { n: old ? ['g'] : ['n', 'h'], q: ['q', 'f'], u: ['u', 'c'], k: ['k', 'c'] }[k] || [k], L = [];
  if (old) { const fam = o.fam && /^(lat|hel|pun|prs|egy|skt|han|celt|nord|step|nil|yam|isl|mes|nam|sah)$/.test(o.fam) ? o.fam : OLDFAM[o.look][o.s % OLDFAM[o.look].length]; for (const s of e == 'a' ? ['a'] : e == 'm' ? ['m', 'a'] : ['r', 'm', 'a']) for (const q of ks) L.push([s, `${s}_${fam}_${q}`]); }
  else for (const s of e == '3' && !HERE.includes('3') ? ['2'] : [e]) for (const q of ks) L.push([s, `${s}_${o.look}_${q}`]); return L.filter(x => HERE.includes(x[0])); };
// The faces shown while you choose a country. The new campaign starts with the same ones.
const SHOWN = {}, choosing = () => { const e = document.getElementById('start'); return !!e && !e.hidden; };
// null: no picture for this person, undefined: on its way
const find = o => { if (o.hat) { if (!HERE.includes('h')) return null; const g = have('h'), id = `h_${o.look}_${o.f ? 'f' : 'm'}${o.hat}`; return g ? g[id] ? id + '>' : null : undefined; } const S = globalThis.G && G.S, key = o.s + '|' + (o.kid ? 'k' + (o.age < 8) : kindOf(o, o.year < 1800)), P = choosing() ? SHOWN : S && S.n ? S.pf ||= {} : SHOWN, was = P && P[key];
  if (was && HERE.includes(was[0])) { const g = have(was[0]); if (!g) return; if (g[was.slice(0, -1)]) return was; }
  let A; for (const [s, n] of want(o)) { if (!have(s)) return; A = list(s)[n]; if (A) break; } if (!A) return null;
  const C = A.flatMap(id => [id + '<', id + '>']), h = hash(key); if (o.kid) return C[h % C.length]; if (P != SHOWN && SHOWN[key] && C.includes(SHOWN[key])) return P[key] = SHOWN[key];
  // the face used least and longest ago, a mirrored copy of a used face counts as half used
  const all = Object.values(P).slice(-240), n = {}; all.forEach((v, i) => { const id = v.slice(0, -1); n[v] = (n[v] || 0) + 2 + i / 300; n[id] = (n[id] || 0) + 1; });
  let b = null, bv = 1e9; C.forEach((v, i) => { const c = (n[v] || 0) + (n[v.slice(0, -1)] || 0) + ((i * 7919 + h) % 997) / 9970; if (c < bv) { bv = c; b = v; } });
  P[key] = b; const ks = Object.keys(P); if (ks.length > 600) for (const k of ks.slice(0, 150)) delete P[k]; return b; };
const old = o => clamp((o.age - 43) / 26, 0, 1);
// Small ones show only the head, so that it can be read.
const box = c => /\b[st]\b/.test(c) ? '24 15 72 82' : /pwf/.test(c) ? '-2 11 124 79' : '10 11 100 113.9'; // not 114: smallview.js draws a hat on every ruler picture that has the old size
const paint = (o, cls, id) => { const t = Math.round(old(o) * 20) / 20, A = globalThis[SETS[id[0]][1]][id.slice(0, -1)], two = A.length > 1, y = A.length > 2 ? Math.round(clamp((35 - o.age) / 12, 0, 1) * 10) / 10 : 0, im = (i, a) => `<image href="${src(id.slice(0, -1), i)}" x="10" y="11" width="100" height="114" preserveAspectRatio="xMidYMid slice"${a < 1 ? ` opacity="${a}"` : ''}/>`;
  return `<svg class="por ${cls}" data-photo="${id.slice(0, -1)}" viewBox="${o.hat ? '10 11 100 113.9' : box(cls)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g${id.endsWith('<') ? ' transform="matrix(-1 0 0 1 120 0)"' : ''}>${t < 1 || !two ? im(0, 1) : ''}${t && two ? im(1, t) : ''}${y ? im(2, y) : ''}</g></svg>`; };
// The row of ministers in cmdpol.js: wide and low, with a name over the lower part. The whole head is shown and the sides fade out.
const css = document.createElement('style'); css.textContent = '.pwf[data-photo]{margin-top:0!important;height:78px!important;-webkit-mask:linear-gradient(90deg,#0000 10%,#000 26%,#000 74%,#0000 90%);mask:linear-gradient(90deg,#0000 10%,#000 26%,#000 74%,#0000 90%)}button>.crf[data-photo]{-webkit-mask:radial-gradient(58% 72% at 50% 46%,#000 68%,#0000 100%);mask:radial-gradient(58% 72% at 50% 46%,#000 68%,#0000 100%)}'; document.head.append(css);
let no = 0; const svg = (o, cls = '') => { let id; try { id = find(o); if (id) return paint(o, cls, id); } catch (e) { console.warn('portrait', e); } const d = drawn(o, cls); if (id === undefined) { if (wait.size > 400) wait.clear(); wait.set('w' + ++no, [o, cls]); return d.replace('<svg ', `<svg data-wait="w${no}" `); } return d; };
const swap = () => { for (const e of document.querySelectorAll('svg[data-wait]')) { const w = wait.get(e.dataset.wait); if (!w) continue; const h = svg(...w); if (/^<svg class="por[^>]*data-photo/.test(h)) e.outerHTML = h; } };
// on(html, extra): adds a cap, a helmet and the like, which the painted ones wear already
Object.assign(FACE, { svg, drawn, want, on: (h, extra) => /data-photo/.test(h) ? h : h.replace(/<\/svg>$/, () => extra() + '</svg>') });
}
