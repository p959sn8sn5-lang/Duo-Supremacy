// Powerful people at home: a tycoon, a union boss, somebody who owns the news and somebody people listen to in the temples. Each can help the player or make a year miserable. From 336 BC to the far future (G.bo, saved in S.bo).
// Rules and words only, the screen is in cmdbosses.js (a part of the window "Power at home"). For the player alone, like governors. All of them are invented, no class or faith is good or bad: each has wishes and each helps when heard.
// Each stands for one group of factions.js and mostly thinks what that group thinks. Needs factions.js, people.js, econ.js. Own dice. Loads after factions.js, before book.js. Old saves get everything by themselves.
'use strict';
globalThis.BOSSES = { // the numbers to tune. Days are game days
  drift: .14, fade: .95, pull: 1, // how fast they change their mind, how fast favors are forgotten, how much they think like their group
  friend: 65, foe: 28, favor: 9, favorV: 20, other: 7, gap: 180, // favor: influence. other: what the one who can't stand them thinks of it
  helpV: 15, helpGap: 540, down: 16, downGap: 900, downSta: 3, // asking for help costs some of the friendship. down: bringing one down
  year: 360, refuse: 24, give: 26, later: 6, laterCost: 7, // a wish: refused, given, or put off. year: how long the bad year lasts
  first: 180, every: 430, odds: .2, age: 74,
  cash: .006, calm: .025, inf: 12, rest: 14 }; // help: money as a share of the year's economy, a year without strikes, influence, weariness
// g: the group behind them. foe: who can't stand them. good, bad: what they do each month as a friend, and as an enemy or in a bad year
globalThis.BOSSKIND = {
  rich: { g: 'money', x: 'work', i: 'coin', good: { prod: .015 }, bad: { prod: -.035 }, help: 'Money for the state', d: 'Owns half the harbor, and would like the other half.' },
  work: { g: 'work', x: 'rich', i: 'hammer', good: { men: .03, sta: 1 }, bad: { prod: -.03, sta: -1 }, help: 'A year without strikes', d: 'Lifts one finger, and the machines stop.' },
  news: { g: 'state', x: 'faith', i: 'talk', good: { inf: .3 }, bad: { inf: -.3, sta: -2 }, help: 'A friendly word to everyone', d: 'Knows everything about everybody, and sells it in the morning.' },
  faith: { g: 'faith', x: 'news', i: 'sun', good: { sta: 1, men: .01 }, bad: { sta: -3 }, help: 'A word of comfort', d: 'Speaks softly. The whole square goes quiet.' } };
// What they ask for. [what, kind of price, how much]. cash: share of the year's economy, sta: stability, inf: influence
globalThis.BOSSWISH = {
  rich: [['the contract for every new road, at a friendly price', 'cash', .007], ['a high post for a daughter who has never worked a day', 'sta', 4], ['a law that is only one line long, and only helps one person', 'inf', 14], ['a statue, larger than yours', 'sta', 3]],
  work: [['a winter bonus for everyone who works', 'cash', .007], ['a day off, named after the first strike', 'cash', .005], ['a seat at the table when you make plans', 'inf', 12], ['your hand on a broom, for one morning, in front of everyone', 'sta', 3]],
  news: [['your first word on everything, an hour before the others', 'inf', 12], ['help with a debt that should stay out of the news', 'cash', .006], ['the end of a rival who prints the truth', 'sta', 5]],
  faith: [['a new roof, with a little gold on it', 'cash', .006], ['your seat in the first row, every week, for a year', 'inf', 11], ['quiet on the holy day: no markets, no music', 'sta', 3]] };
