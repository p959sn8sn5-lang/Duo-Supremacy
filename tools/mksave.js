// Makes a save of a long game for screen checks. node tools/mksave.js [power] [years] [file]
const[,,p='GER',y=12,f='/tmp/long.json']=process.argv;for(const m of require('./mods'))require('../game/'+m+'.js');G.fresh(p,7);for(let i=0;i<y*365&&!G.S.over;i++){G.day();G.S.q=[]}require('fs').writeFileSync(f,JSON.stringify(G.S));console.log(f,G.dateText(G.S.day),JSON.stringify(G.S).length)
