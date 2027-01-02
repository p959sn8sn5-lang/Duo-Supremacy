// shape of morepaths.js, and every road of every new power in a real game: codes, effects, conditions, odds, that each step runs, and its words
const R=(process.env.D||require('path').join(__dirname,'..'))+'/';for(const f of require(R+'tools/mods.js'))require(R+'game/'+f+'.js');
const M=MOREPOWERS,AL=G.alt,FX=AL.FX,dx=new Set(['boost','slow','dear','quiet']);let bad=0,roads=0,steps=0;const P=(...a)=>{bad++;console.log('!',...a)};
const codes=x=>{const o=[];for(const k in x){const v=x[k];if(['ally','join','vassal','cause','takes','infect','wild'].includes(k))o.push(...[].concat(v).filter(y=>typeof y=='string'));if(['lean','like'].includes(k))o.push(...Object.keys(v))}return o};
for(const w of [-336,1936,1950,2000,2040]){const L=Object.keys(M.roads[w]),want=M.add[w].concat(w<0?Object.keys(M.rise):[]);if(L.sort().join()!=want.slice().sort().join())P(w,'list');
 for(const n of want){for(const r of M.roads[w][n]){roads++;let reg=0,y=-999;const[id,name,g,odds,say,s]=r;if(say.length!=2||s.length<4)P(w,n,id,'shape');s.forEach(([t,e,m,o={}],i)=>{steps++;if(o.y!=null&&o.y<y)P(w,n,t,'date');y=o.y??y;if(!(m>2&&m<20))P(t,'months');if(/aut|fas/.test(e.gov||''))reg=1;else if(e.gov)reg=0;if(w<0&&(e.buildAir||e.awake))P(t,'modern')});if(reg&&!(w==-336))P(w,n,id,'strongman stays');if(w<0&&reg)P(w,n,id,'strongman stays')}if(!M.sides[w][n])P(w,n,'side')}
 const ps=w<0?want.slice(0,8):want;G.fresh(ps[0],7,{w});if(G.S.cast.v!=3)P('v');const calm=WORLDS[w].calm||[];
 const all=new Set([...G.PID,...Object.keys(MINORS)]);
 for(const n of want){const RR=ROADS[n];if(!RR){P('no roads',n);continue}const t=G.sum(RR.map(r=>r.odds));if(t>100||t<60)P(w,n,'odds',t);if(!RR[0].real)P('real');const ids=RR.map(r=>r.id).concat(SIDES[n].id);if(new Set(ids).size<ids.length)P(w,n,'dup',ids);
  for(const r of RR.concat(SIDES[n]))for(const[t,e,m,o={}]of r.s){for(const c of codes(e)){if(!all.has(c)||c==n)P(w,n,r.id,t,'code',c)}for(const c in e.lean||{})if(G.isP(c)&&M.roads[w][n].some(q=>q[0]==r.id))P(w,n,t,'lean power',c);for(const c in e.like||{})if(!G.isP(c))P(w,n,t,'like small',c);for(const k in e)if(!FX[k])P(t,'fx',k);if(o.if&&!AL.COND[o.if])P(t,'cond',o.if);if(w>=2000)for(const c of e.cause||[])P(w,n,t,'cause modern',c);}
  for(const r of RR){const d=G.dec.OWN[n][r.id];if(!d){P('dec',w,n,r.id);continue}for(const k in d[1])if(!FX[k]&&!dx.has(k))P('dec fx',d[0],k);for(const c of codes(d[1]))if(!all.has(c)||c==n)P('dec code',n,d[0],c)}
  if(process.env.V)console.log(w,n,t,RR.map(r=>r.id+r.odds).join(' '))}
 // run every step once, each power as player
 for(const n of ps){G.fresh(n,7,{w});for(const r of ROADS[n].concat(SIDES[n]))for(const[t,e]of r.s){try{const d=AL.words(n,e);if(!d||/undefined|NaN/.test(d))P(n,t,'words',d);AL.run(n,e)}catch(x){P(w,n,t,x.message)}}for(let i=0;i<8;i++){G.S.q.length=0;G.day()}if(/NaN|null,null/.test(JSON.stringify([G.S.n[n].mp,G.S.n[n].inf,G.S.n[n].sta])))P('nan',n)}
 console.log(w,'done',G.powers().length)}
console.log('roads',roads,'steps',steps,'bad',bad);
