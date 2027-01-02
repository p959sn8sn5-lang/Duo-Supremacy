// The rules. No drawing in here: it runs the same in the page and in the automatic tests.
'use strict';
globalThis.G = (() => {
const RM = {}; MAP.R.forEach(r => RM[r.id] = r);
const PID = Object.keys(POWERS);
let S = null;
// G.still(f): while f runs nothing in the world may change, so the rules below may remember what they worked out (G.kept). Forgotten when f ends. G.plain = 1 switches the remembering off: node tools/think.js --check plays both ways and compares.
let kept = null; const still = f => { if (kept || G.plain) return f(); kept = {}; try { return f(); } finally { kept = null; } }, keep = (k, x, f) => { if (!kept) return f(x); const m = kept[k] ||= {}, v = m[x]; return v !== undefined ? v : m[x] = f(x); };
const G = { RM, PID, still, keep, get kept() { return kept; }, get S() { return S; }, get off() { return OFF; } };

// ---------- small helpers ----------
const rnd = () => { let t = S.seed = (S.seed + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((x, y) => x + y, 0);
// The clock. A world may begin on a later day of the count (G.off is the day that is 1 January 1936), and may run through old times faster: cal is
// a list of [first year, calendar days in one game day] up to 1936. G.date and G.year count game days and give months and seasons. G.cy, G.dateText and G.yt give the calendar.
let OFF = 0, cal = null, life = null;
const steps = (l, max) => { const o = []; let d = 0; for (let i = l.length - 2; i >= 0; i--) { const r = Math.min(max, l[i][1]), a = l[i][0], b = l[i + 1][0]; o.push({ r, b, y: a, len: (b - a) * 365.25 / l[i][1], top: 0 }); } let top = 1936; for (const s of o) { s.d1 = -d; d += s.len; s.d0 = -d; s.top = top; top -= s.len * s.r / 365.25; } return o; };
const setCal = (l, off = 0) => { cal = l ? steps(l, 1e9) : null; life = l ? steps(l, 12) : null; OFF = off; };
const back = (t, e) => { for (const s of t) if (e > s.d0) return s.top - (s.d1 - e) * s.r / 365.25; const s = t[t.length - 1]; return s.top - (s.d1 - e) * s.r / 365.25; };
const span = l => Math.round(steps(l, 1e9).reduce((a, s) => a + s.len, 0));
const date = (d = S ? S.day : G.t0 || 0) => new Date(Date.UTC(1936, 0, 1 + d - OFF));
const year = (d = S ? S.day : G.t0 || 0) => 1936 + (d - OFF) / 365.25; // in game years of 365 days, also before 1936
const cy = (d = S ? S.day : G.t0 || 0) => cal && d < OFF ? back(cal, d - OFF) : year(d); // on the calendar
const dayAt = y => { if (!cal || y >= 1936) return Math.round((y - 1936) * 365.25) + OFF; for (const s of cal) if (y >= s.y) return Math.round(s.d1 - (s.b - y) * 365.25 / s.r) + OFF; return Math.round(cal[cal.length - 1].d0) + OFF; };
const lin = y => !cal || y >= 1936 ? y : year(dayAt(y)), unlin = y => !cal || y >= 1936 ? y : cy((y - 1936) * 365.25 + OFF); // a calendar year in game years, and back
const lifeAt = (d = S ? S.day : G.t0 || 0) => life && d < OFF ? back(life, d - OFF) : 1936 + (d - OFF) / 365.25;                         // people grow old at most 12 times faster
const rate = (d = S ? S.day : G.t0 || 0) => { if (!cal || d >= OFF) return 1; for (const s of cal) if (d - OFF > s.d0) return s.r; return cal[cal.length - 1].r; };
const yt = y => { y = Math.floor(y); return y < 1 ? 1 - y + ' BC' : '' + y; };
const age = () => cal ? S && S.ag || 1 : 5;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateText = (d = S ? S.day : G.t0 || 0) => { if (cal && d < OFF) { const y = cy(d); return MONTHS[Math.min(11, Math.floor((y - Math.floor(y)) * 12))] + ' ' + yt(y); } const t = date(d); return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); };
const isP = n => !!POWERS[n];
const nm = n => isP(n) ? POWERS[n].name : MINORS[n] ? MINORS[n][0] : NEWN[n] ? NEWN[n][0] : n;
const the = n => ((globalThis.ARTICLE && ARTICLE(n)) ?? (n == 'USA' || n == 'SOV' || n == 'NED' || n == 'BAL' || n == 'CAR' || n == 'PRU' || /^(PHL|SML|SAH|EQT|WAU|EAF)$/.test(n)) ? 'the ' : '') + nm(n);
const The = n => { const t = the(n); return t[0].toUpperCase() + t.slice(1); };
const rn = id => RM[id].name;
const mod = n => (isP(n) && POWERS[n].mods) || {};
const N = n => S.n[n];
const alive = n => S.n[n] && S.n[n].alive;
const powers = () => PID.filter(alive);
// The ancient start: one game day is a month there, so soldiers are cheaper to raise and feed (by age), capitals have walls until gunpowder, and great powers leave the player alone at first.
const OLDWAR = { unit: [1, .6, .6, .75, .9, 1], wall: 1.3, quiet: 730, tension: .4, exile: 60, young: 1461 };
const thrift = () => cal ? OLDWAR.unit[age()] : 1, walls = (n, id) => cal && age() < 3 && isP(n) && POWERS[n].cap == id && S.r[id].c == n ? OLDWAR.wall : 1;
const quietTill = () => (G.t0 || 0) + (G.gs && G.gs.x('quiet') != null ? G.gs.x('quiet') * 365 : S.hard === 0 ? 1461 : cal && (S.hard ?? 1) == 1 ? OLDWAR.quiet : 0);
const cost = (n, i) => MAKE[i].cost * (i < 4 ? thrift() : 1) * ((mod(n).cost || [])[i] || 1) * (G.te && S.n[n].te ? G.te.cost(n, i) : 1) * (G.pol ? G.pol.price(n, i) * (i < 4 ? G.sm.unit() : 1) : 1);
// All regions of this game as one flat list, because looking them up by name hundreds of thousands of times a year was the slowest thing in the game.
let flat = [], fr = null, fm = null; const RL = () => { if (fr !== S.r || fm !== MAP.R || flat.length != fm.length) { fr = S.r; fm = MAP.R; flat = fm.map(r => S.r[r.id]); } return flat; };
const regs = n => { if (kept) { if (kept.regs) return kept.regs[n] ? kept.regs[n].slice() : []; if (kept.reg1) { const o = kept.regs = {}, l = RL(), m = MAP.R; for (let i = 0; i < l.length; i++) (o[l[i].c] ||= []).push(m[i].id); return o[n] ? o[n].slice() : []; } kept.reg1 = 1; } const l = RL(), m = MAP.R, out = []; for (let i = 0; i < l.length; i++) if (l[i].c == n) out.push(m[i].id); return out; };
const adj = id => RM[id].n.concat(RM[id].s);
const bySea = (a, b) => !RM[a].n.includes(b);
const dist = (a, b) => { const A = RM[a], B = RM[b]; let dx = Math.abs(A.x - B.x); dx = Math.min(dx, MAP.W - dx); const lat = Math.cos((A.y + B.y) / 2 / MAP.H * 2.4 - 1.35); return Math.hypot(dx, A.y - B.y) * 11 * Math.max(.35, lat); };
const isCore = (id, n) => isP(n) && POWERS[n].core.includes(id);
const st = (id, n) => S.r[id].st[n] || (S.r[id].st[n] = [0, 0, 0, 0]);
const units = u => u ? u[0] + u[1] + u[2] + u[3] : 0;
const ground = u => u ? u[0] + u[1] + u[2] : 0;

// ---------- relations ----------
const atWar = (a, b) => { const l = S.war; for (let i = 0; i < l.length; i++) { const w = l[i]; if (w.a == a ? w.b == b : w.a == b && w.b == a) return true; } return false; };
const enemies = n => { const l = S.war, out = []; for (let i = 0; i < l.length; i++) { const w = l[i]; if (w.a == n) out.push(w.b); else if (w.b == n) out.push(w.a); } return out; };
const op = (a, b) => (isP(a) && N(a).op[b]) || 0;            // what a thinks of b, -100..100
const tr = (a, b) => isP(a) ? (N(a).tr[b] ?? 50) : 50;       // how far a trusts b's word, 0..100
const addOp = (a, b, v) => { if (isP(a) && isP(b) && a != b) N(a).op[b] = clamp(op(a, b) + v, -100, 100); };
const addTr = (a, b, v) => { if (isP(a) && isP(b) && a != b) N(a).tr[b] = clamp(tr(a, b) + v, 0, 100); };
const live = c => !c.end;
const T = () => S.tre;
const clausesOf = (a, b, k) => T().filter(t => (t.a == a && t.b == b) || (t.a == b && t.b == a)).flatMap(t => t.cl.filter(c => c.k == k && live(c)).map(c => ({ t, c })));
const boss = n => N(n) && N(n).pup;
const bound = (a, b, k) => { const l = S.tre; for (let i = 0; i < l.length; i++) { const t = l[i]; if (t.a == a ? t.b != b : t.a != b || t.b != a) continue; const q = t.cl; for (let j = 0; j < q.length; j++) if (q[j].k == k && !q[j].end) return true; } return false; };
const allied = (a, b) => { if (a == b) return false; const x = boss(a), y = boss(b); return x == b || y == a || !!x && x == y || bound(a, b, 'ally'); };
const nap = (a, b) => bound(a, b, 'nap');
const allies = n => Object.keys(S.n).filter(x => alive(x) && allied(n, x));
const shareFoe = (a, b) => a != 'XEN' && b != 'XEN' && !atWar(a, b) && foe2(a, b);
const foe2 = (a, b) => { const l = S.war; for (let i = 0; i < l.length; i++) { const w = l[i], e = w.a == a ? w.b : w.b == a ? w.a : null; if (e && atWar(b, e)) return true; } return false; };
const access = (n, c) => { if (!kept) return access0(n, c); const m = (kept.access ||= {})[n] ||= {}; return m[c] ??= mates(n, c) || access1(n, c); }, access1 = (n, c) => n != 'XEN' && c != 'XEN' && !!(G.wy && G.wy.may(n, c) || S.mn && S.mn.d[c] && /[bp]/.test(S.mn.d[c][n] || '')),
  // the same answer as allied or shareFoe, from two short lists instead of every war and treaty for each pair
  mates = (a, b) => { if (a == b) return true; const k = kept.sides ||= { foe: {}, tie: {} }; if (!k.on) { k.on = 1; for (const w of S.war) { (k.foe[w.a] ||= []).push(w.b); (k.foe[w.b] ||= []).push(w.a); } for (const t of S.tre) for (const c of t.cl) if (c.k == 'ally' && !c.end) { (k.tie[t.a] ||= []).push(t.b); (k.tie[t.b] ||= []).push(t.a); } }
    if (a == 'XEN' || b == 'XEN') return false; const x = boss(a), y = boss(b); if (x == b || y == a || x && x == y || k.tie[a] && k.tie[a].includes(b)) return true; const f = k.foe[a], g = k.foe[b]; return !!f && !!g && !f.includes(b) && f.some(e => g.includes(e)); }, access0 = (n, c) => n == c || n != 'XEN' && c != 'XEN' && ( allied(n, c) || shareFoe(n, c) || !!(G.wy && G.wy.may(n, c) || S.mn && S.mn.d[c] && /[bp]/.test(S.mn.d[c][n] || '')));
const openAllies = (n, viewer) => allies(n).filter(x => boss(n) == x || boss(x) == n || clausesOf(n, x, 'ally').some(({ t }) => !t.sec || t.a == viewer || t.b == viewer || t.known.includes(viewer)));

// ---------- strength ----------
const mil = n => { if (kept) { if (kept.mil1) return (kept.mil ||= mils())[n] || 0; kept.mil1 = 1; } let v = 0; for (const r of RL()) { const u = r.st[n]; if (u) v += u[0] * 10 + u[1] * 28 + u[2] * 18 + u[3] * 20; } for (const m of S.mv) if (m.n == n) v += m.u[0] * 10 + m.u[1] * 28 + m.u[2] * 18 + m.u[3] * 20; return v; };
const indOf = n => keep('indOf', n, n => { let v = 0; for (const id of regs(n)) v += G.pol.eff(id, n); return v; });
// Army strength of every country in one go, for when a second one is asked for.
const mils = () => { const o = {}; for (const r of RL()) for (const n in r.st) { const u = r.st[n]; if (u) o[n] = (o[n] || 0) + (u[0] * 10 + u[1] * 28 + u[2] * 18 + u[3] * 20); } for (const m of S.mv) o[m.n] = (o[m.n] || 0) + (m.u[0] * 10 + m.u[1] * 28 + m.u[2] * 18 + m.u[3] * 20); return o; };
const strength = n => kept ? keep('strength', n, strength0) : strength0(n), strength0 = n => mil(n) + indOf(n) * 5;
const side = (n, viewer) => strength(n) + sum(openAllies(n, viewer).map(x => strength(x) * .6));
const atPeace = n => { const l = S.war; for (let i = 0; i < l.length; i++) if (l[i].a == n || l[i].b == n) return false; return true; };
const prodMod = n => n == 'USA' && !G.t0 ? (atPeace(n) ? clamp(.38 + S.ten / 130, .38, 1) : 1) : n == 'CHN' ? (N(n).united ? 1 : .6) : 1;
const output = n => keep('output', n, n => indOf(n) * .3 * prodMod(n) * G.pol.prod(n) * G.sm.prod(n) * G.te.mul(n, 'prod') * hard(n, 'make'));  // per month
const upkeep = n => mil(n) * .007 * thrift();
const flow = (n, k) => { let v = 0; for (const t of T()) for (const c of t.cl) if (c.k == k && live(c)) { if (c.to == n) v += c.x; if (c.from == n) v -= c.x; } return v; };
const pups = () => Object.keys(S.n).filter(p => S.n[p].pup && alive(p)), tribute = n => { let v = 0; for (const p of kept ? kept.pups ||= pups() : pups()) { const b = S.n[p].pup; if (b != n && p != n) continue; const x = output(p) * .3; if (b == n) v += x; if (p == n) v -= x; } return v; };
const net = n => still(() => { const made = output(n); return Math.max(made * .25, made * (1 - G.nv.loss(n)) - upkeep(n) + flow(n, 'ind') + tribute(n) + G.mn.inc(n)); });
const count = (n, i) => { let v = 0; for (const r of RL()) { const u = r.st[n]; if (u) v += u[i]; } for (const m of S.mv) if (m.n == n) v += m.u[i]; return v; };
const motors = n => { let v = 0; for (const r of RL()) { const u = r.st[n]; if (u) v += u[1] + u[3]; } for (const m of S.mv) if (m.n == n) v += m.u[1] + m.u[3]; return v; };
const oil = n => kept ? keep('oil', n, oil0) : oil0(n), oil0 = n => { const have = Math.max(0, 1 + sum(regs(n).map(id => RM[id].oil)) + flow(n, 'oil') + G.hi.plus(n, 'oil') + G.mn.oil(n) + G.te.eff(n, 'oil') + G.bl.oil(n)), need = (motors(n) * .25 + (G.fw ? G.fw.burn(n) : 0)) * Math.max(.1, 1 - G.te.eff(n, 'need')); return { have, need, r: need <= have || isP(n) && G.bl.stock(n) > .5 ? 1 : Math.max(0, have) / need }; };
const navyOf = n => N(n).navy || 0;
const navySide = (n, z) => S.nv ? G.nv.side(n, z) : navyOf(n) + sum(enemies(n).length ? Object.keys(S.n).filter(x => x != n && alive(x) && shareFoe(n, x)).map(x => navyOf(x) * .6) : [0]);
const seaRatio = (n, foe, z) => { if (S.nv) return G.nv.share(n, foe, z); const a = navySide(n), b = navySide(foe); return a + b ? a / (a + b) : .5; };
const canLand = (n, foe, z) => S.nv ? G.nv.canLand(n, foe, z) : navySide(foe) <= 2.5 * navySide(n) || navySide(foe) <= 2;   // a much bigger navy blocks landings
const landMul = (n, foe, z) => { const p = (.6 * (1 - seaRatio(n, foe, z)) + .15) * (1 - Math.min(.65, S.nv ? G.nv.land(n, z) * .16 : 0)); return 1 - p * (mod(n).land ? .5 : 1); };
const homeLost = n => { if (!isP(n)) return 0; const w = id => RM[id].ind + RM[id].mp * .3, c = POWERS[n].core; return sum(c.filter(id => S.r[id].c != n && S.r[id].c != 'XEN' && !(G.cw && G.cw.foe(n, S.r[id].c)) && !allied(n, S.r[id].c)).map(w)) / (sum(c.map(w)) || 1); };
const winter = () => { const m = date().getUTCMonth(); return m == 11 || m < 2; };

// ---------- news and stops ----------
const news = (t, kind = '', who = []) => { S.log.push({ d: S.day, t, k: kind, w: who }); if (S.log.length > 260) S.log.splice(0, 60); G.onNews && G.onNews(t, kind, who); };
const story = t => { S.story.push({ d: S.day, t }); G.onStory && G.onStory(t); };
// Small news does not stop the clock unless the player asks for everything (S.calm = 0). It still shows as a line on the map and under History.
const small = o => o.k == 'arrive' ? !((globalThis.TYPES && TYPES[o.t] || globalThis.SHIPS && SHIPS[o.t] || {}).of) : o.k == 'year' ? o.y % 5 : o.k == 'spy' ? o.w == 'first' || o.w == 'old' : o.k == 'news' ? !o.art && !o.bad && !(o.who || []).includes(S.me) && /^New government| surrenders$| joins | attacks /.test(o.title) && !((o.who || []).length == 2 && o.who.every(isP)) : false;
const stop = o => { if (S.over) return; const w = G.sift ? G.sift(o) : 0; if (w == 2) return; if (!w && S.calm !== 0 && small(o)) { G.onSmall && G.onSmall(o); return; } S.q.push(o); };            // time waits until the player answers
const me = () => S.me;
// How hard the game is for the player: 0 gentle, 1 normal, 2 hard. Old saves are normal.
const HARD = { home: [1.3, 1, 1], fight: [1.25, 1, .88], make: [1.25, 1, .88], fear: [1.6, 1, .85] }, hard = (n, k) => S && n == S.me ? HARD[k][S.hard ?? 1] : 1;

// ---------- combat ----------
// Troops with a skill count by their share of the army (see troops.js): what walls still do to attackers, how well they land, how many planes the guns let through.
const storm = (n, id, i, sea) => 1 - (1 - G.bl.hold(id, i, sea)) * (1 - Math.min(1, G.te.skill(n, i, 'wall'))), ashore = (n, i) => 1 + G.te.skill(n, i, 'shore'), flak = l => 1 / (1 + .25 * sum(l.map(s => s.u[2] ? s.u[2] * G.te.skill(s.n, 2, 'sky') : 0)));
const roleMul = (n, i, role, id, sea, foe, from) => {
  const t = TERRAIN[RM[id].t], m = mod(n); let v = UNITS[i][role == 'a' ? 'atk' : 'def'] * ((m[role == 'a' ? 'atk' : 'def'] || [])[i] || 1) * G.te.unit(n, i, role, RM[id].t) * (G.we ? G.we.mul(n, i, role, id, sea, from) : 1) * hard(n, 'fight') * (G.fr ? G.fr.fight(n) : 1) * (G.gl ? G.gl.mul(n, i, role, id) : 1) * (G.qt ? G.qt.mul(n, role) : 1) * (role == 'd' && isCore(id, n) ? hard(n, 'home') : 1);
  if (i == 1) v *= t.tan * 1;
  if (i == 1 || i == 3) v *= .5 + .5 * oil(n).r;
  if (role == 'a') {
    if (access(n, S.r[id].c) == false || atWar(n, S.r[id].c)) v *= storm(n, id, i, sea);
    if (i == 0 && RM[id].t == 'jungle' && !m.jungle) v *= .85;
    if (n == 'SOV' && S.day < 1827) v *= .75;
    if (sea) { v *= landMul(n, foe, G.nv.edge(from || id, id)) * ashore(n, i); if (isP(foe) && mod(foe).landDef && isCore(id, foe)) v *= mod(foe).landDef; }
  } else {
    v *= t.def;
    if (m.home && isCore(id, n)) v *= m.home;
    if (m.fort && m.fort[id] && S.r[id].c == n) v *= m.fort[id]; else v *= walls(n, id);
  }
  return v;
};
// Planes of side `ns` that are based in or next to the battle region.
const airAt = (id, ns, foes) => { let v = 0; for (const a of [id, ...adj(id)]) for (const n of ns) { const u = S.r[a].st[n]; if (u && u[3]) v += u[3] * G.bl.wing(a) * (.5 + .5 * oil(n).r) * ((mod(n).atk || [])[3] || 1) * G.te.air(n, RM[id].t); } return (G.ac ? G.ac.over(id, ns, v) : v) * (G.we ? G.we.air(id) : 1); };
const sidePower = (list, role, id, air, foeAir, foe) => {
  let p = 0, kinds = [0, 0, 0], screen = 0, guns = 0;
  for (const s of list) for (let i = 0; i < 3; i++) if (s.u[i]) kinds[i] = 1, i < 2 ? screen += s.u[i] : guns += s.u[i];
  const gunMul = guns > screen ? (screen + .35 * (guns - screen)) / guns : 1;
  for (const s of list) for (let i = 0; i < 3; i++) if (s.u[i]) p += s.u[i] * s.m[i] * (i == 2 ? gunMul : 1);
  p *= (1 + .1 * (sum(kinds) - 1)) * (G.fw ? G.fw.crowd(list, role, id) : 1);
  if (p) p += Math.min(air, p * .5) * UNITS[3].atk * .8;
  return p * (1 + .2 * (air - foeAir) / (air + foeAir + 2));
};
const bodies = list => sum(list.map(s => s.u[0] * UNITS[0].hp + s.u[1] * UNITS[1].hp + s.u[2] * UNITS[2].hp));
const setup = (id, att, foe) => still(() => setup0(id, att, foe)), setup0 = (id, att, foe) => { // att: [{n,u,sea}]
  const ns = [...new Set(att.map(a => a.n))];
  const A = att.map(a => { const fed = G.su.mul(a.n, a.from && access(a.n, S.r[a.from].c) ? a.from : id); return ({ n: a.n, u: a.u.slice(), src: a, m: [0, 1, 2].map(i => roleMul(a.n, i, 'a', id, a.sea, foe, a.from) * fed * (G.cm ? G.cm.mul(a.n, id, 'a', i, a.sea, a.from) : 1) * (G.am ? G.am.mul(a.n, id, a) : 1)) }); });
  const guard = !S.bat[id] && foe ? guards(id) : 0; if (guard && !S.r[id].st[foe]) S.r[id].st[foe] = [0, 0, 0, 0];
  const D = Object.keys(S.r[id].st).filter(n => ns.some(a => atWar(a, n) || (foe && n == foe))).map(n => { const fed = G.su.mul(n, id); return ({ n, u: S.r[id].st[n].map((x, i) => x + (i == 0 && n == foe ? guard : 0)), src: S.r[id].st[n], m: [0, 1, 2].map(i => roleMul(n, i, 'd', id, false, ns[0]) * fed * (G.cm ? G.cm.mul(n, id, 'd', i) : 1) * (G.am ? G.am.mul(n, id) : 1)) }); });
  return { A, D, aa: airAt(id, ns) * G.bl.sky(id) * flak(D), da: airAt(id, foe ? [foe, ...D.map(d => d.n).filter(n => n != foe)] : D.map(d => d.n)) * flak(A) };
};
const lossOrder = [.62, .2, .18];
const hit = (list, dmg, acc, r) => { // spread damage, infantry first. returns leftover damage
  acc += dmg;
  for (let g = 0; g < 50; g++) {
    const tot = [0, 1, 2].map(i => sum(list.map(s => s.u[i]))); if (!sum(tot)) return 0;
    const w = tot.map((t, i) => t ? lossOrder[i] * (1 + t * .2) : 0); let k = r() * sum(w), i = 0; while (i < 2 && (k -= w[i]) > 0) i++;
    while (!tot[i]) i = (i + 1) % 3;
    if (acc < UNITS[i].hp) return acc;
    acc -= UNITS[i].hp; const s = list.filter(s => s.u[i]); s[Math.floor(r() * s.length)].u[i]--;
  }
  return acc;
};
const RATE = .011;
// Chance to win, from playing the battle out many times.
const odds = (id, att, foe, tries = 60) => {
  const c = setup(id, att, foe); if (!sum(c.D.map(d => ground(d.u)))) return { win: 1, loss: 0, days: 0, c };
  let w = 0, loss = 0, days = 0, seed = 12345; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const a0 = bodies(c.A), d0 = bodies(c.D);
  for (let t = 0; t < tries; t++) {
    const A = c.A.map(s => ({ ...s, u: s.u.slice() })), D = c.D.map(s => ({ ...s, u: s.u.slice() })); let xa = 0, xd = 0, k = 0;
    while (k++ < 250) { const pa = sidePower(A, 'a', id, c.aa, c.da), pd = sidePower(D, 'd', id, c.da, c.aa); xd = hit(D, pa * RATE * (.3 + 1.4 * r()), xd, r); xa = hit(A, pd * RATE * (.3 + 1.4 * r()), xa, r); if (bodies(D) <= d0 * .34) { w++; break; } if (bodies(A) <= a0 * .25) break; }
    loss += 1 - bodies(A) / a0; days += k;
  }
  return { win: w / tries, loss: loss / tries, days: days / tries, c };
};
// Quick estimate for the computer: above 1 favors the attacker.
const ratio = (id, att, foe) => { const c = setup(id, att, foe), d = bodies(c.D); if (!d) return 99; const pa = sidePower(c.A, 'a', id, c.aa, c.da), pd = sidePower(c.D, 'd', id, c.da, c.aa); return Math.sqrt((pa * bodies(c.A)) / (pd * d)); };

// ---------- movement ----------
const spd = (n, i, sea) => sea ? 420 : UNITS[i].kmd * (mod(n).spd || 1) * G.te.spd(n, i) * (i == 1 ? mod(n).spdTan || 1 : 1);
// A march over a large region, from 1936 on: the first `near` of the way count in full, the rest `far`.
const LONGWAY = globalThis.LONGWAY = { near: 800, far: .5 }, wayLen = (a, b) => { const d = dist(a, b); return age() < 5 || d <= LONGWAY.near ? d : LONGWAY.near + (d - LONGWAY.near) * LONGWAY.far; };
const legDays = (n, a, b, u) => { const sea = bySea(a, b), slow = Math.min(...u.map((x, i) => x ? spd(n, i, sea && i != 3) : 1e9)), friendly = access(n, S.r[b].c); return Math.max(2, Math.round((sea && ground(u) ? 6 : 2) + (sea && G.fy && ground(u) ? G.fy.far(a, b) : sea ? dist(a, b) : wayLen(a, b)) / slow / (sea ? 1 : G.bl.fast(a, b, n)) * (friendly ? sea ? 1 : .5 : 1.5) * (G.we ? G.we.slow(n, a, b, sea) : 1))); };
// Shortest way through friendly land, ending at `to` (which may be hostile). null if there is none.
const route = (n, from, to) => still(() => route0(n, from, to)) || (G.fy ? G.fy.ship(n, from, to) : null), route0 = (n, from, to) => {
  const D = { [from]: 0 }, prev = {}, open = [from], done = new Set();
  while (open.length) {
    let k = 0; for (let i = 1; i < open.length; i++) if (D[open[i]] < D[open[k]]) k = i; const a = open.splice(k, 1)[0]; if (a == to) break; if (done.has(a)) continue; done.add(a);
    if (a != from && !access(n, S.r[a].c)) continue;
    for (const b of adj(a)) { if (b != to && !access(n, S.r[b].c)) continue; const d = D[a] + dist(a, b) * (bySea(a, b) ? .6 : 1) + 60; if (D[b] == null || d < D[b]) { D[b] = d; prev[b] = a; open.push(b); } }
  }
  if (D[to] == null) return null; const p = [to]; while (p[0] != from) p.unshift(prev[p[0]]); return p;
};
const order = (n, from, to, u) => {
  const have = S.r[from].st[n]; if (!have || from == to) return false; u = u.map((x, i) => Math.min(x, have[i])); if (!units(u)) return false;
  const friendly = access(n, S.r[to].c); if (!friendly && !atWar(n, S.r[to].c)) return false;
  if (!friendly) u[3] = 0; if (!units(u)) return false;
  if (ground(u) && resting(from, n)) return false;
  let p = route(n, from, to); const sky = G.fy ? G.fy.fly(n, from, to, u, p) : 0; if (sky) p = [from, to]; if (!p) return false;
  if (!friendly && bySea(p[p.length - 2], to) && !canLand(n, S.r[to].c, G.nv.edge(p[p.length - 2], to))) return false;
  u.forEach((x, i) => have[i] -= x);
  const m = { id: ++S.uid, n, u, p, i: 0, d0: S.day, d1: S.day + (sky || legDays(n, p[0], p[1], u)) }; if (sky) m.fly = m.safe = 1; S.mv.push(m); if (G.am) G.am.go(m);
  return m;
};
// Several regions attack one target together: everyone waits for the slowest.
const assault = (n, to, list) => { const ms = list.map(([from, u]) => order(n, from, to, u)).filter(Boolean), one = ms.filter(m => m.p.length == 2), d = Math.max(...one.map(m => m.d1)); one.forEach(m => m.d1 = d); return ms; };
const resting = (id, n) => { const r = S.r[id].rs; return r && r.n == n && r.d > S.day ? r.d : 0; };   // after taking a region, troops rest
const tripDays = (n, p, u) => { let d = 0; for (let i = 1; i < p.length; i++) d += legDays(n, p[i - 1], p[i], u); return d; };
const recall = id => { const m = S.mv.find(m => m.id == id); if (!m) return; const a = m.p[m.i], b = m.p[m.i + 1], gone = S.day - m.d0; m.p = [b, a]; m.i = 0; m.back = 1; m.d1 = S.day + Math.max(1, gone); m.d0 = m.d1 - (m.d1 - S.day) * 1; };
const nearest = (n, from) => { let b = null, bd = 1e9; for (const r of MAP.R) if (S.r[r.id].c == n && !S.bat[r.id]) { const d = dist(from, r.id); if (d < bd) bd = d, b = r.id; } return b; };
const home = (n, u, from) => { const b = access(n, S.r[from].c) ? from : nearest(n, from); if (b) u.forEach((x, i) => st(b, n)[i] += x); };
const arrive = m => {
  const to = m.p[m.i + 1], from = m.p[m.i], R = S.r[to], sea = bySea(from, to);
  if (sea && ground(m.u) && !m.safe) { // convoys
    const z = G.nv.edge(from, to), foe = enemies(m.n).filter(e => navyOf(e) > 0).sort((a, b) => navySide(b, z) - navySide(a, z))[0];
    if (foe && rnd() < .4 * (1 - seaRatio(m.n, foe, z)) * Math.min(1, navySide(foe, z))) { let lost = 0; m.u = m.u.map((x, i) => { if (i == 3) return x; const l = Math.round(x * .35); lost += l; return x - l; }); if (lost && (m.n == me() || foe == me())) news(`${The(foe)} sank ${lost} ${adjv(m.n)} unit${lost > 1 ? 's' : ''} on the way to ${rn(to)}.`, 'bad', [m.n, foe]); if (!units(m.u)) return true; }
  }
  if (access(m.n, R.c)) {
    m.i++; if (m.i < m.p.length - 1) { m.d0 = S.day; m.d1 = S.day + legDays(m.n, m.p[m.i], m.p[m.i + 1], m.u); return false; }
    m.u.forEach((x, i) => st(to, m.n)[i] += x); return true;
  }
  if (atWar(m.n, R.c)) {
    if (m.u[3]) { const k = m.u[3]; m.u[3] = 0; home(m.n, [0, 0, 0, k], from); } if (!ground(m.u)) return true;
    const B = S.bat[to];
    if (!B) militia(to);
    if (!B) S.bat[to] = { d: S.day, att: [{ n: m.n, u: m.u, from, sea }], xa: 0, xd: 0, a0: 0, d0: 0 };
    else if (B.att.some(a => a.n == m.n || access(m.n, a.n))) { B.att.push({ n: m.n, u: m.u, from, sea }); B.a0 += bodies([{ u: m.u }]); }
    else home(m.n, m.u, from);
    return true;
  }
  home(m.n, m.u, from); return true;
};
// Attacked home regions of a power raise a home guard once per war, paid from recruits.
const guards = id => { const R = S.r[id], n = R.c; return !isCore(id, n) || R.o != n || (R.hg && S.day - R.hg < 1000) ? 0 : Math.max(0, Math.min(Math.round(RM[id].mp / 3.5), Math.floor(N(n).mp / 10))); };
const militia = id => { const R = S.r[id], n = R.c, k = guards(id); if (k > 0) { R.hg = S.day; N(n).mp -= k * 10; st(id, n)[0] += k; if (n == me()) news(`${rn(id)} raised ${k} home guard infantry.`, 'good', [n]); } };
const adjv = n => isP(n) ? POWERS[n].adj : nm(n);
const retreatTo = (n, id) => { let b = null, s = -1; for (const a of adj(id)) if (access(n, S.r[a].c) && !S.bat[a]) { const v = (bySea(id, a) ? 0 : 5) + ground(S.r[a].st[n]) + (S.r[a].c == n ? 2 : 0); if (v > s) s = v, b = a; } return b; };
const endBattle = (id, won) => {
  const B = S.bat[id], R = S.r[id]; delete S.bat[id];
  const lead = B.att[0] && B.att.slice().sort((a, b) => ground(b.u) - ground(a.u))[0], n = lead && lead.n, was = R.c;
  if (won) {
    for (const d of Object.keys(R.st)) if (B.att.some(a => atWar(a.n, d)) && units(R.st[d])) { const to = retreatTo(d, id), u = R.st[d]; if (to) { u[3] = Math.ceil(u[3] * .7); u.forEach((x, i) => st(to, d)[i] += x); (B.fl ||= []).push([d, to, u.slice()]); } delete R.st[d]; }
    const fromAir = was; capture(id, n);
    for (const a of B.att) a.u.forEach((x, i) => st(id, a.n)[i] += x);
    if (B.fought && (n == me() || was == me())) news(n == me() ? `You took ${rn(id)}.` : `${The(n)} took ${rn(id)} from you.`, n == me() ? 'good' : 'bad', [n, was]);
  } else {
    for (const a of B.att) if (ground(a.u)) home(a.n, a.u, a.from);
    const an = B.an;
    if (an && (an == me() || was == me())) news(an == me() ? `Your attack on ${rn(id)} failed.` : `You held ${rn(id)} against ${the(an)}.`, an == me() ? 'bad' : 'good', [an, was]);
  }
  if (G.pc) G.pc.note(id, won, B, was); if (G.cm) G.cm.ended(id, won, B, was); if (G.am) G.am.ended(id, won, B, was);
  G.onBattle && G.onBattle(id, won, B);
};
const capture = (id, n) => {
  const R = S.r[id], was = R.c; if (was == n) return;
  for (const d of Object.keys(R.st)) if (atWar(d, n)) delete R.st[d];
  // Land an ally (or you) owned before goes back to its owner.
  const o = R.o; R.c = (o != n && alive(o) && access(n, o) && !atWar(n, o)) ? o : n;
  R.pr = 0; R.rs = { n, d: S.day + 12 }; if (N(was)) { if (N(was).mus == id) N(was).mus = bestMuster(was); }
  G.bl.taken(id); checkFall(was, n); dueLand(id);
};
const bestMuster = n => { const c = regs(n); if (!c.length) return null; if (isP(n) && c.includes(POWERS[n].cap)) return POWERS[n].cap; return c.sort((a, b) => S.r[b].ind + isCore(b, n) * 5 - S.r[a].ind - isCore(a, n) * 5)[0]; };
const fight = (id, B) => {
  const R = S.r[id]; B.att = B.att.filter(a => ground(a.u) && atWar(a.n, R.c));
  if (!B.att.length) return endBattle(id, false);
  const c = setup(id, B.att, R.c); B.an = B.att[0].n;
  const A = c.A.map(s => ({ ...s, u: s.src.u })), D = c.D.map(s => ({ ...s, u: s.src }));
  if (!sum(D.map(d => ground(d.u)))) return endBattle(id, true);
  const first = !B.fought; B.fought = 1;
  if (first) { B.a0 = bodies(A); B.d0 = bodies(D); }
  B.d0 = Math.max(B.d0, bodies(D)); B.a0 = Math.max(B.a0, bodies(A));
  const pa = sidePower(A, 'a', id, c.aa, c.da), pd = sidePower(D, 'd', id, c.da, c.aa);
  const la = bodies(A), ld = bodies(D);
  B.xd = hit(D, pa * RATE * (.3 + 1.4 * rnd()), B.xd, rnd); B.xa = hit(A, pd * RATE * (.3 + 1.4 * rnd()), B.xa, rnd);
  B.la = (B.la || 0) + la - bodies(A); B.ld = (B.ld || 0) + ld - bodies(D);
  if (G.pp) { G.pp.lost(A, la - bodies(A)); G.pp.lost(D, ld - bodies(D)); }
  B.pa = pa; B.pd = pd; B.aa = c.aa; B.da = c.da;
  // planes are lost in the air
  for (const [mine, foe, ns] of [[c.aa, c.da, [...new Set(A.map(a => a.n))]], [c.da, c.aa, [...new Set([R.c, ...D.map(d => d.n)])]]]) if (mine && rnd() < .004 + .006 * foe) { const sp = [id, ...adj(id)].flatMap(a => ns.filter(n => (S.r[a].st[n] || [])[3]).map(n => S.r[a].st[n])); if (sp.length) pick(sp)[3]--; }
  if (bodies(D) <= B.d0 * .34) return endBattle(id, true);
  const lead = B.att[0].n;
  if (bodies(A) <= B.a0 * .25 || (lead != me() && S.day - B.d > 6 && bodies(A) < B.a0 * .6 && pa * bodies(A) < pd * bodies(D) * .7)) return endBattle(id, false);
};
const retreat = id => { if (S.bat[id]) endBattle(id, false); };

// ---------- war and peace ----------
const canWar = (a, b) => { if (b == S.me && a != b && S.day < quietTill()) return 'quiet years'; if (cal && a != S.me && b != S.me && a != b && isP(a) && isP(b) && S.day < (G.t0 || 0) + OLDWAR.young && !atWar(a, b) && MAP.R.filter(r => S.r[r.id].o == b).length < 2) return 'quiet years'; /* a young power gets time to grow */ if (boss(b) == a) return 'They are your vassal.'; if (!alive(b) || a == b) return 'gone'; if (atWar(a, b)) return 'already'; if (boss(a)) return `You answer to ${the(boss(a))}.`; if (a == 'USA' && S.ten < 40 && !S.hi.awake && atPeace(a)) return `Neutrality laws forbid it until world tension reaches 40.`; if (truce(a, b)) return `A truce lasts until ${dateText(truce(a, b))}.`; return ''; };
const truce = (a, b) => { const d = S.tru[[a, b].sort().join()]; return d > S.day ? d : 0; };
const tension = (v, why, who) => { const b = S.ten; S.ten = clamp(b + v, 0, 100); if (G.tenLog) G.tenLog(S.ten - b, why, who); return S.ten; };
const reach = (a, b) => { const ok = {}, own = x => { const c = S.r[x].c; return ok[c] ??= c == a || !!alive(c) && allied(a, c); }; for (const r of regs(b)) { const m = RM[r]; if (m.n.some(own) || m.s.some(own)) return true; } return false; };
const breakTreaties = (a, b, kinds) => { let broke = 0; for (const t of T()) if ((t.a == a && t.b == b) || (t.a == b && t.b == a)) for (const c of t.cl) if (live(c) && (!kinds || kinds.includes(c.k))) { if (c.k == 'nap' || c.k == 'ally') broke = 1; c.end = 'broken'; c.by = a; } return broke; };
const addWar = (a, b) => { if (a == b || atWar(a, b) || !alive(a) || !alive(b)) return false; breakTreaties(a, b); S.war.push({ a, b, d: S.day }); S.warDay = S.day; if (b == 'CHN' && isP(a) || a == 'CHN' && isP(b)) { if (!N('CHN').united) { N('CHN').united = 1; news('China unites against the invader. Its factories and recruits are back to full strength.', '', ['CHN']); } } return true; };
const warTen = (a, b) => (isP(b) ? 10 : cal && age() < 4 ? 5 * OLDWAR.tension : 5) * (mod(a).tension || 1); // how much an attack raises tension, before the government counts
const declare = (a, b, why = '') => {
  if (!alive(a) || !alive(b) || atWar(a, b)) return;
  const betray = allied(a, b) || nap(a, b), K = N(a);
  if (isP(a) && K.gov == 'dem') K.sta = Math.max(0, K.sta - 15); if (betray && isP(a)) K.cred = (K.cred || 0) - 3;
  if (betray) { G.hi.mark(b, 'betrayed', a); addTr(b, a, -60); addOp(b, a, -60); for (const p of powers()) if (p != b) addTr(p, a, -18); }
  addWar(a, b);
  tension(warTen(a, b) * (G.pol.GV(a).tens || 1), `${The(a)} attacked ${the(b)}`, [a, b]); addOp(b, a, -50);
  for (const p of powers()) if (p != a && p != b) addOp(p, a, op(p, b) < -25 || (CLAIMS[p] || []).some(c => S.r[c].o == b) ? 4 : isP(b) ? -12 : cal && age() < 4 ? -3 : -7);
  const t = `${The(a)} ${betray ? 'broke its word and ' : ''}declared war on ${the(b)}${why}.`;
  news(t, 'war', [a, b]); story(t);
  for (const p in S.n) if (alive(p) && p != a && p != b) { if (boss(p) == a) addWar(p, b); else if (boss(p) == b) addWar(p, a); }
  if (boss(b) && boss(b) != a) addWar(boss(b), a);
  if (b == me()) stop({ k: 'attacked', by: a, betray }); else if (a != me() && isP(a) && isP(b)) stop({ k: 'news', title: `${The(a)} attacks ${the(b)}`, text: t + (betray ? ' They had signed a treaty.' : ''), who: [a, b] });
  for (const x of allies(b)) if (isP(x) && !atWar(x, a) && x != a && boss(x) != b && boss(b) != x) callAlly(x, b, a);
  G.sm.attack(a, b); G.hi.invaded(a, b); G.mn.attacked(a, b); G.ai && G.ai.react(a, b);
};
const CALLUP = { days: 730, alone: 1.3 }; // days between two calls, and how much stronger than its attacker an ally must be to manage alone
const callAlly = (x, v, agg) => {
  if (allied(x, agg)) { news(`${The(x)} is allied with both sides and stays out.`, '', [x, v, agg]); return; }
  if (x == me()) { const few = S.day - (S.lcall ?? -9999) < CALLUP.days, busy = enemies(x).some(e => isP(e) && e != agg), fine = strength(v) > CALLUP.alone * strength(agg); if (few || busy || fine) { news(`${The(v)} ${fine ? 'can handle this war alone' : busy ? 'sees that you have a war of your own' : 'has asked enough of its friends lately'} and doesn’t call on you.`, '', [v, agg]); return; } S.lcall = S.day; stop({ k: 'call', v, agg }); return; }
  const yes = rnd() < clamp(.3 + POWERS[x].honour * .55 + tr(x, v) / 300 + op(x, v) / 300 - (strength(agg) > 2.2 * (strength(x) + strength(v)) ? .25 : 0), .1, .97);
  answerCall(x, v, agg, yes);
};
const answerCall = (x, v, agg, yes) => {
  if (!alive(v) || !alive(agg)) return;
  if (yes) { addWar(x, agg); addOp(v, x, 20); addTr(v, x, 20); const t = `${The(x)} ${x == me() ? 'honor' + 's' : 'honors'} its alliance and joins ${the(v)} against ${the(agg)}.`; news(t, 'war', [x, v, agg]); story(t); }
  else { G.hi.mark(v, 'alone', x); breakTreaties(x, v, ['ally']); addOp(v, x, -45); addTr(v, x, -50); for (const p of powers()) if (p != v) addTr(p, x, -12); const t = `${The(x)} abandoned ${the(v)} and did not join the war.`; news(t, v == me() ? 'bad' : '', [x, v]); story(t); if (v == me()) stop({ k: 'news', title: `${The(x)} abandons you`, text: `You called on your alliance against ${the(agg)}. ${G.pol.leader(x)} refused.`, who: [x], bad: 1 }); }
};
const peace = (a, b, how = 'keep') => {
  { const w = S.war.find(w => (w.a == a && w.b == b) || (w.a == b && w.b == a)); if (w && S.day - w.d > 90) G.hi.mark(a, 'peace', b), G.hi.mark(b, 'peace', a); }
  S.war = S.war.filter(w => !((w.a == a && w.b == b) || (w.a == b && w.b == a)));
  S.tru[[a, b].sort().join()] = S.day + 730;
  if (how == 'keep') for (const r of MAP.R) { const R = S.r[r.id]; if (R.o != R.c && (R.o == a || R.o == b) && (R.c == a || R.c == b)) give(r.id, R.c); }
  tidy();
};
const give = (id, n) => { const R = S.r[id], was = R.c; if (was != n) R.un = G.pol.origin(id) == n || (CLAIMS[n] || []).includes(id) ? 0 : 30; R.o = n; R.c = n; if (was != n) { const u = R.st[was]; if (u) { delete R.st[was]; if (regs(was).length) home(was, u, id); } if (N(was) && N(was).mus == id) N(was).mus = bestMuster(was); if (!N(n).mus) N(n).mus = bestMuster(n); } };
const tidy = () => { // send home anyone standing where they no longer may
  for (const r of MAP.R) { const R = S.r[r.id]; for (const n of Object.keys(R.st)) { if (!units(R.st[n])) { if (n != R.c) delete R.st[n]; continue; } if (!alive(n)) { delete R.st[n]; continue; } if (!access(n, R.c) && !atWar(n, R.c)) { const u = R.st[n]; delete R.st[n]; home(n, u, r.id); } else if (atWar(n, R.c) && !S.bat[r.id]) { const u = R.st[n]; delete R.st[n]; home(n, u, r.id); } } }
};
const kill = n => { N(n).alive = 0; S.war = S.war.filter(w => w.a != n && w.b != n); S.mv = S.mv.filter(m => m.n != n); for (const r of MAP.R) delete S.r[r.id].st[n]; for (const t of T()) if (t.a == n || t.b == n) t.cl.forEach(c => { if (live(c)) c.end = 'void'; }); for (const p in S.n) if (boss(p) == n) N(p).pup = null; };
const taken = n => POWERS[n].core.filter(id => atWar(n, S.r[id].c)).sort((a, b) => RM[b].ind - RM[a].ind), strong = n => strength(n) > sum(enemies(n).map(strength));
const checkFall = (n, by) => {
  if (n == 'XEN' || by == 'XEN') return; // odd.js ends that war
  if (G.cw && G.cw.fall(n, by)) return; // civil.js ends that war
  if (!alive(n) || G.pc && G.pc.waiting(n)) return; const left = regs(n);
  if (!isP(n)) { if (!left.length) { const t = `${The(n)} has fallen to ${the(by)}.`; news(t, 'war', [n, by]); story(t); if (by == me()) stop({ k: 'victory', n }); else G.pol.fate(n, by, isP(by) ? G.pol.aiFate(n, by) : 'annex'); } return; }
  if (left.length && homeLost(n) < POWERS[n].falls - 1e-6) return;
  // In the old world one city can be the whole home. A power that still holds other land has two months to win it back.
  // From 1936 on the same goes for a power that is still stronger than everyone it fights.
  const old = cal && age() < 4; if ((old || strong(n)) && left.some(id => S.r[id].o == n)) { const k = N(n); if (k.lh == null) { k.lh = S.day; if (n == me()) stop(!old ? { k: 'news', title: 'Too much of your home is lost', text: `Your armies are still the stronger ones and fight on. Win back ${rn(taken(n)[0])} or enough of your other home regions before ${G.dateText(S.day + OLDWAR.exile)}, or make peace. Otherwise ${the(n)} surrenders.`, who: [by], bad: 1 } : { k: 'news', title: `${rn(POWERS[n].cap)} is lost`, text: `Your armies fight on from ${rn(left[0])}. Win ${rn(POWERS[n].cap)} back before ${G.yn(S.day + OLDWAR.exile)}, or ${the(n)} surrenders.`, who: [by], bad: 1 }); } if (S.day - k.lh < OLDWAR.exile) return; }
  delete N(n).lh;
  // A power surrenders. The enemy holding most of its home leads the peace.
  const foes = enemies(n), held = {}; for (const r of MAP.R) { const R = S.r[r.id]; if (R.o == n && foes.includes(R.c)) held[R.c] = (held[R.c] || 0) + RM[r.id].ind + 1; }
  const lead = Object.keys(held).sort((a, b) => held[b] - held[a])[0] || by, big = isP(lead) ? lead : foes.find(isP) || by;
  tension(8, `${The(n)} surrendered`); const t = `${The(n)} surrenders to ${the(big)}.`; news(t, 'war', [n, big]); story(t);
  if (G.pc && G.pc.call(n)) return; // several winners: peace.js
  if (big == me()) { stop({ k: 'victory', n }); return; }
  if (n == me()) settle(n, big, 'annex'); else G.pol.fate(n, big, isP(big) ? G.pol.aiFate(n, big) : 'annex');
  if (n == me()) return lose(big);
  stop({ k: 'news', title: `${The(n)} surrenders`, text: `${The(big)} dictates the peace.` + (alive(n) ? boss(n) ? ` ${The(n)} becomes its vassal.` : ` ${The(n)} keeps its land under a new government.` : ` ${The(n)} disappears from the map.`), who: [n, big] });
};
const settle = (n, by, how) => {
  const foes = enemies(n);
  if (how == 'puppet') {
    for (const c of POWERS[n].core) if (S.r[c].o == n && foes.includes(S.r[c].c)) S.r[c].c = n;
    for (const f of foes) peace(n, f); breakTreaties(n, by); for (const t of T()) if (t.a == n || t.b == n) t.cl.forEach(c => { if (live(c)) c.end = 'void'; });
    N(n).pup = by; N(n).mus = bestMuster(n); for (const e of enemies(by)) addWar(n, e); tidy();
    return;
  }
  for (const r of MAP.R) if (S.r[r.id].o == n && S.r[r.id].c != n && alive(S.r[r.id].c)) S.r[r.id].o = S.r[r.id].c;
  const rest = regs(n), heir = allies(n).filter(x => isP(x) && foes.some(f => atWar(x, f)))[0];
  for (const id of rest) { const u = S.r[id].st[n]; if (heir && !isCore(id, n)) { give(id, heir); if (u) u.forEach((x, i) => st(id, heir)[i] += x); } else give(id, by); }
  for (const r of MAP.R) if (S.r[r.id].o == n) S.r[r.id].o = S.r[r.id].c;
  kill(n); tidy();
};
const lose = by => { S.over = { win: 0, by, d: S.day }; S.q = []; story(`Your government fell to ${the(by)}.`); G.onOver && G.onOver(); };
const checkWin = () => { if (S.over || S.won || G.gs && !G.gs.may('con', S.me)) return; const rivals = powers().filter(p => p != me() && boss(p) != me()); if (!rivals.length) { S.won = S.day; S.over = { win: 1, d: S.day }; S.q = []; story(`${The(me())} stands alone as the last great power.`); G.onOver && G.onOver(); } };

// ---------- treaties ----------
const KIND = { land: 'Hand over a region', prom: 'Promise a region', ind: 'Send industry', oil: 'Send oil', men: 'Send troops', pay: 'Pay money', war: 'Declare war', nap: 'Non-aggression', ally: 'Alliance', peace: 'Peace', vote: 'A summit vote', pass: 'Right to march through', zone: 'Empty border strip' };
// Infantry a country can give away: what stands in quiet regions, one left behind in each, and never more than 40% of all it has.
const spare = n => { const l = regs(n).filter(id => !S.bat[id] && !resting(id, n)).map(id => [id, ((S.r[id].st[n] || [])[0] || 0) - 1]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); return { l, n: Math.min(sum(l.map(x => x[1])), Math.floor(count(n, 0) * .4)) }; };
const lend = (a, b, x) => { const s = spare(a); x = Math.min(x, s.n); let left = x; while (left > 0) { const t = s.l.sort((p, q) => q[1] - p[1])[0]; if (!t || t[1] < 1) break; t[1]--; left--; S.r[t[0]].st[a][0]--; } x -= left; const to = N(b).mus && S.r[N(b).mus].c == b ? N(b).mus : bestMuster(b); if (x && to) st(to, b)[0] += x; return x; };
const mutual = k => k == 'zone' || k == 'nap' || k == 'ally' || k == 'peace';
const sign = d => { // d: {a,b,cl,sec}
  const t = { id: ++S.uid, a: d.a, b: d.b, sec: !!d.sec, d: S.day, known: [], cl: d.cl.map(c => ({ ...c })) }; T().push(t);
  for (const c of t.cl) {
    if (c.k == 'nap') c.until = S.day + 1095; if (c.k == 'ind' || c.k == 'oil') c.until = S.day + 365; if (c.k == 'war') { c.until = S.day + 120; if (atWar(c.from, c.x)) c.end = 'kept'; } if (c.k == 'prom') c.until = S.day + 2190; if (c.k == 'vote') { c.until = S.sm.day; const q = G.sm.find(c.x); c.tt = q && G.sm.title(q); }
  }
  for (const c of t.cl) if (c.k == 'peace') { peace(t.a, t.b); c.end = 'kept'; const s = `${The(t.a)} and ${the(t.b)} made peace.`; news(s, 'good', [t.a, t.b]); story(s); }
  for (const c of t.cl) if (c.k == 'land') { give(c.x, c.to); c.end = 'kept'; news(`${The(c.from)} handed ${rn(c.x)} to ${the(c.to)}.`, '', [c.from, c.to]); tidy(); dueLand(c.x); }
  for (const c of t.cl) if (c.k == 'men') { c.x = lend(c.from, c.to, c.x); c.end = 'kept'; if (c.x && (c.from == me() || c.to == me())) news(`${c.x} infantry left ${the(c.from)} to serve ${the(c.to)}.`, c.to == me() ? 'good' : '', [c.from, c.to]); }
  for (const c of t.cl) if (c.k == 'pay') { c.x = G.ec.settle(c.from, c.to, c.x); c.end = 'kept'; }
  addOp(t.a, t.b, 8); addOp(t.b, t.a, 8); addTr(t.a, t.b, 3); addTr(t.b, t.a, 3);
  if (!t.sec) { news(`${The(t.a)} and ${the(t.b)} signed a treaty: ${summary(t)}.`, '', [t.a, t.b]); stakes(t, 1); }
  for (const c of t.cl) if (c.k == 'prom') dueLand(c.x);
  return t;
};
const clauseText = (c, t) => c.k == 'land' ? `${nm(c.from)} hands over ${rn(c.x)}` : c.k == 'prom' ? `${nm(c.from)} will give ${rn(c.x)} once it holds it` : c.k == 'ind' ? `${nm(c.from)} sends ${c.x} industry a month` : c.k == 'oil' ? `${nm(c.from)} sends ${c.x} oil a month` : c.k == 'men' ? `${nm(c.from)} sends ${c.x} infantry` : c.k == 'pay' ? `${nm(c.from)} pays ${G.ec.money(c.x)}` : c.k == 'war' ? `${nm(c.from)} declares war on ${the(c.x)}` : c.k == 'vote' ? `${nm(c.from)} votes ${G.sm.voteText(c.x, c.tt)}` : c.k == 'nap' ? 'no attack for 3 years' : c.k == 'ally' ? 'an alliance' : c.k == 'zone' ? 'no soldiers along the border between them' : c.k == 'pass' ? `the army of ${the(c.to)} may cross ${the(c.from)}${c.until ? ' until ' + dateText(c.until) : ''}` : 'peace';
const summary = t => t.cl.map(c => clauseText(c, t)).join(', ');
// Who is hurt when others learn of a treaty. [{who, v, why}]
const hurt = t => {
  const o = [];
  for (const c of t.cl) {
    if (c.end == 'void') continue;
    if (c.k == 'war' && isP(c.x)) { o.push({ who: c.x, by: t.a, v: 35, why: `it plans war on ${the(c.x)}` }, { who: c.x, by: t.b, v: 35, why: 'war plan' }); for (const p of openAllies(c.x).filter(isP)) if (p != t.a && p != t.b) o.push({ who: p, by: t.a, v: 18, why: 'ally threatened' }, { who: p, by: t.b, v: 18, why: 'ally threatened' }); }
    if (c.k == 'prom') {
      const own = S.r[c.x].o; if (isP(own) && own != c.from && own != c.to) o.push({ who: own, by: c.from, v: 32, why: `it promised ${rn(c.x)} away` }, { who: own, by: c.to, v: 22, why: `it asked for ${rn(c.x)}` });
      for (const u of T()) if (u != t) for (const e of u.cl) if (live(e) && e.k == 'prom' && e.x == c.x && e.from == c.from && e.to != c.to) o.push({ who: e.to, by: c.from, v: 45, trust: 50, why: `${rn(c.x)} was promised to two powers`, void: u });
    }
    if (c.k == 'men') for (const p of powers()) if (p != c.from && p != c.to && atWar(p, c.to)) o.push({ who: p, by: c.from, v: 14, why: `it sent troops to ${the(c.to)}` });
    if (c.k == 'pass') for (const p of powers()) if (p != c.from && p != c.to && atWar(p, c.to)) o.push({ who: p, by: c.from, v: 14, why: `it let the army of ${the(c.to)} through` });
    if (c.k == 'vote') for (const p of G.sm.upset(c)) o.push({ who: p, by: c.from, v: 14, why: 'it sold its vote' }, { who: p, by: c.to, v: 14, why: 'it bought a vote' });
    if (c.k == 'ally' || c.k == 'nap') for (const p of powers()) if (p != t.a && p != t.b) for (const [x, y] of [[t.a, t.b], [t.b, t.a]]) { if (atWar(p, x)) o.push({ who: p, by: y, v: c.k == 'ally' ? 18 : 8, why: `it sided with ${the(x)}` }); else if (allied(p, y) && op(p, x) < -30) o.push({ who: p, by: y, v: 15, why: `it dealt with ${the(x)}` }); }
  }
  return o.filter(x => x.who != x.by && alive(x.who));
};
const stakes = (t, mul) => { const hs = hurt(t); for (const h of hs) { addOp(h.who, h.by, -h.v * mul); addTr(h.who, h.by, -(h.trust || h.v * .6) * mul); if (h.void) h.void.cl.forEach(c => { if (live(c) && c.to == h.who) c.end = 'void'; }); if (op(h.who, h.by) < -20) for (const { t: u, c } of clausesOf(h.who, h.by, 'ally')) { c.end = 'broken'; c.by = h.who; news(`${The(h.who)} left its alliance with ${the(h.by)}.`, h.by == me() ? 'bad' : '', [h.who, h.by]); } } return hs; };
const leak = (t, by) => {
  if (!t.sec) return; t.sec = false; t.leaked = S.day; G.hi.mark(t.a, 'leak', t.b); G.hi.mark(t.b, 'leak', t.a); tension(2, 'A secret treaty came out'); const hs = stakes(t, 1.25);
  const s = `Secret treaty ${by ? 'exposed by ' + the(by) : 'leaked'}: ${the(t.a)} and ${the(t.b)} agreed ${summary(t)}.`; news(s, t.a == me() || t.b == me() ? 'bad' : 'leak', [t.a, t.b]); story(s);
  const mine = t.a == me() || t.b == me() || hs.some(h => h.who == me()) || t.cl.some(c => c.x == me() || (RM[c.x] && S.r[c.x].o == me()));
  G.sm.exposed(t); if (by != me() && mine) stop({ k: 'leak', t: t.id, mine, hs: hs.map(h => ({ who: h.who, by: h.by, why: h.why })) });
};
const leakChance = d => { // per month
  let p = .018; for (const c of d.cl) p += c.k == 'vote' ? .02 : c.k == 'prom' ? .008 : c.k == 'war' ? .012 : c.k == 'ally' ? .006 : .002;
  for (const c of d.cl) if (c.k == 'prom' && T().some(t => t.sec && t.cl.some(e => live(e) && e.k == 'prom' && e.x == c.x && e.from == c.from && e.to != c.to))) p += .03;
  return p * G.hi.mul(d.a, 'leak') * G.hi.mul(d.b, 'leak') * (mod(d.a).leak || 1) * (mod(d.b).leak || 1) * Math.max(.3, 1 - (G.te.eff(d.a, 'leak') + G.te.eff(d.b, 'leak')) / 2);
};
const leakYear = d => 1 - Math.pow(1 - leakChance(d), 12);
const dueLand = id => { const own = S.r[id].c; for (const t of T()) for (const c of t.cl) if (c.k == 'prom' && live(c) && c.x == id && c.from == own && !c.due && !S.bat[id]) { if (c.to == own) { c.end = 'kept'; continue; } c.due = S.day + 45; if (own == me()) stop({ k: 'due', t: t.id, x: id }); } };
const payPromise = (t, c, yes) => {
  if (!live(c)) return;
  if (yes) { c.end = 'kept'; N(c.from).cred = (N(c.from).cred || 0) + 3; give(c.x, c.to); tidy(); addTr(c.to, c.from, 18); addOp(c.to, c.from, 20); news(`${The(c.from)} kept its promise and gave ${rn(c.x)} to ${the(c.to)}.`, c.to == me() ? 'good' : '', [c.from, c.to]); dueLand(c.x); }
  else { c.end = 'broken'; c.by = c.from; breach(t, c); }
};
const breach = (t, c) => {
  const v = c.from == t.a ? t.b : t.a; G.hi.mark(v, 'betrayed', c.from); N(c.from).cred = (N(c.from).cred || 0) - 4; addTr(v, c.from, -50); addOp(v, c.from, -40); if (!t.sec) for (const p of powers()) if (p != v) addTr(p, c.from, -10);
  const s = c.k == 'vote' ? `${The(c.from)} did not vote as it had promised ${the(v)}.` : c.k == 'prom' ? `${The(c.from)} refused to hand over ${rn(c.x)}, which it had promised to ${the(v)}.` : `${The(c.from)} never attacked ${the(c.x)}, as it had promised ${the(v)}.`;
  if (!t.sec || t.a == me() || t.b == me()) { news(s, v == me() ? 'bad' : '', [c.from, v]); story(s); if (v == me()) stop({ k: 'news', title: `${The(c.from)} broke its promise`, text: s, who: [c.from], bad: 1 }); }
};
const quit = id => { // player or computer walks away from a treaty
  const t = T().find(t => t.id == id), n = me(), o = t.a == n ? t.b : t.a; if (!t) return; t.cl.forEach(c => { if (live(c)) { c.end = 'broken'; c.by = n; } }); addTr(o, n, -30); addOp(o, n, -30); if (!t.sec) for (const p of powers()) addTr(p, n, -6); news(`You tore up your treaty with ${the(o)}.`, '', [o]); tidy();
};

// ---------- spending influence ----------
const courtCost = m => Math.round(14 + sum(regs(m).map(id => RM[id].ind)) * 3);
const court = (n, m) => { const c = courtCost(m); if (N(n).inf < c || !alive(m) || atWar(n, m)) return false; N(n).inf -= c; const L = N(m).loy; const claim = (CLAIMS[n] || []).some(x => S.r[x].o == m); L[n] = (L[n] || 0) + (claim ? 30 : 22); for (const k in L) if (k != n) L[k] = Math.max(0, L[k] - 10); if (n == me()) tension(.5, 'Pressure on small countries'); if (L[n] >= 100) joinUp(n, m); return true; };
const joinUp = (n, m) => { const t = `${The(m)} agreed to join ${the(n)}.`; for (const r of MAP.R) { const R = S.r[r.id]; if (R.o == m) { const u = R.st[m]; if (R.c == m) { R.c = n; } R.o = R.c == n ? n : R.o; if (u) { delete R.st[m]; u.forEach((x, i) => st(r.id, n)[i] += x); } } } kill(m); tension(5, 'A country was absorbed'); for (const p of powers()) addOp(p, n, -5); news(t, n == me() ? 'good' : '', [n, m]); story(t); if (n != me()) stop({ k: 'news', title: `${The(m)} joins ${the(n)}`, text: `No shots were fired. ${The(n)} gains its land, factories and soldiers.`, who: [n, m] }); for (const r of regs(n)) dueLand(r); };
const gift = (n, o) => { if (N(n).inf < 12) return false; N(n).inf -= 12; addOp(o, n, op(o, n) > 40 ? 5 : 10); addTr(o, n, 3); return true; };
const spyCost = 20;
const spy = (n, o) => { if (N(n).inf < spyCost) return null; N(n).inf -= spyCost; const pro = mod(n).spy; const s = T().filter(t => t.sec && (t.a == o || t.b == o) && t.a != n && t.b != n && !t.known.includes(n) && t.cl.some(live)); if (rnd() > (pro ? .92 : .6)) { const caught = !pro && rnd() < .5; if (caught) addOp(o, n, -12); return { ok: 0, caught }; } if (!s.length) return { ok: 1, t: null, plan: G.ai ? G.ai.plan(o) : null }; const t = pick(s); t.known.push(n); return { ok: 1, t: t.id, plan: G.ai ? G.ai.plan(o) : null }; };

// ---------- time ----------
const day = () => {
  S.day++; if (cal && G.old) { G.old.tick(); if (S.over) return; } { for (const n of powers()) { const k = N(n); if (k.lh == null) continue; if (atPeace(n) || boss(n) || homeLost(n) < POWERS[n].falls - 1e-6) { delete k.lh; if (n == me() && !atPeace(n)) news(cal && age() < 4 ? `${rn(POWERS[n].cap)} is yours again.` : 'Your home is safe again.', 'good', [n]); } else if (S.day - k.lh >= OLDWAR.exile) checkFall(n, atWar(n, S.r[POWERS[n].cap].c) || !taken(n).length ? S.r[POWERS[n].cap].c : S.r[taken(n)[0]].c); if (S.over) return; } }
  const d = date(), dom = d.getUTCDate(), mon = d.getUTCMonth();
  // production, every day
  const L = powers(); let all = null; // what everyone makes, counted together because that is quicker, and again after a new factory: a vassal's counts for its overlord the same day
  for (const n of L) {
    all ||= still(() => { const o = {}; for (const p of L) o[p] = net(p); return o; }); const P = N(n), out = all[n] * Math.max(.1, 1 - G.te.spend(n) - G.bl.spend(n)) / 30.4, ws = G.lu && G.lu.ws(n) || P.w, yard = ws[5] && G.nv.busy(n), tot = sum(ws) - (yard ? 0 : ws[5]) || 1;
    for (let i = 0; i < 6; i++) { if (!ws[i] || i == 5 && !yard) continue; P.pr[i] += out * ws[i] / tot; if (i == 5) { G.nv.build(n); continue; } const c = cost(n, i);
      while (P.pr[i] >= c) {
        if (i < 4) { if (P.mp < UNITS[i].mp * G.te.men(n, i)) { P.pr[i] = c; break; } if (!P.mus || S.r[P.mus].c != n) P.mus = bestMuster(n); if (!P.mus) break; P.mp -= UNITS[i].mp * G.te.men(n, i); st(P.mus, n)[i]++; G.onUnit && G.onUnit(n, i, P.mus); }
        else if (i == 4) { const c2 = regs(n).filter(id => S.r[id].o == n && (isCore(id, n) || RM[id].ind >= 1) && S.r[id].ind < (RM[id].ind * 2.2 + 1.5) * Math.max(1, 1 + (year() - 1945) / 45)); if (!c2.length) { P.pr[i] = 0; break; } S.r[pick(c2)].ind += 1; all = null; }
        P.pr[i] -= c;
      } }
  }
  for (const m of S.mv.slice()) if (S.day >= m.d1 && S.mv.includes(m)) { if (arrive(m)) S.mv = S.mv.filter(x => x != m); if (G.am) G.am.came(m); }
  for (const id of Object.keys(S.bat)) if (S.bat[id] && !(G.qt && G.qt.still(id))) fight(id, S.bat[id]);
  if (S.day % 5 == 0 && G.ai) for (const n of powers()) if (!atPeace(n) && (n != me() || (G.min ? G.min.on() : S.gen))) G.ai.war(n);
  if (S.day % 10 == 3 && G.ai) for (const n of G.mn.list()) if (!atPeace(n) && !(G.alt && !boss(n) && (G.alt.X().wild[n] || allies(n).some(isP)))) G.ai.war(n); // paths.js moves the others
  if (S.day % 10 == 0) tidy();
  G.te.tick(); if (S.over) return; G.bl.tick(); G.nv.tick(); G.su.tick(); G.sm.tick(); if (G.we) G.we.tick(); if (G.od) G.od.tick(); if (G.cw) { G.cw.tick(); G.nk.tick(); } if (S.over) return;
  if (G.bp) G.bp.tick(); if (G.ac) G.ac.tick(); if (G.min) G.min.day(); if (G.cm) G.cm.tick(); if (G.am) G.am.tick(); if (G.dz) G.dz.tick(); if (G.gl) { G.gl.tick(); if (S.over) return; } if (G.sx) G.sx.tick();
  if (dom == 1) month(mon);
  checkWin();
};
const month = mon => {
  const wars = S.war.filter(w => isP(w.a) && isP(w.b)).length; tension(wars ? .4 : S.ten > 12 ? -.35 : .25, wars ? 'Great powers at war' : S.ten > 12 ? 'A calm month' : 'Old rivalries');
  for (const n of powers()) {
    const P = N(n), m = mod(n), atw = !atPeace(n);
    P.inf = Math.min(150, P.inf + 4 * (POWERS[n].infl || 1) * G.pol.infl(n));
    P.mp += sum(regs(n).map(id => RM[id].mp * (isCore(id, n) ? .3 : .09))) * (m.mp || 1) * G.te.mul(n, 'mp') * G.pol.men(n) * (atw ? 1.35 : 1) * (n == 'CHN' && !P.united ? .6 : 1);
    P.mp = Math.min(P.mp, 900);
    for (const o of powers()) if (o != n) { const b = P.base[o] || 0, v = op(n, o); P.op[o] = v + clamp(b - v, -1, 1) * .7; const t = tr(n, o); P.tr[o] = t + clamp(50 - t, -1, 1) * .5; if (shareFoe(n, o)) { addOp(n, o, 1.2); P.base[o] = Math.min(60, b + .6); } if (atWar(n, o)) { addOp(n, o, -2); P.base[o] = Math.max(-80, b - .6); } }
  }
  // partisans in China, winter in Russia
  for (const r of MAP.R) { const R = S.r[r.id]; if (alive('CHN') && isCore(r.id, 'CHN') && R.o == 'CHN' && R.c != 'CHN' && atWar(R.c, 'CHN') && rnd() < .22) { const u = R.st[R.c]; if (u && u[0] > 1) { u[0]--; if (R.c == me()) news(`Partisans in ${rn(r.id)} cost you an infantry unit.`, 'bad', ['CHN']); } } if (isCore(r.id, 'SOV') && (G.we ? G.we.frost(r.id) : winter()) && alive('SOV')) for (const n of Object.keys(R.st)) if (atWar(n, 'SOV') && R.st[n][0] > 1 && rnd() < .35) { R.st[n][0]--; if (n == me()) news(`Winter in ${rn(r.id)} cost you an infantry unit.`, 'bad', ['SOV']); } }
  // treaties
  for (const t of T()) {
    for (const c of t.cl) if (live(c)) {
      if (c.k == 'war') { if (atWar(c.from, c.x)) { c.end = 'kept'; addTr(t.a == c.from ? t.b : t.a, c.from, 20); } else if (!alive(c.x)) c.end = 'void'; else if (S.day > c.until) { c.end = 'broken'; c.by = c.from; breach(t, c); } else if (c.from == me() && c.until - S.day < 45 && !c.warned) { c.warned = 1; stop({ k: 'warn', t: t.id, x: c.x, until: c.until }); } }
      else if (c.k == 'prom' && c.due && S.day > c.due) { if (S.r[c.x].c != c.from) c.due = 0; else if (c.from == me()) payPromise(t, c, false); }
      else if (c.until && c.k != 'vote' && S.day > c.until) c.end = 'done';
      if (c.k == 'ind' && live(c) && c.x > output(c.from) * .8) c.end = 'void';
    }
    if (t.sec && t.cl.some(c => live(c) || c.k != 'vote') && t.cl.some(c => live(c) || S.day - t.d < 900) && S.day - t.d > 45 && rnd() < leakChance(t)) leak(t);
  }
  S.tre = S.tre.filter(t => t.cl.some(live) || S.day - t.d < 1500);
  if (mod(me()).spy && mon == 5 && (year() < 1946 || date().getUTCFullYear() % 3 == 0)) { const s = T().filter(t => t.sec && t.a != me() && t.b != me() && !t.known.includes(me()) && t.cl.some(live)); if (s.length) { const t = pick(s); t.known.push(me()); stop({ k: 'secret', t: t.id, free: 1 }); } }
  G.pol.month(); if (S.over) return; G.sm.month(); if (S.over) return;
  peaceFooting(me());
  if (G.ai) G.ai.month(mon);
  G.ru.month(); G.hi.month(mon); G.mn.month(); if (S.over) return; if (G.od) G.od.month(mon); if (G.cw) { G.cw.month(); G.nk.month(); } if (S.over) return; if (G.cm) G.cm.month(); if (G.pc) G.pc.month(); if (G.gl) G.gl.month();
  const y = date().getUTCFullYear(); if (mon == 0 && S.day - (cal ? G.t0 : 0) > 40 && (y < 1947 || y % 5 == 0)) stop({ k: 'year', y: date().getUTCFullYear() });
};
// Factories switch to the army until the war is over. Offered when the generals take over the defense.
const warFooting = n => { const P = N(n); if (!P.w0) P.w0 = P.w.slice(); P.w = [6, 1, 2, P.w[3] ? 1 : 0, 0, P.w[5] ? 1 : 0]; }, peaceFooting = n => { const P = N(n); if (P.w0 && atPeace(n)) { P.w = P.w0; delete P.w0; } };
// Time moves in days when you are at war, in months when you are not.
// How long a day lasts at 1x, in thousandths of a second: in peace (30), in a war against lesser nations alone and far from home (7), in every other war (1).
const DAYMS = { 30: 600, 7: 1500, 1: 4000 };
const pace = () => { const n = me(); if (atPeace(n)) return 30; if (enemies(n).some(e => isP(e) || e == 'XEN' || G.cw && G.cw.foe(n, e))) return 1; const l = RL(), m = MAP.R; for (let i = 0; i < l.length; i++) if (isCore(m[i].id, n) && (l[i].c != n || S.bat[m[i].id])) return 1; return 7; };

// ---------- new game and saving ----------
const fresh = (player, seed = Math.floor(Math.random() * 1e9)) => {
  S = { v: 1, seed, day: G.t0 || 0, me: player, ten: 10, uid: 0, r: {}, n: {}, war: [], tru: {}, tre: [], mv: [], bat: {}, q: [], log: [], story: [], gen: 0, over: null, offer: (cal ? G.t0 : 0) - 60, ...(cal ? { ag: 1, sea: 1 } : {}) };
  for (const r of MAP.R) S.r[r.id] = { o: r.o, c: r.o, ind: r.ind, st: {} };
  for (const n of PID) { const P = POWERS[n]; S.n[n] = { alive: 1, inf: 30, mp: P.mp, w: P.make.slice(), pr: [0, 0, 0, 0, 0, 0], navy: P.navy, mus: P.cap, op: {}, tr: {}, base: {}, pup: null, aims: P.aims.map(a => ({ x: a[0], y: a[1] + (rnd() - .4) * 1.1, w: a[2], how: a[3], off: rnd() < .14 })) }; for (const id in P.army) S.r[id].st[n] = P.army[id].slice(); }
  for (const n in MINORS) { S.n[n] = { alive: 1, loy: {}, pup: null }; const rs = regs(n), big = rs.slice().sort((a, b) => RM[b].ind + RM[b].mp - RM[a].ind - RM[a].mp)[0]; for (const id of rs) S.r[id].st[n] = id == big ? [Math.max(1, MINORS[n][1] - (rs.length - 1)), 0, MINORS[n][2], 0] : [1, 0, 0, 0]; }
  for (const k in OPINIONS) { const [a, b] = k.split('-'), v = OPINIONS[k]; N(a).op[b] = N(a).base[b] = v[0]; N(b).op[a] = N(b).base[a] = v[1]; }
  for (const [a, b, k, y] of TREATIES36) T().push({ id: ++S.uid, a, b, sec: false, d: cal ? S.day : 0, known: [], cl: [{ k, from: a, to: b, until: y ? dayAt(y) : 0 }] });
  G.pol.fill(S); G.sm.fill(S); G.hi.fill(S); G.mn.fill(S); G.ru.fill(S); G.te.fill(S); G.te.settle(); G.bl.fill(S); G.nv.fill(S); G.nv.begin(); if (G.cw) { G.cw.fill(S); G.nk.fill(S); } if (G.od) G.od.fill(S); if (G.cm) G.cm.fill(S), G.pc.fill(S); if (!G.t0 && S.n.ETH) { S.war.push({ a: 'ITA', b: 'ETH', d: 0 }); news('Italy is already fighting in Ethiopia.', 'war', ['ITA', 'ETH']); }
  return S;
};
const load = o => { S = G.mn.fill(G.hi.fill(G.sm.fill(G.pol.fill(o)))); G.ru.fill(S); G.te.fill(S); G.te.settle(); G.bl.fill(S); G.nv.fill(S); G.nv.begin(); if (G.cw) { G.cw.fill(S); G.nk.fill(S); } if (G.od) G.od.fill(S); if (G.cm) G.cm.fill(S), G.pc.fill(S); return S; };

Object.assign(G, { capture, storm, ashore, spare, walls, quietTill, warTen, yn: (d = S ? S.day : G.t0 || 0) => cal && d < OFF ? yt(cy(d)) : String(date(d).getUTCFullYear()), setCal, span, lin, unlin, cy, lifeAt, rate, dayAt, yt, age, DAYMS, warFooting, hard, rnd, pick, clamp, sum, date, year, dateText, isP, nm, the, The, rn, adjv, mod, N, alive, powers, cost, regs, adj, bySea, dist, isCore, st, units, ground, atWar, enemies, op, tr, addOp, addTr, live, T, clausesOf, boss, allied, nap, allies, openAllies, shareFoe, access, mil, indOf, strength, side, atPeace, prodMod, output, upkeep, flow, net, count, oil, navyOf, navySide, seaRatio, landMul, canLand, resting, guards, homeLost, news, story, stop, addWar, kill, dueLand, odds, ratio, airAt, legDays, route, tripDays, order, assault, recall, retreat, canWar, truce, tension, reach, declare, answerCall, peace, settle, give, KIND, mutual, sign, clauseText, summary, hurt, leak, leakChance, leakYear, payPromise, quit, breach, stakes, courtCost, court, gift, spy, spyCost, day, pace, fresh, load, lose, bestMuster, checkWin, tidy });
return G;
})();
