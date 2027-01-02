// Loads a save made before the rivals. node tools/oldrivals.js <older game folder>
const cp=require('child_process'),o=require('path').resolve(process.argv[2]),R=require('path').join(__dirname,'rules.js');
const js=cp.execFileSync('node',['-e',`require('${R}')({dir:'${o}',skip:['rivals']});G.fresh('USA',5);for(let i=0;i<2500;i++){G.day();G.S.q=[]}process.stdout.write(JSON.stringify(G.S))`],{maxBuffer:1e8});
require('./rules')();const d=JSON.parse(js);if(d.rv)throw Error('not old');G.load(d);const a=G.S.day;if(G.rv.level()!=1)throw Error('level');for(let i=0;i<1500&&!G.S.over;i++){G.day();G.S.q=[];if(i==700)G.load(JSON.parse(JSON.stringify(G.S)))}
for(const n of G.powers())if(n!='USA'&&!G.boss(n)&&!G.rv.goal(n))throw Error('no goal '+n);
// every answer to every card, for every power
let c=0;for(const k in G.rv.PLOT){const P=G.rv.PLOT[k];c++}for(const me of G.PID)for(const id of ['rv_plot','rv_demand','rv_mass','rv_league','rv_join'])for(let i=0;i<3;i++)for(const k of id=='rv_plot'?Object.keys(G.rv.PLOT):[0]){G.fresh(me,7);G.N(me).inf=99;const o=G.powers().find(n=>n!=me),z=G.powers().find(n=>n!=me&&n!=o),X=G.rv.X();X.lg={x:id=='rv_join'?z:me,m:[o,...G.powers().filter(n=>![me,o,z].includes(n)).slice(0,2)],d:0,w:['con','pol','tech'][i],calm:0,low:0};const E=G.hi.EV[id],C={a:o,x:id=='rv_join'?z:G.regs(me)[0],u:20,k,y:'x',c:{g:'com',m:'BEL',e:'POL'}};const t=JSON.stringify(E.show(C)),r=E.off&&E.off(C,i)?'off':E.do(me,C,i);if(!r||/undefined|NaN/.test(t+r))throw Error(id+i+k+t+r);c++}
console.log('old save without rivals ok',a,'->',d.day,'and',c,'cards answered')
