// Spies and spy satellites: the rules. Screens are in spyview.js. Everything is saved in S.sp, which old saves get by themselves.
//   A spy sits at home (catches foreign spies, keeps secrets) or in a country, where it builds a network from 0 to 100.
//   A network shows what that country does and makes missions possible. Missions can fail, and spies can be caught.
//   Satellites see every army and fleet in a circle around the place they are aimed at.
'use strict';
// name, influence, network needed, days, base chance. pow/min: only on powers or lesser nations. op, tens: price of being found out. war: only in a war.
globalThis.SPYJOBS = {
  safe: { t: 'Open the safe', d: 'Find a secret treaty and learn their plans.', c: 8, net: 15, days: 30, p: .6, op: -10, pow: 1 },
  steal: { t: 'Steal their research', d: 'A camera, a cleaner and one long night.', c: 12, net: 30, days: 90, p: .42, op: -18, pow: 1 },
  letter: { t: 'Forge a letter', d: 'Make two countries dislike each other.', c: 15, net: 30, days: 45, p: .5, op: -22, pow: 1, third: 1 },
  pay: { t: 'Pay the ministers', d: 'They become 18% more loyal to you.', c: 10, net: 30, days: 45, p: .6, op: -15, min: 1 },
  rails: { t: 'Cut the railways', d: 'Their troops fight 10% worse for 3 months.', c: 12, net: 40, days: 45, p: .5, op: -20, tens: 1, war: 1 },
  blast: { t: 'Blow up a factory', d: 'Their richest region loses a sixth of its industry, and one of its buildings is damaged.', c: 15, net: 40, days: 60, p: .42, op: -30, tens: 2, pow: 1 },
  blind: { t: 'Blind their lookouts', d: 'Their watchtowers and radar see nothing for six weeks. Strike then.', c: 10, net: 30, days: 30, p: .55, op: -15, war: 1 },
  silo: { t: 'Disarm their missiles', d: 'The silo with the most missiles loses them all, and needs months to get new ones.', c: 15, net: 45, days: 60, p: .45, op: -30, tens: 2 },
  project: { t: 'Sabotage their giant project', d: 'It falls back by about a tenth.', c: 25, net: 45, days: 90, p: .42, op: -30, tens: 2, pow: 1 },
  lies: { t: 'Feed them a false plan', d: 'They will not attack you for 18 months.', c: 20, net: 50, days: 60, p: .5, op: -20, pow: 1, peace: 1 },
  scandal: { t: 'Ruin their ruler', d: 'The ruler is pushed out, and the country loses 12 stability.', c: 25, net: 55, days: 120, p: .42, op: -35, tens: 2 },
  codes: { t: 'Break their codes', d: 'For 3 years you hear every secret treaty they sign, and your troops fight 5% better against them.', c: 18, net: 60, days: 120, p: .4, op: -15, pow: 1 },
  coup: { t: 'Back a coup', d: 'They get your type of government and a friendly ruler.', c: 40, net: 75, days: 180, p: .3, op: -45, tens: 5, coup: 1 },
};
// Satellites by generation. tech: what unlocks it. km: how far it sees. yrs: how long it lasts. cost: industry. max: how many at once. fail: chance that the launch fails.
globalThis.SATS = [null,
  { name: 'Film satellite', d: 'Drops its film by parachute. A plane catches it.', tech: 'recon', km: 1900, yrs: 3, cost: 45, max: 2, fail: .3 },
  { name: 'Live satellite', d: 'Sends pictures the moment it takes them.', tech: 'recon2', km: 3000, yrs: 7, cost: 60, max: 4, fail: .1 },
  { name: 'Satellite swarm', d: 'Hundreds of small ones. Hard to shoot down.', tech: 'recon3', km: 5000, yrs: 10, cost: 50, max: 6, fail: .04 }];
