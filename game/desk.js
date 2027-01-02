// Playing on a PC: mouse, keyboard and big screens. Phones never get here: everything waits for a device whose main pointer is a mouse or trackpad.
// html.pc = there is a mouse. html.desk = and the window is big enough for the PC layout. Look at the styles at the bottom, they only work under those two.
// Needs from mapview.js: pickAt, panBy, tap. Everything else goes through the same buttons a finger uses, so rules and screens stay in one place.
'use strict';
globalThis.DK = (() => {
const $ = id => document.getElementById(id), root = document.documentElement, mouse = matchMedia('(hover:hover) and (pointer:fine)'), cv = $('map'), esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const Z = () => MV.big || 1, X = e => e.clientX / Z(), Y = e => e.clientY / Z(); // the map counts in points, which are bigger than a pixel on a big screen (see deskui.js)
let pc = false; const SEEN = 'duo-pc', ui = () => globalThis.UI;

// ---------- is something lying over the map? ----------
const front = () => { const f = MV.free, e = document.elementFromPoint((f.x + f.w / 2) * Z(), (f.y + f.h / 2) * Z()), t = e && e.closest('body>*'); return !t || t.id == 'app' || t.id == 'dtip' ? null : t; }; // null: the map is in front
const playing = () => G.S && $('start').hidden && !front(), typing = e => e.target && e.target.closest && e.target.closest('input:not([type=range]):not([type=checkbox]),textarea,select,[contenteditable]');
const press = (...sel) => { for (const s of sel) for (const b of document.querySelectorAll(s)) if (!b.disabled && b.offsetParent) { b.click(); return true; } return false; };

// ---------- mouse on the map ----------
// What is under the mouse, the same way a tap finds it.
const under = (x, y) => { let r = MV.pickAt(x, y); if (globalThis.UM) r = UM.tapAt(x, y, r, i => { const f = MV.free, m = MV.cam, W = MAP.W; let d = G.RM[i].x - m.x; if (d > W / 2) d -= W; if (d < -W / 2) d += W; return Math.hypot(f.x + f.w / 2 + d * m.k - x, f.y + f.h / 2 + (G.RM[i].y - m.y) * m.k - y); }); return r; };
// Troops picked in the panel: [where they are], or null.
const picked = () => { const u = ui(), v = u.v, m = G.S.me, from = v && (v.k == 'region' ? v.id : v.k == 'order' ? v.from : null), st = from && G.S.r[from].st[m]; return from && u.from == from && u.u && G.units(u.u) && st && G.units(st) ? from : null; };
const busy = () => G.S.q.length || G.S.over && !ui().look;
// Right click: send the picked troops. Moving over friendly land happens at once, an attack shows the odds first. Without troops it closes the page.
const order = (x, y) => { if (!playing() || busy()) return; if (globalThis.CTL && CTL.right(x, y)) return; const v = ui().v, m = G.S.me, from = picked(); if (v && v.k == 'fleet') return MV.tap(x, y); if (v && !/^(region|order|sea)$/.test(v.k)) return;
  if (!from) { if (v) leave(); return; } const to = under(x, y); if (!to || to == from) return; const c = G.S.r[to].c; if (!G.atWar(m, c) && !G.access(m, c)) return note(`Your troops may not enter ${G.rn(to)}. ${G.The(c)} would have to let you through. Click it to ask.`, x, y);
  MV.onTap(to); if (!G.atWar(m, c)) press(`#view [data-a="send:${from}:${to}"]`); };
const leave = () => globalThis.DU && DU.on ? DU.shut() : press('#view [data-a="close"]');
let drag = null; // right or middle button held down: move the map
cv.addEventListener('pointerdown', e => { hide(); if (!pc || e.pointerType == 'touch' || !e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} drag = { b: e.button, x: X(e), y: Y(e), far: 0 }; });
cv.addEventListener('pointermove', e => { if (!pc || e.pointerType == 'touch') return; if (drag && !(e.buttons & 6)) drag = null; if (drag) { const dx = X(e) - drag.x, dy = Y(e) - drag.y; drag.far += Math.hypot(dx, dy); if (drag.far > 6) { root.classList.add('grab'); MV.panBy(dx, dy); } drag.x = X(e); drag.y = Y(e); return; } at = [X(e), Y(e)]; if (e.buttons) hide(); else if (!tt) tt = setTimeout(tip, 70); });
addEventListener('pointerup', e => { if (!drag || e.button != drag.b) return; const d = drag; drag = null; root.classList.remove('grab'); if (d.b == 2 && d.far <= 6) order(X(e), Y(e)); });
cv.addEventListener('pointerleave', () => { at = null; hide(); }); addEventListener('blur', () => { drag = null; held.clear(); root.classList.remove('grab'); hide(); });
document.addEventListener('contextmenu', e => { if (pc && !typing(e) && !e.target.closest('a,img')) e.preventDefault(); });
// The wheel zooms in small steps, so it feels smooth. Two fingers on a trackpad arrive as a wheel with Ctrl.
let zt = 0, zx = 0, zy = 0, zr = 0; const zoomStep = () => { const s = Math.abs(zt) < .004 ? zt : zt * .32; zt -= s; MV.zoomAt(Math.exp(s), zx, zy); zr = zt ? requestAnimationFrame(zoomStep) : 0; };
cv.parentElement.addEventListener('wheel', e => { if (!pc || e.target != cv) return; e.preventDefault(); e.stopPropagation(); hide(); const d = e.deltaY * (e.deltaMode == 1 ? 33 : e.deltaMode == 2 ? 400 : 1); zt = Math.max(-1.2, Math.min(1.2, zt - d * (e.ctrlKey ? .01 : .0018) * opt('wheel'))); zx = X(e); zy = Y(e); if (!zr) zr = requestAnimationFrame(zoomStep); }, { capture: true, passive: false });

// ---------- the card beside the mouse ----------
const box = document.createElement('div'); box.id = 'dtip'; box.hidden = true; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
let at = null, tt = 0, was = '', mute = 0; const hide = () => { clearTimeout(tt); tt = 0; if (performance.now() < mute) return; box.hidden = true; was = ''; };
const spot = (x, y) => { box.hidden = false; const w = box.offsetWidth, h = box.offsetHeight, f = MV.free; box.style.transform = `translate(${Math.round(x + 18 + w > f.w - 6 ? Math.max(6, x - w - 14) : x + 18)}px,${Math.round(y + 20 + h > innerHeight / Z() - 6 ? y - h - 12 : y + 20)}px)`; };
const note = (t, x, y) => { box.innerHTML = `<p class="bad">${t}</p>`; was = ''; mute = 0; spot(x, y); mute = performance.now() + 2600; setTimeout(() => { if (performance.now() >= mute) hide(); }, 2650); };
const word = (i, k) => k + ' ' + (k == 1 ? UNITS[i].one : UNITS[i].name.toLowerCase());
const card = id => { if (G.fg && !G.fg.land(id)) return '<b>Unknown land</b><div class="dim">Nobody at home knows who lives there. Click to send explorers.</div>'; const s = G.S, R = s.r[id], r = G.RM[id], m = s.me, own = R.c, from = picked(), war = G.atWar(m, own), rel = own == m ? 'Yours' : war ? 'At war with you' : G.boss(own) == m ? 'Your vassal' : G.allied(m, own) ? 'Ally' : '';
  const st = Object.keys(R.st).filter(n => G.units(R.st[n])), see = st.filter(n => n == m || !G.sp || G.sp.sees(id, n));
  const go = !busy() && from && from != id ? war ? 'Right-click to plan an attack' : G.access(m, own) ? 'Right-click to move here' : '' : '';
  return `<b>${esc(r.name)}</b><div><i style="background:${MV.colOf(own)}"></i>${esc(G.nm(own))}${rel && own != m ? ` <span class="${war ? 'bad' : 'good'}">${rel}</span>` : ''}</div><div class="dim">${TERRAIN[r.t].name}, ${Math.round(R.ind * 10) / 10} industry${r.oil ? `, ${r.oil} oil` : ''}</div>${see.slice(0, 4).map(n => `<div>${n == own ? '' : esc(G.nm(n)) + ': '}${n == 'XEN' ? G.units(R.st[n]) + ' machines' : R.st[n].map((k, i) => k ? word(i, k) : '').filter(Boolean).join(', ')}</div>`).join('')}${see.length < st.length ? '<div class="dim">Troops you can’t see well</div>' : ''}${globalThis.CMD && CMD.region ? CMD.region(id) : ''}${s.bat[id] ? '<div class="bad">Battle going on</div>' : ''}${go ? `<div class="hi">${go}</div>` : ''}`; };
const tip = () => { tt = 0; if (performance.now() < mute) return; if (!pc || !at || !playing() || MV.moving) return hide(); let id = null, h = ''; try { id = under(at[0], at[1]); h = globalThis.CMAP ? CMAP.tip(id, at[0], at[1], card) : id ? card(id) : ''; } catch (e) { console.error(e); } cv.style.cursor = id ? 'pointer' : ''; if (!h) return hide(); if (h != was) box.innerHTML = was = h; spot(at[0], at[1]); };
setInterval(() => { if (pc && at && !box.hidden && !document.hidden && !tt) tip(); }, 1000); // time runs on while the mouse rests

// ---------- keyboard ----------
const opt = k => globalThis.SET ? SET.v[k] : 1; // choices from the Settings page
const held = new Set(), MOVE = { left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] }; let mr = 0, mt = 0;
const glide = t => { if (!held.size && !rim || !playing()) { mr = 0; held.clear(); rim = null; return; } const d = Math.min(50, t - mt) * (held.has('fast') ? 2 : 1) * opt('glide'); mt = t; let x = rim ? rim[0] : 0, y = rim ? rim[1] : 0; for (const k of held) { const m = MOVE[k.split(" ")[1]]; if (m) { x += m[0]; y += m[1]; } } if (x || y) { hide(); MV.panBy(Math.sign(x) * d, Math.sign(y) * d); } mr = requestAnimationFrame(glide); };
// Pushing the mouse against the edge of the screen moves the map, when the player switched that on. Off as soon as the mouse leaves the edge or the window.
let rim = null; const rims = e => { const on = pc && globalThis.SET && (SET.v.edge == 2 || SET.v.edge == 1 && document.fullscreenElement) && !e.buttons && playing(), x = e.clientX, y = e.clientY, a = on ? [x < 3 ? 1 : x > innerWidth - 4 ? -1 : 0, y < 3 ? 1 : y > innerHeight - 4 ? -1 : 0] : [0, 0]; rim = a[0] || a[1] ? a : null; if (rim && !mr) { mt = performance.now(); mr = requestAnimationFrame(glide); } };
addEventListener('mousemove', rims, { passive: true }); document.addEventListener('mouseleave', () => { rim = null; }); addEventListener('blur', () => { rim = null; });
const pace = d => { const r = $('spd'), v = Math.max(+r.min, Math.min(+r.max, ui().speed + d)); r.value = v; if (r.oninput) r.oninput({ target: r }); flash('Speed ' + $('fast').textContent); };
let ft = 0; const flash = t => { let e = $('dflash'); if (!e) { e = document.createElement('div'); e.id = 'dflash'; e.setAttribute('role', 'status'); $('app').append(e); } e.textContent = t; e.style.left = MV.free.w / 2 + 'px'; e.hidden = false; clearTimeout(ft); ft = setTimeout(() => { e.hidden = true; }, 900); };
// Full screen. Chrome and Edge let the game keep Esc for "one step back" then, and holding Esc leaves full screen. Other browsers leave it at once.
const full = () => { const d = document; if (d.fullscreenElement) return void d.exitFullscreen().catch(() => {}); if (root.requestFullscreen) root.requestFullscreen({ navigationUI: 'hide' }).then(() => navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(['Escape'])).catch(() => {}); };
const fullLook = () => { const on = !!document.fullscreenElement; for (const b of document.querySelectorAll('[data-dk="full"]')) { const t = on ? 'Leave full screen' : 'Full screen'; if (b.classList.contains('words')) { if (b.textContent != t) b.textContent = t; } else if (b.ariaLabel != t) { b.setAttribute('aria-label', t); b.innerHTML = svg(on ? OUT : IN); } } };
// The menu gets it too, in words.
const menu = () => { const v = ui() && ui().v, c = v && v.k == 'menu' && $('view').querySelector('[data-a="news"]'); if (c && !$('view').querySelector('[data-dk="full"]')) { c.parentElement.insertAdjacentHTML('beforeend', '<button class="words" data-dk="full">Full screen</button><button data-dk="keys">Mouse and keyboard</button>'); fullLook(); } };
const zoomKey = d => { const f = MV.free; zx = f.x + f.w / 2; zy = f.y + f.h / 2; zt += d; if (!zr) zr = requestAnimationFrame(zoomStep); };
// Esc stops the clock and opens the menu, from the map and from any window. Esc again goes back to the game, and time runs on if it ran before. Pages that fill the whole screen are closed first.
let ran = 0; const inMenu = v => v && /^(menu|set|help|about)$/.test(v.k);
const back = () => { if (keys(0)) return; const f = front(); if (f) { for (const b of f.querySelectorAll('[data-a$=":close"],[data-a="tvback"],[aria-label="Close"]')) if (b.offsetParent) return b.click(); return; } if (!playing()) return;
  const v = ui().v; if (!$('pace').hidden) return $('fast').click(); if (!$('layers').hidden) return press('#layers [data-a="layers"]');
  if (!inMenu(v)) { ran = ui().play; return $('mm').click(); } if (v.k != 'menu') return press('#view [data-a="back"]') || press('#view [data-a="close"]');
  $('mm').click(); if (ran && !inMenu(ui().v) && !ui().play && !G.S.q.length) $('play').click(); ran = 0; };
// Enter presses the one highlighted button. With several, the player has to choose.
const enter = () => { const f = front(); if (!f && press('#view [data-a^="send:"]', '#view [data-a^="all:"]')) return; const on = [...(f || $('view')).querySelectorAll('button.go')].filter(b => !b.disabled && b.offsetParent && !b.closest('.seg,.chips,.list,.step')); const last = f ? on : on.filter(b => b.closest('.btns,.foot')); if (last.length == 1) last[0].click(); };
// A page or a map that has no button of its own on the screen right now.
const call = a => { const b = document.querySelector('#dnav [data-a="' + a + '"]') || Object.assign(document.createElement('button'), { hidden: true }), own = b.isConnected; if (!own) { b.dataset.a = a; document.body.append(b); } b.click(); if (!own) b.remove(); };
const DO = { play: () => { if (inMenu(ui().v)) { if (!ui().play) ran = 1; for (let i = 0; i < 3 && inMenu(ui().v); i++) back(); } else $('play').click(); }, fast: () => pace(1), slow: () => pace(-1), in: () => zoomKey(.35), out: () => zoomKey(-.35), home: () => press('[data-z="0"]'), lay: () => press('#lay'), news: () => press('#unread'), side: () => $('side').click(), board: () => $('rank').click(), find: () => { if (globalThis.FN) call('find'); } };
const run = id => { if (globalThis.CTL && CTL.run(id)) return; if (DO[id]) return DO[id](); if (id.startsWith('m:')) return call('lmode:' + id.slice(2)); if (busy()) return; if (id.startsWith('tab')) { const b = $('tabs').children[id.slice(3) - 1]; if (b) b.click(); } if (id.startsWith('p:') && KB.pages().some(p => p[0] == id)) call(id.slice(2)); };
addEventListener('keydown', e => { if (!pc || e.isComposing) return; const k = e.code;
  if (typing(e)) { if (k == 'Space') e.stopImmediatePropagation(); return; } // a space in a name is a space, not "play"
  if (e.ctrlKey || e.metaKey || e.altKey) return; const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }, onBtn = e.target.tagName == 'BUTTON' || e.target.tagName == 'A', slide = e.target.type == 'range';
  const id = KB.of(e); if (id == 'help') { stop(); return e.repeat || keys(); } if (id == 'full') { stop(); return e.repeat || full(); } if (k == 'Escape') { const f = front(); if (f && /^(news|hb|challenges)$/.test(f.id)) return; stop(); return back(); } // those pages close themselves
  if (!$('dkeys').hidden) return; if (onBtn && /Enter$/.test(k)) return; if (id == 'yes') { if (!slide && !e.repeat) { stop(); enter(); } return; }
  if (!playing()) { if (k == 'Space' && !onBtn) e.stopImmediatePropagation(); return; } if (slide && /^Arrow/.test(k)) return;
  if (MOVE[id]) { stop(); held.add(k + ' ' + id); if (e.shiftKey) held.add('fast'); if (!mr) { mt = performance.now(); mr = requestAnimationFrame(glide); } return; }
  if (id) { stop(); if (!e.repeat || /^(fast|slow|in|out)$/.test(id)) run(id); } else if (k == 'Space') stop(); }, true); // Space without a job does nothing
