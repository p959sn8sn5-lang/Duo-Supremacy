// Loads a save made before the commanders. node tools/oldsave7.js <old game folder>
const cp=require('child_process'),o=require('path').resolve(process.argv[2]),F=['map','data','sim','politics','summit','history','minors','paths','decisions','rulers','tech','buildings','supply','navy','unique','odd'];
const js=cp.execFileSync('node',['-e',`for(const f of ${JSON.stringify([...F,'ai'])})require('${o}/'+f+'.js');G.fresh('GER',5);for(let i=0;i<900;i++){G.day();G.S.q=[]}process.stdout.write(JSON.stringify(G.S))`],{maxBuffer:1e8});
for(const f of [...F,'command','peace','ai'])require('../game/'+f+'.js');const d=JSON.parse(js);if(d.cm)throw Error('not old');G.load(d);const a=G.S.day;for(let i=0;i<900&&!G.S.over;i++){G.day();G.S.q=[];if(i==100){G.load(JSON.parse(JSON.stringify(G.S)))}}
console.log('old save ok',a,'->',G.S.day,G.cm.of('GER').length,'German commanders')
