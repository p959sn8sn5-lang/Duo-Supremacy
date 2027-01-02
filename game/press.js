// Questions from the press: after a big decision three hard questions, and every answer moves people at home and abroad. Some answers are promises, and somebody writes them down (G.pq, saved in S.pq).
// Rules and words only, the page is in cmdhonor.js. For the player alone. From the market square of 336 BC to the far future. Own dice. Loads after book.js. Old saves get everything by themselves.
'use strict';
globalThis.PRESS = { gap: 450, fresh: 75, call: 240, callCost: 5, leave: -4, keep: 12, // days between two times, how long a decision stays news, days between two invitations, their price. leave: trust lost by walking out
  home: [1, .75, .5], // how much an answer moves people at home under a free, guided and silent press
  kept: { tr: 6, wo: 4, inf: 5 }, broke: { tr: -10, wo: -6, sta: -3 } };
// A promise: t: words, y: years it runs. {b} is the other country
globalThis.PROMISE = { short: { t: 'The war with {b} ends {within}', y: 1 }, land: { t: 'You take no land from {b} {long}', y: 5 }, again: { t: 'You start no war {long}', y: 3 }, calm: { t: 'The country has 60 stability {then}', y: 1 } };
// kind: [[question, [[answer, effects, promise?] × 3]]]. tr: trust in you, sta: stability, inf: influence, ab: what {b} thinks of you, wo: what the other powers think, army money work faith state: the groups at home
globalThis.ASKED = {
  war: [
    ['Who decided this, and who will have to walk there?', [['“I decided it. Blame me, not them.”', { tr: 5, army: 3 }], ['“The whole country decided it.”', { sta: 2, tr: -2 }], ['“People with good boots.”', { army: 5, tr: -3, work: -3 }]]],
    ['How long will this war last?', [['“Longer than you hope.”', { tr: 4, sta: -2 }], ['“It will be short. Hold me to it.”', { sta: 4, tr: 3 }, 'short'], ['“Until {b} has had enough.”', { army: 4, ab: -6 }]]],
    ['Is this about land?', [['“No. We will take none of it.”', { wo: 6, ab: 4, army: -2 }, 'land'], ['“It is about being safe.”', { sta: 1, wo: -1 }], ['“Have you seen that land?”', { money: 4, wo: -5 }]]],
    ['What do you say to a mother in {b} tonight?', [['“That I am sorry.”', { wo: 5, ab: 4, army: -3 }], ['“That her rulers could have prevented this.”', { sta: 2, ab: -4 }], ['“I don’t speak the language.”', { army: 2, wo: -5, faith: -3 }]]],
    ['Who pays for it?', [['“You do. I do. Everyone.”', { tr: 4, money: -2 }], ['“The rich go first.”', { work: 5, money: -5 }], ['“{B} will.”', { sta: 2, ab: -5 }]]]],
  hit: [
    ['Why did nobody see this coming?', [['“We saw it. We hoped we were wrong.”', { tr: 4, sta: -1 }], ['“That will be looked into.”', { state: -3, sta: 2 }], ['“Ask {b}.”', { army: 2, ab: -3 }]]],
    ['Can we win this?', [['“Not quickly. Not without you.”', { tr: 5, army: 2 }], ['“Easily, and soon. Write that down.”', { sta: 5 }, 'short'], ['“Ask me that again and you will carry boxes.”', { army: 3, tr: -4 }]]],
    ['Should people leave the border?', [['“Yes. Tonight. Help your neighbors pack.”', { tr: 4, sta: -2, work: 2 }], ['“Stay calm, the army is there.”', { sta: 3, tr: -2 }], ['“Only if they can’t shoot.”', { army: 4, faith: -3 }]]],
    ['Would you talk to them, if they asked?', [['“I would talk to anyone who stops shooting.”', { wo: 5, ab: 5, army: -3 }], ['“Not today.”', { sta: 1 }], ['“I would talk. Loudly.”', { army: 4, wo: -3 }]]]],
  peace: [
    ['Was it worth it?', [['“Ask those who came home.”', { tr: 5, army: -2 }], ['“Yes. We are safer now.”', { sta: 3 }], ['“You should see the map.”', { army: 4, wo: -4 }]]],
    ['Will there be another war?', [['“Not from us. You can write that down.”', { wo: 6, tr: 4 }, 'again'], ['“Nobody wants one.”', { sta: 1 }], ['“That depends on the neighbors.”', { army: 3, wo: -4 }]]],
    ['What happens to the soldiers now?', [['“They get work before they get medals.”', { work: 4, army: 3, money: -3 }], ['“They get a parade.”', { army: 3, sta: 1 }], ['“They stay in uniform.”', { army: 2, work: -4 }]]],
    ['Can you look at {b} without anger?', [['“I am going to try.”', { ab: 7, faith: 3, army: -2 }], ['“We will trade. That is a start.”', { ab: 3, money: 3 }], ['“No. Next question.”', { ab: -5, tr: 2 }]]]],
  land: [
    ['Did anybody ask the people who live there?', [['“No. They will be asked from now on.”', { tr: 3, wo: 4, army: -2 }], ['“They waved.”', { sta: 2, wo: -3 }], ['“I asked the map.”', { army: 3, wo: -6 }]]],
    ['Who is next?', [['“Nobody. This was the last one, you have my word.”', { wo: 7, army: -3 }, 'again'], ['“We have no such plans at the moment.”', { wo: 1, tr: -2 }], ['“Who is asking?”', { army: 4, wo: -7 }]]],
    ['What does it cost us?', [['“More than it brings, for a while.”', { tr: 5, money: -3 }], ['“It pays for itself.”', { money: 4, tr: -2 }], ['“Pride is free.”', { sta: 2, tr: -2 }]]],
    ['Which language will the schools there use?', [['“Theirs.”', { wo: 4, faith: 2, state: -3 }], ['“Both.”', { sta: 1, state: 1 }], ['“Ours, from Monday.”', { state: 4, wo: -4 }]]]],
  gov: [
    ['Who voted for this?', [['“Not enough people. I know that.”', { tr: 5, state: -2 }], ['“History did.”', { sta: 2, tr: -3 }], ['“Your editor did. Ask him.”', { state: 3, tr: -4 }]]],
    ['When will things be normal again?', [['“Soon. Hold me to it.”', { sta: 4, tr: 2 }, 'calm'], ['“When we have fixed what is broken.”', { work: 3 }], ['“This is normal now.”', { state: 4, tr: -3 }]]],
    ['What happens to the people who served the old government?', [['“They keep their desks.”', { state: 5, work: -2 }], ['“They hand over the keys and go home.”', { sta: 1, state: -3, work: 3 }], ['“They know what they did.”', { army: 3, wo: -4 }]]],
    ['Should other countries be worried?', [['“No. We have enough to do at home.”', { wo: 5 }, 'again'], ['“They should be curious.”', { inf: 3 }], ['“A little.”', { army: 3, wo: -5 }]]]],
  mercy: [
    ['They shot at us. Why are they home for dinner?', [['“Because I want it to end with me.”', { tr: 4, faith: 4, army: -3 }], ['“Because prisons cost money.”', { money: 3, faith: -2 }], ['“Ask me again if they shoot twice.”', { army: 3, sta: 1 }]]],
    ['Will it happen again?', [['“If nothing changes, yes. So it will change.”', { tr: 4, work: 3, state: -2 }], ['“No. It will be calm soon, you have my word.”', { sta: 3 }, 'calm'], ['“Let them try.”', { army: 4, tr: -2 }]]],
    ['What did you learn from it?', [['“That I should have listened in spring.”', { tr: 6, state: -3 }], ['“That most people want peace and bread.”', { sta: 2, work: 2 }], ['“Who was on which side.”', { state: 4, tr: -4 }]]]],
  stern: [
    ['Was this justice, or was it revenge?', [['“Read the files. They are open.”', { tr: 5, state: -2 }], ['“It was the law.”', { state: 4, tr: -1 }], ['“Is there a difference?”', { army: 3, wo: -5 }]]],
    ['Their families are outside. What do you tell them?', [['“That they did nothing wrong, and that nobody will touch them.”', { tr: 4, faith: 4, army: -2 }], ['“That time heals.”', { sta: 1, faith: -2 }], ['“To go home.”', { state: 2, tr: -4 }]]],
    ['Will it happen again?', [['“If nothing changes, yes. So it will change.”', { tr: 4, work: 3, state: -2 }], ['“No. It will be calm soon, you have my word.”', { sta: 3 }, 'calm'], ['“Let them try.”', { army: 4, tr: -2 }]]]],
  talk: [
    ['What is the worst thing you did this year?', [['“I waited too long with almost everything.”', { tr: 5, state: -2 }], ['“I worked too much.”', { tr: -2, inf: 2 }], ['“I let you in.”', { tr: -3, army: 2 }]]],
    ['What does bread cost?', [['“Too much. I asked this morning.”', { tr: 4, work: 3, money: -2 }], ['“Less than in other countries.”', { money: 2, tr: -1 }], ['“I have people for that.”', { tr: -5, state: 2 }]]],
    ['Are you afraid of anyone?', [['“Of being wrong, mostly.”', { tr: 4, wo: 2, army: -1 }], ['“Of my cook.”', { inf: 4 }], ['“They should answer that one.”', { army: 4, wo: -4 }]]],
    ['When will life get easier?', [['“Slowly. I won’t lie to you.”', { tr: 4, sta: -1 }], ['“Soon. You have my word.”', { sta: 3 }, 'calm'], ['“When everyone works harder.”', { money: 4, work: -5 }]]],
    ['Will you start a war?', [['“No. You have my word, whatever they shout.”', { wo: 6, army: -4 }, 'again'], ['“We hope for peace.”', { wo: 2 }], ['“If I do, you will read it first.”', { inf: 3, wo: -4 }]]]] };
