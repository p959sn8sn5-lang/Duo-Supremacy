// The sounds of places: zoom in and hear the harbour, the desert or the city under the middle of the screen, as it sounded in that age.
// It only listens to the map. Loops fade by what lies around the middle (BEDS), single calls are thrown in by chance (calls). The sounds are in art/placesfx.js.
// SN.set.p = 0 switches it off (Sound panel). PL.now tells the checks what is playing.
'use strict';
globalThis.PL = (() => {
const S = () => G.S, $ = id => document.getElementById(id), lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), cx = document.createElement('canvas').getContext('2d'), R0 = 3600 / 2 / Math.PI, Y0 = 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * 79 * Math.PI / 180)), lat = y => (Math.atan(Math.exp((Y0 - y / R0) / 1.25)) - Math.PI / 4) / .4 * 180 / Math.PI;
const NEAR = 1.7, FULL = 3; // zoom at which places begin to be heard, and at which they are fully there
const land = (x, y) => { const { BOX, PATH } = MV.shapes; x = (x % MAP.W + MAP.W) % MAP.W; for (const r of MAP.R) { const b = BOX[r.id]; if (b && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && cx.isPointInPath(PATH[r.id], x * 10, y * 10)) return r; } return null; };
// Which part of the world, for bells, gongs and animals.
const part = r => { const { x, y } = r; return x < 1650 ? 'am' : x > 2480 && x < 2760 && y > 640 ? 'in' : x > 2700 && y > 480 && y < 1100 ? 'ea' : y > 800 && x < 2330 ? 'af' : y > 675 || x > 2170 && y > 590 ? 'me' : 'eu'; };
const look = () => {
  const s = S(), c = MV.cam, near = lim((c.k - NEAR) / (FULL - NEAR)), o = { near, beds: {}, calls: [], id: '' }; if (!near) return o;
  const q = [], d = Math.min(70, 130 / c.k); let wet = 0; for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * Math.PI, m = i % 2 ? 1 : .5, r = land(c.x + Math.cos(a) * d * m, c.y + Math.sin(a) * d * m); r ? q.push(r) : wet++; }
  const mid = land(c.x, c.y), r = mid || q[0], b = o.beds, add = (n, w) => w > .03 && (b[n] = Math.min(1, (b[n] || 0) + w)), call = (n, w = 1) => o.calls.push([n, w]), y = G.cy ? G.cy() : G.year(), la = Math.abs(lat(c.y)); wet = mid ? wet / 10 : .6 + wet / 25;
  if (!r) { add('surf', .5); add('wind', .4); if (la < 60) call('whale', .5); return o; }
  o.id = r.id; const R = s.r[r.id], P = part(r), all = MAP.R, mean = all.reduce((t, r) => t + s.r[r.id].ind, 0) / all.length || 1, hurt = G.lm && G.lm.scar ? lim(G.lm.scar(r.id)) : 0, wx = G.we ? G.we.kind(r.id) : '', cold = /snow|deep/.test(wx) || la > 66 || r.t == 'mountain' && la > 30;
  const town = mid ? lim((R.ind / mean - .35) / 1.9 + (r.t == 'city' ? .5 : 0)) * (1 - hurt * .8) : lim(R.ind / mean / 3) * .5, wild = 1 - town * .75, fight = s.bat[r.id] ? .35 : 1;
  // the ground itself
  if (wet) { add('surf', lim(wet * 1.6) * (1 - town * .55)); if (la < 68 && !cold) call('gull', 1.6 * wet); }
  const dry = mid ? 1 - wet * .5 : .2; if (cold) { add('wind', .75 * wild * dry); if (town < .3) call(la > 62 && wet ? 'ice' : 'wolf', .5); if (r.t == 'mountain') call('eagle', .6); }
  else if (r.t == 'desert') { add('wind', .8 * wild * dry); if (y < 1960) call('camelbell', 1); call('eagle', .4); } else if (r.t == 'mountain' || r.t == 'hills' && town < .3) { add('wind', .45 * wild * dry); add('woods', .4 * wild * dry); call('eagle', .6); if (P == 'eu') call('cowbell', .7); }
  else if (r.t == 'jungle') { add('jungle', .9 * wild * dry); call('parrot', .8); call('monkey', .8); call('frogs', .5); if (P == 'af' || P == 'in' || P == 'ea') call('elephant', .4); } else if (r.t == 'forest') { add('woods', .9 * wild * dry); call('crow', .5); call(la > 48 ? 'wolf' : 'frogs', .25); } else { add('meadow', .7 * wild * dry); add('woods', .3 * wild * dry); if (wild > .4) { call('sheep', .6 * wild); call('cowbell', .5 * wild); call('crow', .4 * wild); } if (P == 'af') call('elephant', .5); }
  if (r.id == 'ICE') call('geyser', 1); if (/wet|mud/.test(wx)) { add('rain', .8); if (b.meadow) b.meadow *= .4; } if (hurt > .4) { add('wind', .5); call('crow', 2); }
  // the people
  if (town > .08 && !(hurt > .8)) { const t = town, big = t > .45;
    if (y < 1900) { add('market', .25 + .65 * t); call('anvil', t); call('cart', t); call('dog', .6); call('rooster', .5 * (1 - t) + .1); } else if (y < 1990) { add('street', .15 + .75 * t); add('market', .3 * t); call('dog', .5 * (1 - t) + .1); } else if (y < 2045) { add('traffic', .2 + .75 * t); add('market', .25 * t); call('dog', .2); } else { add('hum', .25 + .7 * t); add('market', .3 * t); }
    if (y > 1790 && y < 1985 && big) add('works', .45 * t * (y < 1830 ? (y - 1790) / 40 : 1)); if (y < 1960 && (P == 'eu' && y > 700 || P == 'am' && y > 1550)) call('churchbell', .9); if (P == 'ea' && y < 1950) { call('gong', .8); call('windchime', .8); } if ((P == 'af' || P == 'in' || P == 'me') && y < 1900) call('drumfar', .7); if (P == 'me' && y < 1950) call('camelbell', .8);
    if (y > 1835 && y < 1965) call('trainwhistle', t); if (y > 1885 && y < 1975 && big) call('trambell', .8); if (y > 1910 && y < 1950) call('ahooga', t); if (y >= 1950 && y < 2045) { call('carhorn', t); if (big) { call('policefar', .6); call('metro', .6); } } if (y >= 2045) { call('maglev', 1.2 * t); call('skychime', t); } if (y > 2025) call('skydrone', .7 * t);
    if (wet > .1) { const h = 2 * Math.min(1, wet * 2) * (.4 + t); if (y < 1840) { call('creak', h); call('oars', h * (y < 1500 ? .8 : .3)); if (y > 1400) call('shipbell', h); } else if (y < 1950) { call('steamhorn', h * .8); call('shipbell', h * .6); } else if (y < 2050) { call('shiphorn', h * .8); call('crane', h); } else call('dockbot', h * 1.3); } }
  for (const k in b) b[k] *= fight; if (fight < 1) o.calls = []; return o; };

