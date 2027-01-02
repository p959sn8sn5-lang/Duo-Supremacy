// Small shared tools for the world and ages parts: outbreaks (ill.js), voyages and ruins (finds.js), ice and sea floor (ice.js), thinking machines (minds.js), space junk (junk.js) and heirlooms (heirs.js).
// Rules only. Loads after people.js and before book.js. Each part keeps its own dice, so the rest of a game plays out as before.
'use strict';
G.ak = (() => {
const { N, clamp, sum, isP, powers, alive, boss, atWar } = G, S = () => G.S, me = () => G.S.me, POL = G.pol;
const dice = get => () => { const g = get(); g.sd = (g.sd + 0x6D2B79F5) | 0; let t = Math.imul(g.sd ^ g.sd >>> 15, 1 | g.sd); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; }, seed = () => (S().seed0 || S().seed || 1) | 0;
const inf = (n, v) => { N(n).inf = clamp(N(n).inf + v, 0, 150); }, sta = (n, v) => { N(n).sta = clamp(N(n).sta + v, 5, 100); }, pts = (n, v) => { S().sm.p[n] = (S().sm.p[n] || 0) + v; };
const like = (a, b, v) => { if (a == b || !alive(a) || !alive(b)) return; if (isP(a)) { G.addOp(a, b, v); if (isP(b)) N(a).base[b] = clamp((N(a).base[b] || 0) + v * .35, -90, 90); } else if (isP(b)) G.mn.warm(a, b, v, 80); }, all = (n, v) => { for (const p of powers()) if (p != n && !atWar(p, n)) like(p, n, v); };
// Research under way jumps ahead by this share.
const think = (n, v) => { const q = G.te.k(n); if (!q) return; q.pg ||= {}; for (const id of q.go) q.pg[id] = Math.min(.97, (q.pg[id] || 0) + v); };
const deed = (n, v, kind, t) => { if (G.gl && G.gl.deed) G.gl.deed(n, v, kind, t); }, tell = (t, k = '', who = [me()]) => { if (who.includes(me())) G.news(t, k, who); };
// A card, but never on top of others: false when somebody is already being asked.
const idle = () => !S().over && S().q.length < 2, ask = (id, c = {}) => G.stop({ k: 'event', id, c });
// What a part gives a country, as shares that are added up. k: prod, men, infl, lab
const FX = { prod: [], men: [], infl: [], lab: [], mood: [] }, fx = (n, k) => { let v = 0; if (S() && isP(n)) for (const f of FX[k]) v += f(n) || 0; return v; };
const prod0 = POL.prod, men0 = POL.men, infl0 = POL.infl, lab0 = G.bl.lab, mood0 = G.pp && G.pp.mood; POL.prod = n => prod0(n) * (1 + fx(n, 'prod')); POL.men = n => men0(n) * (1 + fx(n, 'men')); POL.infl = n => infl0(n) * (1 + fx(n, 'infl')); G.bl.lab = n => lab0(n) * (1 + fx(n, 'lab'));
if (mood0) G.pp.mood = n => { const a = mood0(n); if (S() && isP(n)) for (const f of FX.mood) a.push(...f(n).filter(x => x && x[0])); return a; };
// Time. Short challenge games stay as they are.
const days = [], months = []; if (G.gl) { const t0 = G.gl.tick, m0 = G.gl.month; G.gl.tick = () => { t0(); if (!S().over && !S().ch) for (const f of days) f(); }; G.gl.month = () => { m0(); if (!S().over && !S().ch) for (const f of months) if (!S().over) f(); }; }
// An invented person from a country.
const person = (n, rnd) => { const p = G.ru.PEOPLE[G.ru.WHO[n]] || G.ru.PEOPLE.en, pick = a => a[Math.floor(rnd() * a.length)], f = rnd() < .45; let l = pick(p.l); if (f && p.fem) l = p.fem(l); const a = pick(f ? p.f : p.m); return (p.first ? l + ' ' + a : a + ' ' + l).replace(/-/g, ' '); };
const many = (n, w, p = w + 's') => `${n} ${n == 1 ? w : p}`, span = d => { const m = Math.max(1, Math.round(d / 30.4)); return m < 22 ? many(m, 'month') : many(Math.round(m / 12), 'year'); }, low = t => t[0].toLowerCase() + t.slice(1), up = t => t[0].toUpperCase() + t.slice(1), pc = v => Math.round(v * 100);
return { dice, hash, seed, inf, sta, pts, like, all, think, deed, tell, idle, ask, FX, fx, days, months, person, many, span, low, up, pc };
})();
