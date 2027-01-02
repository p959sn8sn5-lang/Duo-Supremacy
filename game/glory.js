// Six ideas from great strategy games in one file: deeds with golden and dark ages, deliveries from home, world wonders, one-time powers,
// war doctrines and trenches. Rules and words only, the screens are in gloryview.js. Everything is saved in S.gl. It has its own dice, so it
// does not change the luck of the other rules. Loads after friends.js and before book.js. Every great power plays by the same rules.
'use strict';
// ---------- golden ages ---------- what a country can choose when one begins. v: normal strength, a comeback after a dark age gets half as much again
globalThis.AGES = {
  work: { t: 'Age of industry', v: .1, d: v => `${v}% more industry.` }, mind: { t: 'Age of ideas', v: .15, d: v => `Research runs ${v}% faster.` },
  word: { t: 'Age of influence', v: .25, d: v => `${v}% more influence a month.` }, arms: { t: 'Age of arms', v: .07, d: v => `Your troops fight ${v}% better.` } };
globalThis.WAYOUT = { war: ['Prove yourselves in battle', 'Battles won and countries beaten count double.'], know: ['Trust your scientists', 'Inventions and great projects count double.'], friend: ['Find new friends', 'Allies, partners and kept promises count double.'], build: ['Roll up your sleeves', 'Growth, steady years and wonders count double.'] };
// ---------- deliveries ---------- do(n, k): k grows with the era
globalThis.PARCELS = {
  men: { t: 'Volunteers', d: () => '4 infantry arrive where your new units appear.' }, tank: { t: 'A tank column', d: () => '2 tanks arrive where your new units appear.' }, guns: { t: 'The big guns', d: () => '2 artillery arrive where your new units appear.' }, wing: { t: 'An air wing', d: () => '2 planes arrive where your new units appear.' },
  work: { t: 'New factories', d: k => `${k + 1} more industry in your richest region, for good.` }, mind: { t: 'Visiting professors', d: () => 'Everything you research now jumps ahead by a third.' }, word: { t: 'A goodwill tour', d: () => '25 influence.' }, calm: { t: 'A national holiday', d: () => '12 stability.' },
  call: { t: 'A call to serve', d: k => `${60 + 20 * k} thousand recruits.` }, crew: { t: 'Builders', d: () => 'The building you work on is finished at once.' }, fuel: { t: 'A tanker convoy', d: () => 'One more fuel store in your richest region, filled to the brim.' } };
// ---------- world wonders ---------- y: year from which it can be built. at: where. e: effects as shares, or whole numbers for vote, calm and warm
globalThis.WONDERS = {
  dam: { t: 'The Great Dam', y: 1936, at: 'any', e: { prod: .08 }, d: 'A wall across a river, and light for half a continent.' }, tower: { t: 'The Sky Tower', y: 1936, at: 'city', e: { infl: .15 }, d: 'The tallest building in the world. Everyone sends a postcard.' },
  line: { t: 'The Iron Line', y: 1936, at: 'any', e: { home: .1 }, d: 'Steel and concrete from one end of the country to the other.' }, canal: { t: 'The Grand Canal', y: 1938, at: 'coast', e: { sup: .25, prod: .03 }, d: 'Ships sail where there used to be land.' },
  secret: { t: 'The Secret City', y: 1942, at: 'any', e: { res: .1 }, d: 'It is on no map. Ten thousand scientists live there.' }, hall: { t: 'The World Hall', y: 1946, at: 'city', e: { vote: 4 }, d: 'Every flag flies in front of it, and yours is in the middle.' },
  games: { t: 'The Stadium of Nations', y: 1950, at: 'city', e: { warm: .35, calm: 3 }, d: 'Once every four years, the whole world comes to visit.' }, port: { t: 'The Spaceport', y: 1958, at: 'coast', e: { proj: .2, res: .03 }, d: 'The road to the stars starts on a beach.' },
  ring: { t: 'The Great Ring', y: 1985, at: 'any', e: { res: .1 }, d: 'A tunnel as long as a city, to look at something very small.' }, vault: { t: 'The Seed Vault', y: 2005, at: 'high', e: { mp: .15, calm: 5 }, d: 'Every plant on Earth, asleep under the rock.' },
  mind: { t: 'The Glass Mind', y: 2026, at: 'city', e: { res: .06, prod: .06 }, d: 'A building that thinks. It is usually right.' }, lift: { t: 'The Sky Lift', y: 2045, at: 'coast', e: { proj: .25, sup: .25 }, d: 'A cable from the sea to orbit, with a good view.' } };
