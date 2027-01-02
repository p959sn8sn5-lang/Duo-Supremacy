// The flag designer: every pattern and symbol can be drawn, bad flags are refused, a flag survives saving, a new campaign and an old own country, and it reaches the map. node tools/flags.js (set NODE_PATH for playwright-core)
require('./shot.js')(async open=>{
 const bad=[],ok=(v,t)=>{if(!v)bad.push(t)},p=await open(951,669),c=a=>p.evaluate(a=>{const b=document.querySelector(a);if(!b)return a;b.click()},a).then(r=>ok(!r,'no button '+r)),A=a=>c(`[data-a="${a}"]`),F=a=>c(`[data-fg="${a}"]`),wait=n=>p.waitForTimeout(n);
 const r=await p.evaluate(()=>{const o=[],X=s=>new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+s+'</svg>','image/svg+xml').querySelector('parsererror');let n=0;
  for(const l in FLAGS.LAY)for(const s in FLAGS.SYM)for(const q of [undefined,'mid','left','top']){n++;const a=FLAGS.art({l,s,c:['#b3392f','#f2eee4','#1f3f7a'],k:'#e8c547',p:q});if(!a||/NaN|undefined/.test(a)||X(a))o.push(l+s+q)}
  for(let i=0;i<400;i++){const f=FLAGS.random();if(!FLAGS.ok(f)||f.s!='none'&&f.l=='plain'&&f.k==f.c[0])o.push('random '+JSON.stringify(f))}
  const g={l:'h2',c:['#b3392f','#f2eee4','#1f3f7a'],s:'star',k:'#e8c547'};for(const b of [null,7,'x',{},{...g,l:'constructor'},{...g,s:'__proto__'},{...g,k:'#fff"/><script>'},{...g,c:['#b3392f','#f2eee4']},{...g,n:1e6},{...g,p:'x'},{...g,z:'1'}])if(FLAGS.ok(b)||FLAGS.art(b))o.push('accepted '+JSON.stringify(b));
  return [n,o]});console.log('drawn',r[0]);r[1].forEach(x=>bad.push(x));
 await A('choose:FRA');await A('ngflag');await F('l:bars');await F('n:1');await F('n:1');ok(await p.evaluate(()=>/<b>9<\/b>/.test(document.getElementById('flagroom').innerHTML)),'stripes');await F('undo');await F('s:anchor');await F('pen:0');await F('ink:#1f3f7a');await F('save');
 ok(await p.evaluate(()=>{const f=JSON.parse(localStorage['duo-flags']).FRA;return f.n==8&&f.s=='anchor'&&f.c[0]=='#1f3f7a'}),'kept for the country');
 await A('choose:GER');ok(await p.evaluate(()=>!!document.querySelector('.fgbtn.no')),'another country has none');await A('choose:FRA');await A('begin');await wait(1500);
 await p.waitForFunction(()=>FLAGS.img('FRA'),null,{timeout:9000}).catch(()=>{});const see=()=>p.evaluate(()=>[!!FLAGS.img('FRA'),FLAGS.key('FRA'),FLAGS.img('GER'),FLAGS.lkey()]);let v=await see();ok(v[0]&&v[1]&&!v[2]&&v[3],'flag in the campaign '+v);
 // saved and loaded
 v=await p.evaluate(()=>{const s=JSON.parse(localStorage['duo1936-1']);return s.fl&&s.fl.FRA&&s.fl.FRA.s});ok(v=='anchor','in the save '+v);
 await p.evaluate(()=>{G.S.q.length=0;UI.play=false});await A('tab:home');await wait(300);await A('flag');await F('l:cross');await F('close');ok((await see())[1].startsWith('bars'),'closing keeps the old one');await A('flag');await F('l:cross');await F('save');await p.waitForFunction(()=>FLAGS.key('FRA').startsWith('cross'),null,{timeout:9000}).catch(()=>{});ok((await see())[1].startsWith('cross'),'changed');
 await A('flag');await F('none');await wait(300);v=await see();ok(!v[0]&&!v[1]&&!v[3],'taken down');
 // a broken flag in a save is not shown and breaks nothing
 await p.evaluate(()=>{G.S.fl={FRA:{l:'bars',c:['x'],s:'star',k:'"'}};MV.fresh();UI.render&&UI.render()});await wait(500);ok(!(await see())[0],'broken flag');
 // a country of your own, saved before the designer
 await p.evaluate(()=>{const s=G.fresh('OWN',5,{w:1936,own:{name:'Borealia',adj:'Borealian',gov:'dem',plus:['rock','works'],minus:['few'],regs:['ICE'],line:'_guard',color:'#5f9ac3',flag:{l:'nord',c:['#1f5a4a','#e8c547','#16191c'],s:'none',k:'#e8c547'}}});delete s.fl;G.load(JSON.parse(JSON.stringify(s)))});const own=await p.waitForFunction(()=>FLAGS.key('OWN').startsWith('nord'),null,{timeout:9000}).catch(()=>0);ok(own,'own country from before');
 console.log('bad',bad.length,bad.join(' | '));if(bad.length)process.exitCode=1;
});
