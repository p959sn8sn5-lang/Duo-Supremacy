// Pirates and raiders: bands with no flag that prey on trade at sea, on land near wild country, and one day on the lanes to the Moon and beyond.
// They grow until somebody hunts them down, pays them off, pardons them, or hires them to rob a rival.
/* Load after market.js, faith.js and econ.js, before book.js. Everything is in S.pr, old saves get it by themselves, it has its own dice.
   A band: { id, k: 'sea' | 'land' | 'space', at: sea area, region or lane, nm, ch: the chief (a face and a name), s: strength 0 to 12, c: how strong it can grow, loot, d: first day,
   pay: { country: day until which it is left alone }, hunt: [countries that hunt it], h: { n: who pays, x: whom it robs, u: until, kn: known } }.
   market.js asks `sea(n, z)` how dangerous they make a sea, econ.js asks `robbed(n)`. Everything else joins by wrapping. */
'use strict';
globalThis.PIRATES = { // all the numbers to tune
  want: { sea: [[500, 2], [1450, 2], [1730, 3], [1900, 2], [1990, 1], [1e9, 2]], land: [[1450, 2], [1e9, 1]], space: [[2030, 0], [2070, 1], [1e9, 2]] }, // bands at once, up to a year
  born: .09, first: 90, start: [2, 3.2], room: [5, 9], grow: .05, guard: .04, top: 12, // chance a month, first day, strength at the start, how far they can grow, growth in ten days, how much of it patrols that only pass by can stop
  sea: .022, land: .035, space: .008, port: .3, most: .1,  // danger to ships, loss of industry near raiders and in space for each point of strength, what danger means for a coast, the most a country loses
  ships: .5, half: 4, guns: .25, men: .06, rockets: .9, lose: .05, need: 3, // how fast ships, troops and rockets wear them down, and what it costs the hunters
  hire: { m: .012, inf: 10, days: 900, more: 1.5, seen: .05 }, pay: { m: .006, inf: 6, days: 730, more: .6 }, patrol: { m: .004, inf: 6 }, pardon: 12, soft: 4, // m: share of a year's GDP, inf: influence while there is no money in the game
  quiet: 'PAL SYR ARA AFG TIB XIA SOM SUD ETH ALG MOR CAU', // places of real and recent conflicts: no raiders there after 1900
  ask: 1100, raid: .05, hold: 1500,
  names: { sea: 'Black Gulls|Salt Widows|Red Oars|Drowned Kings|Gray Sharks|Night Herons|Broken Anchors|Tide Wolves|Free Captains|Iron Mermaids|Storm Petrels|Moonless Sailors', land: 'Dust Riders|Crow Brothers|Ash Wolves|Grass Foxes|Toll Takers|Red Scarves|Long Shadows|Bridge Burners|Masterless Men|Night Herders|Stone Jackals|Lantern Breakers', space: 'Dark Orbiters|Silent Hulls|Ghost Signals|Dead Reckoners|Comet Jackals|Vacuum Saints|Loose Airlocks|Free Fallers' } };
