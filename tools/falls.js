// node tools/falls.js SEED0 GAMES YEARS [nosupply]: who falls, how often and when, with every power run by the computer
for(const f of require('./mods'))/* NOODD, NOWEA, NOMARKET, NOCMD leave parts out */require('../game/'+f+'.js');
const[,,s0,g,y,no]=process.argv;if(no)SUPPLY.mul=[1,1,1,1,1],SUPPLY.melt=1e9;const F={};let war=0;for(let i=0;i<+g;i++){G.fresh(no=='x'?'GBR':'USA',+s0+i);G.S.gen=2;while(G.S.day<y*365&&!G.S.over){G.day();G.S.q=[];if(G.S.war.some(w=>G.isP(w.a)&&G.isP(w.b)))war++}for(const p of G.PID)if(!G.alive(p)||G.boss(p))(F[p]??=[]).push(G.N(p).nvd||'x')}
console.log(no||'supply',Object.entries(F).map(([k,v])=>k+' '+v.length+'/'+g).join(', '),'great war days',Math.round(war/g));