G.bo = (() => {
const { N, clamp, isP, alive, boss, the, atWar } = G, K = BOSSES, S = () => G.S, me = () => G.S.me, POL = G.pol, F = G.fc, KK = Object.keys(BOSSKIND);
const rnd = () => { const g = X(); g.sd = (g.sd + 0x6D2B79F5) | 0; let t = Math.imul(g.sd ^ g.sd >>> 15, 1 | g.sd); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sta = v => { const n = N(me()); n.sta = clamp(n.sta + v, 5, 100); }, inf = v => { const n = N(me()); n.inf = clamp(n.inf + v, 0, 150); }, r1 = v => Math.round(v * 10) / 10, again = u => `Again from ${G.dateText(u)}`, EC = () => G.ec && G.ec.on !== 0 && G.ec.K(me()) ? G.ec : null;
// p: the people, by kind { nm, f, s, b, l: a face as in rulers.js, m: opinion of you 0 to 100, v: favors remembered, d: day of the last favor, h: of the last help, y: the bad year ends }. calm: no strikes until. wk: day of the last wish, dn: of the last fall
const X = () => { const s = S(); return s.bo ||= { n: '', sd: ((s.seed || 1) * 71 + 23) | 0, p: {}, calm: 0, wk: s.day - K.every + K.first, dn: -9999 }; }, has = () => S() && S().bo && S().bo.n == me();
const person = (k, m) => { const last = t => t.split(' ').pop(), used = KK.map(q => X().p[q]).filter(Boolean).map(q => last(q.nm)); let r; for (let i = 0; i < 6; i++) { r = G.ru.make(me(), { age: 40 + rnd() * 24, t: 'x' }); if (!used.includes(last(r.n))) break; } return { nm: r.n, f: r.f, s: r.s, b: r.b, l: r.l, m: Math.round(m ?? clamp(goal(k) + rnd() * 16 - 8, 32, 64)), v: 0, d: -9999, h: -9999, y: 0 }; };
const goal = k => { const p = S().bo && S().bo.p[k]; return clamp(50 + (F.op(me(), BOSSKIND[k].g) - 50) * K.pull + (p ? p.v : 0), 3, 97); };
const fill = () => { const x = X(), n = me(); if (!isP(n) || !alive(n)) return; if (x.n != n) { x.n = n; x.p = {}; x.calm = 0; } for (const k of KK) x.p[k] ||= person(k); }, of = k => { if (!has() || !S().bo.p[k]) fill(); return X().p[k]; };
const era = () => G.cy() < 1450 ? 0 : G.cy() < 1800 ? 1 : 2, TITLE = { rich: ['Grain merchant', 'Trading prince', 'Tycoon'], work: ['Speaker of the craftsmen', 'Head of the guilds', 'Union boss'], news: ['Voice of the market', 'Owner of the printing press', 'Owner of the news'], faith: ['High priest', 'Keeper of the faith', 'Preacher'] };
const title = k => k == 'rich' && POL.gov(me()) == 'com' && era() > 1 ? 'Head of the plan' : k == 'faith' && era() == 0 && of(k).f ? 'High priestess' : TITLE[k][era()], first = k => of(k).nm.split(' ')[0];
// A tycoon owns the biggest firm of the country, if it has one.
const firm = () => { const f = G.fm && S().fm && G.fm.of(me()).slice().sort((a, b) => b.s - a.s)[0]; return f ? G.fm.title(f) : ''; };
const about = k => k == 'rich' && firm() ? `Owns ${firm()}, and would like the rest.` : BOSSKIND[k].d;
const bad = k => of(k).y > S().day || of(k).m < K.foe, good = k => !bad(k) && of(k).m >= K.friend, word = k => of(k).y > S().day ? 'Makes your year miserable' : bad(k) ? 'Works against you' : good(k) ? 'A friend' : of(k).m >= 50 ? 'Can be talked to' : 'Keeps a distance', tone = k => bad(k) ? 'bad' : good(k) ? 'good' : '';
const fx = (n, q) => { if (!S() || n != me() || !has()) return 0; let v = q == 'prod' && S().bo.calm > S().day ? K.calm : 0; for (const k of KK) { const p = S().bo.p[k]; if (!p) continue; const B = BOSSKIND[k]; if (p.y > S().day || p.m < K.foe) { if (k == 'work' && S().bo.calm > S().day && q == 'prod') continue; v += B.bad[q] || 0; } else if (p.m >= K.friend) v += B.good[q] || 0; } return v; };
const NAME = { prod: ['industry', 100, '%'], men: ['recruits', 100, '%'], sta: ['stability', 1, ''], inf: ['influence a month', 1, ''] }, tell = o => Object.entries(o).map(([q, v]) => { const [t, m, u] = NAME[q]; return [t[0].toUpperCase() + t.slice(1), `${v > 0 ? '+' : '−'}${Math.abs(r1(v * m))}${u}`, v > 0]; }), does = k => bad(k) ? tell(BOSSKIND[k].bad) : good(k) ? tell(BOSSKIND[k].good) : [];
const feel = (k, v) => { const p = of(k); p.v = clamp(p.v + v, -45, 45); p.m = clamp(Math.round(p.m + v * .8), 1, 99); };

// ---------- what a ruler can do ----------
const why = (k, c, d) => !isP(me()) || boss(me()) ? 'You answer to another power' : S().day < d ? again(d) : N(me()).inf < c ? `Needs ${c} influence` : '';
const whyFavor = k => why(k, K.favor, of(k).d + K.gap), favor = k => { if (whyFavor(k)) return false; inf(-K.favor); const p = of(k); p.d = S().day; p.y = 0; feel(k, K.favorV); feel(BOSSKIND[k].x, -K.other); return true; };
const whyHelp = k => bad(k) ? 'They won’t lift a finger' : of(k).m < K.friend ? `They have to like you more, ${Math.round(of(k).m)} of ${K.friend}` : k == 'rich' && !EC() && N(me()).loot == null ? '' : why(k, 0, of(k).h + K.helpGap);
const gift = () => EC() ? EC().gdp(me()) * K.cash : 0, gives = k => k == 'rich' ? [EC() ? ['Money for the state', G.ec.say(gift()), true] : ['Industry', '+12', true]] : k == 'work' ? [['Industry, one year', `+${K.calm * 100}%`, true], ['Strikes', 'none for a year', true]] : k == 'news' ? [['Influence', `+${K.inf}`, true], ['Trust in you', '+8', true]] : [['Stability', '+3', true], ['Tired of war', `−${K.rest}`, true]];
const help = k => { if (whyHelp(k)) return false; const p = of(k), n = me(); p.h = S().day; if (k == 'rich') { if (EC()) { EC().K(n).m += gift(); if (EC().touch) EC().touch(); } else N(n).loot = (N(n).loot || 0) + 12; } if (k == 'work') X().calm = S().day + K.year; if (k == 'news') { inf(K.inf); trust(8); } if (k == 'faith') { sta(3); const q = G.pp && G.pp.P(n); if (q && q.wy) q.wy = Math.max(0, q.wy - K.rest); } feel(k, -K.helpV); return true; };
const trust = v => { const q = G.pp && G.pp.P(me()); if (q) q.tr = clamp(q.tr + v, 0, 100); };
const whyDown = k => why(k, K.down, X().dn + K.downGap), down = k => { if (whyDown(k)) return null; inf(-K.down); sta(-K.downSta); const o = of(k); X().dn = S().day; X().p[k] = person(k, 52); F.move(me(), BOSSKIND[k].g, -8); F.touch(); for (const q of KK) if (q != k) feel(q, q == BOSSKIND[k].x ? 8 : -5); G.story(`${title(k)} ${o.nm} lost everything in one night.`); return o; };

// ---------- their wishes ----------
const ask = (id, c) => G.stop({ k: 'event', id: 'bo_' + id, c }), idle = () => G.cw && S().q.length < 2, face = k => globalThis.BOV ? BOV.head(of(k)) : '', over = ['They thought better of it', 'The chair in front of your desk is empty.', [['Carry on', 'Nothing changes.']]];
const cost = ([, q, v]) => q == 'cash' ? EC() ? `It costs ${G.ec.say(EC().gdp(me()) * v)}.` : 'It costs 10 industry.' : q == 'sta' ? `${v} less stability.` : '', pay = ([, q, v]) => { if (q == 'sta') sta(-v); else if (q == 'inf') inf(-v); else if (EC()) { EC().K(me()).m -= EC().gdp(me()) * v; if (EC().touch) EC().touch(); } else N(me()).loot = (N(me()).loot || 0) - 10; }, hurt = k => tell(BOSSKIND[k].bad).map(x => `${x[1]} ${x[0].toLowerCase()}`).join(', ');
const OPEN = { rich: '“I never ask for anything,” {n} says, and puts a list on your desk.', work: '{n} doesn’t sit down. “They are waiting outside. All of them.”', news: '{n} smiles. “I have two stories for tomorrow. You may choose one.”', faith: '{n} looks at you for a long time, and then at the roof.' };
const EV = { wish: { show: c => { const w = BOSSWISH[c.k] && BOSSWISH[c.k][c.w]; if (!w || !isP(me())) return over; const o = of(c.k), q = BOSSKIND[c.k].x; return [`${title(c.k)} ${o.nm} wants a favor`, `${face(c.k)}${OPEN[c.k].replace('{n}', o.nm)} The wish: ${w[0]}.`, [['Say yes', `${cost(w)} ${o.nm} thinks much better of you, ${of(q).nm} a little less.`.trim(), ...(w[1] == 'inf' ? [w[2]] : [])], ['Say “soon”', 'Nothing happens, and both of you know it.', K.laterCost], ['Say no', `${o.nm} makes your year miserable: ${hurt(c.k)}. A favor ends it early. ${of(q).nm} is delighted.`]]]; },
  off: (c, i) => { const w = BOSSWISH[c.k] && BOSSWISH[c.k][c.w]; return i == 0 && w && w[1] == 'inf' && N(me()).inf < w[2] || i == 1 && N(me()).inf < K.laterCost; }, do: (n, c, i) => { const w = BOSSWISH[c.k] && BOSSWISH[c.k][c.w], o = of(c.k), q = BOSSKIND[c.k].x; if (!w) return ''; if (i == 0) { pay(w); feel(c.k, K.give); feel(q, -K.other); return `${o.nm} leaves. The list is gone, and so is your pen.`; } if (i == 1) { inf(-K.laterCost); feel(c.k, K.later); return `“Soon,” ${o.nm} repeats, and writes down the date.`; } feel(c.k, -K.refuse); o.y = S().day + K.year; feel(q, K.other); return `${o.nm} closes the door without a sound. You will hear the rest later.`; } } };
if (G.cw) G.cw.reg('bo_', EV);

// ---------- time and the other rules ----------
const month = () => { const x = X(), d = S().day, n = me(); if (x.k == d) return; x.k = d; if (!isP(n) || !alive(n)) return; fill();
  for (const k of KK) { const p = x.p[k]; p.v = Math.abs(p.v) < .5 ? 0 : r1(p.v * K.fade); p.m = r1(p.m + (goal(k) - p.m) * K.drift); if (p.y && p.y <= d) { p.y = 0; p.m = Math.max(p.m, K.foe + 6); } if (G.lifeAt() - p.b > K.age && rnd() < .08) { const q = x.p[k] = person(k); G.news(`${title(k)} ${p.nm} retires. ${q.nm} takes over.`, '', [n]); } }
  const v = fx(n, 'inf'); if (v) inf(v);
  if (S().over || boss(n) || !idle() || G.cw.war && G.cw.war(n) || d < x.wk + K.every || rnd() > K.odds) return; const l = KK.filter(k => x.p[k].y <= d), k = l[Math.floor(rnd() * l.length)]; if (!k) return; x.wk = d; let w = Math.floor(rnd() * BOSSWISH[k].length); if (w == x.lw) w = (w + 1) % BOSSWISH[k].length; x.lw = w; ask('wish', { k, w }); };
if (G.gl) { const t0 = G.gl.month; G.gl.month = () => { t0(); if (!S().over) month(); }; }
{ const a = POL.prod, b = POL.men; POL.prod = n => a(n) * (1 + fx(n, 'prod')); POL.men = n => b(n) * (1 + fx(n, 'men')); }
(G.moods ||= []).push(n => { const v = fx(n, 'sta'); return Math.round(v) ? [[v, 'Powerful people at home']] : []; });
(G.spirits ||= []).push(n => n != me() || !has() ? [] : KK.filter(bad).slice(0, 2).map(k => ({ i: BOSSKIND[k].i, t: `${of(k).nm} works against you`, d: `${title(k)}. ${hurt(k)}. A favor ends it, under “Power at home”.`, c: 'b' })));
(G.advice ||= []).push(['factions', n => { if (n != me() || !has() || !isP(n)) return; const o = [], k = KK.find(k => bad(k) && !whyFavor(k)), g = KK.find(k => !whyHelp(k)); if (k) o.push({ k: 'bad', w: 34, t: `${title(k)} ${of(k).nm} works against you`, d: `It costs you ${hurt(k).replace(/−/g, '')}. A favor for ${K.favor} influence ends it.`, a: 'factions', b: 'Power at home' }); if (g) o.push({ k: 'good', w: 20, t: `${of(g).nm} would help you`, d: `${BOSSKIND[g].help}, for the asking.`, a: 'factions', b: 'Power at home' }); return o; }]);
return { X, K, KK, of, fill, person, goal, title, about, firm, bad, good, word, tone, fx, tell, does, feel, whyFavor, favor, whyHelp, help, gives, whyDown, down, hurt, month, EV };
})();
