// The advisor's page and the button that opens it, on World and Nation. The thinking is in advisor.js.
'use strict';
globalThis.AV = (() => {
const S = () => G.S, me = () => G.S.me; let U = null, hints = () => [], kept = null;
// The portrait is an invented older person, the same one for the whole game of a country.
const face = (mood, c) => { const n = me(), R = G.ru, w = R.WHO[n], h = [...n + (S().seed0 || 0)].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 11), l = (R.PEOPLE[w] || R.PEOPLE.en).look; return FACE.svg(R.look({ s: Math.abs(h), f: h & 1, b: (G.off && G.lifeAt ? Math.floor(G.lifeAt()) : G.year() | 0) - 61, l }, n, mood), c); };
// Thinking takes a moment on a phone, so the answer is kept until the game moves on or the player does something.
const ask = () => { const s = S(), n = s.n[s.me], k = [s.day, s.me, Math.floor(n.inf), Math.round(n.sta), s.gen, s.tre.length, s.war.length, s.mv.length, Object.keys(s.bat).length, n.w, n.cs, n.te && [n.te.rb, n.te.pb, n.te.go.length]].join(); if (!kept || kept.s !== s || kept.k != k) kept = { s, k, a: G.av.ask(hints()) }; return kept.a; };
const SAY = [['“All is calm. Let us use the time.”', '“A good moment to get ahead.”'], ['“Keep an eye on this.”', '“Something worries me.”'], ['“We have to act now.”', '“This can’t wait.”']];
const button = () => G.S.over ? '' : `<div class="list"><button data-a="advisor" class="avb">${face(.1, 's')}<div>Ask your advisor<small>Your biggest danger, best chance and next move</small></div>${LK.icon('back', 18)}</button></div>`;
const go1 = () => `<span class="avgo">${LK.icon('back', 18)}</span>`;
// Danger and chance are one tap each. Only the next move has a button of its own, so the page fits on one screen and it is clear what to do.
const card = (c, k, t) => `<button class="card av ${c}" data-a="${t.a}" aria-label="${k}: ${t.t}. ${t.b}"><span><small>${k}</small><b>${t.t}</b><span>${t.d}</span></span>${go1()}</button>`;
const page = () => { const x = ask(), m = x.mood; return `<div class="row avh">${face([.3, -.1, -.5][m])}<div style="flex:1"><h2>Your advisor</h2><div>${SAY[m][(S().day >> 3) % 2]}</div></div>${U.btn('✕', 'back', 'x')}</div>
  <div class="avs">${card(x.bad.calm ? 'avc' : 'avd', x.bad.calm ? 'Danger' : 'Biggest danger', x.bad)}${card('avg', 'Best chance', x.up)}</div>
  <div class="card av avn"><small>Your next move</small><b>${x.next.t}</b><span>${x.next.d}</span><div class="btns">${U.btn(x.next.b, x.next.a, 'go')}</div></div>
  ${U.fold('avmore', 'What else I see', x.rest.length ? `<div class="list">${x.rest.map(t => `<button data-a="${t.a}"><div>${t.t}<small>${t.d}</small></div></button>`).join('')}</div>` : '', x.rest.length)}`; };
const css = `.avb .ic,.avgo .ic{transform:rotate(180deg);color:var(--dim);flex:none;display:block}.avh{justify-content:flex-start;gap:13px}.avh .face{flex:none}.av{border-left-width:4px;line-height:1.35}button.av{display:flex;width:100%;text-align:left;align-items:center;gap:10px;font-weight:400}button.av>span:first-child{flex:1;min-width:0}.avgo{flex:none}.av small{display:block;color:var(--dim);font:500 13.5px/1.3 Barlow,sans-serif}.av b{display:block;font:700 19px/1.25 'Barlow Condensed',sans-serif;margin:1px 0 3px}.av .btns{margin-top:9px}.avd{border-left-color:var(--bad)}.avg{border-left-color:var(--good)}.avn{border-color:var(--hi)}@media(min-width:600px) and (max-width:759px) and (orientation:portrait){.avs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.avs>.card{margin-bottom:0;align-items:flex-start}.avgo{align-self:center}}`;
const st = document.createElement('style'); st.textContent = css; document.head.append(st);
const screens = u => { U = u; hints = u.hints; const { V, A, ui, go, render } = u; V.advisor = page;
  A.advisor = () => { kept = null; go('advisor'); };
  // Opens the deal table with the proposal on it. Nothing is signed here.
  A.advdeal = (n, k) => { ui.d = { a: me(), b: n, cl: [{ k, from: me(), to: n }], sec: true }; go('deal', { n }); };
  // Opens the order page with all but one infantry picked. Nobody marches before the player confirms.
  A.advmove = (a, b) => { const s = S().r[a] && S().r[a].st[me()]; if (!s) return go('region', { id: b }); const q = s.slice(0, 4); if (q[0] > 1) q[0]--; ui.from = a; ui.u = q; go('order', { from: a, to: b }); };
  A.advorders = () => { ui.nat = 'orders'; A.tab('home'); }; A.advlesser = () => { A.tab('world'); ui.part = 'lesser'; ui.sortL = 'friend'; render(1); };
  const home = V.home; V.home = () => { const h = home(), s = h.indexOf('natseg'), i = h.indexOf('</div>', s) + 6; return ui.nat == 'orders' || s < 0 ? h : h.slice(0, i) + button() + h.slice(i); }; };
return { screens, button, ask, face };
})();
