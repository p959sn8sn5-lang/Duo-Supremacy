// Silent mode switch, status line, and starting over when an iPhone lies about running. An iPhone's audio session is pretended here.
process.env.ANY='1'; // no tap before the pretend audio session is in place
const ok=(c,t,x='')=>console.log(c?'ok  ':'FAIL',t,x);
require('./shot')(async open=>{await Promise.all([[951,669],[466,678],[669,951]].map(async([w,h],i)=>{const p=await open(w,h),ev=f=>p.evaluate(f),wait=ms=>p.waitForTimeout(ms);
 await ev(()=>Object.defineProperty(navigator,'audioSession',{value:{type:'auto'},configurable:true}));await p.click('#snds');await p.waitForFunction(()=>SN.now,null,{timeout:9000});ok(await ev(()=>navigator.audioSession.type=='ambient'&&SN.now),w+' obeys silent mode at first, music on',await ev(()=>navigator.audioSession.type+' '+SN.now+' '+SN.set.s));await p.screenshot({path:`/tmp/q${i}.png`});
 const fits=await ev(()=>{const r=sndp.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth});ok(fits,w+' panel fits');
 await p.click('#snds1');await wait(900);ok(await ev(()=>navigator.audioSession.type=='playback'&&SN.ac.state=='running'&&JSON.parse(localStorage['duo-sound']).s==1&&snds1.textContent=='On'),w+' silent mode switch on and kept');await p.screenshot({path:`/tmp/q${i}b.png`});
 await ev(()=>{const a=SN.ac;window.N=0;const s=a.suspend.bind(a);a.suspend=()=>{N++;delete a.currentTime;return s()};Object.defineProperty(a,'currentTime',{get:()=>5,configurable:true})});await wait(5500);ok(/paused/.test(await ev(()=>sndt.textContent)),w+' says the sound stopped');await p.click('#sndp h3');await wait(1300);ok(await ev(()=>N==1&&SN.ac.state=='running'&&!/paused/.test(sndt.textContent)),w+' a tap starts it over',await ev(()=>sndt.textContent));
}))});
