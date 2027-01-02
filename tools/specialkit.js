// Every nation has at least five lines of special units at every step of every start, with sound numbers and names. node tools/specialkit.js
const D=require('path').join(__dirname,'../game/');process.chdir(D);for(const m of require('./mods'))require(D+m+'.js');
const bad=[],seen={};let lines=0,units=0;
for(const k of ['KITNOW','KITOLD','KITSMALL','KITLORE'])for(const n in globalThis[k]){if(seen[n])bad.push(n+' twice '+k+seen[n]);seen[n]=k;if(!KITNOW[n]||k!='KITNOW')for(const x of globalThis[k][n].split('|').slice(1)){const q=x.split(':');if(q.length<3||!KITROADS[q[1]])bad.push(n+' '+x)}else for(const x of KITNOW[n].split(/\|(?=[a-z]+:)/)){const q=x.split(':');if(q.length<3||!KITROADS[q[0]]||q[1].split('|').length!=5)bad.push(n+' '+x)}}
const dup={};
for(const [w,me] of [[-336,'RMA'],[1936,'USA'],[1950,'USA'],[2000,'USA'],[2040,'USA']]){const t0=Date.now(),before=Object.keys(TYPES).length;G.fresh(me,7,{w});const ns=Object.keys(G.S.n).filter(G.alive),t1=Date.now()-t0;const made=Object.keys(TYPES).length-before,age=G.age();const few=[],cnt={};
for(const n of ns){const L=SPECIAL.of(n);lines+=L.length;const steps=age<5?[1,2,3,4,5,6,7,8,9]:[5,6,7,8,9];for(const i of steps){const c=L.filter(l=>l.some(id=>{const t=TYPES[id]||SHIPS[id];return i<5?t.age==i:!t.age&&(t.era==i-5)})).length;(cnt[i]||={})[c]=(cnt[i][c]||0)+1;if(c<5)few.push(n+i+':'+c)}
for(const l of L)for(const id of l){const t=TYPES[id]||SHIPS[id];units++;const o=JSON.stringify(t);if(/undefined|null|NaN/.test(o)||!t.name||!t.d)bad.push(id+o);if(t.kit){const k=n+t.name;if(dup[k]&&dup[k]!=id)bad.push('same name '+k);dup[k]=id}}}
console.log(w,ns.length+' nations',made+' new types at the start',t1+'ms','too few:',few.slice(0,12).join(' ')||'none',JSON.stringify(cnt));if(few.length)bad.push(w+' too few '+few.length);
const c=G.nv.comp('battle',me);console.log(' ',JSON.stringify(G.te.split(me,[20,10,10,10])),JSON.stringify(c))}
console.log(Object.keys(seen).length+' nations written,',bad.length?'BAD '+bad.slice(0,20).join('\n'):'all good');process.exitCode=bad.length?1:0;
