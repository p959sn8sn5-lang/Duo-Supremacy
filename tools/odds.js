// Does chance follow the odds? Starts many games for one month and counts. node tools/odds.js [games]
for(const f of require('./mods'))require('../game/'+f+'.js');
const g=+(process.argv[2]||1500);let worst=0;
for(const mood of ['real','mixed','wild']){const c={},exp={};let alt=0,sm=0,me='';
 for(let s=0;s<g;s++){me=G.PID[s%9];G.fresh(me,s*7919+13);G.alt.setMood(mood);G.hi.month(1);const x=G.alt.X();
  for(const n of G.PID)if(n!=me){for(const[k,v]of G.alt.roadOdds(n)){exp[n+':'+k]=v;c[n+':'+k]??=[0,0];c[n+':'+k][1]++;if(x.rt[n]==k)c[n+':'+k][0]++}if(x.rt[n]&&!ROADS[n].find(r=>r.id==x.rt[n]).real)alt++;c[n+'+side']??=[0,0];c[n+'+side'][1]++;c[n+'+side'][0]+=x.side[n];exp[n+'+side']=G.alt.sideOdds(n)}
  for(const m in SMALL)G.alt.smallOdds(m).forEach((v,i)=>{const k=m+i;exp[k]=v;c[k]??=[0,0];c[k][1]++;if(x.sm[m].r==i){c[k][0]++;sm++}})}
 let off=[];for(const k in exp){const p=c[k][0]/c[k][1]*100,z=Math.abs(p-exp[k])/Math.sqrt(Math.max(1,exp[k]*(100-exp[k]))/c[k][1]);worst=Math.max(worst,z);if(z>4)off.push(k+' '+p.toFixed(1)+' instead of '+exp[k].toFixed(1))}
 console.log(mood,'powers off history per game',(alt/g).toFixed(2),'small roads chosen',(sm/g).toFixed(2),off.length?'OFF '+off:'all '+Object.keys(exp).length+' chances match');
 if(process.argv[3])console.log(Object.entries(exp).filter(e=>/^(GER|USA|SWI|BRA)/.test(e[0])).map(([k,v])=>k+' '+v.toFixed(0)+'%').join(', '))}
