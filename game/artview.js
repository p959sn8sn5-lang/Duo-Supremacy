// Fetches the big picture and sound files in art/ when they are needed, so a first visit only waits for its own era.
// ART.get('oldart') asks for art/oldart.js, which sets a global. Without internet it tries again later; until then the game uses plain shapes and no effects.
// The one-file version has them inside already. A new file needs a line in HAS and must not stand in index.html.
'use strict';
globalThis.ART = (() => {
const HAS = { stylepics: 'STYLE_PICS', desk_anc: 'DESK_ANC', desk_med: 'DESK_MED', desk_sail: 'DESK_SAIL', desk_war: 'DESK_WAR', desk_mod: 'DESK_MOD', desk_fut: 'DESK_FUT', capart: 'CAPITAL_ART', portart: 'PORT_ART', moveart: 'MOVE_ART', breakart: 'BREAK_ART', spaceart: 'SPACE_ART', satart: 'SAT_ART', oldart: 'MODEL_ART_OLD', modelart: 'MODEL_ART', troopart: 'MODEL_ART_MORE', spart: 'MODEL_ART_SP', spoldart: 'MODEL_ART_SP_OLD', soundfx: 'SNFX', say_front_sat: 'SAY_FRONT_SAT', say_front_old: 'SAY_FRONT_OLD', say_front_gun: 'SAY_FRONT_GUN', say_front_air: 'SAY_FRONT_AIR', vox_m9: 'VOX_M9', vox_m8: 'VOX_M8', vox_m7: 'VOX_M7', vox_m6: 'VOX_M6', vox_m5: 'VOX_M5', vox_m4: 'VOX_M4', vox_m3: 'VOX_M3', vox_m2: 'VOX_M2', vox_m11: 'VOX_M11', vox_m10: 'VOX_M10', vox_m1: 'VOX_M1', vox_f6: 'VOX_F6', vox_f5: 'VOX_F5', vox_f4: 'VOX_F4', vox_f3: 'VOX_F3', vox_f2: 'VOX_F2', vox_f1: 'VOX_F1', themefx: 'THEME_FX', say_radio: 'SAY_RADIO', say_crier: 'SAY_CRIER', say_anchor: 'SAY_ANCHOR', placesfx: 'PLACE_FX' }, on = {}, WAIT = [4, 10, 30, 60];
const get = n => on[n] ||= new Promise(ok => { let k = 0, t = 0, busy = 0; const back = () => { clearTimeout(t); if (!busy) go(); }, done = () => { removeEventListener('online', back); ok(globalThis[HAS[n]]); };
  const go = () => { if (globalThis[HAS[n]]) return done(); busy = 1; const e = document.createElement('script'), no = () => { busy = 0; e.remove(); t = setTimeout(go, WAIT[Math.min(k++, 3)] * 1000); }; e.src = 'art/' + n + '.js'; e.onload = () => { if (!globalThis[HAS[n]]) return no(); e.remove(); done(); }; e.onerror = no; document.head.append(e); };
  addEventListener('online', back); go(); });
// Sound effects come once the first screen stands, or with the first touch.
const late = () => get('soundfx'); addEventListener('load', () => setTimeout(late, 1500)); addEventListener('pointerdown', late, { once: true, capture: true });
return { get, has: n => !!globalThis[HAS[n]] };
})();
