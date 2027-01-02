// No stutter in the first battle: what a battle needs (units in full size, broken houses, sounds, the reporter's voice) is fetched and made while an attack is being planned or is on its way.
// One small piece at a time, and only while the map stands still. It looks at the rules and changes none of them.
'use strict';
globalThis.RDY = (() => {
const S = () => G.S, done = new Set(), todo = []; let game = null, files = 0, heard = 0, again = 0;
// Where the player fights or is about to: battles, orders into land held by others, and the land picked on the map or in an attack window.
const spots = () => { const s = S(), m = s.me, o = new Set(), foe = r => s.r[r] && s.r[r].c != m && !G.access(m, s.r[r].c); for (const r in s.bat) if (s.bat[r].att.some(a => a.n == m) || s.r[r].c == m) o.add(r); for (const q of s.mv || []) if (q.n == m) { const r = q.p[q.p.length - 1]; if (foe(r)) o.add(r); } else if (s.r[q.p[q.p.length - 1]] && s.r[q.p[q.p.length - 1]].c == m && G.atWar(q.n, m)) o.add(q.p[q.p.length - 1]); const v = globalThis.MV && MV.sel; if (v && s.r[v] && foe(v) && G.RM[v].n.some(b => s.r[b].st[m])) o.add(v); return [...o].slice(0, 6); };
const sounds = () => { const y = G.year(), a = G.age ? G.age() : 5; return a < 3 ? ['sword0', 'sword1', 'sword2', 'shield', 'arrows', 'thud'] : a < 5 ? ['rifle0', 'rifle1', 'volley', 'gun0', 'gun1', 'thud'] : ['rifle0', 'rifle1', 'rifle2', y < 1960 ? 'mg0' : 'mg1', 'gun0', 'gun1', 'boom0', 'boom1', y < 1952 ? 'prop' : 'jet']; };
const plan = () => { const s = S(), L = spots(); if (!L.length) return; if (!files) { files = 1; if (globalThis.CT && CT.BK) CT.BK.get('wa'); if (globalThis.FRN && FRN.mem.on == 2 && globalThis.SN && SN.set.v) ART.get('say_front_' + FRN.setOf(s.day)); }
  if (!heard && globalThis.SN && SN.warm) { const l = sounds(); heard = SN.warm(l) ? 1 : 0; }
  for (const r of L) { const side = []; if (s.bat[r]) for (const a of s.bat[r].att) side.push(a); for (const q of s.mv || []) if (q.p[q.p.length - 1] == r) side.push(q); for (const n in s.r[r].st) side.push({ n, u: s.r[r].st[n] }); if (!s.bat[r] && !side.some(a => a.n == s.me)) for (const b of G.RM[r].n) if (s.r[b].st[s.me]) side.push({ n: s.me, u: s.r[b].st[s.me] });
    for (const { n, t } of CU.kinds(side.filter(a => a.u && G.units(a.u)))) { const k = UM.key(t), c = MV.colOf(n), id = k + c; if (!done.has(id)) { done.add(id); todo.push([k, c]); } } } };
const tick = () => { let wait = 700; try { const s = S(); if (s != game) { game = s; done.clear(); todo.length = 0; files = heard = again = 0; } if (s && !document.hidden && !MV.moving && globalThis.UM && UM.on() && globalThis.CU && CU.kinds && !CU.on) { if (todo.length) { const [k, c] = todo.pop(); if (UM.has(k) && !UM.pic(k, c) && again++ < 60) todo.unshift([k, c]); /* its file is still being unpacked */ wait = 120; } else plan(); } } catch (e) { console.error('ready', e); wait = 5000; } setTimeout(tick, wait); };
document.addEventListener('DOMContentLoaded', () => setTimeout(tick, 3000), { once: true }); if (document.readyState != 'loading') setTimeout(tick, 3000);
return { spots, get left() { return todo.length; }, get made() { return done.size; } };
})();
