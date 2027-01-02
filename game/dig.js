// Shelters and underground factories: bombs, missiles and sieges do less harm. Levels are ordinary buildings (S.r[id].b), nothing else is saved. G.dg
// Loads after march.js. air.js, buildings.js, nuke.js, nerve.js and siege.js ask G.dg how much harm is left. Pictures and the page part: lullview.js.
'use strict';
globalThis.DIG = { hide: .25, folk: .3, food: .1, sore: 3.2 }; // one level: harm to factories and to people is divided by 1 + this, more food in a siege; how fast bombs on all factories at once would tire a people in a month
G.dg = (() => {
const { N, clamp, sum, regs, powers, atPeace } = G, K = DIG, S = () => G.S, old = () => G.age() < 5, lv = (id, k) => G.bl.lv(id, k), p0 = v => Math.round(v * 100);
BUILD.shel = { tip: 'Worth it in cities the enemy can reach, before the first bombs fall.', get name() { return old() ? 'Cellars' : 'Shelters'; }, cost: 5, get d() { return old() ? `People and grain are safe below the street. In a siege food lasts ${p0(K.food)}% of a full store longer for each level.` : `Bombs and missiles harm people and troops here less, ${p0(1 - 1 / (1 + K.folk))}% with the first level. Your people tire of war more slowly.`; } };
BUILD.deep = { tip: 'Worth it in your richest regions when the enemy has more planes than you.', name: 'Underground factories', cost: 12, d: `Machines move into tunnels and old mines. Bombs, missiles and nuclear weapons stop ${p0(1 - 1 / (1 + K.hide))}% fewer factories here with the first level.` };
const work = id => 1 / (1 + K.hide * lv(id, 'deep')), folk = id => 1 / (1 + K.folk * lv(id, 'shel')), food = id => K.food * lv(id, 'shel');
const all = (n, f) => { let a = 0, b = 0; for (const id of regs(n)) { const i = S().r[id].ind; a += i * f(id); b += i; } return b ? a / b : 1; }, safe = n => all(n, folk), hurt = n => all(n, id => (S().r[id].bm || 0) * folk(id)); // share of the people still in danger, share of the country under bombs
const why0 = G.bl.why; G.bl.why = (n, id, k) => k == 'deep' && old() ? 'Nobody can bomb a factory yet.' : why0(n, id, k);
// What engineers think of it. Called by G.bl.choose.
const want = (n, id, i, war, air) => { const r = S().r[id].bm || 0; return old() ? { shel: i >= 3 ? .1 * i : 0, deep: 0 } : { shel: i < 2 ? 0 : i * (r * 1.5 + (air ? .22 : .03)), deep: i < 4 ? 0 : i * (r * 2.5 + (air ? .3 : .03)) }; };
const foes = n => !old() && !atPeace(n) && G.enemies(n).some(e => e != 'XEN' && G.count(e, 3) > 2);
const month0 = G.mn.month; G.mn.month = () => { month0(); if (S().over || !G.pp || !S().pp || old()) return; for (const n of powers()) if (!atPeace(n)) { const h = hurt(n); if (h > .01) { const w = G.pp.W(n); w.wy = clamp(Math.round((w.wy + K.sore * h) * 10) / 10, 0, 100); } } };
(G.advice ||= []).push(['dig', n => { if (old() || atPeace(n)) return []; const id = regs(n).filter(i => (S().r[i].bm || 0) > .12 && !lv(i, 'shel') && !why0(n, i, 'shel') && !(N(n).cq || []).some(q => q[0] == i && q[1] == 'shel')).sort((a, b) => S().r[b].ind - S().r[a].ind)[0]; return id ? [{ k: 'bad', w: 50, t: `People in ${G.rn(id)} have nowhere to hide`, d: 'Bombs fall there. Shelters keep them safer, and factories can go underground too.', a: 'build:' + id, b: 'Build there' }] : []; }]);
return { K, work, folk, food, safe, hurt, want, foes };
})();
