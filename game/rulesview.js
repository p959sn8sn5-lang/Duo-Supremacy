// Screens for rules.js: the settings on the start screen and in the menu, and "Keep playing" after an ending. ui.js calls GS.screens, GS.setup and GS.begin.
'use strict';
globalThis.GS = (() => {
const R = G.gs, $ = id => document.getElementById(id), { the } = G; let U = null, pick = R.std();
const WAY = { con: ['Conquest', 'Be the last great power.'], pol: ['Politics', 'Hold most of the world’s political points for ten years.'], tech: ['Technology', 'Finish the Dyson sphere.'] };
const TEXT = {
  war: ['How warlike are the other powers?', ['Calm', 'Normal', 'Fierce'], ['They start far fewer wars, and only when they are sure to win.', 'They attack when they see a good chance.', 'They attack more often and take bigger risks. Expect long wars.']],
  odd: ['How often do disasters and surprises come?', ['Rarely', 'Normal', 'Often'], ['About a third as many.', 'A few each year around the world, and a strange one now and then.', 'About twice as many.']],
  lab: ['How fast is research?', ['Slow', 'Normal', 'Fast'], ['For everyone. Each age lasts longer, and old weapons stay useful.', 'Inventions arrive close to their time in history.', 'For everyone. New ages, and the stars, come sooner.']],
  quiet: ['Quiet years at the start', ['By difficulty', 'None', '5 years', '10 years'], ['Gentle has four, and Normal two in ancient times. Otherwise none.', 'Any power can attack you from the first day.', 'No great power can declare war on you in that time.', 'No great power can declare war on you in that time.']] };
const few = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
const now = f => { const on = R.WAYS.filter(k => f(k)), n = Object.keys(R.TUNE).filter(k => f(k) != R.TUNE[k].std).length + (f('riv') ? 0 : 1); return `${on.length == 3 ? 'all ways to win' : on.length ? few(on.map(k => WAY[k][0].toLowerCase())) : 'no end'}${n ? `, ${n} changed` : ''}`; };
const seg = (l, v, a) => `<div class="seg" style="margin:8px 0 6px">${l.map((t, i) => U.btn(t, a + ':' + i, i == v ? 'on' : '')).join('')}</div>`;
// f: reads a choice, a: what a tap calls. run: in a running game.
const form = (f, a, run) => { const on = R.WAYS.filter(k => f(k)).length, done = k => run && R.won(k);
  return `<div class="card"><h3>Ways to win</h3><div class="list gsl">${R.WAYS.map(k => `<button data-a="${a}:${k}:${f(k) ? 0 : 1}" role="switch" aria-checked="${!!f(k)}" ${done(k) ? 'disabled' : ''}><div>${WAY[k][0]}<small>${done(k) ? `You won this way in ${G.yn(done(k).d)}.` : WAY[k][1]}</small></div><i class="gst"></i></button>`).join('')}
  ${on && !(run && R.past().length) ? `<button data-a="${a}:riv:${f('riv') ? 0 : 1}" role="switch" aria-checked="${!!f('riv')}"><div>Rivals can win too<small>${f('riv') ? 'If one gets there first, it wins the game.' : 'Only you can win. Losing your country still ends the game.'}</small></div><i class="gst"></i></button>` : ''}</div>${on ? '' : '<p class="sm dim">No goal and no end. Play for as long as your country stands.</p>'}</div>
  <div class="card">${Object.keys(TEXT).filter(k => !(run && k == 'quiet' && G.S.day - (G.t0 || 0) > 3653)).map((k, i) => `<h3${i ? ' style="margin-top:14px"' : ''}>${TEXT[k][0]}</h3>${seg(TEXT[k][1], f(k), a + ':' + k)}<p class="sm dim">${TEXT[k][2][f(k)]}</p>`).join('')}</div>`; };
const setup = () => { const d = R.std(), same = Object.keys(d).every(k => d[k] == pick[k]); return U.fold('rules', 'Game settings', form(k => pick[k], 'gspick') + (same ? '' : `<div class="btns">${U.btn('Back to standard', 'gsstd', 'flat')}</div>`), now(k => pick[k])); };
const begin = () => { const d = R.std(); for (const k in d) if (pick[k] != d[k]) R.set(k, pick[k]); };
const page = () => `${U.back()}<h2>Campaign rules</h2><p class="sm dim">For this campaign only. Changes count from now on.</p>${form(R.get, 'gsset', 1)}`;
const menuBtn = () => G.S.ch ? '' : U.btn('Game settings', 'gs');
// Words for other pages. row: in place of a way to win that no longer counts. word: put before an explanation of it.
const row = (k, t) => { const w = R.won(k); return w ? `<div class="gsr"><b>${t}</b><span class="sm good">Won in ${G.yn(w.d)}</span></div>` : !R.get(k) ? `<div class="gsr"><b>${t}</b><span class="sm dim">Switched off</span></div>` : ''; };
const word = (k, p) => { const t = said(k); return p && t ? `<p class="sm hi">${t}</p>` : t; }, said = k => !WAY[k] ? '' : R.won(k) ? `You won this way in ${G.yn(R.won(k).d)}. ` : R.get(k) ? '' : 'Switched off in this game. When it is on: ';

// ---------- after the end ----------
const left = () => R.WAYS.filter(k => R.get(k) && !R.won(k) && !(G.S.over.win && R.way(G.S.over) == k)), note = () => { const l = left().map(k => WAY[k][0].toLowerCase()); return G.S.over.win ? l.length ? `You can still win by ${few(l).replace(/ and ([^ ]*)$/, ' or $1')}` : 'Your country and its story go on' : l.length ? 'Nobody else can win now, but you can' : 'Your country still stands'; };
const end = el => { if (!R.goes(G.S)) return; const b = el.querySelector('.acts [data-a=start]'); if (!b) return; el.classList.add('gse'); b.classList.remove('go'); b.insertAdjacentHTML('beforebegin', `<button class="go" data-a="gsgo"><b>Keep playing</b><small>${note()}</small></button>`); };

const screens = o => { U = o; const { V, A, Q, go, render, ui, save, say } = o;
  A.gspick = (k, v) => { pick[k] = +v; o.start(); }; A.gsstd = () => { pick = R.std(); o.start(); }; A.gs = () => go('gs'); A.gsset = (k, v) => { R.set(k, +v); render(); save(); }; V.gs = page;
  A.gsgo = () => { if (!R.resume()) return; globalThis.TV && TV.hide(); ui.look = false; ui.play = false; ui.v = null; save(); render(); say('The game goes on. Press play when you are ready.', 'good'); };
  setTimeout(() => { const l0 = A.tvlook; A.tvlook = () => { l0(); if (G.S && G.S.over && $('app').classList.contains('slim')) $('side').click(); }; }); // the panel with "Keep playing" comes back beside the final map when it was put away (always so on a PC)
  const over = V.over; V.over = () => { const h = over(); return R.goes(G.S) ? h.replace(/<div class="btns">(?=<button[^>]*data-a="start")/, m => m + U.btn('Keep playing', 'gsgo', 'go')) : h; };
  // What the cards about the giant projects promise, when they don't win the game.
  const fix = (k, l) => { const q0 = Q[k]; if (q0) Q[k] = e => { const q = q0(e); if (!R.may('tech', e.n || G.S.me)) for (const [a, b] of l) q[1] = q[1].replace(a, b); return q; }; };
  fix('race', [['Finish it and you win the game.', 'It gives you all the light of the sun.'], ['When it is finished, they win the game.', 'It gives them all the light of the sun.']]); fix('canbuild', [[' Whoever finishes all five wins.', '']]); };
const st = document.createElement('style'); st.textContent = `.gsl button{min-height:56px}.gsl button:disabled{opacity:.7}.gst{flex:none;width:46px;height:28px;border-radius:14px;background:#0f1f26;border:1px solid var(--line);position:relative;transition:background .15s}.gst:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#8fa3ab;transition:transform .15s}[aria-checked=true]>.gst{background:var(--hi)}[aria-checked=true]>.gst:after{transform:translateX(18px);background:#1c1405}.gsr{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:10px 0}@media(orientation:landscape) and (max-height:660px){.gse .acts{display:grid!important;grid-template-columns:1fr 1fr}.gse .acts .go{grid-column:1/-1}.gse .acts button b{font-size:17px!important}}`; document.head.append(st);
return { screens, setup, begin, menuBtn, row, word, end };
})();
