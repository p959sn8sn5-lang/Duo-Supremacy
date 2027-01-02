// Puts the weather (weather.js, weatherart.js) into the game's current files. Safe to run twice. node addweather.js <folder with game/ and tools/>
// Copy game/weather.js and game/weatherart.js into the game folder too. Writes nothing if any place is not found exactly once.
const fs=require('fs'),p=require('path'),root=process.argv[2];const E=[
['game/index.html','<script src="odd.js"></script>','<script src="weather.js"></script><script src="odd.js"></script>'],
['game/index.html','<script src="ui.js"></script>','<script src="weatherart.js"></script><script src="ui.js"></script>'],
// battles
['game/sim.js',"* G.te.unit(n, i, role, RM[id].t)","* G.te.unit(n, i, role, RM[id].t) * (G.we ? G.we.mul(n, i, role, id, sea, from) : 1)"],
['game/sim.js',"* G.te.air(n, RM[id].t); } return v; };","* G.te.air(n, RM[id].t); } return v * (G.we ? G.we.air(id) : 1); };"],
// marching
['game/sim.js',"(friendly ? sea ? 1 : .5 : 1.5))); };","(friendly ? sea ? 1 : .5 : 1.5) * (G.we ? G.we.slow(n, a, b, sea) : 1))); };"],
// winter losses in Russia now follow the real snow
['game/sim.js',"isCore(r.id, 'SOV') && winter() &&","isCore(r.id, 'SOV') && (G.we ? G.we.frost(r.id) : winter()) &&"],
['game/sim.js',"if (G.od) G.od.tick();","if (G.we) G.we.tick(); if (G.od) G.od.tick();"],
// the computer picks its moment
['game/ai.js',".filter(x => x && x.r > 1.42 - bold * .3)",".filter(x => x && x.r > 1.42 - bold * .3 + (G.we && !s.bat[x.t] ? G.we.patience(n, x.t) : 0))"],
// supply
['game/supply.js',"* (R.raz ? 1.4 : 1) /","* (R.raz ? 1.4 : 1) * (G.we ? G.we.haul(n, b) : 1) /"],
// fleets
['game/navy.js',"if (rnd() > Math.min(p, .1)) return;","if (rnd() > Math.min(p, .1) * (G.we && G.we.sea(z) ? WX.storm.fight : 1)) return;"],
['game/navy.js',"|| [])[3]) || 0)) * .05,","|| [])[3]) || 0)) * (G.we && G.we.sea(z) ? 0 : .05),"],
['game/navy.js',"(f.job == 'port' ? .1 : .04)","(f.job == 'port' ? .1 : G.we && !f.p && G.we.sea(f.z) ? -.02 : .04)"],
['game/navy.js',"f.d1 = S().day + hop(f.p[f.i], f.p[f.i + 1]); } memo","f.d1 = S().day + Math.round(hop(f.p[f.i], f.p[f.i + 1]) * (G.we ? G.we.sail(f.p[f.i]) : 1)); } memo"],
// the battle card
['game/battle.js',"  const sea = A.filter(s => s.sea); if (sea.length) add(","  if (globalThis.WE) WE.why(B, id, a, d, add);\n  const sea = A.filter(s => s.sea); if (sea.length) add("],
['game/battle.js',"if (l.tip == 'oil') return","if (l.tip == 'wea' && WE.wait(id)) return WE.wait(id); if (l.tip == 'oil') return"],
// the map
['game/mapview.js',"fx: 1 }, MODES","fx: 1, wea: 1 }, MODES"],
['game/mapview.js',"ter: 'Terrain' };","ter: 'Terrain', wea: 'Weather' };"],
['game/mapview.js',"switch (v.mode) {","switch (v.mode) { case 'wea': return WE.tone(id);"],
['game/mapview.js',"m == 'spy' ? G.sp.LEG :","m == 'spy' ? G.sp.LEG : m == 'wea' ? WE.LEG :"],
['game/mapview.js',"c.fill(PATH[r.id]); } }\n","c.fill(PATH[r.id]); } if (globalThis.WE) WE.ground(c, r.id, PATH[r.id], px, v); }\n"],
['game/mapview.js',"lay.border, lay.build,","globalThis.WE && WE.key(v), lay.border, lay.build,"],
['game/mapview.js',"  if (globalThis.OA) OA.map(","  if (globalThis.WE) WE.map(c, { cam, sx, sy, onS, boxes });\n  if (globalThis.OA) OA.map("],
// the screens
['game/ui.js',"\nglobalThis.OA && OA.screens(","\nglobalThis.WE && WE.screens({ V, A, btn, back, go });\nglobalThis.OA && OA.screens("],
['game/ui.js',"  if (B && G.sp && !G.sp.sees(id) &&","  const wea = globalThis.WE ? WE.line(id) : ''; if (!B) h += wea;\n  if (B && G.sp && !G.sp.sees(id) &&"],
['game/ui.js',"  const others = Object.keys(R.st).filter(n => n != m && G.units","  if (B) h += wea;\n  const others = Object.keys(R.st).filter(n => n != m && G.units"],
['game/ui.js',"<h2>${SEAS[z][0]}</h2>${btn('✕', 'close', 'x')}</div>","<h2>${SEAS[z][0]}</h2>${btn('✕', 'close', 'x')}</div>${globalThis.WE ? WE.line('~' + z) : ''}"],
['game/ui.js',"oddsText(G.odds(to, [{ n: m,","oddsText((globalThis.WE ? WE.odds.bind(0, d) : G.odds)(to, [{ n: m,"],
['game/ui.js',"oddsText(G.odds(id, [...att, ...old],","oddsText((globalThis.WE ? WE.odds.bind(0, WE.trip(id, att)) : G.odds)(id, [...att, ...old],"],
['game/ui.js',"', ' + notes.slice(1).join(', ') : '')}.</p>` : ''}</div>`; };","', ' + notes.slice(1).join(', ') : '')}.</p>` : ''}${globalThis.WE ? WE.note() : ''}</div>`; };"],
['game/ui.js',"fx: 'Battle effects' }","fx: 'Battle effects', wea: 'Snow, rain and storms' }"],
['game/ui.js',"ter: 'Mountains, jungle and cities help the defender.' }","ter: 'Mountains, jungle and cities help the defender.', wea: 'Bad weather weakens attacks, planes and supply. Tap a region to see its next 12 months.' }"],
['game/ui.js','["Research", "','["Weather", "Snow, mud, monsoons and heat weaken attacks, keep planes down and slow your troops. Storms at sea make landings harder. Tap a region and then its weather to see the best months to attack."], ["Research", "'],
['tools/autoplay.js',"if(!process.env.NOODD)require","if(!process.env.NOWEA)require('../game/weather.js');if(!process.env.NOODD)require"],
];
let bad=0;const T={};for(const[f,a,b]of E){const t=T[f]??=fs.readFileSync(p.join(root,f),'utf8');if(t.includes(b)){console.log('already there',f);continue}const k=t.split(a).length-1;if(k!=1){bad++;console.log('BY HAND',f,'found',k,'times:',a.slice(0,70));continue}T[f]=t.replace(a,()=>b)}
if(bad)console.log('Nothing was written.');else{for(const f in T)fs.writeFileSync(p.join(root,f),T[f]);console.log('All edits are in.')}