globalThis.SPYTECH = { recon: 1960, recon2: 1990, recon3: 2035, asat: 1985, late: { USA: 0, SOV: 0, GBR: 6, FRA: 5, GER: 8, JAP: 8, CHN: 10, ITA: 12, POL: 14 } }; // years used only when the game has no research
G.sp = (() => {
const { RM, N, clamp, the, The, nm, isP, alive, regs, adj, units, ground } = G, S = () => G.S, me = () => S().me, yr = () => G.year(), POL = G.pol;
const START = { GBR: 4, SOV: 4, POL: 4, USA: 2, CHN: 2 }, RECRUIT = 12, SCHOOL = [25, 40, 60], HUNT = 20, BUILD = .25;
const SEE = { army: 20, plan: 35, hear: 50 }; // network needed to see armies, war plans, and to hear of new secret treaties
const CODE = 'Heron Otter Lantern Magpie Walnut Compass Juniper Sparrow Anchor Velvet Falcon Pepper Harbour Cobalt Lynx Amber Tailor Saffron Badger Comet Raven Clover Marble Viper Thistle Domino Ember Kestrel Orchid Piano Glacier Mosaic Hazel Cricket Umbrella Tulip Bishop Quartz Gull Nutmeg Panther Violin Birch Lemon Jackal Opal Meadow Basil'.split(' ');
// its own dice, so that spies do not change how the rest of an old game plays out
const roll = () => { const s = X(); s.rs = s.rs + 0x6D2B79F5 | 0; let t = s.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(roll() * a.length)];
const X = () => { const s = S(); if (!s.sp) { s.sp = { rs: (s.seed0 || s.seed || 1) | 0, id: 0, auto: 1, a: {}, net: {}, sch: {}, sat: [], bld: {}, code: {}, lie: {}, cut: {}, jail: [], log: [], hit: {}, said: {} }; for (const n of G.powers()) { s.sp.a[n] = []; for (let i = 0; i < (START[n] || 3); i++) hire(n, i == 0 ? 2.3 : 1.2); } } return s.sp; };
const hire = (n, k) => { const x = S().sp, r = G.ru.make(n, { f: roll() < .45 ? 1 : 0, age: 24 + roll() * 16 }), used = x.a[n].map(a => a.c); const c = pick(CODE.filter(c => !used.includes(c))); x.a[n].push({ i: ++x.id, c, k: k + roll() * .8, p: { n: r.n, f: r.f, s: r.s, b: r.b, l: r.l }, at: n, d: S().day }); return x.a[n][x.a[n].length - 1]; };
const of = n => X().a[n] || [], free = n => of(n).filter(a => !a.jail), spy = i => { for (const n in X().a) { const a = X().a[n].find(a => a.i == i); if (a) return a; } }, boss = a => Object.keys(X().a).find(n => X().a[n].includes(a));
const max = n => 3 + (START[n] > 3 ? 1 : 0) + (X().sch[n] || 0) + (yr() > 1947 ? 1 : 0), pro = n => !!G.mod(n).spy, rank = a => Math.min(5, Math.floor(a.k)), at = (n, c) => free(n).filter(a => a.at == c);
const net = (n, c) => (X().net[n] || {})[c] || 0, setNet = (n, c, v) => { const o = X().net[n] = X().net[n] || {}; if (v < .3) delete o[c]; else o[c] = clamp(v, 0, 100); };
const log = (t, k = '') => { const l = X().log; l.push({ d: S().day, t, k }); if (l.length > 40) l.splice(0, 10); };
const tell = (t, k = '', who = []) => { log(t, k); G.news(t, k, who); };
// How hard it is to spy on a country, 5 to 80.
const guard = c => { const g = POL.gov(c), home = isP(c) ? at(c, c).filter(a => !a.tw) : []; return clamp(10 + G.sum(home.map(a => 8 + 4 * rank(a))) + (g == 'com' || g == 'fas' || g == 'aut' ? 8 : 0) + ((N(c).sta ?? 50) - 50) / 7 + (isP(c) ? 4 : -4), 5, 80); };
const tech = (n, id) => G.te && G.te.has ? !!G.te.has(n, id) : yr() >= SPYTECH[id] + (SPYTECH.late[n] ?? 10), gen = n => [3, 2, 1].find(g => tech(n, SATS[g].tech)) || 0;
const sats = n => X().sat.filter(s => s.n == n), coded = (n, c) => (X().code[n + c] || 0) > S().day, lied = (c, n) => (X().lie[c + n] || 0) > S().day;
const can = c => alive(c) && c != me();

// ---------- what a country sees ----------
const km = (A, B) => { let dx = Math.abs(A.x - B.x); dx = Math.min(dx, MAP.W - dx); return Math.hypot(dx, A.y - B.y) * 11 * Math.max(.35, Math.cos((A.y + B.y) / 2 / MAP.H * 2.4 - 1.35)); };
const near = {}, circle = (aim, g) => near[aim + g] ||= new Set(MAP.R.filter(r => km(RM[aim], r) <= SATS[g].km).map(r => r.id));
const covers = (n, id) => X().sat.some(s => s.n == n && circle(s.aim, s.g).has(id));
let memo = null, ver = 0; const touch = () => { ver++; memo = null; };
const sight = () => { // every region where the player knows the troops
  const k = S().day + '|' + ver + me() + S().mv.length, m = me(); if (memo && memo.s == S() && memo.k == k) return memo.v; const v = new Set(), ok = {}; const friend = c => ok[c] ??= c == m || G.allied(m, c), full = {};
  for (const r of MAP.R) { const R = S().r[r.id], id = r.id; if (friend(R.c)) { v.add(id); r.n.forEach(a => v.add(a)); } else if (full[R.c] ??= intel(m, R.c) >= SEE.army) v.add(id);
    for (const n in R.st) if (friend(n)) { const u = R.st[n]; if (ground(u)) { v.add(id); adj(id).forEach(a => v.add(a)); } if (u[3] && n == m) for (const a of adj(id)) { v.add(a); RM[a].n.forEach(b => v.add(b)); } } } // planes look two regions far
  for (const s of sats(m)) circle(s.aim, s.g).forEach(id => v.add(id)); if (G.tk) G.tk.spotted().forEach(id => v.add(id)); memo = { s: S(), k, v }; return v; };
const fog = () => !(globalThis.MV && MV.lay && MV.lay.fog === 0);
const intel = (n, c) => c == n || G.allied(n, c) ? 100 : coded(n, c) ? Math.max(60, net(n, c)) : net(n, c);
const sees = (id, n) => (!G.fg || n == me() || G.fg.land(id)) && (!fog() || (n || S().r[id].c) == 'XEN' || n && (n == me() || G.allied(me(), n) || intel(me(), n) >= SEE.army) || sight().has(id));
const seen = (id, list) => fog() && !sight().has(id) || G.fg && !G.fg.land(id) ? list.filter(n => sees(id, n)) : list;
const seen0 = (id, list) => fog() && !sight().has(id) ? list.filter(n => sees(id, n)) : list;
const seesMove = m => sees(m.p[m.i], m.n) || sees(m.p[m.i + 1], m.n);
const seesSea = (z, n) => { const m = me(); if (G.fg && !G.fg.sea(z)) return false; if (!fog() || n == m || G.allied(m, n) || intel(m, n) >= SEE.army) return true; if (S().nv.f.some(f => f.z == z && !f.p && (f.n == m || G.allied(m, f.n)) && G.nv.count(f))) return true; if (regs(m).some(id => (G.nv.RZ[id] || []).includes(z))) return true; return sats(m).some(s => km(RM[s.aim], { x: SEAS[z][1], y: SEAS[z][2] }) <= SATS[s.g].km); };
const b = id => sees(id) ? S().r[id].b : undefined; // buildings the player can see
const knows = c => { if (!fog() || intel(me(), c) >= SEE.army) return true; const l = MAP.R.filter(r => { const u = S().r[r.id].st[c]; return u && units(u); }); return l.length > 0 && l.filter(r => sight().has(r.id)).length >= l.length * .7; };
// A guess at a number: wrong by up to a third, the same guess for a year.
const guess = (c, v, i = 0) => { if (v < 1) return 0; let h = 7; for (const q of c + i + Math.floor(yr())) h = Math.imul(h, 31) + q.charCodeAt(0) | 0; const x = v * (.72 + ((h >>> 0) % 1000) / 1000 * .6), s = x < 8 ? 2 : x < 30 ? 5 : x < 120 ? 10 : 50; return Math.max(s, Math.round(x / s) * s); };

// ---------- missions ----------
const others = (n, c) => G.powers().filter(p => p != n && p != c && !G.boss(p));
const why = (n, a, k, o) => { // '' when this spy can start this mission
  const J = SPYJOBS[k], c = a.at; if (a.jail) return 'This spy is in prison.'; if (a.m) return 'This spy is busy.'; if (c == n) return 'Send the spy abroad first.'; if (G.boss(c) == n) return 'They are your vassal.';
  if (J.pow && !isP(c) || J.min && isP(c)) return 'Not here.'; if (J.war && !G.atWar(n, c)) return 'Only in a war.'; if (J.peace && G.atWar(n, c)) return 'Not in a war.'; if (k == 'pay' && (G.boss(c) || G.atWar(n, c))) return G.boss(c) ? `${The(G.boss(c))} decides for it.` : 'Not in a war.';
  if (J.coup) { if (G.boss(c)) return `${The(G.boss(c))} decides for it.`; if (POL.gov(c) == POL.gov(n)) return 'They already have your type of government.'; if (N(c).sta >= 55) return `Their stability is ${Math.round(N(c).sta)}. It must be below 55.`; }
  if (k == 'project' && !(G.te && G.te.k(c) && G.te.k(c).pp > 0 && G.te.proj(c))) return 'They are not building one now.'; if (k == 'steal' && G.te && !G.te.canSteal(n, c).length) return 'They know nothing you could start now.';
  if (k == 'blind' && !(G.tk && regs(c).some(id => G.bl.lv(id, 'watch')))) return 'They have no lookouts.';
  if (k == 'silo' && !silos(c).length) return 'They have no missiles ready.';
  if (k == 'codes' && coded(n, c)) return 'You read their codes already.'; if (k == 'lies' && lied(c, n)) return 'They still believe the last one.'; if (k == 'letter' && !others(n, c).length) return 'There is nobody to blame.';
  if (net(n, c) < J.net) return `Needs a network of ${J.net}%.`; if (at(n, c).some(b => b.m && b.m.k == k)) return 'Another spy is doing this.'; return N(n).inf < J.c ? `You need ${J.c} influence.` : ''; };
const odds = (n, a, k) => { const J = SPYJOBS[k], c = a.at, x = net(n, c) - J.net; return clamp(J.p + x * .004 + rank(a) * .045 + (pro(n) ? .25 : 0) - guard(c) * .005 + (k == 'coup' ? (55 - N(c).sta) * .008 + (isP(c) ? 0 : .15) : 0), .05, pro(n) && k != 'coup' ? .97 : .92); };
const risk = (n, a, k) => pro(n) ? 0 : clamp((1 - odds(n, a, k)) * (.25 + guard(a.at) * .007) + .03, .02, .8);
const start = (n, a, k, o) => { if (why(n, a, k, o)) return false; const J = SPYJOBS[k]; N(n).inf -= J.c; a.m = { k, e: S().day + J.days, d: S().day, p: odds(n, a, k), r: risk(n, a, k) }; if (J.third) a.m.o = o && others(n, a.at).includes(o) ? o : others(n, a.at).sort((x, y) => G.op(a.at, y) - G.op(a.at, x))[0]; return true; };
const cancel = a => { delete a.m; };
const secrets = (n, c) => S().tre.filter(t => t.sec && (t.a == c || t.b == c) && t.a != n && t.b != n && !t.known.includes(n) && t.cl.some(G.live));
const learn = (n, t, c) => { t.known.push(n); if (n == me()) { log(`Found a secret treaty between ${the(t.a)} and ${the(t.b)}.`, 'good'); G.stop({ k: 'spy', w: 'heard', t: t.id, c }); } else if (!G.boss(n) && G.hurt(t).some(h => h.who == n) && roll() < .3) G.leak(t, n); };
const planText = c => { const f = G.da && G.da.story(c); if (f) return f; const p = G.ai.plan(c); return p == me() ? 'They are planning to attack you.' : p ? `Their generals are studying maps of ${the(p)}.` : 'They plan no attack for now.'; };
const blast = (n, c) => { const id = regs(c).sort((a, b) => S().r[b].ind - S().r[a].ind)[0]; if (!id) return ''; S().r[id].ind = Math.max(0, S().r[id].ind * .84); const b = S().r[id].b, k = b && Object.keys(b).sort((x, y) => b[y] - b[x])[0]; if (k && !--b[k]) delete b[k]; return id; };
const silos = c => G.bl ? regs(c).filter(id => G.bl.loaded(id) > 0).sort((a, b) => G.bl.loaded(b) - G.bl.loaded(a)) : [];
// What a mission that worked does. Returns the news for the one who ordered it.
const DO = {
  safe: (n, c) => { const s = secrets(n, c); if (s.length) learn(n, pick(s), c); return `The safe in ${the(c)} is open. ${s.length ? 'There was a secret treaty inside.' : 'No secret treaties you don’t know about.'}${n == me() ? ' ' + planText(c) : ''}`; },
  steal: (n, c) => { const x = G.te ? G.te.copy(n, c) : null; if (x) return `Your spies copied half the work on “${x}” from ${the(c)}.`; if (G.te) return `${The(c)} knows nothing you could use now.`; G.hi.buff(n, 'prod', 1.05, 2); return `Your spies copied factory plans from ${the(c)}. Your industry makes 5% more for 2 years.`; },
  letter: (n, c, m) => { const o = m.o; if (!alive(o)) return 'The letter arrived too late.'; G.addOp(c, o, -18); G.addOp(o, c, -18); G.addTr(c, o, -12); G.addTr(o, c, -12); return `The forged letter worked. ${The(c)} and ${the(o)} now trust each other less.`; },
  pay: (n, c) => { N(c).loy[n] = clamp((N(c).loy[n] || 0) + 18, 0, 95); return `The ministers of ${the(c)} took the money. It is now ${Math.round(N(c).loy[n])}% loyal to you.`; },
  rails: (n, c) => { X().cut[c] = S().day + 91; return `The railways of ${the(c)} are cut. Its troops fight 10% worse for 3 months.`; },
  blast: (n, c) => { const id = blast(n, c); return id ? `A factory in ${G.rn(id)} burned down.` : 'The factory had closed before they came.'; },
  blind: (n, c) => { G.tk.blind(n, c); return `The lookouts of ${the(c)} see nothing for the next six weeks.`; },
  silo: (n, c) => { const id = silos(c)[0]; if (!id) return 'The silos were empty.'; S().r[id].mt = S().day; return `The missiles in ${G.rn(id)} will not fly. ${The(c)} needs months to replace them.`; },
  project: (n, c) => { const k = G.te.k(c), P = G.te.proj(c), x = Math.min(k.pp, G.te.pcost(c) * (.07 + .08 * roll())); k.pp -= x; return `${P ? P.low[0].toUpperCase() + P.low.slice(1) : 'The giant project'} of ${the(c)} falls back by ${Math.round(x / G.te.pcost(c) * 100)}%.`; },
  lies: (n, c) => { X().lie[c + n] = S().day + 548; return `${The(c)} believes your false plan. It will not attack you for 18 months.`; },
  scandal: (n, c) => { const o = G.ru.full(c); G.ru.change(c, 'ousted'); N(c).sta = clamp(N(c).sta - 20, 5, 100); return `${o} of ${the(c)} had to go. Nobody knows who sent the photographs.`; },
  codes: (n, c) => { X().code[n + c] = S().day + 1095; return `You can read the codes of ${the(c)} for 3 years.`; },
  coup: (n, c) => { POL.setGov(c, POL.gov(n), ' after a coup'); N(c).sta = clamp(N(c).sta - 8, 5, 100); if (isP(c)) { G.addOp(c, n, 35); G.addTr(c, n, 10); } else N(c).loy[n] = clamp((N(c).loy[n] || 0) + 35, 0, 95); return `The coup in ${the(c)} worked. Its new rulers know who helped them.`; },
};
const HITS = { blast: c => `A factory in your country burned down.`, steal: () => 'Somebody photographed your research.', letter: (n, m) => `A letter turned up that made trouble between you and ${the(m.o)}.`, rails: () => 'Your railways were cut. Your troops fight 10% worse for 3 months.', blind: () => 'Your lookouts and radar are blind for six weeks.', silo: () => 'Somebody broke the missiles in one of your silos.', project: () => 'Saboteurs set back your giant project.', codes: () => '', safe: () => '', lies: () => '' };
const finish = (n, a) => {
  const m = a.m, c = a.at, J = SPYJOBS[m.k]; delete a.m; if (!alive(c) || !alive(n)) return; const mine = n == me(), ok = roll() < (a.tw == c ? .06 : m.p); a.fl = ok ? 0 : (a.fl || 0) + 1; let bad = !pro(n) && roll() < (ok ? m.r * .25 : m.r);
  if (J.coup && (POL.gov(c) == POL.gov(n) || G.boss(c))) { if (mine) tell(`The coup in ${the(c)} is called off. It is not needed any more.`, '', [n]); return; }
  if (ok) { a.k = Math.min(5.9, a.k + .45); const t = DO[m.k](n, c, m); if (mine) { tell(`${a.c}: ${t}`, 'good', [n]); }
    if (c == me() && HITS[m.k]) { const t = HITS[m.k](c, m), sure = bad || roll() < guard(c) / 90; if (t) tell(t + (sure ? ` It was ${the(n)}.` : ' Nobody knows who did it.'), 'bad', [me()]); X().hit[n] = S().day; }
    if (m.k != 'coup' && m.k != 'safe') setNet(n, c, net(n, c) - 8); if (m.k == 'coup') { G.tension(2, 'A coup'); setNet(n, c, 60); } }
  else { a.k = Math.min(5.9, a.k + .1); setNet(n, c, net(n, c) - 12); if (mine && !bad) tell(`${a.c} could not do it: “${J.t}” in ${the(c)} failed. Nobody noticed.`, '', [n]); }
  if (bad) caught(n, a, J); touch(); };
// A spy is caught by the country it works in.
const caught = (n, a, J) => {
  if (n == me() && G.da && G.da.silent(a, a.at)) return; const c = a.at, m = me(), o = J ? J.op : -5; if (isP(c)) { G.addOp(c, n, o); if (G.rv) G.rv.hurt(c, n, 'plot'); } else N(c).loy[n] = clamp((N(c).loy[n] || 0) + o * .6, 0, 95); if (J && J.tens) { G.tension(J.tens, 'A spy was caught'); for (const p of G.powers()) if (p != n && p != c) G.addTr(p, n, -2 * J.tens); }
  setNet(n, c, net(n, c) * .55); delete a.m; const what = J ? ` during “${J.t}”` : '';
  if (n == m) { a.jail = Math.max(1, S().day); a.at = c; log(`${a.c} was caught in ${the(c)}${what}.`, 'bad'); X().auto ? settle(a, N(n).inf > 40 ? 'buy' : 'deny') : G.stop({ k: 'spy', w: 'lost', i: a.i, c, j: J ? J.t : '' }); return; }
  if (c == m) { X().a[n] = of(n).filter(b => b != a); const j = { i: a.i, n, a, d: S().day }; X().jail.push(j); log(`Your people caught a spy from ${the(n)}${what}.`, 'good'); X().auto ? judge(j.i, G.da && G.da.room(c, n) ? 'turn' : 'swap') : G.stop({ k: 'spy', w: 'got', i: a.i, n, j: J ? J.t : '' }); return; }
  X().a[n] = of(n).filter(b => b != a); if (G.da) G.da.ai(c, n, a); if (isP(c) && J && roll() < .5) G.news(`${The(c)} caught a spy from ${the(n)}.`, '', [c, n]); };
const BUY = 15, held = c => X().jail.find(j => j.n == c);
// What to do about your own spy in a foreign prison.
const settle = (a, how) => { const c = a.at, n = boss(a), out = () => { delete a.jail; if (G.da) G.da.back(a, c); a.at = n; a.d = S().day; touch(); }; if (!a.jail) return '';
  if (how == 'buy' && N(n).inf >= BUY) { N(n).inf -= BUY; out(); const t = `${a.c} is home. ${The(c)} took ${BUY} influence for it.`; tell(t, 'good', [n]); return t; }
  if (how == 'swap' && held(c)) { X().jail = X().jail.filter(j => j != held(c)); G.addOp(c, n, 6); out(); const t = `Two spies crossed a bridge at dawn. ${a.c} is home.`; tell(t, 'good', [n]); return t; }
  if (how == 'deny') { X().a[n] = of(n).filter(b => b != a); G.addOp(c, n, 8); const t = `You said you never heard of ${a.c}. The network in ${the(c)} is weaker.`; tell(t, '', [n]); return t; } return ''; };
// What to do about a foreign spy you hold.
const judge = (i, how) => { const j = X().jail.find(j => j.i == i), m = me(); if (!j || how == 'keep') return ''; const n = j.n; X().jail = X().jail.filter(x => x != j); let t = '';
  if (how == 'swap') { G.addOp(n, m, 10); N(m).inf = Math.min(150, N(m).inf + 8); t = `You sent the spy back to ${the(n)}. You gain 8 influence, and they owe you one.`; }
  if (how == 'trial') { G.addOp(n, m, -12); G.tension(1, 'A double agent'); for (const p of G.powers()) if (p != n && p != m) { G.addTr(p, n, -7); G.addOp(p, n, -4); } t = `The trial was in every newspaper. Every power trusts ${the(n)} less.`; }
  if (how == 'turn' && G.da) t = G.da.turn(j); else if (how == 'turn') { if (roll() < .35 + guard(m) * .006) { setNet(n, m, net(n, m) * .25); setNet(m, n, net(m, n) + 25); X().lie[n + m] = Math.max(X().lie[n + m] || 0, S().day + 365); t = `The spy now works for you. Your network in ${the(n)} grows by 25%, and they believe what you tell them: no attack on you for a year.`; } else { G.addOp(n, m, -8); t = `The spy said yes, and was gone the next morning.`; } }
  if (how == 'home') { G.addOp(n, m, 4); t = `The spy was put on a train.`; } tell(t, how == 'turn' && t.includes('gone') ? 'bad' : 'good', [m]); touch(); return t; };
const turnOdds = () => .35 + guard(me()) * .006;

// ---------- moving, hiring, training ----------
const send = (n, a, c) => { if (a.jail || !alive(c) || a.at == c) return false; a.at = c; a.d = S().day; delete a.m; touch(); return true; };
const canHire = n => free(n).length + of(n).filter(a => a.jail).length < max(n) && N(n).inf >= RECRUIT;
const recruit = n => { if (!canHire(n)) return null; N(n).inf -= RECRUIT; return hire(n, 1 + (X().sch[n] || 0) * .6); };
const school = n => { const l = X().sch[n] || 0; if (l > 2 || N(n).inf < SCHOOL[l]) return false; N(n).inf -= SCHOOL[l]; X().sch[n] = l + 1; for (const a of of(n)) a.k = Math.min(5.9, a.k + .4); return true; };

// ---------- satellites ----------
const limit = n => { const g = gen(n); return g ? SATS[g].max : 0; }, order = (n, aim, free = 0) => { const g = gen(n); if (!g || X().bld[n] || sats(n).length >= limit(n) || !RM[aim]) return false; X().bld[n] = { g, left: SATS[g].cost, aim }; return true; };
const pay = n => { const b = S().sp && S().sp.bld[n]; return b ? Math.min(Math.max(1, G.output(n) * BUILD), b.left + .01) : 0; }, wait = n => { const b = X().bld[n]; return b ? Math.max(1, Math.ceil(b.left / Math.max(1, G.output(n) * BUILD))) : 0; };
const launch = n => { const b = X().bld[n], K = SATS[b.g], x = X(); delete x.bld[n]; const first = !x.first; if (roll() < K.fail * ((x.fly = x.fly || {})[n] ? .6 : 1)) { const t = first && !x.boom ? `${The(n)} tried to launch a spy satellite. The rocket exploded.` : `A rocket with a satellite of ${the(n)} exploded.`; x.boom = 1; if (n == me()) { tell('Your rocket exploded, and the satellite with it.', 'bad', [n]); G.stop({ k: 'spy', w: 'boom' }); } else G.news(t, '', [n]); return; }
  x.fly[n] = 1; x.sat.push({ i: ++x.id, n, g: b.g, aim: b.aim, d: S().day, e: S().day + Math.round(K.yrs * 365 * (.85 + roll() * .3)) }); touch();
  if (first) { x.first = n; const t = `${The(n)} launched the first spy satellite in history.`; G.news(t, 'leak', [n]); G.story(t); G.tension(1, 'The first spy satellite'); G.stop({ k: 'spy', w: 'first', n }); } else if (n == me()) tell(`Your ${K.name.toLowerCase()} is in orbit over ${G.rn(b.aim)}.`, 'good', [n]); };
const aim = (i, id) => { const s = X().sat.find(s => s.i == i); if (s && RM[id]) { s.aim = id; touch(); } };
const huntWhy = (n, s) => G.jk && G.jk.ban(n) ? G.jk.ban(n) + '.' : !tech(n, 'asat') ? 'Needs satellite hunters, a later technology.' : (X().hunt || {})[n] > S().day ? `The next rocket is ready in ${Math.ceil((X().hunt[n] - S().day) / 30)} months.` : N(n).inf < HUNT ? `You need ${HUNT} influence.` : G.allied(n, s.n) ? 'They are your ally.' : '', huntOdds = s => s.g == 3 ? .45 : .75;
const hunt = (n, i) => { const x = X(), s = x.sat.find(s => s.i == i); if (!s || huntWhy(n, s)) return ''; N(n).inf -= HUNT; (x.hunt = x.hunt || {})[n] = S().day + 180; const war = G.atWar(n, s.n); if (!war) { G.addOp(s.n, n, -30); G.tension(5, 'A satellite was shot down'); for (const p of G.powers()) if (p != n && p != s.n) G.addTr(p, n, -5); }
  if (roll() > huntOdds(s)) { const t = `${The(n)} fired at a satellite of ${the(s.n)} and missed.`; G.news(t, s.n == me() ? 'bad' : '', [n, s.n]); return 'The rocket missed.'; } x.sat = x.sat.filter(q => q != s); if (G.jk) G.jk.wreck(s, n); let t = `${The(n)} shot down a satellite of ${the(s.n)}.`;
  if (!G.jk && x.sat.length && roll() < .2) { const v = pick(x.sat); x.sat = x.sat.filter(q => q != v); t += ` The wreckage destroyed one of ${the(v.n)} as well.`; } G.news(t, n != me() && t.includes(the(me())) ? 'bad' : 'leak', [n, s.n]); if (!x.hunted) { x.hunted = 1; G.story(t); } touch(); return t; };
// Where a country would like to look: at its enemies, then at those it fears or dislikes.
const interest = (n, c) => { if (c == n || !alive(c) || G.allied(n, c) || G.boss(c)) return -99; return (G.atWar(n, c) ? 60 : 0) + (isP(c) ? 14 : -12) + (isP(n) && (N(n).aims || []).some(a => !a.off && a.x == c && a.y - yr() < 3) ? 30 : 0) - G.op(n, c) * .3 + Math.min(20, G.strength(c) / Math.max(20, G.strength(n)) * 9) + (G.reach(n, c) ? 10 : 0) + (G.te && isP(c) && G.te.k(c) && G.te.k(c).pj >= 2 ? 10 * G.te.k(c).pj : 0) - at(n, c).length * 24 - (sats(n).some(s => S().r[s.aim].c == c) ? 1 : 0); };
const wish = (n, pows) => (pows ? G.powers() : Object.keys(S().n).filter(alive)).map(c => [c, interest(n, c)]).sort((a, b) => b[1] - a[1])[0];
const aimFor = n => { const l = G.powers().filter(c => c != n && !G.allied(n, c) && !sats(n).some(s => circle(s.aim, s.g).has(POWERS[c].cap))).map(c => [c, interest(n, c)]).sort((a, b) => b[1] - a[1])[0]; return l && l[1] > -50 ? POWERS[l[0]].cap : POWERS[n].cap; };

// ---------- the computer's spy chiefs. They also work for the player until he takes over ----------
const SAFE = ['safe', 'steal'], chief = n => {
  const mine = n == me(), K = N(n), l = free(n); if (!mine && K.inf > 40 && canHire(n) && roll() < .2) recruit(n); if (!mine && K.inf > 90 && roll() < .03) school(n); if (mine && !l.length) return;
  const home = l.filter(a => a.at == n), keep = l.length > 4 ? 2 : 1;
  for (const a of l) if (!a.man && a.at != n && !a.m && (interest(n, a.at) + 24 < -15)) send(n, a, n);
  for (const a of home.filter(a => !a.man && S().day - a.d > 25 || !mine && S().day < (G.t0 || 0) + 40).sort((a, b) => b.k - a.k).slice(0, Math.max(0, home.length - keep))) { const w = wish(n, roll() < .85); if (w && w[1] > -5) send(n, a, w[0]); }
  for (const a of l) { if (a.at == n || a.m || a.man || S().day - a.d < 90) continue; const c = a.at, war = G.atWar(n, c), pl = c == me(); if (pl && S().day - (X().hit[n] ?? -999) < 300) continue;
    const ks = Object.keys(SPYJOBS).filter(k => !why(n, a, k)).filter(k => mine ? SAFE.includes(k) || war && ['rails', 'codes'].includes(k) : ({ blast: war || G.op(n, c) < -40, silo: war || isP(c) && G.op(n, c) < -50, letter: G.op(n, c) < -15, project: isP(c) && G.te && G.te.k(c).pj >= 2 && !G.allied(n, c), scandal: !pl && !isP(c) && G.op(n, c) < 0, coup: !isP(c) && !G.allied(n, c), lies: !pl && isP(c) && G.ai.plan(c) == n, safe: !isP(c) || secrets(n, c).length > 0 })[k] ?? true).filter(k => (mine ? a.man == null && K.inf - SPYJOBS[k].c > 25 : K.inf - SPYJOBS[k].c > 12) && odds(n, a, k) > (mine ? .55 : .35));
    if (ks.length && roll() < (mine ? .3 : war ? .15 : .09)) start(n, a, pick(ks)); }
  const g = gen(n); if (!g) return; const out = G.output(n);
  if (!mine && !X().bld[n] && sats(n).length < Math.min(limit(n), out > 30 ? 9 : out > 15 ? 2 : 1) && out > 7 && roll() < (n == 'USA' || n == 'SOV' ? .12 : .05)) order(n, aimFor(n));
  if (!mine && roll() < .3) for (const s of sats(n)) { const c = S().r[s.aim].c; if (interest(n, c) < -20) { s.aim = aimFor(n); break; } }
  if (!mine && tech(n, 'asat')) { const s = X().sat.find(s => G.atWar(n, s.n)); if (s && roll() < .15) hunt(n, s.i); } };

// ---------- time ----------
const tick = () => { const x = X(), d = S().day; for (const n in x.a) for (const a of x.a[n].slice()) if (a.m && d >= a.m.e) finish(n, a);
  for (const n in x.bld) { if (!alive(n)) { delete x.bld[n]; continue; } x.bld[n].left -= pay(n) / 30.4; if (x.bld[n].left <= 0) launch(n); }
  for (const s of x.sat.slice()) if (d >= s.e || !alive(s.n)) { x.sat = x.sat.filter(q => q != s); touch(); if (s.n == me()) { tell(`Your satellite over ${G.rn(s.aim)} burned up after ${Math.round((d - s.d) / 365)} years.`, '', [me()]); if (x.auto && gen(me()) && order(me(), s.aim)) log('Your chief ordered a new one.'); else if (!x.bld[me()]) G.stop({ k: 'spy', w: 'old', a: s.aim }); } } };
const month = () => { const x = X(), m = me(), d = S().day;
  for (const n in x.a) { if (alive(n)) continue; delete x.a[n]; delete x.net[n]; } for (const n of G.powers()) if (!x.a[n]) { x.a[n] = []; hire(n, 1.5); hire(n, 1.2); }
  x.jail = x.jail.filter(j => alive(j.n)); for (const a of of(m)) if (a.jail && (!alive(a.at) || d - a.jail > 1100)) { const c = a.at; delete a.jail; a.at = m; a.d = d; tell(`${a.c} is free and came home from ${the(c)}.`, 'good', [m]); }
  for (const n in x.a) { const w = {}; for (const a of x.a[n]) { if (a.jail) continue; if (!alive(a.at)) { a.at = n; a.d = d; delete a.m; } a.k = Math.min(5.9, a.k + .012); if (a.at != n) (w[a.at] ??= []).push(a); }
    for (const c in x.net[n] || {}) if (!alive(c)) delete x.net[n][c]; else if (!w[c]) setNet(n, c, net(n, c) - 2);
    for (const c in w) { const g = guard(c), v = net(n, c), up = G.sum(w[c].map((a, i) => (4 + 2 * rank(a)) * (a.m ? .4 : 1) * (i ? .6 : 1))) * (pro(n) ? 1.3 : 1) * (1 - g / 170) * (G.atWar(n, c) ? .6 : 1) * Math.max(0, 1 - v / 125); setNet(n, c, v + up - (isP(c) ? at(c, c).length * v * .012 : 0)); if (!isP(c) && net(n, c) > 40 && !G.boss(c)) N(c).loy[n] = clamp((N(c).loy[n] || 0) + .5, 0, 95);
      for (const a of w[c]) if (!pro(n) && !a.m && !(c == m && d - (x.hit['c' + n] ?? -999) < 400) && roll() < (.002 + g / 5000) * (1.25 - rank(a) * .12)) { if (c == m) x.hit['c' + n] = d; caught(n, a, null); break; } }
    for (const c of G.powers()) if (c != n && (net(n, c) >= SEE.hear || coded(n, c))) for (const t of secrets(n, c)) if (roll() < (coded(n, c) ? .5 : .1)) { learn(n, t, c); break; } }
  for (const n of G.powers()) if (!G.boss(n) && (n != m || x.auto)) chief(n);
  for (const o of G.powers()) if (o != m && !G.boss(o) && !G.atWar(o, m) && !G.boss(m) && d - (x.said[o] ?? -9999) > 800 && G.ai.plan(o) == m && (intel(m, o) >= SEE.plan && !(G.da && G.da.blind(o)) || sats(m).some(s => circle(s.aim, s.g).has(POWERS[o].cap)))) { const a = (N(o).aims || []).find(a => a.x == m && !a.off); if (a && a.y - yr() > .7) continue; x.said[o] = d; const sat = intel(m, o) < SEE.plan; log(`Warning: ${the(o)} plans to attack you.`, 'bad'); G.stop({ k: 'spy', w: 'warn', n: o, sat }); }
  const g = gen(m); if (g && (x.told || 0) < g && !G.boss(m)) { x.told = g; G.stop({ k: 'spy', w: 'new', g }); } touch(); };
// How easily decisions abroad (decisions.js) are found out: a good network hides them.
const hide = c => 1 - net(me(), c) / 140;

// ---------- joining the other rules, without editing their files ----------
const su0 = G.su.mul; let fm = { k: '' }; const edgeOf = n => { const k = S().day + '|' + ver; if (fm.k != k || fm.s != S()) fm = { k, s: S() }; return fm[n] ??= ((S().sp.cut[n] || 0) > S().day ? .9 : 1) * (G.enemies(n).some(e => coded(n, e)) ? 1.05 : 1); };
G.su.mul = (n, id) => { const v = su0(n, id); return G.atPeace(n) || !S().sp ? v : v * edgeOf(n) * (S().sp.sat.length && covers(n, id) ? 1.05 : 1); };
const t0 = G.su.tick; G.su.tick = () => { t0(); tick(); }; const m0 = G.hi.month; G.hi.month = mon => { month(); if (!S().over) m0(mon); };
const mul0 = G.hi.mul; G.hi.mul = (n, k) => { const v = mul0(n, k); return k == 'leak' && S().sp && isP(n) ? v * (1 - Math.min(.5, at(n, n).length * .12)) : v; }; // spies at home keep secrets
const inc0 = G.mn.inc; G.mn.inc = n => inc0(n) - pay(n); const war0 = G.canWar; G.canWar = (a, b) => war0(a, b) || (S().sp && a != me() && lied(a, b) ? 'They believe a false plan.' : '');
(G.drops ||= []).push(touch); // mindview.js: the world changed without the rules being called
return { X, b, of, free, spy, boss, max, rank, at, net, guard, tech, gen, sats, coded, lied, covers, circle, km, intel, sees, seen, seesMove, seesSea, knows, guess, sight, fog, why, odds, risk, start, cancel, others, planText, settle, judge, turnOdds, held, send, canHire, recruit, school, limit, order, wait, launch, aim, hunt, huntWhy, huntOdds, aimFor, interest, chief, tick, month, hide, touch, secrets, setNet, finish, caught, pay, SEE, RECRUIT, SCHOOL, HUNT, BUY, BUILD };
})();
