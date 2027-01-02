// More pages, where you would look for them. Each big page ends with a closed line, such as "More about war", that lists the pages of its group which have no button on that page.
// Words and places only: the pages themselves come from G.pages (see findview.js), so a new feature is listed here by itself.
'use strict';
globalThis.MOREP = (() => {
const HOME = { world: 'World', treaties: 'World', factions: 'World', home: 'Nation', econ: 'Nation', warroom: 'War', armies: 'War', navy: 'War', mins: 'Nation', politics: 'People', people: 'People', menu: 'Game' };
const TEXT = { World: 'More about the world', Nation: 'More about your nation', War: 'More about war', People: 'More about your people', Game: 'More for the game' };
const shown = {}; // which groups stand open, until the game is closed
const add = (view, v) => { const k = v ? v.k : UI.tab, g = Object.hasOwn(HOME, k) && HOME[k]; if (!g || G.peeking || G.S.over || view.querySelector('#morep')) return;
  const here = new Set([...view.querySelectorAll('[data-a]')].map(b => b.dataset.a)), l = FN.pages().filter(p => p.g == g && !here.has(p.a) && p.a != k && p.a != 'tab:' + k); if (l.length < 2) return;
  const open = !!shown[g]; view.insertAdjacentHTML('beforeend', `<div id="morep"><button class="fold" data-mp="${g}" aria-expanded="${open}"><b>${TEXT[g]}</b><span class="sm dim">${l.length} pages ${LK.icon(open ? 'up' : 'down', 18)}</span></button>${open ? `<div class="chips">${l.map(p => `<button data-a="${p.a}">${p.t}</button>`).join('')}</div>` : ''}</div>`); };
const st = document.createElement('style'); st.textContent = '#morep{margin-top:14px}#morep .chips{margin:8px 0 4px}#morep .chips button[data-bub]{padding-right:28px}'; document.head.append(st);
// The screen is not drawn again for this line, because the page above it did not change.
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#morep [data-mp]'); if (!b) return; const g = b.dataset.mp, view = b.closest('#view') || b.closest('#morep').parentElement; shown[g] = !shown[g]; b.closest('#morep').remove(); add(view, UI.v); const n = view.querySelector('#morep [data-mp]'); if (n) { n.focus({ preventScroll: true }); if (shown[g]) view.querySelector('#morep').scrollIntoView({ block: 'nearest' }); } });
if (globalThis.FN) FN.after.push(add);
return { add, HOME };
})();
