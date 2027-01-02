// Names the player gives to cities, the recap after a break, and which army or fleet the map follows. Rules only, screens are in keepview.js.
// S.cn[region] = { t: new name, o: old name, d: day, by: country, use: [powers that write it], world: 1 once most do }   S.cu = { t: clock time last played, p: how things stood when the last sitting began, a: same for this one }   S.fo = what the map follows
'use strict';
G.kp = (() => {
const S = () => G.S, me = () => S().me, N = G.N, { the, The, clamp } = G, RM = G.RM;
// ---------- names of cities ----------
const TAG = {}; // region -> [name on the map now, name from the history books]. The map's names are shared by all campaigns, so they are put back when another one opens.
let seen = null, drawn = '';
const clean = t => String(t || '').replace(/[^\p{L}\p{M}\p{N} .,’'\-]/gu, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim().slice(0, 26).trim();
const shown = (id, c) => c.world || S().r[id].c == c.by && S().r[id].c == me();
const names = force => { const s = S(); if (!s) return; const key = Object.entries(s.cn || {}).map(([id, c]) => id + c.t + (shown(id, c) ? 1 : 0)).join(); if (!force && seen === s && key == drawn) return; seen = s; drawn = key;
  for (const id in TAG) { if (RM[id] && RM[id].name == TAG[id][0]) RM[id].name = TAG[id][1]; delete TAG[id]; }
  for (const id in s.cn || {}) { const c = s.cn[id]; if (!RM[id] || !shown(id, c)) continue; TAG[id] = [c.t, RM[id].name]; RM[id].name = c.t; } const now = JSON.stringify([s.cast && [s.cast.w, s.cast.k], s.me, /* not s.seed: it changes with every throw of the dice, and the whole land was painted anew after every look ahead */ Object.entries(TAG).map(([id, t]) => [id, t[0]])]); if (now != put && globalThis.MV && MV.fresh) MV.fresh(); /* the land is painted anew only when a name really changed */ put = now; }; let put = '';
const old = id => TAG[id] ? TAG[id][1] : RM[id].name;
const why = (id, t) => S().r[id].c != me() ? 'You can only name places you hold.' : clean(t).length < 2 ? 'Write at least two letters.' : clean(t) != old(id) && MAP.R.some(r => r.id != id && r.name.toLowerCase() == clean(t).toLowerCase()) ? 'Another place already has this name.' : '';
const rename = (id, t) => { if (why(id, t)) return false; t = clean(t); const was = RM[id].name, o = old(id); if (t == was) return true; const c = S().cn ||= {}; if (t == o) { delete c[id]; names(1); G.news(`You gave ${o} its old name back.`, '', [me()]); return true; }
  c[id] = { t, o, d: S().day, by: me(), use: [] }; names(1); const s = `${The(me())} renamed ${was} to ${t}.`; G.news(s, '', [me()]); G.story(s); return true; };
const judges = () => G.powers().filter(n => n != me() && !(G.boss(n) == me()));
// How likely a power is to write the new name, each time it prints new maps.
const likes = (n, c) => G.atWar(n, c.by) ? 0 : clamp(.05 + G.op(n, c.by) / 260 + (G.allied(n, c.by) ? .2 : 0) + G.tr(n, c.by) / 900, .01, .6);
const month = () => { const s = S(); for (const id in s.cn || {}) { const c = s.cn[id]; if (!RM[id]) { delete s.cn[id]; continue; } const own = s.r[id].c;
    if (own != c.by && !c.world) { delete s.cn[id]; names(1); G.news(`${The(own)} put the old name ${c.o} back on the signs.`, 'bad', [me(), own]); continue; }
    if (own != c.by && c.world && own != me() && G.rnd() < .05) { delete s.cn[id]; names(1); const t = `${The(own)} gave ${c.t} its old name ${c.o} back.`; G.news(t, 'bad', [me(), own]); G.story(t); continue; }
    if (c.world) continue; const J = judges(); c.use = c.use.filter(n => J.includes(n) && !G.atWar(n, c.by)); for (const n of J) if (!c.use.includes(n) && G.rnd() < likes(n, c) * .12) { c.use.push(n); if (c.use.length == 1) G.news(`${The(n)} is the first to write ${c.t} on its maps.`, 'good', [me(), n]); }
    if (!J.length || c.use.length > J.length / 2) { c.world = 1; names(1); const t = `The world now says ${c.t}, not ${c.o}.`; G.news(t, 'good', [me()]); G.story(t); } } names(); };
// ---------- the recap ----------
const snap = () => { const s = S(), n = me(); return { d: s.day, r: G.regs(n).length, w: G.enemies(n).filter(G.alive), al: G.allies(n).filter(G.isP), i: Math.round(G.net(n) * 10) / 10, v: G.te ? Object.keys(G.te.k(n).done || {}).length : 0, st: Math.round(N(n).sta), y: s.story.length, p: s.story.length ? s.story[s.story.length - 1].d : 0 }; };
const BREAK = 30 * 6e4, LONG = 3 * 36e5;
// Called when a campaign opens. True: it has been a while, show the recap.
const sit = (now = Date.now()) => { const c = S().cu; if (!c) { S().cu = { t: now, p: null, a: snap() }; return false; } const gap = now - c.t; if (gap > BREAK) { c.p = c.a; c.a = snap(); } c.gap = gap > BREAK ? gap : 0; c.t = now; return gap > LONG && !!c.p && !S().over; };
const tick = (now = Date.now()) => { if (S().cu) S().cu.t = now; else S().cu = { t: now, p: null, a: snap() }; };
const recap = () => { const s = S(), n = me(), c = s.cu || {}, was = c.p || c.a || snap(), now = snap(), ch = [], plan = [], add = (t, a) => plan.push({ t, a }), many = (k, w) => `${k} ${w}${k == 1 ? '' : 's'}`, list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const fight = now.w.map(e => { const w = s.war.find(w => w.a == e && w.b == n || w.b == e && w.a == n), q = G.strength(n) / (G.strength(n) + G.strength(e) || 1); return { n: e, d: w ? w.d : null, w: q > .62 ? 'You are stronger' : q > .45 ? 'An even fight' : 'They are stronger' }; }).sort((a, b) => G.strength(b.n) - G.strength(a.n));
  const go = {}; for (const m of s.mv) if (m.n == n) { const to = m.p[m.p.length - 1]; go[to] = (go[to] || 0) + G.units(m.u); } for (const to of Object.keys(go).sort((a, b) => go[b] - go[a]).slice(0, 3)) add(`${many(go[to], 'unit')} on the way to ${G.rn(to)}${G.atWar(n, s.r[to].c) ? ', to attack' : ''}`, 'go:' + to);
  for (const t of s.tre || []) for (const k of t.cl) if (G.live(k) && k.from == n) { const o = t.a == n ? t.b : t.a; if (k.k == 'war') add(`You promised ${the(o)} to attack ${the(k.x)} by ${G.dateText(k.until)}`, 'power:' + k.x); if (k.k == 'prom') add(`You promised ${G.rn(k.x)} to ${the(o)}`, 'go:' + k.x); }
  const q = N(n).cq || []; if (q.length) add(`${BUILD[q[0][1]].name} in ${G.rn(q[0][0])}${q.length > 1 ? `, then ${q.length - 1} more` : ''}`, 'go:' + q[0][0]);
  if (G.te) { const g = G.te.k(n).go || []; if (g.length) add(`Research: ${list(g.slice(0, 3).map(x => '“' + G.te.info(x).name + '”'))}`, 'tab:lab'); } const h = G.hi && G.hi.P(n).cur; if (h && G.hi.CARDS[h]) add(`Your country works on “${G.hi.CARDS[h].t}”`, 'tab:news'); if (s.sm && s.sm.mo) add(`World summit on ${G.dateText(s.sm.day)}`, 'summit');
  const gone = was.w.filter(e => !now.w.includes(e)), fresh = now.w.filter(e => !was.w.includes(e)), al = now.al.filter(e => !was.al.includes(e)), ex = was.al.filter(e => !now.al.includes(e)), C = (t, k = '') => ch.push({ t, k });
  if (fresh.length) C(`New war with ${list(fresh.slice(0, 4).map(the))}.`, 'bad'); if (gone.length) C(`The war with ${list(gone.slice(0, 4).map(the))} is over.`, 'good'); if (al.length) C(`New ${al.length > 1 ? 'allies' : 'ally'}: ${list(al.map(the))}.`, 'good'); if (ex.length) C(`No longer your ${ex.length > 1 ? 'allies' : 'ally'}: ${list(ex.map(the))}.`, 'bad');
  const dr = now.r - was.r; if (dr) C(`You ${dr > 0 ? 'gained' : 'lost'} ${many(Math.abs(dr), 'region')}. You hold ${now.r} now.`, dr > 0 ? 'good' : 'bad'); const di = was.i ? now.i / was.i - 1 : 0; if (Math.abs(di) > .04) C(`Your industry ${di > 0 ? 'grew' : 'fell'} by ${Math.round(Math.abs(di) * 100)}%.`, di > 0 ? 'good' : 'bad'); const dv = now.v - was.v; if (dv > 0) C(`${many(dv, 'new invention')}.`, 'good'); const ds = now.st - was.st; if (Math.abs(ds) > 7) C(`Stability went from ${was.st} to ${now.st}.`, ds > 0 ? 'good' : 'bad');
  return { since: was.d, fight, plan: plan.slice(0, 7), ch, news: s.story.filter(x => x.d > was.d && x.d <= s.day).slice(-5) }; };
// ---------- the army or fleet the map follows ----------
const mine = id => { const u = S().r[id] && S().r[id].st[me()]; return u ? G.units(u) : 0; }, fights = id => { const B = S().bat[id]; return !!B && B.att.some(a => a.n == me()); }, moves = () => S().mv.filter(m => m.n == me());
const follow = (k, id) => { const s = S(); if (k == 'f') s.fo = { k, id: +id }; else { const u = mine(id); s.fo = { k: 'a', id, mv: 0, sz: u }; if (!u) { const m = moves().filter(m => m.p.includes(id)).sort((a, b) => G.units(b.u) - G.units(a.u))[0]; if (m) { s.fo.mv = m.id; s.fo.from = m.p[0]; s.fo.to = m.p[m.p.length - 1]; } else s.fo = null; } } return !!s.fo; };
// Where it is now: { x, y, t: words }. Null: it is gone.
const at = (frac = 0) => { const s = S(), f = s.fo; if (!f) return null; const mid = (a, b, t) => { let dx = b[0] - a[0]; if (dx > MAP.W / 2) dx -= MAP.W; if (dx < -MAP.W / 2) dx += MAP.W; return { x: a[0] + dx * t, y: a[1] + (b[1] - a[1]) * t }; }, part = m => clamp((s.day + frac - m.d0) / Math.max(1, m.d1 - m.d0), 0, 1);
  if (f.k == 'f') { const q = s.nv && s.nv.f.find(x => x.id == f.id && x.n == me()); if (!q) return null; const z = k => [SEAS[k][1], SEAS[k][2]], n = G.nv.name(q); return q.p ? { ...mid(z(q.p[q.i]), z(q.p[q.i + 1]), part(q)), t: n, s: 'sails to the ' + SEAS[G.nv.goal(q)][0].replace(/^the /i, '') } : { ...mid(z(q.z), z(q.z), 0), t: n, s: SEAS[q.z][0] }; }
  for (let i = 0; i < 4; i++) { const m = f.mv && moves().find(m => m.id == f.mv); if (m) { f.sz = G.units(m.u); f.to = m.p[m.p.length - 1]; f.id = m.p[m.i]; const a = RM[m.p[m.i]], b = RM[m.p[m.i + 1]]; return { ...mid([a.x, a.y], [b.x, b.y], part(m)), t: `${f.sz} unit${f.sz == 1 ? '' : 's'}`, s: 'to ' + G.rn(f.to), to: f.to }; }
    if (f.mv) { f.mv = 0; const to = f.to; if (to && (mine(to) || fights(to))) f.id = to; }
    const go = moves().filter(m => m.p[0] == f.id && m.id > (f.old || 0)).sort((a, b) => G.units(b.u) - G.units(a.u))[0], u = mine(f.id); if (go && G.units(go.u) >= u) { f.old = go.id; f.mv = go.id; f.from = f.id; f.to = go.p[go.p.length - 1]; continue; }
    if (u || fights(f.id)) { if (u) f.sz = u; return { ...mid([RM[f.id].x, RM[f.id].y], [0, 0], 0), t: u ? `${u} unit${u == 1 ? '' : 's'}` : 'Your attack', s: (fights(f.id) ? 'fight for ' : 'in ') + G.rn(f.id), to: f.id }; }
    if (f.from && f.from != f.id && mine(f.from)) { f.id = f.from; f.from = null; continue; } return null; } return null; };
const day0 = G.day; G.day = () => { const r = day0(); if (S().cn) { if (S().day % 30 == 11) month(); else if (S().day % 5 == 1) names(); } return r; };
const load0 = G.load; G.load = o => { for (const id in TAG) { if (RM[id] && RM[id].name == TAG[id][0]) RM[id].name = TAG[id][1]; delete TAG[id]; } seen = null; const s = load0(o); names(1); return s; };
const fresh0 = G.fresh; G.fresh = (...a) => { for (const id in TAG) { if (RM[id] && RM[id].name == TAG[id][0]) RM[id].name = TAG[id][1]; delete TAG[id]; } seen = null; const s = fresh0(...a); names(1); return s; };
return { clean, why, rename, old, names, month, judges, likes, snap, sit, tick, recap, follow, at };
})();
