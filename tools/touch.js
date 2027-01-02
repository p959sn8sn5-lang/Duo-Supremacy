// Real touch input through the browser, inside a sandboxed frame like the one claude.ai uses.
require('./shot')(async open=>{await Promise.all([[951,669],[466,678]].map(async([w,h])=>{const p=await open(w,h),u=p.url();
 let f=p;if(process.env.FR){await p.goto(u+'frame.html').catch(()=>{});await p.waitForTimeout(700);f=p.frames()[1]}await f.click('[data-a=begin]');await p.waitForTimeout(300);
 const c=await p.context().newCDPSession(p),T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))}),cam=()=>f.evaluate(()=>({x:Math.round(MV.cam.x),y:Math.round(MV.cam.y),k:+MV.cam.k.toFixed(2),v:UI.v&&UI.v.k+(UI.v.id||'')}));
 const drag=async(a,b,cancel)=>{await T('touchStart',[a]);for(let i=1;i<=8;i++){await T('touchMove',[[a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8]]);await p.waitForTimeout(16)}await T(cancel?'touchCancel':'touchEnd',[]);await p.waitForTimeout(700)};
 console.log('inner',await f.evaluate(()=>innerWidth+' '+innerHeight));const o={start:await cam()};await drag([300,220],[120,200]);o.drag=await cam();await drag([300,220],[200,220],1);o.cancelled=await cam();await drag([200,220],[320,230]);o.after=await cam();
 await T('touchStart',[[150,220],[250,220]]);for(let i=1;i<6;i++)await T('touchMove',[[150-i*10,220],[250+i*10,220]]);await T('touchEnd',[]);await p.waitForTimeout(400);o.pinch=await cam();
 await T('touchStart',[[210,230]]);await T('touchEnd',[]);await p.waitForTimeout(400);o.tap=await cam();
 // a finger whose end is never reported must not break later drags
 await f.evaluate(()=>document.getElementById('map').dispatchEvent(new PointerEvent('pointerdown',{pointerId:77,pointerType:'touch',clientX:50,clientY:300})));const b=await cam();await drag([300,220],[120,200]);o.lost=[b,await cam()];
 await p.mouse.move(300,200);await p.mouse.down();await p.mouse.move(250,210,{steps:4});await p.mouse.up();await p.waitForTimeout(500);o.mouse=await cam();console.log(w,JSON.stringify(o,null,0))}))})
