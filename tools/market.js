// Plays the market and prints it. node tools/market.js YEARS SEED [POWER] [every N years]
for(const f of require('./mods'))require('../game/'+f+'.js');
const [,,yrs=10,seed=3,who='USA',ev=1]=process.argv,K=G.mk;G.fresh(who,+seed);G.S.gen=2;const r=v=>Math.round(v*10)/10;let t=0,ms=0;
const show=()=>{const C=K.now(),x=K.X();console.log('\n'+G.dateText(),'ten',r(G.S.ten),'prices',K.GK.map(g=>g+' '+r(x.p[g]*100)/100+' (D'+r(C[g].D)+' S'+r(C[g].S)+' got'+r(C[g].got)+')').join('  '),'bans',JSON.stringify(x.no));
 for(const n of G.powers()){const c=C.c[n];console.log(n.padEnd(4),'out',String(r(G.output(n))).padEnd(6),'net',String(r(G.net(n))).padEnd(6),'trade',String(r(K.money(n))).padEnd(5),K.GK.map(g=>g+` ${r(c.made[g])}/${r(c.need[g])} +${r(c[g].got)}${c[g].buy>c[g].got*1.1?'('+r(c[g].buy)+')':''} -${r(c[g].sold)} st${r(K.held(n,g))}/${r(K.cap(n,g))}`).join(' | '),'short',K.short(n).join(''),'sta',r(G.N(n).sta))}
 console.log('hungry',Object.entries(x.n).filter(([n])=>!G.isP(n)).map(([n,v])=>n+v.f).join(' '))};
K.step();show();while(G.S.day<yrs*365.25&&!G.S.over){G.day();G.S.q=[];if(G.S.day%Math.round(365.25*ev)==0)show()}
let a=performance.now();for(let i=0;i<20;i++)K.calc();console.log('one count',r((performance.now()-a)/20),'ms');console.log(G.S.log.filter(l=>/trade with|costs|price of|oil|steel|food/.test(l.t)).slice(-25).map(l=>G.dateText(l.d)+' '+l.t).join('\n'));
