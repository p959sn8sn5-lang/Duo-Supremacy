// Checks the recorded numbers without a screen: they match the game, stay small, survive saving and thinning. node tools/graphs.js [years] [power]
const fs=require('fs');for(const f of require('./mods'))require('../game/'+f+'.js');
const[,,yrs=4,who='USA',out]=process.argv;let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,x)},C=G.gr;
const play=(y,f)=>{const end=G.S.day+y*365;while(G.S.day<end&&!G.S.over){G.day();G.S.q=[];f&&f()}},book=()=>({now:1,d:G.S.day,hb:G.hb.get(),me:G.S.me}),size=()=>JSON.stringify(G.S.hb.g||0).length;
let worst=0;for(const v of[0,.05,.3,1,7.7,42,999,12345.6,8.8e7,2.5e11]){const g=C.unpack('#'+C.pack(v),1)[0];worst=Math.max(worst,Math.abs(g-v)/(v||1))}ok('numbers survive packing',worst<.03,(worst*100).toFixed(2)+'% off at most');
G.fresh(who,7);G.S.gen=2;const truth={},m0=G.hi.month;G.hi.month=m=>{m0(m);truth[G.S.day]=Object.fromEntries(C.kinds().map(k=>[k,C.today(k)]))};play(+yrs);
let wrong=0,seen=0;for(const k of C.kinds()){const r=C.read(book(),k,[]);if(!r){ok('has '+k,0);continue}r.t.forEach((d,i)=>{if(!truth[d])return;for(const n in truth[d][k]){seen++;const a=truth[d][k][n],b=(r.v[n]||[])[i]||0;if(Math.abs(a-b)>Math.max(.06,a*(G.isP(n)?.03:.07)))wrong++}})}ok('chart equals the game',seen>500&&wrong<seen*.01,`${wrong} of ${seen} differ`);
const F=G.hb.film(G.hb.get()),L=C.read(book(),'land',F);ok('land adds up',L.t.every((_,i)=>G.sum(Object.values(L.v).map(a=>a[i]))<100.01));
console.log(G.dateText(),'points',G.S.hb.g.t.length,'step',G.S.hb.g.s,'signs',size(),Object.entries(G.S.hb.g.v).map(([k,o])=>k+' '+JSON.stringify(o).length).join(', '));
if(out){fs.writeFileSync(out,JSON.stringify(G.S))}
G.load(JSON.parse(JSON.stringify(G.S)));const t=G.S.hb.g.t.length;play(1);ok('goes on after loading',G.S.over||G.S.hb.g.t.length>t);
const a=C.read(book(),'ind',[]).v[who].slice(-1)[0];for(let i=0;i<500;i++){G.S.day+=30;C.point()}ok('never grows past its limit',G.S.hb.g.t.length<160&&size()<90000,size()+' signs after 500 more points, step '+G.S.hb.g.s);ok('thinning keeps the end right',Math.abs(C.read(book(),'ind',[]).v[who].slice(-1)[0]-a)<a*.04);
const o=JSON.parse(JSON.stringify(G.S));delete o.hb.g;G.load(o);play(.5);ok('a save from before the charts',G.S.over||G.S.hb.g.t.length>0&&C.read(book(),'land',G.hb.film(G.S.hb)).t.length>1);
const T=process.hrtime.bigint();for(let i=0;i<20;i++)C.today('ind'),C.today('army');console.log('two kinds for all nations',Number(process.hrtime.bigint()-T)/2e7,'ms');process.exit(bad?1:0);
