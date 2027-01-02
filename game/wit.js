// The voice of the game: dry, sarcastic and far too honest. One layer over every text, so that the files that make the texts stay as they are. Settings, Gameplay, "The voice" puts the serious one back.
// Nothing is rewritten in the save: a text is only dressed when it is shown. So switching works at once, and everything that reads the log (sounds, history, tests) still sees the plain text.
/* For other files, in any loading order (read VOICE.md first):
   (globalThis.WITS ||= []).push(W => {
     W.lines([/^(.+) opens an embassy/, ['+ They brought their own chairs.', '$1 opens an embassy. It is mostly a balcony.'], .5]);   // news. '+ ...' is put behind the plain text, anything else takes its place ($1 works). Last: how often, 1 is always
     W.card('my_event', { a: ['A remark below the text.'], t: 'Another title', b: 'Another text', o: { 0: 'Another first answer', 2: 'Another third' } });     // questions, by event id, or by kind with an @ in front (@attacked, @offer, @year). o: by the number of the answer, or for a kind by what its button does ('ok:gen'), because other files add buttons of their own. All parts can be left out
     W.head(/^New government/, ['A remark.']);                       // messages without an id, by their title
     W.table(BUILD, 'd', { fort: '+ Concrete, mostly.' });           // a list of things with a text each. Without a field (null) the list itself holds the texts
     W.hints({ Stability: 'A remark.' }); W.advice({ front: ['A remark.'] });   // hints by their title, the advisor by the name in G.advice
   });
   W.hush(/words/): texts that are never joked about. */