globalThis.WFX = { prod: v => `${v}% more industry`, infl: v => `${v}% more influence`, home: v => `your home is ${v}% harder to take`, sup: v => `supply reaches ${v}% further`, res: v => `research runs ${v}% faster`, proj: v => `giant projects go ${v}% faster`, mp: v => `${v}% more recruits`, vote: v => `${v} more votes at every summit`, calm: v => `${v} more stability`, warm: () => 'lesser nations slowly warm to you' };
// ---------- one-time powers ---------- two for every era, a country picks one of them. days: how long. on: 'foe' needs an enemy, 'rival' any other power
globalThis.ACES = {
  light: { era: 0, t: 'Lightning strike', days: 30, d: 'For 30 days your troops attack 25% harder.' }, stand: { era: 0, t: 'Not one step back', days: 45, d: 'For 45 days your troops defend 30% harder.' },
  lift: { era: 1, t: 'The great airlift', days: 90, d: 'For 90 days all your troops are well supplied, even when they are cut off.' }, phone: { era: 1, t: 'The red telephone', d: 'World tension falls by 25, and every power you are not at war with likes you better.' },
  dark: { era: 2, t: 'Blackout', days: 60, on: 'rival', d: 'One rival loses 30% of its industry and fights 15% weaker for 60 days. They will know who did it.' }, truth: { era: 2, t: 'The big leak', on: 'rival', d: 'One rival loses 15 stability, and every other power trusts it less.' },
  cloud: { era: 3, t: 'The iron swarm', days: 30, d: 'For 30 days your troops attack 30% harder.' }, dome: { era: 3, t: 'The glass dome', days: 90, d: 'For 90 days your troops defend 35% harder.' },
  lance: { era: 4, t: 'The star lance', on: 'foe', d: 'The largest army of one enemy loses half its units.' }, dawn: { era: 4, t: 'A new dawn', d: 'Stability rises to 90, and every home region gains 15% industry for good.' } };
// ---------- doctrines ---------- i: the unit it needs to learn. Levels 1 to 4.
globalThis.DOCS = {
  fast: { t: 'Fast war', i: 1, d: 'Tanks attack {7}% harder.', by: 'It learns from battles with tanks.' }, fire: { t: 'Firepower', i: 2, d: 'Artillery is {7}% stronger and breaks trenches faster.', by: 'It learns from battles with artillery.' },
  deep: { t: 'Deep defense', i: 0, d: 'Infantry defends {5}% better and digs in faster.', by: 'It learns from battles with infantry.' }, mass: { t: 'Big army', i: 0, d: 'Infantry attacks {4}% harder, and you get {5}% more recruits.', by: 'It learns from battles with infantry.' } };
globalThis.GLORY = { // the numbers to tune
  years: 10, dark: 13, gold: 29, step: 5, // length of an age, deeds below which it turns dark and from which it turns golden, how much the marks move after a golden or dark age
  need: 9, more: 1, top: 16, // deeds for the first delivery, how many more each time, the most
  gloom: { prod: .96, infl: .9 }, up: [0, 30, 100, 220], // what a dark age costs, experience for doctrine levels 1 to 4
  dig: [.05, .09, .12], digDays: [15, 40, 80], price: 7, held: .3, share: .2, swap: 25 }; // trenches: strength and days of three levels. wonders: cost in months of an average power's industry, extra for each one you hold, usual share. influence to change doctrine
