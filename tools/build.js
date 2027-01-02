// node tools/build.js SEED YEARS: what the computer powers build
for(const f of require('./mods'))require('../game/'+f+'.js');
const[,,s,y]=process.argv;G.fresh('USA',+s||1);G.S.gen=2;let hits=0,mis=0;G.onNews=()=>{};G.onStrike=(a,b,st)=>{hits++;st&&mis++};
for(let d=0;d<(+y||30)*365;d++){if(G.S.over)G.S.over=null;G.N('USA').cs=.12;G.day();G.S.q=[];if(G.S.sm)G.S.sm.lm=0;if(d%3650==3649){console.log(Math.round(G.year()),'strikes',hits,'shot down',mis);for(const n of G.powers())console.log(' ',n,G.output(n).toFixed(0),Object.keys(BUILD).map(k=>k+G.bl.total(n,k)).join(' '),'oil',G.oil(n).r.toFixed(2),'fuel',G.bl.stock(n).toFixed(0)+'/'+G.bl.tank(n))}}
