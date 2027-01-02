// Several campaigns side by side, and a backup of all of them in a file.
// The campaign being played stays where it always was ('duo1936-1', written by save() in ui.js). The others wait under 'duo-camp-<id>': one line about the game, then the whole save.
// Nothing here is thrown away before its copy has been written and read back. Challenge games (S.ch) are left alone.
'use strict';
globalThis.CP = (() => {
const KEY = 'duo1936-1', PRE = 'duo-camp-', LAST = 'duo-backup', ROOM = 6e5, $ = id => document.getElementById(id);
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, drop = k => { try { localStorage.removeItem(k); } catch {} };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch { return false; } return get(k) === v; };
const plain = t => t.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')); // Safari counts a text with any special letter at double size
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6), many = (n, w) => n + ' ' + w + (n == 1 ? '' : 's');
// Both maps, whichever age is loaded: the ancient one has more regions.
const NEW = Object.fromEntries(MAP.R.map(r => [r.id, r.d])), OLD = { ...NEW, ...Object.fromEntries(OLDMAP.filter(o => o.d).map(o => [o.id, o.d])) }, isOld = s => 'ATH' in s.r;
let U = null, box = null, kept = false, hold = false, told = false, sure = '', note = '', bad = false;

// ---------- keeping and opening ----------
const parse = t => { try { const s = JSON.parse(t); return s && s.v == 1 && s.r && s.n ? s : null; } catch { return null; } };
const running = () => G.S && !G.S.ch && !G.S.over && !hold ? G.S : null;
const active = () => { const s = parse(get(KEY)); return s && (!s.over || G.gs && G.gs.open(s)) ? s : null; };
const about = (s, o = {}) => { const n = NG.saved(s); return { id: s.cid, of: o.of || s.cid, at: o.at || Date.now(), day: s.day, tp: s.tp || 0, name: n[0].toUpperCase() + n.slice(1), date: G.cast.when(s)[0], from: s.cast && s.cast.w || 1936, old: isOld(s) ? 1 : 0, mine: Object.keys(s.r).filter(k => s.r[k].c == s.me), ...(o.back ? { back: 1 } : {}), ...(s.xc ? { xc: 1 } : {}) }; };
const list = () => { const l = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k.startsWith(PRE)) continue; const t = localStorage.getItem(k); try { const m = JSON.parse(t.slice(0, t.indexOf('\n'))); if (m && m.id == k.slice(PRE.length)) l.push(m); } catch {} } } catch {} return l.sort((a, b) => b.at - a.at); };
const body = id => { const t = get(PRE + id); return t ? t.slice(t.indexOf('\n') + 1) : null; };
const store = (s, o) => put(PRE + s.cid, plain(JSON.stringify(about(s, o)) + '\n' + JSON.stringify(s)));
const room = () => { const ok = put('cp-room', 'x'.repeat(ROOM)); drop('cp-room'); return ok; };
// Write the running game down now. False when the phone did not take it.
const write = t => put(KEY, plain(t)) || put(KEY, t);
const flush = () => { const s = running(); if (!s) return true; s.cid ||= newId(); return write(JSON.stringify(s)); };
// Put the current campaign with the waiting ones. '' = nothing worth keeping, an id = kept, null = could not be kept.
const park = () => { if (!flush()) return null; const s = active(); if (!s) return ''; if (s.tp < 20 && s.day - (s.t0 || 0) < 31) return ''; /* opened by mistake: under 20 seconds and a month. In doubt it is kept */ s.cid ||= newId(); if (get(PRE + s.cid)) s.cid = newId(); return store(s) ? s.cid : (drop(PRE + s.cid), null); };
const FULL = 'There is no room for another campaign on this phone. Save a backup, then remove a campaign you no longer play.';
const play = id => { const raw = body(id), was = get(KEY); if (!raw || !parse(raw)) return say('This campaign can’t be read. Nothing was changed.', 1);
  const was2 = park(); if (was2 === null) return say('The campaign you are playing could not be saved first, so nothing was changed. Remove a campaign and try again.', 1);
  const now = get(KEY); if (!put(KEY, raw)) { if (now != null) put(KEY, now); if (was2) drop(PRE + was2); return say(FULL, 1); }
  try { U.ui.tab = 'world'; U.A.cont(); } catch (e) { console.error(e); hold = true; if (now != null) put(KEY, now); else drop(KEY); if (was2) drop(PRE + was2); location.reload(); return; }
  drop(PRE + id); close(1); };
const begin = b0 => (...a) => { const id = park(); if (id === null || id && !room()) { if (id) drop(PRE + id); open(); return say(FULL, 1); } kept = !!id; try { return b0(...a); } finally { kept = false; } };

