// Loads a save made before the surprises. node tools/oldsave5.js <old game folder>
const cp=require('child_process'),o=require('path').resolve(process.argv[2]),F=['map','data','sim','politics','summit','history','minors','paths','decisions','rulers','tech','buildings','supply','navy','unique'];
const js=cp.execFileSync('node',['-e',`for(const f of ${JSON.stringify([...F,'ai'])})require('${o}/'+f+'.js');G.fresh('GER',5);for(let i=0;i<900;i++){G.day();G.S.q=[]}process.stdout.write(JSON.stringify(G.S))`],{maxBuffer:1e8});
for(const f of [...F,'odd','ai'])require('../game/'+f+'.js');const d=JSON.parse(js);if(d.od)throw Error('not old');G.load(d);const a=G.S.day;G.od.force1('land');for(let i=0;i<900&&!G.S.over;i++){G.day();G.S.q=[];if(i==100){G.load(JSON.parse(JSON.stringify(G.S)))}}
console.log('old5 save ok',a,'->',G.S.day,G.S.od.log.length,'surprises')
