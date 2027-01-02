// Keeps a plain class on the page for each big part that is open (o-sets, o-goal ...), so the style rules don't have to search the whole page for it each time anything changes.
'use strict';
if (typeof document != 'undefined') (() => {
const IDS = ['goal', 'coach', 'layers', 'pace', 'bats', 'slowb', 'dmaps', 'start', 'camps', 'hb', 'news', 'chs', 'flagroom', 'rewind', 'sets', 'cheats', 'tree', 'moment'], SET = new Set(IDS), $ = id => document.getElementById(id);
const open = (id, e) => id == 'moment' ? e.classList.contains('on') : !e.hidden;
const one = id => { const e = $(id), on = !!e && open(id, e); for (const h of [document.body, $('app'), id == 'dmaps' ? $('dcorner') : 0]) if (h && h.classList.contains('o-' + id) != (on && h.contains(e))) h.classList.toggle('o-' + id, on && h.contains(e)); if (e && id == 'moment' && !e.seen) { e.seen = 1; new MutationObserver(() => one(id)).observe(e, { attributes: true, attributeFilter: ['class'] }); } };
const all = () => IDS.forEach(one);
new MutationObserver(L => { for (const id of new Set(L.map(m => m.target.id))) if (SET.has(id)) one(id); }).observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
const kids = new MutationObserver(all); kids.observe(document.body, { childList: true }); if ($('app')) kids.observe($('app'), { childList: true }); addEventListener('load', all); all();

// On a PC the map lies under the windows and keeps its size when one opens, so there is nothing to slide. It used to measure the page and draw the map again and again for the third of a second after each click.
const desk = () => document.documentElement.classList.contains('desk'); if (globalThis.MV && MV.slide) { const slide = MV.slide; MV.slide = id => { if (desk()) MV.dirty = true; else slide(id); }; }
// Nothing in the world changes while a window is being written, so the rules may remember what they worked out for it (G.still). Pages that try out a day first are left alone.
const TRY = /^(see|ask|peek)/; (globalThis.SCREENS ||= []).push(({ V }) => { const wrap = () => { for (const k in V) { const f = V[k]; if (typeof f != 'function' || f.still || TRY.test(k)) continue; V[k] = a => globalThis.G && G.still && G.S ? G.still(() => f(a)) : f(a); V[k].still = 1; } }; wrap(); addEventListener('load', wrap); });

// ---------- long windows: what you see first, the rest in the next pictures ----------
// patch(box, head, parts, later): writes a long row of things (each part is ONE element) and after that only changes the ones that differ. later(i): this one may wait. fill(box, near): puts in the near ones now and the others a few at a time.
const tpl = document.createElement('template'), make = h => { tpl.innerHTML = h; return tpl.content.firstElementChild; }, next = f => requestAnimationFrame(() => setTimeout(f));
const patch = (e, head, parts, later) => { const o = e._p; if (o && e._h === head && o.length == parts.length && e.children.length == e._n + o.length) { e._p = parts; for (let i = 0; i < parts.length; i++) if (o[i] !== parts[i] && !e._l.has(i)) e.children[e._n + i].replaceWith(make(parts[i])); return 0; }
  e._l = new Set(); e.innerHTML = head + parts.map((p, i) => later && later(i) ? (e._l.add(i), '<i hidden></i>') : p).join(''); e._h = head; e._p = parts; e._n = e.children.length - parts.length; return 1; };
const put = (e, i) => { e._l.delete(i); const c = e.children[e._n + i]; if (c) c.replaceWith(make(e._p[i])); };
const fill = (e, near) => { if (!e._l || !e._l.size) return; if (near) for (const i of [...e._l]) if (near(i)) put(e, i); const key = e._run = {}, step = () => { if (e._run != key || !e.isConnected) return; const t = performance.now(); for (const i of [...e._l]) { put(e, i); if (performance.now() - t > 3) break; } if (e._l.size) next(step); }; next(step); };
// rows(list): the first 40 rows of a long table now, the rest right after the picture.
const rows = (L, n = 40) => { const rest = L.slice(n).join(''); next(() => { for (const t of document.querySelectorAll('.ltab tbody')) { if (t._r === rest) continue; while (t.rows.length > n) t.lastElementChild.remove(); t.insertAdjacentHTML('beforeend', rest); t._r = rest; } }); return L.slice(0, n).join(''); };
globalThis.FAST = { patch, fill, rows };
})();
