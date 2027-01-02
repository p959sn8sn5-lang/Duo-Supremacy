// node tools/oldsave.js folder...: makes a save with an older build and plays on with this one
const{execFileSync}=require('child_process'),fs=require('fs');const M=require('./mods');
for(const f of M)if(fs.existsSync(__dirname+'/../game/'+f+'.js'))require('../game/'+f+'.js');
for(const d of process.argv.slice(2)){const L=M.filter(f=>fs.existsSync(d+'/'+f+'.js')),j=execFileSync('node',['-e',`for(const f of ${JSON.stringify(L)})require('${d}/'+f+'.js');G.fresh('GER',5);for(let i=0;i<900;i++){G.day();G.S.q=[]}process.stdout.write(JSON.stringify(G.S))`],{maxBuffer:1e8})+'';
G.load(JSON.parse(j));const a=G.S.day;for(let i=0;i<900;i++){G.day();G.S.q=[]}console.log('old save',d,a,'->',G.S.day,G.nm('GER'),G.pol.leader('GER'),G.boats?G.boats('GER'):'')}
