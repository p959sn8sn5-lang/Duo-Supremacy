// How smooth the game runs here. Three things: a small speed display, a report the player can copy ("Tell Claude it was slow"),
// and a lighter map by itself when the device can't keep up (SET.light: part of the sharpness, SET.gap: shortest time between two pictures). Touches no rule and no save.
'use strict';
globalThis.METER = (() => {
const KEY = 'duo-meter', $ = id => document.getElementById(id), now = () => performance.now(), root = document.documentElement;
let set = { show: 0, auto: 1, lv: 0 }; try { Object.assign(set, JSON.parse(localStorage.getItem(KEY))); } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} };

// ---------- lighter by itself ----------
// The steps: how sharp the map is drawn, and how long at least between two pictures while time runs.
const STEPS = [[1, 0], [.8, 34], [.62, 42], [.5, 50]];
const use = () => { const [q, g] = STEPS[set.auto ? set.lv : 0] || STEPS[0], old = SET.light || 1; SET.light = q; SET.gap = g; if (old != q && globalThis.MV && MV.resize && G.S) { MV.resize(); MV.dirty = true; } };
if (!(set.lv >= 0 && set.lv < STEPS.length)) set.lv = 0; use();

// ---------- measuring ----------
const KINDS = { move: 'moving the map', time: 'time running', page: 'a window open', still: 'standing still' }, H = {}, T = { day: [0, 0, 0], map: [0, 0, 0] }, LATE = []; for (const k in KINDS) H[k] = { n: 0, ms: 0, b: new Uint32Array(64) };
const GAPS = []; let last = 0, kind = 'still', used = {}, t0 = now(), best = 99, shown = 0;
const mid = (a, f = .5) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, s.length * f | 0)] : 0; };
const part = (h, f) => { let n = h.n * f; for (let i = 0; i < 64; i++) if ((n -= h.b[i]) < 0) return i * 4 + 2; return 254; };
const open = () => { const v = globalThis.UI && UI.v; return v ? String(v.k || v) : document.querySelector('#sets:not([hidden])') ? 'settings' : ''; };
const wrap = (o, k, n) => { const f = o && o[k]; if (!f) return; o[k] = function () { const t = now(); try { return f.apply(this, arguments); } finally { const d = now() - t, q = T[n]; q[0]++; q[1] += d; if (d > q[2]) q[2] = d; used[n] = (used[n] || 0) + d; } }; };
const look = t => { requestAnimationFrame(look); const d = t - last; last = t; const u = used; used = {}; if (!(d > 0 && d < 3000) || document.hidden || !G.S || !$('start').hidden) { rest = Math.max(rest, t + 10000); return; } // the first ten seconds after loading don't count
  const k = MV.moving ? 'move' : open() ? 'page' : globalThis.UI && UI.play ? 'time' : 'still', h = H[k]; h.n++; h.ms += d; h.b[Math.min(63, d / 4 | 0)]++; kind = k; if (d > 3 && d < best) best = d;
  if (d > 100) { LATE.push({ d: Math.round(d), k, o: open(), day: Math.round(u.day || 0), map: Math.round(u.map || 0), at: Math.round((t - t0) / 1000), t }); LATE.sort((a, b) => b.d - a.d); LATE.length = Math.min(LATE.length, 10); }
  GAPS.push([t, d, k, u.day || 0, u.map || 0]); while (GAPS.length && t - GAPS[0][0] > 4000) GAPS.shift(); if (t - shown > 1000) { shown = t; if (set.show) show(); if (set.auto) watch(t); } };

