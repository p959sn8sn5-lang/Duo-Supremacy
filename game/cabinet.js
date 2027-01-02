// More advisors who run a part of the country for the player: laws and people, the decision tree, other nations, companies and food, culture, health, and voyages. Each one is switched on and off by itself.
// Loads after know.js and orders.js (it joins G.sift, so a question an advisor answers never comes up). Rules and words only, the page is in cabinetview.js. The ministers for armies, money, building and research are in minister.js.
// S.adv = { on: {advisor: 1 everything | 2 only answers questions}, k: 0-2 how much influence they leave you, a: 1 = ask me about important things, log: [{d, k, t}] }. Nothing is saved or worked out until the first one is on.
// They do nothing on most days: each has one day a month. War, peace, alliances, land, and a step that closes others always stay with the player.
'use strict';
globalThis.CABINET = {
  home: { g: 'home', t: 'Interior minister', w: 'Laws and people', d: 'Keeps people calm, sets the draft and the economy law, opens universities, and listens to the groups at home.', big: 'how to rule land you took, and plots against you', adv: ['law', 'society', 'factions', 'reign'], todo: ['gift'] },
  tree: { g: 'home', t: 'Strategist', w: 'Decision tree', d: 'Picks the next step that fits our agenda. Steps that you planned yourself come first.', big: '', adv: ['card'], todo: ['a_cardtree'] },
  trade: { g: 'home', t: 'Trade minister', w: 'Companies and food', d: 'Taxes or helps the large companies, builds granaries, and hunts smugglers when they grow too strong.', big: 'loans to other powers', adv: ['firms', 'granary', 'smugglers'], todo: [] },
  fore: { g: 'world', t: 'Foreign minister', w: 'Other nations', d: 'Answers letters and offers, trades with small countries, and votes at summits for what helps us.', big: 'requests to take sides', adv: ['small', 'summit'], todo: ['summit'] },
  faith: { g: 'world', t: 'Culture minister', w: 'Faith and culture', d: 'Invites great people, sends teachers abroad, and looks after museums.', big: 'the state faith, and giving up famous works', adv: ['faith', 'greats', 'works'], todo: [] },
  heal: { g: 'home', t: 'Health minister', w: 'Health and disasters', d: 'Checks the borders when a sickness spreads, sends help after storms and floods, and plans for the climate.', big: '', adv: ['ill', 'climate'], todo: [] },
  star: { g: 'world', t: 'Head explorer', w: 'Voyages, ice and space', d: 'Sends ships to far places, claims free land on the ice and the sea floor, and looks after towns in space.', big: 'who owns Antarctica', adv: ['finds', 'ice'], todo: [] } };
// How they answer. The first answer that is possible and not too expensive is taken, and if there is none the player is asked. !: important, so it can stay with the player.
globalThis.CABSAYS = {
  home: { street: [0, 2], pp_tired: [1, 0], '!pp_rule': [0], pp_knock: [1, 0], pp_paper: [0], mpo_hurt: [0, 2], mpo_feast: [0, 1], so_hello: [1], so_favor: [0, 1], fc_want: [1, 0], '!fc_plot': [0, 1], rg_vote: [-1], rg_stone: [2, 1], ps_first: [0], ps_swap: [0], ps_parade: [1], hr_fall: [0, 2] },
  trade: { oil: [1, 0], mkoil: [0, 2], mkfam: [0], '!ec_ask': [0, 2], gn_hungry: [0, 1], gn_ask: [0], fm_ask: c => ({ less: [0], guns: [1], save: [0, 1], price: [1], know: [1], land: [0, 1], plot: [1, 0] })[c.w] || [] },
  fore: { '!shots': [2], hunger: [0, 1], spy: [1], ally: [0], brain: [1], mtrade: [0], mvote: [2], '!mrow': [2], '!mkask': [2], mbase: [0], mgift: [1], mcoup: [0, 2], games: [0, 1], alt_loan: [0, 1], ti_invite: [0], rx_film: [0], rx_lights: [0, 1], '!wf_stop': [1], od_aid: [0] },
  faith: { '!fa_turn': [0], gp_new: [0, 2], gp_won: [0], fi_ruin: [0, 1], '!wk_take': [1], wk_ask: [2, 1] },
  heal: { il_door: [1], il_cure: [0], cl_tide: [0, 1], od_storm: [0, 1], od_twister: [1, 0], od_wave: [0, 1], od_quake: [0], od_fire: [0], od_flood: [2, 0], od_dust: [0, 1], od_freeze: [0, 1], od_ash: [0, 1] },
  star: { fi_mail: [0], ic_start: [0, 1], ic_sea: [0, 1], '!ic_treaty': [0], sx_base: [0], sx_water: [1], sx_storm: [0, 1], sx_find: [1], sx_child: [2], jk_full: [1, 0, 2] } };
