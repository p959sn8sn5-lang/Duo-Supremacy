// Heirlooms: keep one treasure from a finished campaign and take it into the next one, with a small gift from the past (G.hl, in a game: S.hl). The chest is on the device ('duo-heirs'), see heirview.js.
'use strict';
// t: name. of: what to say about where it comes from. d: the gift. k, v: what it gives for the first `HEIR.years` years, at: once at the start
globalThis.HEIR = { years: 5, max: 12 };
globalThis.HEIRS = {
  sword: { t: 'The old sword', d: '5% more recruits for 5 years.', k: 'men', v: .05, ok: w => w.war, s: 'won wars with it' },
  crown: { t: 'The travelling crown', d: '5 more stability for 5 years.', k: 'sta', v: 5, ok: w => w.y >= 20, s: 'it passed from head to head' },
  book: { t: 'The worn notebook', d: '4% faster research for 5 years.', k: 'lab', v: .04, ok: w => w.tech, s: 'the margins are full of better ideas' },
  coin: { t: 'The lucky coin', d: '20 influence at the start.', at: n => G.ak.inf(n, 20), ok: () => 1, s: 'it always lands on its edge' },
  compass: { t: 'The brass compass', d: '15 influence at the start, for a first voyage.', at: n => G.ak.inf(n, 15), ok: w => w.trip, s: 'it has been further than you' },
  stone: { t: 'A stone from the Moon', d: '3% faster research and 10 influence.', k: 'lab', v: .03, at: n => G.ak.inf(n, 10), ok: w => w.moon, s: 'it is lighter than it looks' },
  wreath: { t: 'The olive wreath', d: 'Every power likes you a little more from the first day.', at: n => G.ak.all(n, 6), ok: w => w.pol, s: 'it has never dried out' },
  panel: { t: 'A shard of the sphere', d: '4% more industry for 5 years. It is always warm.', k: 'prod', v: .04, ok: w => w.sun, s: 'a piece of the thing that caught the sun' },
  key: { t: 'The key to the city', d: '3% more industry for 5 years.', k: 'prod', v: .03, ok: w => w.conq, s: 'nobody remembers which city' },
  tile: { t: 'A tile from the old halls', d: '5% more influence for 5 years.', k: 'infl', v: .05, ok: w => w.ruin, s: 'somebody restored the place it comes from' },
  plank: { t: 'A plank from the last ship', d: '8 more stability for 5 years. People know how it ends now.', k: 'sta', v: 8, ok: w => w.fell, s: 'it is all that was left' } };
G.hl = (() => {
const S = () => G.S, me = () => G.S.me, A = G.ak;
// What happened in this campaign
const facts = () => { const s = S(), n = me(), o = s.over || {}, w = !!o.win; return { y: (s.day - (G.t0 || 0)) / 365, war: (s.story || []).some(e => /surrender|annex|defeat|conquer/i.test(e.t)), tech: G.te.k(n) ? Object.keys(G.te.k(n).done).length >= 40 : false, trip: !!(s.fi && s.fi.log.some(x => x.k != 'lost')), moon: !!(G.te.k(n) && G.te.k(n).pj >= 2), pol: w && !!o.pol, sun: w && !!o.tech, conq: w && !o.pol && !o.tech, ruin: !!(G.fi && G.fi.held(n)), fell: !!s.over && !w && !o.pol && !o.tech }; };
// Up to three to choose from: the rarest first, always the same for one campaign.
const RARE = ['panel', 'wreath', 'key', 'plank', 'stone', 'tile', 'compass', 'crown', 'book', 'sword', 'coin'], offers = () => { const w = facts(); return RARE.filter(k => HEIRS[k].ok(w)).slice(0, 3); };
const apply = h => { if (!h || !HEIRS[h.k] || S().hl) return false; S().hl = { k: h.k, from: h.from, y: h.y, u: S().day + HEIR.years * 365 }; const H = HEIRS[h.k]; if (H.at) H.at(me()); G.story(`An heirloom came along: ${A.low(H.t)}, from ${h.from}.`); return true; };
const fx = (n, k) => { const h = S() && S().hl; return h && n == S().me && S().day < h.u && HEIRS[h.k] && HEIRS[h.k].k == k ? HEIRS[h.k].v : 0; };
for (const k of ['prod', 'men', 'infl', 'lab']) A.FX[k].push(n => fx(n, k)); A.FX.mood.push(n => [[fx(n, 'sta'), 'Your heirloom']]);
return { facts, offers, apply, fx, RARE };
})();
