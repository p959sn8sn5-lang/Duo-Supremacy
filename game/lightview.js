// A light map. On a computer without a graphics card of its own, and at the highest speeds when pictures come late, the small moving things
// (waves, clouds, roads with traffic, harbours, the glow of battles) are left out first, so the map and the days keep an even beat. Armies, battles, arrows, names and weather always stay.
// Touches no rule and no save. LITE.lv: 0 everything is drawn, 1 no small things, 2 no night either.
'use strict';
globalThis.LITE = (() => {
const KEY = 'duo-small', pc = () => document.documentElement.classList.contains('pc'); let way = 1; try { const x = localStorage.getItem(KEY); if (x != null && +x >= 0 && +x <= 2) way = +x; } catch {}
// Test browsers have no graphics card either, but they must see everything: there only ?light=1 switches it on.
const test = navigator.webdriver, want = /[?&]light=1/.test(location.search); let weak = false, late = false, avg = 17, last = 0, calm = 0;
const LATE = 24, FAST = 6; // milliseconds between two pictures; 16x and 32x
const lv = () => way == 2 ? 0 : way == 0 ? 2 : weak || globalThis.METER && METER.set.auto && METER.set.lv > 0 ? 2 : late ? 1 : 0;
let was = 0; const check = () => { const n = lv(); if (n != was) { was = n; if (globalThis.MV) MV.dirty = true; } };
// Late stays true until the speed goes down or the game has stood still for four seconds, so nothing flickers.
const beat = t => { requestAnimationFrame(beat); const d = t - last; last = t; const u = globalThis.UI, run = u && u.play && u.speed >= FAST && !document.hidden; if (!run) { avg = 17; if (late && (u && u.speed < FAST || (calm += Math.min(d, 100)) > 4000)) late = false; } else { calm = 0; if (d < 400) avg += (d - avg) * .02; if (avg > LATE) late = true; } check(); };
if (!test || want) addEventListener('load', () => setTimeout(() => { weak = pc() && globalThis.SET && SET.card && !SET.card(); requestAnimationFrame(beat); }, 1600));
(globalThis.SETS ||= []).push({ g: 'Video', t: 'Small moving things', o: [[2, 'Always'], [1, 'When smooth'], [0, 'Never']], std: 1, get: () => way, put: x => { way = +x; try { localStorage.setItem(KEY, way); } catch {} check(); },
  d: () => way == 2 ? 'Waves, clouds, traffic and harbors are always drawn.' : way == 0 ? 'The lightest map, for old computers: no waves, clouds, traffic or night.' : weak ? 'Left out now, because the game can’t use a graphics card here. Armies and battles are always drawn.' : 'Waves, clouds and traffic are left out while the map can’t keep up, for example at the highest speed.' });
return { get on() { return was > 0; }, get dark() { return was > 1; }, get lv() { return was; }, get late() { return late; } };
})();