addEventListener('keyup', e => { if (pc && e.code == 'Space' && e.target.tagName == 'BUTTON' && playing()) e.preventDefault(); for (const h of [...held]) if (h.startsWith(e.code + ' ')) held.delete(h); if (e.key == 'Shift') held.delete('fast'); if (![...held].some(h => h != 'fast')) held.clear(); }, true);
// After a click the button would keep the keyboard, and Space would press it again.
document.addEventListener('click', e => { if (pc && e.detail && document.activeElement && document.activeElement.tagName == 'BUTTON') document.activeElement.blur(); });

// ---------- the page with all keys ----------
const sheet = document.createElement('div'); sheet.id = 'dkeys'; sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Mouse and keyboard'); document.body.append(sheet);
const keys = on => { on = on == null ? sheet.hidden : !!on; const was = !sheet.hidden; if (on == was) return was; if (on) { hide(); if (ui() && ui().play && G.S) $('play').click(); KB.fresh(); sheet.innerHTML = KB.html(); } sheet.hidden = !on; return was; };
sheet.addEventListener('click', e => { if (e.target == sheet) keys(0); }); document.addEventListener('click', e => { const b = e.target.closest('[data-dk]'); if (!b) return; if (b.dataset.dk == 'keys') keys(); if (b.dataset.dk == 'full') full(); if (b.dataset.dk == 'got') { $('dhint').remove(); try { localStorage.setItem(SEEN, '1'); } catch {} } });

