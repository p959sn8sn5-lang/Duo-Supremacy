// How much there is to read per real minute. node tools/pace.js POWER YEARS SEED   Counts text lines that pass while time runs, and stops. Uses G.DAYMS if the game has it.
for(const f of require('./mods'))require('../game/'+f+'.js');const[,,p='FRA',yrs=5,seed=1]=process.argv;const say=[],stops=[];let c=0;
const words=t=>String(t).replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
G.onNews=(t,k,w=[])=>{if(k=='ruler'?w[0]!=G.S.me:w.includes(G.S.me)||k=='war'||k=='leak')say.push([c,words(t)])};
G.onSmall=o=>{const t=o.k=='arrive'?(TYPES[o.t]||SHIPS[o.t]):null;if(t)say.push([c,words(t.name+' '+t.d)+2]);else if(o.k=='news')say.push([c,words(o.title)])};
G.fresh(p,+seed*977+41,process.env.W?{w:+process.env.W}:undefined);say.length=0;const D=G.DAYMS||{30:95,1:900},tot={},T={};
for(let d=0;d<yrs*365.25&&!G.S.over;d++){const k=G.pace(),n=say.length;c+=D[k];G.day();const t=T[k]??={ms:0,lines:0,words:0,stops:0,rush:0};t.ms+=D[k];t.lines+=say.length-n;for(let i=n;i<say.length;i++)t.words+=say[i][1];t.stops+=G.S.q.length;
 G.S.q.forEach(e=>{if(e.k=='call')G.answerCall(p,e.v,e.agg,false);if(e.k=='victory')G.pol.fate(e.n,p,'annex');if(e.k=='conf')G.pc.apply(e.T)});if(G.S.q.some(e=>e.k=='summit'))G.sm.end();G.S.q=[]}
for(const k in T){const t=T[k],m=t.ms/6e4;console.log(p,{30:'peace',7:'small war',1:'war'}[k],`1x: ${(t.lines/m).toFixed(1)} lines, ${(t.words/m).toFixed(0)} words, ${(t.stops/m).toFixed(1)} stops a minute`,`| 1/4x: ${(t.lines/m/4).toFixed(1)} lines, ${(t.words/m/4).toFixed(0)} words, ${(t.stops/m/4).toFixed(1)} stops | ${m.toFixed(1)} min`)}
