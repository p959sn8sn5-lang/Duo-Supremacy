// Do modern economies grow a few percent a year? node tools/growthcheck.js (1 minute)
for(const f of require('./mods'))require('../game/'+f+'.js');G.onNews=()=>{};const C=G.ec;let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'BAD',t,x)};
const mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const w of[1950,2000,2040]){const us=[],all=[];for(const s of[3,5]){G.fresh('USA',s,{w});const P=G.powers().slice(0,9);let a=Object.fromEntries(P.map(n=>[n,[C.gdp(n),G.regs(n).length]]));for(let y=0;y<5;y++){for(let i=0;i<365;i++){G.day();G.S.q=[]}for(const n of P)if(G.alive(n)){const b=[C.gdp(n),G.regs(n).length];if(a[n]&&a[n][1]==b[1]){const g=(b[0]/a[n][0]-1)*100;all.push(g);if(n=='USA')us.push(g)}a[n]=b}}}
const u=mid(us),m=mid(all);ok(w+' USA, middle year',u>0&&u<9,u.toFixed(1)+'%');ok(w+' all nine, middle year',m>0&&m<12,m.toFixed(1)+'%')}
{G.fresh('USA',3,{w:2000});for(let i=0;i<60;i++){G.day();G.S.q=[]}const s=JSON.parse(JSON.stringify(G.S));for(const n in s.ec.n)delete s.ec.n[n].e;delete s.ec.ey;const g0=C.gdp('USA');G.S=s;C.touch();ok('old save: same economy on loading',Math.abs(C.gdp('USA')/g0-1)<.03,(C.gdp('USA')/g0).toFixed(3));for(let i=0;i<60;i++){G.day();G.S.q=[]}ok('old save goes on',C.gdp('USA')>0&&G.S.ec.n.USA.e>0)}
G.fresh('RMA',3,{w:-336});ok('336 BC: factory price unchanged',G.gw.mul('RMA')==1);ok('336 BC: industry park unchanged',G.regs('RMA').every(id=>G.gw.park(id,15)==1));
console.log(bad?bad+' BAD':'all good');process.exit(bad?1:0);
