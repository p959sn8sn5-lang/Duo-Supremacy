// How strange a set of games gets. node tools/strange.js mood games years
for(const f of require('./mods'))require('../game/'+f+'.js');
const [,,mood='mixed',g=4,y=12,off=0]=process.argv;const c={},conq={},al={};let alt=0,sm=0,t0=Date.now();
for(let s=+off;s<+off+ +g;s++){const p=G.PID[(s*4)%9];G.fresh(p,s*7919+13);G.alt.setMood(mood);G.S.gen=2;let peak={};
 for(let d=0;d<y*365&&!G.S.over;d++){G.day();while(G.S.q.length){const e=G.S.q.shift();if(e.k=='card'){const l=G.hi.P(p).hand.filter(i=>!G.hi.CARDS[i].cost||G.N(p).inf>G.hi.CARDS[i].cost);if(l.length)G.hi.start(p,G.pick(l))}else if(e.k=='event'&&G.hi.eventOk(e)){const E=G.hi.EV[e.id];let i=G.pick(E.show(e.c)[2].map((_,i)=>i).filter(i=>!(E.off&&E.off(e.c,i))));E.do(p,e.c,i);if(/^alt/.test(e.id))c[e.id]=(c[e.id]||0)+1}else if(e.k=='victory')G.pol.fate(e.n,p,'annex');else if(e.k=='summit')G.sm.end();else if(e.k=='offer'){if(G.ai.judge(p,e.d).score>=0)G.sign(e.d)}}
  if(d%90==0)for(const m in G.alt.X().wild)if(G.alive(m)&&!G.boss(m))peak[m]=Math.max(peak[m]||0,G.regs(m).length)}
 const x=G.alt.X();for(const n in x.rt)if(n!=p&&x.rt[n]&&!ROADS[n].find(r=>r.id==x.rt[n]).real)alt++;for(const m in x.sm)if(x.sm[m].r>=0)sm++;
 console.log(s,'as',G.nm(p),'| roads',Object.entries(x.rt).filter(e=>e[0]!=p).map(([n,r])=>n+':'+(r||'-')+ROADS[n].filter(q=>q.id==r).map(q=>q.s.filter((_,i)=>G.hi.P(n).done[n.toLowerCase()+'_'+r+i]!=null).length)).join(' '),'| small',Object.entries(x.sm).filter(e=>e[1].r>=0).map(([m,k])=>G.nm(m)+k.i).join(', '),'| most land',JSON.stringify(peak));
 if(process.env.V)for(const t of G.S.story)console.log('  '+G.dateText(t.d)+': '+t.t)}
console.log(mood,'other powers off history per game',(alt/g).toFixed(1),'small roads begun',(sm/g).toFixed(1),'asks',JSON.stringify(c),((Date.now()-t0)/1000|0)+'s');
