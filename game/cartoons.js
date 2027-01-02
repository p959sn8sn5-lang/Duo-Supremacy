// Cartoons of the player's ruler in the newspapers, at home and abroad, with a wink or with anger, depending on what happened (G.tn, saved in S.tn). Rules and words only, the drawings are in cmdcartoons.js.
// A cartoon appears for every front page the player is part of, and now and then for how things are at home. The ruler is the invented one of the game, never a real person. Nothing stops the game. Small effects only. Own dice. Loads after bosses.js and book.js. Old saves start with an empty wall.
'use strict';
globalThis.CARTOONS = { keep: 24, every: 300, odds: .16, laughGap: 90, laughTr: 5, laughInf: 2, banInf: 4, banTr: -7, banSta: 1, sulk: -4, sulkSta: 1 }; // laugh: trust in you and influence for a ruler who can laugh. ban: influence it costs, trust lost. sulk: opinion of the country you complain to
// w: lines with a wink, a: angry ones. {m} the player's country, {b} the other one, {r} the ruler, {p} the other person
globalThis.TOONS = {
  ride: { w: ['“Hold my crown. I’ll be back before the soup is cold.”', '“Forward! And could somebody push?”'], a: ['“It is only a small war. I have had bigger ones for breakfast.”', 'The horse never leaves the room. The soldiers do.'] },
  boot: { w: ['“Nobody is home! Please come back with a letter.”', '“Did anyone order {b}?”'], a: ['“I had a lock. I was going to buy a door.”', 'They knocked. Nobody had thought of a lock.'] },
  snip: { w: ['“I only wanted to see if the scissors work.”', '“It was a very long treaty. Now it is two short ones.”'], a: ['“My word is my word. It is not yours.”', 'Signed on Monday. Cut on Friday.'] },
  feast: { w: ['“Just a slice. I am on a diet.”', '“It tastes a little of {b}.”'], a: ['“I never start a second country before I finish the first.”', 'The guest eats the table as well.'] },
  flag: { w: ['“It isn’t white. It is a very light flag.”', '“We are not giving up. We are airing the sheets.”'], a: ['“I had a plan. It was in the other coat.”', 'The handkerchief was the last thing in the cupboard.'] },
  shake: { w: ['“After you.” “No, no. After you.”', '“Shall we count our fingers afterwards?”'], a: ['“Trust me,” they both say.', 'Two hands shake. Two hands hold something else.'] },
  fly: { w: ['“From up here, nobody is angry with me.”', '“Tell them I am working.”'], a: ['“Bread? I can’t see any problem with bread from here.”', 'Everyone pays. One person gets to ride.'] },
  move: { w: ['“New paint. The cracks stay, they hold the wall up.”', '“What color are we today?”'], a: ['“It is a completely different house,” says the painter.', 'The sign is new. The cellar isn’t.'] },
  curtain: { w: ['“There is no one behind this curtain.”', '“A treaty? I am a lamp.”'], a: ['The shoes are honest. The rest is {m}.', '“I know nothing, and I can prove it in writing.”'] },
  bath: { w: ['“The enemy has sunk my duck.”', '“Admiral! More foam on the left!”'], a: ['“We rule the waves,” says the bathtub.', 'The fleet is in perfect order, as far as the soap reaches.'] },
  rope: { w: ['“I can hold this all winter.”', '“You let go first.”'], a: ['Between the two of them: everyone else.', '“I am not pulling. I am leaning.”'] },
  saw: { w: ['“This chair has always been like that.”', '“Does anyone else hear a saw?”'], a: ['“The people love me. They are even working on my chair.”', 'One leg for bread, one for rent. Two to go.'] },
  purse: { w: ['“I had it a moment ago.”', '“Has anyone looked under the army?”'], a: ['“There is no money. I asked myself twice.”', 'First the coins went, then the pocket.'] },
  nap: { w: ['“Wake me if anything happens.” Nothing does.', 'The cannon is loaded with kittens.'], a: ['“I am thinking,” says {r}, and snores.', 'The guns are quiet. So is the government.'] },
  strings: { w: ['“I move my arms all by myself. Look!”', '“A little to the left,” says {p}.'], a: ['{p} speaks. {r} opens the mouth.', 'Who rules {m}? Follow the strings.'] } };
