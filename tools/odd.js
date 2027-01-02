// Checks every surprise and every choice. node tools/odd.js [print]
for(const f of require('./mods'))require('../game/'+f+'.js');
const P=process.argv[2]=='print';let n=0,bad=0;G.onNews=()=>{};const ok=(t,w)=>{if(typeof t!='string'||!t.trim()||/undefined|NaN|null|\[object|\.\.|  |—/.test(t)){bad++;console.log('BAD',w,t)}};
const sane=w=>{for(const r of MAP.R){const R=G.S.r[r.id];if(!(R.ind>=0))throw Error(w+' ind '+r.id);if(!R.c||R.c!='XEN'&&!G.alive(R.c)||R.c=='XEN'&&!G.S.od.inv)throw Error(w+' owner '+r.id+R.c);for(const m in R.st)for(const x of R.st[m])if(!(x>=0)||x%1)throw Error(w+' units '+r.id+m+R.st[m])}for(const p of G.powers())for(const k of['inf','mp','sta'])if(!(G.N(p)[k]>=0))throw Error(w+' '+p+k)};
const kinds=[...Object.keys(G.od.NAT),...Object.keys(G.od.BIG),...Object.keys(G.od.ODD),'hello','land','back','won'];
for(const who of G.PID)for(const k of kinds)for(let ch=0;ch<4;ch++)for(let t=0;t<(P?1:2);t++){if(P&&who!='USA')continue;G.fresh(who,n++*77+5);G.S.day=k=='robots'||k=='door'?33000:400+n%300;G.N(who).inf=120;G.S.q=[];if(k=='door')G.te.k('USA').pj=2;
 const go=k=='back'||k=='won'?(G.stop({k:'event',id:'od_'+k,c:k=='won'?{left:ch%2,h:who}:{}}),1):G.od.force1(k);if(!go){if(who=='USA')console.log('skip',who,k);continue}const e=G.S.q.shift(),X=G.hi.EV[e.id],[a,b,o]=X.show(e.c);if(!o[ch])continue;ok(a,k);ok(b,k);o.forEach(x=>{ok(x[0],k);ok(x[1],k)});if(!G.hi.eventOk(e)){console.log('not ok',k);bad++}
 if(P&&ch==0)console.log(`\n## ${a}\n${b}`);X.off(e.c,ch);X.do(who,e.c,ch);const r=G.S.q.shift();ok(r.text,k+ch);if(P)console.log(`- ${o[ch][0]}: ${o[ch][1]}\n    > ${r.text}`);sane(k+ch);JSON.parse(JSON.stringify(G.S))}
console.log(n,'choices tried,',bad,'bad');
