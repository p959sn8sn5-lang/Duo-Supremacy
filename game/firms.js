// Giant companies: firms that grow inside the powers, open branches abroad and push the government. Invented names only.
/* Load after econ.js, before book.js. Everything is in S.fm, old saves get it by themselves, it has its own dice. The player and the computer powers follow the same rules.
   s is a firm's yearly business as a share of its home country's GDP. A firm helps its country more the larger it is, but one that gets too large takes over the government: less tax comes in and people resent it. */
'use strict';
globalThis.FIRM = { // all the numbers to tune
  ages: [-336, 1450, 1800, 1936, 1985, 2040],
  max: 4, born: 3, first: [.02, .045], chance: .02,      // firms in one power, how many arise by themselves, size at the start, chance of a new one each month
  grow: { free: .014, back: .026, tax: .008 }, top: { free: .065, back: .125, tax: .045 }, lands: 4, land: .008, // speed of growth, how large it gets, countries it can work in, room to grow with each of them
  full: .12,                                             // at this size a firm gives its whole effect
  fx: { mine: { eco: .024 }, ship: { cash: .008, eco: .008 }, bank: { lend: .35, eco: .01 }, arms: { fight: .05 }, food: { men: .09, calm: 3 }, mind: { lab: .11 } },
  big: .07, grip: 60, calm: 6, leak: .06,                 // above this size it has a grip on the government: points of grip for each share above it, the most stability and tax it can cost
  back: .15, tax: .5, home: .15,                         // backing costs and heavy tax brings this share of the firm's ordinary tax; profits from abroad that reach the treasury
  split: 25, splitGap: 720, out: .012, ask: 1250, fav: 1100 };
globalThis.FIRMS = { // one name for each age, from old times to the far future
  mine: { t: 'Mines and metal', w: ['Mines', 'Ironworks', 'Steel', 'Steel', 'Metals', 'Asteroid Mining'], d: 'makes the whole economy grow faster' },
  ship: { t: 'Trade and transport', w: ['Ships', 'Trading Company', 'Railways', 'Motors', 'Freight', 'Orbital Lines'], d: 'brings in money from trade' },
  bank: { t: 'Money', w: ['Moneylenders', 'Bank', 'Bank', 'Bank', 'Capital', 'Ledger'], d: 'lets the state borrow more, at lower interest' },
  arms: { t: 'Weapons', w: ['Smiths', 'Gunsmiths', 'Arms', 'Aircraft', 'Defence', 'Robotics'], d: 'makes your troops fight better' },
  food: { t: 'Food and medicine', w: ['Grain', 'Spices', 'Mills', 'Foods', 'Medicines', 'Gene Gardens'], d: 'brings more recruits and keeps people content' },
  mind: { t: 'Knowledge', w: ['Scribes', 'Printers', 'Telegraph', 'Electric', 'Software', 'Minds'], d: 'speeds up research' } };
