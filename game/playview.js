// "Learn from how I play": notes how the game is used, so that Claude can make it better. Off until the player turns it on in Settings, Gameplay.
// What it may hold: names of pages and buttons from the game's own code, keys outside of text fields, places of clicks, and times. Never what somebody types, never names the player gave, never anything outside this window.
// It stays on this device (localStorage "play-notes", not part of backups) and nothing is sent. The player saves or copies the report.
// Costs next to nothing: the mouse is looked at ten times a second, the open page four times a second.
'use strict';
globalThis.LEARN = (() => {
const ON = 'play-learn', KEY = 'play-notes', GX = 24, GY = 14, $ = id => document.getElementById(id), now = () => performance.now();
const blank = () => ({ v: 1, from: Date.now(), n: 0, ms: 0, run: 0, size: '', pages: {}, go: {}, hit: {}, dead: {}, again: {}, keys: {}, hover: {}, wait: {}, speed: {}, map: {}, ask: {}, pong: {}, moved: 0, heat: new Array(GX * GY).fill(0), taps: new Array(GX * GY).fill(0), trail: [] });
let on = false, D = null, dirty = false; try { on = localStorage.getItem(ON) == '1'; } catch {}
const read = () => { let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch {} return d && d.v == 1 && d.pages && d.heat && d.heat.length == GX * GY ? { ...blank(), ...d } : blank(); };
const keep = () => { if (!on || !D || !dirty) return; dirty = false; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
// A counter that can't grow without end: at 250 names the rarest half goes.
const add = (o, k, n = 1) => { o[k] = Math.round(((o[k] || 0) + n) * 10) / 10; dirty = true; const l = Object.keys(o); if (l.length > 250) for (const x of l.sort((a, b) => o[a] - o[b]).slice(0, 125)) delete o[x]; };

// ---------- what is open ----------
const FULL = ['sets', 'cheats', 'camps', 'find', 'rewind', 'news', 'hb', 'tree', 'space', 'chs', 'dkeys', 'film', 'flagroom', 'sndp', 'tale'], shown = e => e && !e.hidden && e.offsetWidth > 0;
const page = () => { if (!globalThis.G || !G.S || !$('start').hidden) return shown($('title')) || document.body.classList.contains('staged') ? 'title' : 'start'; for (const i of FULL) if (shown($(i))) return i; const v = UI.v, q = G.S.q && G.S.q[0]; if (q && !(v && v.k == 'menu')) return 'ask ' + word(q.k); const w = $('app').dataset.win; return w ? word(w) : v ? word(v.k) : $('app').classList.contains('slim') ? 'map' : 'tab-' + word(UI.tab); };
const word = s => (String(s || '').match(/^[a-z][\w-]{0,18}/i) || ['?'])[0];
// Only these actions keep their second half, because it is always a word from the game.
const OPEN = /^(tab|go|set|cp|rw|part|rank|econ|gspick|title|lay|fold|sort)$/;
const button = b => { const d = b.dataset, a = d.a || ''; if (a) { const [x, y] = a.split(':'); return word(x) + (y && OPEN.test(x) && /^[a-z][a-z-]{0,14}$/i.test(y) ? ':' + y : ''); } for (const k in d) if (k != 'raw') return k + (/^(ct|ctl|cdk|dk|set|cp|rw|lay|learn|meter|kb)$/.test(k) && /^[a-z][a-z-]{0,11}$/.test(d[k]) ? '=' + d[k] : ''); return b.id ? '#' + word(b.id) : 'button .' + word(b.className || 'plain'); };
const spot = e => { let t = e; while (t && t != document.body && !t.id) t = t.parentElement; return e.tagName.toLowerCase() + (typeof e.className == 'string' && e.className ? '.' + word(e.className.trim()) : '') + ' in ' + (t && t.id ? '#' + word(t.id) : 'page'); };

let cur = '', since = 0, prev = '', prevMs = 0, how = 'by itself', act = 0, step = 0, sp = null, runs = null, asked = 0, hov = null, hovAt = 0, hovDone = false, at = null, lastMove = 0, lastTap = null, t00 = 0;
const trail = s => { D.trail.push([Math.round((Date.now() - D.from) / 1000), s]); if (D.trail.length > 400) D.trail.splice(0, 100); dirty = true; };
const leave = t => { if (!cur) return; const s = (t - since) / 1000, p = D.pages[cur] ||= { n: 0, s: 0, q: 0, c: 0, w: 0 }; p.n++; p.s = Math.round(p.s + s); if (s < 2 && !/^(map|ask|title|start)/.test(cur)) p.q++; dirty = true; };
const look = () => { if (!on || !D || document.hidden) { act = 0; return; } const t = now(); if (t00) { const d = Math.min(1000, t - t00); D.ms += d; if (globalThis.UI && UI.play) D.run += d; } t00 = t; const k = page();
  if (k != cur) { leave(t); if (cur) { add(D.go, cur + ' > ' + k); if (k == prev && t - since < 10000 && !/^(map|ask)/.test(k) && !/^(map|ask)/.test(cur)) add(D.pong, [cur, k].sort().join(' and ')); } trail(k + ' (' + (t - act < 1500 ? how : 'by itself') + ')'); how = 'by itself'; prev = cur; cur = k; since = t; }
  if (globalThis.UI && G.S) { if (sp != null && sp != UI.speed) add(D.speed, UI.speed > sp ? 'faster' : 'slower'); sp = UI.speed; const r = !!UI.play; if (runs != null && r != runs) add(D.speed, r ? 'play' : t - act < 700 ? 'paused by the player' : 'paused by the game'); runs = r; }
  // Nobody did anything for eight seconds while time stood still: reading, or stuck. Longer than three minutes is a break.
  if (act && !(globalThis.UI && UI.play)) { const w = t - act; if (w > 8000 && w < 180000) { step = w; } else if (w >= 180000) step = 0; } };
const alive = t => { if (step && act) { const w = D.wait[cur] ||= { n: 0, s: 0 }; w.n++; w.s = Math.round(w.s + step / 1000); dirty = true; } step = 0; act = t; };

// ---------- the player ----------
const cell = e => Math.min(GY - 1, Math.max(0, e.clientY / innerHeight * GY | 0)) * GX + Math.min(GX - 1, Math.max(0, e.clientX / innerWidth * GX | 0));
const HOT = 'button,a,input,select,textarea,label,summary,[data-a],[role=button],[data-ct]';
const down = e => { if (!on || !D || !e.isTrusted) return; const t = now(), x = e.target; alive(t); look(); D.taps[cell(e)]++; const p = D.pages[cur] ||= { n: 0, s: 0, q: 0, c: 0, w: 0 }; p.c++; how = e.button == 2 ? 'right click' : e.pointerType == 'touch' ? 'touch' : 'click';
  let what; if (x.tagName == 'CANVAS' && /^map/.test(x.id)) { what = 'map'; add(D.map, e.button == 2 ? 'right click' : e.button == 1 ? 'middle button' : 'click'); } else { const b = x.closest && x.closest(HOT); if (b && !b.disabled) { what = button(b); add(D.hit, what + ' on ' + cur); how += ' ' + what; } else { what = (b ? 'switched off: ' + button(b) : 'nothing: ' + spot(x)); add(D.dead, what + ' on ' + cur); } }
  if (lastTap && lastTap.what == what && t - lastTap.t < 700 && what != 'map') { if (++lastTap.n == 3) add(D.again, what + ' on ' + cur); lastTap.t = t; } else lastTap = { what, t, n: 1 }; };
const move = e => { if (!on || !D) return; const t = e.timeStamp; if (t - lastMove < 100) return; if (at) D.moved += Math.hypot(e.clientX - at[0], e.clientY - at[1]) / innerWidth; const gap = t - lastMove; lastMove = t; at = [e.clientX, e.clientY]; D.heat[cell(e)] += Math.min(20, Math.round(gap / 100)); dirty = true; alive(now());
  const b = e.target.closest && e.target.closest(HOT); if (b != hov) { hov = b; hovAt = t; hovDone = false; } };
// Resting on something for a second and a half: looking for an explanation.
const rest = () => { if (on && hov && !hovDone && at && now() - lastMove > 1500) { hovDone = true; if (hov.isConnected) add(D.hover, button(hov) + ' on ' + cur); } };
const key = e => { if (!on || !D || !e.isTrusted || e.repeat) return; alive(now()); const x = e.target; if (x && (x.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName))) return; if (globalThis.KB && KB.waiting) return; const k = e.key == 'Escape' ? 'Esc' : globalThis.KB && KB.of(e); if (k) { add(D.keys, word(k)); how = 'key ' + word(k); } else if (!/^(Shift|Control|Alt|Meta|Tab|CapsLock|NumLock)/.test(e.key)) add(D.keys, 'a key without a job'); };
const wheel = e => { if (!on || !D) return; alive(now()); if (e.target.tagName == 'CANVAS') return add(D.map, 'wheel'); const p = D.pages[cur]; if (p) { p.w = Math.round(p.w + Math.abs(e.deltaY) / innerHeight * 10) / 10; dirty = true; } };
// Listening from the first moment, before desk.js, which keeps the keys it uses to itself. While this is off each of them stops at its first word.
for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['keydown', key], ['wheel', wheel]]) addEventListener(n, f, { capture: true, passive: true });
let T = []; const start = () => { D = read(); D.n++; D.size = innerWidth + 'x' + innerHeight; cur = ''; t00 = 0; act = 0; dirty = true; T = [setInterval(() => { look(); rest(); }, 250), setInterval(keep, 60000)]; };
const stop = () => { leave(now()); keep(); T.forEach(clearInterval); T = []; };
const put = x => { x = !!x; if (x == on) return; if (!x) { stop(); on = false; } else { on = true; start(); } try { localStorage.setItem(ON, on ? '1' : '0'); } catch {} };
const wipe = () => { try { localStorage.removeItem(KEY); } catch {} D = blank(); D.n = on ? 1 : 0; cur = ''; dirty = false; };

