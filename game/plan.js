// Battle plans: a front line that the generals hold, or an attack arrow that they push along. The player draws them (planview.js), rival powers
// make simple ones of their own. Rules and words only. Everything is saved in S.bp, with its own dice, so old saves need nothing.
// A plan: id, n (country), k ('front' or 'arrow'), r (its regions in order), st (arrow: 'ready' or 'go'), care (0 careful, 1 steady, 2 bold),
// b (what the preparation is worth), g (commander), h (where the troops gather), p (the drawn line, for the map), d (day it was made).
'use strict';
globalThis.BPRULE = { prep: 20, arrow: .1, front: .05, most: 6, steps: 3, far: 2600, need: [1.2, 1, .93], keep: [.8, .5, .25], tired: .002 }; // prep: days until an attack is fully prepared. arrow, front: what that is worth. need: strength against theirs before an attack starts. keep: share of a threat that stays guarded. tired: how fast the bonus fades in a running attack
G.bp = (() => {
const { RM, N, clamp, sum, rn, isP, adj, bySea, dist, access, atWar, enemies, allied, alive, units, ground, isCore, the, The } = G, K = BPRULE, S = () => G.S, me = () => G.S.me;
const X = () => S().bp ||= { u: 0, rs: (S().seed0 || S().seed || 1) ^ 0x2f6e2b1, l: [] }, all = () => S() && S().bp ? S().bp.l : [], of = n => all().filter(p => p.n == n), get = id => all().find(p => p.id == id);
const roll = () => { const s = X(); s.rs = s.rs + 0x6D2B79F5 | 0; let t = s.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const own = id => S().r[id].c, mine = (n, id) => access(n, own(id)), army = (n, id) => S().r[id].st[n], men = (n, id) => { const u = army(n, id); return u ? ground(u) : 0; };
const canLand = (n, a, b) => G.canLand(n, own(b), G.nv.edge(a, b)), hostile = (n, id) => atWar(n, own(id));
const threat = (n, id, but) => { let v = 0; const E = enemies(n), peace = !E.length; for (const a of RM[id].n) { if (a == but) continue; const c = own(a); if (access(n, c)) continue; for (const e in S().r[a].st) if (peace ? e != n && !allied(n, e) && isP(e) : E.includes(e)) v += ground(S().r[a].st[e]); } return v; };
// ---------- making a plan ----------
// The shortest chain of regions from `seeds` to `to` through land that `ok` allows. Sea lanes count as a detour.
const chain = (seeds, to, ok) => { const D = {}, P = {}, open = []; for (const s of seeds) { D[s] = 0; open.push(s); } const done = new Set(); while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (D[open[i]] < D[open[k]]) k = i; const a = open.splice(k, 1)[0]; if (a == to) { const o = [a]; while (P[o[0]]) o.unshift(P[o[0]]); return o.slice(1); } if (done.has(a)) continue; done.add(a); for (const b of adj(a)) { if (done.has(b) || b != to && !ok(b)) continue; const d = D[a] + dist(a, b) + 80 + (bySea(a, b) ? 900 : 0); if (D[b] == null || d < D[b]) { D[b] = d; P[b] = a; open.push(b); } } } return null; };
const led = (n, id) => { if (!G.cm || n != me()) return null; const L = G.cm.of(n, 'land').filter(c => G.cm.fit(c) && !all().some(p => p.g == c.id)), at = c => c.go ? c.go.to : c.at; return L.sort((a, b) => b.lv - a.lv + ((at(a) ? dist(at(a), id) : 9e3) - (at(b) ? dist(at(b), id) : 9e3)) / 1500)[0] || null; };
const add = p => { const s = X(); p.id = ++s.u; p.d = S().day; p.b = 0; const c = led(p.n, p.h); p.g = c ? c.id : null; s.l.push(p); return p; };
const full = n => of(n).length >= K.most ? `You have ${K.most} plans already. End one first.` : '';
// ids: the regions the finger went over, in order. Each returns { p } or { err }.
const front = (n, ids, pts) => {
  if (full(n)) return { err: full(n) }; const r = [], put = id => { if (!r.includes(id) && mine(n, id)) r.push(id); };
  ids.forEach((id, i) => { if (mine(n, id)) return put(id); const near = RM[id].n.filter(a => mine(n, a)); if (!near.length) return; const last = ids.slice(0, i).reverse().find(x => mine(n, x)) || ids.slice(i).find(x => mine(n, x)); put(near.includes(last) ? last : near.sort((a, b) => (own(b) == n) - (own(a) == n) || dist(a, id) - dist(b, id))[0]); });
  if (!r.length) return { err: 'Draw the line over your own land, along the border you want to hold.' }; if (!r.some(id => own(id) == n)) return { err: 'This is not your land. Draw the line over your own regions.' };
  return { p: add({ n, k: 'front', r: r.slice(0, 14), h: r.slice().sort((a, b) => threat(n, b) - threat(n, a))[0], care: 1, p: pts }) };
};
const arrow = (n, ids, pts) => {
  if (full(n)) return { err: full(n) }; const open = ids.filter(id => !mine(n, id)), war = open.filter(id => hostile(n, id)); if (!open.length) return { err: 'The arrow stays in friendly land. Start in your own land and draw it into the land you want to take.' };
  if (!ids.some(id => mine(n, id)) && !adj(open[0]).some(a => mine(n, a))) return { err: 'Start the arrow in your own land, where your troops are.' };
  const foe = own((war[0] || open[0])), want = war.length ? war : open.filter(id => own(id) == foe), ok = id => war.length ? hostile(n, id) : own(id) == foe, r = []; if (G.boss(foe) == n || allied(n, foe)) return { err: `${The(foe)} is on your side.` };
  const start = ids.find(id => mine(n, id)), seeds = () => [...MAP.R.filter(x => mine(n, x.id) && adj(x.id).some(ok)).map(x => x.id)], S0 = seeds(), near = want[0] && adj(want[0]).filter(a => S0.includes(a));
  for (const t of want) { if (r.includes(t) || r.length > 11) continue; const c = chain(r.length ? [r[r.length - 1]] : near.length ? near : S0, t, ok) || chain([...r, ...S0], t, ok); if (!c) break; for (const x of c) if (!r.includes(x) && !mine(n, x)) r.push(x); }
  if (!r.length) return { err: 'Your troops can’t get there. Start where your land touches theirs, or at a coast across from it.' };
  const side = adj(r[0]).filter(a => mine(n, a)), hub = ids.slice().reverse().find(a => side.includes(a)) || side.sort((a, b) => bySea(a, r[0]) - bySea(b, r[0]) || men(n, b) - men(n, a) || dist(a, start || a) - dist(b, start || b))[0]; if (!hub) return { err: 'Your troops can’t get there from here.' };
  return { p: add({ n, k: 'arrow', r: r.slice(0, 12), h: hub, st: 'ready', care: 1, foe, p: pts, cut: want.some(t => !r.includes(t)) ? 1 : 0 }) };
};
const end = (p, t, k = '') => { const s = X(); s.l = s.l.filter(x => x != p); if (p.g && G.cm) { const c = G.cm.get(p.g); if (c && c.bp == p.id) { delete c.bp; delete c.man; } } if (t && p.n == me()) G.news(t, k, [p.n]); };
const setCare = (p, v) => { p.care = clamp(+v, 0, 2); }, go = p => { if (p.k == 'arrow') { p.st = 'go'; p.d1 = S().day; run(p); } };
const general = p => p.g && G.cm ? G.cm.get(p.g) : null;
const nextGeneral = p => { const L = G.cm.of(p.n, 'land').filter(c => G.cm.fit(c)); if (!L.length) return; const c = L[(L.findIndex(c => c.id == p.g) + 1) % L.length], o = all().find(q => q != p && q.g == c.id), was = general(p); if (was && was.bp == p.id) { delete was.bp; delete was.man; } if (o) o.g = p.g; p.g = c.id; lead(p); };
const lead = p => { const c = general(p); if (!c) { const d = p.n == me() && led(p.n, p.h); p.g = d ? d.id : null; return; } const at = c.go ? c.go.to : c.at; if (G.cm.fit(c) && at != p.h && !(at && adj(at).includes(p.h)) && mine(p.n, p.h)) { G.cm.post(c, p.h, 1); } c.bp = p.id; c.man = 1; };
// ---------- troops ----------
const busy = id => { for (const p of all()) if (p.n == me() && (p.k == 'front' ? p.r.includes(id) : p.h == id || p.st == 'go' && p.r.includes(id)) && mine(p.n, id)) return true; return false; };
const taken = (p, id) => all().some(q => q != p && q.n == p.n && !q.ai && (q.k == 'front' ? q.r.includes(id) : q.h == id));
// What has to stay in a region: always somebody at home, more where an enemy could come in.
const guard = (p, id, to) => { const n = p.n, E = enemies(n), home = isCore(id, n), cap = isP(n) && POWERS[n].cap == id, t = threat(n, id, to), sea = home && RM[id].s.some(a => a != to && E.includes(own(a)) && G.canLand(own(a), n, G.nv.edge(a, id))), base = cap ? t || sea ? 3 : 2 : home ? t || sea ? 2 : 0 : own(id) == n || t ? 1 : 0; return Math.max(base, Math.ceil(t * K.keep[p.care])); };
const spare = (p, id, to) => { const u = army(p.n, id); if (!u || !ground(u) || taken(p, id) || p.n == me() && G.min && G.min.kept(id) || S().bat[id] || G.resting(id, p.n)) return [0, 0, 0, 0]; let g = guard(p, id, to); const o = [u[0], u[1], u[2], 0]; for (const i of [0, 2, 1]) { const x = Math.min(g, o[i]); o[i] -= x; g -= x; } return o; };
const coming = (p, id) => { const o = [0, 0, 0, 0]; for (const m of S().mv) if (m.n == p.n && m.p[m.p.length - 1] == id) m.u.forEach((x, i) => o[i] += x); return o; };
// Friendly regions a few steps behind a place, nearest first, and where new units appear.
const pool = (p, at, not) => { const n = p.n, D = { [at]: 0 }, q = [at], o = []; while (q.length) { const a = q.shift(); if (D[a] >= K.steps) continue; for (const b of adj(a)) if (D[b] == null && mine(n, b)) { D[b] = D[a] + 1; if (dist(at, b) < K.far) { q.push(b); o.push(b); } } } const m = N(n).mus; if (m && !o.includes(m) && m != at) o.push(m); return o.filter(a => !not.includes(a) && men(n, a)).sort((a, b) => dist(a, at) - dist(b, at)); };
const send = (p, from, to, u) => { const m = G.order(p.n, from, to, u); if (m) m.bp = p.id; return m; };
// ---------- an arrow ----------
const next = p => p.r.find(id => !mine(p.n, id));
const sides = (p, t) => { const A = adj(t).filter(a => mine(p.n, a)), L = A.filter(a => !bySea(a, t)); return L.length ? L : A; };
const shape = (p, t, F) => F.map(f => ({ n: p.n, u: spare(p, f, t), sea: bySea(f, t), from: f })).filter(a => ground(a.u));
const ready = (p, t) => p.b >= K.arrow - 1e-6 && (S().day - p.d >= K.prep);
// The troops that could be there: used for the chance on the card, and to decide how many to call.
const planned = p => { const t = next(p); if (!t) return null; const F = sides(p, t), A = shape(p, t, F), h = { n: p.n, u: [0, 0, 0, 0], sea: bySea(p.h, t), from: p.h }, R = []; for (const f of pool(p, p.h, F)) { const u = spare(p, f); if (ground(u)) { R.push([f, u]); u.forEach((x, i) => h.u[i] += x); } } coming(p, p.h).forEach((x, i) => { if (i < 3) h.u[i] += x; }); return { t, att: ground(h.u) ? [...A, h] : A, now: A, back: R }; };
const gather = (p, t, F, need) => { const now = shape(p, t, F), c = coming(p, p.h); c[3] = 0; if (ground(c)) now.push({ n: p.n, u: c, sea: bySea(p.h, t), from: p.h }); let r = now.length ? G.ratio(t, now, own(t)) : 0, sent = 0; for (const f of pool(p, p.h, F)) { if (r >= need * 1.5 || sent > 5) break; const u = spare(p, f); if (!ground(u) || !send(p, f, p.h, u)) continue; sent++; now.push({ n: p.n, u, sea: bySea(p.h, t), from: p.h }); r = G.ratio(t, now, own(t)); } return r; };
const arrowRun = p => {
  const n = p.n, t = next(p); p.why = '';
  if (!t) return end(p, p.st == 'go' ? `Your plan is complete: ${rn(p.r[p.r.length - 1])} is in friendly hands.` : '', 'good');
  if (!atWar(n, own(t))) { if (p.st == 'go') return end(p, `Your attack plan towards ${rn(p.r[p.r.length - 1])} is over, because you are not at war with ${the(own(t))}.`); p.why = 'peace'; }
  const F = sides(p, t); if (!F.length) return end(p, `Your attack plan towards ${rn(p.r[p.r.length - 1])} has no starting point left.`, 'bad');
  if (!F.includes(p.h)) p.h = F.slice().sort((a, b) => men(n, b) - men(n, a))[0]; lead(p);
  const B = S().bat[t], need = K.need[p.care], wait = p.why == 'peace'; if (p.st == 'go') p.b = Math.max(0, p.b - K.tired * 2); else p.b = Math.min(K.arrow, p.b + (men(n, p.h) ? K.arrow / K.prep * 2 : 0));
  if (wait) { const u = coming(p, p.h); for (const f of pool(p, p.h, F).slice(0, 8)) { if (men(n, p.h) + ground(u) > 14 || ground(u) > 8) break; const s = spare(p, f); if (ground(s) && send(p, f, p.h, s)) s.forEach((x, i) => u[i] += x); } return; }
  if (B) { if (!B.att.some(a => access(n, a.n))) { p.why = 'other'; return; } const all = B.att.map(a => ({ n: a.n, u: a.u, sea: a.sea, from: a.from })), r = G.ratio(t, all, own(t)); p.why = 'fight'; if (r < need && p.st == 'go') { const A = shape(p, t, F).filter(a => !coming(p, t).some(x => x)); if (A.length && G.ratio(t, [...all, ...A], own(t)) > r) tag(p, G.assault(n, t, A.map(a => [a.from, a.u]))); } gather(p, t, F, need); return; }
  if (ground(coming(p, t))) { p.why = 'march'; return; }
  const land = F.filter(f => !bySea(f, t) || canLand(n, f, t)); if (!land.length) { p.why = 'sea'; gather(p, t, F, need); return; }
  if (p.st == 'ready' && p.auto && ready(p)) { p.st = 'go'; p.d1 = S().day; }
  const A = shape(p, t, land), r = A.length ? G.ratio(t, A, own(t)) : 0, bad = G.we ? G.we.patience(n, t) * [1, .5, 0][p.care] : 0;
  if (p.st == 'go' && r >= need + bad) { tag(p, G.assault(n, t, A.map(a => [a.from, r > 3.5 ? a.u.map(x => Math.ceil(x * .5)) : a.u]))); p.why = 'march'; p.slow = 0; return; }
  const r1 = gather(p, t, F, need + bad); if (p.st == 'go') { p.why = r >= need ? 'wea' : F.some(f => G.resting(f, n)) && r1 < need ? 'rest' : r1 >= need + bad ? 'come' : r1 >= need ? 'wea' : 'few'; if (p.why == 'few') p.slow = (p.slow || 0) + 2; else p.slow = 0; }
};
const tag = (p, ms) => { for (const m of ms) m.bp = p.id; };
// ---------- a front line ----------
const frontRun = p => {
  const n = p.n, L = p.r.filter(id => mine(n, id)); if (!L.length) return end(p, `Your line at ${rn(p.r[0])} is broken. The plan is over.`, 'bad'); p.why = '';
  // take back what was lost
  for (const t of p.r) if (hostile(n, t) && !S().bat[t] && !ground(coming(p, t))) { const F = sides(p, t).filter(f => !bySea(f, t) || canLand(n, f, t)), A = F.map(f => { const u = (army(n, f) || [0, 0, 0, 0]).slice(0, 4); u[3] = 0; if (taken(p, f) || S().bat[f] || G.resting(f, n)) return { u: [0, 0, 0, 0] }; if (u[0]) u[0] -= Math.min(u[0], Math.max(1, Math.ceil(threat(n, f, t) * .4))); return { n, u, sea: bySea(f, t), from: f }; }).filter(a => ground(a.u)); if (A.length && G.ratio(t, A, own(t)) >= 1.3) { tag(p, G.assault(n, t, A.map(a => [a.from, a.u]))); p.why = 'back'; } }
  const W = {}, H = {}; let w = 0, h = 0; for (const id of L) { W[id] = (threat(n, id) + 1.5) * (isP(n) && POWERS[n].cap == id ? 1.5 : 1); H[id] = men(n, id) + ground(coming(p, id)); w += W[id]; h += H[id]; }
  const foe = sum(L.map(id => threat(n, id))), want = Math.max(L.length * 2, Math.ceil(foe * 1.1));
  const gap = id => (h * W[id]) / w - H[id], worst = () => L.slice().sort((a, b) => gap(b) - gap(a))[0]; p.h = L.slice().sort((a, b) => W[b] - W[a])[0]; lead(p);
  if (h < want) for (const f of pool(p, p.h, p.r).slice(0, 10)) { if (h >= want) break; const u = spare(p, f); if (!ground(u)) continue; h += ground(u); const to = worst(); if (send(p, f, to, u)) H[to] += ground(u); else h -= ground(u); }
  for (let i = 0; i < 4; i++) { const to = worst(), from = L.slice().sort((a, b) => gap(a) - gap(b))[0], x = Math.floor(Math.min(gap(to), -gap(from))); if (x < 1 || to == from || S().bat[from] || G.resting(from, n)) break; const a = army(n, from); if (!a || ground(a) - x < 1) break; const u = [0, 0, 0, 0]; let k = x; for (const j of [0, 2, 1]) { const y = Math.min(k, a[j]); u[j] = y; k -= y; } if (!send(p, from, to, u)) break; H[from] -= x; H[to] += x; }
  p.b = Math.min(K.front, p.b + K.front / 6); p.us = L.reduce((v, id) => v + men(n, id), 0); p.them = foe; if (!p.why && h < foe * .7) p.why = 'thin';
};
const run = p => { if (!alive(p.n)) return end(p); p.k == 'arrow' ? arrowRun(p) : frontRun(p); };
// ---------- rival powers ---------- their arrows say where they want to go. Their armies move as before (ai.js), only with an aim.
const think = n => {
  const E = enemies(n).filter(e => isP(e) && alive(e)); if (!E.length || of(n).length || roll() > .5) return; let best = null; const seeds = MAP.R.filter(r => mine(n, r.id) && adj(r.id).some(a => E.includes(own(a)))).map(r => r.id); if (!seeds.length) return;
  for (const r of MAP.R) { const c = own(r.id); if (!E.includes(c)) continue; const worth = S().r[r.id].ind + (POWERS[c].cap == r.id ? 8 : 0) + ((CLAIMS[n] || []).includes(r.id) ? 6 : 0) + (S().r[r.id].o == n ? 6 : 0); if (worth < 4) continue; const d = Math.min(...seeds.map(s => dist(s, r.id))), v = worth - d / 220; if (!best || v > best.v) best = { v, t: r.id, c }; }
  if (!best) return; const c = chain(seeds, best.t, id => own(id) == best.c || hostile(n, id)); if (!c || !c.length || c.length > 5) return; const h = adj(c[0]).find(a => seeds.includes(a)) || seeds[0]; add({ n, k: 'arrow', r: c, h, st: 'ready', care: 1, foe: best.c, ai: 1 });
};
const rival = p => { const t = next(p), old = S().day - p.d; if (!alive(p.n) || !t || !atWar(p.n, own(t)) || old > 300) return end(p); if (old >= K.prep) p.st = 'go'; p.b = p.st == 'go' ? Math.max(0, p.b - K.tired * 2) : Math.min(K.arrow, p.b + K.arrow / K.prep * 2); const F = sides(p, t); if (F.length) p.h = F.includes(p.h) ? p.h : F[0]; };
const pull = (n, t) => { for (const p of all()) if (p.ai && p.n == n && p.r.includes(t)) return p.st == 'go' ? 1.25 : 1.1; return 1; };
// ---------- time ----------
const tick = () => { const d = S().day; if (d % 30 == 12) for (const n of G.powers()) if (n != me()) think(n); if (d % 2 || !all().length) return; for (const p of all().slice()) { if (p.ai) { if (p.n == me()) end(p); else rival(p); } else if (p.n != me()) end(p); else if (p.k == 'arrow' || d % 4 == 0) run(p); } };
// What a plan is worth in a battle. Fights call G.gl.mul, so it joins there. battle.js shows it as its own line.
const worth = (n, role, id) => { for (const p of all()) if (p.n == n && (p.k == 'front') == (role == 'd') && p.b && p.r.includes(id)) return 1 + p.b * (p.ai ? .3 : 1); return 1; };
if (G.gl) { const m0 = G.gl.mul; G.gl.mul = (n, i, role, id) => m0(n, i, role, id) * worth(n, role, id); }
// ---------- words ----------
const last = p => p.r[p.r.length - 1], name = p => p.k == 'front' ? p.r.length > 1 ? `Line from ${rn(p.r[0])} to ${rn(last(p))}` : `Hold ${rn(p.r[0])}` : `Attack towards ${rn(last(p))}`;
const say = p => { const t = next(p), T = t && rn(t), prep = Math.round(p.b / K.arrow * 100);
  if (p.k == 'front') return p.why == 'back' ? 'Taking back lost ground.' : p.why == 'thin' ? `Too few troops: ${p.us || 0} against ${p.them}.` : p.them ? `Holding with ${p.us} units against ${p.them}.` : p.us == null ? 'The troops are taking their places.' : `${p.us} units stand guard.`;
  if (!t) return 'Done.'; const to = own(t); if (p.why == 'peace') return `Troops gather in ${rn(p.h)}. It waits until you are at war with ${the(to)}.`;
  return { fight: `Fighting for ${T}.`, other: `Someone else is fighting for ${T}.`, march: `On the way to ${T}.`, sea: `Enemy fleets rule the sea, so nobody can land in ${T}.`, wea: `Waiting for better weather before ${T}.`, rest: `Resting before ${T}.`, come: `More troops are on the way, then ${T}.`, few: `Waiting for more troops to take ${T}.` }[p.why] || (p.st == 'go' ? `Next: ${T}.` : `Getting ready in ${rn(p.h)}, ${prep}% prepared.`); };
return { all, of, get, front, arrow, end, go, setCare, general, nextGeneral, busy, next, planned, pull, tick, worth, name, say, run, last, chain, K, full };
})();
