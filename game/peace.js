// Peace conferences. When a power surrenders to several winners, they bargain over its land and its future.
// One treaty is on the table. Every winner says at once what it thinks of it: signs, signs with a grudge, or walks out and keeps what it holds.
// S.pc.eff: losses each country caused another, for its share of the victory. S.pc.wait: powers that surrendered and wait for the player.
'use strict';
globalThis.PCRULE = { fair: .8, ok: .8, meh: .5, sway: 12, swayBy: .18, min: .05, pay: .4 }; // ok, meh: how content a winner must be to sign gladly or with a grudge. sway: influence to win one over. pay: share of industry taken as reparations
G.pc = (() => {
const { RM, N, clamp, sum, rn, isP, the, The } = G, S = () => G.S, me = () => G.S.me, Q = PCRULE, P = () => S().pc, gov = n => G.pol.gov(n), org = id => G.pol.origin(id);
const fill = s => { if (s && !s.pc) s.pc = { eff: {}, wait: {}, no: 0 }; return s; }, top = n => G.boss(n) || n;
const note = (id, won, B, was) => { if (!P() || !B.fought) return; const e = P().eff, a = B.att.length ? B.att : B.an ? [{ n: B.an, u: [1, 0, 0, 0] }] : [], t = sum(a.map(x => G.ground(x.u) + .5)) || 1, add = (x, y, v) => { if (v > 0) { const k = top(x) + '>' + y; e[k] = Math.round(((e[k] || 0) + v) * 10) / 10; } }; for (const x of a) { add(x.n, was, (B.ld || 0) * (G.ground(x.u) + .5) / t); add(was, x.n, (B.la || 0) * (G.ground(x.u) + .5) / t); } };
// Who won, and how much of the victory is theirs.
const winners = n => {
  const fs = [...new Set(G.enemies(n).map(top))].filter(x => x != n && x != 'XEN' && (isP(x) || x == me()) && G.alive(x) && !G.boss(x)); if (fs.length < 2) return null;
  const held = {}, e = P().eff; for (const id of items(n)) { const c = top(S().r[id].c); if (fs.includes(c)) held[c] = (held[c] || 0) + RM[id].ind + 1; } const H = sum(Object.values(held)) || 1, E = sum(fs.map(f => e[f + '>' + n] || 0)) || 1, sc = f => .5 * (held[f] || 0) / H + .5 * (e[f + '>' + n] || 0) / E, l = fs.filter(f => sc(f) >= Q.min); if (l.length < 2) return null;
  const t = sum(l.map(f => sc(f) + .04)); return Object.fromEntries(l.sort((a, b) => sc(b) - sc(a)).map(f => [f, Math.round((sc(f) + .04) / t * 1000) / 1000])); };
const items = n => MAP.R.map(r => r.id).filter(id => { const R = S().r[id]; return R.o == n || R.c == n && !G.alive(R.o); });
// ---------- what things are worth ----------
const plain = id => 7 + S().r[id].ind * 3 + RM[id].mp * .7 + RM[id].oil * 2.5, claim = (w, id) => (CLAIMS[w] || []).includes(id) || org(id) == w;
const near = (w, id, land) => land ? RM[id].n.some(a => S().r[a].o == w || T0.to[a] == w) : S().r[id].c == w || G.adj(id).some(a => S().r[a].c == w || T0 && T0.to[a] == w); let T0 = null;
const val = (w, id) => G.ai.regionValue(w, id) * (near(w, id) ? 1 : .6) * (gov(w) == 'dem' && !claim(w, id) && org(id) == T0.n ? .55 : 1);
const winner = (T, x) => T.ws[x] != null, left = T => items(T.n).filter(id => T.to[id] == 'home');
// How content w is with the treaty. 1 is a fair deal. why: the biggest complaint.
const mood = (T, w) => {
  T0 = T; const all = items(T.n), sh = T.ws[w], tot = sum(all.map(plain)), fair = Math.max(6, sh * tot * Q.fair), g = gov(w), hv = sum(left(T).map(plain)); let v = 0, why = '', worst = 0; const bad = (x, t) => { v -= x; if (x > worst) worst = x, why = t; };
  for (const id of all) { const d = T.to[id], c = S().r[id].c; if (d == w) { v += val(w, id); continue; } if (d.startsWith('rev:') || G.alive(d) && !winner(T, d)) v += plain(id) * sh * (g == 'dem' ? .6 : .15); if (claim(w, id)) bad(10, `They claim ${rn(id)}.`); if (c == w && org(id) != d && d != 'rev:' + org(id)) bad(plain(id) * (winner(T, d) ? .4 : g == 'dem' ? .08 : .25), `Their troops hold ${rn(id)}.`); if (winner(T, d) && S().tre.some(t => t.cl.some(c => G.live(c) && c.k == 'prom' && c.x == id && c.to == w && c.from == d))) bad(9, `${The(d)} promised them ${rn(id)}.`); }
  if (hv) { const s = T.st; if (s.k == 'vassal') { if (s.by == w) v += hv * .75; else bad(hv * sh * .35, `They don’t want ${the(T.n)} under ${the(s.by)}.`); } else if (s.k == 'free') v += hv * sh * (s.g == g ? .8 : .35); else bad(hv * sh * .1, `They want a new government in ${the(T.n)}.`); if (T.pay) { v += hv * sh * (g == 'dem' ? .1 : .3); } }
  const s = clamp(v / fair, -1, 3) + .12 + (w == T.ch ? 0 : G.op(w, T.ch) * .0015) + (T.sway[w] || 0) * Q.swayBy; return { s, why: why || 'They want more for what they gave.', w: s >= Q.ok ? 2 : s >= Q.meh ? 1 : 0 }; };
// What part of the prize each winner takes, for the bars. Land, vassals and reparations count.
const spoils = T => { const a = {}, hv = sum(left(T).map(plain)); for (const w in T.ws) a[w] = sum(items(T.n).filter(id => T.to[id] == w).map(plain)) + (T.st.k == 'vassal' && T.st.by == w ? hv * .6 : 0) + (T.pay ? hv * .25 * T.ws[w] : 0); const t = sum(Object.values(a)) || 1; for (const w in a) a[w] /= t; return a; };
// Places this region can go to.
const dests = (T, id) => { const o = org(id), l = [...new Set([me(), ...Object.keys(T.ws)])].filter(w => winner(T, w)), c = S().r[id].c; if (o == T.n) l.push('home'); else if (G.alive(o)) { if (!l.includes(o)) l.push(o); } else l.push('rev:' + o); if (c != T.n && c != 'XEN' && !l.includes(c) && G.alive(c)) l.push(c); return l; };
const start = (T, id) => { const o = org(id), c = S().r[id].c; return o == T.n ? c != T.n && c != 'XEN' && !winner(T, c) && !winner(T, top(c)) ? c : 'home' : G.alive(o) ? o : 'rev:' + o; };
// The other winners write the first draft: whoever is least content picks next.
const draft = (n, ws, ch) => {
  const T = { n, ws, ch, to: {}, st: { k: 'free', g: gov(ch) }, pay: 0, sway: {} }; T0 = T; const L = Object.keys(ws), big = L[0], all = items(n); for (const id of all) T.to[id] = start(T, id);
  if (!/dem/.test(gov(big)) && G.rnd() < .6) T.st = { k: 'vassal', by: big }; else T.st.g = gov(big);
  const done = new Set(); for (let k = 0; k < 90 && done.size < L.length; k++) { const w = L.filter(w => !done.has(w)).map(w => [w, mood(T, w).s]).sort((a, b) => a[1] - b[1])[0]; if (w[1] > .95) break; const x = w[0], R = S().r, dem = gov(x) == 'dem';
    const c = all.filter(id => !winner(T, T.to[id]) && R[id].c != 'XEN' && (T.to[id] == 'home' ? claim(x, id) || (G.isCore(id, n) ? !dem && R[id].c == x && near(x, id, 1) && POWERS[n].cap != id : near(x, id) || RM[id].s.length) : T.to[id].startsWith('rev:') ? claim(x, id) || !dem && R[id].c == x : false)).map(id => [id, val(x, id) - (R[id].c != x && winner(T, top(R[id].c)) ? 14 : 0) + (R[id].c == x ? 6 : 0) + L.filter(o => o != x && claim(o, id)).length * -14]).filter(q => q[1] > 2).sort((a, b) => b[1] - a[1])[0]; if (!c) { done.add(x); continue; } T.to[c[0]] = x; }
  return T; };
const CITY = { BER: 'Berlin', NYC: 'New York' }, name = T => { const c = POWERS[T.ch] && S().r[POWERS[T.ch].cap].c == T.ch ? POWERS[T.ch].cap : G.regs(T.ch)[0] || (POWERS[T.ch] || POWERS[T.n] || {}).cap || MAP.R[0].id; return `the Treaty of ${CITY[c] || rn(c)}`; };
// ---------- signing ----------
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const apply = T => {
  const s = S(), n = T.n, R = s.r; delete P().wait[n]; if (!G.alive(n)) return { lines: [], t: '' }; P().no++; for (const id of items(n)) T.to[id] ??= start(T, id); // land that changed hands while the conference waited
  const L = Object.keys(T.ws).filter(w => G.alive(w)), M = Object.fromEntries(L.map(w => [w, mood(T, w)])), out = L.filter(w => w != T.ch && !M[w].w), fail = sum(out.map(w => T.ws[w])) > .5, all = items(n), to = { ...T.to }, lines = [];
  for (const id of all) { const c = top(R[id].c); to[id] ??= start(T, id); if (fail || out.includes(c)) { if (c != n && c != 'XEN') to[id] = R[id].c; else if (fail && org(id) == n) to[id] = 'home'; } else if (out.includes(to[id])) to[id] = start(T, id); if (/^rev:/.test(to[id]) && G.alive(to[id].slice(4))) to[id] = to[id].slice(4); else if (to[id] != 'home' && !/^rev:/.test(to[id]) && !G.alive(to[id])) to[id] = start(T, id); }
  const st = fail || out.includes(T.st.by) ? { k: 'keep' } : T.st, grudge = {}; for (const w of L) for (const id of all) { const d = to[id]; if (d != w && L.includes(d) && (claim(w, id) || R[id].c == w)) (grudge[w] ||= {})[d] = (grudge[w][d] || 0) + 1; }
  const home = all.filter(id => to[id] == 'home'), lostCore = all.filter(id => to[id] != 'home' && G.isCore(id, n)).length, capX = G.regs(n).filter(id => !all.includes(id)); // land of living countries that n still occupies
  for (const f of G.enemies(n)) G.peace(n, f, 'none'); for (const t of s.tre) if (t.a == n || t.b == n) for (const c of t.cl) if (G.live(c)) c.end = 'void';
  const give = (id, x) => { if (R[id].c == 'XEN') { R[id].o = x; return; } delete s.bat[id]; if (R[id].c == x) { R[id].o = x; } else G.give(id, x); };
  for (const id of capX) give(id, R[id].o); for (const id of home) give(id, n); const pay = {}; let paid = 0;
  for (const id of all) if (to[id] != 'home' && !/^rev:/.test(to[id])) { give(id, to[id]); if (L.includes(to[id]) && org(id) != to[id]) G.pol.calm(id, 1); }
  const rev = {}; for (const id of all) if (/^rev:/.test(to[id])) { const o = to[id].slice(4); give(id, n); (rev[o] ||= []).push(id); }
  for (const o in rev) if (G.pol.revive(o, n, 'free')) { if (!isP(o)) N(o).loy = { [T.ch]: 60 }; else { N(o).op[T.ch] = 50; N(o).base[T.ch] = 30; } G.pol.setGov(o, gov(T.ch), ', set up by the peace conference'); lines.push(`${The(o)} is a country again.`); } else for (const id of rev[o]) give(id, T.ch);
  if (home.some(id => R[id].c == n)) {
    const k = N(n); k.mus = G.bestMuster(n); k.pup = null; k.sta = Math.min(k.sta, 45); if (isP(n)) { k.aims.forEach(a => a.off = true); k.mp = Math.max(k.mp, 20); } if (!G.sum(G.regs(n).map(id => G.ground(R[id].st[n])))) G.st(k.mus, n)[0] += 2;
    if (T.pay && !fail) for (const id of home) { const x = Math.round(R[id].ind * Q.pay * 10) / 10; R[id].ind = Math.round((R[id].ind - x) * 10) / 10; paid += x; }
    for (const w of L) if (paid) N(w).loot = (N(w).loot || 0) + paid * 6 * T.ws[w];
    if (st.k == 'vassal') { k.pup = st.by; for (const e of G.enemies(st.by)) G.addWar(n, e); lines.push(`${The(n)} becomes a vassal of ${the(st.by)}.`); } else if (st.k == 'free') { G.pol.setGov(n, st.g, ', set up by the peace conference'); for (const w of L) if (isP(n)) { G.addOp(n, w, 30); N(n).base[w] = (N(n).base[w] || 0) + 20; } lines.push(`${The(n)} keeps ${home.length == 1 ? 'one region' : home.length + ' regions'} under a ${GOVS[st.g].adj} government.`.replace('a auth', 'an auth')); } else lines.push(`${The(n)} keeps ${home.length == 1 ? 'one region' : home.length + ' regions'} and its government.`);
    if (paid) lines.push(`${The(n)} pays ${Math.round(paid * 6)} industry to the winners.`);
    // a hard peace is not forgotten
    if (isP(n) && n != me() && st.k != 'vassal' && (lostCore > 1 || paid)) { const x = L.filter(w => all.some(id => to[id] == w && G.isCore(id, n))).sort((a, b) => all.filter(id => to[id] == b).length - all.filter(id => to[id] == a).length)[0] || T.ch; k.aims.push({ x, y: G.year() + 12 + G.rnd() * 8, w: .35, how: 'war', off: false }); k.base[x] = (k.base[x] || 0) - 45; G.pol.shift(n, gov(n) == 'fas' ? 'com' : 'fas', 12); lines.push(`Many in ${the(n)} call it a shameful peace. They will not forget.`); }
  } else { for (const r of MAP.R) if (R[r.id].o == n) R[r.id].o = R[r.id].c; G.kill(n); lines.push(`${The(n)} disappears from the map.`); }
  for (const w of L) { const c = all.filter(id => to[id] == w); if (c.length) lines.unshift(`${w == me() ? 'You take' : The(w) + ' takes'} ${c.length > 4 ? c.length + ' regions, among them ' + list(c.slice().sort((a, b) => R[b].ind - R[a].ind).slice(0, 3).map(rn)) : list(c.map(rn))}.`); G.hi.mark(w, 'won', n); for (const o in grudge[w] || {}) G.addOp(w, o, -Math.min(20, 4 * grudge[w][o])); }
  const split = (w, x) => { let k = 0; for (const { c } of G.clausesOf(w, x, 'ally')) { c.end = 'void'; k = 1; } return k; };
  for (const w of L) { if (w == T.ch) continue; if (out.includes(w)) { G.addOp(w, T.ch, -35); G.addTr(w, T.ch, -25); G.addOp(T.ch, w, -20); N(w).base && (N(w).base[T.ch] = (N(w).base[T.ch] || 0) - 15); G.tension(5, 'A peace table without allies'); const a = split(w, T.ch); lines.push(`<b class="bad">${w == me() ? 'You' : The(w)} walked out${a ? `, and the alliance with ${T.ch == me() ? 'you' : the(T.ch)} is over` : ''}.</b>`); } else if (M[w].w == 1) { G.addOp(w, T.ch, -10); } else { G.addOp(w, T.ch, 8); G.addTr(w, T.ch, 6); } }
  if (!out.length) { G.tension(-5, 'A peace settled by all'); N(T.ch).cred = (N(T.ch).cred || 0) + 2; } if (fail) lines.unshift('<b class="bad">The conference broke up. Everyone keeps what they hold.</b>');
  for (const k in P().eff) if (k.endsWith('>' + n)) delete P().eff[k];
  G.tidy(); G.su.fresh && G.su.fresh(); for (const id of all) G.dueLand(id);
  const plainText = x => x.replace(/<[^>]+>/g, ''), nm = fail ? 'The peace conference broke up' : `${name(T).replace('the', 'The')} ends the war with ${the(n)}`, t = `${nm}. ${lines.map(plainText).slice(0, 5).join(' ')}`; G.news(nm + '.', 'war', [n]); G.story(t); return { lines, t: nm, out }; };
// sim.js calls this when power n surrenders. True when a conference takes over from the old rule of one victor.
const call = n => {
  if (n == me() || !P()) return false; const ws = winners(n); if (!ws) return false; const ch = ws[me()] != null ? me() : Object.keys(ws)[0], T = draft(n, ws, ch);
  if (ch == me()) { P().wait[n] = S().day + 1; G.stop({ k: 'conf', n, T }); return true; }
  const r = apply(T); G.stop({ k: 'news', title: `Peace with ${the(n)}`, text: `<p>The winners met without you. ${r.t}.</p><ul class="sm">${r.lines.map(x => `<li>${x}</li>`).join('')}</ul>`, who: [...Object.keys(ws)].slice(0, 3), pc: 1 }); return true; };
const waiting = n => !!(P() && P().wait[n]);
const sway = (T, w) => { const k = N(me()); if (k.inf < Q.sway || (T.sway[w] || 0) >= 3) return false; k.inf -= Q.sway; T.sway[w] = (T.sway[w] || 0) + 1; return true; };
// What w would like next: the best piece it does not have.
const wish = (T, w) => { T0 = T; return items(T.n).filter(id => T.to[id] != w && S().r[id].c != 'XEN' && (T.to[id] == me() || !winner(T, T.to[id])) && (claim(w, id) || S().r[id].c == w || near(w, id))).map(id => [id, val(w, id) + (claim(w, id) ? 12 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]); };
const month = () => { if (!P()) return; for (const n in P().wait) if (!S().q.some(q => q.k == 'conf' && q.n == n)) { const ws = G.alive(n) && winners(n); if (ws) apply(draft(n, ws, ws[me()] != null ? me() : Object.keys(ws)[0])); delete P().wait[n]; } };
return { fill, note, winners, items, mood, spoils, dests, start, draft, apply, call, waiting, sway, wish, month, plain, claim, org, name };
})();
if (G.S) G.pc.fill(G.S);