// ---------- playing ----------
const LOUD = .75, on = {}, bufs = {}; let out = null, next = 0, cur = { beds: {}, calls: [] }, log = [], last = '', asked = false;
const buf = n => bufs[n] ||= SN.decode(PLACE_FX[n][1]).catch(() => { delete bufs[n]; return null; });
const bed = (n, w) => { const ac = SN.ac, o = on[n]; if (!w) { if (o && !o.end) { o.end = 1; o.g.gain.setTargetAtTime(0, ac.currentTime, .5); setTimeout(() => { if (!o.end) return; try { o.s.stop(); } catch {} o.g.disconnect(); if (on[n] == o) delete on[n]; }, 2800); } return; }
  if (o) { o.end = 0; if (o.w != w) { o.w = w; o.g.gain.setTargetAtTime(w, ac.currentTime, .6); } return; } if (Object.keys(on).length > 6) return;
  const q = on[n] = { w, g: ac.createGain(), s: ac.createBufferSource() }; q.g.gain.value = 0; q.g.connect(out); buf(n).then(b => { if (!b || on[n] != q || q.end) { if (on[n] == q && !b) delete on[n]; return; } q.s.buffer = b; q.s.loop = true; q.s.loopStart = .12; q.s.loopEnd = .12 + PLACE_FX[n][0]; q.s.connect(q.g); q.s.start(ac.currentTime, .12 + Math.random() * PLACE_FX[n][0]); q.g.gain.setTargetAtTime(q.w, ac.currentTime, .6); }); };
const shout = () => { const L = cur.calls.filter(c => c[1] > .05 && c[0] != last); if (!L.length) return; let r = Math.random() * L.reduce((t, c) => t + c[1], 0), n = L[0][0]; for (const c of L) if ((r -= c[1]) <= 0) { n = c[0]; break; } last = n; log.push(n); if (log.length > 40) log.shift();
  buf(n).then(b => { const ac = SN.ac; if (!b || ac.state != 'running' || !playing) return; const s = ac.createBufferSource(), g = ac.createGain(); let e = g; s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = (.45 + Math.random() * .55) * cur.near; s.connect(g); if (ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = Math.random() * 1.3 - .65; g.connect(e); } e.connect(out); s.onended = () => e.disconnect(); s.start(); }); };
const shown = () => { const h = $('hb'); return S() && $('start').hidden && !S().over && (!h || h.hidden) && MV.free.w > 40 && MV.free.h > 40; };
let playing = false; const tick = () => { const ac = SN.ac; if (document.hidden) return; const ok = ac && ac.state == 'running' && SN.set.p && SN.set.f && shown(); if (!ok) { if (playing) { playing = false; for (const n in on) bed(n, 0); cur = { beds: {}, calls: [] }; } return; }
  if (MV.cam.k <= NEAR && !playing) return; if (!globalThis.PLACE_FX) { if (!asked) { asked = true; ART.get('placesfx'); } return; } if (MV.moving) return;
  if (!out) { out = ac.createGain(); out.gain.value = LOUD; out.connect(SN.bus); } cur = look(); playing = cur.near > 0; for (const n of new Set([...Object.keys(on), ...Object.keys(cur.beds)])) bed(n, Math.round((cur.beds[n] || 0) * cur.near * 20) / 20);
  const t = ac.currentTime; if (!playing) next = t + 1; else if (t > next) { if (next) shout(); next = t + (next ? 2.2 + Math.random() * 4.5 : 1.2); } };
setInterval(() => { try { tick(); } catch {} }, 450);
return { look, get now() { return Object.keys(on).filter(n => !on[n].end); }, get log() { return log; } };
})();
