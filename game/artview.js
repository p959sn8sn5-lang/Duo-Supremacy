// Fetches the big picture and sound files in art/ when they are needed, so a first visit only waits for its own era.
// ART.get('oldart') asks for art/oldart.js, which sets a global. Without internet it tries again later; until then the game uses plain shapes and no effects.
// The one-file version has them inside already. A new file needs a line in HAS and must not stand in index.html.
'use strict';
globalThis.ART = (() => {
const HAS = { oldart: 'MODEL_ART_OLD', modelart: 'MODEL_ART', troopart: 'MODEL_ART_MORE', soundfx: 'SNFX' }, on = {}, WAIT = [4, 10, 30, 60];
const get = n => on[n] ||= new Promise(ok => { let k = 0, t = 0, busy = 0; const back = () => { clearTimeout(t); if (!busy) go(); }, done = () => { removeEventListener('online', back); ok(globalThis[HAS[n]]); };
  const go = () => { if (globalThis[HAS[n]]) return done(); busy = 1; const e = document.createElement('script'), no = () => { busy = 0; e.remove(); t = setTimeout(go, WAIT[Math.min(k++, 3)] * 1000); }; e.src = 'art/' + n + '.js'; e.onload = () => { if (!globalThis[HAS[n]]) return no(); e.remove(); done(); }; e.onerror = no; document.head.append(e); };
  addEventListener('online', back); go(); });
// Sound effects come once the first screen stands, or with the first touch.
const late = () => get('soundfx'); addEventListener('load', () => setTimeout(late, 1500)); addEventListener('pointerdown', late, { once: true, capture: true });
return { get, has: n => !!globalThis[HAS[n]] };
})();
