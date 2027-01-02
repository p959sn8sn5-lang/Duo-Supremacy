// What an average power's classes are worth in each period, with and without other files. node tools/mixcheck.js [game folder]
const g=require('path').resolve(process.argv[2]||__dirname+'/../game'),fs=require('fs'),no=/^(portrait|modelart|troopart|models|battle|mapview|guide|newgame|ui|desk|deskui|sound|soundfx|campaigns|.*view|.*art)$/;
for(const m of [...fs.readFileSync(g+'/index.html','utf8').matchAll(/src="([\w]+)\.js"/g)].map(m=>m[1]).filter(f=>!no.test(f)))require(g+'/'+m+'.js');
G.fresh('GER',3);const q=G.te,f=x=>x.toFixed(2);
for(const y of [1936,1940,1946,1958,1970,1990,2010,2030,2045,2060,2085,2095]){G.S.day=(y-1936)*365.25|0;for(const n of ['GER','FRA','POL']){const k=q.k(n);k.done={};for(const t of TECH)if(t.y<=y)k.done[t.id]=1;delete k.st;
 const av=(i,z)=>{const m=q.mix(n,i);let v=0;for(const id in m)v+=m[id]*(TYPES[id][z]??1);return v};console.log(y,n,[0,1,2,3].map(i=>`a${f(av(i,'a'))} d${f(av(i,'df'))} c${f(av(i,'c'))} s${f(av(i,'s'))} m${f(av(i,'m'))} #${Object.keys(q.mix(n,i)).length} own${Object.entries(q.mix(n,i)).filter(e=>TYPES[e[0]].of).map(e=>e[1].toFixed(2))}`).join(' | '))}}
