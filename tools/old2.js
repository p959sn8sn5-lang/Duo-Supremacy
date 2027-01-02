// An ancient game on the title screen, loaded again, and its history book next to a later game's. node tools/old2.js [W H]
process.env.ANY=1;process.env.TITLE=1;require('./shot')(async open=>{const [,,W=951,H=669]=process.argv,p=await open(+W,+H),shot=n=>p.screenshot({path:`/tmp/s/b${W}_${n}.png`}),ck=s=>p.evaluate(s=>{const b=document.querySelector(s);if(b)b.click();return !!b},s),w=ms=>p.waitForTimeout(ms);
await w(1500);await shot('title');console.log('new',await ck('[data-a=tvnew]'));await w(300);await ck('[data-a="choose:CTG"]');await ck('[data-a=begin]');await w(500);
await p.evaluate(()=>{for(let i=0;i<3000;i++){if(i%200==0)for(const id of G.regs(G.S.me).slice(0,8))if(!G.S.bat[id])G.st(id,G.S.me)[0]=40;G.day();G.S.q.length=0}document.querySelector('#play').click()});await w(700);await p.evaluate(()=>{const b=document.querySelector('#play');b.click()});await w(500);
console.log('keys',await p.evaluate(()=>Object.keys(localStorage).map(k=>k+' '+localStorage[k].length).join(', ')));
await p.reload();await w(2500);await shot('title2');console.log('cont',await ck('[data-a=cont]'));await w(700);await shot('cont');console.log(await p.evaluate(()=>G.dateText()+' '+G.S.ag+' '+MAP.R.length));
console.log('news',await ck('[data-a="tab:news"]'));await w(300);console.log(await p.evaluate(()=>[...document.querySelectorAll('#panel [data-a]')].map(b=>b.dataset.a).join(' ')));
await p.evaluate(()=>{const b=[...document.querySelectorAll('#panel [data-a]')].find(b=>b.dataset.a=="hb:open");b&&b.click()});await w(900);await shot('book');console.log((await p.evaluate(()=>document.querySelector('#hb')?.innerText||'none')).slice(0,900).replace(/\n+/g,' | '));
});
