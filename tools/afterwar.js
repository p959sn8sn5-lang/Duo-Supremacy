// Checks the rules of afterwar.js in all five starts, and an old save. node tools/afterwar.js
const F=require('./mods'),cp=require('child_process'),g=require('path').resolve(__dirname,'../game');
const old=cp.execFileSync('node',['-e',`for(const f of ${JSON.stringify(F.filter(f=>f!='afterwar'))})require('${g}/'+f+'.js');G.fresh('JAP',5);for(let i=0;i<700;i++){G.day();G.S.q=[]}process.stdout.write(JSON.stringify(G.S))`],{maxBuffer:1e8});
for(const f of F)require('../game/'+f+'.js');let said=[];G.onNews=t=>said.push(t);const W=G.ps,K=AFTER;let bad=0;const ok=(t,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',t,x)},clean=()=>!/NaN|null|Infinity|undefined/.test(JSON.stringify(G.S.ps)),keep=()=>{const s=JSON.stringify(G.S);return()=>G.load(JSON.parse(s))},run=n=>{for(let i=0;i<n&&!G.S.over;i++){G.day();G.S.q=[];G.S.mail=[]}},text=(t,w)=>{if(typeof t!='string'||/undefined|NaN|null|\[object|—/.test(t)){bad++;console.log('BAD TEXT',w,t)}};
const ask=(id,c,w)=>{const E=G.hi.EV[id];E.show(c).flat(2).forEach(x=>typeof x=='number'||text(x,id));const n=E.show(c)[2].length;for(let i=0;i<n;i++){const back=keep();G.N(G.S.me).inf=120;ok(`${w} ${id} can be asked`,G.hi.eventOk({id,c}));E.do(G.S.me,c,i);ok(`${w} ${id} answer ${i}`,clean());back()}};
{const d=JSON.parse(old);G.load(d);ok('old save starts without it',!d.ps);run(900);ok('and plays on',clean());const t=JSON.stringify(G.S);G.load(JSON.parse(t));run(40);ok('saved and loaded',clean())}
for(const[w,n]of[[-336,'CTG'],[1936,'USA'],[1950,'FRA'],[2000,'CHN'],[2040,'GER']]){
const world=()=>{w==1936?G.fresh(n,4):G.fresh(n,4,{w});run(70);G.N(n).inf=120;G.S.war=[];G.S.bat={}};world();const P=G.powers().filter(x=>x!=n&&!G.boss(x)&&!G.allied(n,x)),[a,b]=P;
// battles make prisoners
G.addWar(n,a);const r=G.regs(a)[0],B={fought:1,an:n,att:[{n,u:[5,2,1,0],from:G.regs(n)[0]}],la:6,ld:12,d0:14,a0:12};W.X().way[n]='work';G.pc.note(r,true,B,a);ok(w+' a won battle brings prisoners',W.count(n,a)>=2,W.count(n,a));const c0=W.count(n,a);{const k=keep();W.setWay(n,'hard');W.X().held={};G.pc.note(r,true,B,a);ok(w+' fewer give up to a hard enemy',W.count(n,a)<c0);k()}
G.pc.note(G.regs(n)[0],false,{...B,an:n,la:14},a);ok(w+' a lost attack costs prisoners',W.count(a,n)>=2,W.count(a,n));ok(w+' no prisoners in peace',(W.take(n,b,5),!W.count(n,b)));
{const i=G.mn.inc(n);W.setWay(n,'well');const j=G.mn.inc(n);W.setWay(n,'hard');ok(w+' treatment costs and earns',j<i&&G.mn.inc(n)>i);ok(w+' care',W.care(n)==0)}
{const f=b,q=keep(),t=way=>{W.setWay(n,way);G.N(f).op[n]=0;G.N(a).op[n]=0;W.judge();const v=[G.op(f,n),G.op(a,n)];return v},h=t('hard');q();const g=t('well');ok(w+' others judge it',h[0]<0&&h[1]<0&&g[0]>=0&&g[1]>0,h.map(x=>x.toFixed(1))+' / '+g.map(x=>x.toFixed(1)));q()}
ask('ps_first',{z:a},w);ask('ps_swap',{z:a},w);
{const k=keep(),u=G.count(n,0),v=G.count(a,0),m=Math.min(W.count(n,a),W.count(a,n)),s=W.swap(n,a);ok(w+' exchange returns soldiers',s==m&&G.count(n,0)==u+m&&G.count(a,0)==v+m);ok(w+' and not again at once',!!W.whySwap(n,a));k()}
{const k=keep(),o=G.op(a,n),p=G.N(a).mp;W.setWay(n,'well');ok(w+' sent home',W.free(n,a)>0&&G.op(a,n)>o&&G.N(a).mp>p&&!W.count(n,a));k()}
G.peace(n,a);said=[];W.judge();ok(w+' all go home at peace',!Object.keys(W.X().held).length,said.join(' | ').slice(0,160));
// battlefields
const s=W.at(r);ok(w+' the battlefield stays',!!s&&s.by==n&&s.of==a&&s.w==1);text(W.told(s),'told');text(W.name(s),'name');ok(w+' and is seen after the war',W.seen().includes(s));G.give(r,n);G.S.r[r].un=0;W.remember();ok(w+' people there don’t forget',!s.g||G.S.r[r].un>=K.scar.unrest,`grudge ${s.g||0}`);G.N(n).inf=100;
{const k=keep(),o=G.op(a,n),st=G.N(n).sta=50;ok(w+' memorial for both',W.build(n,W.at(r),'all')&&G.op(a,n)>o&&G.N(n).sta>st&&!!W.whyBuild(n,W.at(r)));G.S.r[r].un=0;W.remember();ok(w+' settles it',!G.S.r[r].un);k()}ok(w+' memorial for your own',W.build(n,W.at(r),'own'));
{const x=W.X();x.sc=[];for(const id of MAP.R.slice(0,40).map(r=>r.id))W.scar(id,n,a,10,1);ok(w+' never too many',x.sc.length<=K.scar.most);said=[];for(const q of x.sc){q.n=30;q.d=G.S.day-3660/(G.rate()||1)}W.remember();said.forEach(t=>text(t,'anniversary'));ok(w+' anniversaries',said.length>0,said[0])}
// parade
world();{ok(w+' parade question',(ask('ps_parade',{z:a,w:n},w),1));G.N(n).sta=50;const e=W.parade(n,a);ok(w+' parade',G.N(n).sta==59&&e.awe.length+e.smile.length>0,`${e.awe.length} impressed, ${e.smile.length} not`);if(e.awe[0])ok(w+' they hold back',!!G.canWar(e.awe[0],n)&&W.shy(e.awe[0],n));said=[];W.parade(a,b);ok(w+' others march too',/observer counts/.test(said.join()),said[0]);said.forEach(t=>text(t,'parade'));
world();G.addWar(n,a);W.wars();run(0);G.S.day+=200;const l=G.regs(a);for(const id of l)G.give(id,n);G.kill(a);G.tidy();G.S.q=[];W.wars();ok(w+' a won war asks for a parade',G.S.q.some(q=>q.id=='ps_parade'))}
world();run(1500);ok(w+' five years alone',clean(),`${W.X().sc.length} battlefields, held ${JSON.stringify(W.X().held)}, parades ${Object.keys(W.X().pa)}`)}
console.log(bad?bad+' FAILED':'all good');process.exit(bad?1:0);
