// The pace rules in the real game: news waits, cards hold the clock. FOLDED=1 node tools/paceshot.js -> /tmp/ps-*.png
process.env.FOLDED='1';require('./shot')(async open=>{for(const [W,H,n] of [[951,669,'o'],[461,678,'c']]){const p=await open(W,H),ev=(f,a)=>p.evaluate(f,a),w=ms=>p.waitForTimeout(ms),ok=(t,v)=>console.log(v?'ok  ':'FAIL',n,t);
await ev(()=>{G.fresh('FRA',9);G.S.hard=1;for(let i=0;i<200;i++){G.day();G.S.q=[]}localStorage.setItem('duo1936-1',JSON.stringify(G.S))});await p.reload();await w(900);const c=await p.$('[data-a^="cont"]');if(c)await c.click();await w(1300);
const day=()=>ev(()=>G.S.day);await ev(()=>{G.S.q=[];UI.v=null});ok('starts at 1x',await ev(()=>document.getElementById('fast').innerText=='1×'));
await p.click('#play');await w(200);let a=await day();await w(3200);let b=await day();ok('about 5 days in 3.2 s: '+(b-a),b-a>=4&&b-a<=6);
await ev(()=>{G.news('Italy and Germany signed a treaty about something.','war',['ITA']);G.news('France has a new and much discussed railway.','',['FRA'])});await w(150);ok('no fading line',await ev(()=>!document.getElementById('toasts').children.length));ok('counter 2',await ev(()=>document.getElementById('unread').innerText.trim()=='2'));await p.screenshot({path:`/tmp/ps-${n}-run.png`});
await p.click('#unread');await w(300);a=await day();await w(1600);ok('holds while reading',await day()==a);ok('says so',await ev(()=>document.getElementById('status').innerText=='Holds as you read'));await p.screenshot({path:`/tmp/ps-${n}-read.png`});
await p.click('#view [data-a="close"]');await w(1600);ok('goes on after closing',await day()>a);
await ev(()=>document.querySelector('#res').click());await w(200);a=await day();await w(1300);ok('card holds',await day()==a);await p.click('#play');await w(1500);ok('play goes on with the card open',await day()>a);
await p.click('#play');await w(100);a=await day();await w(1300);ok('pause',await day()==a);
await ev(()=>{UI.v=null});await p.click('#fast');await w(200);await p.screenshot({path:`/tmp/ps-${n}-speed.png`});ok('fits',await ev(()=>document.getElementById('clock').getBoundingClientRect().right<innerWidth-50))}})
