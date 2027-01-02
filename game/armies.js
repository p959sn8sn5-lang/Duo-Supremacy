// Armies with a story. Troops in one region that win a battle become an army with a name. It travels with them, learns, earns medals, and can be lost for good.
// An army is a name for troops that are there anyway: it adds nothing to the numbers in S.r[..].st, only a bonus to how they fight. Commanders (command.js) stand beside it.
// Rules only, the screens are in armsview.js. Saved in S.ar. Own dice.
'use strict';
// lv: experience for each rank. per, medal: bonus for each rank and medal (at most `most` medals count). most/max: how many armies the player and the others can have.
// size: the most troops one army can hold, or a share of all ground troops if that is more. born: troops needed to start one. end: with fewer than this left after a defeat, it is gone.
globalThis.ARULE = { lv: [0, 3, 8, 17, 32], names: ['Untested', 'Tested', 'Veteran', 'Elite', 'Legendary'], per: .03, medal: .01, most: 5, mine: 8, others: 4, size: 10, share: .25, born: 4, found: 3, end: 3, bleed: .3, star: 1.25, fallen: 10 };
// Medals: [name, what it is given for, colour, colour]
globalThis.MEDALS = {
  h: ['Stone wall', 'Held against larger numbers', '#9aa7ad', '#4f6068'], o: ['Against the odds', 'Won an attack with fewer troops', '#c9553f', '#f3d9a0'], c: ['Gates of the capital', 'Took the capital of a great power', '#8c2f3e', '#f0b85a'],
  s: ['First ashore', 'Won a landing from the sea', '#3f7fa8', '#e8f1f4'], r: ['High ground', 'Won in mountains or jungle', '#4c7a4a', '#d8cfa4'], w: ['Winter march', 'Won a battle in deep winter', '#dfe9ee', '#6fa3c4'],
  i: ['Still standing', 'Won after losing half its strength', '#5a2c33', '#c9ced0'], l: ['Liberators', 'Won back a home region', '#6a9a5b', '#f4f1e4'], b: ['Captured banner', 'Destroyed a named enemy army', '#7a5aa0', '#f0b85a'],
  t: ['Ten victories', 'Won ten battles', '#b98a45', '#3b2c18'], u: ['Twenty-five victories', 'Won twenty-five battles', '#f0c35a', '#6b2f22'], y: ['Old guard', 'Served for ten years', '#35505c', '#f0b85a'],
};
const ARNAMES = 'Lions,Wolves,Ravens,Bears,Hawks,Boars,Shields,Hammers,Lances,Anvils,Foxes,Bulls,Torches,Wardens,Serpents,Eagles,Hounds,Thunderers,Oaks,Storms'.split(',');
G.am = (() => {
const { RM, N, clamp, sum, rn, isP, alive, ground, the, The } = G, S = () => G.S, me = () => G.S.me, R = ARULE;
const D = () => S().ar ||= { rs: ((S().seed0 || S().seed || 7) ^ 0x3c6ef372) | 0, u: 0, l: [], p: [] }, roll = () => { const s = D(); s.rs = s.rs + 0x6D2B79F5 | 0; let t = s.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(roll() * a.length)];
// By country, because every guess about a battle asks.
let idx = null, was = null; const bump = () => { idx = null; }, of = n => { const s = S(); if (!s.ar) return []; if (!idx || was !== s) { was = s; idx = {}; for (const a of s.ar.l) (idx[a.n] ||= []).push(a); } return idx[n] || []; }, get = i => S().ar && S().ar.l.find(a => a.i == i);
const rank = a => { let k = 0; while (k < 4 && a.x >= R.lv[k + 1]) k++; return k; }, bonus = a => R.per * rank(a) + R.medal * Math.min(R.most, a.m.length), title = a => R.names[rank(a)];
const size = n => Math.max(R.size, Math.ceil(R.share * (G.count(n, 0) + G.count(n, 1) + G.count(n, 2)))), troops = (id, n) => ground(S().r[id] && S().r[id].st[n]), at = (id, n) => of(n).filter(a => a.at == id), full = n => of(n).length >= (n == me() ? R.mine : R.others), can = n => isP(n) || n == me();
// How much better troops fight because of the armies among them. q: an attacking group { u, from }, or nothing for the defenders of the region.
const mul = (n, id, q) => { const l = of(n); if (!l.length) return 1; const t = q ? ground(q.u) : troops(id, n); if (!t) return 1; let v = 0, left = t; for (const a of l) { if (left <= 0) break; if (q ? !(a.b == id && a.f == q.from || !a.b && a.at && a.at == q.from) : a.at != id) continue; const k = Math.min(left, a.u); v += bonus(a) * k; left -= k; } return 1 + v / t; };
const best = (n, id, att) => of(n).filter(a => att ? a.b == id : a.at == id).sort((a, b) => b.x - a.x)[0];
// ---------- names ----------
const clean = s => String(s || '').replace(/[<>&"'`\\:]/g, c => c == "'" ? '’' : '').replace(/\s+/g, ' ').trim().slice(0, 28);
const name = (n, id) => { const used = new Set(of(n).map(a => a.nm.split(' ')[0]).concat(D().p.filter(p => p.n == n).map(p => p.nm.split(' ')[0]))), f = ARNAMES.filter(x => !used.has(x)); return `${pick(f.length ? f : ARNAMES)} of ${rn(id)}`; };
const make = (n, id, nm, x = 0) => { const a = { i: ++D().u, n, nm: clean(nm) || name(n, id), at: id, h: id, d: S().day, u: Math.min(size(n), troops(id, n)), x, w: 0, k: 0, m: [] }; D().l.push(a); bump(); return a; };
// The player gives troops in a region a name before they have earned one.
const canFound = (n, id) => !full(n) && !at(id, n).length && !S().bat[id] && troops(id, n) >= R.found, found = (n, id, nm) => { if (!canFound(n, id)) return null; const a = make(n, id, nm); a.y = 1; return a; };
// ---------- where they are ----------
// Armies in one region share the troops there, the most experienced first. If nobody is left for one of them, it joins the older one.
const share = (id, n) => { const l = at(id, n).sort((a, b) => b.x - a.x); if (!l.length) return; const c = size(n), t = troops(id, n); let left = t; for (let i = 0; i < l.length; i++) { const a = l[i], k = Math.min(c, i < l.length - 1 ? Math.max(left - (l.length - 1 - i) * R.end, R.end) : left, left); if (i && k < R.end) { const o = l[0]; gone(a, 'joined', { to: o }); continue; } a.u = Math.max(0, k); left -= a.u; } };
const place = (a, id) => { delete a.b; delete a.f; delete a.v; a.at = id; };
const lost = a => { let b = null, bd = 1e9; const from = a.at || a.f || a.h; for (const r of MAP.R) if (troops(r.id, a.n) >= 1 && !S().bat[r.id]) { const d = RM[from] ? G.dist(from, r.id) + (troops(r.id, a.n) < R.end ? 4000 : 0) : 0; if (d < bd) bd = d, b = r.id; } return b; };
// sim.js: troops leave a region. An army goes along if most of the troops there do.
const go = m => { const l = at(m.p[0], m.n); if (!l.length) return; const stay = troops(m.p[0], m.n); let left = ground(m.u); if (!left || left < stay) return; for (const a of l.sort((a, b) => b.x - a.x)) { if (left < Math.min(a.u, R.end)) break; delete a.at; a.v = m.id; a.u = Math.min(a.u, left); left -= a.u; } };
const going = (n, id, u) => { const l = at(id, n), t = ground(u); return t && t >= troops(id, n) - t ? l : []; };
// sim.js: a journey has come to an end, or to its next stop.
const came = m => { const l = of(m.n).filter(a => a.v == m.id); if (!l.length || S().mv.includes(m)) return; const to = m.p[m.i + 1], from = m.p[m.i]; if (!ground(m.u)) { for (const a of l) gone(a, 'sunk', { at: to || from }); return; }
  const B = to && S().bat[to]; if (B && B.att.some(q => q.n == m.n && q.from == from && q.u == m.u)) { for (const a of l) { delete a.v; delete a.at; a.b = to; a.f = from; } return; }
  for (const a of l) { const id = to ? G.access(m.n, S().r[from].c) ? from : lost({ ...a, at: from }) : from; if (id) place(a, id); else gone(a, 'joined', {}); } share(l[0].at, m.n); };
// ---------- battles ----------
const award = (a, k) => { if (a.m.includes(k)) return; a.m.push(k); if (a.n == me()) G.news(`${a.nm} earned the medal “${MEDALS[k][0]}”.`, 'good', [a.n]); };
const learn = (a, v) => { const k = rank(a); a.x = Math.round((a.x + v) * 100) / 100; const j = rank(a); if (j > k && a.n == me()) { G.news(j == 4 ? `${a.nm} became a legend.` : `${a.nm} now ranks as ${title(a).toLowerCase()}.`, 'good', [a.n]); } if (j > k && j == 4) G.story(`${a.nm}, an army of ${the(a.n)}, became a legend.`); };
const snap = (a, why, o) => ({ n: a.n, nm: a.nm, h: a.h, d: a.d, e: S().day, w: a.w, k: a.k, x: a.x, m: a.m.slice(), why, ...(o.at ? { at: o.at } : {}), ...(o.by ? { by: o.by } : {}) });
const tale = p => { const y = G.yn(p.d), who = p.by && N(p.by) ? ` against ${the(p.by)}` : '', at = p.at && RM[p.at] ? p.at : null; return `They first stood together in ${RM[p.h] ? rn(p.h) : 'a lost land'} in ${y}, fought ${p.k} ${p.k == 1 ? 'battle' : 'battles'} and won ${p.w}. ${{ fell: `They fell ${at ? 'in ' + rn(at) : 'in battle'}${who}.`, trapped: `They were surrounded ${at ? 'in ' + rn(at) : ''}${who}, with no way out.`, sunk: `Their ships were sunk on the way${at ? ' to ' + rn(at) : ''}.` }[p.why] || ''}`; };
const gone = (a, why, o = {}) => { const s = D(); s.l = s.l.filter(x => x != a); bump(); const mine = a.n == me();
  if (why == 'joined') { if (o.to) { o.to.x = Math.max(o.to.x, a.x); for (const k of a.m) if (!o.to.m.includes(k)) o.to.m.push(k); if (mine) G.news(`What is left of ${a.nm} joined ${o.to.nm}.`, '', [a.n]); } return; }
  const p = snap(a, why, o), big = rank(a) >= 1 || a.m.length > 1 || a.y; if (mine || rank(a) > 1) { s.p.push(p); const l = s.p.filter(x => x.n == a.n), top = mine ? R.fallen : 1; if (l.length > top) s.p.splice(s.p.indexOf(l.sort((x, y) => x.x - y.x)[0]), 1); }
  if (mine) { if (big && !S().over) G.stop({ k: 'news', title: `Lost: ${a.nm}`, text: `${tale(p)} New troops can take their place on the map, but not what these had learned.`, who: [a.n, ...(o.by && isP(o.by) ? [o.by] : [])], bad: 1, ar: 1 }); else G.news(`You lost ${a.nm}. ${tale(p)}`, 'bad', [a.n]); } else if (o.by == me()) G.news(`You destroyed ${a.nm}, ${/^[AEIOU]/.test(title(a)) ? 'an' : 'a'} ${title(a).toLowerCase()} army of ${the(a.n)}.`, 'good', [a.n]);
  if (rank(a) > 1) G.story(`${The(a.n)} lost an army with a name: ${a.nm}. ${tale(p)}`); };
// sim.js calls this after every land battle, when the troops have moved on already. own: who held the region before.
const ended = (id, won, B, own) => { const A = [...new Set(B.att.map(a => a.n))]; if (!B.fought && !of(own).length && !A.some(n => of(n).length)) return; if (!N(own) && own != 'XEN') return;
  const foe = B.an || A[0], la = B.la || 0, ld = B.ld || 0, keep = (x, l) => x ? clamp((x - l) / x, 0, 1) : 1, ra = keep(B.a0, la), rd = keep(B.d0, ld), big = clamp((la + ld) / 5, 0, 1), ter = RM[id].t, sea = B.att.some(a => a.sea), cold = !!(G.we && G.we.frost(id)), back = S().r[id].o, dead = [];
  const one = (a, win, r, dealt, role, to, trap) => { const u0 = a.u; a.u = Math.round(u0 * r); if (!B.fought) { if (to) place(a, to); else gone(a, 'trapped', { at: id, by: role == 'a' ? own : foe }); return; }
    a.k++; if (win) a.w++; if (!win && (trap || a.u < R.end)) { dead.push(a); gone(a, trap ? 'trapped' : 'fell', { at: id, by: role == 'a' ? own : foe }); return; } if (to) place(a, to); else { gone(a, 'joined', {}); return; }
    const c = G.cm && G.cm.lead(a.n, role == 'a' && !win ? a.at : id, role), v = (clamp(dealt * .35, .4, 3) + (win ? .6 * big : 0)) * (c && c.lv > 2 ? R.star : 1); a.x *= 1 - R.bleed * (1 - r); learn(a, v); if (!win || big < .4) return;
    if (role == 'd' && B.a0 > B.d0 * 1.2) award(a, 'h'); if (role == 'a') { if (B.a0 < B.d0 * .95) award(a, 'o'); if (isP(own) && POWERS[own].cap == id) award(a, 'c'); if (a.sea0) award(a, 's'); if (G.isCore(id, a.n)) award(a, 'l'); } if (/mountain|jungle/.test(ter)) award(a, 'r'); if (cold) award(a, 'w'); if (r < .5) award(a, 'i'); if (a.w >= 10) award(a, 't'); if (a.w >= 25) award(a, 'u'); };
  const tell = a => { a.sea0 = B.att.some(q => q.n == a.n && q.from == a.f && q.sea); return a; };
  // the losing side first, so that the winners know whose banner they took
  const AT = () => { for (const n of A) for (const a of of(n).filter(a => a.b == id)) { const f = a.f, t = won ? id : f && G.access(n, S().r[f].c) ? f : lost(a); tell(a); one(a, won, ra, ld, 'a', t, 0); delete a.sea0; } };
  const DF = () => { for (const n of new Set([own, ...Object.keys(N(own) || own == 'XEN' ? S().n : {})])) { if (A.includes(n)) continue; const l = of(n).filter(a => a.at == id); if (!l.length || n != own && !A.some(x => G.atWar(x, n))) continue; let to = id; if (won) { to = null; let s = -1; for (const b of G.adj(id)) if (G.access(n, S().r[b].c) && !S().bat[b]) { const v = (G.bySea(id, b) ? 0 : 5) + troops(b, n); if (troops(b, n) && v > s) s = v, to = b; } } for (const a of l) one(a, !won, rd, la, 'd', to, won && !to); } };
  won ? (DF(), AT()) : (AT(), DF());
  for (const a of dead) for (const n of a.n == own ? A : [own]) { const b = of(n).filter(x => x.at == id).sort((x, y) => y.x - x.x)[0]; if (b) award(b, 'b'); }
  // troops without a name earn one with their first real victory
  const win = won ? S().r[id].c == A[0] || A.includes(S().r[id].c) ? A[0] : null : own; if (win && B.fought && la + ld >= 2.5 && N(win) && can(win) && alive(win) && !full(win) && !at(id, win).length && troops(id, win) >= R.born) { const a = make(win, id, '', clamp((won ? ld : la) * .35, .2, 3)); a.w = a.k = 1; if (win == me()) G.news(`Your troops in ${rn(id)} have earned a name: ${a.nm}.`, 'good', [win]); }
  share(id, own); for (const n of A) share(id, n); };
// ---------- time ----------
const tick = () => { const s = S(); if (!s.ar || s.day % 5 != 2) return; const seen = new Set();
  for (const a of s.ar.l.slice()) { if (!alive(a.n)) { s.ar.l = s.ar.l.filter(x => x != a); bump(); continue; }
    if (a.v && !s.mv.some(m => m.id == a.v) || a.b && !(s.bat[a.b] && s.bat[a.b].att.some(q => q.n == a.n)) || a.at && !s.bat[a.at] && (!troops(a.at, a.n) || !RM[a.at]) || !a.v && !a.b && !a.at) { const id = lost(a); if (id) place(a, id); else if (!s.mv.some(m => m.n == a.n)) { gone(a, 'joined', {}); continue; } } // moved by a treaty, a storm or a new border
    if (a.at && !s.bat[a.at]) seen.add(a.at + '|' + a.n); if (s.day - a.d > 3650 && a.k > 2) award(a, 'y'); }
  for (const k of seen) share(...k.split('|')); };
const rename = (a, nm) => { const c = clean(nm); if (c) { a.nm = c; a.y = 1; } return a.nm; };
// What the map writes beside the number of troops.
const mark = (id, n) => { const l = of(n); let b = 0; for (const a of l) if (a.at == id || a.b == id) b = Math.max(b, 1 + rank(a)); return b > 2 ? '★' : ''; };
(G.drops ||= []).push(bump); // mindview.js: the world changed without the rules being called
return { D, of, get, rank, title, bonus, mul, best, at, size, full, canFound, found, make, go, going, came, ended, tick, rename, tale, clean, name, mark, bump, award };
})();
