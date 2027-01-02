// Civil wars. A great power breaks in two on the map; a small country fights it out inside its borders. Every other power may pick a side.
// Rules and words only. Pictures and screens are in crisisview.js. Everything is saved in S.cw.
'use strict';
G.cw = (() => {
const { N, RM, rnd, pick, clamp, sum, isP, the, The, rn, nm, regs, powers, alive, boss, atWar } = G, S = () => G.S, me = () => G.S.me, C = () => G.S.cw, HI = G.hi, POL = G.pol, yr = () => G.year();
/* flip: chance that a new path which changes the government of a great power ends in a civil war. turn: chance that a revolution does. small: the same in a small country.
   rest: days before the same country can break apart again. most: wars of each kind at once. weary: days until the weaker side starts to melt away. split: days until the country can stay divided.
   lines: days before the first attack. pause: rest after taking a region, so that help from abroad has time to matter. */
const RATE = { real: { flip: .25, turn: .5, small: .3 }, mixed: { flip: .35, turn: .65, small: .4 }, wild: { flip: .7, turn: .85, small: .5 } }, NUM = { rest: 3600, most: 2, weary: 540, split: 1000, guns: 12, call: 15, end: .14, lines: 50, pause: 32 };
const rate = () => RATE[G.alt ? G.alt.mood() : 'mixed'] || RATE.mixed;
const fill = s => { tags(); if (!s.cw) s.cw = { w: [], done: {}, plot: [], ask: -999, names: {}, spa: s.day < 190 ? 1 : 0 }; for (const n of G.PID) if (G.ru) G.ru.WHO[tag(n)] = G.ru.WHO[n]; return s; };

// ---------- the other side as a country ----------
// Each great power has one spare country, 'xGER' and so on. It can be looked up by name but is in no list until it is alive.
const tag = n => 'x' + n, T36 = {}, tags = () => { for (const n of G.PID) if (!T36[tag(n)]) { T36[tag(n)] = n; Object.defineProperty(NEWN, tag(n), { enumerable: false, get: () => [S() && C() && C().names[tag(n)] || 'Rebels', [], 'aut'] }); } }; tags();
{ const old = globalThis.ARTICLE; globalThis.ARTICLE = n => T36[n] ? true : old ? old(n) : null; }
const of = t => T36[t] || null, foe = (n, c) => T36[c] == n || T36[n] == c, ADJ1 = { dem: 'democratic', com: 'communist', fas: 'fascist', aut: 'army', mon: 'royalist' }, ADJ = new Proxy(ADJ1, { get: (o, g) => G.age() < 5 ? OLDGOVS[g] && OLDGOVS[g][1] : o[g] }); // old words before 1936
const title = (n, g) => `${POWERS[n].adj} ${{ dem: 'Free State', com: 'People’s Republic', fas: 'National State', aut: 'Military Council', mon: 'Kingdom' }[g]}`;
const color = t => { const n = T36[t]; if (!n || !S() || !S().n[t]) return null; return { dem: '#6f9fd8', com: '#c8525c', fas: '#a87a48', aut: '#a3a768', mon: '#a383cc' }[POL.gov(t)]; };
const war = n => C() ? C().w.find(w => w.n == n || w.map && tag(w.n) == n) : null, reb = t => !!(T36[t] && C() && war(t));

// ---------- small helpers ----------
const inf = (n, v) => N(n).inf = clamp(N(n).inf + v, 0, 150), sta = (n, v) => N(n).sta = clamp(N(n).sta + v, 5, 100), pts = (n, v) => { S().sm.p[n] = (S().sm.p[n] || 0) + v; }, chance = p => rnd() < p, join = a => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const like = (a, b, v) => { if (a == b || !alive(a) || !alive(b)) return; if (!isP(a)) return G.mn.warm(a, b, v); G.addOp(a, b, v); N(a).base[b] = clamp((N(a).base[b] || 0) + v * .5, -90, 90); };
const say = (t, k, who) => { G.news(t, k, who); G.story(t); }, tell = (art, title, text, who = []) => G.stop({ k: 'news', title, text, who, art }), ask = (id, c) => G.stop({ k: 'event', id: 'cw_' + id, c });
const top = n => POL.GK.filter(g => g != POL.gov(n)).sort((a, b) => N(n).sup[b] - N(n).sup[a])[0], wt = id => RM[id].ind + RM[id].mp * .3, gname = g => GOVS[g].adj;
// Names of the two sides. 0 is the side the country itself plays, 1 the other one.
const side = (w, k) => !w.map ? k ? `the ${ADJ[w.g]} rebels` : `the ${ADJ[w.old]} government` : k ? the(tag(w.n)) : w.swap ? `the ${ADJ[POL.gov(w.n)]} rebels` : `the ${ADJ[POL.gov(w.n)]} government`, Side = (w, k) => { const t = side(w, k); return t[0].toUpperCase() + t.slice(1); };
const sgov = (w, k) => w.map ? POL.gov(k ? tag(w.n) : w.n) : k ? w.g : w.old;

// ---------- can it happen ----------
const quiet = n => alive(n) && !boss(n) && !war(n) && S().day - (C().done[n] ?? -9e9) > NUM.rest && S().day > 150 && !G.enemies(n).some(e => isP(e) || e == 'XEN');
const home = n => POWERS[n].core.filter(id => S().r[id].c == n && S().r[id].o == n);
const can = (n, g) => { if (!quiet(n) || !g || N(n).sup[g] < 18) return false; const l = C().w.filter(w => !!w.map == isP(n)).length; if (l >= NUM.most && n != me()) return false; if (!isP(n)) return true; const h = home(n); return h.length > 1 && h.includes(POWERS[n].cap) && !alive(tag(n)) && !h.some(id => S().bat[id]); };
// Who holds what: starts far from the capital and grows over land until the rebels have their share.
const carve = (n, share) => { const h = home(n), cap = POWERS[n].cap, all = sum(h.map(wt)), rest = h.filter(id => id != cap); let k = rnd() * sum(rest.map(id => .3 + wt(id))), seed = rest[0]; for (const id of rest) if ((k -= .3 + wt(id)) <= 0) { seed = id; break; }
  const got = [seed]; let v = wt(seed); while (v < all * share) { const l = rest.filter(id => !got.includes(id) && v + wt(id) < all * .62).map(id => [id, (got.some(a => RM[a].n.includes(id)) ? 0 : 5000) + G.dist(seed, id) - G.dist(cap, id) * .5]).sort((a, b) => a[1] - b[1])[0]; if (!l) break; got.push(l[0]); v += wt(l[0]); }
  for (let i = 0; i < 3; i++) for (const r of MAP.R) if (!got.includes(r.id) && !h.includes(r.id) && S().r[r.id].c == n && S().r[r.id].o == n && POL.origin(r.id) == n && !S().bat[r.id]) { const a = r.n.filter(x => got.includes(x)), b = r.n.filter(x => !got.includes(x) && S().r[x].c == n); if (a.length && a.length >= b.length) got.push(r.id); } return got; };

// ---------- it begins ----------
const start = (n, g, why = '') => {
  if (!can(n, g)) return null; const s = S(), old = POL.gov(n), K = N(n), w = { n, g, old, d: s.day, sup: {}, map: isP(n) ? 1 : 0, b: 50, why }; C().w.push(w); K.cr = s.day + 2500;
  if (!w.map) { w.b = clamp(50 + (K.sup[old] - K.sup[g]) * .25, 38, 62); K.sta = Math.min(K.sta, 30); say(`Civil war broke out in ${the(n)}. The ${ADJ[g]} side wants to throw out the ${gname(old)} government.`, 'war', [n]); }
  else {
    const t = tag(n), sh = clamp(.28 + .34 * K.sup[g] / (K.sup[g] + K.sup[old]), .3, .47), got = carve(n, sh), h = home(n), foot = sum(got.filter(id => h.includes(id)).map(wt)) / sum(h.map(wt)); w.W = [...new Set([...POWERS[n].core.filter(id => s.r[id].c == n), ...got])]; C().names[t] = title(n, g);
    s.n[t] = { alive: 1, loy: {}, pup: null, gov: g, sup: {}, sta: 50, by: n, pr: 0, navy: 0, cr: s.day + 9e5 }; for (const x of POL.GK) s.n[t].sup[x] = x == g ? 64 : 9; s.n[t].r = G.ru.make(t);
    // The army splits: troops in rebel land change sides, then units move over until each side has its share.
    for (const id of got) { const R = s.r[id]; R.c = R.o = t; if (R.st[n]) { R.st[t] = R.st[n]; delete R.st[n]; } delete R.hg; }
    const want = clamp((foot + sh) / 2, .3, .5), cnt = (x, i) => sum(MAP.R.map(r => (s.r[r.id].st[x] || [0, 0, 0, 0])[i])); for (let i = 0; i < 4; i++) { const all = cnt(n, i) + cnt(t, i); let k = Math.round(all * want) - cnt(t, i); const a = k > 0 ? n : t, b = k > 0 ? t : n, to = (b == t ? got : w.W.filter(id => !got.includes(id))).filter(id => s.r[id].c == b); if (!to.length) continue; const from = MAP.R.map(r => r.id).filter(id => s.r[id].c == a && (s.r[id].st[a] || [])[i] > 0 && !s.bat[id]).sort((x, y) => s.r[y].st[a][i] - s.r[x].st[a][i]); k = Math.abs(k); let j = 0; for (let q = 0; k > 0 && from.length && q < 2000; q++) { const f = from[q % from.length]; if (s.r[f].st[a][i] > 0) { s.r[f].st[a][i]--; G.st(to[j++ % to.length], b)[i]++; k--; } else if (from.every(x => !s.r[x].st[a][i])) break; } }
    for (const id of got) if (!G.ground(G.st(id, t))) G.st(id, t)[0] = 1; K.mp *= 1 - want; if (K.mus && s.r[K.mus].c != n) K.mus = G.bestMuster(n); K.sta = clamp(Math.min(K.sta, 42), 25, 100); K.cq = [];
    for (const id of w.W) { const c = s.r[id].c; G.st(id, c)[0] += id == POWERS[n].cap ? 3 : 2; s.r[id].rs = { n: c, d: s.day + NUM.lines }; } // volunteers on both sides, and weeks of digging in
    G.addWar(n, t); s.warDay = s.day; G.tidy(); G.tension(4, `Civil war in ${the(n)}`); G.su.fresh(); say(`Civil war in ${the(n)}. ${The(t)} holds ${join(got.filter(id => h.includes(id)).map(rn))}.`, 'war', [n]);
  }
  if (n == me()) ask('side', { n }); else if (!boss(me())) { const near = w.map || POL.leans(n) == me() || POL.size(n) > 1 || G.reach(me(), n) || Object.keys(G.mn.str(n, me())).length; if (near && (w.map || s.day - C().ask > 400) && s.q.length < 4) { if (!w.map) C().ask = s.day; ask('out', { n }); } }
  return w; };

// ---------- helping a side ----------
// The player joins the other side of their own country: the two sides trade places on the map.
const swap = w => { const s = S(), n = w.n, t = tag(n), g = POL.gov(t), old = POL.gov(n); for (const id of w.W) { const R = s.r[id], a = R.st[n], b = R.st[t]; if (R.c == n) R.c = R.o = t; else if (R.c == t) R.c = R.o = n; delete R.st[n]; delete R.st[t]; if (a) R.st[t] = a; if (b) R.st[n] = b; } setGov0(n, g, ' on one side of a civil war'); N(t).gov = old; for (const x of POL.GK) N(t).sup[x] = x == old ? 64 : 9; N(t).r = G.ru.make(t); C().names[t] = title(n, old); w.swap = 1; N(n).mus = G.bestMuster(n); N(n).sta = 48; N(n).cr = s.day + 2500; G.tidy(); G.su.fresh(); };
const help = (w, p, k) => { const f = !w.sup[p]; if (f) { w.sup[p] = { s: k, x: 0, d: -99 }; for (const q in w.sup) if (q != p) { const v = w.sup[q].s == k ? 4 : -7; like(q, p, v); like(p, q, v); } if (w.map) like(w.n, p, k ? -28 : 14); G.tension(w.map ? 1 : .5, 'Weapons for a civil war'); } return w.sup[p]; };
// Weapons for one side: units on the map, or a push on the scale inside a small country.
const arm = (w, k, v = 1) => { const n = k ? tag(w.n) : w.n; if (!w.map) { w.b = clamp(w.b + (k ? -4.5 : 4.5) * v, 0, 100); return; } G.alt.addUnits(n, [Math.round(2 * v), 0, Math.round(v), 0]); };
const aid = (p, w, how) => { const h = w.sup[p]; if (!h) return false; if (how == 'guns') { if (N(p).inf < NUM.guns || S().day - h.d < 25) return false; inf(p, -NUM.guns); arm(w, h.s); h.d = S().day; h.x += 1; } else { const u = N(p).mus && S().r[N(p).mus].st[p]; if (!u || u[0] < 4) return false; u[0] -= 3; w.map ? G.alt.addUnits(h.s ? tag(w.n) : w.n, [3, 0, 0, 0]) : arm(w, h.s, 1.2); h.x += 1.5; } return true; };
const back = (p, w, k) => { help(w, p, k); const t = `${The(p)} backs ${side(w, k)} in ${the(w.n)}.`; G.news(t, k && w.n == me() ? 'bad' : w.n == me() ? 'good' : '', [p, w.n]); };
// What a power thinks of each side.
const taste = (p, w) => { const f = k => POL.aff(POL.gov(p), sgov(w, k)) * 1.5, o = w.map ? G.op(p, w.n) * .25 : ((N(w.n).loy[p] || 0) * .15); return f(0) - f(1) + o + (G.allied(p, w.n) ? 14 : 0); };
const others = w => powers().filter(p => p != me() && p != w.n && !boss(p) && !atWar(p, w.n));
const beg = (n, w) => { if (N(n).inf < NUM.call) return null; inf(n, -NUM.call); w.beg = S().day; const l = []; for (const p of others(w)) if (!w.sup[p] && taste(p, w) > 0 && chance(clamp(.3 + taste(p, w) / 50, .1, .9))) { back(p, w, 0); arm(w, 0); w.sup[p].x++; l.push(the(p)); } return l; };

// ---------- how it goes ----------
const held = w => { const h = w.W.filter(id => G.isCore(id, w.n)), all = sum(h.map(wt)) || 1, a = sum(h.filter(id => S().r[id].c == w.n).map(wt)) / all, b = sum(h.filter(id => S().r[id].c == tag(w.n)).map(wt)) / all; return [a, b]; };
// How the war stands, 0 to 1, from the view of the country's own side.
const score = w => { if (!w.map) return w.b / 100; const [a, b] = held(w), x = G.mil(w.n) + 15, y = G.mil(tag(w.n)) + 15; return clamp((a / (a + b || 1)) * .5 + x / (x + y) * .5, 0, 1); };
const lost = (w, k) => { const n = k ? tag(w.n) : w.n, h = held(w); return !alive(n) || !regs(n).length || h[k] < NUM.end || h[k] < .27 && G.mil(n) < G.mil(k ? w.n : tag(w.n)) * .12; };
const drop = w => { C().w = C().w.filter(x => x != w); C().done[w.n] = S().day; if (G.S.od) S().od.m = S().od.m.filter(m => m.cw != w.n); };
const merge = w => { const s = S(), n = w.n, t = tag(n); for (const r of MAP.R) { const R = s.r[r.id], u = R.st[t]; if (u) { delete R.st[t]; const to = R.c == t || G.access(n, R.c) ? r.id : null; if (to) u.forEach((x, i) => G.st(to, n)[i] += Math.round(x * .6)); } if (R.c == t || R.o == t && w.W.includes(r.id) && G.allied(n, R.c)) R.c = n; if (R.o == t) R.o = R.c; } s.mv = s.mv.filter(m => m.n != t); if (alive(t)) G.kill(t); for (const id in s.bat) { const B = s.bat[id]; B.att = B.att.filter(a => a.n != t); if (!B.att.length) delete s.bat[id]; } G.tidy(); N(n).mus = G.bestMuster(n); G.su.fresh(); };
const thank = (w, k) => { for (const p in w.sup) { if (!alive(p)) continue; const h = w.sup[p], won = h.s == k; if (w.map) { like(w.n, p, won ? 30 : -22); G.addTr(w.n, p, won ? 14 : -10); } else { N(w.n).loy[p] = won ? clamp((N(w.n).loy[p] || 0) + 32 + h.x * 4, 0, 90) : 0; } if (won) pts(p, w.map ? 3 : 1.5); } };
const finish = (w, k) => { // side k wins: 0 the country's own side, 1 the other
  const n = w.n, s = S(), name = Side(w, k), g = sgov(w, k), mine = n == me(), months = Math.round((s.day - w.d) / 30.4), had = w.sup[me()]; drop(w); if (!alive(n)) return; if (w.map) merge(w); if (w.dy && G.dy) G.dy.warEnd(w, k);
  if (g != POL.gov(n)) { setGov0(n, g, ' after a civil war'); const q = s.q[s.q.length - 1]; if (q && q.k == 'news' && /^New government/.test(q.title)) s.q.pop(); } N(n).sta = 46; N(n).cr = s.day + 2200; POL.shift(n, g, 14); thank(w, k); if (!w.map) { spain(w, k); for (const id of regs(n)) s.r[id].ind = Math.round(s.r[id].ind * 100) / 100; }
  const t = `The civil war in ${the(n)} is over ${months < 2 ? 'within weeks' : 'after ' + (months > 23 ? `${Math.round(months / 12)} years` : months + ' months')}. ${name} won.`; say(t, mine ? k ? 'bad' : 'good' : 'war', [n]);
  if (mine) { if (k) { N(n).inf = 0; ask('lost', { n, g }); } else { inf(n, 25); sta(n, 8); tell('calm', 'The war at home is over', `${t} Neighbours who shot at each other queue at the same bakery. It will take time. 25 influence, and your country is whole again.`, []); } }
  else if (w.map || had) tell('calm', `The war in ${the(n)} is over`, t + (had ? had.s == k ? w.map ? ' Your side won. The new rulers like and trust you more, and you get 3 political points.' : ` Your side won. It is now ${Math.round(N(n).loy[me()])}% loyal to you.` : ' You backed the losers, and the winners know it.' : ''), [n]); };
const divide = w => { const n = w.n, t = tag(n); drop(w); if (atWar(n, t)) peace0(n, t); N(t).cr = 0; N(t).sta = 60; N(n).sta = Math.max(N(n).sta, 46); for (const p in w.sup) if (alive(p)) { if (w.sup[p].s) { N(t).loy[p] = 50; } else like(n, p, 18); } if (n != me()) N(n).aims.push({ x: t, y: yr() + 5 + rnd() * 8, w: .4, how: 'war', off: false }); const x = `${The(n)} stays divided. ${The(t)} is now a country of its own.`; say(x, '', [n]); tell('calm', 'One country, two flags', x + ` The guns are quiet, and a fence goes up through gardens and streets.${n == me() ? ' You can take it back one day, by war or by winning it over.' : ''}`, [n]); };

// ---------- every day and every month ----------
const tick = () => { const c = C(); if (!c || !c.w.length) return; for (const w of c.w.slice()) { if (!w.map) continue; const n = w.n, t = tag(n); if (!alive(n)) { drop(w); N(t).cr = 0; continue; }
    for (const id of w.W) { const R = S().r[id]; if (R.o != R.c && (R.o == n && R.c == t || R.o == t && R.c == n)) { R.o = R.c; R.pr = 0; R.rs = { n: R.c, d: S().day + NUM.pause }; } }
    if (S().day % 3) continue; if (boss(n)) { finish(w, 0); continue; } if (alive(t) && !atWar(n, t)) { divide(w); continue; } if (lost(w, 1)) finish(w, 0); else if (lost(w, 0)) finish(w, 1); } };
// The other side builds units with its own factories, at the same rate as the country itself.
const build = w => { const t = tag(w.n), i0 = Math.max(.5, G.indOf(w.n)), r = clamp(G.output(w.n) / i0, .15, 2); w.pr = (w.pr || 0) + r * G.indOf(t) * .95; for (let k = 0; k < 8; k++) { const i = w.next ??= [0, 0, 0, 2, 0, 1, 2, 3][Math.floor(rnd() * 8)], c = G.cost(w.n, i); if (w.pr < c) break; w.pr -= c; w.next = null; const u = [0, 0, 0, 0]; u[i] = 1; G.alt.addUnits(t, u); } };
const melt = w => { const a = score(w), n = a < .5 ? w.n : tag(w.n), o = a < .5 ? tag(w.n) : w.n; for (const r of MAP.R) { const u = S().r[r.id].st[n]; if (!u || S().bat[r.id]) continue; for (let i = 0; i < 4; i++) if (u[i] && chance(Math.min(1, u[i] * .09))) { u[i]--; if (chance(.5)) { const g = [0, 0, 0, 0]; g[i] = 1; G.alt.addUnits(o, g); } } } };
const month = () => { const c = C(), s = S(); if (s.over) return;
  if (c.spa && s.day > 185) { c.spa = 0; if (chance(.92) && POL.gov('SPA') == 'dem') { const k = (s.hi.alt && s.hi.alt.sm.SPA) || {}; N('SPA').sup.aut = Math.max(N('SPA').sup.aut, 30); start('SPA', k.r == 0 ? 'com' : 'aut'); } }
  for (const w of c.w.slice()) { const n = w.n, mon = (s.day - w.d) / 30.4; if (!alive(n)) { drop(w); continue; }
    if (w.map) { build(w); if (s.day - w.d > NUM.weary) melt(w); const h = held(w); if (n != me() && s.day - w.d > NUM.split && h[0] > .28 && h[1] > .28 && chance(.12)) { divide(w); continue; } }
    else { if (boss(n)) { drop(w); continue; } if (POL.gov(n) == w.g) { finish(w, 1); continue; } if (POL.gov(n) != w.old) { drop(w); continue; }
      w.b = clamp(w.b + (rnd() - .5) * 10 + (w.b - 50) * .03, 0, 100); N(n).sta = Math.min(N(n).sta, 30); const k = s.hi.alt && s.hi.alt.sm[n]; if (k && !k.i && k.at) k.at = Math.max(k.at, yr() + .4); for (const id of regs(n)) { const R = s.r[id], u = R.st[n]; R.ind *= .988; if (u && u[0] > 1 && chance(.1)) u[0]--; }
      if (w.b >= 90 || w.b <= 10 || mon > 45 && Math.abs(w.b - 50) > 3) { finish(w, w.b < 50 ? 1 : 0); continue; } }
    for (const p of others(w)) { const h = w.sup[p], v = taste(p, w); if (!h) { if (Math.abs(v) > 7 && mon > .5 && (w.map || G.reach(p, n) || Math.abs(v) > 16) && N(p).inf > 14 && chance(.09 + Math.abs(v) * .006)) back(p, w, v > 0 ? 0 : 1); } else if (N(p).inf > NUM.guns + 8 && chance(w.map ? .4 : .28)) aid(p, w, 'guns'); } }
  // plots that a change of government left behind
  for (const p of c.plot.slice()) { if (s.day < p.d) continue; c.plot.splice(c.plot.indexOf(p), 1); if (POL.gov(p.n) == p.g || !can(p.n, p.g)) continue; if (p.n == me()) { if (!s.q.length) ask('plot', { n: p.n, g: p.g }); } else start(p.n, p.g, 'path'); }
  sign(); };
// Small signs on the map where a country fights itself.
const sign = () => { const o = S().od; if (!o) return; for (const w of C().w) { const id = w.map ? regs(tag(w.n))[0] : G.bestMuster(w.n); if (!id) continue; o.m = o.m.filter(m => m.cw != w.n); if (!o.m.some(m => m.id == id)) o.m.push({ k: 'civil', id, d: S().day, u: S().day + 40, cw: w.n }); } };
// Spain's own path in paths.js starts with this war, so the result decides where that path goes.
const spain = (w, k) => { const a = w.n == 'SPA' && S().hi.alt && S().hi.alt.sm; if (!a || (a.SPA || {}).i) return; a.SPA = k ? { r: w.g == 'com' ? 0 : 1, i: 1, d: S().day, at: 0 } : { r: -2 }; };

// ---------- where it comes from ----------
// A revolution in politics.js asks here first. True if it became a civil war.
const turn = (n, g) => C() && can(n, g) && N(n).sup[POL.gov(n)] > 16 && chance(isP(n) ? rate().turn : rate().small) && !!start(n, g);
// The player's own government is in danger. True if the country could break apart, and then the choice shows that.
const mine = g => { if (!C() || !can(me(), g)) return false; ask('brink', { n: me(), g }); return true; };
const setGov0 = POL.setGov; POL.setGov = (n, g, how = '') => { const old = POL.gov(n), v = N(n) && N(n).sup[old]; setGov0(n, g, how); if (!C() || POL.gov(n) == old || boss(n) || war(n) || !/^$|crowds won|own choice|coup/.test(how)) return; if (chance(clamp((isP(n) ? rate().flip : rate().small * .5) * clamp(v / 55, .4, 1.3), 0, .9))) C().plot.push({ n, g: old, d: S().day + 30 + Math.round(rnd() * 90) }); };
// Peace talks made by the world's clock do not end a civil war early.
const peace0 = G.peace; G.peace = (a, b, how) => { const w = foe(a, b) && war(a); if (w && a != me() && b != me() && alive(w.n) && alive(tag(w.n)) && S().day - w.d < NUM.split) return; peace0(a, b, how); };
// A region fell. Civil wars end by their own rules, not by surrender.
const fall = (n, by) => !!(C() && foe(n, by) && war(n));
const plotting = n => C() && C().plot.find(p => p.n == n), risk = n => { const g = top(n), k = N(n); return !can(n, g) || k.sta > 40 || k.sup[g] < 22 ? null : { g, v: k.sta < 30 ? 2 : 1 }; };

// ---------- choices ----------
const few = n => join(w0(n).W.filter(id => S().r[id].c == tag(n) && G.isCore(id, n)).map(rn)), w0 = n => war(n), count = n => sum([0, 1, 2, 3].map(i => G.count(n, i)));
const EV = {
  brink: { art: 'civil', show: c => ['Your country is coming apart', `${Math.round(N(c.n).sup[c.g])}% of the people want a ${gname(c.g)} state, and ${Math.round(N(c.n).sup[POL.gov(c.n)])}% still stand by you. Whole regiments have stopped answering the telephone.`, [['Give way', `You lead a new, ${gname(c.g)} government. No war.`], ['Share power', 'The anger cools. 6 stability.', 25], ['Refuse', 'The country breaks in two. You choose which side to lead.']]], do: (n, c, i) => { if (i == 0) { setGov0(n, c.g, ' after mass protests'); sta(n, 10); return 'You sign at midnight. By morning the barricades are flower beds.'; } if (i == 1) { POL.shift(n, POL.gov(n), 14); sta(n, 6); return 'Three of their people join your cabinet. Two of them turn out to be quite good.'; } return start(n, c.g) ? 'You put down the telephone. Outside, someone is already pulling up the paving stones.' : 'They waited for one more sign, and it never came.'; } },
  plot: { art: 'civil', show: c => ['Not everyone accepts the new state', `Generals and mayors loyal to the old ${gname(c.g)} government meet at night. Your police have a list of names, and it is long.`, [['Invite them to talk', '3 times in 4 they go home. Otherwise it is war.', 25], ['Arrest them tonight', 'Half the time that ends it. 8 stability lost either way.'], ['Let them come', 'Civil war. You see it coming, so you get 3 infantry and 1 artillery.']]], do: (n, c, i) => { if (i == 0 && chance(.75)) { sta(n, 4); return 'It takes eleven hours and a great deal of coffee. They keep their pensions, and you keep your country.'; } if (i == 1) { sta(n, -8); if (chance(.5)) return 'Forty doors are knocked on at the same minute. In the morning, nothing happens, which is what you wanted.'; } if (i == 2) G.alt.addUnits(n, [3, 0, 1, 0]); return start(n, c.g, 'path') ? ['They leave the table one by one, and the last one leaves his medals on it.', 'The list was not long enough.', 'You have the bridges mined and wait.'][i] : 'In the end, too few of them dared.'; } },
  side: { art: 'civil', show: c => { const w = war(c.n); if (!w) return ['The country holds together', 'The moment has passed.', [['Good', 'Nothing changes.']]]; const t = tag(c.n); return ['Civil war', `${The(t)} holds ${few(c.n)}. Brothers stand on both sides of the same river. Your own people ask where you stand.`, [[`Lead ${side(w, 0)}`, `You keep the capital, with ${count(c.n)} units and ${Math.round(G.indOf(c.n))} industry. They have ${count(t)} units and ${Math.round(G.indOf(t))} industry.`], [`Join ${the(t)}`, `You lead the other side: a ${gname(POL.gov(t))} state, without the capital. Land overseas stays with you.`]]]; }, do: (n, c, i) => { const w = war(n); if (!w) return 'The streets are quiet.'; if (i) { swap(w); return 'You cross the lines in a bread van. By noon you are giving orders on the other side.'; } return 'You stay at your desk. The lights in the ministry burn all night.'; } },
  out: { who: 'n', art: 'civil', show: c => { const w = war(c.n); if (!w) return ['It is over already', 'The fighting ended before you could choose.', [['Carry on', 'Nothing changes.']]]; const win = w.map ? 'If your side wins, it likes and trusts you much more, and you get 3 political points.' : 'If your side wins, the country leans to you.'; return [`Civil war in ${the(c.n)}`, `${w.map ? `${The(tag(c.n))} has broken away with ${few(c.n)}.` : `The ${ADJ[w.g]} side has taken up arms against the ${gname(w.old)} government.`} Both sides have sent somebody to your door, and they are not looking at each other.`, [[`Back ${side(w, 0)}`, `Your first weapons go out at once. ${win}`, 10], [`Back ${side(w, 1)}`, `Your first weapons go out at once. ${win}`, 10], ['Stay out of it', 'You can still pick a side later, on the World page.']]]; }, do: (n, c, i) => { const w = war(c.n); if (!w || i > 1) return i > 1 ? 'You show both of them out, by different doors.' : 'Nobody is left to thank you.'; help(w, n, i); arm(w, i); w.sup[n].x++; w.sup[n].d = S().day; G.news(`${The(n)} backs ${side(w, i)} in ${the(c.n)}.`, '', [n, c.n]); return `The crates are marked “farm tools”. Everyone at the harbour knows what is in them. You can send more from the World page.`; } },
  lost: { art: 'civil', show: c => ['You lost the civil war', `The other side holds the country. ${POL.leader(c.n)} sends a car for you, and it is not clear which kind of ride this is.`, [['Serve the new government', `You carry on as leader of a ${gname(c.g)} state. Your influence is gone, and the country needs rest.`], ['Go into exile', 'The game ends here.']]], do: (n, c, i) => { if (i) { G.lose(n); return 'You watch the coast until you can’t see it any more.'; } sta(n, 6); return 'They need someone who knows where the keys are. You start again on Monday.'; } },
};
// The game's list of choices gets each of these. The result comes on a card of its own.
const reg = (pre, EV) => { for (const id in EV) { const E = EV[id], show = c => { const [t, b, o] = E.show(c); return [t, b, o.map(([a, d, cost]) => [a, (cost ? `Costs ${cost} influence. ` : '') + d, cost || 0])]; }; HI.EV[pre + id] = { when: () => null, who: E.who, od: id, art: c => typeof E.art == 'function' ? E.art(c) : E.art, show, off: (c, i) => { const o = show(c)[2][i]; return !!o && N(me()).inf < (o[2] || 0) || !!(E.off && E.off(c, i)); }, do: (n, c, i) => { const o = show(c)[2][i] || ['', '', 0], art = HI.EV[pre + id].art(c); inf(n, -o[2]); const r = (E.do(n, c, i) || '').trim(); if (r && !S().over) { G.news(r, '', []); S().q.unshift({ k: 'news', title: o[0], text: r, who: [], art }); } return ''; } }; } };
reg('cw_', EV); HI.EV.civil.when = () => null; // the old one-card civil war
return { fill, tag, of, foe, war, reb, color, side, Side, sgov, can, start, swap, help, aid, back, beg, arm, held, score, taste, finish, divide, lost, tick, month, turn, mine, fall, risk, plotting, reg, EV, NUM, RATE, top, get list() { return C() ? C().w : []; } };
})();
if (G.S) G.cw.fill(G.S);
