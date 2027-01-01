// Ministers: generals, admirals, the air staff and the people at home run what the player hands them, and follow one national agenda.
// Rules and words only. Saved in S.min, made when first needed. S.gen, S.nv.auto, S.bl.auto, S.ec.auto and S.sp.auto stay what they were: who runs the armies, fleets, building work, budget and spies.
// S.min: ag (agenda, '' = read it from history), x (the rival), care 0-2, nosea, nojump, norock, fly (planes, unset = like the generals), nav and air (orders, '' = by the agenda), work (factories), r {region: 1 minister, 0 you}, f {enemy: 0 you, 1 defend, 2 attack}, log.
'use strict';
globalThis.AGENDAS = {
  shield: { t: 'Guard what we have', d: 'Strong borders and safe trade. Nobody takes our land.', gen: 1, nav: 'guard', air: 'cover', w: [4, 1, 2, 1, 3, 1], b: { fort: 2, wall: 2, coast: 1.6, aa: 1.5 }, m: { mil: 1 }, f: 'war' },
  rule: { t: 'Grow our land', d: 'A large army that takes what it can hold.', gen: 2, nav: 'fight', air: 'help', w: [5, 2, 2, 1, 3, 1], b: { rail: 1.5, air: 1.4, fort: .7 }, m: { mil: 1 }, f: 'war' },
  foe: { t: 'Beat one rival', d: 'Everything is aimed at one country you choose.', gen: 2, nav: 'hunt', air: 'bomb', w: [5, 2, 2, 2, 3, 1], b: { rail: 1.5, air: 1.6 }, m: { mil: 1 }, f: 'war', x: 1 },
  seas: { t: 'Rule the seas', d: 'More ships than anyone, and no enemy near our coasts.', nav: 'fight', air: 'help', w: [2, 1, 1, 1, 3, 4], b: { port: 2.2, coast: 1.6 }, m: { mil: 1 }, f: 'sea' },
  rich: { t: 'Get rich', d: 'Factories first. The army only has to keep us safe.', gen: 1, nav: 'guard', air: 'cover', w: [1, 0, 1, 0, 5, 1], b: { plant: 2.2, ref: 1.6, rail: 1.3, fort: .6, wall: .6 }, m: { edu: 1 }, f: 'ind' },
  lead: { t: 'Win friends', d: 'Calm at home, and a country that others want to follow.', gen: 1, nav: 'guard', air: 'cover', w: [2, 1, 1, 1, 4, 1], b: {}, m: { wel: 1, pol: 1 }, f: 'all' },
  stars: { t: 'Lead in science', d: 'Schools and laboratories before everything else.', gen: 1, nav: 'guard', air: 'cover', w: [2, 0, 1, 1, 5, 1], b: { lab: 2.6, plant: 1.3 }, m: { edu: 1 }, f: 'ind' } };