// Too slow for four seconds while the map moves or time runs: one step lighter. If that didn't help, the map isn't the reason: back again, and no more tries today.
// A PC with time to spare draws marching troops at the full speed of its screen (SET.brisk), or else at about 60 a second. If pictures come late, it goes back for the rest of the session.
const GEAR = [0, 15]; let gear = 0, up = null; const brisk = (t, m) => { const d = GAPS.map(g => g[1]), ref = mid(d); if (up) { const ok = m < up * 1.25; if (!ok) { gear++; SET.brisk = GEAR[gear]; up = gear < GEAR.length ? up : null; } else if (!brisk.ok) brisk.ok = 1; rest = t + (ok ? 2000 : 5500); GAPS.length = 0; return true; } const q = GAPS.filter(g => g[4] > .5); if (gear < GEAR.length && root.classList.contains('pc') && !SET.v.fc && SET.v.fps <= 30 && !set.lv && ref > 3 && ref < 20 && m < ref * 1.15 && q.length > 20 && mid(q.map(g => g[4])) < Math.max(4, ref * .6)) { up = ref; SET.brisk = GEAR[gear]; rest = t + 5500; GAPS.length = 0; return true; } };
let trial = null, rest = 0, off = false; const watch = t => { if (set.lv) { const q = GAPS.filter(g => g[4] > .5).map(g => g[4]); SET.gap = Math.max(STEPS[set.lv][1], q.length ? Math.min(160, 2.5 * mid(q)) : 0); } /* the map never takes more than a part of the time */ const l = GAPS.filter(g => g[2] == 'move' || g[2] == 'time' || g[2] == 'page' && UI.play).map(g => Math.min(120, g[1] - g[3])); if (off || t < rest || MV.moving || l.reduce((a, b) => a + b, 0) < 2500) return; const m = l.reduce((a, b) => a + b, 0) / l.length;
  if (!trial && brisk(t, m)) return;
  if (trial) { if (m > trial.m * .9) { set.lv = trial.lv; off = true; } trial = null; keep(); use(); rest = t + 6000; GAPS.length = 0; return; }
  if (m > 40 && set.lv < STEPS.length - 1) { trial = { m, lv: set.lv }; set.lv++; use(); rest = t + 5500; GAPS.length = 0; } };

// ---------- what the browser says about late pictures ----------
const LONG = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) { const s = (e.scripts || []).slice().sort((a, b) => b.duration - a.duration)[0]; LONG.push({ d: Math.round(e.duration), s: s ? `${s.sourceFunctionName || s.invoker || ''} ${Math.round(s.duration)}` : '', p: Math.round(e.startTime + e.duration - (e.styleAndLayoutStart || e.startTime + e.duration)), at: Math.round((e.startTime - t0) / 1000) }); LONG.sort((a, b) => b.d - a.d); LONG.length = Math.min(LONG.length, 8); } }).observe({ type: 'long-animation-frame', buffered: true }); } catch {}
const card = () => { try { const g = document.createElement('canvas').getContext('webgl'); if (!g) return 'none'; const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); const q = g.getExtension('WEBGL_lose_context'); if (q) q.loseContext(); return n; } catch { return 'unknown'; } };
const fps = h => h.ms ? Math.round(1000 * h.n / h.ms) : 0, avg = q => q[0] ? (q[1] / q[0]).toFixed(1) : '0';
// Nothing about the player in here: only the device, the campaign's date and size, and times.
const report = () => { const s = G.S, n = navigator, br = (n.userAgent.match(/(Edg|Chrome|Firefox|Version)\/[\d.]+/g) || []).join(' '), c = $('map'); let size = 0; try { size = JSON.stringify(s).length; } catch {}
  const L = ['The game was slow. Speed report', `Screen ${screen.width}x${screen.height}, window ${innerWidth}x${innerHeight}, scaling ${Math.round(devicePixelRatio * 100)}%, map drawn at ${c.width}x${c.height}`, `Graphics card: ${card()}`, `Processor cores ${n.hardwareConcurrency || '?'}, memory ${n.deviceMemory || '?'} GB or more, ${/Windows/.test(n.userAgent) ? 'Windows' : /iPhone|iPad/.test(n.userAgent) ? 'iPhone' : 'other system'}, ${br}`, `Screen's own speed about ${best < 99 ? Math.round(1000 / best) : '?'} pictures a second`,
    `Settings: sharpness ${SET.v.q}, pictures ${SET.v.fps}, lighter by itself ${set.auto ? 'on, step ' + set.lv : 'off'}${off ? ' (did not help)' : ''}${SET.brisk >= 0 ? ', every picture' + (SET.brisk ? ' up to 60' : '') : ''}`];
  if (s) L.push(`Campaign: ${G.dateText ? G.dateText() : ''}, started ${(s.cast || {}).w ?? '?'}, ${s.war.length} wars, save ${Math.round(size / 1024)} KB, speed step ${UI.speed}`);
  L.push(`Open for ${Math.round((now() - t0) / 1000)} seconds`); for (const k in H) if (H[k].n > 20) L.push(`${KINDS[k]}: ${fps(H[k])} pictures a second, one in twenty takes over ${part(H[k], .95)} ms`);
  L.push(`A day takes ${avg(T.day)} ms, at most ${Math.round(T.day[2])}. A map picture ${avg(T.map)} ms, at most ${Math.round(T.map[2])}`);
  if (LATE.length) L.push('Longest waits: ' + LATE.slice(0, 8).map(x => `${x.d} ms (${x.k}${x.o ? ' ' + x.o : ''}, day ${x.day}, map ${x.map}, at ${x.at} s)`).join('; ')); if (LONG.length) L.push('Busiest: ' + LONG.slice(0, 6).map(x => `${x.d} ms (${x.s}, page ${x.p}, at ${x.at} s)`).join('; ')); return L.join('\n'); };
