// "Cool and quiet on a laptop": while a laptop runs on its battery the game draws fewer and slightly less sharp pictures, and everything comes back once it is plugged in.
// The values are only borrowed (SET.ease): what the player chose stays saved and returns. A choice made meanwhile wins. Touches no rule, no save, and not the speed of time.
// A PC without a battery always says "charging", so it is never slowed down. iPhones don't tell, so nothing happens there.
'use strict';
globalThis.BATT = (() => {
const KEY = 'duo-onbattery', pc = () => document.documentElement.classList.contains('pc'); let auto = true, b = null, wait = 0, told = false; try { auto = localStorage.getItem(KEY) != '0'; } catch {}
const out = () => !!b && b.charging === false, due = () => auto && out() && pc();
const apply = () => { clearTimeout(wait); const want = due() && !(globalThis.TUNE && TUNE.lit); if (want == !!SET.eased) return; SET.ease(want ? { q: Math.min(SET.v.q, .72), fps: 60, fc: 1 } : null); if (want && !told && globalThis.G && G.S && document.getElementById('start').hidden && U) { told = true; U.say('On battery: the map draws lighter until you plug in.'); } };
let U = null; (globalThis.SCREENS ||= []).push(u => { U = u; });
// A loose plug must not make the map jump, so a change has to last three seconds.
const soon = () => { clearTimeout(wait); wait = setTimeout(apply, 3000); };
const use = x => { b = x; b.addEventListener('chargingchange', soon); soon(); };
addEventListener('load', () => { if (navigator.getBattery) try { navigator.getBattery().then(use, () => {}); } catch {} });
(globalThis.SETS ||= []).push({ g: 'Video', t: 'Ease off on battery', on: () => pc() && !!b, std: 1, get: () => auto ? 1 : 0, put: x => { auto = !!+x; try { localStorage.setItem(KEY, auto ? '1' : '0'); } catch {} apply(); },
  d: () => SET.eased ? 'On battery now: fewer and slightly less sharp pictures, so the laptop stays cool and quiet. Full beauty is back once it is plugged in.' : 'A laptop on battery draws lighter pictures, and goes back to full beauty once it is plugged in. A PC without a battery is never slowed down.' });
return { apply, get out() { return out(); } };
})();
