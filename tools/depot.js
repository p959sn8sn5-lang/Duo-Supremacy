// Checks storage and army groups in one starting year. node tools/depot.js [year] [POWER]
const F=require('./mods');for(const f of F)require('../game/'+f+'.js');const[,,y=1936,n='GER']=process.argv;let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,v?'':JSON.stringify(x))};
const run=d=>{for(let i=0;i<d;i++){G.day();G.S.q=[]}},near=(a,b)=>Math.abs(a-b)<.02,D=G.dep,Q=G.grp,NV=G.nv,sum=G.sum,real=()=>sum(NV.of(n).map(f=>NV.value(f.s)));
const fresh=s=>{G.fresh(n,s,{w:+y});G.S.gen=2;G.S.hist=G.S.hist||[];run(3)};
fresh(3);const all0=()=>({b:sum(Object.values(NV.boats(n))),t:[1,2,3].map(i=>G.count(n,i))});
// storage
const a=all0(),nav=G.navyOf(n),net=G.net(n);let k=Object.keys(NV.boats(n)).find(k=>D.ships(k));
if(k){ok('a ship goes in',D.putShips(k)==1&&all0().b==a.b-1,k);ok('the navy number follows',near(G.N(n).navy,real())&&G.navyOf(n)<=nav,[G.N(n).navy,real()]);const f=NV.of(n).find(f=>D.calm(f)&&NV.count(f));if(f){const c=NV.count(f);ok('a fleet goes in',D.putFleet(f)==c&&!NV.of(n).includes(f));}}else console.log('     no ships at home');
const i=[1,2,3].find(i=>D.troops(i)>1)||[1,2,3].find(i=>D.troops(i));if(i){const h=G.count(n,i);ok('troops go in',D.putTroops(i,2)==h-G.count(n,i)&&h>G.count(n,i));}
ok('it saves something',D.any()&&D.saved()>0&&G.net(n)>net,[D.saved(),net,G.net(n)]);ok('a stored ship pays a little',D.saved()<=DEPOT.most*G.output(n)+1e-9);
const keep=JSON.stringify(G.S);G.load(JSON.parse(keep));ok('same after loading',JSON.stringify(G.S.dep)==JSON.stringify(JSON.parse(keep).dep));
const dep=JSON.parse(JSON.stringify(G.S.dep)),q=D.all();ok('all called back',q&&!D.any());for(const m of['plan','admirals'])0;run(DEPOT.wake+1);ok('they serve again',!D.look()||!D.look().q.length);ok('number still right',near(G.N(n).navy,real()),[G.N(n).navy,real()]);
ok('no ship lost on the way',Object.keys(dep.s).every(k=>(NV.boats(n)[k]||0)>=dep.s[k]),[dep.s,NV.boats(n)]);
// a war wakes them
fresh(5);if(k)D.putShips(k);if(i)D.putTroops(i,1);run(2);const foe=G.powers().find(p=>p!=n&&!G.atWar(n,p)&&!G.allied(n,p));if(D.any()&&!D.big()){G.declare(n,foe);run(1);ok('a war wakes them',!D.any()&&D.look().q.length==1,G.S.dep)}
// a design stays known while it is stored
fresh(7);const b=G.dz.bodies(n,4)[0];if(b){G.dz.order(n,{b,p:[1,1,1],x:'',nm:'Testship'});run(125);const r=G.dz.now(n,4),f=r&&NV.of(n).find(D.calm);if(f){f.s[r.i]=1;f.w[r.i]=1;G.N(n).nvs=G.N(n).navy+=NV.value({[r.i]:1});NV.touch();D.putShips(r.i);G.dz.renew(n,4);run(100);ok('a newer design took its place',G.dz.now(n,4).i!=r.i);ok('a stored design keeps its plans',!!SHIPS[r.i]&&G.S.dep&&!!(G.S.dep.s[r.i]||G.S.dep.q.length||NV.boats(n)[r.i]),G.S.dep)}}
// army groups
fresh(9);run(20);for(const x of G.regs(n).length<4?G.adj(G.regs(n)[0]).slice(0,4):[])G.S.r[x].c=G.S.r[x].o=n;for(const id of G.regs(n).slice(0,4)){const u=G.st(id,n);u[0]+=5;u[1]+=2;}const sp=Q.spots().filter(id=>G.S.r[id].c==n).slice(0,3);ok('places to tie',sp.length>1,sp);
const g=Q.tie('Test & Group',sp);ok('tied',g&&Q.armies(g).length>=2&&!/[&<]/.test(g.nm),g);const T=G.regs(n).filter(id=>!sp.includes(id)).concat(sp)[0],u0=G.sum([0,1,2,3].map(i=>G.count(n,i))),pl=Q.plan(g,T);ok('a plan to move',!pl.err,pl);Q.send(g,T);ok('no unit is lost when leaving',G.sum([0,1,2,3].map(i=>G.count(n,i)))==u0);
const g2=Q.tie('',sp.slice(0,1));ok('one army is not a group',!g2);
{let d=0;while(Q.armies(g).some(a=>a.v)&&d++<400)run(1);const A=Q.armies(g);ok('they arrive together',A.length&&A.every(a=>!a.at||a.at==T||a.b)||G.S.r[T].c!=n,[T,A.map(a=>a.at)]);console.log('     took',d,'days')}
// an attack
const bor=G.regs(n).flatMap(id=>G.adj(id).filter(x=>{const c=G.S.r[x].c;return c!=n&&!G.allied(n,c)&&G.alive(c)&&!G.bySea(id,x)}).map(x=>[id,x]))[0];
if(bor&&Q.armies(g).length){const[,to]=bor,c=G.S.r[to].c;for(const a of Q.armies(g))if(a.at)G.st(a.at,n)[0]+=14;const e=Q.plan(g,to);ok('no attack without a war',G.atWar(n,c)||e.err||G.access(n,c),e);if(!G.atWar(n,c))G.declare(n,c);G.S.q=[];const p=Q.send(g,to);ok('the attack begins',!p.err,p);let d=0,hit=0;while(d++<300&&!hit){run(1);if(G.S.bat[to]&&G.S.bat[to].att.some(a=>a.n==n)||G.S.r[to].c==n)hit=1;if(!g.to&&!G.S.mv.some(m=>m.n==n&&m.p[m.p.length-1]==to)&&!hit)break}ok('they strike, or say why not',hit||!g.to,g);console.log('     ',hit?'struck':'held back','after',d,'days')}
G.load(JSON.parse(JSON.stringify(G.S)));run(400);ok('groups live on or end cleanly',Q.all().every(g=>g.a.length&&Q.armies(g).length==g.a.length),G.S.grp);G.fresh(n,11,{w:+y});ok('a new game starts clean',!G.S.dep&&!G.S.grp);console.log(bad?bad+' PROBLEMS':'all good');