const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch {} const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok; };
const tell = async b => { const t = report(), ok = await copy(t); if (ok) { b.textContent = 'Copied. Paste it in the chat'; setTimeout(() => { b.textContent = NAME; }, 6000); return; } let a = b.parentElement.querySelector('textarea'); if (!a) { a = document.createElement('textarea'); a.readOnly = true; a.rows = 6; a.style.cssText = 'width:100%;user-select:text;-webkit-user-select:text'; b.after(a); } a.value = t; a.focus(); a.select(); };
const NAME = 'Tell Claude it was slow', button = `<button data-meter="tell">${NAME}</button>`;
addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-meter]'); if (!b) return; e.preventDefault(); e.stopPropagation(); tell(b); }, true);

// ---------- the display ----------
let el = null; const why = l => { const s = [0, 0, 0]; let all = 0; for (const g of l) all += g[1]; const d = l.reduce((a, g) => a + g[3], 0), slow = l.filter(g => g[1] > 34).length; if (slow < 3) return 'Nothing slows it'; return d > all * .3 ? 'Slowed by the rivals thinking' : open() ? 'Slowed by the open window' : 'Slowed by drawing the map'; };
const show = () => { if (!set.show) { if (el) el.hidden = true; return; } if (!el) { el = document.createElement('div'); el.id = 'speedo'; document.body.append(el); } const l = GAPS.filter(g => last - g[0] < 2000), ms = l.reduce((a, g) => a + g[1], 0), f = ms ? Math.round(1000 * l.length / ms) : 0; el.hidden = !G.S || !$('start').hidden; const a = `<b class="${f < 30 ? 'bad' : f > 50 ? 'good' : ''}">${f}</b> pictures a second<small>${why(l)}. Longest wait ${Math.round(Math.max(0, ...l.map(g => g[1])))} ms</small>`; if (!el.firstChild) el.innerHTML = `<div></div>${button}`; el.firstChild.innerHTML = a; };
(globalThis.SETS ||= []).push({ g: 'Video', t: 'Lighter map when it is slow', d: () => set.auto && set.lv ? 'The map is drawn a little less sharp now, so that it moves smoothly.' : 'If the device can’t keep up, the map is drawn less sharp by itself.', get: () => set.auto, put: x => { set.auto = +x; set.lv = 0; off = false; trial = null; keep(); use(); }, std: 1 },
  { g: 'Video', t: 'Speed display', d: 'A small sign that shows how smoothly the game runs and what slows it.', get: () => set.show, put: x => { set.show = +x; keep(); show(); }, std: 0 },
  { g: 'Video', t: 'Was it slow?', d: 'Copies a short report about this device and the waits. Paste it in the chat with Claude. Nothing is sent by itself.', html: () => button });
const st = document.createElement('style'); st.textContent = '#speedo{position:fixed;left:calc(8px + var(--l,0px));bottom:calc(190px + var(--b,0px));z-index:3;padding:7px 10px;background:#0b1014e6;border:1px solid var(--medge,#58707c);color:var(--mink,#e8eef0);font-size:14px;line-height:1.3;pointer-events:none}#speedo[hidden]{display:none}#speedo b{font:700 20px/1 "Barlow Condensed",sans-serif;font-variant-numeric:tabular-nums}#speedo small{display:block;color:var(--mdim,#9fb0b7);font-size:13px}#speedo button{pointer-events:auto;margin-top:6px;min-height:34px;padding:4px 10px;font-size:14px}@media(orientation:portrait){#speedo{bottom:auto;top:calc(112px + var(--t,0px))}}html.desk.pc #speedo{bottom:calc(190px + var(--b,0px));top:auto;zoom:var(--dz,1)}#speedo:has(~#sets:not([hidden])){display:none}'; (document.head || root).append(st);
setTimeout(() => { if (globalThis.MIND) wrap(MIND, 'day', 'day'); else wrap(G, 'day', 'day'); wrap(MV, 'draw', 'map'); requestAnimationFrame(look); });
return { report, set, show, get off() { return off; }, STEPS };
})();
