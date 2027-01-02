// One look for every window on the PC (release 1.0). The title bar carries the name of the page, so the page does
// not say it twice. At most one golden button a window. Old full-screen pages get the metal of the rest.
'use strict';
globalThis.ONE = (() => {
const pc = () => document.documentElement.classList.contains('pc'), $ = i => document.getElementById(i);
// The heading of a page: a plain h2 at the very top, or right after the way back.
const head = view => { let e = view.firstElementChild; if (e && back(view)) e = e.nextElementSibling; if (e && e.classList.contains('jtabs')) e = e.nextElementSibling; if (e && !e.textContent.trim() && e.nextElementSibling) e = e.nextElementSibling; for (let i = 0; e && i < 5; i++) { if (e.tagName == 'H2') return !e.firstElementChild && /^[^\d]{2,45}$/.test(e.textContent.trim()) && !(e.parentElement.matches('.row') && /^region$/.test(globalThis.UI && UI.v && UI.v.k)) ? e : null; if (e.tagName != 'DIV' && e.tagName != 'HEADER' || /\b(card|btns|seg)\b/.test(e.className)) return null; e = e.firstElementChild; if (e && e.classList.contains('btns') && e.childElementCount == 1 && e.firstElementChild.dataset.a == 'back') e = e.nextElementSibling; } return null; };
const back = view => { const e = view.firstElementChild, b = e && e.classList.contains('btns') && e.childElementCount == 1 && e.firstElementChild; return b && b.dataset.a == 'back' ? e : null; };
const paper = view => { const a = view.closest('[data-paper]'); return !!a; };
const title = v => { const view = $('view'); if (!v || !view || !pc() || /^(menu|ledger)$/.test(v.k) || paper(view)) return ''; if (globalThis.JOIN && JOIN.room(v.k)) return JOIN.room(v.k)[0]; const h = head(view); if (h) return h.textContent.trim(); const p = (G.pages || []).find(p => p.a == v.k); return p ? p.t : ''; };
const dress = (view, v) => { if (!pc()) return; if (v && !/^(menu|ledger)$/.test(v.k) && !paper(view)) { const h = head(view); if (h) h.classList.add('onet'); const r = back(view); if (r) r.classList.add('backr'); }
  if (!v && view.id == 'view') { const h = head(view), t = $('tabs').querySelector(`[data-a="tab:${UI.tab}"]`); if (h && t && (h.textContent == t.textContent || UI.tab == 'news')) h.classList.add('onet'); }
  const L = [...view.querySelectorAll('button.go')].filter(b => !b.hidden); if (L.length > 1) { const keep = L.find(b => b.closest('.foot')) || L.find(b => b.parentElement == view || b.parentElement.parentElement == view && b.parentElement.classList.contains('btns')); for (const b of L) b.classList.toggle('onep', b != keep); } };
(globalThis.FN && FN.after || []).push((view, v) => dress(view, v));
const P = '.desk.pc', O = `${P} :is(#hb,#sets,#rewind,#flagroom,#chs,#then,#trh)`, css = document.createElement('style');
css.textContent = `
${P} #view h2.onet{display:none}
${P} #app #view>.btns.backr{margin:0!important;height:0;min-height:0}
${P} #app #panel>#view>.backr>[data-a=back]{position:absolute;left:3px;top:3px;z-index:3;width:34px;min-width:0;height:28px;min-height:0;padding:0;font-size:0;gap:0;border:0;background:var(--m3);box-shadow:none;color:var(--mink);display:flex;align-items:center;justify-content:center;line-height:0}
${P} #app #panel>#view>.backr>[data-a=back] svg{display:block;margin:0}
${P} #app #panel>#view>.backr>[data-a=back]:hover{color:var(--mhi)}
${P} #app #dhead :is([data-cdk],[data-du],.chm){background:var(--m3)!important}
${P} #app #dhead b{padding-left:46px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;line-height:1.3}
${P} :is(#app,#start) button.go.onep{background:var(--plate);color:var(--mink);box-shadow:var(--rim);text-shadow:0 1px 0 #0008}
${P} #app #view button.go{font-weight:600}
${P} #view>h2{margin-bottom:8px}
${P} #view h3{margin-bottom:5px}
${P} #view :is(h3+.seg,h3+.chips,h3+.btns,h3+.list){margin-top:5px}
${P} #view :is(p,.seg,.chips,.btns,.list,.card,.sm)+h3{margin-top:12px}
${P} #app #view :is(table,.wf header) button.flat{border:0;box-shadow:none;background:none}
${P} #app #view :is(.mpway,.hmw,.how,.lxf,.cbf) button.on{background:linear-gradient(#f6c670,#dea144);color:#1c1405;text-shadow:none;box-shadow:var(--rim)!important}
${P} #view :is(.minr,.arn,.wcpic){border-radius:1px}
${P} #view .chips+div{margin-top:8px}
#app #view .sux small{text-transform:none;letter-spacing:0;font-size:13px}
${P} #app[data-win=todo] #view [data-bub]::after,${P} #app[data-win=soon] #view [data-bub]::after{display:none}
@media(max-width:1500px){${P} .ltab table{font-size:14px}${P} .ltab td{padding:3px 6px}${P} #app .ltab th button{padding:3px 6px;font-size:14.5px;gap:6px}}
${O}{--card:#0004}
${P} :is(#hb,#rewind,#chs,#then){background:var(--grain),linear-gradient(var(--m2),var(--m1) 160px)!important}
${P} #trh{background:var(--grain),linear-gradient(var(--m3),var(--m2))!important;border-bottom:1px solid #000;box-shadow:0 1px 0 var(--medge)}
html.desk.pc :is(#sets,#flagroom) .in{background:var(--grain),linear-gradient(var(--m2),var(--m1) 120px);border:2px solid var(--medge);border-radius:2px;box-shadow:0 0 0 1px #000,inset 0 0 0 1px #000,0 10px 34px #000c}
${O} button:not(.flat,.x,.go,.red,.on,.hbe,.hbp,.trw,.stsw){background:var(--plate);box-shadow:var(--rim);border:0;border-radius:2px;text-shadow:0 1px 0 #0008}
${O} :is(button:is(.go,.on,.red,.flat),input){border-radius:2px}
${O} button:is(.go,.on):not(.hbe){background:linear-gradient(#f6c670,#dea144);color:#1c1405}
${O} :is(.card,.hbf){background:linear-gradient(#0005,#0003);border:1px solid #000;box-shadow:0 1px 0 #ffffff14,inset 0 1px 4px #0007;border-radius:1px}
${O} :is(select,canvas,img){border-radius:1px}
${P} #hb select{background:var(--plate);box-shadow:var(--rim)}
${P} #hb .hbtop{background:var(--grain),linear-gradient(var(--m3),var(--m2));border-bottom:1px solid #000;box-shadow:0 1px 0 var(--medge)}
${P} :is(#capv .in,#close .cut)>button,${P} #start .wn{background:var(--plate);box-shadow:var(--rim);border:0;border-radius:2px}
${P} #find .in{background:var(--grain),linear-gradient(var(--m2),var(--m1));border:2px solid var(--medge);border-radius:2px;box-shadow:0 0 0 1px #000,0 10px 34px #000c}
${P} #find label{border-radius:1px;background:#0007}
${P} #find button:not(.flat,.x,.go,.on){border-radius:2px}
.edged${P} #app:not([data-win=menu]):not([data-win=ask]) #panel{max-height:calc(var(--vh) - 131px)}
${P} #hbs>div{border-radius:2px}
`; if (globalThis.CA) CA.own.add(css); document.head.append(css);
return { title, dress };
})();
