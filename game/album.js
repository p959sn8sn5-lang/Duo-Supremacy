// The capital album: remembers what the capital looked like in every age, in a few words. albumview.js makes the pictures.
/* Load after warbook.js, before book.js. Everything is in S.ab, old saves begin with the day they are opened. It changes no rule.
   S.ab = { n: last page year reached, hit: day of the last picture of ruins, p: pages }. A page: [day, region, industry, nations flag over it, regions ruled, ruler, damage 0 to 1 (0 left out as 0), number of wonders there, why: 0 a new age, 1 ruins, 2 lost, 3 won back]. About 60 signs each, never more than `most`. */
'use strict';
globalThis.ALBUM = { most: 32, years: [-250, -100, 50, 250, 480, 700, 900, 1100, 1300, 1440, 1550, 1650, 1750, 1830, 1880, 1914, 1945, 1965, 1985, 2005, 2025, 2045, 2065, 2085, 2120, 2160, 2220, 2300], ruins: .4, gap: 1800 }; // a picture is taken when the calendar passes one of these years. ruins: damage that is worth a picture. gap: days between two such pictures
G.ab = (() => {
const S = () => G.S, me = () => G.S.me, K = ALBUM, { nm, the, rn } = G, r1 = v => Math.round(v * 10) / 10;
const cap = () => { const s = S(), p = POWERS[me()], id = p && p.cap; return id && s.r[id] ? id : s.n[me()] && s.n[me()].mus || G.regs(me())[0] || null; };
const wonders = id => S().gl && S().gl.w && globalThis.WONDERS ? Object.keys(WONDERS).filter(k => S().gl.w[k] && S().gl.w[k].id == id) : [];
const look = (why = 0) => { const s = S(), id = cap(); if (!id) return null; let who = ''; try { who = G.ru.full(me()) || ''; } catch {} return [s.day, id, r1(s.r[id].ind), s.r[id].c, G.regs(me()).length, who, G.lm ? Math.round(G.lm.dmg(id) * 100) / 100 : 0, wonders(id).length, why]; };
const reached = () => K.years.filter(y => y <= G.cy()).length, X = () => S().ab ||= { n: reached(), hit: -9e9, p: [look()].filter(Boolean) }, has = () => !!(S() && S().ab);
const add = (why, text) => { const x = X(), p = look(why); if (!p) return; const l = x.p[x.p.length - 1]; if (l && l[0] == p[0]) { if (why) x.p[x.p.length - 1] = p; } else x.p.push(p); if (x.p.length > K.most) { let i = x.p.findIndex((q, i) => i && i < x.p.length - 3 && q[8]), v = 1e9; if (i < 0) for (let j = 1; j < x.p.length - 1; j++) { const w = G.cy(x.p[j + 1][0]) - G.cy(x.p[j - 1][0]); if (w < v) v = w, i = j; } x.p.splice(i, 1); } if (text) G.news(text, '', [me()]); };
const tick = () => { if (S().over || !G.alive(me())) return; const x = X(), n = reached(), id = cap(); if (!id) return;
  if (n > x.n) { x.n = n; add(0, `A new picture of ${rn(id)} goes into the album of your capital.`); return; } const l = x.p[x.p.length - 1], c = S().r[id].c;
  if (l && l[1] == id && l[3] != c && (l[3] == me() || c == me()) && !S().bat[id]) return add(c == me() ? 3 : 2);
  if (G.lm && G.lm.dmg(id) > K.ruins && S().day - x.hit > K.gap && !S().bat[id]) { x.hit = S().day; add(1); } };
const tick0 = G.su.tick; G.su.tick = () => { tick0(); tick(); };
const pages = () => (has() ? X().p : []).map(a => ({ d: a[0], r: a[1], i: a[2], c: a[3], n: a[4], who: a[5], dmg: a[6], w: a[7], why: a[8] })), now = () => { const a = look(); return a ? { d: a[0], r: a[1], i: a[2], c: a[3], n: a[4], who: a[5], dmg: a[6], w: a[7], why: 0, now: 1 } : null; };
// What changed since the page before, in one sentence.
const since = (p, q) => { if (p.why == 1) return 'Half the streets are gone. The album keeps this page too.'; if (p.why == 2) return `The flag of ${the(p.c)} hangs over it.`; if (p.why == 3) return 'Yours again. People are looking for their front doors.'; if (!q) return 'The first page.'; const k = p.i / Math.max(.5, q.i); return p.c != q.c ? 'Another flag hangs over it.' : k > 3 ? 'You would not find your way around any more.' : k > 1.5 ? 'It has grown well past its old edge.' : k > 1.05 ? 'A few new streets, and the old ones are paved.' : k > .85 ? 'Much as it was. The cats are different.' : 'It is smaller than it used to be.'; };
(G.pages ||= []).push({ g: 'Nation', t: 'Capital album', a: 'ab', w: 'capital city pictures photographs history ages changed album then and now', on: () => true });
return { X, has, cap, look, tick, pages, now, since };
})();