G.gl = (() => {
const { N, RM, clamp, sum, isP, regs, powers, alive, boss, the, The, rn, atWar, enemies, allied, atPeace, adj, isCore, ground } = G, K = GLORY, S = () => G.S, me = () => G.S.me, POL = G.pol, WK = Object.keys(WONDERS), AK = Object.keys(ACES), TRAD = { GER: 'fast', USA: 'fire', GBR: 'fire', SOV: 'mass', CHN: 'mass', JAP: 'mass', FRA: 'deep', POL: 'deep', ITA: 'fast' };
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, era = () => G.te.era(), pc = v => Math.round(v * 100);
const X = () => { const s = S(); if (s.gl) return s.gl; const g = s.gl = { sd: (s.seed0 || s.seed || 1) | 0, t0: s.day, next: s.day + Math.round(K.years * 365.25), no: 1, p: {}, w: {}, f: {}, dg: {} }; for (const t of TECH) if (powers().some(n => G.te.has(n, t.id))) g.f[t.id] = 1; for (const n of powers()) P(n); return g; };
const rnd = () => { const g = X(); g.sd = (g.sd + 0x6D2B79F5) | 0; let t = Math.imul(g.sd ^ g.sd >>> 15, 1 | g.sd); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
// One country. a: gold, dark or none. f: what it chose. d: deeds in this age. bank: deeds towards the next delivery. dl: deliveries waiting. hand: the three on offer.
const P = n => { const g = S().gl || X(); return g.p[n] ||= { a: '', f: null, d: 0, lo: K.dark, hi: K.gold, log: [], bank: 0, dl: 0, got: 0, hand: null, doc: TRAD[n] || Object.keys(DOCS)[hash(n) % 4], xp: 0, free: 1, pw: {}, used: {}, on: {}, wd: null, sh: K.share, best: {}, hist: [] }; };
const on = (n, k) => { const p = S().gl && S().gl.p[n]; return !!(p && p.on[k] > S().day); };

// ---------- deeds ----------
const gift = n => Math.min(K.top, K.need + P(n).got * K.more);
const deed = (n, v, kind, t) => { if (!isP(n) || !alive(n)) return; const p = P(n); if (p.a == 'dark' && p.f == kind) v *= 2; p.d += v; p.all = (p.all || 0) + v; p.bank += v; p.log.push([S().day, v, t, kind]); if (p.log.length > 14) p.log.shift();
  while (p.bank >= gift(n)) { p.bank -= gift(n); p.got++; if (n == me()) { p.dl++; G.news(`A delivery from home is ready for you${p.dl > 1 ? `. ${p.dl} are waiting` : ''}.`, 'good', [n]); } else take(n, need(n)); } };
const count = n => { const p = P(n), b = p.best, seen = b.in != null, rec = (k, v, f) => { if (b[k] == null) b[k] = v; else if (v > b[k]) { const d = v - b[k]; b[k] = v; f(d); } };
  const fr = G.fr ? G.fr.side(n).l.filter(x => x[1] > 1).length : 0, gp = powers().filter(x => x != n && allied(n, x)).length;
  rec('fr', fr, d => deed(n, Math.min(3, d), 'friend', d > 1 ? `${d} lesser nations became partners` : 'A lesser nation became your partner')); rec('gp', gp, d => deed(n, d, 'friend', 'A great power stands with you'));
  const cr = N(n).cred || 0; if (b.cr != null && cr > b.cr) deed(n, 2, 'friend', 'You kept a promise'); b.cr = cr; const ch = S().sm.chair == n; if (ch && !b.ch) deed(n, seen ? 3 : 0, 'friend', 'You lead the council'); b.ch = ch ? 1 : 0;
  rec('pj', G.te.k(n).pj, d => deed(n, 3 * d, 'know', 'A giant project finished')); const i = G.indOf(n); if (!seen) b.in = i; else if (i > b.in * 1.2) { b.in = i; deed(n, 2, 'build', 'Industry grew by a fifth'); } };
const firsts = () => { const f = X().f; for (const t of TECH) if (!f[t.id]) { const l = powers().filter(n => G.te.has(n, t.id)); if (l.length) { f[t.id] = 1; if (l.length == 1) deed(l[0], 2, 'know', `First with “${t.name}”`); } } };
// Battles and beaten countries
if (G.cm) { const e0 = G.cm.ended; G.cm.ended = (id, won, B, was) => { e0(id, won, B, was); if (!B || !B.fought) return; const n = won ? S().r[id].c : was, p = isP(n) && P(n); if (!p || n == 'XEN') return; const y = Math.floor(S().day / 365); if (p.wy != y) p.wy = y, p.wn = 0; if (p.wn++ < 4) deed(n, .5, 'war', won ? `You took ${rn(id)}` : `You held ${rn(id)}`); }; }
{ const f0 = POL.fate; POL.fate = (n, by, how) => { const big = isP(n), r = f0(n, by, how); if (isP(by) && S() && S().sm) deed(by, big ? 6 : 3, 'war', `${The(n)} gave up`); return r; }; }

// ---------- ages ----------
const aim = n => { const w = !atPeace(n) && enemies(n).some(isP), k = Object.keys(AGES); return w ? 'arms' : k[hash(n + X().no + X().sd) % 3]; };
const turn = () => { const g = X(); g.next += Math.round(K.years * 365.25); g.no++; const said = [];
  for (const n of powers()) { const p = P(n), was = p.a, d = Math.round(p.d * 10) / 10; p.a = d >= p.hi ? 'gold' : d < p.lo ? 'dark' : ''; p.up = p.a == 'gold' && was == 'dark' ? 1 : 0; p.hist.push([S().day, p.a, d]); const mv = p.a == 'gold' ? K.step : p.a == 'dark' ? -K.step : 0; p.lo = clamp(p.lo + mv * .6, 8, 26); p.hi = clamp(p.hi + mv, 22, 60); p.d = 0;
    p.f = p.a == 'gold' ? aim(n) : p.a == 'dark' ? 'build' : null; if (p.a) said.push([n, p.a]);
    if (n == me()) { const t = p.a == 'gold' ? `A golden age begins in ${the(n)}.` : p.a == 'dark' ? `A dark age begins in ${the(n)}.` : ''; if (t) { G.story(t); G.stop({ k: 'age', a: p.a, up: p.up, d, art: 'age' }); } else G.news(`An ordinary decade is over, with ${d} deeds. ${p.hi} start a golden age.`, '', [n]); }
    else if (p.a == 'dark') p.f = Object.keys(WAYOUT)[hash(n + g.no) % 4]; }
  for (const k of ['gold', 'dark']) { const l = said.filter(x => x[0] != me() && x[1] == k).map(x => the(x[0])); if (l.length) G.news(`A ${k == 'gold' ? 'golden' : 'dark'} age begins in ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : ''}${l[l.length - 1]}.`); } };
const choose = k => { const p = P(me()); if (p.a == 'gold' ? AGES[k] : p.a == 'dark' && WAYOUT[k]) p.f = k; };
const gold = (n, k) => { const p = S().gl && S().gl.p[n]; return p && p.a == 'gold' && p.f == k ? AGES[k].v * (p.up ? 1.5 : 1) : 0; }, gloom = (n, k) => { const p = S().gl && S().gl.p[n]; return p && p.a == 'dark' ? K.gloom[k] : 1; };

// ---------- deliveries ----------
const spot = n => { const m = N(n).mus; return m && S().r[m].c == n ? m : G.bestMuster(n); }, drop = (n, u) => { const m = spot(n); if (m) u.forEach((x, i) => G.st(m, n)[i] += x); }, rich = n => regs(n).sort((a, b) => S().r[b].ind - S().r[a].ind)[0];
const cango = (n, k) => k == 'crew' ? !!(N(n).cq || []).length : k == 'fuel' ? !!rich(n) && !G.bl.why(n, rich(n), 'fuel') && G.oil(n).need > 2 : k == 'mind' ? G.te.k(n).go.length > 0 : k == 'calm' ? N(n).sta < 88 : k == 'word' ? N(n).inf < 126 : !!spot(n);
const hand = n => { const p = P(n); if (p.hand && p.hand.every(k => cango(n, k))) return p.hand; const l = Object.keys(PARCELS).filter(k => cango(n, k)), o = []; let s = hash(n + p.got + p.took + X().t0 + (S().seed0 || 0)); const army = l.filter(k => /men|tank|guns|wing/.test(k)), rest = l.filter(k => !army.includes(k)); const draw = a => { s = Math.imul(s ^ s >>> 13, 1540483477) >>> 0; const k = a.splice(s % a.length, 1)[0]; if (k) o.push(k); }; if (army.length) draw(army); draw(rest); draw(rest); return p.hand = o; };
const need = n => { const w = !atPeace(n), l = ['men', 'tank', 'guns', 'wing', 'work', 'mind', 'word', 'calm'].filter(k => cango(n, k)); return w ? pick(l.slice(0, 3)) : N(n).sta < 40 && l.includes('calm') ? 'calm' : pick(l.filter(k => /work|mind|word|men/.test(k))) || 'men'; };
const take = (n, k) => { const p = P(n); if (!PARCELS[k] || !cango(n, k) || n == me() && (!p.dl || !hand(n).includes(k))) return ''; const e = era(), s = S(); let t = '';
  if (k == 'men') drop(n, [4, 0, 0, 0]); if (k == 'tank') drop(n, [0, 2, 0, 0]); if (k == 'guns') drop(n, [0, 0, 2, 0]); if (k == 'wing') drop(n, [0, 0, 0, 2]); if (/men|tank|guns|wing/.test(k)) t = `${PARCELS[k].t} arrived in ${rn(spot(n))}.`;
  if (k == 'work') { const id = rich(n); s.r[id].ind += e + 1; t = `New factories opened in ${rn(id)}.`; } if (k == 'mind') { const q = G.te.k(n); q.pg ||= {}; for (const id of q.go) q.pg[id] = Math.min(.97, (q.pg[id] || 0) + .33); t = 'Your scientists jumped ahead.'; }
  if (k == 'word') { N(n).inf = Math.min(150, N(n).inf + 25); t = 'The tour won hearts everywhere.'; } if (k == 'calm') { N(n).sta = Math.min(100, N(n).sta + 12); t = 'The whole country danced in the streets.'; } if (k == 'call') { N(n).mp = Math.min(900, N(n).mp + 60 + 20 * e); t = 'The queues at the barracks are long.'; }
  if (k == 'crew') { N(n).cp = Math.max(N(n).cp || 0, G.bl.price(...N(n).cq[0].slice(0, 2))); t = 'The builders worked through the night.'; } if (k == 'fuel') { const b = s.r[rich(n)].b ||= {}; b.fuel = (b.fuel || 0) + 1; N(n).fs = Math.min(G.bl.tank(n), (N(n).fs || 0) + 24); t = 'The tankers are in port.'; }
  if (n == me()) p.dl--; p.took = (p.took || 0) + 1; p.hand = null; return t; };

// ---------- wonders ----------
const held = n => { const w = X().w; return WK.filter(k => w[k] && S().r[w[k].id] && S().r[w[k].id].c == n); }; let wm = { k: '' }; const fx = (n, e) => { if (!S() || !S().gl) return 0; const w = S().gl.w; let key = S().seed0 + '|'; for (const k of WK) key += (G.fw && G.fw.shut(k) ? '!' : '') + (w[k] ? S().r[w[k].id].c : '') + ','; if (wm.k != key) { wm = { k: key, v: {} }; for (const k of WK) if (w[k] && !(G.fw && G.fw.shut(k))) { const c = S().r[w[k].id].c; wm.v[c] ||= {}; for (const e in WONDERS[k].e) wm.v[c][e] = (wm.v[c][e] || 0) + WONDERS[k].e[e]; } } return wm.v[n] && wm.v[n][e] || 0; };
const fits = (id, at) => at == 'coast' ? RM[id].s.length > 0 : at == 'high' ? /hill|mountain/.test(RM[id].t) : at == 'city' ? S().r[id].ind >= 2 || RM[id].t == 'city' : true;
const sites = (n, k) => { const cap = POWERS[n].cap, near = id => RM[id].n.some(a => isP(S().r[a].c) && S().r[a].c != n && !allied(n, S().r[a].c)), taken = new Set(WK.filter(x => X().w[x]).map(x => X().w[x].id)), v = id => S().r[id].ind + (isCore(id, n) ? 6 : 0) + (id == cap ? 2 : 0) - (near(id) ? 5 : 0) - (taken.has(id) ? 4 : 0); return regs(n).filter(id => S().r[id].o == n && !S().bat[id] && fits(id, WONDERS[k].at)).sort((a, b) => v(b) - v(a)); };
const open = k => !X().w[k] && G.year() >= G.lin(WONDERS[k].y), whyNot = (n, k) => X().w[k] ? 'Already built' : G.year() < G.lin(WONDERS[k].y) ? `From ${G.yt(WONDERS[k].y)}` : boss(n) ? 'You answer to another power' : !sites(n, k).length ? { coast: 'Needs a coast', high: 'Needs hills or mountains', city: 'Needs a region with 2 industry' }[WONDERS[k].at] || 'No safe place' : '';
let nets = {}, fee = null; // the same for everyone while one day is counted, so it is worked out once
const price = n => { let b = fee; if (b == null) { const L = powers(), v = G.still(() => L.map(G.net)), l = v.filter(x => x > 0); if (fee === undefined) L.forEach((p, i) => nets[p] = v[i]); b = Math.max(20, K.price * sum(l) / (l.length || 1)); if (fee === undefined) fee = b; } return b * (1 + K.held * held(n).length); };
const left = n => { const w = P(n).wd, out = G.net(n) * P(n).sh; return w ? out > 0 ? (1 - w.pr) * price(n) / out : 999 : 0; }; // months
const begin = (n, k, id) => { if (whyNot(n, k) || !fits(id, WONDERS[k].at) || S().r[id].c != n) return false; const p = P(n), o = p.wd; p.wd = { k, id, pr: o && o.k == k ? o.pr : 0, d: S().day }; return true; };
const cancel = n => { P(n).wd = null; }, share = (n, v) => { P(n).sh = clamp(v, .05, .5); };
const rivals = k => powers().filter(n => P(n).wd && P(n).wd.k == k);
const consol = (n, w) => { const id = rich(n), v = Math.round(w.pr * price(n) / G.cost(n, 4) * 5) / 10; if (id && v > 0) S().r[id].ind += v; return v; };
const built = (n, w) => { if (fee) fee = undefined, nets = {}; const W = WONDERS[w.k]; X().w[w.k] = { id: w.id, n, d: S().day }; P(n).wd = null; S().sm.p[n] = (S().sm.p[n] || 0) + 3; const t = `${The(n)} finished ${low(W.t)} in ${rn(w.id)}.`; G.news(t, n == me() ? 'good' : '', [n]); G.story(t); deed(n, 5, 'build', `${W.t} was finished`);
  for (const r of rivals(w.k)) { const v = consol(r, P(r).wd); P(r).wd = null; if (r == me()) G.news(`${The(n)} finished ${low(W.t)} before you. Your workers turned what they had into ${v} industry.`, 'bad', [n]); } };
const low = t => t.replace(/^The /, 'the ');
const work = n => { const p = P(n), w = p.wd; if (!w) return; if (S().r[w.id].c != n) { p.wd = null; if (n == me()) G.news(`You lost ${rn(w.id)}, and the building site of ${low(WONDERS[w.k].t)} with it.`, 'bad', [n]); return; } if (S().bat[w.id]) return; const cost = price(n); w.pr += (nets[n] ?? G.net(n)) * p.sh / 30.4 / cost; if (w.pr >= 1) built(n, w); else if (w.pr > .6 && !w.told && n != me()) { w.told = 1; if (P(me()).wd && P(me()).wd.k == w.k) G.news(`${The(n)} is ahead of you with ${low(WONDERS[w.k].t)}.`, 'bad', [n]); } };
const plan = n => { const p = P(n), war = !atPeace(n); p.sh = war ? .05 : .14; if (p.wd || war || boss(n) || G.net(n) < 1.5 || rnd() > .035) return; const l = WK.filter(k => open(k) && !whyNot(n, k)); if (l.length) { const k = l.sort((a, b) => hash(n + a + X().t0) - hash(n + b + X().t0))[0]; begin(n, k, sites(n, k)[0]); } };

// ---------- one-time powers ----------
const offer = n => { const p = P(n), e = era(); return [...Array(e + 1).keys()].filter(i => i >= (p.e0 ??= e) && !p.pw[i]); }; // eras in which it still has to choose
const pickAce = (n, k) => { const e = ACES[k] && ACES[k].era; if (!offer(n).includes(e)) return false; P(n).pw[e] = k; return true; }, aces = n => Object.values(P(n).pw).filter(k => !P(n).used[k]);
const targets = (n, k) => ACES[k].on == 'foe' ? enemies(n).filter(x => alive(x) && isP(x) && big(x)) : ACES[k].on == 'rival' ? powers().filter(x => x != n && !allied(n, x)) : [], big = x => { let b = null, v = 3; for (const r of MAP.R) { const u = S().r[r.id].st[x], g = u ? ground(u) : 0; if (g > v) v = g, b = r.id; } return b; };
const tough = x => N(x).sta > 70 ? .5 : 1; // a steady country shrugs off half
const use = (n, k, x) => { const p = P(n), A = ACES[k]; if (!aces(n).includes(k) || A.on && !targets(n, k).includes(x)) return ''; p.used[k] = S().day; let t = `${The(n)} used its one-time power: ${A.t.toLowerCase()}.`;
  if (A.days && !A.on) p.on[k] = S().day + A.days;
  if (k == 'phone') { G.tension(-25, 'A direct line between leaders'); for (const o of powers()) if (o != n && !atWar(o, n)) { G.addOp(o, n, 12); G.addTr(o, n, 8); } }
  if (k == 'dark') { const q = tough(x); P(x).on.hit = S().day + A.days; P(x).hit = q; G.hi.buff(x, 'prod', 1 - .3 * q, A.days / 365); G.addOp(x, n, -25); t = `The lights went out in ${the(x)}. ${The(n)} was behind it.`; }
  if (k == 'truth') { N(x).sta = Math.max(5, N(x).sta - 15 * tough(x)); for (const o of powers()) if (o != x) { G.addTr(o, x, -12); G.addOp(o, x, -6); } G.addOp(x, n, -15); t = `The secrets of ${the(x)} are in every newspaper.`; }
  if (k == 'lance') { const id = big(x), u = S().r[id].st[x]; let c = 0; for (let i = 0; i < 4; i++) { const d = Math.floor(u[i] / 2); u[i] -= d; c += d; } G.tension(5, 'A new weapon was used'); t = `A beam from the sky hit ${rn(id)}. ${The(x)} lost ${c} units.`; }
  if (k == 'dawn') { N(n).sta = Math.max(90, N(n).sta); for (const id of regs(n)) if (isCore(id, n)) S().r[id].ind = Math.round(S().r[id].ind * 11.5) / 10; }
  G.news(t, x == me() ? 'bad' : n == me() ? 'good' : atWar(n, me()) ? 'bad' : '', x ? [n, x] : [n]); G.story(t); return t; };
const think = n => { for (const e of offer(n)) pickAce(n, AK.filter(k => ACES[k].era == e)[hash(n + e + X().t0) % 2]); const war = enemies(n).filter(isP), l = aces(n); if (!l.length) return; for (const k of l) { const t = ACES[k].on ? targets(n, k).filter(x => atWar(n, x)) : []; let go = 0;
    if (/light|cloud/.test(k)) go = Object.values(S().bat).some(B => B.att.some(a => a.n == n && ground(a.u) > 3)) ? .12 : 0; if (/stand|dome/.test(k)) go = war.length && G.homeLost(n) > .08 ? .2 : 0; if (k == 'lift') go = war.length && MAP.R.some(r => { const u = S().r[r.id].st[n]; return u && ground(u) > 3 && G.su.level(n, r.id) == 2; }) ? .2 : 0;
    if (k == 'phone') go = !war.length && S().ten > 60 ? .03 : 0; if (/dark|truth|lance/.test(k)) go = t.length ? .06 : 0; if (k == 'dawn') go = N(n).sta < 50 ? .1 : .004; if (go && rnd() < go) { use(n, k, t.length ? pick(t) : undefined); return; } } };

// ---------- doctrines ----------
const lv = n => { const x = P(n).xp; return K.up.filter(v => x >= v).length; }, swap = (n, k) => { const p = P(n); if (!DOCS[k] || p.doc == k) return false; if (!p.free) { if (N(n).inf < K.swap) return false; N(n).inf -= K.swap; p.xp = Math.floor(p.xp / 2); } p.free = 0; p.doc = k; return true; };
const learn = (n, v, cap = 1e9) => { const p = P(n), a = lv(n); p.xp = Math.max(p.xp, Math.min(cap, p.xp + v)); if (lv(n) > a && n == me()) G.news(`Your army mastered more of its doctrine: ${DOCS[p.doc].t.toLowerCase()}, level ${lv(n)}.`, 'good', [n]); };
const drill = () => { for (const id in S().bat) { const B = S().bat[id], R = S().r[id], l = B.att.map(a => [a.n, a.u]); for (const n in R.st) if (B.att.some(a => atWar(a.n, n))) l.push([n, R.st[n]]); const seen = {}; for (const [n, u] of l) { if (!isP(n) || seen[n] || !ground(u)) continue; seen[n] = 1; learn(n, .15 + .6 * u[DOCS[P(n).doc].i] / ground(u)); } } };

// ---------- trenches ---------- X().dg[region] = [country, days of digging]. Troops at war next to an enemy dig by themselves.
const dug = id => { const d = S().gl && S().gl.dg[id]; return d && d[0] == S().r[id].c ? K.digDays.filter(v => d[1] >= v).length : 0; }, trench = (id, n) => { const l = dug(id), o = l && S().gl.dg[id][0]; return l && (o == n || allied(o, n)) ? K.dig[l - 1] : 0; };
const dig = () => { const g = X(), d = g.dg, hot = new Set(S().war.flatMap(w => [w.a, w.b])); for (const id in d) if (d[id][0] != S().r[id].c || !hot.has(d[id][0]) && !(G.lw && G.lw.keeps(id))) delete d[id]; if (!hot.size) return;
  for (const r of MAP.R) { const R = S().r[r.id], n = R.c; if (!hot.has(n) || n == 'XEN' || !R.st[n] || ground(R.st[n]) < 2) continue; const B = S().bat[r.id], c = d[r.id];
    if (B) { if (c) { let gun = 0, all = 0, f = 1; for (const a of B.att) { gun += a.u[2]; all += ground(a.u); if (isP(a.n) && P(a.n).doc == 'fire') f = 1.5; } c[1] = Math.max(0, c[1] - (2 + 14 * gun / (all || 1) + Math.min(6, B.aa || 0)) * f); } continue; }
    if (!RM[r.id].n.some(a => atWar(n, S().r[a].c))) continue; const q = d[r.id] ||= [n, 0]; q[1] = Math.max(q[1], Math.min(K.digDays[2], q[1] + 5 * (isP(n) && P(n).doc == 'deep' ? 1.5 : 1))); } };

// ---------- what it all does in a battle ---------- asked by sim.js and battle.js
const doc = (n, i, role) => { if (!isP(n) || !S().gl) return 1; const k = P(n).doc, l = lv(n); return 1 + l * (k == 'fast' ? i == 1 && role == 'a' ? .07 : 0 : k == 'fire' ? i == 2 ? .07 : 0 : k == 'deep' ? i == 0 && role == 'd' ? .05 : 0 : i == 0 && role == 'a' ? .04 : 0); };
const spirit = (n, role) => { if (!isP(n) || !S().gl) return 1; const p = P(n); return (1 + gold(n, 'arms')) * (role == 'a' ? (on(n, 'light') ? 1.25 : 1) * (on(n, 'cloud') ? 1.3 : 1) : (on(n, 'stand') ? 1.3 : 1) * (on(n, 'dome') ? 1.35 : 1)) * (on(n, 'hit') ? 1 - .15 * (p.hit || 1) : 1); };
const works = (n, role, id) => role == 'd' ? (1 + trench(id, n)) * (1 + (isCore(id, n) ? fx(n, 'home') : 0)) : 1;
const mul = (n, i, role, id) => doc(n, i, role) * spirit(n, role) * works(n, role, id);

// ---------- joining the other rules ----------
const prod0 = POL.prod; POL.prod = n => prod0(n) * (1 + gold(n, 'work') + fx(n, 'prod')) * gloom(n, 'prod'); const infl0 = POL.infl; POL.infl = n => infl0(n) * (1 + gold(n, 'word') + fx(n, 'infl')) * gloom(n, 'infl');
const men0 = POL.men; POL.men = n => men0(n) * (1 + fx(n, 'mp') + (S().gl && isP(n) && P(n).doc == 'mass' ? .05 * lv(n) : 0)); const lab0 = G.bl.lab; G.bl.lab = n => lab0(n) * (1 + gold(n, 'mind') + fx(n, 'res'));
const te0 = G.te.mul; G.te.mul = (n, k) => te0(n, k) * (k == 'sup' ? 1 + fx(n, 'sup') : 1); const su0 = G.su.mul; G.su.mul = (n, id) => on(n, 'lift') ? 1 : su0(n, id); const sp0 = G.bl.spend; G.bl.spend = n => sp0(n) + (S().gl && isP(n) && P(n).wd ? P(n).sh : 0);
if (G.fr) { const v0 = G.fr.voice; G.fr.voice = n => v0(n) + fx(n, 'vote'); }

// ---------- time ----------
const tick = () => { const g = X(), d = S().day; fee = undefined; nets = {}; for (const n of powers()) { work(n); if (S().over) { fee = null; nets = {}; return; } } fee = null; nets = {}; drill(); if (d % 5 == 1) { dig(); for (const n of powers()) if (n != me()) think(n); } if (d >= g.next) turn(); };
const month = () => { const jan = G.date().getUTCMonth() == 0; firsts(); for (const n of powers()) { count(n); learn(n, .7, K.up[1]); const w = fx(n, 'warm'); if (w) for (const m of G.mn.lesser()) if (!atWar(m, n)) G.mn.warm(m, n, w, 70);
    const q = G.te.k(n), j = fx(n, 'proj'); if (j && q.pb && q.pp > 0 && G.te.proj(n)) q.pp = Math.min(G.te.pcost(n) * .999, q.pp + G.net(n) * q.pb * j); if (jan && N(n).sta >= 60 && atPeace(n)) deed(n, 1, 'build', 'A steady, peaceful year'); if (n != me()) plan(n); } };
const waiting = () => { const p = P(me()); return p.dl + offer(me()).length; };
return { index: () => { WK.length = 0; WK.push(...Object.keys(WONDERS)); wm = { k: '' }; }, X, P, on, deed, gift, turn, choose, gold, hand, take, cango, held, fx, sites, open, whyNot, price, left, begin, cancel, share, rivals, offer, pickAce, aces, targets, use, lv, swap, dug, trench, doc, spirit, works, mul, tick, month, waiting, low, WK, AK, pc };
})();