G.fm = (() => { if (!G.ec) return undefined; // nothing works without the economy
const F = FIRM, { clamp, sum, isP, alive, powers, boss, atWar, the, The, nm } = G, S = () => G.S, me = () => S().me, N = G.N, C = G.ec, POL = G.pol, KINDS = Object.keys(FIRMS), r4 = v => Math.round(v * 1e4) / 1e4;
const age = () => { const y = G.cy(); let i = 0; while (i < F.ages.length - 1 && y >= F.ages[i + 1]) i++; return i; };

// ---------- names ---------- all made up. An old house keeps its family name when it changes its trade with the times
const OLD = { RMA: 'Varilius Corvenna Tullenus Ostarius Petrava', CTG: 'Hannobar Mattanoa Baalyat Gersakar Sapanbel', MCD: 'Lykarion Perdanes Antigoras Theromedes', ATN: 'Kallimenes Philokrates Dexileon Eupharion', SPT: 'Agesandros Kleombros Damonax Lysarchos', PRX: 'Artavarda Mithrabana Bagadasta Farnaka', KMT: 'Nebamut Petosar Ankhmeru Horemsaf', MGD: 'Dhanadeva Vasugupta Sumitraka Nandivarman', QIN: 'Bai-Lu Shen-Gu Wuling Zhuoran', GLS: 'Vercondar Dumnomaros Litavix Ambiacos' },
  NEW = { en: 'Hollowell Thornbury Wexcombe Pemberly Dunmarsh Askerton', us: 'Whitcombe Tolliver Kessinger Abernall Prewitt Stroudley', de: 'Osterkamp Lindhoff Sandvoss Tessmer Falkenried Rautenberg', jp: 'Hoshigawa Kurosaki Nagamine Shirahama Onokawa', ru: 'Drozdov Lugovoi Vetrinsk Malinov Ostrogor', it: 'Bonvicini Morosetti Galantara Belmonti Scarpello', fr: 'Vauclain Fontanel Roudier Castagnac Delormeau', pl: 'Zawilski Brzozowa Sokolnik Zarembski Gornik', cn: 'Jinshan-Lu Yunhe Baishan Qinglong-Ma Hongtai-Wei', in: 'Deshvani Raghunath Kulkara Senapati Bhandara', pt: 'Seabrando Falconeiro Vilhena Quintelar', es: 'Valcarra Montoril Arriagada Belmarez', me: 'Haddadin Karacan Farahzad Qasimar', no: 'Halvorsund Nystrand Bergdal Torsvik', af: 'Okonjari Mwangaza Tesemma Nyamekani' },
  GROUP = { USA: 'us', GER: 'de', JAP: 'jp', YMT: 'jp', SOV: 'ru', RUS: 'ru', ITA: 'it', GBR: 'en', ENG: 'en', FRA: 'fr', FRK: 'fr', POL: 'pl', CHN: 'cn', IND: 'in', BRA: 'pt', SPN: 'es', SPA: 'es', OTT: 'me', TUR: 'me', CAL: 'me', NOU: 'no', NRS: 'no', EAF: 'af', RMA: 'it', CTG: 'es', MCD: 'no', ATN: 'it', SPT: 'de', PRX: 'me', KMT: 'me', MGD: 'in', QIN: 'cn', GLS: 'fr', MNG: 'cn' };
const pool = n => (age() == 0 && OLD[n] || NEW[GROUP[n]] || NEW.en).split(' ').map(x => x.replace('-', ' '));
const title = f => { const w = FIRMS[f.k].w[f.a]; return f.a == 0 ? `House of ${f.l}` : `${f.l} ${w}`; }, trade = f => FIRMS[f.k].w[f.a];

// ---------- what is saved ----------
/* l: the firms. Each has i number, n home, k kind, l family name, a age its trade belongs to, s size, st free | back | tax, m what it thinks of its government (-100 to 100), b first day, c countries where it has branches, fav tax break until this day.
   no: {country: firms it has sent home}, sp: day of the last break-up in each country. */
const X = () => { const s = S(); if (!s.fm) { s.fm = { l: [], id: 1, ask: s.day, m: s.day, sp: {}, no: {}, top: {}, sd: ((s.seed0 || s.seed || 7) ^ 55291) | 0 }; for (const n of powers()) { const k = G.cy() < 1800 ? 1 : 2; for (let i = 0; i < k; i++) found(n, 1); } for (let i = 0; i < 2; i++) if (G.cy() >= 1900) for (const f of s.fm.l) branch(f); } return s.fm; };
const rnd = () => { const x = S().fm; let t = x.sd = (x.sd + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
const on = () => S() && S().fm, of = n => on() ? S().fm.l.filter(f => f.n == n) : [], get = i => on() && S().fm.l.find(f => f.i == +i), guests = c => on() ? S().fm.l.filter(f => f.n != c && f.c.includes(c)) : [];
const worth = f => f.s * C.gdp(f.n), biggest = () => X().l.slice().sort((a, b) => worth(b) - worth(a));
const found = (n, start) => { const x = S().fm, have = of(n).map(f => f.k), kinds = KINDS.filter(k => !have.includes(k)), used = x.l.map(f => f.l), names = pool(n).filter(l => !used.includes(l)); if (!kinds.length || !names.length) return null; const f = { i: x.id++, n, k: pick(kinds), l: pick(names), a: age(), s: r4(start ? F.first[0] + rnd() * (F.first[1] - F.first[0]) : .012), st: 'free', m: 5, b: S().day, c: [] }; x.l.push(f); return f; };

// ---------- what they do for a country, and to it ----------
const state = n => POL.gov(n) == 'com'; // the state owns them: slower, and easier to handle
const q = f => Math.min(1, f.s / F.full);
const fx = (n, e) => { let v = 0; if (on()) for (const f of S().fm.l) if (f.n == n) { const x = F.fx[f.k][e]; if (x) v += x * q(f); } return v; };
const hold = f => Math.max(0, f.s - F.big) * F.grip * (state(f.n) ? .5 : 1), grip = n => sum(of(n).map(hold)), angry = f => f.m <= -35;
const ugly = n => Math.min(F.calm, grip(n)) + Math.min(4, of(n).filter(angry).length * 2), leak = n => Math.min(F.leak, grip(n) * .007) + (of(n).some(f => f.fav > S().day) ? .03 : 0);
const dues = f => f.s * C.gdp(f.n) / 12 * C.rate(), bill = f => f.st == 'back' ? -dues(f) * F.back : f.st == 'tax' ? dues(f) * F.tax : 0;
const share = f => sum(f.c.map(c => C.gdp(c) * (isP(c) ? .006 : .03))) * (.5 + q(f)); // what it earns abroad in a year
const cash = n => sum(of(n).map(f => bill(f) + share(f) * F.home / 12)) + fx(n, 'cash') * C.gdp(n) / 12; // every month, for the treasury
const eco = n => fx(n, 'eco') + Math.min(.008, guests(n).length * .002);
const does = f => FIRMS[f.k].d;

// ---------- what a government can do ----------
const mood = (f, v) => { f.m = clamp(Math.round(f.m + v), -100, 100); };
const set = (i, st) => { const f = get(i); if (f && F.grow[st]) { f.st = st; C.touch(); } };
const whySplit = (n, f) => f.s < .05 ? 'It is too small for that' : N(n).inf < F.split ? `Costs ${F.split} influence` : S().day - (X().sp[n] ?? -9e9) < F.splitGap ? 'The courts are still busy with the last one' : '';
const split = (n, i) => { const f = get(i); if (!f || f.n != n || whySplit(n, f)) return null; N(n).inf -= F.split; X().sp[n] = S().day; const half = r4(f.s * .45); f.s = half; f.st = 'free'; mood(f, -35); let b = null; if (of(n).length < F.max) { const names = pool(n).filter(l => !X().l.some(o => o.l == l)); if (names.length) { b = { i: X().id++, n, k: f.k, l: pick(names), a: f.a, s: half, st: 'free', m: 0, b: S().day, c: f.c.splice(0, f.c.length >> 1) }; X().l.push(b); } } N(n).sta = clamp(N(n).sta + 3, 0, 100); C.touch(); G.story(`${The(n)} broke up ${title(f)}.`); return b || f; };
const whyOut = (n, f) => atWar(n, f.n) ? 'You are at war' : '', expel = (n, i) => { const f = get(i); if (!f || !f.c.includes(n)) return 0; f.c = f.c.filter(c => c != n); (X().no[n] ||= []).push(f.i); const v = C.gdp(n) * F.out * q(f); C.K(n).m += v; G.addOp(f.n, n, -12); G.addTr(f.n, n, -8); C.touch(); if (f.n == me()) G.news(`${The(n)} threw out ${title(f)} and kept its buildings.`, 'bad', [n]); return v; };

// ---------- abroad ----------
const may = (f, c) => c != f.n && alive(c) && c != 'XEN' && !f.c.includes(c) && !atWar(f.n, c) && !(G.mk && (G.mk.refuses(f.n, c) || G.mk.refuses(c, f.n))) && !(X().no[c] || []).includes(f.i) && !(boss(c) && boss(c) != f.n) && (isP(c) ? G.op(c, f.n) > 10 : G.mn.feel(c, f.n) > -15);
const branch = f => { if (f.c.length >= F.lands) return null; const l = Object.keys(S().n).filter(c => may(f, c) && (f.a > 1 || G.reach(f.n, c))); if (!l.length) return null; const a = pick(l), b = pick(l), c = C.gdp(a) > C.gdp(b) ? a : b; f.c.push(c); return c; };

// ---------- what they want ----------
// yes, no: what happens. Every firm asks for something that suits its trade.
const pay = f => C.gdp(f.n) * .012, lost = f => Math.max(.01, f.s * .5), cap = n => G.regs(n).includes(POWERS[n].cap) ? POWERS[n].cap : G.regs(n)[0], guns = f => Math.max(1, Math.round(pay(f) * .9 / G.cost(f.n, 1)));
const poor = (f, v) => C.purse(f.n) < v;
const WANT = {
  less: { ok: f => 1, t: f => [`${title(f)} wants to pay less tax`, '“We would hate to move our offices to somewhere with better weather.”'], o: f => [['Give them three years', 'The firm grows faster. You take in 3% less tax until then.'], ['Everyone pays the same', 'They won’t forget it.']], yes: f => { f.fav = S().day + F.fav; mood(f, 25); return 'They cancel the moving vans.'; } },
  guns: { ok: f => f.k == 'arms' && !poor(f, pay(f)), t: f => [`${title(f)} wants a large order`, '“The neighbours have bought the new model. We happened to mention it to them.”'], o: f => [[`Buy for ${C.money(pay(f))}`, `${guns(f)} ${guns(f) == 1 ? UNITS[1].one : UNITS[1].name.toLowerCase()} for your capital, and the firm grows.`], ['We have enough', 'They won’t forget it.']], yes: f => { C.K(f.n).m -= pay(f); G.st(cap(f.n), f.n)[1] += guns(f); f.s = r4(f.s * 1.06); mood(f, 20); return 'The first ones still smell of paint.'; } },
  save: { ok: f => f.k == 'bank' && (X().hard || C.X().cy < -.3) && !poor(f, pay(f) * 1.5), t: f => [`${title(f)} is about to fail`, 'There are queues outside every branch, and the clerks have stopped counting.'], o: f => [[`Save it with ${C.money(pay(f) * 1.5)}`, 'People keep their savings.'], ['Let it fall', 'The firm loses half its size. 6 less stability, and the economy slows down for a while.']], yes: f => { C.K(f.n).m -= pay(f) * 1.5; mood(f, 30); return 'By Thursday the queues are gone.'; }, no: f => { f.s = r4(f.s * .5); N(f.n).sta = clamp(N(f.n).sta - 6, 0, 100); C.K(f.n).g = Math.max(.75, C.K(f.n).g - .025); return 'The doors stay shut.'; } },
  price: { ok: f => f.k == 'food' || f.k == 'ship', t: f => [f.k == 'food' ? `${title(f)} wants to charge more for bread` : `${title(f)} wants to charge more for the journey`, '“Our costs have risen.” The owner’s new house can be seen from the office.'], o: f => [['Allow it', `5 less stability. The firm grows, and ${C.money(pay(f))} of it ends up with you.`], ['Forbid it', 'People cheer, 3 more stability. The firm is angry.']], yes: f => { C.K(f.n).m += pay(f); f.s = r4(f.s * 1.1); N(f.n).sta = clamp(N(f.n).sta - 5, 0, 100); mood(f, 20); return 'Everyone notices by the weekend.'; }, no: f => { N(f.n).sta = clamp(N(f.n).sta + 3, 0, 100); mood(f, -35); return 'They call it a dark day for freedom.'; } },
  know: { ok: f => f.k == 'mind', t: f => [`${title(f)} knows a lot about your people`, 'It offers to share what it has read, if nobody asks how.'], o: f => [['Take the offer', '20 more influence, 5 less stability.'], ['Put it in a law', 'People trust you more, 4 more stability. The firm is angry.']], yes: f => { N(f.n).inf = Math.min(150, N(f.n).inf + 20); N(f.n).sta = clamp(N(f.n).sta - 5, 0, 100); mood(f, 20); return 'The first report is mostly about cats.'; }, no: f => { N(f.n).sta = clamp(N(f.n).sta + 4, 0, 100); mood(f, -35); return 'The lawyers start reading.'; } },
  land: { ok: f => (f.k == 'mine' || f.k == 'ship') && f.c.length < F.lands && door(f), t: (f, c) => [`${title(f)} wants to work in ${the(c.v)}`, 'It needs someone with a flag to open the door.'], o: (f, c) => [['Open the door', `Costs 12 influence. The firm starts work in ${the(c.v)} and grows.`], ['They can knock themselves', 'They won’t forget it.']], off: f => N(f.n).inf < 12, yes: (f, c) => { N(f.n).inf -= 12; if (may(f, c.v)) f.c.push(c.v); f.s = r4(f.s * 1.05); mood(f, 20); return 'The ribbon is cut twice, for the cameras.'.replace('cameras', G.cy() < 1900 ? 'crowd' : 'cameras'); } },
  plot: { ok: f => 0, t: f => [`${title(f)} is paying your opponents`, 'The receipts were very neat. That is how they were found.'], o: f => [['Make peace with them', 'You stop taxing them harder, and they stop paying.'], ['Open their books', 'Costs 15 influence. The firm loses a fifth of its size, and the payments end.'], ['Let them', 'Your opponents win 6% more of your people. 4 less stability.']], off: (f, i) => i == 1 && N(f.n).inf < 15 } };
const door = f => { const l = Object.keys(S().n).filter(c => !isP(c) && may(f, c)); return l.length ? l.sort((a, b) => C.gdp(b) - C.gdp(a))[Math.min(l.length - 1, Math.floor(f.i % 4))] : null; };
const other = n => POL.GK.filter(g => g != POL.gov(n)).sort((a, b) => N(n).sup[b] - N(n).sup[a])[0];
const answer = (f, w, i, c = {}) => { let t = ''; if (w == 'plot') { if (i == 0) { f.st = 'free'; f.m = 0; t = 'Everyone shakes hands, and counts their fingers.'; } else if (i == 1) { N(f.n).inf -= 15; f.s = r4(f.s * .8); f.m = -20; t = 'There were two sets of books. The second one was better written.'; } else { POL.shift(f.n, other(f.n), 6); N(f.n).sta = clamp(N(f.n).sta - 4, 0, 100); f.m = -25; t = 'The posters are very well printed.'; } } else if (i == 0) t = WANT[w].yes(f, c); else if (WANT[w].no) t = WANT[w].no(f); else { mood(f, -30); t = 'The meeting ends early.'; } C.touch(); return t; };
G.hi.EV.fm_ask = { when: () => null, show: c => { const f = get(c.f); if (!f) return ['The firm is gone', 'Nobody answers at the old address.', [['Continue', '']]]; const w = WANT[c.w]; return [...w.t(f, c), w.o(f, c)]; }, off: (c, i) => { const f = get(c.f), w = WANT[c.w]; return !!f && !!w.off && (c.w == 'plot' ? w.off(f, i) : i == 0 && w.off(f)); }, do: (n, c, i) => { const f = get(c.f); return f ? answer(f, c.w, i, c) : ''; } };
const ask = () => { const x = X(), n = me(), d = S().day; if (!isP(n) || boss(n) || d - x.ask < F.ask || S().q.length > 1 || S().q.some(e => e.k != 'card') || G.enemies(n).some(isP)) return; const l = of(n).filter(f => f.s >= .05 || angry(f)); if (!l.length || rnd() > .12) return; const f = l.find(angry) || pick(l), ks = angry(f) ? ['plot'] : Object.keys(WANT).filter(k => k != x.last && WANT[k].ok(f)); if (!ks.length) return; const own = ks.filter(k => k != 'less'), w = pick(own.length && rnd() < .75 ? own : ks), c = { f: f.i, w }; if (w == 'land') c.v = door(f); x.ask = d; x.last = w; G.stop({ k: 'event', id: 'fm_ask', c }); };

// ---------- the computer powers ----------
const think = n => { for (const f of of(n)) { const k = C.K(n), rich = k.m / C.gdp(n), deep = C.debt(n) / C.credit(n); f.st = hold(f) > 1.2 || deep > .5 && f.m > -20 ? 'tax' : rich > .06 && f.s < F.big * .8 ? 'back' : 'free'; if (hold(f) > 2 && N(n).sta < 50 && N(n).inf > F.split * 2 && !whySplit(n, f)) split(n, f.i); }
  const f = pick(of(n)); if (!f || rnd() > .1) return; if (angry(f)) { answer(f, 'plot', N(n).inf > 40 ? 1 : 0); return; } const ks = Object.keys(WANT).filter(k => WANT[k].ok(f) && !(k == 'land' && N(n).inf < 12)); if (f.s >= .05 && ks.length) { const w = pick(ks); answer(f, w, rnd() < .5 ? 0 : 1, { v: w == 'land' ? door(f) : 0 }); } };

// ---------- every month ----------
const say = (f, t, k = '') => { if (f.n == me()) G.news(t, k, [f.n]); };
const month = () => { const x = X(), d = S().day, a = age(); if (x.m == d) return; x.m = d; x.l = x.l.filter(f => alive(f.n) && isP(f.n) && f.s > .004); const world = C.X().cy, mine = me();
  for (const f of x.l) { f.c = f.c.filter(c => { const ok = alive(c) && !atWar(f.n, c) && !(G.mk && (G.mk.refuses(f.n, c) || G.mk.refuses(c, f.n))); if (!ok && f.n == mine && alive(c)) say(f, `${title(f)} lost everything it had in ${the(c)}.`, 'bad'); return ok; });
    const late = a - f.a, top = F.top[f.st] + F.land * f.c.length, sp = F.grow[f.st] * (state(f.n) ? .8 : 1) * (f.fav > d ? 1.4 : 1); f.s += f.s * (sp * (1 - f.s / top) + world * .002 + (rnd() - .5) * .012 - (late > 0 ? .012 : 0)); if (G.cy() < 1800 && rnd() < .0015) { f.s *= .5; say(f, `The heirs of the ${title(f)} split the fortune.`); } f.s = Math.round(clamp(f.s, 0, .2) * 1e5) / 1e5;
    f.m = Math.round((f.m + clamp(({ free: 5, back: 45, tax: state(f.n) ? -25 : -50 })[f.st] - f.m, -1.2, 1.2)) * 10) / 10;
    if (late > 0 && rnd() < (f.st == 'back' ? .05 : .025)) { const was = title(f); f.a = a; f.s = r4(f.s * .9); say(f, `${was} changes with the times. It is now ${title(f)}.`, 'good'); }
    if (rnd() < (f.st == 'back' ? .03 : .012) * clamp(f.s / .04, .3, 1.5)) { const c = branch(f); if (c && c == mine) G.news(`${title(f)} from ${the(f.n)} opened its doors in your country.`, '', [f.n]); else if (c) say(f, `${title(f)} now works in ${the(c)} too.`, 'good'); }
    for (const c of f.c) if (!isP(c)) G.mn.warm(c, f.n, .15, 15);
    if (f.n == mine && hold(f) > 1 && !(f.w > d - 1500)) { f.w = d; say(f, `${title(f)} has grown so large that ministers ask it for advice. Look at the companies page.`, 'bad'); } }
  for (const n of powers()) { if (!G.regs(n).length) continue; if (of(n).length < F.born && rnd() < F.chance) { const f = found(n); if (f) say(f, `${a == 0 ? `The ${title(f)} makes its name` : `${title(f)} opens its doors`} in ${G.rn(pick(G.regs(n)))}.`, 'good'); } if (n != mine && Math.floor(d / 30) % 6 == 0) think(n); }
  const b = biggest()[0]; if (b && x.top.i != b.i && worth(b) > (x.top.v || 0) * 1.1) { if (x.top.i && b.n == mine) G.news(`${title(b)} is now the largest company in the world.`, 'good', [b.n]); x.top = { i: b.i, v: Math.round(worth(b) * 10) / 10 }; } else if (b) x.top.v = Math.round(worth(b) * 10) / 10;
  ask(); C.touch(); };

// ---------- joining the other rules ----------
const men0 = POL.men; POL.men = n => men0(n) * (1 + fx(n, 'men'));
const lab0 = G.bl.lab; G.bl.lab = n => lab0(n) * (1 + fx(n, 'lab'));
if (G.gl) { const m0 = G.gl.mul; G.gl.mul = (n, i, role, id) => m0(n, i, role, id) * (1 + fx(n, 'fight')); }
const mo0 = G.mn.month; G.mn.month = () => { mo0(); if (!S().over) month(); };
const calm = n => [[fx(n, 'calm'), 'Food and medicine firms'], [-ugly(n), 'Companies with too much power']].filter(x => Math.abs(x[0]) >= .5);
(G.advice ||= []).push(['firms', n => { if (!on()) return; const o = [], a = 'firms', b = 'Companies', f = of(n).sort((x, y) => hold(y) - hold(x))[0], g = of(n).find(angry); if (f && hold(f) > 1.5) o.push({ k: 'bad', w: Math.min(66, 36 + hold(f) * 6), t: `${title(f)} has too much power`, d: 'It costs you stability and taxes. Tax it harder, or break it up.', a, b }); if (g) o.push({ k: 'bad', w: 42, t: `${title(g)} is working against you`, d: 'An angry company costs stability and may pay your opponents. Leave it alone for a while, or break it up.', a, b }); return o; }]);
return { X, of, get, guests, title, trade, worth, biggest, does, fx, grip, hold, angry, leak, cash, bill, share, eco, calm, set, whySplit, split, whyOut, expel, branch, month, answer, WANT, state, age, found };
})();
