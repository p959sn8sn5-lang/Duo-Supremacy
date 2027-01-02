// sum.js A B : same games two ways, side by side
const fs=require('fs'),rd=f=>{const o={};for(const l of fs.readFileSync(f,'utf8').split('\n').filter(l=>l[0]=='{')){const j=JSON.parse(l);o[j.p+' '+j.w+' '+j.style+' '+j.seed]=j}return o};const[a,b]=process.argv.slice(2,4).map(rd);
for(const k of new Set([...Object.keys(a),...Object.keys(b)]))console.log(k.padEnd(24),(a[k]?a[k].end+' h'+a[k].halts:'-').padEnd(50),b[k]?b[k].end+' h'+b[k].halts:'-');
for(const o of[a,b]){const v=Object.values(o);console.log(v.length,'games, survived',v.filter(j=>/going|WON/.test(j.end)).length,'won',v.filter(j=>/WON/.test(j.end)).map(j=>j.p+' '+j.end).join('; '))}