globalThis.LANES = { orbit: ['low orbit', 'reuse'], moon: ['the Moon lane', 'moon'], mars: ['the Mars lane', 'mine'] }; // space lanes: name, and the invention that opens them
G.pr = (() => {
const { N, RM, clamp, sum, isP, alive, powers, boss, allied, atWar, enemies, the, The, regs, rn } = G, S = () => G.S, me = () => G.S.me, K = PIRATES, NV = G.nv, cy = () => G.cy();
const X = () => S().pr ||= { b: [], id: 0, l: {}, rd: {}, ask: -9e9, w: {}, sd: ((S().seed0 || S().seed || 3) ^ 55511) | 0 };
const rnd = () => { const x = X(); let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
const weigh = l => { let r = rnd() * sum(l.map(x => x[1])); for (const x of l) if ((r -= x[1]) <= 0) return x[0]; return l.length ? l[l.length - 1][0] : null; };
const day = () => S().day, bands = f => S() && S().pr ? f ? X().b.filter(b => (!f.k || b.k == f.k) && (!f.at || b.at == f.at)) : X().b : [], find = id => bands().find(b => b.id == id);
const place = b => b.k == 'sea' ? 'the ' + SEAS[b.at][0] : b.k == 'land' ? rn(b.at) : LANES[b.at][0], name = b => 'the ' + b.nm, Name = b => 'The ' + b.nm, kind = b => ({ sea: 'pirates', land: 'raiders', space: 'space pirates' })[b.k];
const has = (n, t) => isP(n) && G.te.has(n, t), flight = n => isP(n) ? TECH_SPA.filter(t => has(n, t)).length / TECH_SPA.length : 0;
const TECH_SPA = ['orbit', 'life', 'reuse', 'moon', 'mine', 'mirror', 'selfb', 'star'];

// ---------- whom they rob, and how much ----------
// 1: they rob this country as they rob everybody. 0: they leave it alone.
const hit = (b, n) => { if (!isP(n)) return 1; if (b.pay[n] > day()) return 0; const h = b.h; if (!h) return 1; return h.n == n || allied(n, h.n) && h.x != n ? 0 : h.x == n ? 1.7 : .6; };
const sea = (n, z) => { let v = 0; for (const b of bands()) if (b.k == 'sea' && b.at == z) v += b.s * K.sea * hit(b, n); return Math.min(.45, v); };
const zone = b => [b.at, ...RM[b.at].n];
const took = (b, n) => { const h = hit(b, n); if (!h || !isP(n)) return 0;
  if (b.k == 'space') return b.s * K.space * flight(n) * h;
  if (b.k == 'sea') { const c = NV.coast(n), t = sum(Object.values(c)); return t ? (c[b.at] || 0) / t * b.s * K.sea * h * K.port : 0; }
  const all = sum(regs(n).map(id => S().r[id].ind)); return all ? sum(zone(b).filter(id => S().r[id] && S().r[id].c == n).map(id => S().r[id].ind * (id == b.at ? 1 : .6))) / all * b.s * K.land * h : 0; };
const count = () => { const x = X(); x.l = {}; for (const n of powers()) { const o = {}; let v = 0; for (const b of x.b) { const t = Math.round(took(b, n) * 1e4) / 1e4; if (t > 0) { o[b.id] = t; v += t; } } if (v) x.l[n] = { v: Math.min(K.most, v), b: o }; } };
const loss = n => S() && S().pr && S().pr.l[n] ? S().pr.l[n].v : 0, lossBy = (b, n) => ((X().l[n] || {}).b || {})[b.id] || 0, robbed = n => G.ec && loss(n) ? loss(n) * .3 * G.ec.gdp(n) / 12 : 0;
// Bands a country has to do with: they rob it, or work for it, or it hunts or pays them.
const mine = n => bands().filter(b => lossBy(b, n) > 0 || b.h && (b.h.n == n || b.h.x == n && b.h.kn) || b.pay[n] > day() || b.hunt.includes(n)).sort((a, b) => lossBy(b, n) - lossBy(a, n));

// ---------- hunting ----------
const crew = (n, b) => NV.of(n).filter(f => f.pr == b.id), near = b => [b.at, ...G.adj(b.at)], troops = (n, b) => sum(near(b).map(id => S().r[id] && !S().bat[id] ? G.ground(S().r[id].st[n]) : 0));
const curve = v => K.ships * v / (v + K.half); // a second fleet helps less than the first
const force = (n, b) => b.k == 'sea' ? curve(NV.at(n, b.at, 'hunt') + K.guns * NV.at(n, b.at)) : b.k == 'land' ? Math.min(12, troops(n, b)) * K.men : flight(n) * K.rockets;
const spare = (n, b) => NV.of(n).filter(f => NV.count(f) && !f.pr && f.hp > .4).map(f => [f, (NV.st(f, 'hunt') * 1.3 + K.guns * NV.st(f, 'gun')) * (f.t == 'subs' || f.t == 'amph' ? .6 : 1) - NV.sail(f.p ? f.p[f.i] : f.z, b.at) * .006]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const whyHunt = (n, b) => b.h && b.h.n == n ? 'They work for you' : b.pay[n] > day() ? 'You have a deal with them' : b.k == 'sea' ? spare(n, b).length || crew(n, b).length ? '' : 'You have no fleet to send' : b.k == 'land' ? troops(n, b) >= K.need ? '' : `You need ${K.need} ground units in or next to ${rn(b.at)}` : !has(n, 'reuse') ? 'You have no rockets that can land again' : short(n, 'patrol', b);
const hunt = (n, b) => { if (whyHunt(n, b) || b.hunt.includes(n)) return false; b.hunt.push(n); if (b.k == 'space') charge(n, 'patrol', b); if (b.k != 'sea') return true; const f = spare(n, b)[0]; if (f) { f.pr = b.id; if (n == me()) { if (!f.man) { f.man = 1; f.prm = 1; } } else f.rest = day() + 75; NV.setJob(f, 'escort'); if (NV.goal(f) != b.at) NV.send(f, b.at); return f; } return true; };
const rest = f => { const auto = f.prm || f.n != me(); delete f.pr; delete f.prm; if (f.n != me()) delete f.rest; else if (auto && S().nv.auto) delete f.man; if (auto) NV.setJob(f, FLEETS[f.t].job); }, halt = (n, b) => { b.hunt = b.hunt.filter(x => x != n); for (const f of crew(n, b)) rest(f); };
// Days until they are beaten at this pace. null: never.
const pace = b => sum(b.hunt.map(n => force(n, b))), eta = b => { const v = pace(b) - K.grow; return v > .02 ? Math.ceil(b.s / v) * 10 : null; };
const wound = (n, b) => { if (b.k == 'sea') { const l = NV.of(n).filter(f => f.z == b.at && !f.p && NV.count(f) > 1); if (!l.length) return; const f = pick(l), k = Object.keys(f.s).filter(k => f.s[k]).sort((a, b) => SHIPS[a].cost - SHIPS[b].cost)[0]; if (!--f.s[k]) delete f.s[k]; NV.touch(); if (n == me()) G.news(`${Name(b)} sank one of your ships in ${place(b)}.`, 'bad', [n]); }
  if (b.k == 'land') { const id = near(b).find(id => S().r[id] && !S().bat[id] && (S().r[id].st[n] || [0])[0] > 1); if (id) { S().r[id].st[n][0]--; if (n == me()) G.news(`You lost one infantry unit hunting ${name(b)}.`, 'bad', [n]); } } };
const coasts = b => Object.keys(S().n).filter(m => alive(m) && !isP(m) && m != 'XEN' && (b.k == 'sea' ? regs(m).some(id => (NV.RZ[id] || [])[0] == b.at) : b.k == 'land' && zone(b).some(id => S().r[id] && S().r[id].c == m)));
const drop = b => { for (const n of b.hunt.slice()) halt(n, b); for (const f of NV.F()) if (f.pr == b.id) rest(f); X().b = X().b.filter(x => x != b); };
// Money when the economy is in the game, influence before that.
const gain = (n, v) => { if (G.ec) { G.ec.K(n).m += v; G.ec.touch(); return G.ec.money(v); } const i = Math.round(clamp(2 + v, 2, 12)); N(n).inf = clamp(N(n).inf + i, 0, 150); return i + ' influence'; };
const beaten = b => { const l = b.hunt.filter(alive), won = l.sort((x, y) => force(y, b) - force(x, b))[0], big = (b.hi || b.s) >= 6; if (!won) return drop(b); const prize = gain(won, b.loot * .5 + .3), m = me();
  for (const o of powers()) if (o != won && took({ ...b, s: 5 }, o) > .004) G.addOp(o, won, 5); for (const c of coasts(b).slice(0, 8)) G.mn.warm(c, won, 5, 60); N(won).inf = clamp(N(won).inf + 4, 0, 150); if (won == m) X().w.won = (X().w.won || 0) + 1;
  const t = `${The(won)} hunted down ${name(b)}, ${kind(b)} in ${place(b)}.`, mineToo = l.includes(m) || lossBy(b, m) > .002; G.news(won == m ? `You hunted down ${name(b)}. Their treasure brings you ${prize}, and the countries around ${place(b)} thank you.` : t, won == m || mineToo ? 'good' : '', [won]); if (big || won == m) G.story(t); drop(b); count(); };

// ---------- paying, hiring, pardoning ----------
const COST = { hire: b => .6 + b.s / 8, pay: b => .5 + b.s / 6, patrol: () => 1 };
const price = (n, k, b) => G.ec ? G.ec.gdp(n) * K[k].m * COST[k](b) : Math.round(K[k].inf * COST[k](b)), cost = (n, k, b) => G.ec ? G.ec.money(price(n, k, b)) : price(n, k, b) + ' influence', short = (n, k, b) => (G.ec ? G.ec.purse(n) : N(n).inf) < price(n, k, b) ? G.ec ? 'Nobody lends you that much' : 'You don’t have enough influence' : '';
const charge = (n, k, b) => { const v = price(n, k, b); if (G.ec) { G.ec.K(n).m -= v; G.ec.touch(); } else N(n).inf -= v; if (k != 'patrol') b.loot += G.ec ? v * .5 : 1; };
const busy = b => b.h && `They work for ${b.h.kn || b.h.n == me() ? the(b.h.n) : 'somebody'} now`;
const whyPay = (n, b) => b.pay[n] > day() ? 'You have a deal with them' : b.h && b.h.x == n ? 'Somebody pays them more to rob you' : b.h && b.h.n == n ? 'They work for you' : short(n, 'pay', b);
const pay = (n, b) => { if (whyPay(n, b)) return false; charge(n, 'pay', b); halt(n, b); b.pay[n] = day() + K.pay.days; b.s = Math.min(K.top, b.s + K.pay.more); count(); return true; };
// Rivals a band could be sent against.
const marks = (n, b) => powers().filter(x => x != n && (n != me() || !G.fg || G.fg.met(x)) && !allied(n, x) && boss(x) != n && boss(n) != x && took({ ...b, pay: {}, h: null, s: 5 }, x) > .002).sort((x, y) => G.op(n, x) - G.op(n, y));
const whyHire = (n, b) => b.h && b.h.n == n ? 'They work for you' : busy(b) || (bands().some(o => o.h && o.h.n == n) ? 'You already pay another band' : !marks(n, b).length ? 'No rival of yours trades here' : short(n, 'hire', b));
const hire = (n, b, x) => { if (whyHire(n, b) || !marks(n, b).includes(x)) return false; charge(n, 'hire', b); halt(n, b); b.h = { n, x, u: day() + K.hire.days, kn: 0 }; delete b.pay[x]; b.c = Math.min(K.top, b.c + 1); b.s = Math.min(K.top, b.s + K.hire.more); if (n == me()) X().w.hired = 1; count(); return true; };
const whyPardon = (n, b) => busy(b) || (b.s > K.soft ? 'They are too strong to need it. Hunt them first' : b.k == 'sea' && !NV.coast(n)[b.at] ? 'You have no port in this sea' : N(n).inf < K.pardon ? 'You don’t have enough influence' : '');
const pardon = (n, b) => { if (whyPardon(n, b)) return ''; N(n).inf -= K.pardon; let t; for (const o of powers()) if (o != n && took({ ...b, s: 5 }, o) > .004) G.addOp(o, n, -3);
  if (b.k == 'sea') { N(n).navy = (N(n).navy || 0) + Math.max(.25, b.s * .2); NV.sync(n); t = 'Their ships now sail under your flag.'; } else if (b.k == 'land') { const k = Math.max(1, Math.round(b.s * .8)), id = regs(n).sort((x, y) => G.dist(x, b.at) - G.dist(y, b.at))[0]; G.st(id, n)[0] += k; t = `${k} infantry ${k == 1 ? 'unit' : 'units'} of old raiders report for duty in ${rn(id)}.`; } else t = `They hand over their freight, worth ${gain(n, b.loot + 1)}, and fly for your mines.`;
  const s = `${The(n)} pardoned ${name(b)}. ${t}`; G.story(`${The(n)} pardoned ${name(b)}.`); drop(b); count(); return n == me() ? t : s; };
// The one who pays is found out.
const caught = b => { const { n, x } = b.h; b.h.kn = 1; G.addOp(x, n, -22); G.addTr(x, n, -10); for (const o of powers()) if (o != n && o != x) G.addTr(o, n, -3); G.tension(1, 'Raiders in secret pay'); const t = `Letters found ${b.k == 'sea' ? 'on a captured ship' : b.k == 'land' ? 'in an empty camp' : 'in a drifting capsule'} prove it: ${the(n)} pays ${name(b)} to rob ${the(x)}.`; G.story(t); G.news(t, n == me() || x == me() ? 'bad' : '', [n, x]);
  if (x == me() && !boss(x) && !atWar(n, x) && day() - (X().w.let || -9e9) > 1500 && S().q.length < 3) { X().w.let = day(); G.stop({ k: 'event', id: 'pr_let', c: { r: n, p: b.id } }); } };

// ---------- where they turn up ----------
const want = k => { const y = cy(); return K.want[k].find(x => y < x[0])[1]; };
// How much the powers have to lose at a place. A little more weight where the player would notice.
const prey = (k, at) => sum(powers().map(n => Math.min(.02, took({ k, at, s: 4, pay: {} }, n)) * 100 * (n == me() ? 1.6 : 1)));
const spotSea = () => { const C = G.mk ? G.mk.now().lane : {}, l = []; for (const z in SEAS) { if (bands({ k: 'sea', at: z }).length || G.mk && !(C[z] > .05)) continue; l.push([z, (.1 * Math.sqrt(C[z] || 1) + prey('sea', z)) / (1 + .1 * sum(powers().map(n => NV.at(n, z, 'hunt'))))]); } return weigh(l); };
const WILD = { desert: 1, mountain: 1, hills: .8, forest: .7, jungle: .8, plains: .5 };
const spotLand = () => { const s = S(), l = []; for (const r of MAP.R) { const R = s.r[r.id]; if (!alive(R.c) || R.c == 'XEN' || s.bat[r.id] || isP(R.c) && POWERS[R.c].cap == r.id || !WILD[r.t] || cy() > 1900 && !(WILD[r.t] >= .8 && r.t != 'hills' && R.ind < 3 && !K.quiet.includes(r.id) && (!G.isCore(r.id, R.c) || R.un > 20)) || !r.n.length || sum(Object.values(R.st).map(G.ground)) > 2) continue; const rich = sum(r.n.map(id => s.r[id]).filter(q => q && isP(q.c)).map(q => q.ind)); if (rich > .3) l.push([r.id, WILD[r.t] * prey('land', r.id) * (isP(R.c) ? .5 + (R.un || 0) / 50 : 1)]); } return weigh(l); };
const spotSpace = () => { const l = Object.keys(LANES).filter(k => powers().some(n => has(n, LANES[k][1])) && !bands({ k: 'space', at: k }).length); return l.length ? pick(l) : null; };
const chief = (k, at) => { const P = G.ru.PEOPLE, ok = n => S().n[n] && alive(n) && P[G.ru.WHO[n]], home = k == 'space' ? [] : [...new Set((k == 'sea' ? MAP.R.filter(r => (NV.RZ[r.id] || []).includes(at)).map(r => r.id) : [at, ...G.adj(at)]).map(id => S().r[id].c))].filter(ok), c = pick(home.length ? home : Object.keys(S().n).filter(ok)), p = P[G.ru.WHO[c]] || P.en, f = rnd() < .35 ? 1 : 0; let l = pick(p.l); if (f && p.fem) l = p.fem(l); const a = pick(f ? p.f : p.m); return { n: (p.first ? l + ' ' + a : a + ' ' + l).replace(/-/g, ' '), f, s: Math.floor(rnd() * 1e9), b: Math.floor(G.lifeAt() - 28 - rnd() * 25), t: 'Captain', l: p.mix ? pick(p.mix) : p.look, d: day() }; };
const birth = (k, at = { sea: spotSea, land: spotLand, space: spotSpace }[k]()) => { if (!at) return null; const x = X(), all = K.names[k].split('|'), used = x.used ||= {}, u = (used[k] || []).length >= all.length - 2 ? [] : used[k] || [], i = pick(all.map((_, i) => i).filter(i => !u.includes(i) && !x.b.some(b => b.nm == all[i]))); used[k] = [...u, i];
  const b = { id: ++x.id, k, at, nm: all[i], ch: chief(k, at), s: K.start[0] + rnd() * (K.start[1] - K.start[0]), c: K.room[0] + rnd() * (K.room[1] - K.room[0]), loot: 0, d: day(), pay: {}, hunt: [] }; x.b.push(b); count(); if (lossBy(b, me()) > .002) G.news(`${Name(b)}, a new band of ${kind(b)}, rob your trade in ${place(b)}.`, 'bad', [me()]); return b; };
// A strike at one place, now and then.
const raid = b => { if (b.s < 5 || rnd() > K.raid * b.s / 6) return; const s = S(), x = X(), l = MAP.R.filter(r => { const R = s.r[r.id]; return alive(R.c) && R.c != 'XEN' && !s.bat[r.id] && R.ind > .2 && !(x.rd[r.id] > day() - 1500) && (b.k == 'sea' ? (NV.RZ[r.id] || [])[0] == b.at : b.k == 'land' && zone(b).includes(r.id)) && hit(b, R.c) > 0; }).map(r => [r.id, (b.h && s.r[r.id].c == b.h.x ? 6 : 1) / (1 + G.ground(s.r[r.id].st[s.r[r.id].c]) * .6)]); const id = weigh(l); if (!id) return; const R = s.r[id], v = Math.min(.5, R.ind * .07); R.ind = Math.round((R.ind - v) * 100) / 100; b.loot += v * 4; x.rd[id] = day(); if (R.c == me()) G.news(`${Name(b)} raided ${rn(id)} and left with whatever they could carry.`, 'bad', [me()]); };

// ---------- what the other powers do about them ----------
const think = n => { const P = POWERS[n], big = enemies(n).some(isP), l = bands().filter(b => lossBy(b, n) > .004).sort((a, b) => lossBy(b, n) - lossBy(a, n)), b = l[0];
  for (const o of bands()) if (o.hunt.includes(n)) { if (big && o.k != 'space') halt(n, o); else for (const f of crew(n, o)) f.rest = day() + 75; if (o.k != 'space' && !force(n, o) && !crew(n, o).some(f => NV.count(f))) halt(n, o); }
  if (b && !big && !b.hunt.includes(n)) { const v = lossBy(b, n), q = rnd(); if (v > .014 && q < .05 && !whyHunt(n, b) && !(b.k == 'sea' && curve(NV.st(spare(n, b)[0], 'hunt') * 1.3) < K.grow * 1.6)) hunt(n, b); else if (v > .018 && q > .96 && !whyPay(n, b)) pay(n, b); }
  if (!boss(n) && S().hard !== 0 && rnd() < .012 * (P.bold + .2) * (G.pol.gov(n) == 'dem' ? .4 : 1)) { const o = bands().filter(b => b.k != 'land' || lossBy(b, n) > 0).find(b => !whyHire(n, b) && marks(n, b).some(x => G.op(n, x) < -30)); if (o) hire(n, o, marks(n, o).find(x => G.op(n, x) < -30)); } };
const ask = () => { const x = X(), m = me(), d = day(); if (d - x.ask < K.ask || S().q.length > 2 || boss(m) || S().over || enemies(m).some(isP)) return; const b = bands().filter(b => lossBy(b, m) > .007 && !b.hunt.includes(m) && !(b.pay[m] > d) && b.id != x.w.b).sort((a, b) => lossBy(b, m) - lossBy(a, m))[0]; if (!b) return; x.ask = d; x.w.b = b.id; G.stop({ k: 'event', id: 'pr_new', c: { p: b.id, x: marks(m, b)[0] || '' } }); };
const pct = v => v < .0095 ? 'about 1%' : Math.round(v * 100) + '%', years = d => `${Math.round(d / 365 * 2) / 2} years`.replace('.5', '½').replace(/^1 years/, 'a year');
const EV = {
  pr_new: { show: c => { const b = find(c.p), m = me(), y = whyHunt(m, b), x = c.x && !whyHire(m, b) && marks(m, b).includes(c.x) ? c.x : ''; return [`${Name(b)} rob your trade`, `“Nothing personal. You have a lot, and we have fast ${b.k != 'land' ? 'ships' : cy() < 1930 ? 'horses' : 'trucks'}.” ${b.ch.n} leads ${kind(b)} in ${place(b)}. They cost you ${pct(lossBy(b, m))} of your industry, and they are growing.`, [
    ['Hunt them down', y ? y + '.' : b.k == 'sea' ? 'Your nearest good fleet sails there. Their treasure goes to you.' : b.k == 'land' ? 'Your troops nearby comb the hills. Their treasure goes to you.' : `Costs ${cost(m, 'patrol', b)}. Your rockets search the lane. Their treasure goes to you.`],
    ['Pay them', `Costs ${cost(m, 'pay', b)}. They leave you alone until ${G.dateText(day() + K.pay.days)}, and grow on your money.`],
    [x ? `Hire them against ${the(x)}` : 'Hire them', x ? `Costs ${cost(m, 'hire', b)}. They rob ${the(x)} instead of you until ${G.dateText(day() + K.hire.days)}. If it comes out, ${the(x)} will be furious.` : whyHire(m, b) ? whyHire(m, b) + '.' : 'No rival of yours trades here.'],
    ['Let them be', 'Nothing changes. You find them again under Navy.']]]; }, off: (c, i) => { const b = find(c.p), m = me(); return i == 0 ? !!whyHunt(m, b) : i == 1 ? !!whyPay(m, b) : i == 2 ? !c.x || !!whyHire(m, b) || !marks(m, b).includes(c.x) : false; },
    do: (n, c, i) => { const b = find(c.p); if (i == 0) { const f = hunt(n, b); return f && f.t ? `${NV.name(f)} sails against ${name(b)}.` : f ? `The hunt for ${name(b)} begins.` : ''; } if (i == 1) return pay(n, b) ? `${Name(b)} wave as your ${b.k != 'land' ? 'ships' : cy() < 1930 ? 'wagons' : 'trucks'} go by.` : ''; if (i == 2) return hire(n, b, c.x) ? `${Name(b)} have a new list of names. Yours isn’t on it.` : ''; return ''; } },
  pr_let: { who: 'r', show: c => { const b = find(c.p), m = me(), y = b.h && b.h.n != m; return [`${The(c.r)} pays the ${kind(b)}`, `“A misunderstanding. Those letters could have been written by anyone with our seal.” You hold proof that ${the(c.r)} pays ${name(b)} to rob you.`, [['Show the letters to the world', `Every power trusts ${the(c.r)} less. It has to stop paying them.`], ['Ask for a quiet settlement', `It stops, and pays you ${G.ec ? G.ec.money(G.ec.gdp(c.r) * .01) : '12 influence'}. Nobody else hears of it.`], ['Buy them yourself', `Costs ${cost(m, 'hire', b)}. They turn around and rob ${the(c.r)}.`]]]; }, off: (c, i) => i == 2 && (!!short(me(), 'hire', find(c.p)) || bands().some(o => o.h && o.h.n == me()) || !marks(me(), { ...find(c.p), h: null }).includes(c.r)),
    do: (n, c, i) => { const b = find(c.p), old = b.h; b.h = null; if (i == 0) { for (const o of powers()) if (o != n && o != c.r) { G.addTr(o, c.r, -10); G.addOp(o, c.r, -6); } count(); return `The letters are read out in every capital. ${The(c.r)} has no answer.`; } if (i == 1) { if (G.ec) { const v = G.ec.gdp(c.r) * .01; G.ec.K(c.r).m -= v; gain(n, v); } else gain(n, 10); count(); return 'A chest arrives, without a letter this time.'; } if (!hire(n, b, c.r)) { b.h = old; return ''; } return `${Name(b)} turn around.`; } } };
for (const id in EV) G.hi.EV[id] = { when: () => null, ...EV[id] };
const ok0 = G.hi.eventOk; G.hi.eventOk = e => ok0(e) && (!EV[e.id] || !!(S().pr && find(e.c.p) && (e.id != 'pr_let' || find(e.c.p).h && find(e.c.p).h.n == e.c.r)));

// ---------- time ----------
const step = () => { const x = X(); for (const b of x.b.slice()) { const pass = sum(powers().filter(n => !b.hunt.includes(n) && hit(b, n)).map(n => b.k == 'space' ? 0 : force(n, b))) * .3; b.hunt = b.hunt.filter(alive); b.s += (b.s < b.c ? K.grow : 0) - Math.min(K.guard, pass) - pace(b); b.hi = Math.max(b.hi || 0, b.s); for (const n of b.hunt) if (force(n, b) && rnd() < K.lose * b.s / 8) wound(n, b); if (b.s <= .4) { b.s = Math.max(.1, b.s); if (b.hunt.length) beaten(b); } } count(); };
const month = () => { const x = X(), d = day(); if (x.m == d) return; x.m = d;
  for (const b of x.b.slice()) { b.loot = Math.min(60, b.loot + sum(powers().map(n => G.output(n) * lossBy(b, n))) * .5); for (const n in b.pay) if (b.pay[n] <= d || !alive(n)) { if (n == me() && alive(n)) G.news(`Your deal with ${name(b)} has run out.`, 'bad', [n]); delete b.pay[n]; }
    if (b.h) { const h = b.h; if (!alive(h.n) || !alive(h.x) || h.u <= d || allied(h.n, h.x)) { if (h.n == me()) G.news(`${Name(b)} no longer work for you. They are stronger than they were.`, '', [h.n]); b.h = null; } else if (!h.kn && rnd() < K.hire.seen) caught(b); }
    if (b.k == 'land' && !S().r[b.at] || b.k == 'land' && S().r[b.at].c == 'XEN' || d - b.d > 2500 && !b.hunt.length && !b.h && rnd() < .012) { drop(b); continue; } raid(b); }
  for (const c of new Set(x.b.filter(b => b.s > 5).flatMap(coasts))) N(c).sta = clamp((N(c).sta ?? 60) - .15, 25, 100);
  if (d > (G.t0 || 0) + K.first) for (const k of ['sea', 'land', 'space']) if (bands({ k }).length < want(k) && rnd() < K.born) birth(k);
  for (const n of powers()) if (n != me()) think(n); count(); ask(); };
const inc0 = G.mn.inc; G.mn.inc = n => inc0(n) - (loss(n) ? G.output(n) * loss(n) : 0);
const tick0 = G.su.tick; G.su.tick = () => { tick0(); if (S().day % 10 == 3) step(); };
const month0 = G.mn.month; G.mn.month = () => { month0(); if (!S().over) month(); };
(G.pages ||= []).push({ g: 'War', t: 'Pirates and raiders', a: 'pirates', w: 'bands bandits corsairs privateers piracy hunt hire ransom trade losses', on: () => isP(me()) });
(G.advice ||= []).push(['pirates', n => { const b = mine(n).find(b => lossBy(b, n) > .006 && !b.hunt.includes(n)); if (!b) return null; const v = lossBy(b, n); return { k: 'bad', w: Math.round(Math.min(62, 28 + v * 700)), t: `${Name(b)} rob your trade`, d: `${kind(b)[0].toUpperCase() + kind(b).slice(1)} in ${place(b)} cost you ${pct(v)} of your industry. Hunt them, pay them, or hire them.`, a: 'prband:' + b.id, b: 'Deal with them' }; }]);
return { X, bands, find, mine, place, name, Name, kind, hit, sea, loss, lossBy, robbed, whyHunt, hunt, halt, force, eta, crew, whyPay, pay, whyHire, hire, marks, whyPardon, pardon, cost, pct, years, birth, step, month, count, caught, beaten, drop, flight, troops, EV };
})();
