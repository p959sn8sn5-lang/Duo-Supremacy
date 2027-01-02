// Saves from older versions in the later years play on the same way. node tools/latesave.js OLDGAMEFOLDER
const cp=require('child_process'),fs=require('fs'),old=process.argv[2];
const run=(dir,code)=>cp.execFileSync('node',['-e',`require('/tmp/g/tools/rules')({dir:'${dir}'});${code}`],{maxBuffer:1e8}).toString();
for(const[w,n]of[[1950,'FRA'],[2000,'IND'],[2040,'NOU'],[2000,'SWI']]){fs.writeFileSync('/tmp/ls.json',run(old,`G.fresh('${n}',9,{w:${w}});for(let i=0;i<500;i++){G.day();G.S.q=[]}console.log(JSON.stringify(G.S))`).trim());
const go=`G.load(JSON.parse(require('fs').readFileSync('/tmp/ls.json','utf8')));const r=Object.keys(G.alt.ROAD||{}).length;for(let i=0;i<700;i++){G.day();G.S.q=[]}console.log(G.dateText(),G.the(G.S.me),G.regs(G.S.me).length,G.S.log.length)`;
console.log(w,n,'old:',run(old,go).trim(),'| new:',run('/tmp/g/game',go).trim())}