globalThis.MINSEA = { guard: { t: 'Guard our trade', c: 2.5, t2: .25, d: 'They stay near our coasts and protect our trade ships.' }, fight: { t: 'Seek battle', c: 1, t2: 1, d: 'They look for enemy fleets they can beat.' }, hunt: { t: 'Hunt their trade', c: .5, t2: 2.5, d: 'They go to enemy coasts and sink trade ships there.' }, home: { t: 'Stay in port', d: 'They stay in our ports, where they are safe and get repaired.' } };
globalThis.MINSKY = { cover: { t: 'Protect our skies', sky: 2.5, help: 1, bomb: 0, d: 'They fight enemy bombers and help our troops when those are attacked.' }, help: { t: 'Help our troops', sky: .8, help: 1.6, bomb: .35, d: 'They fly where our troops fight.' }, bomb: { t: 'Bomb factories', sky: .6, help: .6, bomb: 2, d: 'They fly against the enemy’s factories.' } };
G.min = (() => {
const { RM, N, clamp, sum, rn, isP, atWar, atPeace, enemies, alive, the, The } = G, S = () => G.S, me = () => G.S.me, AG = AGENDAS;
const X = () => { const s = S(); return s.min ||= { ag: '', x: null, care: 1, nav: '', air: '', work: 0, r: {}, f: {}, log: [] }; }, has = () => S() && S().min;
// ---------- the agenda ----------
const str = n => G.strength(n), foes = () => enemies(me()).filter(n => isP(n) && alive(n)), rivals = () => G.powers().filter(n => n != me() && alive(n) && !G.allied(n, me()) && G.boss(n) != me());
const strongest = L => L.slice().sort((a, b) => str(b) - str(a))[0];
// What history asks for: [agenda, rival, why]. Read again once a month, and when a war starts or ends.
const read = () => { const n = me(), E = foes(), y = G.year(), P = N(n);
  if (G.homeLost(n) > .01) return ['shield', strongest(E) || null, 'Part of our home is in foreign hands.'];
  if (E.length) { const x = strongest(E); return sum(E.map(str)) > str(n) * 1.9 ? ['shield', x, `${The(x)} is too strong to attack now.`] : ['foe', x, `We are at war with ${the(x)}.`]; }
  const a = P.aims.filter(a => !a.off && a.how == 'war' && alive(a.x) && a.x != n && !G.allied(n, a.x) && a.y - y < 2.5 && a.y - y > -3).sort((a, b) => a.y - b.y)[0]; if (a && str(a.x) < str(n) * 1.5) return ['rule', a.x, `Our history leads to a war with ${the(a.x)}.`];
  const s = rivals().filter(o => G.op(o, n) < -18 && str(o) > str(n) * 1.25).sort((a, b) => str(b) - str(a))[0]; if (s) return ['shield', s, `${The(s)} is strong and does not like us.`];
  const navy = G.powers().slice().sort((a, b) => G.navyOf(b) - G.navyOf(a)); if (navy[0] == n && G.navyOf(n) > 2) return ['seas', null, 'Our navy is the largest in the world.'];
  if (y > 1950 && G.te && G.te.score && !rivals().some(o => G.te.score(o) > G.te.score(n))) return ['stars', null, 'Nobody knows more than our scientists.'];
  return G.pol.gov(n) == 'dem' ? ['lead', null, 'Our voters want peace and friends.'] : ['rich', null, 'Nobody threatens us, so there is time to build.']; };
let memo = { k: '' }; const agenda = () => { const x = X(), s = S(), k = `${Math.floor(s.day / 30)}|${s.me}|${s.war.length}|${x.ag}|${x.x}`; if (memo.k == k && memo.s == s) return memo.v; let v; if (x.ag && AG[x.ag] && !(AG[x.ag].x && !(x.x && alive(x.x)))) v = { k: x.ag, x: AG[x.ag].x ? x.x : strongest(foes()) || null, auto: 0, why: '' }; else { const [a, b, w] = read(); v = { k: a, x: b, auto: 1, why: w }; } memo = { k, s, v }; return v; };
const title = (a = agenda()) => AG[a.k].t == AG.foe.t && a.x ? `Beat ${the(a.x)}` : AG[a.k].t, cur = () => AG[agenda().k];
// A new agenda turns generals who already serve: to attack or to defend. It never hands over what the player runs.
const pick = (k, x = null) => { const m = X(); m.ag = AG[k] ? k : ''; m.x = AG[k] && AG[k].x ? x : null; memo.k = ''; const a = cur(); if (m.ag && S().gen && a.gen) S().gen = a.gen; if (m.ag && a.gen) for (const e in m.f) if (m.f[e]) m.f[e] = a.gen; if (science()) learn(); if (m.work) work(); };
const targets = () => rivals().sort((a, b) => (atWar(b, me()) - atWar(a, me())) || G.op(a, me()) - G.op(b, me()));
// ---------- who runs which land ----------
const front = e => X().f[e] ?? S().gen, runs = id => { const m = has(); if (!m) return S().gen > 0; if (m.r[id] != null && S().r[id].c == me()) return !!m.r[id]; if (Object.keys(m.f).length) { const L = RM[id].n.map(a => S().r[a].c).filter(c => m.f[c] != null && atWar(me(), c)); if (L.length) return L.some(c => m.f[c] > 0); } return S().gen > 0; };
const kept = id => !!has() && X().r[id] === 0;
const on = () => S().gen > 0 || !!has() && (Object.values(X().r).some(Boolean) || Object.entries(X().f).some(([e, v]) => v && alive(e) && atWar(me(), e)));
const may = id => front(S().r[id].c) == 2, bold = () => [-.3, .6, 1.1][X().care ?? 1], sail = () => !X().nosea, drops = () => S().gen == 2 && !X().nojump, rockets = () => S().gen > 0 && !X().norock;
// Hands a region over (1) or takes it back (0). If that is what happens anyway, nothing is kept.
const hand = (id, v) => { const m = X(); delete m.r[id]; if (v != +(S().gen > 0) || v != +!!(S().bl && S().bl.auto)) m.r[id] = v; if (v && !(N(me()).cs > 0)) N(me()).cs = .1; }, handFront = (e, v) => { const m = X(); if (v == S().gen) delete m.f[e]; else m.f[e] = v; };
// How much more the generals want this region because of the agenda. Rivals' generals look at their own goal in the same way.
const want = (n, id) => { const c = S().r[id].c; if (n == me()) { if (!has() && !S().gen) return 1; const a = agenda(); return (a.x == c ? 1.8 : 1) * (a.k == 'shield' && S().r[id].o == n ? 1.6 : 1); } const g = G.rv && G.rv.goal && isP(n) ? G.rv.goal(n) : null; return g && g.x == c ? 1.3 : 1; };
// ---------- fleets and planes ----------
const navJob = () => X().nav || cur().nav, sea = () => { const k = navJob(), j = MINSEA[k]; return { k, home: k == 'home', c: j.c, t: j.t2, x: agenda().x }; };
const flies = () => X().fly == null ? S().gen > 0 : !!X().fly, airJob = () => X().air || (S().gen < 2 ? 'cover' : cur().air), calm = () => airJob() == 'cover', air = (k, t) => MINSKY[airJob()][k] * (k == 'bomb' && agenda().x == S().r[t].c ? 1.4 : 1);
// ---------- at home ----------
const builds = () => Object.values((has() || { r: {} }).r).some(Boolean), build = (id, k) => { const m = has(), a = S().bl.auto; return !m ? 1 : (m.r[id] ?? a ? 1 : 0) * (cur().b[k] || 1); };
const budget = (n, o) => { if (n != me() || !has() || foes().length) return o; const m = cur().m; for (const k in m) o[k] = clamp(o[k] + m[k], 0, o[k] < 2 ? o[k] : 4); return o; };
// Factory orders, once a month: by the agenda in peace, for the army in a great war, and never troops that the country can't feed.
const plan = () => { const n = me(), w = cur().w.slice(), E = foes(), out = Math.max(.1, G.output(n)), heavy = G.upkeep(n) / out, oil = G.oil(n).r < 1, coast = G.nv && G.nv.homes(n).length > 0;
  if (E.length) { w[0] = Math.max(w[0], 5); w[2] = Math.max(w[2], 2); w[1] = Math.max(w[1], 1); w[3] = Math.max(w[3], 1); w[4] = G.homeLost(n) > .01 || sum(E.map(str)) > str(n) * 1.3 ? 0 : 1; if (!E.some(e => G.navyOf(e) > 1)) w[5] = Math.min(w[5], 1); }
  else if (rivals().some(o => str(o) > str(n) * .8 && G.op(o, n) < 20)) { w[0] = Math.max(w[0], 4); w[2] = Math.max(w[2], 2); w[1] = Math.max(w[1], 1); w[3] = Math.max(w[3], 1); w[4] = Math.min(w[4], 4); } // someone strong who is no friend: never without an army
  if (heavy > (E.length ? .6 : .4)) { for (const i of [0, 1, 2, 3]) w[i] = Math.ceil(w[i] * .34); w[4] = Math.max(w[4], 3); } if (oil) { w[1] = 0; w[3] = Math.min(w[3], 1); w[0]++; } if (!coast) w[5] = 0; return w.map(v => clamp(v, 0, 6)); };
const work = () => { const P = N(me()); delete P.w0; P.w = plan(); };
const science = () => G.te && !G.te.k(me()).man, learn = () => { const q = G.te.k(me()), f = agenda().k == 'stars' && G.year() > 1955 ? 'spa' : cur().f; if (X().ag) q.f = f; };
// In peace the generals send new troops from where they gather to the border that needs them most.
const peace = () => { const m = N(me()).mus; return S().gen > 0 && m && runs(m) && !(G.bp && G.bp.busy(m)); };
// ---------- what they did lately ----------
let busy = 0; const note = t => { const L = X().log, o = L.find(l => l.t == t); if (o) { o.d = S().day; L.sort((a, b) => b.d - a.d); return; } L.unshift({ d: S().day, t }); if (L.length > 8) L.pop(); };
const war0 = G.ai.war; G.ai.war = n => { busy = n == me(); try { war0(n); } finally { busy = 0; } };
const assault0 = G.assault; G.assault = (n, t, l) => { const b = S().bat[t], r = assault0(n, t, l); if (busy && n == me() && r.length && !b) note(`${r.length > 1 ? r.length + ' armies march' : 'An army marches'} on ${rn(t)}`); return r; };
const day = () => { const m = has(); if (!m) return; const d = S().day; if (d % 10 == 3) { for (const id in m.r) if (!S().r[id] || S().r[id].c != me()) delete m.r[id]; for (const e in m.f) if (!alive(e) || !atWar(me(), e)) delete m.f[e];
    if (m.ag && AG[m.ag].x && !alive(m.x)) { G.news(`${G.nm(m.x)} is beaten. Your ministers read the next agenda from your history.`, 'good', [me()]); m.ag = ''; m.x = null; memo.k = ''; } } if (m.work && d % 30 == 9) work(); };
// ---------- words ----------
const many = (n, w) => `${n} ${w}${n == 1 ? '' : 's'}`;
const MINS = { army: 'Generals', navy: 'Admirals', air: 'Air staff', work: 'Factory minister', econ: 'Finance minister', build: 'Engineers', lab: 'Scientists', spy: 'Spy chief' };
const there = k => k == 'air' ? !!(G.ac && G.ac.can(me())) : k == 'econ' ? !!G.ec : k == 'spy' ? !!G.sp : k == 'navy' ? G.nv.of(me()).length > 0 || G.nv.homes(me()).length > 0 : true, list = () => Object.keys(MINS).filter(there);
const serves = k => ({ army: () => S().gen > 0, navy: () => !!S().nv.auto, air: flies, work: () => !!X().work, econ: () => !!G.ec.X().auto, build: () => !!S().bl.auto, lab: science, spy: () => !!G.sp.X().auto })[k]();
const give = (k, v) => { const m = X(); ({ army: () => { S().gen = v ? S().gen || (m.ag && cur().gen) || 1 : 0; }, navy: () => { S().nv.auto = v; }, air: () => { m.fly = v; }, work: () => { m.work = v; if (v) work(); }, econ: () => { G.ec.X().auto = v; }, build: () => { S().bl.auto = v; if (v && !(N(me()).cs > 0)) N(me()).cs = .1; }, lab: () => { G.te.k(me()).man = v ? 0 : 1; if (v) { learn(); G.te.refill(me()); } }, spy: () => { G.sp.X().auto = v; } })[k](); };
const does = k => { const n = me(), war = !atPeace(n), h = Object.values(X().r).filter(Boolean).length, hf = Object.entries(X().f).filter(([e, v]) => v && atWar(n, e)).length; if (!serves(k)) return k == 'army' && (h || hf) ? `You, except for ${[h && many(h, 'region'), hf && many(hf, 'front')].filter(Boolean).join(' and ')}` : 'You do this yourself'; return ({
  army: () => S().gen == 2 ? war ? 'They defend, and attack when the odds are good' : 'Ready to attack when a war starts' : war ? 'They hold your land' : 'They guard the borders', navy: () => MINSEA[navJob()].t, air: () => war ? MINSKY[airJob()].t : 'Waiting on their airfields', work: () => foes().length ? 'Weapons for the war' : agenda().k == 'seas' ? 'Mostly ships' : N(n).w[4] >= 4 ? 'Mostly new factories' : 'Troops and factories', econ: () => { const a = G.ec.budget(n).net; return a < 0 ? 'Spends more than comes in' : 'Comes out with money to spare'; }, build: () => { const q = (N(n).cq || [])[0]; return q ? `${BUILD[q[1]].name} in ${rn(q[0])}` : 'Choosing the next work'; }, lab: () => `They look at: ${FOCUS[G.te.k(n).f || 'all'].toLowerCase()}`, spy: () => 'Sends your spies where they help most' })[k](); };
return { X, AG, agenda, title, pick, targets, read, front, runs, kept, on, may, bold, sail, drops, rockets, hand, handFront, want, sea, navJob, flies, airJob, calm, air, builds, build, budget, plan, work, peace, day, list, serves, give, does, MINS, note, wake: () => { memo.k = ''; } };
})();
