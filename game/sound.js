// Music and sound effects. Watches the game from outside (G.onNews, G.onBattle, the stops in S.q, taps) and never changes it. Saves only its two volumes.
// SN.play(name) plays an effect from soundfx.js. SN.other(true) hushes the music while the player's own music plays (for the phone app, which can ask iOS).
'use strict';
globalThis.SN = (() => {
const KEY = 'duo-sound', set = { m: .6, f: .8 }, $ = id => document.getElementById(id), S = () => G.S, me = () => G.S.me, NOW = () => performance.now() / 1000, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
try { const o = JSON.parse(localStorage.getItem(KEY)); for (const k of ['m', 'f']) if (o && o[k] >= 0 && o[k] <= 1) set[k] = o[k]; } catch {}
const TITLES = { calm0a: 'The Map Room', calm0b: 'Last Dance Before the Storm', war0: 'Steel and Mud', calm1a: 'Cold Front', calm1b: 'Listening Post', war1: 'Red Telephone', calm2a: 'Satellites', calm2b: 'Open Borders', war2: 'Coalition', calm3a: 'Quiet Network', calm3b: 'Tidal Power', war3: 'Swarm', calm4a: 'Sunlight, Collected', calm4b: 'Nine Minutes from Home', war4: 'Orbital', alien: 'The Fruit Basket' };
// What may play, by mood and age (the five ages in tech.js). The first one starts when the mood changes.
const LISTS = { calm: [['calm0a', 'calm0b'], ['calm1a', 'calm1b'], ['calm2a', 'calm2b'], ['calm3a', 'calm3b'], ['calm4a', 'calm4b']], war: [['war0', 'calm0a'], ['war1', 'calm1b'], ['war2', 'calm1b'], ['war3', 'calm3a'], ['war4', 'calm4b']], alien: [['alien', 'war0'], ['alien', 'war1'], ['alien', 'war2'], ['alien', 'war3'], ['alien', 'war4']] };

// ---------- the audio engine ----------
let ac = null, mus, fxs, duck, hush = 1, stuck = 0, own = false, bufs = {}, live = 0;
const on = () => set.m > 0 && !own || set.f > 0;
const level = () => { if (!ac) return; const t = ac.currentTime; mus.gain.setTargetAtTime(own ? 0 : set.m ** 1.6 * .9, t, .08); fxs.gain.setTargetAtTime(set.f ** 1.6 * 1.5, t, .03); };
const open = () => {
  if (ac) return; const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return;
  // "ambient": obeys the silent switch and plays along with the player's own music or podcast instead of stopping it.
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {}
  try { ac = new C({ latencyHint: 'interactive' }); } catch { return; }
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .18; lim.connect(ac.destination);
  mus = ac.createGain(); duck = ac.createGain(); fxs = ac.createGain(); mus.gain.value = fxs.gain.value = 0; mus.connect(duck); duck.connect(lim); fxs.connect(lim); level();
};
// Browsers only allow sound after a tap. iOS can also stop it for a call, or wake up silent after the app was away: every tap checks.
const wake = () => { open(); if (!ac || !on() || document.hidden) return; if (stuck) { stuck = 0; ac.suspend().then(() => ac.resume()).catch(() => {}); } else if (ac.state != 'running') ac.resume().catch(() => {}); };
const rest = () => { if (ac && ac.state == 'running') ac.suspend().catch(() => {}); };
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const decode = s => new Promise((ok, no) => { const p = ac.decodeAudioData(bytes(s), ok, no); if (p && p.catch) p.catch(no); });
const OFTEN = /^(tap|open|back|go|rifle|mg|gun|boom|ray)/;
const sound = async n => { const b = bufs[n]; if (b) { b.t = NOW(); return b.b; } const s = (globalThis.SNFX || {})[n]; if (!s) return null; const r = await decode(s); bufs[n] = { b: r, t: NOW() }; const old = Object.keys(bufs).filter(k => !OFTEN.test(k)); if (old.length > 16) { old.sort((x, y) => bufs[x].t - bufs[y].t); delete bufs[old[0]]; } return r; };

// ---------- effects ----------
const last = {}; let log = [];
/* o: g loudness, pan -1..1, gap seconds before the same sound may come again, wait seconds from now, duck hush the music, rate pitch */
const play = (n, o = {}) => {
  const t = NOW(); if (t - (last[n] ?? -99) < (o.gap ?? .06)) return false; last[n] = t; log.push(n); if (log.length > 60) log.shift();
  if (!ac || ac.state != 'running' || !set.f || live > 15 || document.hidden) return true; const at = ac.currentTime + (o.wait || 0);
  sound(n).then(b => { if (!b || live > 15) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = o.g ?? 1; s.connect(g); let e = g; if (o.pan && ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = Math.max(-.8, Math.min(.8, o.pan)); g.connect(e); } e.connect(fxs); live++; s.onended = () => { live--; e.disconnect(); }; const t0 = Math.max(at, ac.currentTime); s.start(t0);
    if (o.duck) { const q = duck.gain, d = b.duration / (o.rate || 1); q.cancelScheduledValues(t0); q.setTargetAtTime(.35, t0, .08); q.setTargetAtTime(1, t0 + Math.max(.3, d - .8), .5); } }).catch(() => {});
  return true;
};
const big = (n, o) => play(n, { duck: 1, gap: 1.5, ...o });

// ---------- music ----------
const packs = {}, asked = {}; let cur = null, prev = '', next = 0, moodNow = '', moodAt = 0, want = '', turn = 0, busy = '', tries = {}, quiet = 0;
const got = (n, s) => { packs[n] = s; if (asked[n]) asked[n](); };
const fetchPack = n => packs[n] ? Promise.resolve() : new Promise((ok, no) => { asked[n] = ok; const e = document.createElement('script'); e.src = 'music/' + n + '.js'; e.onload = () => { e.remove(); packs[n] ? ok() : no(); }; e.onerror = () => { e.remove(); no(); }; document.head.append(e); });
const visitors = () => { try { return G.od && Object.values(S().r).some(r => r.c == 'XEN'); } catch { return false; } };
const age = () => { const s = S(); return s && $('start').hidden ? G.te.era() : 0; };
const mood = () => { const s = S(); if (!s || !$('start').hidden || s.over) return 'calm'; return visitors() ? 'alien' : G.atPeace(s.me) ? 'calm' : 'war'; };
const fade = (d = 2) => { if (!cur) return; const c = cur, t = ac.currentTime; cur = null; prev = c.n; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(c.g.gain.value, t); c.g.gain.linearRampToValueAtTime(0, t + d); c.s.onended = null; try { c.s.stop(t + d + .1); } catch {} setTimeout(() => c.g.disconnect(), (d + .5) * 1000); };
const start = async n => {
  if (busy) return; busy = n; const w = want;
  try { const inline = !!packs[n]; await fetchPack(n); const b = await decode(packs[n]); if (!inline) { delete packs[n]; delete asked[n]; } tries[n] = 0; if (want != w || !set.m) { next = NOW(); return; } fade(2.5); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.connect(g); g.connect(mus); const t = ac.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .8); s.start(t); cur = { n, s, g }; s.onended = () => { if (cur && cur.s == s) { cur = null; prev = n; g.disconnect(); next = NOW() + (moodNow == 'calm' ? rnd(5, 12) : rnd(1, 3)); panel(); } }; panel(); }
  catch { tries[n] = (tries[n] || 0) + 1; next = NOW() + 20; } finally { busy = ''; }
};
const list = () => LISTS[want.split(' ')[0]][+want.split(' ')[1]], choose = () => { const L = list().filter(n => (tries[n] || 0) < 3); if (!L.length) return null; if (!L.includes(prev) && !(cur && L.includes(cur.n))) { turn = 0; return L[0]; } turn++; const i = L.indexOf(cur ? cur.n : prev); return L[(i + 1) % L.length]; };
const skip = () => { if (!ac || !set.m) return; prev = cur ? cur.n : prev; const n = choose(); if (n) start(n); };
const conduct = () => {
  if (!ac || ac.state != 'running' || !set.m || own) return; const t = NOW(), k = mood() + ' ' + age();
  if (k != want) { if (k != moodAt.k) moodAt = { k, t }; const calmer = want && !/^calm/.test(want) && /^calm/.test(k), same = want && want.split(' ')[0] == k.split(' ')[0]; if (same || !want || t - moodAt.t > (calmer ? 9 : .8)) { const first = !want; want = k; const m = k.split(' ')[0]; if (m != moodNow) { moodNow = m; const L = list(); if (!cur || cur.n != L[0]) { if (cur) fade(m == 'calm' ? 4 : 1.6); prev = ''; next = first ? t : t + (m == 'calm' ? 2 : .6); } } } }
  else moodAt = {};
  if (!cur && !busy && want && t > next && t > quiet) { const n = choose(); if (n) start(n); }
};

// ---------- the map: fighting you can see ----------
const where = (x, y) => { const c = MV.cam, f = MV.free; let d = x - c.x; if (d > MAP.W / 2) d -= MAP.W; if (d < -MAP.W / 2) d += MAP.W; const px = d * c.k / (f.w / 2 || 1), py = (y - c.y) * c.k / (f.h / 2 || 1); return Math.abs(px) < 1.1 && Math.abs(py) < 1.1 ? { pan: px * .7, g: Math.min(1, .35 + c.k * .16) } : null; }, at = id => { const r = G.RM[id]; return r ? where(r.x, r.y) : null; };
const gunfire = () => {
  if (!UI.play || S().q.length || MV.lay.fx === 0) return; const y = G.year(), B = S().bat, L = Object.keys(B).map(id => [B[id], at(id)]).filter(x => x[1]); if (!L.length) return; const r = Math.random(), [b, w] = pick(L), busyness = Math.min(1.7, .7 + L.length * .3), far = y > 2045, o = (g, gap) => ({ g: g * w.g * rnd(.5, 1), pan: w.pan + rnd(-.15, .15), rate: rnd(.88, 1.12), gap });
  if (r < .3 * busyness) play(far && Math.random() < .7 ? pick(['ray0', 'ray1']) : 'rifle' + Math.floor(rnd(0, 3)), o(.34)); else if (r < .4 * busyness) play(far ? 'ray1' : y < 1960 ? 'mg0' : 'mg1', o(.3, .7)); else if (r < .5 * busyness) play(pick(['gun0', 'gun1']), o(.42, .5)); else if (r < .55 * busyness) play(pick(['boom0', 'boom1']), o(.4, .8)); else if (r < .57 * busyness && (b.aa || b.da)) play(y < 1952 ? 'prop' : y > 2022 && Math.random() < .6 ? 'drone' : 'jet', { ...o(.5, 5), rate: rnd(.95, 1.06) });
};

// ---------- what happens in the game ----------
const wire = () => G.year() < 1955 ? 'wire0' : G.year() < 1990 ? 'wire1' : G.year() < 2045 ? 'wire2' : 'wire3';
const ART = { dance: 'disco', back: 'return' }; let lastArt = '';
const art = (a, after) => { const n = ART[a] || a; if (!(globalThis.SNFX || {})[n]) return false; if (after && lastArt == a) return play('paper'); lastArt = a; if (a == 'storm') play('thunder', { wait: 1.2, g: .8 }); if (a == 'beast') play('stomp', { wait: 2.3 }); return big(n); };
const STOP = {
  attacked: e => { if (e.betray) big('betray'); big('siren', { g: .7, wait: e.betray ? 2.2 : 0 }); big('war', { wait: e.betray ? 4 : 1.8 }); }, call: () => big('callup'), conf: () => big('summit'), cdr: e => big(e.why == 'old' ? 'ruler' : 'bad'), ruler: () => big('ruler'), victory: () => { big('good'); play('crowd', { wait: 1.5, g: .7 }); }, crisis: () => { play('crowd'); big('bad', { wait: .8 }); }, summon: () => big('callup'), summit: () => big('summit'), race: () => big('beep'), built: () => { big('rocket'); big('grand', { wait: 2.6 }); }, canbuild: () => big('idea'), labidle: () => play('beep', { g: .6 }), arrive: e => big(globalThis.TYPES && TYPES[e.t] ? 'unit' : 'ship'), lead: e => big(e.n == me() ? 'good' : 'bad'), card: () => play('card'), leak: e => { const t = S().tre.find(t => t.id == e.t); play('leak'); if (t && (t.a == me() || t.b == me())) big('betray', { wait: .9, g: .8 }); }, secret: () => play('rumour'), due: () => play('rumour'), warn: () => play('rumour'), year: () => play('year'), offer: () => big('offer'),
  spy: e => ({ lost: () => big('caught'), warn: () => big('caught'), boom: () => play('boom1'), first: () => play('beep'), old: () => play('beep') }[e.w] || (() => play('rumour')))(),
  event: e => { const E = G.hi.EV[e.id]; let a; try { a = E && E.od && E.art(e.c); } catch {} if (!(a && art(a))) play('card'); },
  news: e => { const t = e.title || ''; if (e.art && art(e.art, 1)) return; if (e.bad) return big('betray'); if (/Moon/.test(t)) { big('rocket'); return big('grand', { wait: 2.6 }); } if (/standoff ends/.test(t)) return big('peace'); if (/ attacks /.test(t)) return big('war', { g: .6 }); if (/holds its breath/.test(t)) return big('siren', { g: .6 }); if (/surrenders/.test(t)) return big('ruler'); if (/lost|is gone|gives up/.test(t)) return big('bad'); if (e.ru) return play('crowd', { g: .8 }); if (/friends are in power|joins/.test(t)) return big('good'); play(wire()); },
};
let seen = null, seenR = null, was = null;
const watch = () => {
  const s = S(); if (!s || !$('start').hidden) { seen = null; was = s; return; } if (was != s) { was = s; seen = s.q[0] || null; seenR = null; return; }
  const e = s.q[0] || null; if (e != seen) { seen = e; seenR = null; if (e) { try { (STOP[e.k] || (() => play('paper')))(e); } catch {} } }
  else if (e && e.k == 'summit') { const k = e.i + (e.r ? 'r' : ''); if (seenR != null && seenR != k) { if (e.r) { play('gavel'); play(e.r.pass ? 'yes' : 'no', { wait: .5 }); } else play('paper'); } seenR = k; }
};
const wrap = (k, f) => { const old = G[k]; G[k] = (...a) => { const r = old && old(...a); try { f(...a); } catch {} return r; }; };
wrap('onNews', (t, k, who = []) => {
  const m = me(), mine = who.includes(m);
  if (k == 'war') return mine ? big('war', { gap: 5 }) : play(wire(), { gap: 5, g: .8 }); if (k == 'leak') return play('leak', { gap: 5, g: .8 });
  if (/^Your scientists finished/.test(t)) return play('idea', { gap: 2, g: .8 }); if (/^New ships join|is ready in the/.test(t)) return play('ship', { gap: 6, g: .6 }); if (/ finished(, level \d+)?\.$/.test(t) && k == 'good') return play('build', { gap: 3, g: .7 }); if (/history card/.test(t)) return play('card', { gap: 3 }); if (/^You caught spies/.test(t)) return play('caught', { gap: 4, g: .7 });
  if (/^Battle in the|^Your attack|^You held|^You took|took .* from you/.test(t)) return; if (mine && (k == 'bad' || k == 'good')) play(wire(), { gap: 4, g: .7 });
});
const GOOD = '#63cf8b', BAD = '#ff7a5c';
wrap('onBattle', (id, won, B) => { const e = globalThis.BT && BT.EV.filter(e => e.k == 'end' && e.id == id).pop(), w = at(id); if (e && e.col == GOOD) big(e.txt == 'Held' ? 'held' : 'wing', { gap: 2.5 }); else if (e && e.col == BAD) big('loss', { gap: 2.5 }); else if (w) play('boom1', { g: .3 * w.g, pan: w.pan, gap: 1.5 }); });
wrap('onStrike', (a, b, stop) => { const w = at(b) || at(a), mine = [a, b].some(id => S().r[id].c == me()); if (!w && !mine) return; const o = { pan: w ? w.pan : 0, g: w ? .9 : .5, gap: .25 }; play('launch', o); play(stop ? 'stopped' : 'boom0', { ...o, wait: stop ? 1.1 : 1.3 }); });
wrap('onSea', e => { const q = SEAS[e.z], w = q && where(q[1], q[2]), m = me(), mine = e.a == m || e.b == m; if (!w && !mine) return; const g = w ? .8 * w.g : .45, pan = w ? w.pan : 0; if (G.year() > 1938 && Math.random() < .4) play('ping', { g: g * .6, pan, gap: 3 }); play('naval', { g, pan, gap: 1.2 }); if (e.la + e.lb) play('splash', { g: g * .7, pan, wait: 1.5, gap: 1.2 }); if (mine && e.win) big((e.a == m) == (e.win > 0) ? 'wing' : 'loss', { wait: 2.2, gap: 4, g: .8 }); });
wrap('onOver', () => { const o = S().over; if (ac && cur) fade(1); quiet = NOW() + 9; big(o && o.win ? 'win' : 'defeat', { gap: 5 }); if (o && o.win) play('crowd', { wait: 2.6, g: .8 }); });

// ---------- taps ----------
const TAP = { back: 'back', close: 'back', tab: 'tap', begin: 'go', cont: 'go', sign: 'sign', expose: 'leak', gift: 'offer', war: '', propose: 'paper', vote: '', obey: 'gavel', raze: 'boom1', send: 'go', all: 'go', study: 'go', bld: 'go', nbuild: 'go', satgo: 'go', decide: 'sign', law: 'sign', reform: 'sign', event: 'go', pickcard: 'go', rollroad: 'go', spysend: 'paper', court: 'offer', arms: 'offer', msign: 'sign', nextmo: '', strike: '' };
const tap = s => { const [k, x, y] = s.split(':'), e = S() && S().q[0], peace = d => d && d.cl && d.cl.some(c => c.k == 'peace'); if (k == 'q') { if (x == 'take') { play('sign'); if (peace(e && e.d)) big('peace', { wait: .9 }); return; } if (x == 'call') return y == '1' ? play('sign') : big('bad', { g: .7 }); if (x == 'due') return y == '1' ? play('sign') : big('betray', { g: .8 }); return play(x == 'keepwar' ? '' : 'go'); } if (k == 'sign') { play('sign'); if (peace(UI.d)) big('peace', { wait: .9 }); return; } const n = TAP[k] ?? (/^(power|mini|region|go|deal|add|what|build|tech|field|fleet|design|motion|sat|paths|summit|ideas|yard|types|help)$/.test(k) ? 'open' : 'tap'); if (n) play(n); };
addEventListener('click', e => { wake(); const b = e.target.closest && e.target.closest('button'); if (!b || b.disabled) return; if (b.id == 'snd' || b.dataset.a == 'sound') return toggle(); if (b.id == 'sndnext') { play('tap'); return skip(); } if (b.id == 'play') return play(UI.play ? 'pause' : 'play'); if (b.dataset.a) { try { tap(b.dataset.a); } catch {} } else play('tap'); }, true);
for (const k of ['pointerup', 'touchend', 'keydown']) addEventListener(k, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) return rest(); if (!ac || !on()) return; const t0 = ac.currentTime; ac.resume().catch(() => {}); setTimeout(() => { if (!document.hidden && ac.currentTime <= t0 + .05) stuck = 1; }, 900); }); addEventListener('pagehide', rest);

