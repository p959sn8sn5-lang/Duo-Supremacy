// The mail tray: small matters wait and arrive together, so that time does not stop every month. Urgent ones still stop it at once.
/* Load after every other rules file (after book.js), before the screens. It wraps G.day and changes no rule. Waiting messages are in S.mail as [message, day it came].
   While a day runs they stand in S.q, so files that look there before they ask something still see them. S.calm = 0 (stop for small news too) switches it off. */
'use strict';
G.mail = (() => {
const S = () => G.S, me = () => G.S.me, { the, The } = G;
const WAIT = { 30: 120, 7: 60, 1: 25 }, SHORT = 10, REST = { 30: 40, 7: 12, 1: 4 }, FEW = 2; // REST: days between two small batches, about 15 to 25 seconds at 1x (S.msp: the speed, up to 3). FEW: small matters in one batch
// days a small matter may wait, and days for one that would go stale
// 0: stop now. 1: within ten days. 2: with the next batch.
const NOW = /^(attacked|call|crisis|conf|victory|due|warn|summit|lead|canbuild|labidle)$/, SOON = { summon: 1 }, SOONEV = /^(il_\w+|plea|gplea|truce|rv_demand|rv_league|rv_join|alt_pact|ally|mguard|mvote|gp_new|nc_new)$/, NOWEV = /^(lx_|cb_|ms_|sy_|wv_|sz_|qt_|wy_|nk_|sx_(?:base|raid)|od_(?!aid|friend)|cw_(?!out))/;
const rank = e => e.now ? 0 : e.late ? 2 : NOW.test(e.k) ? 0 : e.k == 'news' ? e.art || e.bad || e.pc ? 0 : 2 : e.k == 'event' ? NOWEV.test(e.id) ? 0 : SOONEV.test(e.id) ? 1 : 2 : e.k == 'offer' ? e.d.cl.some(c => c.k == 'peace') ? 0 : 1 : e.k == 'spy' ? e.w == 'got' || e.w == 'lost' ? 1 : 2 : SOON[e.k] || 2;
// An offer or a question can be out of date by the time it is read.
const fresh = e => e.k == 'offer' ? G.alive(e.d.a) && !G.boss(e.d.a) && (G.atWar(e.d.a, me()) == e.d.cl.some(c => c.k == 'peace')) && G.ai.judge(e.d.a, e.d).score >= 0 && e.d.cl.every(c => c.k != 'vote' || G.sm.find(c.x)) : e.k == 'event' ? G.hi.eventOk(e) && (e.id != 'mvote' || !!(S().sm.mo && !S().sm.open)) : e.k == 'summon' ? !!(S().sm.mo && !S().sm.open) : true;
// Several pieces of news become one page.
const digest = l => { const n = l.filter(e => e.k == 'news' && rank(e) == 2); if (n.length < 2) return l; const who = [...new Set(n.flatMap(e => e.who || []))].slice(0, 3); return l.filter(e => !n.includes(e)).concat({ k: 'news', title: 'In the news', many: n.length, who, text: n.map(e => `<div style="margin:0 0 10px"><b>${e.title}</b><div class="sm">${e.text}</div></div>`).join('') }); };
const order = e => rank(e) == 0 ? 0 : e.k == 'news' ? 1 : e.k == 'summon' ? 2 : 3;
// A power can enter a war against the player by way of a treaty or as somebody's vassal. Nobody should find that out from the map.
const foes = () => G.enemies(me()).filter(G.isP), know = n => { const s = S(); (s.foe ??= foes()).includes(n) || s.foe.push(n); };
const declare0 = G.declare, answer0 = G.answerCall; // wars of the player's own choice are no surprise
G.declare = (a, b, ...r) => { if (a == me()) know(b); return declare0(a, b, ...r); }; G.answerCall = (x, v, agg, yes) => { if (x == me() && yes) know(agg); return answer0(x, v, agg, yes); };
const joined = () => { const s = S(), F = foes(), L = s.foe ? F.filter(n => !s.foe.includes(n) && !s.q.some(e => e.k == 'attacked' && e.by == n)) : []; s.foe = F; if (!L.length || s.over) return;
  const why = n => { const b = G.boss(n), o = F.find(x => x != n && G.allied(n, x)); return b ? `${The(n)} is a vassal of ${the(b)} and follows it.` : o ? `${The(n)} is allied with ${the(o)}.` : `${The(n)} has taken your enemy’s side.`; };
  G.stop({ k: 'news', title: L.length > 1 ? `${L.length} powers join the war against you` : `${The(L[0])} joins the war against you`, text: L.map(why).join(' '), who: L, bad: 1 }); };
const day0 = (d => () => { const r = d(); joined(); return r; })(G.day); G.day = () => {
  const s = S(); if (s.q.length || s.calm === 0 && !(s.mail || []).length) return day0(); // somebody is already being asked
  const held = s.mail || [], came = new Map(held.map(([e, d]) => [e, d])); s.q = held.map(x => x[0]); s.mail = []; const r = day0(); if (s.over) { s.mail = []; return r; }
  const L = s.q.map(e => [e, came.get(e) ?? s.day]), lim = WAIT[G.pace()];
  const go = s.calm === 0 || L.some(([e, d]) => { const k = rank(e); return !k || s.day - d >= (k == 1 ? SHORT : lim); });
  if (go && s.calm !== 0) { // the urgent ones, and of the small ones the oldest few. The others wait for the next batch
    const now = L.filter(x => !rank(x[0])), small = L.filter(x => rank(x[0]) && (!came.has(x[0]) || fresh(x[0]))).sort((a, b) => a[1] - b[1]), rest = s.day - (s.ml0 ?? -9e9) < (REST[G.pace()] || 0) * (s.msp || 1);
    const paper = small.filter(x => x[0].k == 'news'), ask = small.filter(x => x[0].k != 'news'), room = rest ? 0 : Math.max(FEW, Math.ceil(ask.length / 3)) - (paper.length ? 1 : 0), take = rest ? [] : [...paper, ...ask.slice(0, room)];
    s.mail = small.filter(x => !take.includes(x)); if (take.length) s.ml0 = s.day; if (!now.length && !take.length) { s.q = []; return r; } L.length = 0; L.push(...now, ...take); }
  if (go) s.q = digest(L.map(x => x[0]).filter(e => !came.has(e) || fresh(e))).map((e, i) => [order(e), i, e]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); else { s.q = []; s.mail = L; }
  return r; };
return { WAIT, SHORT, REST, rank, fresh, digest };
})();
