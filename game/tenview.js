// Ten at a time: Shift and a click is ten clicks, Ctrl and a click goes on until nothing more is possible. The same on every page: plus and minus, build, buy, sell, order and train.
/* It presses the same button again and again, so every rule and every price counts as always, and "Take back" takes all of it back at once.
   Which buttons: plus, minus, up and down by themselves, and the actions in RE. Another file adds its own with (G.tens ||= []).push(/^mine:/). Shift and dragging on the map is something else and stays as it is. */
'use strict';
globalThis.TEN = (() => {
const RE = [/^(bld|mpadd|mpdrop|dpput|dpback|spyhire|spyschool|hotrain|luadd|ecbuild|ecinv|ribuild|sybuild|sygun|msnew|msgen|fwkit)(:|$)/], NOT = /^(bcut|cqup|lub|tab|go|power|mini|region|fold|tx|speed)/, pc = () => document.documentElement.classList.contains('pc'), $ = i => document.getElementById(i); let U = null, busy = false, last = null;
const fits = b => { if (!b || !b.dataset || !b.dataset.a || b.closest('#start,#clock,#zoom,.cpin,#csum')) return false; const a = b.dataset.a, t = b.textContent.trim(); return !NOT.test(a) && (/^[+−▲▼-]$/.test(t) || [...RE, ...(G.tens || [])].some(r => r.test(a))); };
// After a click the page is drawn anew. The same button is the one with the same action, in the same place among those.
const all = a => [...document.querySelectorAll('button[data-a]')].filter(b => b.dataset.a == a), state = () => { const s = G.S; return JSON.stringify([s.n[s.me], s.q.length, $('view').textContent]); };
const run = (b, k) => { const a = b.dataset.a, i = Math.max(0, all(a).indexOf(b)), s = G.S, end = performance.now() + 1500; let n = 0, was = state(); busy = true; try { while (n < k && performance.now() < end) { const l = all(a), x = l[i] || (l.length == 1 ? l[0] : null); if (!x || x.disabled || G.S !== s || s.q.length) break; x.click(); const now = state(); if (now == was) break; was = now; n++; } } finally { busy = false; } last = n; return n; };
document.addEventListener('click', e => { if (busy || !pc() || !(e.shiftKey || e.ctrlKey || e.metaKey) || e.altKey || !e.isTrusted || !G.S || G.S.over || !$('start').hidden) return; const b = e.target.closest && e.target.closest('button[data-a]'); if (!b || b.disabled || !fits(b)) return; e.preventDefault(); e.stopImmediatePropagation(); const all = e.ctrlKey || e.metaKey, n = run(b, all ? 200 : 10); if (U) { U.save(); if (n > 1) U.say(`${n} times.`); } }, true);
const key = () => '<p class="ft dalt"><kbd>Shift</kbd> ten at once <kbd style="margin-left:8px">Ctrl</kbd> as many as you can</p>';
(globalThis.SCREENS ||= []).push(u => { U = u; });
addEventListener('load', () => { if (!globalThis.CMD || !CMD.find) return; const f = CMD.find; CMD.find = e => { const h = f(e); return h && !e.disabled && pc() && fits(e) ? h + key() : h; }; });
return { fits, run, RE, get last() { return last; } };
})();
