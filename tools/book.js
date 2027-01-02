// Checks the history book without a screen: the recording matches the map, stays small, front pages fit, old saves load. node tools/book.js [years] [power]
const fs=require('fs');for(const f of require('./mods'))require('../game/'+f+'.js');
const[,,yrs=12,who='POL']=process.argv,ok=(t,v,x='')=>console.log(v?'ok  ':'FAIL',t,x);
const answer=()=>{while(G.S.q.length){const e=G.S.q.shift(),m=G.S.me;if(e.k=='victory')G.pol.fate(e.n,m,'vassal');if(e.k=='event'){const E=G.hi.EV[e.id];if(G.hi.eventOk(e)&&!(E.off&&E.off(e.c,0)))E.do(m,e.c,0)}}};
const play=(y,f)=>{const end=G.S.day+y*365;while(G.S.day<end&&!G.S.over){G.day();f&&f();answer()}};
const same=()=>{G.hb.snap();const h=G.hb.get(),F=G.hb.film(h),l=F[F.length-1];return MAP.R.every(r=>l.own[r.id]==G.S.r[r.id].c)&&Object.keys(G.S.n).filter(n=>G.boss(n)&&G.alive(n)).every(n=>l.pup[n]==G.boss(n))};
G.fresh(who,77);G.S.gen=2;const truth={};play(+yrs,()=>{if(G.date().getUTCDate()==1)truth[G.S.day]=MAP.R.map(r=>G.S.r[r.id].c).join()});
ok('last map is right',same(),G.dateText());const F=G.hb.film(G.hb.get());let wrong=0;for(const d in truth){const f=F.filter(f=>f.d<=+d).pop(),x=F.find(f=>f.d>+d&&f.d<+d+32)||f,t=truth[d].split(',');/* what happens later on the day of writing is in the next month's page */if(MAP.R.some((r,i)=>f.own[r.id]!=t[i]&&x.own[r.id]!=t[i]))wrong++}ok('every month is right (an uprising of a few days may be missing)',wrong<3,wrong+' of '+Object.keys(truth).length);
const h=JSON.parse(JSON.stringify(G.S.hb)),sz=k=>JSON.stringify(h[k]||0).length;ok('small',JSON.stringify(h).length<60000,`${JSON.stringify(h).length} signs: map ${sz('m')}, industry ${sz('i')}, pages ${sz('p')} (${h.p.length})`);
const a=JSON.parse(JSON.stringify(G.S));G.load(a);play(1);ok('goes on after loading',same());
console.log('achievements',Object.keys(G.hb.store()).join(' '),'| kinds',[...new Set(G.S.hb.p.map(p=>p[1]))].join(' '));
for(const k in FEATS)try{FEATS[k].ok();FEATS[k].p&&FEATS[k].p()}catch(e){ok('feat '+k,0,e.message)}
// a game from before the book
const o=JSON.parse(JSON.stringify(G.S));delete o.hb;G.load(o);ok('old save',G.S.hb.old==G.S.day&&same()&&G.S.hb.p.length>0,G.S.hb.p.length+' pages');play(1);ok('old save goes on',same()&&JSON.stringify(G.S.hb).includes('old'));
// thinning keeps the end right
const g=G.S.hb;const n0=g.m.length;for(let i=0;i<1600;i++){const r=MAP.R[i%7];G.S.r[r.id].c=G.S.r[r.id].o=i%2?'GER':'FRA';G.S.day++;G.hb.snap()}ok('thins out, end still right',g.m.length<1500&&same(),g.m.length+' steps');
// visitors
G.fresh(who,5);play(3);if(!G.S.over){G.od.force1('land');play(2);ok('visitors on the map and off again',same()&&G.S.hb.p.some(p=>p[1]=='land'));ok('alien achievement',!!G.hb.store().alien||!!G.S.over,G.S.over?'(game ended)':'')}
