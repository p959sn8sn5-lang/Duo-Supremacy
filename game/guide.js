// The tutorial: a small card that walks through the first minutes, and one short tip the first time something new happens.
// It only watches. Steps end when the player has done the thing. Progress is in S.gd, so it survives closing the game. 'duo-guide' remembers that it was started once on this device.
'use strict';
globalThis.TU = (() => {
const S = () => G.S, me = () => S().me, $ = id => document.getElementById(id), cap = () => POWERS[me()].cap, v = () => UI.v || {}, rn = id => G.rn(id);
let mark = {}, box = null, shown = '', tipNow = null, rest = 0;
const moving = () => S().mv.some(m => m.n == me()), troops = id => { const u = S().r[id] && S().r[id].st[me()]; return u && G.units(u); };
/* t: title. d: what to do. at: what to light up. go: when it starts. ok: done when true. read: a Next button instead. */
const alone = () => G.regs(me()).length < 2; // a country of one region has nowhere to move to without a war
const STEPS = [
  { t: () => `You lead ${G.the(me())}`, d: () => 'There are three ways to win: rule the world, lead it, or be first to reach the stars. Nobody can hurry you. Time stands still until you press play.', read: 'Show me' },
  { t: () => 'Look around', d: () => 'Drag the map with one finger. Pinch to come closer.', go: () => { mark.x = MV.cam.x; mark.y = MV.cam.y; mark.k = MV.cam.k; }, ok: () => Math.abs(MV.cam.x - mark.x) > 20 || Math.abs(MV.cam.y - mark.y) > 20 || Math.abs(MV.cam.k / mark.k - 1) > .15 },
  { t: () => 'Open a region', d: () => `Tap ${rn(cap())}, your capital. The house button brings you back to it.`, at: () => '#zoom [data-z="0"]', ok: () => v().k == 'region' && troops(v().id) },
  { t: () => alone() ? 'How to attack' : 'Move your troops', get read() { return alone() ? 'Got it' : ''; }, d: () => alone() ? 'You hold a single region for now. Tap your troops, then a brighter region next to them, and you see your chances before you decide. With more regions you move troops the same way.' : v().k == 'order' ? 'Now press Move. To attack an enemy you do exactly the same.' : v().k == 'region' && troops(v().id) ? 'These are your troops. Tap a brighter region next to them on the map.' : `Tap ${rn(cap())} first, then a region next to it.`, at: () => v().k == 'order' ? '[data-a^="send:"]' : '', go: () => { mark.m = S().mv.length; }, ok: () => moving() },
  { t: () => 'Tell your factories what to make', d: () => UI.tab == 'home' && !UI.v && UI.nat != 'orders' ? 'This page shows how your country is doing. Now tap Orders, at the top.' : UI.tab == 'home' && !UI.v ? 'Press + beside Infantry. Factories keep going, so you only set this once in a while.' : 'Open Nation, at the bottom.', at: () => UI.tab == 'home' && !UI.v ? UI.nat != 'orders' ? '[data-a="nat:orders"]' : '[data-a="w:0:1"]' : '[data-a="tab:home"]', go: () => { mark.w = G.N(me()).w.join(); }, ok: () => G.N(me()).w.join() != mark.w },
  { t: () => 'Talk to another leader', d: () => UI.tab == 'world' && !UI.v ? 'Tap one of the great powers in the list.' : 'Open World, at the bottom.', at: () => UI.tab == 'world' && !UI.v ? '[data-a^="power:"]' : '[data-a="tab:world"]', ok: () => v().k == 'power' || v().k == 'deal' },
  { t: () => 'Make deals, even secret ones', d: () => '“Make a deal” lets you trade, promise land, or sign an alliance. Anything can be kept secret, until it leaks. Have a look, or go on.', at: () => '[data-a^="deal:"]', read: 'Go on' },
  { t: () => 'Win small friends', d: () => UI.tab == 'world' && !UI.v && UI.part == 'lesser' ? 'Each one makes the power it is closest to stronger, and allies vote with you. Tap one to see what it could bring you.' : UI.tab == 'world' && !UI.v ? 'Tap Lesser nations at the top.' : 'Open World again, at the bottom.', at: () => UI.tab == 'world' && !UI.v ? UI.part == 'lesser' ? '' : '[data-a="part:lesser"]' : '[data-a="tab:world"]', ok: () => v().k == 'mini' },
  { t: () => 'Let time run', d: () => 'Press play. Time stops by itself when you are needed. The button beside it sets the speed, and the next one collects news for you.', at: () => '#play', go: () => { mark.d = S().day; }, ok: () => S().day > mark.d + 12 },
  { t: () => 'You’re ready', d: () => 'Scientists, admirals, engineers and spies work by themselves until you take over. Lines with ▾ open to show more. ' + (document.documentElement.classList.contains('pc') ? 'Your next steps now stand on the right, and the R key takes you to the first one. Rest the mouse on anything to read what it does.' : 'Advice, under World, tells you what to do next, and How to play is under Nation, Menu.'), read: 'Play' },
];
// The first time each of these stops the clock.
const TIPS = {
  offer: 'Every offer shows what both sides give. “Change it” lets you bargain. Saying no costs nothing.', event: 'Every answer has a price or a risk, written under it. There is no wrong one.',
  summon: 'At a summit the powers vote on rules for everyone. Until then you can win votes with influence or with deals.', summit: 'Big powers have more votes, and small countries often follow the power they like.', attacked: 'In a war time moves day by day. Tap one of your regions, then the enemy’s, to attack. Your generals can defend for you.',
  call: 'Allies expect you to come. If you stay out, every leader trusts you less.', victory: 'A vassal keeps its land and sends you industry. Annexed land is all yours, but people resist for some years.', leak: 'Every secret treaty has a small chance to leak, every month.', crisis: 'This comes from low stability and from others spreading their ideas in your country.',
  conf: 'Everyone who fought gets a share of the prize. Take much more than yours and an ally may walk out.', cdr: 'Commanders make every battle near them better, and learn by fighting. You find them under Nation, Orders.',
  spy: 'Your spy chief runs the agency until you take over. The eye button opens it.', due: 'A promise you break costs trust with everyone who hears of it.', race: 'Five giant projects lead to the Dyson sphere. Whoever finishes it wins.', lead: 'Most of the world’s political points, held for ten years, win the game.', year: 'This is where everyone stands. Leaderboard, under World, shows more.', ruler: 'New rulers bring new likes and dislikes. Old grudges fade a little.',
};
// Cards on the map when something new happens there.
const SEEN = {
  battle: [() => Object.keys(S().bat).some(id => S().r[id].c == me() || S().bat[id].att.some(a => a.n == me())), 'Your first battle', 'The bar shows who is winning. Tap the battle to see why, and what would help.', '#bats button'],
  cut: [() => !G.atPeace(me()) && S().day % 5 == 0 && G.su && MAP.R.some(r => S().r[r.id].st[me()] && G.ground(S().r[r.id].st[me()]) && G.su.level(me(), r.id) == 2), 'Some of your troops are cut off', 'Supply comes from your capital over friendly land and open sea. Without it they weaken and starve after 40 days. Open a way, or pull them out.', ''],
  rich: [() => G.N(me()).inf > 70, 'You have influence to spend', 'Use it under Politics or History, with the Decisions button. You can push any country onto a new path, even a strange one.', '[data-a="tab:politics"]'],
  goods: [() => globalThis.MK && G.mk.short(me()).length > 0, 'You are running short', 'Oil moves tanks and planes, steel makes weapons, food keeps people calm. Your minister is looking for sellers. Nation shows what is missing, and the World market button lets you choose.', '[data-a="tab:home"]'],
  deep: [() => MV.cam.k < 1.1 && S().day > 90, 'See the map in other ways', 'The stacked squares color the map by government, friends, industry or supply, and hide what you don’t need.', '#lay'],
};
const done = () => { try { localStorage.setItem('duo-guide', 'done'); } catch {} };
const need = () => S() && (S().gd ||= { i: -1, seen: {} });
const begin = () => { need(); done(); S().gd.i = 0; S().gd.d0 = S().day; mark = {}; start(0); tick(); }, stop = () => { mark = {}; shown = ''; tipNow = null; if (box) box.hidden = true; light(''); if (S() && S().gd && S().gd.i >= 0) start(S().gd.i); };
const start = i => { const s = STEPS[i]; if (s && s.go) s.go(); }, next = () => { const g = S().gd; g.i++; if (g.i >= STEPS.length) { g.i = -1; done(); } else start(g.i); tick(); }, skip = () => { S().gd.i = -1; done(); tick(); };
const light = q => { for (const e of document.querySelectorAll('.tuhi')) if (!q || !e.matches(q)) e.classList.remove('tuhi'); if (!q) return; const e = document.querySelector(q); if (e && !e.classList.contains('tuhi')) { e.classList.add('tuhi'); if (e.closest('#view')) { const r = e.getBoundingClientRect(), w = $('view').getBoundingClientRect(); if (r.top < w.top || r.bottom > w.bottom) e.scrollIntoView({ block: 'center' }); } } };
const show = (h, at, low) => { if (!box) { box = document.createElement('div'); box.id = 'coach'; box.setAttribute('role', 'status'); $('app').append(box); } const t = h || ''; if (t != shown) { shown = t; box.innerHTML = t; } box.hidden = !t; box.className = low ? 'low' : ''; light(t ? at : ''); };
const btn = (t, a, c = '') => `<button class="${c}" data-tu="${a}">${t}</button>`;
const learn = () => { const g = S() && S().gd; return !!(g && g.i >= 0 && g.d0 != null && S().day - g.d0 < 45); };
const tick = () => { document.documentElement.classList.toggle('learn', learn()); { const h = $('dhint'); if (h) h.style.visibility = UI.v ? 'hidden' : ''; }
  if (!S() || !$('start').hidden || S().over) return show(''); const g = need();
  if (S().q.length) return show(''); // the clock waits for an answer, which has its own tip
  if (g.i >= 0) { const s = STEPS[g.i]; if (!s) { g.i = -1; return show(''); } if (s.ok && s.ok()) return next();
    return show(`<h3>${s.t()}</h3><p>${s.d()}</p><div class="row">${s.read ? btn(s.read, 'next', 'go') : btn('Skip this step', 'next', 'flat')}<span class="sm dim">${g.i + 1} of ${STEPS.length}</span>${g.i < STEPS.length - 1 ? btn('End tutorial', 'skip', 'flat') : ''}</div>`, s.at ? s.at() : '', g.i == 1 || g.i == 2 || g.i == 3 && v().k != 'order'); }
  if (!g.seen.on) return show('');
  if (!tipNow) for (const k in SEEN) if (!g.seen[k] && (performance.now() > rest || k == 'battle' || k == 'cut') && SEEN[k][0]()) { tipNow = k; g.seen[k] = 1; rest = performance.now() + 12e4; break; }
  if (tipNow) { const [, t, d, at] = SEEN[tipNow]; return show(`<h3>${t}</h3><p>${d}</p><div class="row"><span></span>${btn('Got it', 'got', 'go')}</div>`, at); } show('');
};
// Used by the stop screen in ui.js. The tip stays as long as that stop is open.
let tipFor = null; const tip = e => { const g = need(); if (!g.seen.on || !TIPS[e.k]) return ''; if (tipFor != e) { if (g.seen['s' + e.k]) return ''; g.seen['s' + e.k] = 1; tipFor = e; } return `<div class="tip sm">${TIPS[e.k]}</div>`; };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-tu]'); if (!b) return; const a = b.dataset.tu; if (a == 'next') next(); if (a == 'skip') skip(); if (a == 'got') { tipNow = null; tick(); } });
setInterval(() => { if (!document.hidden) tick(); }, 250);
{ const st = document.createElement('style'); st.textContent = '.learn #app #calert,.learn #app .avb,.learn #app [data-a="todo"]{display:none!important}'; document.head.append(st); }
return { get learn() { return learn(); }, begin: () => { need().seen.on = 1; begin(); }, stop, tip, tick, STEPS, TIPS, SEEN, get step() { return S() && S().gd ? S().gd.i : -1; } };
})();