// ---------- the report ----------
const top = (o, n = 25, f = x => x) => Object.entries(o).sort((a, b) => f(b[1]) - f(a[1])).slice(0, n), list = (o, n) => top(o, n).map(([k, v]) => `${v}x ${k}`).join('\n') || 'nothing', grid = g => { const m = Math.max(1, ...g); return Array.from({ length: GY }, (_, y) => g.slice(y * GX, y * GX + GX).map(v => v ? v / m > .5 ? '#' : v / m > .2 ? '+' : v / m > .05 ? '-' : '.' : ' ').join('')).map(l => '|' + l + '|').join('\n'); };
const report = () => { if (on) { look(); } const d = D || read(), min = Math.round(d.ms / 60000), seen = new Set(Object.keys(d.hit).map(k => k.split(' on ')[0].split(':')[0])), all = [...(globalThis.G && G.pages || [])].filter(p => { try { return !p.on || p.on(); } catch { return false; } });
  return [`How the game was played. ${d.n} ${d.n == 1 ? 'session' : 'sessions'}, ${min} minutes, time ran ${Math.round(d.run / 60000)} of them. Window ${d.size}. ${globalThis.G && G.S && G.dateText ? 'Campaign now: ' + G.dateText() : ''}`,
  '\nPAGES: opened, seconds in all, closed within 2 seconds, clicks, screens scrolled', ...top(d.pages, 45, p => p.s).map(([k, p]) => `${k}: ${p.n}, ${p.s} s, ${p.q}, ${p.c}, ${p.w}`),
  '\nCLICKS THAT DID NOTHING', list(d.dead, 30), '\nCLICKED THREE TIMES IN A ROW', list(d.again, 15), '\nBACK AND FORTH BETWEEN TWO PAGES', list(d.pong, 15),
  '\nLONG STOPS (8 seconds or more, time standing still)', top(d.wait, 15, w => w.s).map(([k, w]) => `${w.n}x ${k}, ${w.s} s`).join('\n') || 'none', '\nRESTED THE MOUSE ON', list(d.hover, 25),
  '\nKEYS', list(d.keys, 30), '\nTIME', list(d.speed, 10), '\nMAP', list(d.map, 10), '\nBUTTONS', list(d.hit, 60), '\nFROM PAGE TO PAGE', list(d.go, 40),
  '\nPAGES NEVER OPENED FROM A BUTTON', all.filter(p => !seen.has(String(p.a).split(':')[0])).map(p => p.t).join(', ') || 'none',
  `\nMOUSE: moved ${Math.round(d.moved)} screen widths${min ? ', ' + Math.round(d.moved / min) + ' a minute' : ''}. Where it was:`, grid(d.heat), 'Where it clicked:', grid(d.taps),
  '\nTHE LAST STEPS (seconds since the start of these notes)', d.trail.slice(-150).map(([s, x]) => s + ' ' + x).join('; ')].join('\n'); };