// ---------- small things ----------
// Buttons on the map say what they do, with their key.
const KEY = { play: 'play', fast: 'fast', unread: 'news', lay: 'lay', side: 'side', dfull: 'full', dfull2: 'full', dhelp: 'help', fnd: 'find' };
document.addEventListener('pointerover', e => { if (!pc || e.pointerType == 'touch') return; const b = e.target.closest && e.target.closest('#clock>button,#zoom button,#dsys button,#dmodes [data-z],#lay,#side,#dfull2,#tabs button,#dnav .dextra,#dmore button,.dmode'); if (!b) return; const i = b.parentElement.id == 'tabs' ? [...b.parentElement.children].indexOf(b) + 1 : 0, z = b.dataset.z, a = b.dataset.a || '', k = b.id == 'mm' ? 'Esc' : KB.hint(i ? 'tab' + i : KEY[b.id] || (z == '0' ? 'home' : z == '1.5' ? 'in' : z == '.67' ? 'out' : a == 'board' ? 'board' : a.startsWith('lmode:') ? 'm:' + a.slice(6) : 'p:' + a)), t = (i || b.matches('.dextra,.dmode,#dmore button') ? b.textContent : b.getAttribute('aria-label') || '') + (k ? ` (${k})` : ''); if (b.title != t) b.title = t; });
const svg = d => `<svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const IN = 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', OUT = 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5';
const buttons = () => { if ($('dfull')) return; $('zoom').insertAdjacentHTML('beforeend', `<button id="dfull" data-dk="full" aria-label="Full screen">${svg(IN)}</button><button id="dhelp" data-dk="keys" aria-label="Mouse and keyboard">${svg('M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.100-1.500 2.300M12 18.500v.01')}</button>`); document.body.insertAdjacentHTML('beforeend', `<button id="dfull2" data-dk="full" aria-label="Full screen">${svg(IN)}</button>`); };
// The texts were written for fingers.
const SAY = [[/, at the bottom\./g, () => root.classList.contains('desk') ? ', in the bar at the top.' : ', at the bottom.'], [/Drag the map with one finger, pinch to zoom\./g, 'Drag the map with the mouse, turn the wheel to zoom.'], [/Drag the map with one finger\. Pinch to come closer\./g, 'Drag the map with the mouse. Turn the wheel to come closer.'], [/Your iPhone may be in silent mode\.[^<]*/g, 'Check that the sound of your computer is on.'], [/When the phone asks where, choose /g, 'It goes to your downloads folder. On an iPhone, choose '], [/\b(on|for) (this|your|the) phone\b/g, '$1 $2 computer'], [/\b(This|Your) phone (has|paused|did|is)\b/g, '$1 computer $2'], [/\bTap(ped|ping)?\b/g, (_, x) => 'Click' + (x ? x.slice(1) : '')], [/\btap(ped|ping|s)?\b/g, (_, x) => 'click' + (x ? x.replace('pp', '').replace(/^p/, '') : '')]], ANY = /tap|phone|one finger|, at the bottom\./i;
const reword = n => { if (!n || n.nodeType == 1 && (n.id == 'news' || !ANY.test(n.textContent)) || n.parentElement && n.parentElement.closest('#news,script,style')) return; const w = document.createTreeWalker(n, 4), l = n.nodeType == 3 ? [n] : []; while (w.nextNode()) l.push(w.currentNode); for (const t of l) if (ANY.test(t.data) && !(t.parentElement && t.parentElement.closest('script,style'))) { let s = t.data; for (const [a, b] of SAY) s = s.replace(a, b); if (s != t.data) t.data = s; } };
const eye = new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) reword(n); menu(); hint(); });
// Once, when the first campaign on this PC opens.
let hinted = false; const hint = () => { if (hinted || !G.S || !$('start').hidden || globalThis.TU && TU.step >= 0) return; try { if (localStorage.getItem(SEEN)) { hinted = true; return; } } catch {} if (!playing()) return; hinted = true; $('app').insertAdjacentHTML('beforeend', `<div id="dhint"><div><b>You are on a PC</b><p>Pick a region with your troops, then right-click where they should go. The wheel zooms, ${KB.hint('play') || 'the play button'} starts and stops time.</p></div><div class="btns"><button data-dk="keys">All keys</button><button class="go" data-dk="got">Got it</button></div></div>`); };
// Windows has a share window, but it can't save a file. Without it the backup goes to the downloads folder.
const noShare = () => { if (/Win|Linux|CrOS/.test(navigator.platform || navigator.userAgent)) try { Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true }); } catch {} };

const set = () => { const now = mouse.matches, desk = now && innerWidth >= 1000 && innerHeight >= 560; if (now && !pc) { noShare(); buttons(); reword(document.body); eye.observe(document.body, { childList: true, subtree: true }); } if (!now && pc) { eye.disconnect(); hide(); keys(0); } pc = now; root.classList.toggle('pc', now); if (root.classList.contains('desk') != desk) { root.classList.toggle('desk', desk); MV.resize(); } };

const css = document.createElement('style'); css.textContent = `#dtip,#dkeys,#dflash,#dhint,#dfull,#dfull2,#dhelp{display:none}
.pc #dfull,.pc #dhelp{display:block}.pc body:is(.staged,:has(#start:not([hidden]))):not(:has(#camps:not([hidden]),#hb:not([hidden]),#news:not([hidden]))) #dfull2{display:block;position:fixed;z-index:8;top:10px;right:66px;width:46px;padding:0;background:#13242cf0;border:1px solid var(--line)}.pc #map{cursor:grab}.pc #map:active,.pc.grab #map{cursor:grabbing!important}
.pc button:not(:disabled):hover{filter:brightness(1.14)}.pc .list>button:hover,.pc .ranks button:hover,.pc .nine button:hover{border-color:#54798a}.pc #tabs button:not(.on):hover{color:var(--ink);filter:none}
.pc *{scrollbar-width:thin;scrollbar-color:#3b5b69 transparent}.pc #bats,.pc [style*="scrollbar-width"]{scrollbar-width:none}
.pc #dtip:not([hidden]){display:block;position:fixed;z-index:4;left:0;top:0;max-width:300px;pointer-events:none;background:#0d1a21f2;border:1px solid #44626f;border-radius:5px;padding:8px 12px 9px;font-size:14px;line-height:1.38;box-shadow:0 4px 16px #0008}#dtip b{font:700 19px/1.15 'Barlow Condensed','Arial Narrow',sans-serif}#dtip i{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:6px}#dtip p{margin:0}
.pc #dflash:not([hidden]){display:block;position:absolute;top:22%;transform:translateX(-50%);background:#0d1a21e6;border-radius:5px;padding:8px 18px;font:700 26px/1.1 'Barlow Condensed',sans-serif;pointer-events:none;z-index:2}
.pc #dhint{display:block;position:absolute;z-index:2;left:calc(10px + var(--l));bottom:calc(66px + var(--b));width:min(380px,calc(100% - var(--p) - 28px));background:#1d3a46;border:1px solid var(--hi);border-radius:6px;padding:11px 14px 13px;box-shadow:0 6px 24px #0009}#dhint b{font-size:17px}#dhint p{margin:3px 0 0}#app:has(#coach:not([hidden])) #dhint,#app:has(#layers:not([hidden])) #dhint{display:none}
.pc #dkeys:not([hidden]){display:grid;place-items:center;position:fixed;inset:0;z-index:70;background:#060d11d9;padding:20px;overflow:auto}#dkeys .in{background:var(--pan);border:1px solid var(--line);border-radius:8px;padding:20px 26px 24px;width:min(1120px,100%)}#dkeys .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px 34px;margin-top:10px}#dkeys h3{color:var(--hi);margin-bottom:6px}#dkeys dl{margin:0}#dkeys dt{font-weight:600;margin-top:9px}#dkeys dd{margin:0;color:var(--dim)}
.desk #start .pick,.desk #start .top{max-width:1360px}@media(min-width:1400px){.desk #start .nine{grid-template-columns:repeat(3,minmax(0,1fr))}.desk #start .pick{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:28px}}
.desk .cpg,.desk #camps .top{max-width:1100px;margin-left:auto;margin-right:auto}`; document.head.append(css);
mouse.addEventListener('change', set); addEventListener('resize', set); document.addEventListener('fullscreenchange', () => { fullLook(); setTimeout(() => dispatchEvent(new Event('resize')), 60); }); set();
return { get on() { return pc; }, under, card, keys, fullLook, back, enter, reword };
})();
