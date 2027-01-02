// Checks every alternate history card: prints its text, runs its effects, and walks every road to the end. node tools/cards.js [print]
for(const f of require('./mods'))require('../game/'+f+'.js');
const show=process.argv[2]=='print';let n=0,bad=0;const err=(...a)=>{bad++;console.log('PROBLEM',...a)};
const clean=()=>{G.S.q.length=0};
// 1. every road, one after another, as the player, with its conditions met
for(const p in ROADS)for(const r of [...ROADS[p],{...SIDES[p],side:1}]){G.fresh(p,n*97+5);if(show)console.log(`\n## ${G.nm(p)}: ${r.name}`);
 r.s.forEach(([t,e,m,o={}],i)=>{const id=`${p.toLowerCase()}_${r.id}${i}`,c=G.hi.CARDS[id];n++;if(!c)return err('missing',id);if(o.y)G.S.day=Math.max(G.S.day,Math.ceil((o.y-1936)*365.25)+2);const C=o.if&&G.alt.COND[o.if],keep=C;if(o.if)G.alt.COND[o.if]=()=>true;
  const w=G.hi.why(p,id);if(!w)err('cannot open',id,'gov',G.pol.gov(p),'year',G.year()|0);if(o.cost)G.N(p).inf=100;if(!G.hi.start(p,id))err('cannot start',id);const d=c.d;if(/undefined|NaN|null|\[object|\.\.|  /.test(t+d)||!d)err('text',id,d);if(d.length>230)console.log('long',d.length,id);if(show)console.log(`- ${t}. ${d}`);
  G.hi.finish(p);clean();if(o.if)G.alt.COND[o.if]=keep;if(e.gov&&G.pol.gov(p)!=e.gov)err('gov',id)})}
// 2. single cards
for(const id in TURNS){const[w,t,e]=TURNS[id];G.fresh(w||'GER',3);const d=G.alt.words(w||'GER',e);n++;if(/undefined|NaN/.test(d)||!d)err(id,d);if(show)console.log(id,t,'-',d);G.hi.CARDS[id].do(w||'GER');G.alt.COND[TURNS[id][4]](w||'GER')}
// 3. small countries
for(const m in SMALL)for(const r of SMALL[m]){G.fresh('GBR',9);for(const[t,x,e,,ask]of r.s){n++;G.alt.run(m,e);if(ask){const E=G.hi.EV['alt_'+ask];for(let i=0;i<E.show({m,x})[2].length;i++){G.N('GBR').inf=100;const a=E.do('GBR',{m,x},i);if(typeof a!='string'||/undefined/.test(a))err(m,t,a)}}}}
// 4. an unknown target would silently do nothing
for(const l of Object.values(ROADS).flat().concat(Object.values(SIDES)))for(const[t,e]of l.s)for(const k of['ally','join','vassal','cause'])for(const x of e[k]||[])if(!POWERS[x]&&!MINORS[x]&&!NEWN[x])err(t,x);
console.log(n,'cards and events checked,',bad,'problems');
