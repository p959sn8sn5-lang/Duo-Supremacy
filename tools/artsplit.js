process.env.TITLE=1;require('./shot')(async open=>{
 const block=process.argv[2]=='off';
 for(const y of ['-336','1936','2040']){const p=await open(951,669);const got=[];p.on('request',r=>/\/art\//.test(r.url())&&got.push(r.url().split('/art/')[1]));
  if(block)await p.route('**/art/*',r=>r.abort());await p.reload();await p.waitForTimeout(1200);const a=got.join();await p.screenshot({path:`/tmp/art-${y}-t.png`});await p.waitForTimeout(1500);
  await p.click('[data-a=tvnew]');await p.waitForTimeout(300);await p.evaluate(y=>{globalThis.ANY=1;const b=document.querySelector(`[data-a="ngyear:${y}"]`);console.log(!!b);b&&b.click()},y);const ys=await p.evaluate(()=>[...document.querySelectorAll('[data-a^=ngyear]')].map(b=>b.dataset.a).join());await p.waitForTimeout(300);await p.click('[data-a=begin]');await p.waitForTimeout(900);await p.evaluate(()=>{globalThis.TU&&TU.stop();G.S.q=[];for(let i=0;i<30;i++){G.day();G.S.q=[]}UI.v=null;MV.dirty=true});await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/art-${y}.png`});
  console.log(y,ys,'| first:',a,'| all:',got.join(),'| year',await p.evaluate(()=>[G.cy(),UM.on(),!!SN.on].join()));
  if(block&&y=='-336'){await p.unroute('**/art/*');await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForTimeout(2500);console.log('back online',await p.evaluate(()=>[UM.on(),!!globalThis.SNFX].join()))}
  await p.context().close()}});
