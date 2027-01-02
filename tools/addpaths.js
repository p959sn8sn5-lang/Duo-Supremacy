// Puts the alternate history paths into the game's current files. Safe to run twice. node addpaths.js <folder with game/ and tools/>
const fs=require('fs'),p=require('path'),root=process.argv[2];const E=[
['game/index.html','<script src="rulers.js"></script>','<script src="paths.js"></script><script src="rulers.js"></script>'],
['game/index.html','<script src="rulers.js"></script>','<script src="decisions.js"></script><script src="rulers.js"></script>'],
['game/ui.js',"\nconst said0 = n =>","\nG.dec && G.dec.screens({ V, A, btn, bar, face, back, go, render, say, ui, save: () => save() });\nconst said0 = n =>"],
['game/ui.js',"${polCard(n)}${T.length ?","${polCard(n)}${G.dec ? G.dec.card(n) : ''}${T.length ?"],
['game/ui.js',"<h2>Your history</h2>${ageLine()}","<h2>Your history</h2>${ageLine()}${G.dec ? G.dec.button() : ''}"],
['game/ui.js',"</div>${polCard(n)}${rulers(n)}`; };","</div>${polCard(n)}${G.dec ? G.dec.card(n) : ''}${rulers(n)}`; };"],
['game/ui.js',"/deal|add|what|war$|summit|motion|ideas/","/deal|add|what|war$|summit|motion|ideas|paths|^road$/"],
['game/ui.js',"${govTag(n)}</div></div></div>${summitCard()}","${govTag(n)}</div></div></div>${G.dec ? G.dec.button() : ''}${summitCard()}"],
['tools/autoplay.js',"while(G.S.q.length){","if(G.dec&&process.env.DEC&&G.S.day%30==7&&!G.boss(p)&&G.N(p).inf>20){const l=Object.keys(G.S.n).filter(x=>G.alive(x)&&(x==p||!G.boss(x))&&G.dec.roads(x).length),x=G.pick(l),r=G.pick(G.dec.roads(x));if(G.rnd()<.06)G.dec.decideWide(G.pick(Object.keys(G.dec.WIDE)));else G.dec.decide(x,r.key,G.pick(x==p?['own',...Object.keys(G.dec.HOME)]:Object.keys(G.dec.DO)))}while(G.S.q.length){"],
['tools/autoplay.js',"require('../game/rulers.js');","if(!process.env.OLD)require('../game/decisions.js');require('../game/rulers.js');"],
['game/sim.js',"const the = n => (n == 'USA'","const the = n => ((globalThis.ARTICLE && ARTICLE(n)) ?? (n == 'USA'"],
['game/sim.js',"SAH|EQT|WAU|EAF)$/.test(n) ? 'the ' : '')","SAH|EQT|WAU|EAF)$/.test(n)) ? 'the ' : '')"],
['game/ui.js',"${typeof w == 'string' ? `<small style=\"color:var(--hi);margin:0 0 2px\">${w}</small>` : ''}","${typeof w == 'string' || c.cap ? `<small style=\"color:var(--hi);margin:0 0 2px\">${typeof w == 'string' ? w : c.cap}</small>` : ''}"],
['game/ui.js',"Closes “${HI.CARDS[x[0]].t}”.","${x.length > 1 ? 'Closes the other roads.' : `Closes “${HI.CARDS[x[0]].t}”.`}"],
['game/ui.js',"`<div class=\"list\">${k.hand.filter(id => HI.why(me(), id, 1)).map(id => cardRow(id, 'pickcard'))","`${G.alt && G.alt.openRoads(me()).length > 1 ? btn('Leave my road to chance', 'rollroad') : ''}<div class=\"list\">${k.hand.filter(id => HI.why(me(), id, 1)).map(id => cardRow(id, 'pickcard'))"],
['game/ui.js',"  pickcard: id =>","  rollroad: () => { const e = S().q[0]; if (!e || e.k != 'card') return; const r = G.alt.roll(me()); if (!r) return; S().q.shift(); say(`Your road: ${r.name}.`, 'good'); render(); save(); },\n  pickcard: id =>"],
['game/rulers.js',"t: o.t || title(n, g, f),","t: (f ? { Emperor: 'Empress' } : { Empress: 'Emperor' })[o.t] || o.t || title(n, g, f),"],
['tools/autoplay.js',"G.S.gen=2;","G.S.gen=2;if(G.alt&&process.env.MOOD)G.alt.setMood(process.env.MOOD);"]];
let bad=0;const T={};for(const[f,a,b]of E){const t=T[f]??=fs.readFileSync(p.join(root,f),'utf8');if(t.includes(b)||f=='game/index.html'&&t.includes(b.match(/"\w+\.js"/)[0])){console.log('already there',f);continue}const k=t.split(a).length-1;if(k!=1){bad++;console.log('BY HAND',f,'found',k,'times:',a.slice(0,70));continue}T[f]=t.replace(a,()=>b)}
if(bad)console.log('Nothing was written.');else{for(const f in T)fs.writeFileSync(p.join(root,f),T[f]);console.log('All edits are in.')}
