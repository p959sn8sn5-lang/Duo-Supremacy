// Easier reading: bigger text, and colours that colour-blind players can tell apart. Kept on the phone for every campaign, under duo-read.
// The safe colours were worked out (not picked by eye) so that the two closest ones stay apart for all three kinds of colour blindness, each as close to its old colour as that allows.
'use strict';
globalThis.EZ = (() => {
const KEY = 'duo-read', TX = [1, 1.15, 1.3], $ = id => document.getElementById(id), set = { t: 0, c: 0 }; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { set.t = [0, 1, 2].includes(o.t) ? o.t : 0; set.c = o.c ? 1 : 0; } } catch {}
const SAFE = { lands: { USA: '#56d5c3', GER: '#996b62', JAP: '#7c4d00', SOV: '#6e1a24', ITA: '#9fcd78', GBR: '#492a6c', FRA: '#346bae', POL: '#bf879a', CHN: '#88a341', RMA: '#6b163e', CTG: '#bea4fd', MCD: '#966f00', ATN: '#133a80', SPT: '#b3535e', PRX: '#9287df', KMT: '#c0a138', MGD: '#f4b75f', QIN: '#25a09f', GLS: '#98d69a', FRK: '#3455a1', KHL: '#63dbd0', NRS: '#2976af', ENG: '#5b4e74', MGL: '#553600', OTM: '#d36f75', ESP: '#a88908', RUS: '#8a3441', YMT: '#7d5600', USX: '#55bdb5' },
  gov: { dem: '#5c94d5', com: '#852a33', fas: '#af6911', aut: '#afb386', mon: '#734e9b' }, faith: { oly: '#4054a1', pun: '#562f46', nil: '#ac8b14', nor: '#9dc4a5', sun: '#6f1e00', nat: '#8c6d00', zor: '#e0816c', jud: '#48bbee', hin: '#deac47', bud: '#784b07', con: '#bd5c65', shi: '#9c3d55', chr: '#3a2e7c', mus: '#85e7cb', sik: '#2278a4', sec: '#8fa3ab', grn: '#d2da73', str: '#7b7ed4' },
  wea: { clear: '#3d6b4b', deep: '#e8f1f6', snow: '#a9c3d1', mud: '#562c00', wet: '#5aa8ed', rain: '#3889a3', heat: '#fdaf64', dust: '#af8a26', storm: '#263468' },
  foe: { me: '#e8b04a', ally: '#4a7fc1', pact: '#9cc3dd', war: '#a8321f', cold: '#c98a3a', none: '#47565d' }, ter: { plains: '#a9c46f', hills: '#7a6a3c', forest: '#1f4a3c', mountain: '#a3a0aa', jungle: '#2f7f77', city: '#b8604a', desert: '#dcc07a' },
  sup: ['#4a8fd0', '#e0b040', '#a8321f', '#2b3a42'], spy: ['#4a8fd0', '#e0b040', '#33444d'] };
// Every colour that changes: [object, key, usual colour, safe colour].
const L = []; const add = (o, k, safe) => { if (o && o[k] && safe) L.push([o, k, o[k], safe]); };
for (const g in SAFE.gov) add(GOVS[g], 'color', SAFE.gov[g]); for (const f in SAFE.faith) globalThis.FAITHS && add(FAITHS[f], 'c', SAFE.faith[f]);
if (globalThis.WE) { const K = ['clear', 'deep', 'snow', 'mud', 'wet', 'rain', 'heat', 'dust', 'storm']; WE.LEG.forEach((l, i) => add(l, 0, SAFE.wea[K[i]])); for (const k in WX) add(WX[k], 'c', SAFE.wea[k]); }
for (const k in SAFE.foe) add(MV.PAL.FOE[k], 0, SAFE.foe[k]); for (const k in SAFE.ter) add(MV.PAL.TER, k, SAFE.ter[k]); MV.PAL.SUP.forEach((l, i) => add(l, 0, SAFE.sup[i])); if (G.sp && G.sp.LEG) G.sp.LEG.forEach((l, i) => add(l, 0, SAFE.spy[i]));
// Countries come and go with the starting year, so their colours are set again whenever a world is loaded.
const USUAL = {}, lands = () => { for (const n in SAFE.lands) { const p = POWERS[n]; if (!p) continue; if (p.color != SAFE.lands[n]) USUAL[n] = p.color; if (set.c) p.color = SAFE.lands[n]; else if (USUAL[n]) p.color = USUAL[n]; } };
for (const [o, k] of [[G.cast, 'set'], [G, 'fresh'], [G, 'load']]) { const f = o[k]; o[k] = (...a) => { const r = f(...a); lands(); return r; }; }
const apply = () => { lands(); const h = document.documentElement; h.dataset.tx = set.t; h.classList.toggle('cb', !!set.c); MV.tx = TX[set.t]; for (const [o, k, a, b] of L) if (o[k] == a || o[k] == b) o[k] = set.c ? b : a; if (globalThis.BT && BT.tint) BT.tint(set.c); MV.fresh(); };
const put = (k, v) => { set[k] = +v; try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} apply(); };
const card = (btn, a) => `<div class="card"><h3>Text size</h3><div class="seg" style="margin:8px 0 14px">${['Normal', 'Large', 'Largest'].map((t, i) => btn(t, a + ':t:' + i, set.t == i ? 'on' : '')).join('')}</div><h3>Map colors</h3><div class="seg" style="margin:8px 0 6px">${btn('Normal', a + ':c:0', set.c ? '' : 'on')}${btn('Color-blind friendly', a + ':c:1', set.c ? 'on' : '')}</div><p class="sm dim">${set.c ? 'Every country, government and map filter has a color that stays apart from the others, and good news is blue instead of green.' : 'Hard to tell some countries apart? Try the other colors.'}</p></div>`;
const st = document.createElement('style'); st.textContent = `html[data-tx="1"]{--z:1.15;--zh:1.08}html[data-tx="2"]{--z:1.3;--zh:1.16}.cb{--good:#82bdff}.cb .meter{background:linear-gradient(90deg,#a8321f,#a6762c 45%,#a6762c 49%,#3f79b8 51%,#4a9bea)}
:is(html[data-tx="1"],html[data-tx="2"]) :is(#view>*,#start>*,#camps>*,#news .in>*,#hb .hbpaper,#hb .hbe,#layers>*,#coach>*,#toasts>div){zoom:var(--z)}:is(html[data-tx="1"],html[data-tx="2"]) :is(#clock,#res,#bats button,#tabs button){zoom:var(--zh)}
:is(html[data-tx="1"],html[data-tx="2"]) #toasts{margin-top:calc(100px*(var(--zh) - 1))}:is(html[data-tx="1"],html[data-tx="2"]) #res{flex-wrap:wrap;gap:1px 12px;max-width:calc((100vw - var(--p) - var(--r) - var(--l) - 20px)/var(--zh))}:is(html[data-tx="1"],html[data-tx="2"]) .fold b{flex:0 1 auto}
@media(min-width:760px){html[data-tx="1"] #app{--q:392px}html[data-tx="2"] #app{--q:436px}html[data-tx="1"] #app:not(.slim){--p:392px}html[data-tx="2"] #app:not(.slim){--p:436px}}
@media(max-width:759px) and (max-height:520px) and (orientation:landscape){html[data-tx="1"] #app{--q:346px}html[data-tx="2"] #app{--q:368px}html[data-tx="1"] #app:not(.slim){--p:346px}html[data-tx="2"] #app:not(.slim){--p:368px}}
@media(max-width:759px) and (min-height:521px),(max-width:759px) and (orientation:portrait){html[data-tx="1"]{--zh:1.03}html[data-tx="2"]{--zh:1.06}:is(html[data-tx="1"],html[data-tx="2"]) #res{max-width:calc((100vw - 122px - var(--l) - var(--r))/var(--zh))}}`;
document.head.append(st);
apply();
return { set, put, card, apply, TX };
})();
