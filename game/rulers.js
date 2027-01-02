// Who leads each country: names, age, how they came to power and how they go. All names are invented combinations.
'use strict';
{
const S = () => G.S, N = G.N, me = () => S().me, { the, The } = G, clamp = G.clamp, POL = G.pol;
// look: see portrait.js. m, f: first names. l: family names. first: family name comes first.
const T = (look, m, f, l, o = {}) => ({ look, m: m.split(' '), f: f.split(' '), l: l.split(' '), ...o });
const PEOPLE = {
  us: T('pale', 'Walter Jack Warren Clifford Russell Everett Dale Curtis Leland Howard Vernon Marcus Preston Calvin Wendell Grant', 'Eleanor Ruth Dorothy Louise Maxine Audrey Carol Denise Joyce Vivian Paula Renee', 'Whitcombe Tolliver Harlan Abernathy Stroud Kessinger Ballard Prewitt Lindqvist Delaney Hollis Marchetti Okafor Redfern Sutter Calloway Vaughn Brandt Tillman Mercado', { mix: ['pale', 'pale', 'pale', 'deep', 'south', 'brown'] }),
  en: T('pale', 'Edmund Arthur Hugh Cecil Rupert Gerald Alistair Douglas Nigel Graham Roland Percival Simon Oliver', 'Margaret Beatrice Harriet Penelope Sylvia Judith Fiona Rosalind Imogen Helen Priya', 'Harcourt Ashdown Pell Thornbury Wexcombe Langridge Fairweather Holbrook Stanmore Carrick Dunmore Pemberly Askew Radcliffe Tremayne Hollowell Quill Marlowe', { mix: ['pale', 'pale', 'pale', 'pale', 'brown', 'deep'] }),
  de: T('pale', 'Konrad Friedrich Ernst Albrecht Dietrich Lothar Jürgen Matthias Ulrich Rainer Volker Stefan Kurt', 'Greta Hannelore Ingrid Liesel Renate Ursula Katrin Birgit Anneliese Sabine', 'Veltin Ahlers Lindhoff Brauner Osterkamp Reimann Falkner Steinbrecht Wiegand Hollmann Tessmer Kreutzer Oberlin Sandvoss Niemeyer Rautenberg'),
  jp: T('east', 'Masaru Kenji Haruto Shigeru Tadashi Isamu Noboru Ryota Kazuo Daichi Minoru Satoru', 'Haruko Yumiko Sachiko Kiyomi Natsuko Reiko Akemi Mariko', 'Ishida Okabe Morinaga Kurosaki Hayashida Nagamine Tsukuda Shirakawa Onodera Kitajima Asakura Minagawa Fujikawa Hoshino', { first: 1 }),
  ru: T('pale', 'Viktor Pavel Anatoly Gennady Fyodor Maxim Stepan Arkady Leonty Roman Yegor Timofey', 'Anna Ludmila Galina Nadezhda Tamara Vera Irina Zoya Ksenia', 'Sorokin Belov Drozdov Karpov Vetrov Lugovoi Malinin Rubtsov Zimin Ostrov Gorin Shubin Yermilov Tarasov', { fem: l => /(ov|in|ev)$/.test(l) ? l + 'a' : l.replace(/oi$/, 'aya') }),
  it: T('south', 'Ugo Carlo Renato Silvano Aldo Tommaso Ettore Massimo Fabrizio Piero Dario Lorenzo', 'Lucia Graziella Ornella Franca Marta Silvana Chiara Elena Paola', 'Ferrante Bonvicini Santoro Castellani Morosini Galante Trevisan Lombardo Rinaldi Carbonara Belmonte Scarpa Venturi Mazzanti'),
  fr: T('pale', 'Étienne Marcel Lucien Armand Gaston Philippe Rémy Yves Antoine Bernard Gilles Thierry', 'Hélène Simone Colette Odile Mireille Sylvie Brigitte Camille Solène', 'Vauclain Castagne Roudier Delorme Fontanel Marchand Beaulieu Perrault Lacombe Tissier Garnier Chauvet Moreau-Linet Verdier', { mix: ['pale', 'pale', 'south', 'south', 'deep'] }),
  pl: T('pale', 'Jan Tomasz Stanisław Kazimierz Marek Andrzej Ryszard Witold Zbigniew Paweł Leszek', 'Helena Jadwiga Barbara Zofia Ewa Danuta Agnieszka Magda', 'Zawilski Brzoza Wilk Kamiński Dąbrowa Lisowski Jaworski Mazurek Sokolnicki Górny Borowski Zaremba', { fem: l => l.replace(/ski$/, 'ska').replace(/cki$/, 'cka').replace(/ny$/, 'na') }),
  cn: T('east', 'Wenhao Renjie Zhiming Guowei Jianhong Deshan Yongkang Haoran Shaoqing Weimin', 'Yulan Meiling Xiaoyan Lihua Shufen Ruolan Qiuyue', 'Liang Shen Gao Tang Fang Xie Cheng Luo Pan Qiu Shao Gu', { first: 1 }),
  es: T('south', 'Rafael Esteban Ignacio Álvaro Joaquín Fernando Ramiro Gonzalo Emilio Hernán Mateo', 'Carmen Isabel Mercedes Pilar Lucía Ximena Beatriz Rosario', 'Valcárcel Montoro Arriaga Quintana Belmar Salcedo Ugarte Zamorano Cifuentes Robledo Iturbe Castañeda', { mix: ['south', 'south', 'brown', 'pale'] }),
  pt: T('south', 'Duarte Henrique Tomás Afonso Vasco Caetano Bruno Otávio', 'Leonor Teresa Mafalda Inês Helena Marina', 'Meireles Falcão Seabra Brandão Quintela Vilhena Barreto Nogueira Queirós', { mix: ['south', 'south', 'brown', 'deep', 'pale'] }),
  no: T('pale', 'Anders Henrik Sven Lars Torvald Eero Gunnar Mikkel Jens Arvid', 'Astrid Sigrid Maren Aino Kerstin Helga Liv Birgitta', 'Halvorsen Lindqvist Ekström Nyström Bergdahl Rasmussen Koskela Dahlgren Solberg-Vik Aalto-Rinne Thorsen'),
  nl: T('pale', 'Pieter Willem Hendrik Joost Maarten Luc Reinhard Urs', 'Johanna Marijke Annelies Saskia Margriet Nora', 'Van-Doorn Verhaegen Brouwer Claessens Ruysdael Hofstede Lambrecht Zellweger-Roth Aebischer Meertens'),
  sl: T('pale', 'Milan Dragan Bohdan Vojtech Stojan Petar Karel Zoran Imre Laszlo Jonas Andrei Radu', 'Milena Jarmila Vesna Zdenka Ilona Katalin Daina Ioana Mirela', 'Horák Novotný-Král Vukovar Petrescu Dimov Halász Szabados Kalnins Stanev Marinescu Hadžić Kovarik Balodis'),
  gr: T('south', 'Stavros Nikos Kostas Spyros Leonidas Arben Ilir', 'Eleni Despina Ioanna Kalliope Drita', 'Karalis Mavros Papadakis Vlachos Zervas Lekakis Hoxhaj-Prifti Dukagjin'),
  me: T('brown', 'Khalil Yusuf Farid Tarek Salim Omar Nabil Hassan Idris Rashid Kemal Orhan Dariush Farhad', 'Leila Samira Nadia Zeynep Shirin Amina Yasmin Farah', 'Al-Masri Haddadin Rahmani Najjar Al-Tayeb Karaca Demirel-Oğuz Farahani Sadeqi Benhaddou Qasimi Mansouri', { mix: ['brown', 'south', 'brown'] }),
  in: T('brown', 'Arjun Vikram Raghav Devendra Suresh Mohan Anil Harish Kabir', 'Lakshmi Sunita Kamala Meera Anjali Sarita Nalini', 'Raghunath Deshpande Varma-Iyer Chatterji Bhandari Kulkarni Sengupta Malhotra Pillai'),
  se: T('east', 'Bayani Suryo Rahmat Aung Somchai Minh Khoa Budi Ramon Tenzin Batu', 'Ratna Dewi Linh Amihan Sunisa Khin Maya Oyun', 'Santoso Wibowo Nguyen-Le Dalisay Thongchai Maung-Win Hartono Reyes-Cruz Dorjee Ganbold', { mix: ['east', 'brown', 'east'] }),
  ko: T('east', 'Jaehyun Sungmin Dongwook Taeyang Kwangsik Hyunwoo', 'Soyeon Eunji Haewon Minseo', 'Seo Baek Hwang Ok Maeng Gwak', { first: 1 }),
  af: T('deep', 'Kwame Tendai Chidi Mamadou Tesfaye Jabari Sekou Barasa Emeka Mosi Haile', 'Amara Nkechi Wanjiru Aissata Zanele Makeda Abena Thandiwe', 'Adeyemi-Cole Mwangi-Oduya Diallo-Ba Okonjo Tesemma Kabongo Mutasa Nyamekye Rakoto Banda-Phiri Sesay Chukwuma'),
  sa: T('deep', 'Themba Pieter Sipho Johan Lwazi Andries', 'Nomvula Elsabe Zanele Marietjie', 'Dlamini-Khoza Van-Tonder Mokoena-Rae Steyn-Botes Nkosi-Zungu', { mix: ['deep', 'pale', 'deep'] }),
};
const WHO = { USA: 'us', GER: 'de', JAP: 'jp', SOV: 'ru', ITA: 'it', GBR: 'en', FRA: 'fr', POL: 'pl', CHN: 'cn', ETH: 'af', AUT: 'de', CZE: 'sl', HUN: 'sl', ROU: 'sl', YUG: 'sl', BUL: 'sl', GRE: 'gr', ALB: 'gr', TUR: 'me', SPA: 'es', POR: 'pt', BEL: 'nl', NED: 'nl', SWI: 'nl', DEN: 'no', NOR: 'no', SWE: 'no', FIN: 'no', BAL: 'sl', IRL: 'en', PER: 'me', AFG: 'me', ARA: 'me', SIA: 'se', MON: 'se', TIB: 'se', MEX: 'es', CAM: 'es', CAR: 'es', VEN: 'es', PRU: 'es', BRA: 'pt', ARG: 'es',
  IND: 'in', BGL: 'se', MLY: 'se', VTN: 'se', IDN: 'se', PHL: 'se', KRN: 'ko', EGT: 'me', IRQ: 'me', SYA: 'me', ALR: 'me', MRC: 'me', LBA: 'me', SML: 'af', SAH: 'af', EQT: 'af', WAU: 'af', EAF: 'af', CNG: 'af', AGL: 'af', MZB: 'af', MDG: 'af', SAF: 'sa', AUL: 'en', NZD: 'en', CND: 'en' };
const WOMEN = /Eleanor|Greta|Haruko|Anna|Lucia|Margaret|Hélène|Helena|Yulan/, LATER = /Helen |Solène|Katrin|Chiara|Reiko|Danuta|Meera|Rosa |Nadezhda|Priya|Camille|Elena|Akemi|Ruolan|Astrid/, herName = (n, nm) => WOMEN.test(nm) || G.t0 > 0 && (LATER.test(nm) || PEOPLE[WHO[n]].f.some(x => nm.split(' ').includes(x))) ? 1 : 0;
const yr = () => G.lifeAt(), age = r => Math.floor(yr() - r.b), hash = t => { let h = 7; for (const c of t) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h >>> 0; };
// A separate dice roll, so that adding rulers does not change how the rest of an old game plays out.
const roll = () => { const s = S(); s.rs = (s.rs ?? hash(s.me + s.seed0)) + 0x6D2B79F5 | 0; let t = s.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(roll() * a.length)];
const title = (n, g, f) => g == POL_GOV36(n) && POWERS[n] ? N(n).tt || base(n).t : G.off ? G.old.title(n, g, f) : { dem: pick(['President', 'Prime Minister']), com: f ? 'Chairwoman' : 'Chairman', fas: 'Leader', aut: 'General', mon: f ? 'Queen' : 'King' }[g];
const POL_GOV36 = n => GOV36[n] || (NEWN[n] || [])[2], base = n => { const w = POWERS[n].leader.split(' '); return { t: w.slice(0, -2).join(' '), n: w.slice(-2).join(' ') }; };
const make = (n, o = {}) => { // a new person who leads n
  const p = PEOPLE[WHO[n]] || PEOPLE.en, used = S().used = S().used || [], g = POL.gov(n), y = yr(), f = o.f ?? (roll() < clamp(.06 + (y - 1936) * .005, .06, .45) ? 1 : 0); let nm = '';
  for (let i = 0; i < 40; i++) { let l = o.l || pick(p.l); if (!o.l && f && p.fem) l = p.fem(l); const a = pick(f ? p.f : p.m); nm = (p.first ? l + ' ' + a : a + ' ' + l).replace(/-/g, ' '); if (!used.includes(WHO[n] + nm)) break; }
  used.push(WHO[n] + nm); if (used.length > 500) used.splice(0, 100); return { n: nm, f, s: Math.floor(roll() * 1e9), b: Math.floor(y - (o.age || 42 + roll() * 22)), d: S().day, t: (f ? { Emperor: 'Empress' } : { Empress: 'Emperor' })[o.t] || o.t || title(n, g, f), l: p.mix ? pick(p.mix) : p.look }; };
const fill = s => { const keep = G.S; for (const n in s.n) { const k = s.n[n]; if (k.r || !k.alive) continue; if (G.S != s) return s;
    if (POWERS[n]) { const w = (k.lead || POWERS[n].leader).split(' '), nm = w.slice(-2).join(' '); k.tt = base(n).t; k.r = { n: nm, f: herName(n, nm), s: hash(nm), b: Math.floor(yr() - 47 - hash(nm) % 15), d: k.lead ? s.day : -400 - hash(n) % 900, t: w.slice(0, -2).join(' '), l: PEOPLE[WHO[n]].look }; }
    else { k.r = make(n); k.r.d = s.day - Math.floor(roll() * 1400); } } return s; };
const of = n => N(n) && N(n).r, full = n => { const r = of(n); return r ? `${r.t} ${r.n}` : 'The government'; };
const past = () => S().past = S().past || {};
/* A change at the top. why: 'vote', 'term', 'age', 'killed', 'ousted', 'revolt', 'foreign' */
const SAY = { vote: (o, r, n) => `Voters in ${the(n)} threw out ${o}. ${r} takes over.`, term: (o, r, n) => `${o} stepped down after a long time in office. ${r} now leads ${the(n)}.`, age: (o, r, n, x) => `${o} of ${the(n)} died at ${x}. ${r} takes over.`, killed: (o, r, n) => `${o} of ${the(n)} was shot dead in the street. ${r} takes over.`, ousted: (o, r, n) => `${o} of ${the(n)} was pushed out by the cabinet. ${r} takes over.`, revolt: (o, r, n) => `${r} replaces ${o} in ${the(n)}.`, foreign: (o, r, n) => `${r} now leads ${the(n)}. ${o} was removed.` };
const change = (n, why, o = {}) => {
  const k = N(n), old = k.r; k.r = G.dy && G.dy.next(n, why) || make(n, { t: ['vote', 'term', 'age', 'killed', 'ousted'].includes(why) && old && !['King', 'Queen', 'Chairman', 'Chairwoman'].includes(old.t) ? old.t : undefined, l: POL.gov(n) == 'mon' && ['age', 'killed', 'term'].includes(why) && old ? old.n.split(' ').slice(-1)[0] : undefined, age: POL.gov(n) == 'mon' ? 24 + roll() * 26 : undefined }); delete k.lead;
  if (!old) return; if (G.mod(n).heir && why != 'vote' && why != 'term') k.sta = clamp(k.sta - G.mod(n).heir, 5, 100); const t = SAY[why](`${old.t} ${old.n}`, `${k.r.t} ${k.r.n}`, n, age(old)) + (G.dy ? G.dy.said(n) : '');
  if (G.isP(n)) {
    (past()[n] = past()[n] || []).push({ n: old.n, t: old.t, f: old.f, s: old.s, b: old.b, l: old.l, d: old.d, e: S().day, w: why, g: o.g || POL.gov(n) }); if (past()[n].length > 14) past()[n].shift();
    // a new face is a new start: old grudges and old trust both fade
    for (const p of G.powers()) if (p != n) { const v = G.op(n, p); G.addOp(n, p, -v * .2); k.base[p] = (k.base[p] || 0) * .85; const tr = G.tr(p, n); G.addTr(p, n, (50 - tr) * .35); }
    if (why == 'killed') { k.sta = clamp(k.sta - 10, 0, 100); G.tension(3, 'A ruler was murdered'); } if (why == 'ousted') k.sta = clamp(k.sta + 8, 0, 100); if (why == 'vote') k.sta = clamp(k.sta + 6, 0, 100);
    if (!o.quiet) { G.news(t, 'ruler', [n]); G.story(t); if (n == me() || why == 'killed') G.stop({ k: 'ruler', n, w: why, o: past()[n].slice(-1)[0], t }); } } };
// ---------- every month ----------
const month = () => {
  const s = S(); for (const n of Object.keys(s.n)) {
    if (!G.alive(n)) continue; const k = N(n); if (!k.r) { k.r = make(n); continue; } const a = age(k.r), g = POL.gov(n), yrs = (s.day - k.r.d) / 365.25, war = G.isP(n) && G.enemies(n).some(G.isP);
    if (a > 58 && roll() < .0009 * Math.pow(1.1, a - 58) * Math.min(12, G.rate())) { change(n, 'age'); continue; }
    if (roll() < (k.sta < 35 ? .005 : .00035) * (G.isP(n) ? 1 : .6)) { change(n, 'killed'); continue; }
    if (g == 'dem') { if (G.date().getUTCMonth() == 10 && (G.date().getUTCFullYear() + hash(n)) % 4 == 0 && yrs > .6) { if (yrs > 9) change(n, 'term'); else if (roll() < clamp(.42 + (56 - k.sta) / 80 - (war ? .2 : 0), .16, .9) + (G.rg ? G.rg.swing(n) : 0)) change(n, 'vote'); } }
    else if (k.sta < 42 && yrs > 1.5 && roll() < .012) change(n, 'ousted'); else if (a > 76 && g != 'mon' && roll() < .01) change(n, 'term');
  } };
// what a portrait needs to know. mood: how this ruler feels about the player
const look = (r, n, mood = 0, g = POL.gov(n), y = yr()) => ({ s: r.s, f: r.f, age: clamp(y - r.b, 24, 96), look: r.l, gov: g, year: G.off && y < 1936 ? Math.floor(G.cy()) : y, ...(G.off ? { fam: G.old.FAM[n] } : {}), tint: POWERS[n] ? POWERS[n].color : '#5b6e75', mood });
const mood = n => n == me() || !G.isP(n) ? .25 : G.atWar(n, me()) ? -1 : clamp(G.op(n, me()) / 50, -1, 1);
const first = n => { const b = base(n); return { n: b.n, f: herName(n, b.n), s: hash(b.n), b: (G.off ? Math.floor(G.lifeAt(G.t0)) : 1936) - 47 - hash(b.n) % 15, l: PEOPLE[WHO[n]].look }; };
G.ru = { fill, of, full, age, change, month, look, mood, first, make, past, PEOPLE, WHO };
if (G.S) fill(G.S);
}
