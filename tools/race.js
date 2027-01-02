// node tools/race.js SEED YEARS ME: how research goes in a game played by the computer
for(const f of require('./mods'))require('../game/'+f+'.js');
const[,,s,y,m]=process.argv;G.fresh(m||'USA',+s||1);G.S.gen=2;G.S.seed0=+s;const first={};G.onNews=()=>{};const t=Date.now();
for(let d=0;d<(+y||180)*365.25&&!(G.S.over&&G.S.over.tech);d++){if(G.S.over)G.S.over=null;const q=G.S.n[G.S.me];if(q.alive&&q.te){q.te.rb=.14;q.te.pb=.25}G.day();G.S.q=[];if(G.S.sm)G.S.sm.lm=0;for(const n of G.powers())for(const id in G.te.k(n).done)first[id]??=[n,G.year()];
if(d%7305==0)console.log(Math.round(G.year()),G.powers().map(n=>n+G.te.score(n)+(G.te.k(n).pj?'p'+G.te.k(n).pj:'')+'@'+G.output(n).toFixed(0)+'/'+G.te.speed(n).toFixed(1)).join(' '))}
console.log('end',G.dateText(),JSON.stringify(G.S.over),Date.now()-t,'ms');console.log(TECH.map(t=>t.id+(first[t.id]?Math.round(first[t.id][1]-t.y):'-')).join(' '));
