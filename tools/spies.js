// Checks the spy rules: every mission works, fails and is found out; prisons; satellites; old saves. node tools/spies.js
for(const f of require('./mods'))require('../game/'+f+'.js');
const P=()=>G.sp;let bad=0;const ok=(c,t)=>{if(!c){bad++;console.log('PROBLEM',t)}};const clean=t=>!/undefined|NaN|null|\[object/.test(t);
const texts=[];const news=G.news;G.news=(t,...a)=>{texts.push(t);news(t,...a)};
const year=y=>{G.S.day=Math.round((y-1936)*365.25)};
for(const me of['GER','POL','CHN'])for(const k in SPYJOBS){G.fresh(me,7);P().X().auto=0;const J=SPYJOBS[k],c=J.min?'GRE':k=='coup'?'FRA':'SOV';
 for(const want of['ok','fail','caught']){const a=P().free(me).find(x=>!x.m)||P().X().a[me].at(-1);if(!a)break;G.N(me).inf=150;P().send(me,a,c);P().setNet(me,c,90);if(k=='coup'){G.N(c).sta=30;if(G.pol.gov(c)==G.pol.gov(me)){continue}}if(J.war)G.addWar(me,c);
  if(k=='project'||k=='steal'){const q=G.te.k(c);q.pj=1;for(const id of ['moon'])q.done[id]=1;q.pp=G.te.pcost(c)*.5}if(k=='blind')(G.S.r[G.regs(c)[0]].b||={}).watch=1;if(k=='silo'){const id=G.regs(c)[0];G.S.day=900;G.S.r[id].b={silo:2};G.S.r[id].mt=0}if(k=='steal')G.te.k(me).done={};
  const w=P().why(me,a,k);if(w){if(!(k=='steal'&&/nothing/.test(w)||k=='coup'&&/already|stab/.test(w)||/already|last one/.test(w)))ok(0,[me,k,want,w].join(' '));continue}
  ok(P().start(me,a,k),'start '+k);a.m.p=want=='ok'?1:0;a.m.r=want=='caught'?1:0;const inf0=G.N(me).inf;P().finish(me,a);
  if(want=='caught'&&me!='POL'){ok(a.jail,'jail '+k);ok(G.S.q.some(e=>e.k=='spy'&&e.w=='lost'),'stop lost');G.N(me).inf=50;ok(clean(P().settle(a,'buy'))&&!a.jail,'buy')}
  if(k=='coup'&&want=='ok')ok(G.pol.gov(c)==G.pol.gov(me),'coup');G.S.q=[]}}
// against the player, and the judge
G.fresh('FRA',3);P().X().auto=0;for(const k of['blast','letter','steal','rails']){const a=P().free('GER')[0]||P().X().a.GER[0];if(!a)continue;P().send('GER',a,'FRA');P().setNet('GER','FRA',90);a.m={k,o:'GBR',p:1,r:0,d:0,e:0};P().finish('GER',a)}
for(const how of['swap','trial','turn','home','keep']){const a=P().X().a.GER[0]||P().X().a.ITA[0],n=P().boss(a);P().send(n,a,'FRA');P().caught(n,a,SPYJOBS.blast);const j=P().X().jail[0];ok(j,'held');ok(clean(P().judge(j.i,how)),how);P().X().jail=[]}
// fog
G.fresh('GER',5);ok(P().sees('BER'),'own');ok(!P().sees('CHU'),'china hidden');P().setNet('GER','CHN',30);P().touch();ok(P().sees('CHU'),'china seen');ok(!P().sees('CAL'),'usa hidden');
// satellites
year(1965);for(const n of G.powers())G.te.k(n).done.recon=1;ok(P().gen('GER')==1,'gen');G.N('GER').inf=150;G.S.q=[];ok(P().order('GER','CHI'),'order');const n0=G.net('GER');P().X().bld.GER.left=200;ok(G.N('GER')&&G.sp.pay('GER')>0,'pay');P().X().bld.GER.left=.0001;for(let i=0;i<30&&!P().sats('GER').length;i++){if(!P().X().bld.GER)P().order('GER','CHI'),P().X().bld.GER.left=.0001;P().tick()}
ok(P().sats('GER').length==1,'launched');ok(P().sees('CHI')&&P().sees('NYC'),'sat sees');ok(!P().sees('TOK'),'not that far');P().aim(P().sats('GER')[0].i,'CAL');ok(P().sees('CAL')&&!P().sees('NYC'),'aimed');console.log('film satellite sees',P().circle('MOW',1).size,'live',P().circle('MOW',2).size,'swarm',P().circle('MOW',3).size,'of',MAP.R.length);
ok(P().huntWhy('SOV',P().sats('GER')[0]),'needs asat');G.te.k('SOV').done.asat=1;let h='';for(let i=0;i<9&&P().sats('GER').length;i++){G.N('SOV').inf=99;P().X().hunt={};h=P().hunt('SOV',P().sats('GER')[0].i)}ok(!P().sats('GER').length,'shot');ok(clean(h),h);
// a save from before spies
G.fresh('ITA',9);for(let i=0;i<200;i++){G.day();G.S.q=[]}const o=JSON.parse(JSON.stringify(G.S));delete o.sp;G.load(o);for(let i=0;i<400;i++){G.day();G.S.q=[]}ok(G.S.sp&&G.sp.of('ITA').length,'old save');const s2=JSON.parse(JSON.stringify(G.S));G.load(s2);for(let i=0;i<60;i++){G.day();G.S.q=[]}
for(const t of texts)ok(clean(t),t);if(process.argv[2]=='print')console.log([...new Set(texts)].join('\n'));console.log(bad?bad+' problems':'all good');process.exit(bad?1:0);
