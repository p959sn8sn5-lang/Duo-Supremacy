// Puts the history book (book.js, bookview.js) into the game's current files. Safe to run twice. node addbook.js <folder with game/>
// It writes nothing if a place can't be found, and says which one.
const fs=require('fs'),p=require('path'),root=process.argv[2];const E=[
['game/index.html','<script src="modelart.js"></script>','<script src="book.js"></script><script src="modelart.js"></script>'],
['game/index.html','<script src="ui.js"></script>','<script src="bookview.js"></script><script src="ui.js"></script>'],
['game/sim.js','S.story.push({ d: S.day, t }); };','S.story.push({ d: S.day, t }); G.onStory && G.onStory(t); };'],
['game/mapview.js','return Object.assign(v, { SHIP,','return Object.assign(v, { minorCol, PAIR, SHIP,'],
['game/ui.js','\nconst said0 = n =>','\nglobalThis.HB && HB.screens({ V, A, btn, bar, face, back, go, render, say, ui, save: () => save() });\nconst said0 = n =>'],
['game/ui.js',"${globalThis.OA ? OA.button() : ''}${c ? `<div","${globalThis.OA ? OA.button() : ''}${globalThis.HB ? HB.button() : ''}${c ? `<div"],
['game/ui.js',"${S().q.length > 1 ? `<p class=\"sm dim\">${S().q.length - 1} more","${globalThis.HB ? HB.peek(e) : ''}${S().q.length > 1 ? `<p class=\"sm dim\">${S().q.length - 1} more"],
['game/ui.js',"<h3>Your story</h3><ul class=\"sm\">${S().story.slice(-40).map(s => `<li><span class=\"dim\">${G.dateText(s.d)}:</span> ${s.t}</li>`).join('')}</ul>","${globalThis.HB ? HB.ended() : ''}"],
['game/ui.js',"'cont', 'go')}</div>` : ''}</div><div class=\"pick\">","'cont', 'go')}</div>` : ''}${globalThis.HB ? `<div class=\"btns\" style=\"max-width:420px\">${HB.startBtn()}</div>` : ''}</div><div class=\"pick\">"],
// The decades and the finished cards are in the book now, so the History tab gets shorter.
['game/ui.js',"  ${A.length ? `<h3>The decades</h3>","  ${A.length && !globalThis.HB ? `<h3>The decades</h3>"],
['game/ui.js',"  ${dn.length ? `<h3>What you did</h3>","  ${dn.length && !globalThis.HB ? `<h3>What you did</h3>"],
];
let bad=0;const T={};for(const[f,a,b]of E){const t=T[f]??=fs.readFileSync(p.join(root,f),'utf8');if(t.includes(b)){console.log('already there',f);continue}const k=t.split(a).length-1;if(k!=1){bad++;console.log('BY HAND',f,'found',k,'times:',a.slice(0,80));continue}T[f]=t.replace(a,()=>b)}
if(bad)console.log('Nothing was written.');else{for(const f in T)fs.writeFileSync(p.join(root,f),T[f]);console.log('All edits are in.')}
