// Small updates for the Windows game: cuts every packed file into pieces and lists their fingerprints in parts/<file>.txt. The Windows program (Parts.cs) must cut the same way.   node parts.js <web folder made by pack.js>
const fs=require('fs'),p=require('path'),c=require('crypto'),web=p.resolve(process.argv[2]||p.join(__dirname,'../web'));
const G=new Uint32Array(256);{let s=0x9E3779B9|0;for(let i=0;i<256;i++){s^=s<<13;s^=s>>>17;s^=s<<5;G[i]=s>>>0}}
const print=b=>c.createHash('sha256').update(b).digest('hex').slice(0,12);
const cut=b=>{const o=[];let h=0,a=0;for(let i=0;i<b.length;i++){h=((h<<1)+G[b[i]])>>>0;const n=i-a;if(n>=1024&&(h&0xFFF00000)==0||n>=32768){o.push(b.subarray(a,i+1));a=i+1;h=0}}if(a<b.length)o.push(b.subarray(a));return o};
fs.rmSync(p.join(web,'parts'),{recursive:true,force:true});let n=0,z=0;
for(const f of['index.html',...['art','music'].flatMap(d=>fs.existsSync(p.join(web,d))?fs.readdirSync(p.join(web,d)).filter(f=>f.endsWith('.js')).map(f=>d+'/'+f):[])]){const b=fs.readFileSync(p.join(web,f)),t=`duo-parts 1 ${b.length} ${print(b)}\n`+cut(b).map(x=>print(x)+' '+x.length+'\n').join(''),to=p.join(web,'parts',f+'.txt');fs.mkdirSync(p.dirname(to),{recursive:true});fs.writeFileSync(to,t);n++;z+=t.length}
console.log(`Parts: ${n} lists, ${Math.round(z/1024)} KB`);
