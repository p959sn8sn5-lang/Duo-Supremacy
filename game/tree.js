// The decision tree: a big map of steps for every country. Steps are history cards (HI.CARDS) like all others, so one of them, a road or a card is worked on at a time.
/* Load after faith.js and before book.js, with treetext.js and treelands.js in front. Rules only, the page is in treeview.js.
   The cards of the tree are hidden from loops over HI.CARDS (they can't be enumerated), so the dealing of other cards, the history book and older checks do not meet them.
   Parts of a country's tree: own (TREES.own), its roads and friendship (ROADS, SIDES from paths.js, untouched), its government (TREES.govs), and the five shared branches with one block for each age.
   Saved: HI.P(n).done and .shut as for every card, and S.tree = { d: day the tree began, q: the player's plan }. Old saves get it by themselves. */
'use strict';
G.tree = (() => {
const S = () => G.S, me = () => G.S.me, { N, RM, clamp, sum, the, The, isP, regs, alive, boss, allied, atWar } = G, HI = G.hi, AL = G.alt, POL = G.pol, CARDS = HI.CARDS, T = TREES, PARTS = Object.keys(T.parts);
const LAST = 20, pc = v => Math.round(Math.abs(v - 1) * 100), free = m => alive(m) && !boss(m) && !isP(m), best = n => regs(n).slice().sort((a, b) => S().r[b].ind - S().r[a].ind);

// ---------- effects that only the tree has. [do(country, value), words(value)] ----------
const BN = { fort: ['fort', 'forts'], wall: ['border wall', 'border walls'], coast: ['coastal battery', 'coastal batteries'], rail: ['railway', 'railways'], plant: ['industry building', 'industry buildings'], port: ['port', 'ports'], aa: ['AA gun', 'AA guns'], silo: ['missile silo', 'missile silos'] }; // names of 1936 on. Older ages use the names of BUILD
const bname = (k, v) => G.age() < 5 ? `${BUILD[k].name.toLowerCase()}${v > 1 ? ` (${v} levels)` : ''}` : BN[k][v > 1 ? 1 : 0];
const site = (n, k) => { const edge = id => RM[id].n.some(a => S().r[a].c != n && !allied(n, S().r[a].c)) ? 6 : 0; return regs(n).filter(id => G.bl.lv(id, k) < G.bl.max() && (!/coast|port/.test(k) || RM[id].s.length)).map(id => [S().r[id].ind + (G.isCore(id, n) ? 4 : 0) + (/fort|wall/.test(k) ? edge(id) : 0) - G.bl.lv(id, k) * 5, id]).sort((a, b) => b[0] - a[0]).map(x => x[1])[0]; };
const put = (n, o) => { for (const k in o) for (let i = 0; i < o[k]; i++) { const id = site(n, k); if (!id) { AL.FX.ind[0](n, 1); continue; } const b = S().r[id].b ||= {}; b[k] = (b[k] || 0) + 1; if (k == 'silo' && S().r[id].mt == null) S().r[id].mt = S().day; } G.su && G.su.fresh(); };
const around = n => [...new Set(regs(n).flatMap(id => G.adj(id)).map(a => S().r[a].c))].filter(x => x != n && alive(x) && !allied(n, x) && boss(x) != n && x != 'XEN');
const buff = (k, v) => n => HI.buff(n, k, v, LAST), more = {
  prod: [(n, v) => HI.buff(n, 'prod', v, LAST), v => `${pc(v)}% more industry for ${LAST} years`], infl: [(n, v) => HI.buff(n, 'infl', v, LAST), v => `${pc(v)}% more influence for ${LAST} years`], res: [(n, v) => HI.buff(n, 'tres', v, LAST), v => `research runs ${pc(v)}% faster for ${LAST} years`],
  atk: [(n, v) => HI.buff(n, 'tatk', v[0], v[1]), v => `your troops attack ${pc(v[0])}% harder for ${v[1]} years`], dfn: [(n, v) => HI.buff(n, 'tdfn', v[0], v[1]), v => `your troops defend ${pc(v[0])}% better for ${v[1]} years`],
  lab: [(n, v) => { const q = G.te.k(n); if (!q) return; q.pg ||= {}; for (const id of q.go.slice()) { q.pg[id] = (q.pg[id] || 0) + v; if (q.pg[id] >= 1) G.te.learn(n, id); } }, v => `everything your scientists work on jumps ${Math.round(v * 100)}% ahead`],
  b: [put, v => 'you get ' + list(Object.keys(v).map(k => (v[k] > 1 && G.age() >= 5 ? v[k] + ' ' : v[k] > 1 ? '' : 'a new ') + bname(k, v[k])))],
  agent: [(n, v) => { for (let i = 0; i < v; i++) { if (G.sp && G.sp.canHire) { const inf = N(n).inf; N(n).inf = Math.max(inf, G.sp.RECRUIT); const ok = G.sp.recruit(n); N(n).inf = inf; if (ok) continue; } N(n).inf = Math.min(150, N(n).inf + 8); } }, v => `${v > 1 ? v + ' new spies join' : 'a new spy joins'} you, or 8 influence${v > 1 ? ' each' : ''} if you have no room`],
  calm: [n => { for (const id of regs(n)) S().r[id].un = 0; }, () => 'unrest ends in every region you hold'],
  cul: [(n, v) => { if (G.fa) G.fa.P(n).tot += v; else N(n).inf = Math.min(150, N(n).inf + v / 2); }, v => G.fa ? `${v} culture` : `${v / 2} influence`],
  gold: [(n, v) => { if (G.ec && G.ec.K && G.ec.gdp) G.ec.K(n).m += G.ec.gdp(n) * v / 400; else if (v > 0) AL.FX.ind[0](n, Math.round(v / 8)); }, v => G.ec ? `${v > 0 ? 'your treasury gains' : 'your treasury pays'} ${Math.abs(v / 4)}% of a year’s GDP` : v > 0 ? `${Math.max(1, Math.round(v / 8))} industry` : ''],
  loyal: [(n, v) => { for (const m in S().n) if (alive(m) && !isP(m) && (boss(m) == n || POL.leans(m) == n)) N(m).loy[n] = clamp((N(m).loy[n] || 0) + v, 0, 95); }, v => `your vassals and the small countries on your side become ${Math.abs(v)}% ${v > 0 ? 'more' : 'less'} loyal`],
  claim: [n => { for (const x of around(n)) AL.X().cs[n + x] = S().day + 3650; }, () => 'for 10 years the world is half as angry if you attack a neighbour'],
  turn: [(n, g) => turn(n, g), g => `your country becomes a ${GOVS[g].name.toLowerCase()} and its paths open. The path you are on stops there`],
  less: [(n, v) => { const id = best(n)[0]; if (id) S().r[id].ind = Math.max(0, S().r[id].ind - v); }, v => `${v} industry lost`], fewer: [(n, v) => { N(n).mp = Math.max(0, N(n).mp - v); }, v => `${v} recruits leave`], open: [(n, v) => HI.buff(n, 'leak', v[0], v[1]), v => `your secrets leak ${pc(v[0])}% more for ${v[1]} years`] };
// Hands a country over to the route next door: another government, and its history paths open again even if they were closed.
const govOf = r => r.s[0][1].gov || (r.g || '').split(' ')[0], turn = (n, g) => { POL.setGov(n, g, ''); for (const r of ROADS[n] || []) if (govOf(r) == g && HI.P(n).shut) delete HI.P(n).shut[AL.first(n, r)]; const a = AL.X(); (a.open = a.open || {})[n] = 1; };
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '', cap = t => t[0].toUpperCase() + t.slice(1);
// What an effect is worth, in months of work. Steps take as long as they are worth, so none is a bargain.
const PRICE = { turn: () => 10, sta: v => .48 * v, ind: v => 2 * v, less: v => -1.5 * v, fewer: v => -.03 * v, inf: v => .25 * v, men: v => .045 * v, pts: v => 1.7 * v, navy: v => 1.7 * v, oil: v => 1.3 * v, tens: v => -.35 * v, prod: v => 140 * (v - 1), infl: v => 65 * (v - 1), res: v => 90 * (v - 1), atk: v => 9.5 * (v[0] - 1) * v[1], dfn: v => 8 * (v[0] - 1) * v[1], unit: v => 11 * (1 - v[0]) * v[1], spread: v => 1.3 * (v[0] - 1) * v[1], wall: v => .9 * (1 - v[0]) * v[1], leak: v => .7 * (1 - v[0]) * v[1], open: () => -.5,
  trust: v => .5 * v, all: v => .7 * v, like2: v => .16 * v, allSmall: v => .6 * v, sameGov: v => .3 * v, loyal: v => .35 * v, shield: v => 2 * v, lab: v => 13 * v, b: v => 2.4 * sum(Object.values(v)), agent: v => 2.8 * v, calm: () => 4, cul: v => .25 * v, gold: v => .3 * v, claim: () => 3.5, troops: v => v[0] * 1.15 + v[1] * 1.6 + v[2] * 1.4 + v[3] * 1.7 };
const time = (e, own) => clamp(Math.round(sum(Object.keys(e).map(k => PRICE[k](e[k]))) * (own ? .85 : 1)), 3, 14);
const read = t => { const e = {}; for (const w of t.trim().split(/\s+/)) { let [k, v] = w.split(':'); if (k == 'turn') { e[k] = v; continue; } if (v.includes('=')) v = Object.fromEntries(v.split('/').map(x => { const [a, b] = x.split('='); return [a, +b]; })); else v = v.includes('/') ? v.split('/').map(Number) : +v; if (k == 'tr') k = 'troops'; if (v < 0 && k == 'ind') [k, v] = ['less', -v]; if (v < 0 && k == 'men') [k, v] = ['fewer', -v]; if (k == 'leak' && v[0] > 1) k = 'open'; if (!PRICE[k]) throw Error('tree: no effect ' + k); e[k] = v; } return e; };
// While the tree speaks or acts, its own meaning of an effect goes first ("prod" in paths.js is for good, here it lasts 20 years).
const FX = { ...AL.FX, ...more }, NUMB = { sta: v => v > 0 ? `${v} stability` : `${-v} stability lost`, ind: v => `${v} industry`, inf: v => `${v} influence`, men: v => `${v} recruits`, pts: v => `${v} political point${v == 1 ? '' : 's'}`, navy: v => `${v} navy`, oil: v => v > 0 ? `${v} oil for good` : `you need ${-v} more oil`, tens: v => `world tension ${v > 0 ? 'rises' : 'falls'} by ${Math.abs(v)}` };
const main = e => Object.keys(e).sort((a, b) => PRICE[b](e[b]) - PRICE[a](e[a]))[0]; // what a step is mostly about
const sides = e => { const pro = [], con = []; for (const k in e) { const t = NUMB[k] ? NUMB[k](e[k]) : FX[k][1](e[k], S() && me()); if (t) (PRICE[k](e[k]) < 0 ? con : pro).push(cap(t)); } return { pro, con }; };
const words = e => { const s = sides(e); return s.pro.concat(s.con).map(t => t + '.').join(' '); };
const run = (n, e) => { const out = []; for (const k in e) { const t = FX[k][0](n, e[k]); if (typeof t == 'string' && t) out.push(t); } return out.join(' '); };

// ---------- the steps ----------
const NODE = {}, BLOCK = {}; // id -> step, block -> its steps in order
const block = (name, text, info) => { const l = [], at = {}; for (const line of text.trim().split('\n')) { const [a, t, e, x] = line.split('|').map(s => s.trim()), [key, col, par, year] = a.split(/\s+/), id = `t_${name}_${key}`, ps = par == '-' ? [] : par.split('+').map(g => g.split('/').map(k => { if (!at[k]) throw Error(`tree: ${name} ${key} needs ${k}`); return at[k]; }));
    const k = { id, name, key, t, e: read(e), col: +col, par: ps.map(g => g.map(q => q.id)), row: ps.length ? Math.max(...ps.flat().map(q => q.row)) + 1 : 0, y: year ? +year.slice(1) : ps.length ? Math.max(...ps.flat().map(q => q.y ?? -9999)) : info.y ?? -9999, x: [], sx: x ? x.split(' ') : [], ...info, y0: undefined }; at[key] = k; l.push(k); NODE[id] = k; }
  for (const r of new Set(l.map(k => k.row))) { const w = l.filter(k => k.row == r).sort((a, b) => a.col - b.col); for (let i = 1; i < w.length; i++) w[i].col = Math.max(w[i].col, w[i - 1].col + 1); const over = w[w.length - 1].col - 4.4; if (over > 0) for (const k of w) k.col = Math.max(0, k.col - over); for (let i = w.length - 2; i >= 0; i--) w[i].col = Math.min(w[i].col, w[i + 1].col - 1); } // no two side by side closer than one column
  for (const k of l) for (const q of k.sx) { if (!at[q]) throw Error(`tree: ${name} ${k.key} closes ${q}`); if (!k.x.includes(at[q].id)) k.x.push(at[q].id); if (!at[q].x.includes(k.id)) at[q].x.push(k.id); }
  for (const k of l) { const m = time(k.e, info.part == 'own'); Object.defineProperty(CARDS, k.id, { enumerable: false, configurable: true, writable: true, value: { tree: 1, ...(info.who ? { who: info.who } : {}), t: k.t, m, x: k.x, get d() { return words(k.e); }, when: n => !why(n, k), do: n => { const r = run(n, k.e); if (k.head) lead(n, k); return r; } } }); }
  return BLOCK[name] = l; };
for (const b in T.shared) { const [, p, a] = b.match(/^([a-z]+)(\d+)$/); block(b, T.shared[b], { part: p, age: +a, y: T.ages[a][1] }); }
for (const b in T.govs) block(b, T.govs[b], { part: 'gov', gov: b.slice(0, 3), late: b[3] == '2', era: 1 });
// The routes: nationalism's own trunk, three factions in every route, and the steps where two routes overlap. Names end in 1 before 1936 and in 2 from then on.
const ORDER = Object.keys(T.ways), two = b => [b.slice(0, -1), b.slice(-1) == '2'];
for (const b in T.nats) block(b, T.nats[b], { part: 'nat', gov: 'nat', late: two(b)[1], era: 1 });
for (const b in T.fac) { const [g, late] = two(b); for (const k of block('f' + b, T.fac[b], { part: 'fac', gov: g, late, era: 1 })) { k.f = k.key[0]; k.head = k.key[1] == '1'; } }
for (const b in T.bridge) { const [p, late] = two(b), pair = p.split('_'); for (const k of block('b' + p.replace('_', '') + (late ? 2 : 1), T.bridge[b], { part: 'brg', pair, late, era: 1 })) k.from = k.key == 'l' ? pair[1] : k.key == 'r' ? pair[0] : null; }
for (const n in T.own) block(n, T.own[n], { part: 'own', ...(n == 'any' ? {} : { who: n }) });

// ---------- time ----------
const X = () => { const s = S(); return s.tree || (s.tree = { d: s.day, q: [] }); }, began = () => G.cy(X().d), now = () => G.cy();
const ageOf = y => { let a = 1; while (T.ages[a + 1] && y >= T.ages[a + 1][1]) a++; return a; }, ends = a => T.ages[a + 1] ? T.ages[a + 1][1] : 1e9;
// A step that was long past when this game began is left out, and whatever follows it does not wait for it.
const LONG = y => y >= 1990 ? 25 : y >= 1900 ? 6 : y >= 1450 ? 60 : 250;
const gone = k => k.age ? ends(k.age) <= began() : k.era ? !k.late && began() >= 1936 : k.part == 'own' && k.y > -9999 && k.y < began() - LONG(began()) || k.part == 'own' && k.y == -9999 && k.who && POWERS[k.who] && began() > 1936 && !G.off;
const done = (n, id) => HI.P(n).done[id] != null, shut = (n, id) => !!(HI.P(n).shut && HI.P(n).shut[id]), ok = (n, id) => done(n, id) || gone(NODE[id]);
const late = k => k.age ? now() >= ends(k.age + 1) : k.era && !k.late && now() >= 1936, early = k => k.era ? k.late && now() < 1936 : k.y > now();
// Can it never come any more? Closed by a choice, its time is over, or everything that leads to it is closed.
const dead = (n, k) => !done(n, k.id) && (shut(n, k.id) || late(k) && HI.P(n).cur != k.id || k.par.some(g => g.every(p => !ok(n, p) && dead(n, NODE[p]))));
const anyOwn = n => !T.own[n] || BLOCK[n].filter(k => !gone(k) && k.y <= began() + 15).length < 5;
const ours = (n, k) => k.part == 'own' ? k.who ? k.who == n : anyOwn(n) : k.part == 'brg' ? (k.from ? inWay(n, k.from) : k.pair.some(g => inWay(n, g))) : k.gov == 'nat' ? POL.gov(n) != 'com' : k.gov ? k.gov == POL.gov(n) : true;
// The faction that leads a country: { way, key, name, wants, pull, fx }, or null. It is the last one whose first step was done, as long as its route is the country's route.
const lead = (n, k) => { const x = X(); (x.f = x.f || {})[n] = k.gov + k.f; }, faction = n => { const f = S() && S().tree && S().tree.f && S().tree.f[n]; if (!f) return null; const w = f.slice(0, 3), r = T.factions[w] && T.factions[w][f[3]]; return !r || (w == 'nat' ? POL.gov(n) == 'com' : POL.gov(n) != w) ? null : { way: w, key: f[3], name: r[now() < 1936 ? 1 : 0], wants: r[2], pull: r[3], fx: r[4] }; };
// Is a country on this route? Nationalism counts from the first step taken there, under any government but a communist one.
const inWay = (n, w) => w == 'nat' ? POL.gov(n) != 'com' && ['t_nat1_a', 't_nat2_a', ...['a', 'b', 'c'].flatMap(f => [`t_fnat1_${f}1`, `t_fnat2_${f}1`])].some(id => done(n, id)) : POL.gov(n) == w;
// Why a step can't begin: '' if it can, or the reason in words.
const why = (n, k) => { if (done(n, k.id)) return 'Done'; if (!ours(n, k)) return 'Another government'; if (gone(k) || late(k)) return 'Its time is over'; if (shut(n, k.id)) return 'Closed by another choice'; if (early(k)) return `Not before ${G.yt ? G.yt(k.y) : k.y}`; if (!k.par.every(g => g.some(p => ok(n, p)))) return dead(n, k) ? 'Closed by another choice' : 'Waits for the steps before it'; return ''; };
// The blocks of a country's tree, in the order they stand on the page. Ages: the present ones and the next.
const blocks = n => { const a = ageOf(now()), e = now() < 1936 ? 1 : 2, o = { own: [], gov: BLOCK[POL.gov(n) + e], ways: ORDER.map(g => [g, BLOCK[g + e], BLOCK['f' + g + e]]), bridges: ORDER.slice(1).map((g, i) => [ORDER[i], g, BLOCK['b' + ORDER[i] + g + e]]), ages: [] }; if (T.own[n]) o.own.push(BLOCK[n]); if (anyOwn(n)) o.own.push(BLOCK.any); for (let i = 1; i < T.ages.length; i++) if (ends(i) > began() && i <= a + 1) o.ages.push([i, PARTS.map(p => BLOCK[p + i])]); return o; };
const open = n => { const b = blocks(n); return [...b.own.flat(), ...b.ways.flatMap(w => [...w[1], ...w[2]]), ...b.bridges.flatMap(x => x[2]), ...b.ages.filter(x => x[0] <= ageOf(now())).flatMap(x => x[1].flat())].filter(k => k.id != HI.P(n).cur && !why(n, k)); };

// ---------- planning ahead (the player) ----------
// The steps still missing before this one, in order, the step itself last. null if it can't be reached.
const path = (n, id, seen = []) => { const r = AL.ROAD[id]; if (r) { const l = [], R = r[1], pre = id.slice(0, -String(r[2]).length); for (let i = 0; i <= r[2]; i++) if (!done(n, pre + i) && HI.P(n).cur != pre + i) l.push(pre + i); return l.some(x => shut(n, x)) || AL.leftIt(n, R.id) && R.id ? null : l; }
  const k = NODE[id]; if (!k || dead(n, k) || gone(k) || !ours(n, k)) return null; if (done(n, id) || HI.P(n).cur == id) return []; let out = []; for (const g of k.par) { if (g.some(p => ok(n, p) || HI.P(n).cur == p || out.includes(p) || X().q.includes(p))) continue; const l = g.map(p => path(n, p, seen)).filter(Boolean).filter(l => !l.some(q => (NODE[q]?.x || []).some(x => out.includes(x) || X().q.includes(x)))).sort((a, b) => sum(a.map(x => CARDS[x].m)) - sum(b.map(x => CARDS[x].m)))[0]; if (!l) return null; out = [...new Set(out.concat(l))]; } return [...out, id]; };
const MAX = 30, plan = id => { const l = path(me(), id), q = X().q; if (!l) return 0; const shuts = l.flatMap(x => CARDS[x].x || []); X().q = q.filter(x => !shuts.includes(x) && !l.includes(x)).concat(l).slice(0, MAX); tidy(); return l.length; };
// Takes a step out of the plan, and the steps behind it that can't do without it.
const unplan = id => { X().q = X().q.filter(x => x != id); tidy(); };
const tidy = () => { const n = me(), q = [], cur = HI.P(n).cur; for (const id of X().q) { const k = NODE[id]; if (!CARDS[id] || done(n, id) || cur == id || shut(n, id)) continue; if (k ? dead(n, k) || gone(k) || !ours(n, k) || !k.par.every(g => g.some(p => ok(n, p) || cur == p || q.includes(p))) : !AL.ROAD[id]) continue; if (!k && (!CARDS[id] || AL.ROAD[id][0] != n || AL.leftIt(n, AL.ROAD[id][1].id) || AL.ROAD[id][2] && !done(n, prev(id)) && cur != prev(id) && !q.includes(prev(id)))) continue; q.push(id); } return X().q = q; };
const prev = id => { const i = AL.ROAD[id][2]; return i ? id.slice(0, -String(i).length) + (i - 1) : null; };
// The player's next step begins by itself, if there is one. Takes away the question that stands waiting.
const quiet = () => { for (const k of ['q', 'mail']) if (S()[k]) S()[k] = S()[k].filter(e => (k == 'mail' ? e[0] : e).k != 'card'); };
const begin = id => { const n = me(), k = HI.P(n), was = k.cur, t = k.t; if (!HI.start(n, id)) return false; if (was && was != id && t > 0 && (NODE[was] || AL.ROAD[was])) X().q.unshift(was); tidy(); quiet(); return true; };
const next = () => { const n = me(); if (HI.P(n).cur) return null; for (const id of tidy().slice()) { const c = CARDS[id]; if (NODE[id] ? !why(n, NODE[id]) : HI.why(n, id)) if (!(c.cost && N(n).inf < c.cost) && begin(id)) return id; } return null; };

// ---------- the computer's choice ----------
const mind = t => { let h = S().seed0 | 0 || 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
const want = (n, k) => { if (k.e.turn) return 0; const s = S(), war = G.enemies(n).some(isP), sta = N(n).sta, o = G.oil ? G.oil(n) : { r: 1 }, heat = s.ten / 100, e = k.e; let v = k.part == 'own' ? 1.7 : k.part == 'gov' ? 1.25 : k.part == 'fac' ? faction(n) && k.head ? .2 : 1.1 : k.part == 'nat' ? .5 : k.part == 'brg' ? .4 : .75 + .6 * mind(n + k.part); v *= .6 + .8 * mind(n + k.id);
  if (k.part == 'arm') v *= war ? 2.2 : .7 + heat * 1.2; if (k.part == 'sea') v *= regs(n).some(id => RM[id].s.length) ? N(n).navy > 2 ? 1.1 : .8 : .15; if (k.part == 'wld') v *= war ? .6 : 1; if (e.sta > 0) v *= sta < 45 ? 2.4 : sta > 85 ? .5 : 1; if (e.sta < 0 && sta < 50) v *= .2; if (e.oil > 0 && o.r < 1) v *= 2; if (e.men && N(n).mp < 30) v *= 1.5; if (e.dfn && G.homeLost(n) > .05) v *= 1.6; if (e.fewer && war) v *= .3; return v; };
const choose = n => { const l = open(n).map(k => [want(n, k), k.id]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 4); if (!l.length) return null; let r = G.rnd() * sum(l.map(x => x[0])); return (l.find(x => (r -= x[0]) <= 0) || l[0])[1]; };

// ---------- what the leading faction does ----------
{ const M = HI.mul; HI.mul = (n, k) => { const f = faction(n); return M(n, k) * (f && f.fx[k] || 1); }; }
const calm = n => { const f = faction(n); return f ? f.fx.cap || 0 : 0; }, FW = { prod: 'industry', infl: 'influence' };
const factionWords = f => { const pro = [], con = []; for (const k in f.fx) { const v = f.fx[k], u = v > 1, p = pc(v); if (k == 'cap') (v > 0 ? pro : con).push(`${Math.abs(v)} ${v > 0 ? 'more' : 'less'} stability`); else if (k == 'unit') (u ? con : pro).push(`Army units and planes cost ${p}% ${u ? 'more' : 'less'}`); else if (k == 'spread') (u ? pro : con).push(`Your politics spread ${p}% ${u ? 'faster' : 'slower'} abroad`); else if (k == 'wall') (u ? con : pro).push(`Foreign politics spread ${p}% ${u ? 'faster' : 'slower'} here`); else if (k == 'leak') (u ? con : pro).push(`Your secrets leak ${p}% ${u ? 'more' : 'less'}`); else (u ? pro : con).push(k[0] == 't' ? `Your troops ${k == 'tatk' ? 'attack' : 'defend'} ${p}% ${u ? (k == 'tatk' ? 'harder' : 'better') : 'worse'}` : `${p}% ${u ? 'more' : 'less'} ${FW[k]}`); } return { pro, con }; };
// ---------- every month ----------
const month0 = HI.month; HI.month = mon => { X(); for (const n of G.powers()) { const f = faction(n); if (f && POL.shift && N(n).sup) POL.shift(n, f.pull, f.pull == POL.gov(n) ? .2 : .1); }
  for (const n of G.powers()) { if (n == me() || boss(n) || HI.P(n).cur) continue; const road = Object.keys(AL.ROAD).some(id => AL.ROAD[id][0] == n && !(CARDS[id].cost && N(n).inf < CARDS[id].cost) && HI.why(n, id)); if (G.rnd() < (road ? .35 : .85)) { const id = choose(n); if (id) HI.start(n, id); } }
  const n = me(), P = HI.P(n), was = P.cur; month0(mon); if (S().over || P.cur || boss(n) && !X().q.length) return; const id = next(); if (id && was) G.news(`Done: “${CARDS[was].t}”. ${CARDS[was].d} Next in your plan: “${CARDS[id].t}”.`, 'good', [n]); else if (id) G.news(`Your plan goes on: “${CARDS[id].t}”.`, 'good', [n]);
  else if (was && open(n).length && !['q', 'mail'].some(k => (S()[k] || []).some(e => (k == 'mail' ? e[0] : e).k == 'card'))) G.stop({ k: 'card', done: was, t: '' }); }; // nothing else to choose from, but the tree still has steps
// The lasting effects reach the rules through the same doors as doctrines and laboratories.
{ const L = G.bl.lab; G.bl.lab = n => L(n) * Math.min(1.6, HI.mul(n, 'tres')); }
const fight = (n, role) => S() && S().hi ? Math.min(1.35, HI.mul(n, role == 'a' ? 'tatk' : 'tdfn')) : 1; if (G.gl) { const M = G.gl.mul; G.gl.mul = (n, i, role, id) => M(n, i, role, id) * fight(n, role); }
return { ORDER, faction, factionWords, inWay, govOf, calm, NODE, BLOCK, PARTS, X, blocks, open, why, done, shut, gone, dead, early, late, ok, ageOf, ends, began, now, path, plan, unplan, tidy, begin, next, choose, want, words, sides, main, quiet, fight, prev, ours, time, MAX };
})();
