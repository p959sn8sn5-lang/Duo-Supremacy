// Makes a save with the version before politics, then loads and plays it in this one. node tools/oldsave.js <old game folder>
const cp=require('child_process'),o=process.argv[2];
const js=cp.execFileSync('node',['-e',`for(const f of ['map','data','sim','politics','summit','history','ai'])require('${o}/'+f+'.js');G.fresh('GER',5);for(let i=0;i<900;i++){G.day();G.S.q=[]}process.stdout.write(JSON.stringify(G.S))`],{maxBuffer:1e8});
for(const f of ['map','data','sim','politics','summit','history','minors','rulers','ai'])require('../game/'+f+'.js');
const d=JSON.parse(js);if(d.n.GER.r)throw Error('not old');G.load(d);const a=G.S.day;
for(let i=0;i<700&&!G.S.over;i++){G.day();G.S.q=[]}
for(const n in G.S.n){const k=G.S.n[n];if(!k.gov||!(k.sta>=0)||Object.values(k.sup).some(v=>!(v>=0)))throw Error('bad '+n)}
if(!G.S.hi.p.USA)throw Error('no summit');if(!G.S.n.GER.r||!G.S.n.ETH&&!G.S.n.TUR.r)throw Error('no ruler');console.log('old4',G.ru.full('GER'),'old save ok',a,'->',G.S.day,G.pol.gov('GER'));
