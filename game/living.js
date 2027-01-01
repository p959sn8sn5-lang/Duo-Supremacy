// The living map, the part that remembers: how badly each region is damaged by war, bombs and disasters, and how it heals.
// It only watches the game and changes no rule. Saved in S.lm: d[id] = [damage 0 to 1, day of the last hit, 1 if atomic], s[id] = scars on the battlefields 0 to 1.
// cityview.js draws it. Other files may call G.lm.hit(id, 0 to 1, atomic) for damage that doesn't cost industry.
'use strict';
G.lm = (() => {
const S = () => G.S, M = () => S().lm ||= { d: {}, s: {} }, r3 = v => Math.round(v * 1000) / 1000;
const HEAL = 1 / 540, ATOM = 1 / 2200, FADE = 1 / 1100, REST = 25; // share healed in a day, and the days of quiet before rebuilding starts
let who = null, last = 0; const was = {};
const hit = (id, v, atom) => { const D = M().d, o = D[id] || [0, 0, 0]; D[id] = [r3(Math.min(1, o[0] + v * (1 - o[0] * .5))), S().day, atom || o[2] ? 1 : 0]; };
const note = () => { who = S(); M(); last = who.day; for (const r of MAP.R) was[r.id] = who.r[r.id].ind; };
const day = () => { const s = S(); if (!s || !s.r) return; if (who != s || s.day < last || s.day > last + 3) return note(); last = s.day; const m = M(), ag = G.age ? G.age() : 5;
  // industry that is suddenly gone was destroyed, whatever did it: fighting, looting, a bomb, an earthquake
  for (const r of MAP.R) { const i = s.r[r.id].ind, o = was[r.id]; if (o - i > .04 && o - i > o * .045) hit(r.id, Math.min(1, (o - i) / o * 1.25)); was[r.id] = i; }
  for (const id in s.bat) { const B = s.bat[id]; if (!B || !s.r[id]) continue; const n = G.sum(B.att.map(a => G.units(a.u))), d = m.d[id], top = ag < 3 ? .4 : ag < 5 ? .55 : .75; if (!d || d[0] < top) hit(id, Math.min(.055, .012 + n * .0022) * (ag < 4 ? .7 : 1)); else d[1] = s.day; m.s[id] = r3(Math.min(1, (m.s[id] || 0) + .03)); }
  for (const id in m.d) { const d = m.d[id]; if (!s.r[id]) { delete m.d[id]; continue; } if (s.day - d[1] > REST && (d[0] = r3(d[0] - (d[2] ? ATOM : HEAL))) <= 0) delete m.d[id]; }
  for (const id in m.s) if (!s.bat[id] && (m.s[id] = r3(m.s[id] - FADE)) <= 0 || !s.r[id]) delete m.s[id]; };
G.day = (d => () => { const r = d(); day(); return r; })(G.day);
G.load = (f => o => { const r = f(o), s = S(); if (!s.lm) { s.lm = { d: {}, s: {} }; for (const k of MAP.R) { const z = s.r[k.id].raz; if (z && s.day - z < 540) s.lm.d[k.id] = [r3(1 - Math.max(0, s.day - z) * HEAL), z, 0]; } } note(); return r; })(G.load); // a game from before: only razed cities are known
const dmg = id => { const d = S().lm && S().lm.d[id]; return d ? d[0] : 0; };
// In words, for the region card. Months are months of play.
const word = id => { const d = S().lm && S().lm.d[id]; if (!d || d[0] < .06) return ''; const w = d[0] > .7 ? 'In ruins' : d[0] > .35 ? 'Badly damaged' : 'Damaged'; if (S().bat[id]) return w + ', and fighting goes on.'; const m = Math.max(1, Math.round((d[0] / (d[2] ? ATOM : HEAL) + Math.max(0, REST - (S().day - d[1]))) / 30.4)); return `${w}. Rebuilt in about ${m == 1 ? 'a month' : m < 24 ? m + ' months' : Math.round(m / 12) + ' years'}.`; };
return { hit, dmg, word, scar: id => S().lm && S().lm.s[id] || 0, fresh: id => { const d = S().lm && S().lm.d[id]; return d && S().day - d[1] < REST ? d[0] : 0; }, atom: id => { const d = S().lm && S().lm.d[id]; return d ? d[2] : 0; } };
})();