G.adv = (() => {
const { RM, N, sum, isP, alive, boss, atWar, atPeace, enemies, regs, the, The, rn, nm } = G, S = () => G.S, me = () => G.S.me, AD = CABINET, KEYS = Object.keys(AD), KEEP = [10, 30, 60];
const X = () => S().adv ||= { on: {}, k: 1, a: 1, log: [] }, has = () => S() && S().adv, on = k => has() ? S().adv.on[k] || 0 : 0, works = k => on(k) == 1;
const WHO = {}, BIG = new Set(), SAYS = {}; for (const k in CABSAYS) for (const q in CABSAYS[k]) { const id = q.replace('!', ''); WHO[id] = k; SAYS[id] = CABSAYS[k][q]; if (id != q) BIG.add(id); }
const give = (k, v) => { if (!AD[k]) return; if (+v) X().on[k] = +v; else if (has()) delete X().on[k]; }, any = () => has() && KEYS.some(on), keep = () => KEEP[X().k ?? 1], can = c => N(me()).inf - c >= keep();
const note = (k, t) => { const l = X().log; if (l[0] && l[0].t == t && l[0].k == k) { l[0].d = S().day; return; } l.unshift({ d: S().day, k, t }); l.length = Math.min(l.length, 30); };
const quiet = () => G.peeking || S().wt || S().over || !isP(me()) || !alive(me());
// ---------- questions ----------
const price = o => { const m = /Costs? (\d+) influence/.exec(o ? o.slice(1).join(' ') : ''); return m ? +m[1] : 0; };
// Which answer the advisor would give, or -1 to leave it to the player. A question may cost more than they spend on their own, but never your last influence.
const answer = e => { const k = WHO[e.id]; if (!on(k) || X().a && BIG.has(e.id) || !G.hi.eventOk(e)) return -1; const E = G.hi.EV[e.id], o = E.show(e.c)[2], s = SAYS[e.id], L = typeof s == 'function' ? s(e.c) : s; for (const j of L) { const i = j < 0 ? o.length - 1 : j; if (!o[i] || E.off && E.off(e.c, i) || price(o[i]) && N(me()).inf - price(o[i]) < keep() / 3) continue; return i; } return -1; };
// What an offer may hold for the foreign minister to sign it alone.
const SMALL = new Set(['ind', 'oil', 'pay', 'vote', 'zone']), fair = e => e.d.cl.every(c => SMALL.has(c.k));
const held = {
  event: e => { const i = answer(e); return i < 0 ? 0 : () => { if (answer(e) != i) return 0; const E = G.hi.EV[e.id], v = E.show(e.c), t = (E.do(me(), e.c, i) || '').trim(); note(WHO[e.id], `${v[0]}. Answer: “${v[2][i][0]}”.`); if (t) G.news(t, '', [me()]); return 1; }; },
  offer: e => !on('fore') || !fair(e) ? 0 : () => { const d = e.d; if (!alive(d.a) || atWar(d.a, me())) return 1; if (G.ai.judge(me(), d).score >= 0) { G.sign({ ...d, cl: d.cl }); note('fore', `Signed a deal with ${the(d.a)}.`); G.news(`Your foreign minister signed a deal with ${the(d.a)}.`, 'good', [me(), d.a]); } else note('fore', `Turned down an offer from ${the(d.a)}.`); return 1; },
  summon: () => works('fore') ? () => { note('fore', `Prepares for the summit on ${G.dateText(S().sm.day)}.`); return 1; } : 0,
  summit: e => !on('fore') || e.r ? 0 : () => { const SM = G.sm, M = S().sm, n = me(); for (; M.mo && e.i < M.mo.length; e.i++) { const m = M.mo[e.i], v = SM.pledged(n, m) || (Math.abs(SM.lean(n, m)) < 8 ? 0 : Math.sign(SM.lean(n, m))), r = SM.vote(m, v); note('fore', `Voted ${v > 0 ? 'yes' : v ? 'no' : 'for neither side'}: “${SM.title(m)}”. It ${r.pass ? 'passed' : 'failed'}.`); if (r.ask) { e.r = r; return 0; } SM.apply(m, r); if (S().over) return 1; } if (M.mo) SM.end(); return 1; },
  card: () => works('tree') && (G.hi.P(me()).cur || step(1)) ? () => G.hi.P(me()).cur ? 1 : step() : 0 };
let inday = 0, pend = []; const s0 = G.sift;
// Somebody may ask in the middle of a day, so the answer waits until the day is over. What can't be settled then goes to the player after all.
G.sift = o => { if (any() && !quiet() && !o.adv && held[o.k]) { let f = 0; try { f = held[o.k](o); } catch (e) { console.error('advisor', o.k, o.id, e); } if (f) { if (inday) { pend.push([o, f]); return 2; } if (settle(o, f)) return 2; } } return s0 ? s0(o) : 0; };
const settle = (o, f) => { try { if (f()) return 1; } catch (e) { console.error('advisor', o.k, o.id, e); } o.adv = 1; return 0; }, flush = () => { const l = pend; pend = []; for (const [o, f] of l) if (!S().over && !settle(o, f)) G.stop(o); };
// ---------- the decision tree ----------
const live = id => { const P = G.hi.P(me()); return G.hi.CARDS[id] && P.done[id] == null && !(P.shut && P.shut[id]); }, closes = k => !!k.e.turn || !!k.head || (k.x || []).some(live), planned = () => S().tree && (S().tree.q || []).length;
const LIKES = { shield: { arm: 1.5 }, rule: { arm: 1.8 }, foe: { arm: 1.8 }, seas: { sea: 2.4 }, rich: { arm: .7 }, lead: { wld: 1.8, arm: .7 }, stars: { wld: 1.2 } };
// peek: only say whether there is a step the strategist may take
const step = peek => { const n = me(), T = G.tree; if (!T || G.hi.P(n).cur || boss(n) || planned()) return 0; const a = G.min ? G.min.agenda().k : '', w = LIKES[a] || {}, L = T.open(n).filter(k => !closes(k) && !(G.hi.CARDS[k.id].cost && !can(G.hi.CARDS[k.id].cost))).map(k => [T.want(n, k) * (w[k.part] || 1), k.id]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]); if (!L.length) return 0; if (peek) return 1; const id = L[0][1]; if (!T.begin(id)) return 0; note('tree', `Started “${G.hi.CARDS[id].t}”.`); return 1; };
// ---------- one day a month each ----------
const pick = l => l[Math.floor(G.rnd() * l.length)], most = (l, f) => l.slice().sort((a, b) => f(b) - f(a))[0];
const DO = {
  home: () => { const n = me(), k = N(n), P = G.pol, p = G.pp, E = enemies(n).filter(x => isP(x) && alive(x)), war = E.length > 0, sta = k.sta;
    if (G.gl && G.gl.P(n).dl) { const h = G.gl.hand(n), t = h[0] && G.gl.take(n, war ? h.find(x => /men|tank|guns|wing/.test(x)) || h[0] : sta < 45 && h.includes('calm') ? 'calm' : h[0]); if (t) note('home', `Took the delivery from home. ${t}`); }
    const law = (l, v, w) => { if (k.law[l] != v && can(P.LAWCOST) && !P.allowed(n, l, v) && P.setLaw(n, l, v)) { note('home', `${w} The law is now “${LAWS[l].opts[v][0]}”.`); return 1; } };
    // Laws follow war and peace. A law that the player chose in peace stays unless people are close to revolt.
    if (war && sta > 35 && (law('eco', 2, 'We are at war.') || k.mp < 60 && law('draft', 2, 'The army needs people.')) || !war && (k.law.eco == 2 && law('eco', 1, 'The war is over.') || k.law.draft == 2 && law('draft', 1, 'The war is over.')) || sta < 30 && k.law.draft > 1 && law('draft', 1, 'People are tired.')) return;
    if (sta < 42 && can(12) && P.rally(n)) note('home', `Held a rally. Stability is ${Math.round(k.sta)}%.`);
    if (boss(n)) return;
    if (p && p.X) { const w = p.W(n), f = p.foes(n).length; if (f && !w.rat && w.wy > 45 && p.ration(n, 1)) note('home', 'Shares out food, so that people bear the war longer.'); else if (!f && w.rat && p.ration(n, 0)) note('home', 'Ended the rationing.');
      const c = p.P(n).camp, want = k.inf < 15 ? '' : sta < 45 ? 'calm' : p.against(n).length ? 'wall' : war ? 'men' : k.inf > 110 ? 'prod' : k.inf > 70 ? c : ''; if (want != c && p.setCamp(n, want)) note('home', want ? `Began a campaign at home: “${CAMPS[want].t}”.` : 'Ended the campaign at home.');
      if (sta < 45) for (const [w, , u] of p.ruled(n)) if (u > 50 && p.hand(n, w) == 'hard' && p.setHand(n, w, 'soft')) { note('home', `Rules ${G.nm(w)} with a softer hand.`); break; } }
    if (G.fc) { const g = most(G.fc.GK.filter(g => G.fc.op(n, g) < 40 && !G.fc.whyFavor(n, g)), g => G.fc.share(n, g) * (60 - G.fc.op(n, g))); if (g && can(POWER.favor) && G.fc.favor(n, g)) { note('home', `Did ${G.fc.name(g).toLowerCase()} a favor.`); return; } }
    if (G.so && !war) { if (G.so.hid(n) > .06 && !G.so.whyCen(n) && can(20) && G.so.count(n, 0)) { note('home', 'Counted the people.'); return; } if (G.so.unis(n).length < 3 && can(45)) { const id = most(regs(n).filter(i => !G.so.whyUni(n, i)), i => S().r[i].ind); if (id && G.so.build(n, id)) { note('home', `Opened a university in ${rn(id)}.`); return; } } }
    if (G.rg && !war && G.rg.C(n).hol.length < 2 && can(25) && !G.rg.whyHol(n)) { const e = G.rg.events(n)[0]; if (e && G.rg.found(n, e, 'feast')) note('home', 'Gave the people a new holiday.'); } },
  tree: () => { step(); },
  trade: () => { const n = me(), C = G.ec; if (!C) return; const k = C.K(n), deep = C.debt(n) / C.credit(n), rich = k.m / C.gdp(n);
    if (G.fm) for (const f of G.fm.of(n)) { const v = G.fm.hold(f) > 1.1 || deep > .5 && f.m > -20 ? 'tax' : rich > .06 && f.s < FIRM.big * .8 ? 'back' : 'free'; if (f.st != v) { G.fm.set(f.i, v); note('trade', `${G.fm.title(f)} ${{ tax: 'pays more tax now', back: 'gets help to grow', free: 'is left alone now' }[v]}.`); } }
    if (G.gn && S().gn && !boss(n) && G.gn.size(n) < 3 && k.m > G.gn.cost(n) * (1.4 + G.gn.size(n)) && G.gn.build(n)) note('trade', 'Built larger granaries.');
    if (G.smg && S().smg) { const p = G.smg.pol(n), z = S().smg.b[n] || 0; if (p == 'ignore' && z > .05 && deep < .8) { G.smg.set(n, 'hunt'); note('trade', 'Began to hunt smugglers.'); } else if (p == 'hunt' && z < .012) { G.smg.set(n, 'ignore'); note('trade', 'Smuggling is rare again, so the hunt is over.'); } } },
  fore: () => { const n = me(), M = G.mn; if (boss(n)) return; const s = S().sm;
    if (s.mo && !s.open && s.day - S().day < 120) { const v = m => G.sm.pledged(n, m) * 40 || G.sm.lean(n, m), q = most(s.mo, m => Math.abs(v(m))), d = Math.sign(v(q)); let c = 0; if (Math.abs(v(q)) > 15) for (const m of M.lesser().filter(m => !atWar(m, n) && M.mlean(m, q) * d < 15 && M.mlean(m, q) * d > -45).slice(0, 4)) if (can(M.LOB) && M.lobby(n, m, q, d)) c++; if (c) { note('fore', `Won over ${c == 1 ? 'a small country' : c + ' small countries'} for the vote on “${G.sm.title(q)}”.`); return; } }
    const need = G.oil(n).r < 1, aims = new Set(N(n).aims.filter(a => !a.off).map(a => a.x)), L = M.lesser().filter(m => !aims.has(m) && !atWar(m, n) && M.feel(m, n) > -20 && (!G.fg || !G.fg.met || G.fg.met(m)));
    for (const k of need ? ['o', 't'] : ['t']) { if (!can(M.DEAL[k].cost)) continue; const m = most(L.filter(m => !M.why(m, n, k)), m => (k == 'o' ? M.oilOf(m) * 20 : M.tradeOf(m) * 12) + M.loy(m, n) * .3 + (G.reach(n, m) ? 15 : 0)); if (m && M.sign(m, n, k)) { note('fore', k == 'o' ? `Buys the oil of ${the(m)} now.` : `Signed a trade deal with ${the(m)}.`); return; } }
    const P = G.pol; if (G.rnd() < .5) { const l = L.filter(m => can(P.spreadCost(m) + 10) && P.near(n, m) && (P.gov(m) != P.gov(n) || N(m).sup[P.gov(n)] < 60)), m = most(l, m => M.loy(m, n) + G.indOf(m) * 3); if (m) { const a = N(n).inf; P.spread(n, m); if (N(n).inf < a) note('fore', `Spread our ideas in ${the(m)}.`); } } },
  faith: () => { const n = me(), F = G.fa; if (boss(n)) return;
    if (G.gp && S().gp) { const p = most(G.gp.chance(n).filter(p => can(G.gp.price(p, n))), p => G.gp.worth(p)); if (p && G.gp.offer(p, n)) { note('faith', `Offered ${p.nm} a home with us.`); return; } }
    if (F && S().fa && !enemies(n).some(isP) && can(FAITH.teach + 15) && G.rnd() < .25) { const f = F.P(n).f, l = Object.keys(S().n).filter(c => c != n && c != 'XEN' && !isP(c) && alive(c) && !boss(c) && !F.whySend(n, c) && G.reach(n, c)), c = most(l, c => (F.kind(n, c) == 'faith' ? 10 : 0) + G.mn.loy(c, n) * .1); if (c && F.send(n, c)) { note('faith', `Sent teachers to ${the(c)}.`); return; } }
    if (G.wk && G.wk.on()) { const w = most(G.wk.gone(n).filter(w => !G.wk.whyGet(w, n, 'beg') && can(G.wk.COST.beg || 0) && G.wk.odds(w, n, 'beg') > .25), w => G.wk.odds(w, n, 'beg')); if (w) { const r = G.wk.get(w, n, 'beg'); if (r) note('faith', r[0] ? `${w.n[0].toUpperCase() + w.n.slice(1)} came home.` : `Asked for ${w.n}. They said no.`); } } },
  heal: () => { const n = me(); if (G.il && G.il.now() && !boss(n)) { const mine = G.il.share(n), b = G.il.beside(n), w = G.il.cured(n) || !mine && !b ? 'open' : 'watch', c = ILL.change || 0; if (G.il.gate(n) != w && !(w == 'open' && !mine && !b) && N(n).inf >= c + 5 && G.il.set(n, w)) { if (c) N(n).inf -= c; note('heal', w == 'watch' ? 'Every traveller is checked at the border now.' : 'Opened the borders again.'); } if (mine > .02 && !G.il.whyDoc(n) && can(ILL.doctors) && G.il.doctors(n)) note('heal', 'Sent more doctors to look for a cure.'); }
    if (G.cl && S().cl && G.cl.awake() && S().day - (X().cl ?? -999) > 350) { X().cl = S().day; const p = G.cl.P(n), a = p.p, w = p.w; G.cl.think(n); if (p.p != a) note('heal', `Climate plan: “${['do nothing', 'step by step', 'as fast as we can'][p.p]}”.`); if (p.w != w) note('heal', p.w ? 'Builds sea walls on our low coasts.' : 'Stopped building sea walls.'); } },
  star: () => { const n = me(); if (boss(n) || enemies(n).some(isP)) return;
    if (G.ic && G.ic.on() && !G.ic.trip(n) && can(G.ic.cost(n))) { const id = most(G.ic.FK.filter(id => !G.ic.holder(id) && !G.ic.why(n, id)), id => G.ic.own(n, G.ic.zone(id)).length + G.rnd()); if (id && G.ic.send(n, id)) { note('star', `An expedition is on its way to ${G.ic.name(id).replace(/^The /, 'the ')}.`); return; } }
    if (G.fi && S().fi && !G.fi.trip(n) && G.rnd() < .3) { const k = G.fi.goals(n).filter(k => !G.fi.why(n, k) && can(GOALS[k][5] + 10))[0], c = k && G.fi.crew(n, k), i = c && Math.max(0, c.findIndex(x => x.t == 'care')); if (k && G.fi.send(n, k, i)) note('star', `${c[i].n} set out on the voyage “${GOALS[k][0]}”.`); } } };
const turn = k => { try { DO[k](); } catch (e) { console.error('advisor', k, e); } };
const d0 = G.day; G.day = (...a) => { if (!any() || quiet()) return d0(...a); inday = 1; let r; try { r = d0(...a); } finally { inday = 0; } if (S().over) { pend = []; return r; } if (pend.length) flush(); const i = (S().day % 30) / 4 - 1, k = KEYS[i]; if (k && works(k) && !S().over) turn(k); return r; };
// ---------- less noise ---------- what an advisor looks after is no tip, no task and no number bubble
const ADV = {}, TODO = {}; for (const k of KEYS) { for (const a of AD[k].adv) ADV[a] = k; for (const a of AD[k].todo) TODO[a] = k; }
const busy = k => works(k) && (k != 'tree' || !!step(1) || !!planned()), covers = k => !!(has() && (TODO[k] && busy(TODO[k]) || ADV[k] && busy(ADV[k])));
const hush = () => { for (const a of G.advice || []) if (ADV[a[0]] && !a[1].adv) { const f = a[1]; a[1] = n => n == me() && covers(a[0]) ? undefined : f(n); a[1].adv = 1; } }; hush();
if (G.kn) { const t0 = G.kn.todo; G.kn.todo = () => has() ? t0().filter(t => !covers(t.k)) : t0(); }
const log = k => has() ? X().log.filter(l => !k || l.k == k) : [], say = k => { const l = log(k)[0]; return !on(k) ? 'You do this yourself' : on(k) == 2 ? 'Only answers questions' : l ? l.t : 'Has nothing to do right now'; };
return { X, KEYS, has, on, works, any, give, keep, answer, covers, closes, step, turn, flush, log, say, held, WHO, BIG, KEEP, hush };
})();
