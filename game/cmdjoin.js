// Fewer doors: the list "All pages" shows a page once. Small pages that belong together are tabs of one window.
// Nothing is removed: the search, your own buttons and your own keys still know every part by its old name (FN.every).
// To put a page back on the list, take its line out of SAME, PARTS or ROOMS.
'use strict';
globalThis.JOIN = (() => {
// The same page under a second name.
const SAME = ['Economy', 'Smugglers', 'Visitors', 'Forests and farmland', 'Granaries', 'Land for sale', 'Interest, credit rating and corruption', 'Spare parts', 'Bases abroad', 'Powerful people', 'Simple or full view'];
// Tabs and folds of a page: [the page, its group, its name on the list, its parts]. No name: the page is on the list already.
const PARTS = [['ties', 'World', '', ['tisis', 'tineu', 'tigames', 'tihos']], ['bx', 'World', 'Blocs and pressure', ['bx:un', 'bx:seat', 'bx:cut', 'bx:arms', 'bx:prox']], ['wt', 'World', 'Waters, straits and gifts', ['wt:sea', 'wt:river', 'wt:card', 'wt:gift']],
  ['rx', 'World', 'Charm and the net', ['rx:brand', 'rx:net']], ['wgtab:', 'War', 'Aims and borders', ['wgtab:aim', 'wgtab:hq']], ['rltab:', 'War', 'Gather a coalition', ['rltab:co', 'rltab:call']], ['smtab:lg', 'World', '', ['smtab:hat']],
  ['people', 'People', '', ['socen', 'sosch', 'solan']], ['rule', 'People', '', ['rgspeech', 'rgvote', 'rghol', 'rgstones', 'rgcap', 'voask']], ['homeland', 'People', '', ['rbgo:lag', 'rbgo:bor']]];
// Small pages in one window: [name, group, [page, name of the tab]].
const ROOMS = [['Ways to fight', 'War', [['sieges', 'Sieges'], ['tricks', 'Tricks'], ['works', 'Front works'], ['fortlines', 'Forts'], ['gearup', 'Gear'], ['secretwep', 'Secret weapon'], ['lawsofwar', 'Rules']]],
  ['Agreements in war', 'War', [['wyall', 'Marching rights'], ['szall', 'Empty strips'], ['qtall', 'A quiet day'], ['ps', 'Prisoners']]],
  ['War stories', 'War', [['fronts', 'Reports'], ['hr', 'Missions'], ['wf', 'Friends'], ['wc', 'Paintings']]],
  ['Voices at home', 'People', [['press', 'The press'], ['cartoons', 'Cartoons'], ['theories', 'Theories'], ['rebels', 'Rebels']]]];
const part = {}, room = {}; for (const [a, , , l] of PARTS) for (const x of l) part[x] = a; for (const r of ROOMS) for (const [a] of r[2]) room[a] = r;
const open = (a, l) => l.some(p => p.a == a); // pages that are closed now, such as in another age, are not in the list
// What the list shows, from all pages that are open now.
const list = all => { const o = all.filter(p => !SAME.includes(p.t) && !part[p.a] && !room[p.a]); for (const [a, g, t, l] of PARTS) if (t && !open(a, o) && l.some(x => open(x, all))) o.push({ g, t, a, w: '' });
  for (const [t, g, l] of ROOMS) { const f = l.find(([a]) => open(a, all)); if (f) o.push({ g, t, a: f[0], w: '' }); } return o; };
// The row of tabs at the top of the window.
const tabs = (view, v) => { const r = v && room[v.k]; if (!r || view.querySelector('.jtabs')) return; const all = FN.every(), l = r[2].filter(([a]) => a == v.k || open(a, all)); if (l.length < 2) return; const b = view.querySelector(':scope>.btns>[data-a=back]'), h = `<div class="jtabs seg" role="group" aria-label="${r[0]}">${l.map(([a, t]) => `<button data-a="jtab:${a}" class="${a == v.k ? 'on' : ''}" aria-pressed="${a == v.k}">${t}</button>`).join('')}</div>`; b ? b.parentElement.insertAdjacentHTML('afterend', h) : view.insertAdjacentHTML('afterbegin', h); };
// Going to another tab is no step: Back leaves the window.
(globalThis.SCREENS ||= []).push(u => { u.A.jtab = k => { if (!room[k] || !u.A[k]) return; u.A.back(); u.A[k](); }; });
if (globalThis.FN) FN.after.unshift(tabs); // before cmdone.js looks for the heading
const css = document.createElement('style'); css.textContent = '#view .jtabs{flex-wrap:wrap;margin:2px 0 10px}#view .jtabs button{flex:1 0 auto;padding:6px 9px}'; document.head.append(css);
return { list, room: k => room[k], ROOMS, PARTS, SAME };
})();