// Which drawing belongs to a front page: [when the player did it, when it was done to the player]
globalThis.TOONOF = { war: ['ride', 'boot'], betray: ['snip', 'boot'], fall: ['flag', 'feast'], small: ['flag', 'feast'], peace: ['shake', 'shake'], moon: ['fly', ''], proj: ['fly', ''], bomb: ['ride', ''], gov: ['move', ''], vote: ['move', ''], join: ['feast', 'feast'], leak: ['curtain', 'curtain'], sea: ['bath', 'bath'], cold: ['rope', 'rope'], alone: ['curtain', ''], free: ['', 'saw'] };
G.tn = (() => {
const { N, clamp, sum, isP, powers, alive, the, The } = G, K = CARTOONS, S = () => G.S, me = () => G.S.me;
const rnd = () => { const g = X(); g.sd = (g.sd + 0x6D2B79F5) | 0; let t = Math.imul(g.sd ^ g.sd >>> 15, 1 | g.sd); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const trust = v => { const q = G.pp && G.pp.P(me()); if (q) q.tr = clamp(q.tr + v, 0, 100); }, inf = v => { const n = N(me()); n.inf = clamp(n.inf + v, 0, 150); }, sta = v => { const n = N(me()); n.sta = clamp(n.sta + v, 5, 100); }, press = () => N(me()).law ? N(me()).law.press : 1, met = p => !G.fg || G.fg.met(p);
// c: [{ i: number, d: day, n: whose paper, k: drawing, b: the other country, a: 1 angry, x: which line, r: the ruler as drawn, q: the other ruler, z: your answer }], newest first. l: day of the last laugh, t: day of the last one about home
const X = () => { const s = S(); return s.tn ||= { sd: ((s.seed || 1) * 59 + 41) | 0, c: [], i: 0, l: -9999, t: s.day - 200, v: 0 }; }, wall = () => S() && S().tn ? S().tn.c : [], get = i => wall().find(c => c.i == i);
const who = n => { const r = G.ru && G.ru.of(n); return r ? { n: r.n, s: r.s, f: r.f, b: r.b, l: r.l } : null; };
const add = (n, k, b, a, q) => { const x = X(), r = who(me()); if (k == 'fly' && old(S().day)) k = 'move'; if (!r || !TOONS[k]) return null; const c = { i: ++x.i, d: S().day, n, k, b: b || '', a: a ? 1 : 0, x: Math.floor(rnd() * 2), g: G.pol.gov(me()), r }; q ||= b && isP(b) ? who(b) : null; if (q) c.q = { n: q.nm || q.n, s: q.s, f: q.f, b: q.b, l: q.l }; x.c.unshift(c); if (x.c.length > K.keep) x.c.length = K.keep; return c; };
// How your own papers see it: a silent press is always kind, a free one follows the mood of the country. Whoever owns the news has a say.
const home = bad => { const p = press(); if (p == 2) return false; const o = G.bo && S().bo ? G.bo.good('news') ? -18 : G.bo.bad('news') ? 25 : 0 : 0, t = G.pp ? G.pp.trust(me()) : 50; return rnd() * 100 < 50 - t * .55 + (55 - N(me()).sta) * .4 + (bad ? 22 : 0) + o + (p == 1 ? -15 : 8); };
// The foreign paper that cares most: the other side first, then whoever loves or hates the player most.
const abroad = b => { if (b && isP(b) && b != me() && alive(b) && met(b)) return b; const l = powers().filter(p => p != me() && alive(p) && met(p)).sort((p, q) => Math.abs(G.op(q, me())) - Math.abs(G.op(p, me()))); return l.length ? l[Math.floor(rnd() * Math.min(3, l.length))] : ''; };
const BAD = /flag|saw|purse|boot|snip|strings/, event = (k, b) => { const o = [add(me(), k, b, home(BAD.test(k)))], p = abroad(b); if (p && k != 'purse' && k != 'saw') o.push(add(p, k, b, G.op(p, me()) < (p == b && /ride|snip|feast/.test(k) ? 60 : 5) || G.atWar(p, me()))); return o; };
// Every front page with the player on it gets its cartoon.
const seen = p => { const o = TOONOF[p[1]]; if (!o || p[2] != me() && p[3] != me()) return; const k = p[2] == me() ? o[0] : o[1], b = p[2] == me() ? p[3] : p[2]; if (k) event(k, b && N(b) ? b : ''); };
{ const f = G.onStory; G.onStory = t => { const h = S() && S().hb && S().hb.p, n = h && h[h.length - 1]; f && f(t); const q = S() && S().hb && S().hb.p, l = q && q[q.length - 1]; if (l && l != n && l[0] == S().day && N(me())) seen(l); }; }
// How things are at home, when nothing louder happens.
const state = () => { const n = me(), o = []; if (N(n).sta < 32) o.push('saw'); if (G.ec && G.ec.on !== 0 && G.ec.K(n) && G.ec.debt(n) > .9) o.push('purse'); if (G.atPeace(n) && N(n).sta > 62 && !S().war.some(w => S().day - w.d < 700 && (w.a == n || w.b == n))) o.push('nap'); const b = G.bo && S().bo && S().bo.n == n && G.bo.KK.find(k => G.bo.bad(k) || S().day - G.bo.of(k).d < 200); if (b) o.push('strings:' + b); return o; };
const month = () => { const x = X(), d = S().day; if (x.k == d) return; x.k = d; if (!isP(me()) || !alive(me()) || d < x.t + K.every || rnd() > K.odds) return; const l = state().filter(k => k != x.h); if (!l.length) return; const k = l[Math.floor(rnd() * l.length)]; x.t = d; x.h = k; const [a, b] = k.split(':'); if (b) add(me(), a, '', home(true), G.bo.of(b)); else event(a, ''); };
if (G.gl) { const t0 = G.gl.month; G.gl.month = () => { t0(); if (!S().over) month(); }; }

// ---------- words ----------
const PAPERS = ['Morning Post', 'Lantern', 'Evening Bell', 'Observer'], WALLS = ['behind the bakery', 'by the well', 'at the market', 'on the bathhouse'], mine = c => c.n == me(), old = d => (G.off ? G.cy() - (S().day - d) / 365.25 * (G.rate ? G.rate() / 12 : 1) : 1900) < 1500;
const place = c => old(c.d) ? `${mine(c) ? 'At home' : The(c.n)}, ${WALLS[c.i % 4]}` : `${mine(c) ? 'At home' : The(c.n)}, “${PAPERS[c.i % 4]}”`, line = c => { const t = TOONS[c.k][c.a ? 'a' : 'w'], o = { m: the(me()), b: c.b && N(c.b) ? the(c.b) : 'the neighbor', r: c.r.n, p: c.q ? c.q.n : 'somebody' }, s = (c.k == 'nap' && !c.a && c.x && old(c.d) ? 'The shield is full of kittens.' : t[c.x % t.length]).replace(/\{(\w)\}/g, (_, k) => o[k]); return s[0].toUpperCase() + s.slice(1); };
// ---------- your answer ----------
const isNew = () => !!S() && !!S().tn && wall().some(c => c.i > S().tn.v), look = () => { const x = X(); x.v = x.i; };
const whyLaugh = c => !c || c.z ? 'You have answered already' : S().day < X().l + K.laughGap ? `Nobody laughs every day. Again from ${G.dateText(X().l + K.laughGap)}` : '', laugh = c => { if (whyLaugh(c)) return false; c.z = 'l'; X().l = S().day; trust(K.laughTr); inf(K.laughInf); return true; };
const whyBan = c => !c || c.z ? 'You have answered already' : !mine(c) ? 'It is not your paper' : press() == 0 ? 'The press is free here' : N(me()).inf < K.banInf ? `Needs ${K.banInf} influence` : '', ban = c => { if (whyBan(c)) return false; c.z = 'b'; inf(-K.banInf); trust(K.banTr); sta(K.banSta); const p = abroad(''); if (p) { const o = add(p, c.k, c.b, 1, c.q); if (o) o.x = c.x; } return true; };
const whySulk = c => !c || c.z ? 'You have answered already' : mine(c) ? 'You can’t complain to yourself' : !alive(c.n) ? 'The paper is gone' : '', sulk = c => { if (whySulk(c)) return false; c.z = 's'; G.addOp(c.n, me(), K.sulk); sta(K.sulkSta); return true; };
return { X, K, wall, get, add, event, seen, state, month, place, line, mine, old, home, abroad, isNew, look, whyLaugh, laugh, whyBan, ban, whySulk, sulk };
})();
