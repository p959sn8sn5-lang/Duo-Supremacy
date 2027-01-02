// The Settings page: video, sound, gameplay and controls in one place, on the title, in the menu and for phone and PC. Loaded before every other file, because the map and the clock read SET.v while they start.
// Choices for the whole device are in duo-set. What belongs to one campaign (how hard, when time stops) stays in its save.
// Any file can add a line, in any loading order:
//   (globalThis.SETS ||= []).push({ g: 'Video', t: 'Map style', d: 'How the map is painted.', o: [['cmd', 'Command'], ['sat', 'Satellite']], get: () => MS.style, put: v => MS.set(v), on: () => true });
//   g: Video, Sound, Gameplay or Controls. o: the choices. Without o it is a switch, and get gives true or false. Or html: () => '...' for something of your own. d can be a function.
'use strict';
globalThis.SET = (() => {
const KEY = 'duo-set', $ = id => document.getElementById(id), root = document.documentElement;
// q: sharpness of the map. fps: shortest time between two pictures while nobody touches the map. calm: less movement. hold: time waits while a page is read. say: how long messages stay. edge: mouse at the edge moves the map. wheel, glide: speeds.
const STD = { q: 1, fps: 30, calm: 0, hold: 1, say: 1, edge: 0, wheel: 1, glide: 1, fc: 0 }, v = { ...STD }; try { const o = JSON.parse(localStorage.getItem(KEY)); for (const k in STD) if (o && typeof o[k] == 'number' && isFinite(o[k])) v[k] = Math.max(0, Math.min(60, o[k])); } catch {} if (!(v.q >= .4)) v.q = 1;
// "Less movement" answers for the system setting of the same kind, which every part of the game already asks for.
if (globalThis.matchMedia) { const real = matchMedia.bind(globalThis); globalThis.matchMedia = s => { const m = real(s); if (!/reduced-motion/.test(s)) return m; return { media: s, get matches() { return !!v.calm || m.matches; }, addEventListener: (...a) => m.addEventListener(...a), removeEventListener: (...a) => m.removeEventListener(...a) }; }; }
const look = () => root.classList.toggle('calm', !!v.calm); look();
const put = (k, x) => { v[k] = +x; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} look(); if (k == 'q') MV.resize(); MV.dirty = true; };
let U = null, tab = 'Video', box = null, L = [];
const pc = () => root.classList.contains('pc'), game = () => G.S && $('start').hidden && !document.body.classList.contains('staged'), own = () => game() && !G.S.over;
// What draws: the name of the graphics card, '' if the processor does it alone (then everything is slow). Asked once.
let card = null; const drawn = () => { if (card != null) return card; card = ''; try { const g = document.createElement('canvas').getContext('webgl', { powerPreference: 'high-performance' }), i = g && g.getExtension('WEBGL_debug_renderer_info'), n = g ? String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ''; if (n && !/swiftshader|basic render|llvmpipe|software/i.test(n)) card = (n.match(/^ANGLE \([^,]*, (.*?)(?: \(0x| Direct3D|,|\)$)/) || [0, n])[1]; const l = g && g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch {} return card; };
// fc: the player chose the pictures a second. Until then a PC with a graphics card gets the smoothest.
if (globalThis.document) addEventListener('load', () => setTimeout(() => { if (!v.fc && v.fps == 30 && pc() && drawn()) v.fps = 15; }, 1500));
const pick = (k, o) => ({ o, get: () => v[k], put: x => put(k, x) }), inks = () => EZ.set;

const LIST = () => [
  // ---------- video ----------
  { g: 'Video', t: 'Full screen', on: pc, html: () => '<button class="words" data-dk="full">Full screen</button>' },
  { g: 'Video', t: 'Text size', d: () => pc() ? 'Makes the whole screen larger, buttons too.' : '', o: [[0, 'Normal'], [1, 'Large'], [2, 'Largest']], get: () => inks().t, put: x => EZ.put('t', x) },
  { g: 'Video', t: 'Map colors', d: 'Hard to tell some countries apart? Try the other colors.', o: [[0, 'Normal'], [1, 'Color-blind friendly']], get: () => inks().c, put: x => EZ.put('c', x) },
  { g: 'Video', t: 'Map sharpness', d: 'Lower is lighter work for the device. Try it if the map stutters.', ...pick('q', [[.5, 'Low'], [.72, 'Medium'], [1, 'High']]) },
  { g: 'Video', t: 'Moving pictures', d: () => v.fps > 40 ? 'Half as many pictures a second. Saves battery, and troops march less smoothly.' : v.fps < 20 ? 'Twice as many pictures a second. Uses more battery.' : document.documentElement.classList.contains('pc') ? 'A good balance. Smoother by itself when this PC has time to spare.' : 'A good balance of smooth and light.', ...pick('fps', [[60, 'Save battery'], [30, 'Normal'], [15, 'Smoothest']]), put: x => { v.fc = 1; put('fps', x); } },
  { g: 'Video', t: 'Graphics card', on: pc, d: () => drawn() ? 'The game draws with it.' : 'The game can’t use one right now, so the processor draws everything and it may stutter. Updating the graphics driver often helps. So does a lower Map sharpness.', html: () => '<b>' + (drawn() || 'None in use').replace(/[<&]/g, '') + '</b>' },
  { g: 'Video', t: 'Less movement', d: 'Screens change without sliding, the globe stands still, and the map stops where you let go. Battles on the map hold still after the next start.', get: () => v.calm, put: x => put('calm', x) },
  { g: 'Video', t: 'Show on the map', d: 'The same switches as under the map button.', wide: 1, on: () => U.LAY, html: () => `<div class="chips">${Object.entries(U.LAY).filter(([k]) => k != 'navy' || G.nv).map(([k, t]) => `<button data-lay="${k}" aria-pressed="${!!MV.lay[k]}" class="${MV.lay[k] ? 'on' : ''}">${t}</button>`).join('')}</div>` },
  // ---------- sound ----------
  ...[['m', 'Music', 'Listening to your own music? Slide this to zero.'], ['f', 'Effects', 'Battles, buttons and messages.'], ['v', 'Voices', 'What rulers say.']].map(([k, t, d]) => ({ g: 'Sound', t, d, on: () => SN.put && k in SN.set, slide: 1, get: () => SN.set[k], put: x => SN.put(k, +x) })),
  { g: 'Sound', t: 'Places and weather', d: 'Zoom in to hear harbors, cities, rain, storms and snow.', on: () => SN.put && 'p' in SN.set, get: () => SN.set.p, put: x => SN.put('p', +x) },
  { g: 'Sound', t: 'Play in silent mode', d: 'Your iPhone may be in silent mode. Turn this on to hear the game anyway. It stops your own music.', on: () => SN.put && navigator.audioSession, get: () => SN.set.s, put: x => SN.put('s', +x) },
  { g: 'Sound', t: 'Music and effects', on: () => !SN.put, html: () => '<button data-a="sound">Open the volume panel</button>' },
  { g: 'Sound', t: 'Another piece', d: 'Skip to the next piece of music.', on: () => SN.put && SN.set.m, html: () => '<button data-set="skip">Next piece</button>' },
  { g: 'Video', t: 'Short scenes', d: 'Switch them on or off, or watch the ones you have seen again.', on: () => own() && globalThis.FM && U.A.films, html: () => '<button data-set="films">Open</button>' },
  // ---------- gameplay ----------
  { g: 'Gameplay', h: 'This campaign', on: own },
  { g: 'Gameplay', t: 'How hard?', d: () => U.pairs[0][2][G.S.hard ?? 1], on: () => own() && U.pairs, o: () => U.pairs[0][1].map((t, i) => [i, t]), get: () => G.S.hard ?? 1, put: x => U.A.hard(+x) },
  { g: 'Gameplay', t: 'When should time stop?', d: () => G.S.calm !== 0 ? 'Small news waits behind the number next to the clock, and arrives together.' : 'Every new unit, every year and every far-away event stops the clock.', on: own, o: [[1, 'When I’m needed'], [0, 'For all news']], get: () => G.S.calm === 0 ? 0 : 1, put: x => U.A.calm(x) },
  { g: 'Gameplay', t: 'Choose your alerts', d: 'Wars, rulers, disasters: decide for each what stops the clock.', on: () => own() && G.kn, html: () => '<button class="words" data-a="alerts">Choose</button>' },
  { g: 'Gameplay', t: 'Ways to win and world', d: 'How you can win, how warlike the others are, disasters and research speed.', on: () => own() && globalThis.GS && U.A.gs && !G.S.ch, html: () => '<button data-set="rules">Change</button>' },
  { g: 'Gameplay', h: 'Every campaign' },
  { g: 'Gameplay', t: 'Speed of time', d: 'You can change it while playing, next to the play button.', o: () => U.SPN.map((t, i) => [i, t]), get: () => UI.speed, put: x => { const r = $('spd'); r.value = x; if (G.S) return r.oninput({ target: r }); UI.speed = +x; try { localStorage.setItem('duo-speed2', x); } catch {} } },
  { g: 'Gameplay', t: 'Time waits while I read', d: 'The clock holds while a page is open. Press play to go on with it open.', get: () => v.hold, put: x => { put('hold', x); if (!+x) UI.held = false; } },
  { g: 'Gameplay', t: 'Messages stay', d: 'The short notices on the map.', ...pick('say', [[.6, 'Short'], [1, 'Normal'], [2, 'Long']]) },
  { g: 'Gameplay', t: 'For a new campaign', on: () => !game(), d: 'How hard it is, and the history of the others, are chosen when you start one.' , html: () => '' },
  // ---------- controls ----------
  { g: 'Controls', wide: 1, on: () => globalThis.HN && !pc(), html: () => HN.card() },
  { g: 'Controls', t: 'Fingers on the map', wide: 1, on: () => !pc(), html: () => `<p class="sm dim">Drag to move, pinch to zoom, tap to open.${globalThis.EN ? ' Hold a button to read what it does.' : ''} With the phone open, swipe the side panel away to see the whole map.</p>` },
  { g: 'Controls', t: 'Keys', d: 'See what every key does, and choose your own.', on: pc, html: () => '<button data-dk="keys">Choose keys</button>' },
  { g: 'Controls', t: 'Move the map at the edge', d: 'Push the mouse against the edge of the screen to move the map.', on: pc, o: [[0, 'Off'], [1, 'In full screen'], [2, 'Always']], get: () => v.edge, put: x => put('edge', x) },
  { g: 'Controls', t: 'Wheel zoom', on: pc, ...pick('wheel', [[.55, 'Slow'], [1, 'Normal'], [1.7, 'Fast']]) },
  { g: 'Controls', t: 'Map speed', d: 'With the keys and at the edge.', on: pc, ...pick('glide', [[.55, 'Slow'], [1, 'Normal'], [1.8, 'Fast']]) },
  { g: 'Controls', t: 'Learn the game', d: 'The tutorial walks you through the first minutes.', on: () => own() && globalThis.TU && U.A.tutorial, html: () => '<button data-set="teach">Start the tutorial</button>' },
];
const TABS = ['Video', 'Sound', 'Gameplay', 'Controls'], say = x => typeof x == 'function' ? x() : x, ok = l => { try { return !l.on || l.on(); } catch { return false; } };
const shut = () => (globalThis.LK ? LK.icon('close', 24) : '✕');
const control = (l, i) => { if (l.html) return l.html(); const x = l.get(), o = say(l.o); if (l.slide) return `<input type="range" min="0" max="100" step="5" data-i="${i}" value="${Math.round(x * 100)}" aria-label="${l.t}"><output>${x ? Math.round(x * 100) + '%' : 'Off'}</output>`;
  if (o) return `<div class="seg${o.length > 4 ? ' many' : ''}" role="group" aria-label="${l.t}">${o.map(([k, t]) => `<button data-i="${i}" data-v="${k}" aria-pressed="${k == x}" class="${k == x ? 'on' : ''}">${t}</button>`).join('')}</div>`; return `<button class="stsw" role="switch" aria-checked="${!!x}" aria-label="${l.t}" data-i="${i}" data-v="${x ? 0 : 1}"><i></i></button>`; };
const row = (l, i) => { if (l.h) return `<h3 class="sth">${l.h}</h3>`; const d = say(l.d), c = control(l, i), o = say(l.o); if (!l.t) return c; return `<div class="str${l.wide || o && o.length > 4 ? ' wide' : ''}${!o && !l.slide && !l.html ? ' sw1' : ''}"><div class="stt"><b>${l.t}</b>${d ? `<small>${d}</small>` : ''}</div><div class="stc">${c}</div></div>`; };
const draw = () => { const old = box.querySelector('.stl'), y = old ? old.scrollTop : 0, at = document.activeElement, key = at && box.contains(at) ? [at.dataset.i, at.dataset.v, at.dataset.lay, at.dataset.st] : null; L = [...LIST(), ...(globalThis.SETS || [])];
  box.innerHTML = `<div class="in"><header><h2>Settings</h2><button class="x" data-a="set:close" aria-label="Close">${shut()}</button></header><nav role="tablist">${TABS.map(t => `<button role="tab" aria-selected="${t == tab}" class="${t == tab ? 'on' : ''}" data-st="${t}">${t}</button>`).join('')}</nav><div class="stl" role="tabpanel" aria-label="${tab}">${TABS.includes(tab) ? L.map((l, i) => l.g == tab && ok(l) ? row(l, i) : '').join('') : ''}<div class="stb"><button class="flat" data-set="std">Back to standard</button></div></div></div>`;
  box.querySelector('.stl').scrollTop = y; if (key) { const same = [...box.querySelectorAll('button')].filter(b => key[2] ? b.dataset.lay == key[2] : key[3] ? b.dataset.st == key[3] : key[0] != null && b.dataset.i == key[0]), b = same.find(b => b.dataset.v == key[1]) || same[0]; if (b) b.focus({ preventScroll: true }); } if (globalThis.DK && DK.fullLook) DK.fullLook(); };
const open = t => { if (TABS.includes(t)) tab = t; if (!box) { box = document.createElement('div'); box.id = 'sets'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Settings'); document.body.append(box); box.addEventListener('click', click); box.addEventListener('input', slide); } if (game() && UI.play) UI.play = false; box.hidden = false; draw(); box.querySelector('.stl').scrollTop = 0; };
const close = () => { if (!box || box.hidden) return; box.hidden = true; box.innerHTML = ''; if (game()) U.render(); };
const slide = e => { const l = L[e.target.dataset.i]; if (!l || !l.slide) return; l.put(e.target.value / 100); e.target.nextElementSibling.textContent = +e.target.value ? e.target.value + '%' : 'Off'; };
// Everything back as it was on the first day, except what belongs to the campaign.
const standard = () => { for (const k in STD) v[k] = STD[k]; put('q', 1); EZ.put('t', 0); EZ.put('c', 0); if (SN.put) for (const [k, x] of [['m', .6], ['f', .8], ['v', .8], ['p', 1], ['s', 0]]) if (k in SN.set) SN.put(k, x); if (globalThis.HN) HN.put(1); for (const k in U.LAY) if (!MV.lay[k] && MV.lay[k] !== undefined) U.A.lay(k); const s = L.find(l => l.t == 'Speed of time'); if (s) s.put(2); for (const l of globalThis.SETS || []) if ('std' in l) l.put(l.std); };
let sure = 0;
const click = e => { if (e.target == box) return close(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.set != 'std') sure = 0;
  if (d.st) { tab = d.st; draw(); box.querySelector('.stl').scrollTop = 0; } else if (d.lay) { U.A.lay(d.lay); draw(); } else if (d.i != null) { const l = L[d.i], o = say(l.o), x = o ? o.find(q => String(q[0]) == d.v)[0] : +d.v; l.put(x); draw(); if (globalThis.SN && l.g == 'Sound') SN.play('open'); }
  else if (d.set == 'skip') SN.skip(); else if (d.set == 'rules') { close(); U.A.gs(); } else if (d.set == 'films') { close(); U.A.films(); } else if (d.set == 'teach') { close(); U.A.tutorial(); }
  else if (d.set == 'std') { if (!sure) { sure = 1; b.textContent = 'Really put everything back?'; return; } sure = 0; standard(); draw(); } };
const join = o => { U = o; U.A.set = k => k == 'close' ? close() : open(k); };
const titleBtn = () => '<button data-a="set:open"><b>Settings</b></button>';
(globalThis.SETS ||= []);
const st = document.createElement('style'); st.textContent = `.calm *,.calm *:before,.calm *:after{animation:none!important;transition:none!important}
#sets{position:fixed;inset:0;z-index:9;background:var(--bg);touch-action:pan-y}#sets[hidden]{display:none}body:is(.o-sets,#_[hidden]) :is(#snds,#dfull2){display:none}
#sets .in{box-sizing:border-box;height:100%;display:grid;grid-template:auto auto minmax(0,1fr)/minmax(0,1fr);padding:calc(10px + var(--t)) calc(18px + var(--r)) 0 calc(18px + var(--l))}#sets header{display:flex;justify-content:space-between;align-items:center}#sets h2{margin:0}#sets header .x{margin-right:-10px}
#sets nav{display:flex;gap:4px;margin:6px 0 8px}#sets nav button{flex:1 1 auto;padding:6px 4px;font:600 17px/1.2 'Barlow Condensed','Arial Narrow',sans-serif}#sets nav button.on{background:var(--hi);color:#1c1405}
#sets .stl{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 2px calc(20px + var(--b))}.str{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;padding:13px 0;border-bottom:1px solid var(--line)}.stt{flex:1 1 220px;min-width:0}.stt b{font-size:16.5px;font-weight:600}.stt small{display:block;color:var(--dim);font-size:14px;line-height:1.35;margin-top:2px;max-width:60ch}.stc{flex:0 1 330px;display:flex;align-items:center;gap:12px;justify-content:flex-end}.stc:empty{display:none}.stc>button:not(.stsw){min-width:150px}
.str.sw1{flex-wrap:nowrap}.str.sw1 .stc{flex:none}.str.wide .stt,.str.wide .stc{flex:1 1 100%;justify-content:flex-start}.stc .seg{flex:1;margin:0}.stc .seg button{min-height:44px;padding:6px 8px;font-size:14.5px}.stc .chips{margin:0}.stc .chips button{min-height:44px}.stc .many button{padding:6px 2px}.sth{margin:18px 0 0;color:var(--hi)}.stb{padding:18px 0 4px}.stl>.card{margin:12px 0}
.stsw{width:58px;min-width:58px;min-height:44px;padding:0;background:none}.stsw i{display:block;width:52px;height:30px;margin:auto;border-radius:15px;background:#0f1f26;border:1px solid #58707c;position:relative}.stsw i:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#8fa3ab;transition:transform .15s}.stsw[aria-checked=true] i{background:var(--hi);border-color:var(--hi)}.stsw[aria-checked=true] i:after{transform:translateX(22px);background:#1c1405}
.stc input[type=range]{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:44px;margin:0;background:none;touch-action:none}.stc input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:#47606b}.stc input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;border-radius:14px;background:var(--hi);margin-top:-11px}.stc input::-moz-range-track{height:6px;border-radius:3px;background:#47606b}.stc input::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:14px;background:var(--hi)}.stc output{width:44px;text-align:right;font-weight:600}
:is(html[data-tx="1"],html[data-tx="2"]):not(.desk) #sets :is(.stl>*,nav,header){zoom:var(--z)}
@media(max-width:559px){.stc{flex:1 1 100%}.str.sw1 .stc{flex:none}}
@media(min-width:760px),(orientation:landscape) and (max-height:520px){#sets .in{grid-template:auto minmax(0,1fr)/170px minmax(0,1fr);gap:0 26px;max-width:1040px;margin:0 auto}#sets header{grid-column:1/-1}#sets nav{flex-direction:column;margin:8px 0 0}#sets nav button{flex:none;min-height:48px;text-align:left;padding:6px 16px;font-size:19px}}
@media(orientation:landscape) and (max-height:520px){#sets .in{grid-template-columns:130px minmax(0,1fr)}#sets nav button{min-height:44px;font-size:17px}}
html.desk.pc #sets{background:#060d11c9}html.desk.pc #sets .in{zoom:var(--dz,1);position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(940px,calc(100vw/var(--dz,1) - 40px));height:min(660px,calc(100vh/var(--dz,1) - 40px));background:var(--pan);border:1px solid #8b6f3c;border-radius:3px;box-shadow:0 12px 60px #000d;padding:14px 22px 0}html.desk #sets button{border-radius:2px}html.desk.pc .stc .seg button,html.desk.pc .stc .chips button{min-height:36px}html.desk.pc #sets .stsw i{border-radius:15px}`;
(document.head || root).append(st);
return { v, put, join, open, close, titleBtn, STD, list: () => [...LIST(), ...(globalThis.SETS || [])], again: () => { if (box && !box.hidden) draw(); } };
})();