const name = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `Duo play report ${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}.txt`; };
const say = (b, t) => { const o = b.textContent; b.textContent = t; setTimeout(() => { if (b.isConnected) b.textContent = o; }, 6000); };
const save = async b => { keep(); const f = new Blob([report()], { type: 'text/plain' }), n = name();
  if (globalThis.showSaveFilePicker && document.documentElement.classList.contains('pc')) try { const h = await showSaveFilePicker({ id: 'duoplay', suggestedName: n, types: [{ description: 'Text', accept: { 'text/plain': ['.txt'] } }] }), w = await h.createWritable(); await w.write(f); await w.close(); return say(b, 'Saved'); } catch (e) { if (e.name == 'AbortError') return; }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); say(b, 'Saved in Downloads'); };
const copy = async b => { const t = report(); try { await navigator.clipboard.writeText(t); return say(b, 'Copied'); } catch {} const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); say(b, ok ? 'Copied' : 'Could not copy'); };
addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-learn]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const k = b.dataset.learn; if (k == 'save') save(b); else if (k == 'copy') copy(b); else if (b.dataset.sure) { wipe(); b.dataset.sure = ''; b.textContent = 'Erased'; } else { b.dataset.sure = 1; b.textContent = 'Erase for good?'; } }, true);
const some = () => on || !!localStorage.getItem(KEY);
(globalThis.SETS ||= []).push({ g: 'Gameplay', t: 'Learn from how I play', std: 0, get: () => on, put, d: 'Notes which pages you open and for how long, where you click and rest the mouse, which game keys you press, and where you stop. Never what you type, and nothing outside this game. The notes stay on this device. Nothing is sent.' },
  { g: 'Gameplay', t: 'Your play report', on: some, d: 'Save it or copy it, then give it to Claude in the chat to make the game better.', html: () => '<div class="btns" style="margin:0;flex-wrap:nowrap"><button data-learn="save">Save</button><button data-learn="copy">Copy</button><button data-learn="wipe">Erase</button></div>' });
addEventListener('pagehide', () => { if (on) { leave(now()); cur = ''; keep(); } }); document.addEventListener('visibilitychange', () => { if (on && document.hidden) { alive(now()); act = 0; t00 = 0; keep(); } });
if (on) setTimeout(start);
return { report, put, wipe, page, get on() { return on; }, get data() { return D; } };
})();