// ---------- the backup file ----------
const SKIP = new Set([KEY, LAST, 'duo-title', 'cp-room']);
const pack = () => { flush(); const camps = [], keep = {}, a = active(); if (a) { a.cid ||= newId(); camps.push({ m: about(a), now: 1, s: a }); } for (const m of list()) { const s = parse(body(m.id)); if (s) camps.push({ m, s }); }
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('duo') && !SKIP.has(k) && !k.startsWith(PRE)) keep[k] = localStorage.getItem(k); } return { app: 'Duo Supremacy', kind: 'backup', v: 1, at: Date.now(), camps, keep }; };
const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}.${z(d.getMinutes())}`; };
const backup = async () => { let f, n; try { const o = pack(); n = o.camps.length; f = new File([JSON.stringify(o)], `Duo Supremacy ${stamp()}.json`, { type: 'application/json' }); } catch (e) { console.error(e); return say('The backup could not be made. Your campaigns are unchanged.', 1); }
  let can = false; try { can = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch {}
  if (can) try { await navigator.share({ files: [f] }); put(LAST, String(Date.now())); return say(`Backup made, with ${many(n, 'campaign')}. If you chose Save to Files, it is in the folder you picked.`); } catch (e) { if (e && e.name == 'AbortError') return say('No backup was saved.'); }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); put(LAST, String(Date.now())); say(`Backup sent to your downloads as “${esc(f.name)}”, with ${many(n, 'campaign')}.`); };
// A file can come from anywhere, so look at it before it goes near the saves.
const MARK = /<\s*\/?\s*(script|iframe|object|embed|svg|img|image|style|link|meta|base|form|input|button|video|audio|math|a)\b|<[^>]*\bon\w+\s*=/i, word = /^[\w-]{1,24}$/;
const sound = s => { if (!s || s.v != 1 || s.over && !(G.gs && G.gs.open(s)) || s.ch || !word.test(s.me) || !Number.isFinite(s.day) || !s.r || !s.n || !s.n[s.me] || Object.keys(isOld(s) ? OLD : NEW).some(k => !s.r[k]) || Object.keys(s.n).some(k => !word.test(k)) || s.cast && !WORLDS[s.cast.w] || !(s.tp == null || Number.isFinite(s.tp))) return false; if (MARK.test(JSON.stringify(s))) return false; const own = s.cast && s.cast.own; return !(own && /[<>"]/.test(Object.values(own).concat(own.flag ? Object.values(own.flag).flat() : []).filter(x => typeof x == 'string').join(''))); };
const merge = keep => { const J = t => { try { return JSON.parse(t); } catch { return null; } }; for (const k in keep) { const v = keep[k]; if (!/^duo[\w-]{0,30}$/.test(k) || SKIP.has(k) || k.startsWith(PRE) || typeof v != 'string' || MARK.test(v)) continue; const old = get(k);
  if (k == 'duo-books') { const a = J(old), b = J(v); if (!Array.isArray(b)) continue; const l = Array.isArray(a) ? a : []; for (const x of b) if (x && x.hb && l.length < 8 && !l.some(y => y.id == x.id)) l.push(x); while (l.length && JSON.stringify(l).length > 4e5) l.pop(); put(k, JSON.stringify(l)); }
  else if (k == 'duo-feats') { const b = J(v); if (b && typeof b == 'object' && !Array.isArray(b)) { const now = G.hb.store(); for (const f in b) if (f == '_w') now._w = { ...b._w, ...now._w }; else now[f] ||= b[f]; G.hb.keep(); } }
  else if (old == null) put(k, v); } };
// The same moment of the same game? Not by the minutes played: those go on while this page is open.
const core = s => s ? JSON.stringify([s.me, s.r, s.n, s.tre, s.mv]) : '';
const restore = async f => { let o; try { if (f.size > 8e7) throw 0; o = JSON.parse(await f.text()); } catch { return say('That file is not a Duo Supremacy backup. Nothing was changed.', 1); }
  if (!o || o.app != 'Duo Supremacy' || o.kind != 'backup' || !Array.isArray(o.camps)) return say('That file is not a Duo Supremacy backup. Nothing was changed.', 1);
  if (o.v > 1) return say('This backup comes from a newer version of the game. Update the game first, then try again.', 1);
  if (!flush()) return say('The campaign you are playing could not be saved first. Nothing was changed.', 1);
  let add = 0, same = 0, broken = 0, full = 0; const a = active(), have = [...list(), ...(a ? [{ id: a.cid, of: a.cid, day: a.day, s: a }] : [])];
  for (const c of o.camps) { const s = c && c.s, m = c && c.m || {}; let ok = false; try { ok = sound(s); } catch {} if (!ok) { broken++; continue; }
    const id = word.test(s.cid) ? s.cid : newId(), of = word.test(m.of) ? m.of : id; if (have.some(h => (h.of == of || h.id == id || h.id == of) && h.day == s.day && core(h.s || parse(body(h.id))) == core(s))) { same++; continue; }
    const twin = have.some(h => h.id == id || h.of == of); s.cid = have.some(h => h.id == id) ? newId() : id; let done = false; try { done = store(s, { of, at: Number.isFinite(m.at) ? m.at : Date.now(), back: twin }); } catch (e) { console.error(e); broken++; continue; }
    if (!done || !room()) { drop(PRE + s.cid); full++; continue; }
    if (c.now && !a && !G.S && put(KEY, JSON.stringify(s))) drop(PRE + s.cid); // an empty phone carries on where the backup was
    have.push({ id: s.cid, of, day: s.day, s }); add++; }
  merge(o.keep || {}); const t = []; if (add) t.push(`${many(add, 'campaign')} brought back.`); if (same) t.push(`${many(same, 'campaign')} ${same == 1 ? 'was' : 'were'} already here.`); if (broken) t.push(`${many(broken, 'campaign')} in the file could not be read.`); if (full) t.push(`${many(full, 'campaign')} did not fit. Remove one and choose the file again.`); if (!t.length) t.push('There were no campaigns in this backup. Achievements and books are back.');
  say(t.join(' '), broken || full); };
const pick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.id = 'cpfile'; i.hidden = true; $('cpfile')?.remove(); box.append(i); i.onchange = () => { const f = i.files[0]; i.remove(); if (f) { note = 'Reading the file…'; bad = false; draw(); restore(f); } }; i.click(); };

// ---------- the page ----------
const ago = t => { const d = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(t).setHours(12, 0, 0, 0)) / 864e5); return d < 1 ? 'today' : d == 1 ? 'yesterday' : d + ' days ago'; };
const hours = t => t < 60 ? '' : t < 3600 ? `, ${many(Math.round(t / 60), 'minute')} played` : `, ${many(Math.round(t / 360) / 10, 'hour')} played`;
const card = (m, now) => `<div class="card cp${now ? ' hot' : ''}"><canvas width="270" height="126" data-cp="${m.id}" aria-hidden="true"></canvas><div class="cpt"><h3>${esc(m.name)}</h3><div>${esc(m.date)}</div><div class="sm dim">${many(m.mine.length, 'region')}${hours(m.tp)}${now ? '' : `<br>Last played ${ago(m.at)}`}${m.back ? '<br>Copy from a backup' : ''}${m.xc ? '<br>Played with cheats' : ''}</div></div>${sure == m.id ? `<div class="btns"><p class="sm bad" style="flex:1 1 100%;margin:0">Remove this campaign for good?</p>${U.btn('Remove it', 'cp:del2:' + m.id, 'red')}${U.btn('Keep it', 'cp:del:', 'flat')}</div>` : `<div class="btns">${U.btn(now ? 'Continue' : 'Play this one', now ? 'cp:cont' : 'cp:play:' + m.id, 'go')}${now ? globalThis.RW && !(G.S && G.S.ch) ? U.btn('Rewind', 'rw:open', 'flat') : '' : U.btn('Remove', 'cp:del:' + m.id, 'flat')}</div>`}</div>`;
let shown = {}; const draw = () => { if (!box || box.hidden) return; const a = running() || active(), l = list(), last = +get(LAST) || 0, y = box.scrollTop; if (a) a.cid ||= newId(); const A = a && about(a), e = !a && globalThis.RW && !(G.S && G.S.ch) && RW.ended(), E = e && about(e); shown = Object.fromEntries([...(A ? [A] : []), ...l].map(m => [m.id, m]));
  box.innerHTML = `<div class="row top"><h1>Your campaigns</h1>${U.btn('✕', 'cp:close', 'x')}</div>${note ? `<div class="card top ${bad ? 'bad' : 'good'}" role="status">${note}</div>` : ''}<div class="cpg"><div>${E ? `<div class="card"><h3>${esc(E.name)}, ${esc(E.date)}</h3><p class="sm dim">Your last campaign has ended. You can still go back to an earlier moment, until you start or open another.</p><div class="btns">${U.btn('Rewind', 'rw:open')}</div></div>` : ''}${A ? '<h3>Playing now</h3>' + card(A, 1) : ''}${l.length ? `<h3 style="margin-top:14px">${A ? 'Waiting for you' : 'Saved campaigns'}</h3>` + l.map(m => card(m)).join('') : ''}${!A && !l.length ? '<p class="dim">No campaigns yet.</p>' : ''}<div class="btns">${U.btn('Start another campaign', 'cp:new')}</div><p class="sm dim">A new game never replaces an old one. Switch whenever you like, each goes on where you left it.</p></div><div><h3>Backup</h3><div class="card"><p style="margin-top:0">Keeps every campaign, your history books and achievements in one file. Use it if you get a new phone or the game’s icon disappears.</p><p class="sm ${last ? 'dim' : 'hi'}">${last ? 'Last backup: ' + ago(last) + '.' : 'You have no backup yet.'}</p><div class="btns">${U.btn('Save a backup', 'cp:save', 'go', !A && !l.length)}${U.btn('Restore a backup', 'cp:pick')}</div><p class="sm dim">When the phone asks where, choose <b>Save to Files</b>. Restoring only adds campaigns. It never replaces the ones you have.</p></div></div></div>`; box.scrollTop = y; maps(); };
const P2 = {}, paint = (c, m) => { const x = c.getContext('2d'), k = c.width / MAP.W / 10, D = m.old ? OLD : NEW, own = new Set(m.mine); x.setTransform(k, 0, 0, k, 0, 0); for (const id in D) { x.fillStyle = own.has(id) ? '#f0b85a' : '#47606b'; x.fill(P2[(m.old ? '-' : '') + id] ||= new Path2D(D[id])); } if (m.mine.length < 4) { const q = /^M(\d+) (\d+)/.exec(D[m.mine[0]] || ''); if (q) { x.strokeStyle = '#f0b85a'; x.lineWidth = 3 / k; x.beginPath(); x.arc(+q[1], +q[2], 11 / k, 0, 7); x.stroke(); } } }, maps = () => box.querySelectorAll('canvas[data-cp]').forEach(c => paint(c, shown[c.dataset.cp]));
const say = (t, b) => { note = t; bad = !!b; sure = ''; if (box && !box.hidden) { draw(); box.scrollTop = 0; } };
const open = () => { U.ui.play = false; if (!box) { box = document.createElement('div'); box.id = 'camps'; document.body.append(box); } note = sure = ''; box.hidden = false; document.body.style.background = document.documentElement.style.background = '#0a1419'; draw(); box.scrollTop = 0; };
const close = gone => { if (!box) return; box.hidden = true; box.innerHTML = ''; document.body.style.background = document.documentElement.style.background = ''; if (gone) return; const t = $('title'); if (t && !t.hidden || TV.off && !$('start').hidden) U.A.tvback(); };
const DO = { open, close: () => close(), save: backup, pick, play, del: id => { sure = id || ''; note = ''; draw(); }, del2: id => { drop(PRE + id); if (globalThis.RW) RW.forget(id); say('Removed.'); }, cont: () => { const inGame = running() && $('start').hidden; if (!inGame) { flush(); U.A.cont(); } close(1); }, new: () => { flush(); close(1); U.A.new(); } };
const titleBtn = () => { const n = list().length + (active() ? 1 : 0); return `<button data-a="cp:open">Campaigns and backup${n ? ` <span class="hi">${n}</span>` : ''}</button>`; };
// Called by save() in ui.js when the phone refuses a save.
const full = () => { if (told || !U) return; told = true; U.say('This phone has no room left, so your game is not being saved. Open Nation, Menu, Campaigns and backup, and remove a campaign.', 'bad'); };
const join = o => { U = o; let going = 0; U.A.cp = (k, x) => { if (going) return; const e = k == 'play' && document.querySelector(`#camps [data-a="cp:play:${x}"]`); if (!e) return DO[k] && DO[k](x); going = 1; e.textContent = 'Opening…'; /* seen first, then the work */ requestAnimationFrame(() => setTimeout(() => { going = 0; DO.play(x); }, 0)); }; setTimeout(() => setTimeout(() => { U.A.begin = begin(U.A.begin); })); }; // last, around what the history book adds

const st = document.createElement('style'); st.textContent = `#camps{position:fixed;inset:0;z-index:9;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(16px + var(--t)) calc(20px + var(--r)) calc(24px + var(--b)) calc(20px + var(--l));touch-action:pan-y}#camps[hidden]{display:none}body:is(.o-camps,#_[hidden]) #snds{display:none}.cpg{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:0 24px;max-width:1000px;margin-top:10px}@media(max-width:759px){.cpg{grid-template-columns:minmax(0,1fr);gap:20px}}.card.cp{display:grid;grid-template-columns:135px minmax(0,1fr);gap:0 14px;align-items:center}.cp canvas{width:135px;height:63px;background:#0c1d25;border-radius:3px}.cp .btns{grid-column:1/-1}.cpt h3{overflow-wrap:anywhere}`; document.head.append(st);
return { text: null, write, about, paint, newId, close, flush, join, titleBtn, full, open, list, active, park, pack, restore, sound, get kept() { return kept; }, get hold() { return hold; } };
})();