G.pq = (() => {
const { N, clamp, isP, powers, alive, boss, the, The, atWar } = G, K = PRESS, S = () => G.S, me = () => G.S.me, GR = ['army', 'money', 'work', 'faith', 'state'];
const rnd = () => { const g = X(); g.sd = (g.sd + 0x6D2B79F5) | 0; let t = Math.imul(g.sd ^ g.sd >>> 15, 1 | g.sd); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// w: the decision they want to ask about { k, b, d }. l: day of the last time. c: of the last invitation. p: promises [{ k, b, d, e }]. o: what you said, newest first [{ k, b, d, a: [[question, answer]], n: promises kept or broken }]
const X = () => { const s = S(); return s.pq ||= { n: s.me, sd: ((s.seed || 1) * 83 + 17) | 0, w: null, l: s.day - K.gap + 60, c: -9999, p: [], o: [] }; }, has = () => S() && S().pq;
const old = () => G.cy() < 1500, law = () => N(me()).law ? N(me()).law.press : 1, bn = b => b && N(b) ? the(b) : 'the neighbor', put = (t, b) => t.replace(/\{b\}/g, bn(b)).replace(/\{B\}/g, bn(b)[0].toUpperCase() + bn(b).slice(1)), met = p => !G.fg || G.fg.met(p);
const others = b => powers().filter(p => p != me() && p != b && alive(p) && met(p));
const real = e => { const o = {}; for (const q in e) { const v = /^(tr|sta)$/.test(q) ? Math.round(e[q] * K.home[law()]) || Math.sign(e[q]) : e[q]; o[q] = v; } return o; };
const apply = (e, b) => { const n = N(me()); for (const q in e) { const v = e[q]; if (q == 'tr') { const p = G.pp && G.pp.P(me()); if (p) p.tr = clamp(p.tr + v, 0, 100); } else if (q == 'sta') n.sta = clamp(n.sta + v, 5, 100); else if (q == 'inf') n.inf = clamp(n.inf + v, 0, 150); else if (q == 'ab') { if (b && isP(b) && alive(b)) G.addOp(b, me(), v); } else if (q == 'wo') for (const p of others(b)) G.addOp(p, me(), v); else if (G.fc) G.fc.move(me(), q, v); } if (G.fc && GR.some(g => e[g])) G.fc.touch(); };
const name = (q, b) => q == 'tr' ? 'Trust in you' : q == 'sta' ? 'Stability' : q == 'inf' ? 'Influence' : q == 'wo' ? 'Other powers' : q == 'ab' ? G.nm(b) : G.fc ? G.fc.name(q) : q, rows = (e, b) => Object.entries(e).filter(([q]) => q != 'ab' || b && isP(b)).map(([q, v]) => [name(q, b), `${v > 0 ? '+' : '−'}${Math.abs(v)}`, v > 0]), line = (e, b) => rows(e, b).map(([t, v]) => `${t} ${v}`).join(', ') + '.';
// In the old ages a game day is about a month, so a promise names its date there.
const quick = () => !!G.rate && G.rate() > 1.5, NUMB = { 1: 'a year', 3: 'three years', 5: 'five years' }, pt = p => { const y = PROMISE[p.k].y, d = quick() && G.dateText(p.e || S().day + y * 365); return put(PROMISE[p.k].t, p.b).replace('{within}', d ? `by ${d}` : `within ${NUMB[y]}`).replace('{long}', d ? `until ${d}` : `for ${NUMB[y]}`).replace('{then}', d ? `by ${d}` : `${NUMB[y]} from now`); }, left = p => Math.max(0, p.e - S().day);

// ---------- what they want to know about ----------
const big = { war: 3, hit: 3, land: 2, gov: 3, peace: 2, mercy: 2, stern: 2 }, note = (k, b) => { const x = X(), w = x.w; if (!isP(me()) || w && S().day - w.d < K.fresh && big[w.k] > big[k]) return; x.w = { k, b: b || '', d: S().day }; };
{ const d0 = G.declare; G.declare = (a, b, ...o) => { const was = S() && !atWar(a, b); d0(a, b, ...o); if (!was || !atWar(a, b)) return; if (a == me()) { test('again'); note('war', b); } else if (b == me()) note('hit', a); }; }
{ const f = G.onStory; G.onStory = t => { f && f(t); if (!S() || !N(me())) return; const m = The(me()), o = () => Object.keys(S().n).filter(c => c != me() && N(c) && t.includes(the(c))).sort((a, b) => the(b).length - the(a).length)[0]; if (/ annexed | stripped /.test(t) && t.startsWith(m + ' ')) { const b = o(); if (b) { test('land', b); note('land', b); } } else if (/ made peace/.test(t) && t.toLowerCase().includes(the(me()).toLowerCase())) { const b = o(); if (b && isP(b)) note('peace', b); } }; }
{ const g0 = G.pol.setGov; G.pol.setGov = (n, g, ...o) => { const was = N(n) && G.pol.gov(n); g0(n, g, ...o); if (S() && n == me() && was != G.pol.gov(n) && !/election/.test(o[0] || '')) note('gov'); }; }

// ---------- three questions ----------
const start = (k, b) => { const x = X(), l = ASKED[k].map((_, i) => i).filter(i => k == 'talk' || k == 'gov' || !/\{[bB]\}/.test(JSON.stringify(ASKED[k][i])) || b), q = []; while (q.length < 3 && l.length) q.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); if (k != 'talk') { x.w = null; x.l = S().day; } x.o.unshift({ k, b, d: S().day, a: [], n: 0 }); if (x.o.length > K.keep) x.o.length = K.keep; next({ k, b, q, i: 0 }); }, next = c => G.stop({ k: 'event', id: 'pq_ask', c });
const say = { war: 'You are at war with {b}.', hit: '{B} has attacked you.', peace: 'There is peace with {b}.', land: 'You have taken {b}.', gov: 'There is a new government.', mercy: 'The rebels are free.', stern: 'The rebels have been dealt with.', talk: 'You asked them in, so they came.' };
const over = ['Nobody is left in the room', 'The chairs are empty.', [['Carry on', 'Nothing changes.']]], Q = c => c && ASKED[c.k] && ASKED[c.k][c.q && c.q[c.i]];
const EV = { ask: { show: c => { const q = Q(c); if (!q || !isP(me())) return over; const w = old() ? ['The square wants answers', 'People stand in front of your door.', 'Somebody shouts'] : law() == 2 ? ['Foreign reporters ask', 'Your own papers ask nothing. The foreign ones do.', 'A hand goes up'] : ['Questions from the press', 'The room is full, and nobody is smiling.', 'A hand goes up'];
    return [`${w[0]}, ${c.i + 1} of ${c.q.length}`, `${c.i ? `${w[2]}:` : `${put(say[c.k], c.b)} ${w[1]} ${w[2]}:`} “${put(q[0], c.b)}”`, [...q[1].map(([t, e, p]) => [put(t, c.b), `${line(real(e), c.b)}${p ? ` A promise: ${low(pt({ k: p, b: c.b }))}.` : ''}`]), ...(c.i ? [] : [['Turn around and leave', `Trust in you ${K.leave < 0 ? '−' : '+'}${Math.abs(K.leave)}. No questions, no promises.`]])]]; },
  do: (n, c, i) => { const q = Q(c), x = X(), o = x.o[0]; if (!q) return ''; if (i > 2) { apply({ tr: K.leave }); if (o) o.a.push([put(q[0], c.b), 'You left.']); return 'The door closes. Everybody writes down the sound of it.'; } const [t, e, p] = q[1][i]; apply(real(e), c.b); if (o) o.a.push([put(q[0], c.b), put(t, c.b)]); if (p) promise(p, c.b); if (c.i + 1 < c.q.length) next({ ...c, i: c.i + 1 }); return ''; } } };
const low = t => /^You/.test(t) || /^(The|A) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
if (G.cw) G.cw.reg('pq_', EV);
const whyCall = () => !isP(me()) || boss(me()) ? 'You answer to another power' : S().day < X().c + K.call ? `Again from ${G.dateText(X().c + K.call)}` : N(me()).inf < K.callCost ? `Needs ${K.callCost} influence` : '', call = () => { if (whyCall()) return false; N(me()).inf -= K.callCost; X().c = S().day; start('talk', ''); return true; };

// ---------- promises ----------
const promise = (k, b) => { const x = X(), e = S().day + Math.round(PROMISE[k].y * 365), p = x.p.find(p => p.k == k && p.b == (k == 'again' || k == 'calm' ? '' : b)); if (p) p.e = Math.max(p.e, e); else x.p.push({ k, b: k == 'again' || k == 'calm' ? '' : b, d: S().day, e }); };
const end = (p, good) => { const x = X(); x.p = x.p.filter(q => q != p); apply(good ? K.kept : K.broke, ''); const o = x.o.find(o => o.d <= p.d + 1); if (o) o.n += good ? 1 : -1; const t = `${good ? 'You kept your word' : 'You broke your word'}: “${pt(p)}.” ${good ? 'Somebody had written it down, and is a little disappointed.' : 'Somebody had written it down, with the date.'}`; G.news(t, good ? 'good' : 'bad', [me()]); };
const test = (k, b) => { if (!has()) return; for (const p of X().p.slice()) if (p.k == k && (!p.b || p.b == b)) end(p, false); };
const month = () => { const x = X(), d = S().day; if (x.m == d) return; x.m = d; if (x.n != me()) { x.n = me(); x.p = []; x.w = null; } if (!isP(me()) || !alive(me())) return;
  for (const p of x.p.slice()) { if (p.k == 'short' && !(p.b && alive(p.b) && atWar(me(), p.b))) end(p, true); else if (d >= p.e) end(p, p.k == 'calm' ? N(me()).sta >= 60 : p.k != 'short'); }
  if (x.w && d - x.w.d > K.fresh) x.w = null; if (!x.w || d < x.l + K.gap || boss(me()) || S().over || !G.cw || S().q.length > 4 || G.cw.war(me())) return; start(x.w.k, x.w.b); };
if (G.gl) { const t0 = G.gl.month; G.gl.month = () => { t0(); if (!S().over) month(); }; }
(G.advice ||= []).push(['press', n => { if (n != me() || !has()) return; const p = X().p.find(p => p.k == 'short' && left(p) < 120 || p.k == 'calm' && left(p) < 180 && N(n).sta < 60); return p && [{ k: 'bad', w: 36, t: 'Your promise runs out soon', d: `“${pt(p)}.” ${left(p)} days are left. A broken word costs you trust at home and abroad.`, a: 'press', b: 'The press' }]; }]);
return { X, K, EV, note, start, call, whyCall, promise, pt, left, rows, line, real, apply, test, month, old, law, quick };
})();
