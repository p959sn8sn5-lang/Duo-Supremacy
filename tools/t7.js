// every politics action through real taps
require('./shot')(async open=>{await Promise.all([[951,669,'w'],[466,678,'n']].map(async([w,h,k])=>{const p=await open(w,h),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=f=>p.evaluate(f),q=async a=>p.click(`[data-a="${a}"]`,{timeout:2500}).catch(()=>errs.push('NOCLICK '+a));
const ok=(n,v)=>console.log(k,v?'ok  ':'FAIL',n);
await q('choose:GBR');await q('begin');await ev(()=>{UI.v=null;G.N('GBR').inf=400});
await q('tab:politics');const s0=await ev(()=>G.N('GBR').sta);await q('rally');ok('rally',await ev(()=>G.N('GBR').sta)>s0);
await q('pslot:draft');const law=await ev(()=>[...document.querySelectorAll('[data-a^="law:"]:not(.off):not(.on)')].map(b=>b.dataset.a)[0]);await q(law);ok('law '+law,await ev(l=>G.N('GBR').law[l.split(':')[1]]==l.split(':')[2],law).catch(()=>0)||await p.evaluate(l=>G.N('GBR').law[l.split(':')[1]]==l.split(':')[2],law));
await p.screenshot({path:`/tmp/g/q_${k}1.png`,fullPage:false});
for(const how of ['annex','vassal','free','raze']){await ev(()=>{G.load(G.fresh('GBR',9)||G.S);G.N('GBR').inf=400;for(const r of MAP.R)if(r.o=='POR')G.S.r[r.id].c='GBR';G.addWar('GBR','POR');G.stop({k:'victory',n:'POR'});UI.v=null});await q('tab:home');await q('q:peace:'+how);ok('minor '+how,await p.evaluate(h=>{const a=G.alive('POR'),b=G.boss('POR');return h=='annex'||h=='raze'?!a:h=='vassal'?a&&b=='GBR':a&&!b&&G.pol.gov('POR')==G.pol.gov('GBR')},how));}
const taken=await ev(()=>{const r=MAP.R.find(r=>r.o=='POR').id;MV.onTap(r);return r});await p.waitForTimeout(200);await p.screenshot({path:`/tmp/g/q_${k}2.png`});
await q('release:POR:vassal');ok('release',await ev(()=>G.boss('POR')=='GBR'));
await ev(()=>MV.onTap(MAP.R.find(r=>r.o=='POR').id));await q('absorb:POR');ok('absorb',await ev(()=>!G.alive('POR')));
await ev(()=>MV.onTap(MAP.R.find(r=>r.o=='POR').id));await q('release:POR:vassal');await ev(()=>MV.onTap(MAP.R.find(r=>r.o=='POR').id));await q('letgo:POR');ok('set free',await ev(()=>G.alive('POR')&&!G.boss('POR')));
await ev(()=>{const r=MAP.R.find(r=>r.o=='ROM'||r.o=='ROU'||r.o=='SWE')||MAP.R.find(r=>!POWERS[r.o]&&r.ind>1);G.S.r[r.id].c=G.S.r[r.id].o='GBR';window.__r=r.id;MV.onTap(r.id)});await q('go2raze:'+await ev(()=>__r));await p.waitForTimeout(150);await p.screenshot({path:`/tmp/g/q_${k}3.png`});await q('raze:'+await ev(()=>__r));ok('raze region',await ev(()=>!!G.S.r[__r].raz));
await ev(()=>{G.N('GBR').inf=400;UI.v={k:'power',n:'FRA'};UI.render&&UI.render()});await q('tab:world');await q('power:GER');const a=await ev(()=>G.N('GER').sup.dem);await q('spread:GER');ok('spread',await ev(()=>G.N('GER').sup.dem)>a);await p.screenshot({path:`/tmp/g/q_${k}4.png`});
for(const x of ['yes','talk','army']){await ev(()=>{G.N('GBR').inf=99;G.pol.setGov('GBR','dem');G.N('GBR').sup={dem:35,com:42,fas:9,aut:6,mon:8};G.stop({k:'crisis',g:'com'});UI.v=null});await q('tab:home');await q('q:crisis:'+x);ok('crisis '+x,await p.evaluate(x=>G.pol.gov('GBR')==(x=='yes'?'com':'dem'),x));}
await ev(()=>{G.pol.setGov('GBR','dem');G.N('GBR').inf=99;G.N('GBR').sup={dem:55,com:35,fas:3,aut:3,mon:4}});await q('tab:politics');await q('pslot:gov');await q('reform:com');ok('reform',await ev(()=>G.pol.gov('GBR')=='com'));
console.log(k,'errors',errs.join(' | ')||'none')}))})
