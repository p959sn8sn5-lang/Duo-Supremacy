// Ways out for cut-off troops on screen: the button "To the mainland", how they travel, and what is missing. Rules: ferry.js. Loads after armsview.js and before armywin.js.
'use strict';
globalThis.FYV = (() => {
const F = G.fy, S = () => G.S, me = () => G.S.me, { rn, the } = G; let U = null;
const low = t => t.replace(/^(The )?/, 'the '), how = q => !q ? '' : q.how == 'air' ? 'by plane' : q.how == 'ship' ? 'by ship' : '', over = q => { const z = q.how == 'ship' ? F.seas(q.p).slice(0, 3).map(z => low(SEAS[z][0])) : []; return z.length ? ` over ${z.length > 1 ? z.slice(0, -1).join(', ') + ' and ' : ''}${z[z.length - 1]}` : ''; };
const line = q => how(q) ? `They go ${how(q)}${over(q)}.` : '', asks = (n, a, b) => F.ask(n, a, b).slice(0, 2).map(c => U.btn(`Ask ${the(c)}`, 'wy:' + c)).join('');
const region = id => { const n = me(), u = S().r[id].st[n]; if (!u || !G.units(u) || S().bat[id] || !F.cutoff(n, id)) return ''; return `<div class="btns">${U.btn('To the mainland', 'fyhome:' + id, 'flat')}</div>`; };
// The player picks who goes on the army window, otherwise everyone goes.
const who = id => { const u = S().r[id].st[me()], s = U.ui.u; return s && G.units(s) && s.every((x, i) => x <= u[i]) ? s.slice() : u.slice(); };
const page = ({ id }) => { const n = me(), u0 = S().r[id].st[n]; if (!u0 || !F.cutoff(n, id)) return `${U.back()}<h2>${rn(id)}</h2><p>Nobody waits here any more.</p>`; const u = who(id), q = F.shore(n, id, u), rest = G.ground(u) && G.resting(id, n); U.ui.u = u; if (!q || !q.p) { const w = F.why(n, id, q.to); return `<h2>No way out of ${rn(id)}</h2><p class="bad">${w.t}</p><div class="btns">${asks(n, id, q.to)}${G.cy() >= F.K.air && !G.bl.lv(id, 'air') ? U.btn('Build an airfield', 'build:' + id) : ''}${U.btn('Back', 'region:' + id, 'flat')}</div>`; }
  return `<h2>Bring them to ${rn(q.to)}?</h2><p>${G.units(u)} ${G.units(u) == 1 ? 'unit leaves' : 'units leave'} ${rn(id)}. ${line(q)} ${G.dateText(S().day + q.d)}, in ${q.d} days, they are there.</p>${rest ? `<p class="bad">They rest until ${G.dateText(rest)}.</p>` : ''}<p class="sm dim">For another place, choose them and click it on the map. They find the way themselves.</p><div class="btns">${U.btn('Go', `send:${id}:${q.to}`, 'go', !!rest)}${U.btn('Cancel', 'region:' + id, 'flat')}</div>`; };
(globalThis.SCREENS ||= []).unshift(u => { U = u; const { V, A, go } = u; if (globalThis.AD) { const a0 = AD.region; AD.region = id => a0(id) + region(id); } V.fyhome = page; A.fyhome = id => go('fyhome', { id }); if (globalThis.ARW) set(); });
const set = () => Object.assign(ARW.ORDERS, { fyhome: ['ship', 'To mainland', 'These troops stand apart from the rest of your country. Ships or planes bring them over.'] });
addEventListener('load', () => { if (globalThis.ARW) set(); if (globalThis.CMD && CMD.about) CMD.about.push([/^fyhome:(\w+)/, m => { const n = me(), u = S().r[m[1]].st[n]; const q = u && F.shore(n, m[1], u); return CMD.h('To the mainland', 'These troops stand apart from the rest of your country.', q && q.p ? [['First place', rn(q.to)], ['Way', how(q) || 'by land'], ['Takes', q.d + ' days']] : [['Way', 'none yet', false]]); }]); });
{ const ar = (globalThis.DESKPAGES ||= []).find(p => p.a == 'armies'); if (ar) ar.ks.push('fyhome'); }
return { line, how, over, asks };
})();
