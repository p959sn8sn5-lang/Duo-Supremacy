require('./shot')(async open=>{await Promise.all([[951,669,'w'],[466,678,'n']].map(async([w,h,k])=>{const p=await open(w,h),errs=[];errs.push=x=>errs.includes(x)||Array.prototype.push.call(errs,x);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));const ev=(f,a)=>p.evaluate(f,a),q=async a=>p.click(`[data-a="${a}"]`,{timeout:2500}).catch(()=>errs.push('NOCLICK '+a));let i=0;const s=async()=>{await p.waitForTimeout(120);await p.screenshot({path:`/tmp/g/p_${k}${++i}.png`})};
const stop=async(e)=>{await ev(e=>{G.S.q=[];G.stop(e);UI.v=null},e);await q('tab:home')};
await s();await q('choose:GBR');await q('begin');await q('tab:world');await s();
await ev(()=>{G.S.day=2200;G.ru.change('GER','vote',{quiet:1});const o=G.ru.past().GER.slice(-1)[0];G.S.q=[];G.stop({k:'ruler',n:'GER',w:'vote',o,t:'Voters in Germany threw out '+o.t+' '+o.n+'.'})});await q('tab:home');await s();await q('q:talk:GER');await s();
await q('deal:GER');await ev(()=>{UI.d.cl.push({k:'ind',from:'GER',to:'GBR',x:3})});await q('sec:0');await q('ask');await s();
const d=()=>({a:'FRA',b:'GBR',sec:true,cl:[{k:'ally',from:'FRA',to:'GBR'},{k:'oil',from:'GBR',to:'FRA',x:2}]});
await stop({k:'offer',d:d()});await s();await stop({k:'attacked',by:'ITA',betray:1});await s();await stop({k:'call',v:'FRA',agg:'GER'});await s();
await stop({k:'news',title:'Germany attacks Poland',text:'War.',who:['GER','POL']});await s();
await ev(()=>{G.S.q=[];G.ru.change('GBR','killed');G.ru.change('JAP','age')});await q('tab:home');await s();await q('q:ok');await ev(()=>G.S.q=[]);await q('tab:politics');await ev(()=>document.getElementById('view').scrollTop=1e5);await s();
await ev(()=>{G.S.q=[];MV.onTap('TUR')||1;G.S.sm.next=G.S.day+1;while(!(G.S.sm.mo&&G.S.q.some(e=>e.k=='summon'))){G.S.q=[];G.day()}G.S.q=[];UI.v=null});await q('tab:politics');await q('summit');await q('motion:'+await ev(()=>G.S.sm.mo[0].id));await q('side:-1');await s();
await ev(()=>{G.S.q=[];G.stop({k:'summit',i:0});UI.v=null});await q('tab:home');await s();await q('vote:1');await s();
await ev(()=>{G.S.q=[];G.stop({k:'event',id:'plea',c:{m:'BEL',r:'SOV'}})});await q('tab:home');await s();
for(const e of [{k:'lead',n:'USA',left:100},{k:'victory',n:'POL'},{k:'crisis',g:'com'},{k:'year',y:1942}]){await stop(e);await ev(()=>0)}
await ev(()=>{G.S.q=[];const r=Object.keys(G.S.r).find(i=>G.S.r[i].o=='BEL');MV.onTap(r)});await p.waitForTimeout(300);await s();
console.log(k,'errors',errs.join(' | ')||'none',(await ev(()=>document.body.innerText.match(/undefined|NaN/g)))||'')}))})
