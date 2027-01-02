// The player at the conference table: many made-up victories, every power beaten once, sensible, greedy and random treaties. node tools/table.js
const F=require('./mods');for(const f of F)require('../game/'+f+'.js');
const V=process.env.V,bad=m=>{throw Error(m)};let runs=0;const res={};
for(const n of G.PID)for(const how of ['asis','greedy','random','kind'])for(const late of [0,1]){const P=G.PID.filter(p=>p!=n),me=P[(runs*3)%8],w=[me,P[(runs*3+1)%8],P[(runs*3+3)%8]];G.fresh(me,runs*31+5);const S=G.S;if(late){S.day=Math.floor(365.25*150);S.cm=null;G.cm.fill(S)}
 for(const x of w)G.addWar(x,n);for(const a of w)for(const b of w)if(a<b)G.sign({a,b,sec:false,cl:[{k:'ally',from:a,to:b}]});
 if(POWERS[n].core.length>2){const m=MAP.R.find(r=>S.r[r.id].o!=n&&!G.isP(S.r[r.id].o));const o=S.r[m.id].o;for(const id of G.regs(o)){S.r[id].o=S.r[id].c=n;delete S.r[id].st[o]}G.kill(o)}
 let i=0;for(const id of G.regs(n)){if(i%4<3){S.r[id].c=w[i%4%3];S.r[id].st={[w[i%4%3]]:[2,0,0,0]}}i++}S.pc.eff[w[0]+'>'+n]=30;S.pc.eff[w[1]+'>'+n]=20;S.pc.eff[w[2]+'>'+n]=12;
 if(!G.pc.call(n))bad('no conference for '+n);const e=S.q.find(q=>q.k=='conf');if(!e)bad('no seat');if(!G.pc.waiting(n))bad('not waiting');const T=JSON.parse(JSON.stringify(e.T)),L=G.pc.items(n);
 if(how=='greedy')for(const id of L)T.to[id]=me;if(how=='random'){for(const id of L)T.to[id]=G.pick(G.pc.dests(T,id));T.st=G.pick([{k:'keep'},{k:'free',g:'com'},{k:'vassal',by:w[1]}]);T.pay=1}if(how=='kind')for(const id of L)if(T.to[id]==me)T.to[id]=G.pc.start(T,id);
 const M=w.map(x=>x+G.pc.mood(T,x).s.toFixed(2)+'/'+G.pc.mood(T,x).w),sp=G.pc.spoils(T),r=G.pc.apply(T);S.q=[];if(/undefined|NaN|null/.test(r.t+r.lines+JSON.stringify(sp)))bad('text '+r.t+r.lines);
 const k=res[how]??={signed:0,walk:0,broke:0};if(/broke/.test(r.t))k.broke++;else if(r.out.length)k.walk++;else k.signed++;
 if(G.enemies(n).length)bad('still at war');for(const q of MAP.R){const R=S.r[q.id];if(!G.alive(R.c)||!G.alive(R.o))bad(q.id+' belongs to the dead: '+R.c+R.o)}if(G.alive(n)!=(G.regs(n).length>0))bad('alive and land differ');
 if(how=='greedy'&&!r.out.length)bad('nobody minds a greedy player');if(V)console.log(n,how,M.join(' '),r.t,'|',r.lines.join(' '));
 for(let d=0;d<40;d++){G.day();S.q=[]}runs++}
// every face and card for centuries of commanders
G.fresh('JAP',9);if(!G.cm.of('JAP').some(c=>c.nm=='Isoroku Yamamoto'))bad('no Yamamoto');let hired=0,ai=0;G.S.cm.pow=[];for(let y=0;y<300;y++){G.S.day=y*366;for(let m=0;m<12;m++){G.cm.month();while(G.S.q.length){const e=G.S.q.shift();if(e.k=='cdr'){hired++;const c=G.cm.choose(e,y%2);if(c.ai)ai++}}}const l=G.cm.of('JAP','land').length;if(l<3)bad('only '+l+' generals in '+G.dateText())}
console.log('ok',runs,'treaties',JSON.stringify(res),'| 300 years of Japan:',hired,'chosen by the player,',ai,'machines, now',G.cm.of('JAP').map(c=>G.cm.full(c)+' '+c.b).join(', '));