// ---------- the volume panel ----------
const css = document.createElement('style'); css.textContent = `#sndp{position:fixed;z-index:7;width:min(320px,calc(100vw - 24px));background:#13242c;border:1px solid var(--line);border-radius:6px;padding:10px 14px 12px;touch-action:none}#sndp[hidden]{display:none}#sndp label{display:flex;justify-content:space-between;margin-top:8px;font-weight:600}#sndp label span{color:var(--dim);font-weight:500}#sndp input{-webkit-appearance:none;appearance:none;width:100%;height:40px;margin:0;background:none;display:block;touch-action:none}#sndp input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:var(--line)}#sndp input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:13px;background:var(--hi);margin-top:-10px}#sndp input::-moz-range-track{height:6px;border-radius:3px;background:var(--line)}#sndp input::-moz-range-thumb{width:26px;height:26px;border:0;border-radius:13px;background:var(--hi)}#sndp .row{align-items:center;gap:10px}#sndnext{flex:none}#snds{position:fixed;z-index:6;right:calc(12px + var(--r));top:calc(10px + var(--t));width:46px;padding:0;background:#13242c;border:1px solid var(--line)}#snds[hidden]{display:none}#start .top h1{padding-right:56px}#snd.on{background:var(--hi)!important;color:#1c1405}@media(max-width:759px){#snd{position:fixed;right:calc(10px + var(--r));top:calc(10px + var(--t))}}`; document.head.append(css);
const ICON = off => `<svg viewBox="0 0 20 20" width="21" height="21" style="display:block;margin:auto"><path d="M2 7.500h3.500L10.500 3v14l-5-4.500H2z" fill="currentColor"/>${off ? '<path d="m13 7.500 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="1.800"/>' : '<path d="M13 7q2 3 0 6m2.500-8.500q4 5.500 0 11" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/>'}</svg>`;
const box = document.createElement('div'); box.id = 'sndp'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Sound'); const sb = document.createElement('button'); sb.id = 'snds'; sb.dataset.a = 'sound'; sb.setAttribute('aria-label', 'Sound'); sb.hidden = true; document.body.append(box, sb);
const pc = v => v ? Math.round(v * 100) + '%' : 'Off', icons = () => { const h = ICON(!on()); for (const b of [sb, $('snd')]) if (b && b.innerHTML != h && b.dataset.i != h) { b.innerHTML = h; b.dataset.i = h; } };
const panel = () => { icons(); const b = $('snd'); if (b) b.classList.toggle('on', !box.hidden); if (box.hidden) return; $('sndm').textContent = pc(set.m); $('sndf').textContent = pc(set.f); $('sndt').textContent = own ? 'Your own music is playing.' : !set.m ? 'Music is off.' : cur ? `Now playing: ${TITLES[cur.n]}` : 'The music takes a short break.'; $('sndnext').disabled = !set.m || own; };
const build = () => { box.innerHTML = `<div class="row"><h3>Sound</h3><button class="x" data-a="sound" aria-label="Close">✕</button></div><label for="sndmi">Music <span id="sndm"></span></label><input id="sndmi" type="range" min="0" max="100" step="5" value="${Math.round(set.m * 100)}"><label for="sndfi">Effects <span id="sndf"></span></label><input id="sndfi" type="range" min="0" max="100" step="5" value="${Math.round(set.f * 100)}"><div class="row" style="margin-top:4px"><span class="sm dim" id="sndt" style="flex:1"></span><button id="sndnext">Next piece</button></div><p class="sm dim" style="margin-bottom:0">Listening to your own music? Slide Music to zero and keep the effects.</p>`;
  const go = (id, k) => { const i = $(id); i.oninput = () => { set[k] = +i.value / 100; try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} level(); if (k == 'm' && !set.m && ac && cur) fade(.4); if (k == 'm' && set.m) next = Math.min(next, NOW()); on() ? wake() : rest(); panel(); }; i.onchange = () => { wake(); if (k == 'f') play('open'); }; }; go('sndmi', 'm'); go('sndfi', 'f'); };
const toggle = () => { const show = box.hidden; if (show) { build(); box.hidden = false; const from = sb.hidden ? $('snd') : sb, r = from.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight; box.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px'; box.style.top = Math.max(12, r.top > innerHeight / 2 ? r.top - h - 8 : Math.min(innerHeight - h - 12, r.bottom + 8)) + 'px'; play('open'); } else { box.hidden = true; play('back'); } panel(); };
addEventListener('pointerdown', e => { if (!box.hidden && !e.target.closest('#sndp,#snd,#snds')) { box.hidden = true; panel(); } }, true); addEventListener('resize', () => { if (!box.hidden) { box.hidden = true; panel(); } });

let n = 0; setInterval(() => { if (document.hidden) return; sb.hidden = $('start').hidden; watch(); if (ac && ac.state == 'running' && S() && $('start').hidden && !S().over) gunfire(); if (++n % 3 == 0) conduct(); }, 160); icons();
return { play, got, skip, set, other: v => { own = !!v; if (own && ac && cur) fade(.6); level(); panel(); }, TITLES, LISTS, STOP, get log() { return log; }, get now() { return cur ? cur.n : ''; }, get ac() { return ac; }, get want() { return want; } };
})();