'use strict';
globalThis.WITS ||= [];
globalThis.WIT = (() => {
const KEY = 'duo-voice'; let mode = 1; try { mode = localStorage.getItem(KEY) === '0' ? 0 : 1; } catch {}
const on = () => mode, L = [], C = {}, H = [], memo = new Map(), used = new Map(); // used: a rule goes through its other remarks before it repeats one
// War crimes, hunger, disease and atom bombs are no joke, whoever writes the line.
const QUIET = [/massacre|genocid|execut|starv|hungry|hunger|famine|poison|nuclear (?:weapon|bomb|missile|strike)|atom bomb|warhead|radiation|civilian|refugee|orphan|hostage|slave|deport|camps?\b|million people|people (?:died|were killed)|wounded|epidemic|plague|outbreak|broke out in|has reached|bombing cit|razed|burned cit|funeral|mourn|prisoner/i], quiet = t => QUIET.some(r => r.test(t));
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; return (Math.imul(h, 1540483477) ^ h >>> 15) >>> 0; };
// One plain line. d: the day, so that the same news does not get the same joke twice, and a line in the log reads the same every time.
const line = (t, d = 0) => { if (!mode || typeof t != 'string' || t.length < 8 || t.length > 400) return t; const k = d + '|' + t; let r = memo.get(k); if (r !== undefined) return r; r = t; if (!quiet(t)) for (const [re, v, p = 1] of L) { const m = re.exec(t); if (!m) continue; const h = hash(k); if (h % 1000 < p * 1000) { let i = (h >>> 10) % v.length; const was = used.get(re) || []; for (let j = 0; j < v.length && was.includes(v[i]); j++) i = (i + 1) % v.length; const x = v[i]; was.push(x); if (was.length > v.length * .6) was.shift(); used.set(re, was); r = x[0] == '+' ? t + x.slice(1) : x.replace(/\$(\d)/g, (_, i) => m[i] ?? ''); } break; } if (memo.size > 1500) memo.clear(); memo.set(k, r); return r; };
const txt = (x, a, h) => { const v = Array.isArray(x) ? x[h % x.length] : x; return typeof v == 'function' ? v(...a) : v; }, plain = s => String(s).replace(/<[^>]*>/g, ''), note = t => t ? `<p class="wit">${t}</p>` : '', swap = (h, a, b) => { const i = a && b ? h.indexOf(a) : -1; return i < 0 ? h : h.slice(0, i) + b + h.slice(i + a.length); };
// A message that stops the game. r is what the serious game would show: [title, html, buttons, more html].
const card = (e, r) => { if (!mode || !e || !Array.isArray(r)) return r; try {
  const ev = e.k == 'event', c = C[ev ? e.id : '@' + e.k], h = hash((ev ? e.id : e.k) + JSON.stringify(e.c || e.title || e.n || e.y || '') + Math.floor((G.S ? G.S.day : 0) / 30)), o = r.slice(), args = [ev ? e.c : e, e];
  if (c) { if (ev && (String(r[3]).match(/data-a="event:/g) || []).length < 2) return r; if (c.ok && !c.ok(e, r)) return r; if (c.t) o[0] = txt(c.t, args, h) || o[0]; if (c.b && ev) { const b = txt(c.b, args, h); if (b) o[1] = `<p>${b}</p>`; } for (const [a, b] of c.r || []) for (const i of [0, 1, 3]) if (typeof o[i] == 'string') o[i] = swap(o[i], a, b);
    if (c.o && !ev && Array.isArray(o[2])) o[2] = o[2].map(x => { const t = Array.isArray(x) && Object.hasOwn(c.o, x[1]) && txt(c.o[x[1]], args, h); return t ? [t, ...x.slice(1)] : x; });
    if (c.o && ev && o[3]) o[3] = o[3].replace(/(data-a="event:(\d+)"[^>]*>\s*<div>)([^<]+)(?=<small>)/g, (m, a, i, t) => c.o[i] ? a + txt(c.o[i], args, h) : m);
    if (c.a && e.k != 'summit') o[3] = note(txt(c.a, args, h)) + (o[3] || ''); return o; }
  if (e.k == 'news' && !quiet(r[0] + ' ' + plain(r[1]))) { const t = plain(r[0]); for (const [re, v] of H) if (re.test(t)) { o[3] = note(txt(v, [e], h)) + (o[3] || ''); return o; } }
} catch (x) { console.error('voice', x); } return r; };
// A list of things with a text each: the other words are there only while the voice is on.
const text = (o, f, b) => { if (!o || typeof o != 'object' || typeof o[f] != 'string' || b == null) return; const a = o[f]; let now = a; try { Object.defineProperty(o, f, { get: () => mode && now === a ? b[0] == '+' ? a + b.slice(1) : b : now, set: v => { now = v; }, enumerable: true, configurable: true }); } catch {} }; // '+ ...' goes behind the plain text. When another file changes the text later, its own words win
const table = (T, f, W) => { if (T) for (const k in W) f == null ? text(T, k, W[k]) : text(T[k], f, W[k]); };
// Hints over the screen by their title, advice by the name its file gave it, and the last words of a game.
const HI = {}, AD = {}, EN = {}; const hint = (t, d) => { const v = mode && typeof t == 'string' && HI[t]; return v && d ? `${d} <i class="wi">${v}</i>` : d; };
const advise = r => { if (!mode || !r || !r.bad) return r; const day = Math.floor(G.S.day / 30), dress = (t, all) => { const v = t && AD[t.calm ? 'calmday' : t.id], h = hash(day + t.t); return v && (all || h % 3 == 0) ? { ...t, d: t.d + ' ' + v[h % v.length] } : t; }; return { ...r, bad: dress(r.bad, 1), up: dress(r.up, 1), rest: r.rest.map(t => dress(t)) }; };
const over = h => { if (!mode || !G.S || !G.S.over) return h; const o = G.S.over, k = (o.win ? 'win' : 'lose') + (o.tech ? 'tech' : o.pol ? 'pol' : 'war'), v = EN[k]; return v ? h.replace('</p>', ' ' + v[hash(k + G.S.day) % v.length] + '</p>') : h; };
const set = v => { mode = +v ? 1 : 0; memo.clear(); try { localStorage.setItem(KEY, String(mode)); } catch {} };
const W = { lines: (...r) => L.push(...r), card: (k, o) => { C[k] = { ...C[k], ...o }; }, cards: o => { for (const k in o) W.card(k, Array.isArray(o[k]) || typeof o[k] == 'string' ? { a: o[k] } : o[k]); }, head: (re, v) => H.push([re, v]), heads: (...r) => H.push(...r), table, text, hints: o => Object.assign(HI, o), advice: o => Object.assign(AD, o), ends: o => Object.assign(EN, o), hush: r => QUIET.push(r) };
const start = () => { for (const f of WITS) { try { f(W); } catch (x) { console.error('voice', x); } } WITS.length = 0; WITS.push = (...f) => { for (const g of f) { try { g(W); } catch (x) { console.error('voice', x); } } return 0; }; };
if (globalThis.document && document.createElement && globalThis.addEventListener) { const s = document.createElement('style'); s.textContent = '.wit{margin:12px 0 2px;padding:7px 0 7px 12px;border-left:2px solid var(--mhi,var(--hi));font-style:italic;color:var(--mdim,var(--dim));line-height:1.4}.wi{opacity:.8}'; document.head.append(s); }
(globalThis.SCREENS ||= []).push(u => { start(); setTimeout(() => { for (const k in u.Q) { const f = u.Q[k]; if (typeof f == 'function' && !f.wit) { u.Q[k] = e => card(e, f(e)); u.Q[k].wit = 1; } } if (u.V && u.V.over && !u.V.over.wit) { const f = u.V.over; u.V.over = (...a) => over(f(...a)); u.V.over.wit = 1; } if (G.av && !G.av.wit) { const f = G.av.ask; G.av.ask = (...a) => advise(f(...a)); G.av.wit = 1; } });
  (globalThis.SETS ||= []).push({ g: 'Gameplay', t: 'The voice', d: () => mode ? 'The game has opinions about you. Numbers and rules stay the same.' : 'Plain and serious.', o: [[1, 'Sarcastic'], [0, 'Serious']], get: () => mode, put: v => { set(v); if (G.S) u.render(); } }); });
return { on, line, card, hint, advise, over, table, text, HI, AD, EN, set, quiet, start, L, C, H, note, plain, W };
})();
