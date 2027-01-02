// Checks the decision tree. node tools/tree.js   Every step runs once, prices, links, planning, old saves, and every country in every start.
for(const m of require('./mods'))require('../game/'+m+'.js');G.onNews=()=>{};let bad=0;const no=(...a)=>{bad++;console.log('BAD',...a)},T=G.tree,C=G.hi.CARDS,B=Object.keys(T.BLOCK);
const all=Object.values(T.NODE),seen={};for(const k of all){if(seen[k.t])no('same title',k.id,seen[k.t]);seen[k.t]=k.id;if(k.t.length>58)no('long title',k.id,k.t.length);if(!(k.col>=0&&k.col<=4.5))no('column',k.id)}
for(const b of B){const l=T.BLOCK[b];for(const a of l)for(const c of l)if(a!==c&&a.row==c.row&&Math.abs(a.col-c.col)<.9)no('too close',a.id,c.id)}
if(Object.keys(C).some(id=>id.startsWith('t_')))no('tree cards can be enumerated');
const PART=process.argv[2];
// every step does what it says
if(!PART||PART=='1'){
for(const[w,n]of[[-336,'RMA'],[1936,'FRA']]){G.fresh(n,5,{w});for(const k of all){try{const d=C[k.id].d,t=C[k.id].do(n);if(/undefined|NaN|object/.test(d+t))no('words',k.id,d,t)}catch(e){no(k.id,e.message)}const x=G.N(n);for(const q of ['sta','inf','mp','navy'])if(!isFinite(x[q]))no('number',k.id,q)}if(!isFinite(G.output(n)))no('output')}
const m=all.map(k=>C[k.id].m);console.log(all.length,'steps, months',Math.min(...m),'to',Math.max(...m),'mean',(m.reduce((a,b)=>a+b)/m.length).toFixed(1),'| at the limits:',all.filter(k=>C[k.id].m==14).length,'long',all.filter(k=>C[k.id].m==3).length,'short');
// worlds: how many steps does a country see, can each be reached, does the plan work
for(const w of[-336,1936,1950,2000,2040]){G.fresh(w==-336?'RMA':'FRA',5,{w});const L=G.powers();let lo=999;for(const n of L){const o=T.blocks(n),v=[...o.own.flat(),...o.gov,...o.ways.flatMap(w=>[...w[1],...w[2]]),...o.bridges.flatMap(b=>b[2]),...o.ages.flatMap(a=>a[1].flat())].filter(k=>!T.gone(k));lo=Math.min(lo,v.length);if(!T.open(n).some(k=>k.part=='own'))console.log('  no own step open yet',w,n);for(const k of v)if(T.dead(n,k))no('dead at the start',w,n,k.id)}
 const n=G.S.me,o=T.blocks(n),end=o.own[0][o.own[0].length-1],c=T.plan(end.id);if(!c)no('no way to',end.id);for(const id of T.X().q){const k=T.NODE[id];if(k.x.some(x=>T.X().q.includes(x)))no('plan holds both sides',id)}
 T.X().q=[];T.plan(o.gov[o.gov.length-1].id);const len=T.X().q.length;let d=0;while(T.X().q.length&&d++<3650){G.day();if(G.S.q.some(e=>e.k=='card'))no('asked although there is a plan',w);G.S.q=[];if(G.S.over)break}console.log(w,L.length,'powers, at least',lo,'steps each at the start. Plan of',len,'done in',(d/365).toFixed(1),'years')}
}
// routes: every step drawn once, a turn changes the government and reopens its paths, factions lead, pull and count
if(!PART||PART=='2')for(const[w,n]of[[-336,'RMA'],[1936,'GER'],[2000,'USA'],[2040,'CHN']]){G.fresh(n,5,{w});const o=T.blocks(n);if(o.ways.length!=6||o.bridges.length!=5)no('areas',w);for(const[g,core,f]of o.ways){if(!core.length||f.filter(k=>k.head).length!=3)no('area',w,g)}
 for(const[g,,f]of o.ways)for(const h of f.filter(k=>k.head)){G.fresh(n,5,{w});if(!T.inWay(n,g)){if(g!='nat'){if(!T.why(n,h))no('a foreign faction can lead',w,h.id)}else{if(G.pol.gov(n)=='com')G.pol.setGov(n,'dem','');if(T.why(n,h))no('nationalism is closed',w,h.id)}if(g!='nat')G.pol.setGov(n,g,'')}const c0=T.calm(n),out0=G.output(n);if(T.faction(n))no('leads before its step',h.id);if(!T.begin(h.id))no('cannot start',w,h.id);let i=0;while(!T.done(n,h.id)&&i++<500){G.day();G.S.q=[];if(G.S.over)break}const F=T.faction(n);if(!G.S.over&&(g=='nat'?G.pol.gov(n)!='com':G.pol.gov(n)==g)&&(!F||F.way!=g))no('does not lead',w,h.id);const W=T.factionWords({fx:TREES.factions[g][h.f][4]});if(!W.pro.length||!W.con.length||/undefined|NaN/.test(W.pro+W.con))no('faction words',h.id);if(!G.S.over&&f.filter(k=>k.head&&k!=h).some(k=>!T.why(n,k)))no('two can lead',h.id)}
 for(const[l,r,b]of o.bridges)for(const k of b.filter(k=>k.e.turn)){G.fresh(n,5,{w});C[k.id].do(n);if(G.pol.gov(n)!=k.e.turn)no('turn',w,k.id)}}
// progress from the first version stays: its steps are still there and still done
{const fs=require('fs'),old=process.env.OLDIDS&&JSON.parse(fs.readFileSync(process.env.OLDIDS));if(old){const g=old.filter(i=>!T.NODE[i]);if(g.length)no('steps are gone',g.slice(0,5))}}
// an older save: no tree in it
if(!PART||PART=='1'){G.fresh('GBR',9);for(let i=0;i<700;i++){G.day();G.S.q=[]}const s=JSON.parse(JSON.stringify(G.S));delete s.tree;for(const n in s.hi.p){for(const id in s.hi.p[n].done)if(id.startsWith('t_'))delete s.hi.p[n].done[id];if((s.hi.p[n].cur||'').startsWith('t_'))s.hi.p[n].cur=null}G.load(s);for(let i=0;i<400;i++){G.day();G.S.q=[]}if(!G.S.tree)no('old save has no tree');const r=JSON.parse(JSON.stringify(G.S));G.load(r);
console.log('steps done by rivals after 3 years',G.powers().map(n=>n+Object.keys(G.hi.P(n).done).filter(i=>T.NODE[i]).length).join(' '));
}
console.log(bad?'PROBLEM '+bad:'all good');
