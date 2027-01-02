// More kinds of troops, and troops in treaties. node tools/troops.js
for(const f of require('./mods'))require('../game/'+f+'.js');for(const f of['modelart','oldart','troopart','spart','spoldart'])try{require('../game/art/'+f+'.js')}catch{}
let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,x)};const M=Object.keys(MORETYPES),W=n=>G.te,have=(n,t)=>G.te.known(n,t);
// pictures, inventions, and words
for(const t of M){const u=MORETYPES[t];if(!TYPES[t])ok('in TYPES '+t,0);for(const q of[G.te.needOf(t),u.old])if(q&&!TECH.some(x=>x.id==q))ok('invention '+q+' of '+t,0);if(!['36','50','2','30','99'].some(e=>MODEL_ART_MORE.at[e+t]))ok('picture '+t,0)}
ok('types from 1936 on',1,Object.values(TYPES).filter(t=>(t.age||5)==5&&!t.of).length);
// every kind comes and goes with its inventions, in order of year
G.fresh('GER',5);const T=[...TECH].sort((a,b)=>a.y-b.y),seen=new Set(),by={};for(const y of[1936,1950,1970,1990,2010,2030,2050,2100]){for(const t of T)if(t.y<=y&&!G.te.has('GER',t.id))G.te.learn('GER',t.id,1);by[y]=[0,1,2,3].map(i=>Object.keys(G.te.mix('GER',i)).length);for(const t of M)if(have('GER',t))seen.add(t);for(let i=0;i<4;i++){const s=Object.values(G.te.mix('GER',i)).reduce((a,b)=>a+b,0);if(Math.abs(s-1)>1e-9)ok('shares '+y+' '+i,0,s);const un=[0,0,0,0];un[i]=57;const n=Object.values(G.te.split('GER',un)).reduce((a,b)=>a+b,0);if(n!=57)ok('split '+y+' '+i,0,n)}}
ok('every kind turns up',seen.size==M.length,M.filter(t=>!seen.has(t)).join());console.log('kinds for Germany',JSON.stringify(by));
// lesser nations
G.fresh('GER',5);const few=Object.keys(G.te.mix('BEL',0)||{}).length;ok('lesser nations know some',few>1,few);
// skills: landing, walls, sky
{G.fresh('USA',5);for(const t of T)if(t.y<1950)G.te.learn('USA',t.id,1);const k=G.te.k('USA');const a0=G.ashore('USA',0);k.mix={...(k.mix||{}),mar:6};ok('more marines land better',G.ashore('USA',0)>a0,a0.toFixed(2)+' '+G.ashore('USA',0).toFixed(2));const id=Object.keys(G.S.r).find(i=>G.S.r[i].c=='GER');G.S.r[id].b={fort:3};const s=G.storm('USA',id,0,false);k.mix.eng=9;const s2=G.storm('USA',id,0,false);ok('engineers ignore forts',s2>s,s.toFixed(2)+' '+s2.toFixed(2));ok('never better than no fort',s2<=1)}
// troops in treaties
{G.fresh('FRA',7);G.S.q=[];const c0=G.count('FRA',0),p0=G.count('POL',0),sp=G.spare('FRA').n;ok('France can spare some',sp>0,sp);const neg=()=>Object.values(G.S.r).some(r=>Object.values(r.st).some(a=>a.some(x=>x<0)));
const d={a:'FRA',b:'POL',cl:[{k:'men',from:'FRA',to:'POL',x:Math.min(3,sp)}]};const j=G.ai.judge('POL',d);ok('Poland likes soldiers',j.score>0,j.score.toFixed(1));G.sign(d);const n=Math.min(3,sp);ok('they moved',G.count('FRA',0)==c0-n&&G.count('POL',0)==p0+n,[c0,G.count('FRA',0),p0,G.count('POL',0)].join());ok('no army below zero',!neg());
const q={a:'FRA',b:'POL',cl:[{k:'men',from:'POL',to:'FRA',x:3}]};ok('Poland does not give for nothing',G.ai.judge('POL',q).score<0,G.ai.judge('POL',q).score.toFixed(1));ok('not more than it has',G.ai.judge('POL',{a:'FRA',b:'POL',cl:[{k:'men',from:'POL',to:'FRA',x:999}]}).score<-900);
const c=G.ai.counter&&G.ai.counter('POL',q);ok('it answers with a price',!c||c.length>1,c?c.map(x=>x.k+x.x).join():'none');ok('never more than is there',(G.sign({a:'FRA',b:'POL',cl:[{k:'men',from:'POL',to:'FRA',x:9999}]}),!neg()&&G.count('POL',0)>0));const s=JSON.parse(JSON.stringify(G.S));G.load(s);G.day();ok('saves and goes on',G.S.day>0);
ok('words',!/undefined|NaN/.test(G.clauseText({k:'men',from:'FRA',to:'POL',x:2},d)),G.clauseText({k:'men',from:'FRA',to:'POL',x:2},d))}
// rivals use it, and the briefing
{let o=0,n=0,m=0;for(const s of[3,4]){G.fresh('FRA',s);G.S.gen=1;const sg=G.sign;for(let d=1;d<2555&&!G.S.over;d++){G.day();while(G.S.q.length){const e=G.S.q.shift();if(e.k=='offer'){if(e.d.cl.some(c=>c.k=='men'))o++;if(G.ai.judge('FRA',e.d).score>=0)G.sign(e.d)}if(e.k=='year'){const l=G.ai.nervous();n++;m+=l.length;if(l.some(x=>!G.N(x[0])||!G.N(x[1])||x[0]==x[1]||!isFinite(x[3])))ok('nervous',0,JSON.stringify(l))}}}m+=0;o+=(G.S.tr||[]).filter(t=>t.cl.some(c=>c.k=='men')&&t.a!='FRA'&&t.b!='FRA').length}console.log('deals with troops',o,'| yearly briefings',n,'nervous powers each',(m/n).toFixed(1))}
console.log(bad?bad+' PROBLEMS':'all good');
