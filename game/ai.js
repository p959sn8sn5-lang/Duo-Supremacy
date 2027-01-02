// How the computer powers think: what a deal is worth to them, when they attack, and how they move armies.
'use strict';
G.ai = (() => {
const { RM, PID } = G;
const S = () => G.S, me = () => S().me, N = G.N, P = n => POWERS[n], clamp = G.clamp;
const claims = (n, id) => (CLAIMS[n] || []).includes(id);
const aims = n => N(n).aims.filter(a => !a.off && G.alive(a.x));
const wants = (n, x) => aims(n).some(a => a.x == x && a.how == 'war' && G.year() > a.y - 1.3);

// ---------- what things are worth ----------
const regionValue = (n, id) => { const r = RM[id]; return 7 + S().r[id].ind * 3 + r.mp * .7 + r.oil * (G.oil(n).r < 1 || r.oil > 3 ? 5 : 2.5) + (claims(n, id) ? 24 : 0) + (r.n.some(a => S().r[a].c == n) ? 6 : 0); };
const loseValue = (n, id) => { const core = G.isCore(id, n); return regionValue(n, id) * (core ? 4 : 1.5) + (core ? 90 : 12); };
const danger = (n, x) => { // how much n fears x
  const near = G.reach(x, n) ? 1 : .35, r = G.strength(x) / (G.strength(n) + 1); return clamp(r, 0, 3) * near * (G.op(n, x) < 0 ? 1.4 : .8) * (.5 + P(x).bold) * 12; };
const warScore = (n, x) => { // above 0: n is losing to x
  const held = r => MAP.R.filter(q => S().r[q.id].o == r && S().r[q.id].c == (r == n ? x : n)).reduce((a, q) => a + q.ind + 1, 0);
  const mine = MAP.R.filter(q => S().r[q.id].o == n).reduce((a, q) => a + q.ind + 1, 1), his = MAP.R.filter(q => S().r[q.id].o == x).reduce((a, q) => a + q.ind + 1, 1);
  return (held(n) / mine - held(x) / his) * 110 + clamp(G.strength(x) / (G.strength(n) + 1) - 1, -1, 1.5) * 22; };
const foeWeight = (n, x) => { let v = 0; for (const e of G.enemies(n)) if (G.isP(e)) v += 1; return v; };

// What clause c is worth to power n. Negative is a cost. Also gives the reason, for the player to read.
const value = (n, c, d) => {
  const o = d.a == n ? d.b : d.a, mine = c.from == n, trust = G.tr(n, o) / 60;
  switch (c.k) {
    case 'land': { if (S().r[c.x].c != c.from || S().r[c.x].o != c.from) return [-999, `${G.rn(c.x)} is not theirs to give`]; return mine ? [-loseValue(n, c.x), `${G.rn(c.x)} is too much to give up`] : [regionValue(n, c.x), `they want ${G.rn(c.x)}`]; }
    case 'prom': {
      const own = S().r[c.x].c; if (own == c.to) return [0, 'they already hold it'];
      if (mine) return [-(regionValue(n, c.x) * .45 + (claims(n, c.x) ? 15 : 0) + (G.isCore(c.x, n) ? 150 : 0)) * (.5 + P(n).honour * .5), `they want ${G.rn(c.x)} for themselves`];
      const can = own == o ? 1 : !G.reach(o, own) ? .08 : clamp(G.strength(o) / (G.strength(own) + 20), .15, 1) * (G.atWar(o, own) ? 1 : wants(o, own) || o == me() ? .7 : .4);
      let dup = 0; for (const t of S().tre) for (const e of t.cl) if (G.live(e) && e.k == 'prom' && e.x == c.x && e.to == n) dup = 1; if (dup) return [0, 'that is promised already'];
      return [regionValue(n, c.x) * .8 * can * clamp(trust, .1, 1.4), `they hope for ${G.rn(c.x)}`]; }
    case 'ind': { const sh = c.x / (G.output(n) + .1); return mine ? [-c.x * 7 * (1 + sh * 2.5), 'that is too much industry'] : [c.x * 6 * (1 + clamp(sh, 0, 1.5)), 'they can use the industry']; }
    case 'oil': { const k = G.oil(n); return mine ? [-c.x * (k.have - k.need < c.x ? 12 : 3), 'they need the oil themselves'] : [c.x * (k.r < 1 || k.have < 5 ? 7 : 1.5), 'they need oil']; }
    case 'men': { const w = x => G.atPeace(x) ? 1 : 1.7, all = G.count(n, 0) + 1, one = UNITS[0].cost * .55 * c.x; if (c.x > G.spare(c.from).n) return [-999, `${mine ? 'they' : 'you'} don’t have that many to spare`]; return mine ? [-one * 1.35 * w(n) * (1 + 2 * c.x / all), 'they need their soldiers'] : [one * w(n) * (1 + clamp(c.x / all, 0, .8)), G.atPeace(n) ? 'they can use the soldiers' : 'they need soldiers for their war']; }
    case 'pay': return c.x > G.ec.spare(c.from) + .01 ? [-999, `${mine ? 'they' : 'you'} can’t pay that much`] : [G.ec.worth(c.x, mine), mine ? 'that is too much money' : 'they can use the money'];
    case 'nap': { if (G.nap(n, o) || G.allied(n, o)) return [0, 'you have that already']; if (wants(n, o)) return [-34 + danger(n, o) * .8, 'they don’t want their hands tied']; return [3 + danger(n, o) * .7 + (wants(o, n) ? 8 : 0) + G.op(n, o) * .12, 'they would feel safer']; }
    case 'ally': {
      if (G.allied(n, o)) return [0, 'you are allies already'];
      let v = -24 + G.pol.aff(G.pol.gov(n), G.pol.gov(o)) * .5 - (n == 'USA' && !G.t0 && S().ten < 40 ? 10 : 0) + G.op(n, o) * .42 + clamp(G.strength(o) / (G.strength(n) + 1), 0, 2.5) * 9, why = 'they don’t see what an alliance brings them';
      for (const x of G.powers()) if (x != n && x != o) { const f = danger(n, x), hate = G.op(n, x); if (hate < -25 && G.op(o, x) < 5) { v += clamp(f * .5, 0, 16); } if (G.atWar(n, x)) v += G.atWar(o, x) ? 16 : 10; else if (G.atWar(o, x)) { v -= 12 + danger(n, x) * .4; why = `they don’t want your war with ${G.the(x)}`; } if (G.allied(n, x) && (G.op(x, o) < -30 || G.atWar(x, o))) { v -= 14; why = `it would upset ${G.the(x)}`; } }
      if (!G.reach(n, o) && !G.reach(o, n)) v -= 10;
      const full = x => Math.max(0, G.allies(x).filter(y => G.isP(y) && !G.boss(y) && !G.boss(x)).length - 1), crowd = full(n) * 7 + full(o) * 3; if (crowd) { v -= crowd; if (full(n) > 1) why = 'they have enough allies already'; } // without this, everyone is allied with everyone by 1940
      if (wants(n, o)) { v -= 40; why = 'they don’t see you as a friend'; } else if (G.op(n, o) < -10) why = 'they don’t like you enough';
      if (n == 'USA' && !G.t0 && S().ten < 40 && !d.sec) { v -= 200; why = 'their neutrality laws forbid an open alliance'; }
      return [v, v > 0 ? 'they want a strong friend' : why]; }
    case 'war': {
      const x = c.x; if (!G.alive(x)) return [-999, 'that country is gone'];
      if (mine) { if (G.atWar(n, x)) return [0, 'they are already at war']; if (G.canWar(n, x)) return [-999, `they can’t declare war on ${G.the(x)} now`]; if (G.allied(n, x)) return [-130, `${G.the(x)} is their ally`];
        const help = G.atWar(o, x) ? G.strength(o) * .8 : G.strength(o) * .3, r = G.side(x, n) / (G.strength(n) + help + 1); let v = -14 - 36 * clamp(r, .05, 2.5) - G.op(n, x) * .25 - (1 - P(n).bold) * 16; if (wants(n, x)) v += 34; if (!G.reach(n, x)) v -= 60; return [v, `a war with ${G.the(x)} is too risky`]; }
      if (G.atWar(o, x)) return [0, 'you are at war with them anyway'];
      if (G.allied(n, x)) return [-60, `${G.the(x)} is their ally`];
      let v = G.op(n, x) * -.22 - 2; if (G.atWar(n, x)) v += 30 + danger(n, x) * .4; else if (wants(n, x)) v += 20; return [v * clamp(trust, .2, 1.3) * clamp(G.strength(o) / (G.strength(x) + 1), .3, 1.3), G.op(n, x) < -10 ? `they would like ${G.the(x)} under attack` : `they have no quarrel with ${G.the(x)}`]; }
    case 'vote': return G.sm.worth(n, c, o);
    case 'pass': return G.wy.worth(n, c);
    case 'peace': { const s = warScore(n, o), w = S().war.find(w => (w.a == n && w.b == o) || (w.b == n && w.a == o)), mo = w ? (S().day - w.d) / 30 : 0; return [-12 + s * 1.3 + Math.min(30, mo * .9) + foeWeight(n) * 4 + (G.pp ? G.pp.wantPeace(n) : 0), s > 0 ? 'they want out of this war' : 'they think they are winning']; }
  }
  return [0, ''];
};
// How n sees the whole deal. Signs when score >= 0.
const judge = (n, d) => G.still(() => judge0(n, d)), judge0 = (n, d) => {
  const o = d.a == n ? d.b : d.a; let s = 0; const parts = [];
  const atw = G.atWar(n, o), pc = d.cl.some(c => c.k == 'peace');
  for (const c of d.cl) { const [v, why] = value(n, c, d); s += v; parts.push({ c, v, why }); }
  if (!d.cl.length) return { score: -99, parts, why: '' };
  if (atw && !pc) return { score: -99, parts, why: 'You are at war. Put peace on the table first.' };
  for (const k of ['ind', 'oil']) { const out = G.sum(d.cl.filter(c => c.k == k && c.from == o).map(c => c.x)); if (out && out - G.flow(o, k) > (k == 'ind' ? G.output(o) * .6 : G.oil(o).have - G.flow(o, k) + .01)) return { score: -60, parts, why: `You have already promised too much ${k == 'ind' ? 'industry' : 'oil'} to others.` }; }
  const gate = 2 - (G.easier || []).reduce((t, f) => t + f(n, o), 0) + clamp(-G.op(n, o) * .14, -5, 14) + clamp((50 - G.tr(n, o)) * .22, -3, 11) + ((P(o).mods || {}).trust || 0);
  s -= gate;
  const bad = parts.slice().sort((a, b) => a.v - b.v)[0], good = parts.slice().sort((a, b) => b.v - a.v)[0];
  const cap = x => x ? x[0].toUpperCase() + x.slice(1) + '.' : '';
  let why = s >= 0 ? (good.v > 0 ? cap(good.why) : '') : bad.v < 0 ? cap(bad.why) : G.tr(n, o) < 35 ? 'They don’t trust your word.' : G.op(n, o) < -15 ? 'They don’t like you, so they want more.' : 'They want a little more.';
  return { score: s, parts, why, gate };
};
// What n would like from o, best first. Used for hints and for counter-offers.
const wishes = (n, o) => {
  const w = [], R = S().r, add = (k, from, to, x) => w.push({ k, from, to, x });
  if (G.oil(n).r < 1 || (G.oil(n).have < 4 && N(n).w[1] + N(n).w[3] > 1)) { const spare = Math.floor(G.oil(o).have - G.oil(o).need); if (spare > 0) add('oil', o, n, Math.min(4, spare)); }
  for (const id of CLAIMS[n] || []) { if (R[id].c == n) continue; if (R[id].o == o && !G.isCore(id, o)) add('land', o, n, id); else if (R[id].o != o && R[id].c != o) add('prom', o, n, id); }
  for (const e of G.enemies(n)) if (G.isP(e) && !G.atWar(o, e) && !G.canWar(o, e)) add('war', o, n, e);
  for (const x of G.sm.wishes(n, o)) add('vote', o, n, x); if (G.wy) G.wy.wishes(n, o, add);
  const spare = Math.max(1, Math.round(G.output(o) * .2)); add('ind', o, n, spare); if (G.enemies(n).some(G.isP)) { const k = Math.min(3, G.spare(o).n); if (k > 0) add('men', o, n, k); } if (G.ec && (n == me() || o == me())) { const v = G.ec.spare(o); if (v > .2) add('pay', o, n, Math.round(Math.min(v, G.ec.gdp(o) * .02) * 100) / 100); }
  return w.filter(c => value(n, c, { a: n, b: o, cl: [] })[0] > 2).sort((a, b) => value(n, b, { a: n, b: o, cl: [] })[0] - value(n, a, { a: n, b: o, cl: [] })[0]);
};
// n adds the smallest thing that makes the deal acceptable. null if nothing would.
const counter = (n, d) => G.still(() => counter0(n, d)), counter0 = (n, d) => {
  const o = d.a == n ? d.b : d.a; let j = judge(n, d); if (j.score >= 0) return d.cl; if (j.score < -95) return null;
  const has = c => d.cl.some(e => e.k == c.k && e.x == c.x && e.from == c.from) || (c.k == 'ind' || c.k == 'oil' || c.k == 'men' || c.k == 'pay') && d.cl.some(e => e.k == c.k && e.from == c.from);
  const opts = wishes(n, o).filter(c => !has(c)).flatMap(c => c.k == 'ind' ? [1, 2, 3, 4, 6].filter(x => x <= G.output(o) * .45).map(x => ({ ...c, x })) : c.k == 'men' ? [1, 2, 3].filter(x => x <= c.x).map(x => ({ ...c, x })) : c.k == 'pay' ? [.25, .5, 1, 2].map(q => Math.round(c.x * q * 100) / 100).filter(x => x > 0 && x <= G.ec.spare(c.from)).map(x => ({ ...c, x })) : [c]);
  if (!G.nap(n, o) && !G.allied(n, o) && !G.atWar(n, o) && !d.cl.some(c => c.k == 'nap')) opts.push({ k: 'nap', from: o, to: n });
  const ok = opts.map(c => ({ c: [c], s: judge(n, { ...d, cl: [...d.cl, c] }).score })).filter(x => x.s >= 0).sort((a, b) => a.s - b.s);
  if (ok.length) return [...d.cl, ...ok[0].c];
  for (const a of opts) for (const b of opts) if (a.k != b.k && judge(n, { ...d, cl: [...d.cl, a, b] }).score >= 0) return [...d.cl, a, b];
  return null;
};
const score = (n, d) => judge(n, d).score;

// ---------- making offers ----------
const offer = d => { // from a to b
  if (score(d.a, d) < 0) return false;
  if (d.b == me()) { if (S().day - S().offer < (S().calm === 0 ? 75 : 150) || S().q.some(q => q.k == 'offer')) return false; S().offer = S().day; G.stop({ k: 'offer', d }); return true; }
  if (score(d.b, d) < 0) { const c = counter(d.b, d); if (!c || score(d.a, { ...d, cl: c }) < -4) return false; d = { ...d, cl: c }; }
  G.sign(d); return true;
};
const schemes = n => {
  const list = [], ps = G.powers().filter(x => x != n && !G.atWar(n, x)), y = G.year();
  const hot = aims(n).filter(a => a.how == 'war' && y > a.y - 1.1).map(a => a.x);
  // split a target with someone else who wants it, or keep a strong neighbour out
  for (const x of hot) for (const o of ps) if (o != x && !G.allied(o, x)) {
    const cl = []; if (!G.nap(n, o) && !G.allied(n, o)) cl.push({ k: 'nap', from: n, to: o });
    const bit = (CLAIMS[o] || []).find(id => S().r[id].o == x && !claims(n, id)); if (bit && !dealt(n, o, bit)) cl.push({ k: 'prom', from: n, to: o, x: bit });
    if (cl.length) list.push({ a: n, b: o, cl, sec: !!bit || G.rnd() < .5 });
    if (bit && G.isP(x) && !G.canWar(o, x)) list.push({ a: n, b: o, cl: [{ k: 'prom', from: n, to: o, x: bit }, { k: 'war', from: o, to: n, x }], sec: true });
  }
  // stand together against whoever looks dangerous
  for (const o of ps) if (!G.allied(n, o) && !wants(n, o) && !wants(o, n)) list.push({ a: n, b: o, cl: [{ k: 'ally', from: n, to: o }], sec: !G.t0 && (n == 'USA' || o == 'USA') ? S().ten < 40 : G.rnd() < .45 });
  // buy friends into a war
  for (const e of G.enemies(n)) if (G.isP(e)) for (const o of ps) if (!G.atWar(o, e) && !G.allied(o, e) && !G.canWar(o, e)) {
    const gift = (CLAIMS[o] || []).find(id => S().r[id].o == e && !dealt(n, o, id)); const cl = [{ k: 'war', from: o, to: n, x: e }]; if (gift) cl.push({ k: 'prom', from: n, to: o, x: gift }); if (G.output(n) > 6) cl.push({ k: 'ind', from: n, to: o, x: 2 }); list.push({ a: n, b: o, cl, sec: true });
  }
  // hire soldiers from someone who has time for it, at most once a year
  if (G.enemies(n).some(G.isP) && G.output(n) > 6) for (const o of ps) { const k = Math.min(3, G.spare(o).n); if (k > 0 && !G.enemies(o).some(G.isP) && !S().tre.some(t => t.d > S().day - 365 && t.cl.some(c => c.k == 'men' && c.to == n))) list.push({ a: n, b: o, cl: [{ k: 'men', from: o, to: n, x: k }, { k: 'ind', from: n, to: o, x: Math.max(1, Math.round(G.output(n) * .08)) }], sec: false }); }
  // trade industry for oil
  if (G.oil(n).r < 1 && !S().tre.some(t => t.cl.some(c => G.live(c) && c.k == 'oil' && c.to == n))) for (const o of ps) { const sp = Math.floor(G.oil(o).have - G.oil(o).need); if (sp > 1) list.push({ a: n, b: o, cl: [{ k: 'oil', from: o, to: n, x: Math.min(4, sp) }, { k: 'ind', from: n, to: o, x: Math.max(1, Math.round(G.output(n) * .1)) }], sec: false }); }
  if (G.wy) G.wy.schemes(n, list);
  return list;
};
const dealt = (a, b, id) => S().tre.some(t => t.cl.some(c => G.live(c) && c.k == 'prom' && c.from == a && c.to == b && c.x == id));
const diplomacy = n => {
  const l = schemes(n); if (!l.length) return;
  for (let k = 0; k < 3; k++) { const d = G.pick(l); if (d.b == me() ? score(n, d) >= 0 && offer(d) : offer(d)) return; }
  // offers to the player that only need a small extra
  const mine = l.filter(d => d.b == me()); if (mine.length && G.rnd() < .5) offer(G.pick(mine));
};

// ---------- deciding on war ----------
const help = (a, x) => G.strength(a) * .5 * (G.reach(a, x) ? 1 : .5) * (a == 'USA' && !G.t0 && S().ten < 40 ? .3 : 1);
const warOdds = (n, x) => { const mine = G.strength(n) + G.sum(G.openAllies(n, n).filter(a => G.atWar(a, x) || G.boss(a) == n).map(a => G.strength(a) * .5)) * G.hard(n, 'fear'), busy = G.sum(G.enemies(n).map(e => G.strength(e))) * .6, his = G.hard(x, 'fear') * (G.strength(x) + G.sum(G.openAllies(x, n).map(a => help(a, n)))) * (G.reach(n, x) ? 1 : 1.5); return mine / (his + busy + 30); };
const thinkWar = n => {
  if (G.boss(n)) return; const p = P(n), busy = G.enemies(n).filter(G.isP).length;
  for (const a of aims(n)) {
    if (G.year() < a.y || G.atWar(n, a.x)) continue;
    if (a.how == 'court') { if (N(n).inf >= G.courtCost(a.x) && G.rnd() < a.w) G.court(n, a.x); if (!G.alive(a.x)) return; if (G.year() > a.y + 1.5 && G.rnd() < .1) a.how = 'war'; continue; }
    if (G.canWar(n, a.x) || busy > 1) continue;
    if (aims(n).some(b => b != a && b.how == 'war' && b.y < a.y && !G.atWar(n, b.x)) && G.rnd() < .7) continue;
    if (G.pol.gov(n) == 'dem' && G.rnd() < .6) continue; if (G.sm.rule('guard', a.x) && G.rnd() < .5 + p.honour * .4) continue; if (!G.isP(a.x) && G.mn.guards(a.x).some(g => g != n && !G.allied(g, n) && G.strength(g) > G.strength(n) * .7) && G.rnd() < .45) continue;
    if (G.isP(a.x) && G.hi.plus(a.x, 'shield') && G.rnd() < .85) continue; const r = warOdds(n, a.x), tied = G.allied(n, a.x) || G.nap(n, a.x); if (!G.reach(n, a.x) && !a.sea) { if (G.rnd() > .15) continue; }
    if (r > (G.isP(a.x) ? 1.05 : 1.6) + (G.gs ? G.gs.nerve() : 0) - p.bold * .3 && G.rnd() < a.w * .36 * (G.gs ? G.gs.heat() : 1) * (tied ? 1 - p.honour : 1) * (busy ? .4 : 1) * (G.op(n, a.x) > 25 ? .4 : 1)) { G.declare(n, a.x); return; }
  }
  // seize a chance against a weak, disliked neighbour
  if (busy || S().ten < 35) return;
  for (const x of G.powers()) if (x != n && !G.allied(n, x) && !G.nap(n, x) && !G.canWar(n, x) && !G.hi.plus(x, 'shield') && G.op(n, x) < -35 && G.reach(n, x) && warOdds(n, x) > 1.9 + (G.gs ? G.gs.nerve() : 0) - p.bold * .5 && G.rnd() < .04 * p.bold * (G.gs ? G.gs.heat() : 1)) { G.declare(n, x); return; }
  // promised wars
  for (const t of S().tre) for (const c of t.cl) if (G.live(c) && c.k == 'war' && c.from == n && !G.canWar(n, c.x) && G.rnd() < .25 + p.honour * .5) { G.declare(n, c.x, t.sec ? '' : ', as it had agreed'); return; }
};
// A partner in trouble is a chance for a leader without honour.
const prey = (n, o) => P(n).honour < .6 && !G.boss(n) && !G.boss(o) && !G.atWar(n, o) && (G.allied(n, o) || G.nap(n, o)) && !G.canWar(n, o) && !G.enemies(n).some(G.isP) && G.enemies(o).some(G.isP) && G.reach(n, o) && (G.homeLost(o) > .12 || (CLAIMS[n] || []).some(id => G.S.r[id].o == o)) && warOdds(n, o) > .9;
const backstab = n => { for (const o of G.powers()) if (o != n && prey(n, o) && G.rnd() < (1 - P(n).honour) * .11) { G.declare(n, o); return; } };
const promisedWars = n => { for (const t of S().tre) for (const c of t.cl) if (G.live(c) && c.k == 'war' && c.from == n && !G.canWar(n, c.x) && G.rnd() < (.15 + P(n).honour * .6) * (.6 + G.tr(n, t.a == n ? t.b : t.a) / 120)) { G.declare(n, c.x, t.sec ? '' : ', as it had agreed'); return; } };
// Others answer an attack by a on b.
const JOINERS = { small: 2, great: 3, powers: 10 }; // how many join at once after an attack on a small nation or a great power, and for how many great powers the chances were made
const react = (a, b) => { let left = G.isP(b) ? JOINERS.great : JOINERS.small; const few = Math.min(1, JOINERS.powers / G.powers().length);
  for (const p of G.powers().sort((x, y) => G.op(x, a) - G.op(y, a))) { if (!left) break;
    if (p == me() || p == a || p == b || G.boss(p) || G.atWar(p, a) || G.allied(p, a) || G.canWar(p, a) || G.enemies(p).filter(G.isP).length) continue;
    const near = G.reach(a, p) || G.reach(p, b) ? 1 : .08 * (G.isP(b) || G.age() > 3 ? 1 : 0), hate = clamp(-G.op(p, a) / 60, 0, 1.3), friend = clamp(G.op(p, b) / 60, 0, 1), scared = clamp((S().ten - 32) / 50, 0, 1);
    const together = G.strength(p) * 1.1 + G.sum(G.enemies(a).map(e => G.strength(e))) + G.sum(G.openAllies(p, p).map(e => G.strength(e) * .4)), r = together / (G.side(a, p) + 1);
    const nape = G.nap(p, a) ? 1 - P(p).honour : 1;
    if (r > .95 && G.rnd() < few * near * nape * scared * (.12 + hate * .5 + friend * .4)) { left--; G.declare(p, a, `, in answer to the attack on ${G.the(b)}`); }
  }
};
// What a spy could report about the next target.
const plan = n => { const p = G.powers().find(o => o != n && prey(n, o)); if (p) return p; const a = aims(n).filter(a => a.y - G.year() < 1.5 && !G.atWar(n, a.x)).sort((a, b) => a.y - b.y)[0]; return a ? a.x : null; };

// ---------- monthly ----------
const build = n => {
  const w = !G.atPeace(n), base = P(n).make, big = G.enemies(n).some(G.isP), k = N(n), o = G.oil(n); let m = base.slice();
  if (big) m = [base[0] + 3, base[1] + 1, base[2] + 1, base[3] + 1, G.homeLost(n) > .15 ? 0 : 1, base[5] > 1 ? 1 : 0]; else if (w) m[0]++;
  const scary = G.powers().some(x => x != n && G.op(n, x) < -30 && G.reach(x, n) && G.mil(x) > G.mil(n)); if (scary && !big) { m[0] += 1; m[2] += 1; m[4] = Math.max(1, m[4] - 1); }
  if (o.r < .9) { m[1] = Math.min(m[1], 1); m[3] = Math.min(m[3], 1); m[0]++; }
  if (G.cost(n, 1) > 45) m[1] = 0, m[3] = Math.min(m[3], big ? 1 : 0);
  if (G.upkeep(n) > G.output(n) * .8 && !big) m = [0, 0, 0, 0, 4, m[5]];
  if (k.mp < 20) m[0] = 1; k.w = m;
};
const sour = n => { // nobody stays allied for long with a power it can't stand, unless they fight the same enemy
  for (const o of G.powers()) { if (o == n || !G.allied(n, o) || G.op(n, o) > -45 || G.boss(n) || G.boss(o) || G.enemies(n).some(e => G.atWar(o, e)) || G.rnd() > .12) continue;
    for (const { c } of G.clausesOf(n, o, 'ally')) c.end = 'void'; G.news(`${G.The(n)} ended its alliance with ${G.the(o)}.`, o == me() ? 'bad' : '', [n, o]); if (o == me()) G.stop({ k: 'news', title: `${G.The(n)} ends your alliance`, text: 'Their opinion of you has been very low for a long time. Gifts and kept promises win a country back.', who: [n], bad: 1 }); } };
const keep = n => { // promises this power owes
  for (const t of S().tre) for (const c of t.cl) if (G.live(c) && c.k == 'prom' && c.from == n && c.due && S().r[c.x].c == n && S().day > c.due - 30) { const o = t.a == n ? t.b : t.a; G.payPromise(t, c, G.rnd() < P(n).honour * .6 + G.tr(n, o) / 200 + (G.strength(o) > G.strength(n) ? .2 : 0) - (claims(n, c.x) ? .2 : 0)); }
};
const spread = n => { // in peace, put new troops where the danger is
  const k = N(n); if (!G.atPeace(n) || !k.mus) return; const u = G.st(k.mus, n); if (G.ground(u) < 4) return;
  const need = G.regs(n).filter(id => id != k.mus && !S().bat[id] && !(G.sz && G.sz.empty(id, n))).map(id => { let d = 0; for (const a of RM[id].n) { const c = S().r[a].c; if (c == n || G.allied(n, c)) continue; d += (G.ground(S().r[a].st[c]) + 2) * (G.isP(c) ? G.op(n, c) < -20 || aims(n).some(x => x.x == c) ? 2 : .6 : aims(n).some(x => x.x == c) ? 1.5 : .1); } return { id, v: d - G.ground(S().r[id].st[n]) * 1.3 }; }).sort((a, b) => b.v - a.v)[0];
  if (need && need.v > 0) G.order(n, k.mus, need.id, [Math.floor(u[0] * .5), Math.ceil(u[1] * .5), Math.floor(u[2] * .6), Math.floor(u[3] * .5)]);
};
const talkPeace = n => {
  for (const e of G.enemies(n)) { if (!G.isP(e)) { continue; } if (G.boss(n)) return; const w = S().war.find(w => (w.a == n && w.b == e) || (w.b == n && w.a == e)); if (!w || S().day - w.d < 240 || G.rnd() > .16) continue;
    const d = { a: n, b: e, cl: [{ k: 'peace', from: n, to: e }], sec: false }; if (score(n, d) < 0) continue;
    if (e == me()) { const sweet = [d]; if (warScore(n, e) > 12) { const id = G.regs(n).filter(r => S().r[r].o == n && !G.isCore(r, n)).sort((a, b) => loseValue(n, a) - loseValue(n, b))[0]; if (id) sweet.unshift({ ...d, cl: [...d.cl, { k: 'land', from: n, to: e, x: id }] }); } if (!S().q.some(q => q.k == 'offer') && S().day - S().offer > 45) { S().offer = S().day; G.stop({ k: 'offer', d: sweet.find(x => score(n, x) >= 0) || d }); } }
    else if (score(e, d) >= 0) G.sign(d); }
};
const month = () => {
  for (const n of G.powers()) { if (n == me() && !S().wt) { if (G.min && G.min.peace()) spread(n); continue; } build(n); keep(n); spread(n); if (!G.alive(n)) continue; thinkWar(n); if (!G.alive(n)) continue; promisedWars(n); backstab(n); sour(n); talkPeace(n); if (!G.boss(n) && G.rnd() < .22) diplomacy(n); if (N(n).inf > 60 && G.rnd() < .3) { const o = G.pick(G.powers().filter(x => x != n && !wants(n, x) && G.op(n, x) > -20)); if (o) G.gift(n, o); } }
};

// ---------- commanding armies ----------
const war = n => {
  const s = S(), R = s.r, E = new Set(G.enemies(n).filter(G.alive)); if (!E.size) return;
  const hold = n == me() && s.gen < 2 && !(G.bos && G.bos.wins()), may = a => !hold && !(n == me() && G.min) || n == me() && G.min && G.min.may(a), over = (f, a) => !(n == me() && G.min && R[a].o != n && !G.min.sail() && G.bySea(f, a)), isE = id => E.has(R[id].c), bold = n == me() ? G.min ? G.min.bold() : .6 : G.isP(n) ? P(n).bold : .25;
  const army = id => R[id].st[n], can = id => army(id) && !(n == me() && G.bp && G.bp.busy(id)) && !(n == me() && G.min && !G.min.runs(id)) && !(s.bat[id] && R[id].c == n) && G.units(army(id));
  const mine = MAP.R.map(r => r.id).filter(can); if (!mine.length) return;
  const going = {}; for (const m of s.mv) if (m.n == n) { const t = m.p[m.p.length - 1]; going[t] = (going[t] || 0) + G.ground(m.u); }
  const foes = [...E], tm = {}, wm = {}, nm = {}; // nobody else moves while these generals think, so what they see of others is looked up once
  const threat = id => tm[id] ??= G.sum(RM[id].n.filter(isE).map(a => (G.tk ? G.tk.fake(a, n) : 0) + G.sum(foes.map(e => G.ground(R[a].st[e])))));
  // The player's generals never empty the home regions: two units where an enemy could land or march in, three in the capital, one where a neighbour dislikes us.
  const watch = f => wm[f] ??= watch0(f), watch0 = f => { if (n != me() || !G.isCore(f, n)) return 0; const c = P(n).cap == f ? 1 : 0; if (RM[f].n.some(isE) || RM[f].s.length && [...E].some(e => RM[f].s.some(a => R[a].c == e && G.canLand(e, n, G.nv.edge(a, f))))) return c ? Math.max(3, P(n).core.length < 3 ? Math.min(12, Math.ceil(G.sum([0, 1, 2].map(i => G.count(n, i))) * .35)) : 0) : 2; return RM[f].n.some(a => { const o = R[a].c; return o != n && !G.allied(n, o) && (!G.isP(o) || G.op(o, n) < 0); }) ? 1 + c : c; };
  { // generals who only defend still take back land that is ours
    const tg = {}; for (const id of mine) if (G.ground(army(id))) for (const a of G.adj(id)) if (isE(a) && over(id, a) && (may(a) || R[a].o == n || s.bat[a] && s.bat[a].att.some(x => x.n == n)) && !(G.bySea(id, a) && !G.canLand(n, R[a].c, G.nv.edge(id, a))) && !G.resting(id, n) && !(s.bat[a] && !s.bat[a].att.some(x => G.access(n, x.n)))) (tg[a] ??= []).push(id);
    const list = G.still(() => Object.keys(tg).map(t => {
      const att = tg[t].map(f => { const u = army(f).slice(); u[3] = 0; const left = Math.max(threat(f) > 0 || G.isCore(f, n) ? 1 : 0, watch(f)), keepN = Math.min(u[0], Math.max(left, RM[f].n.filter(x => x != t && isE(x)).length ? Math.round(u[0] * .25) : left), Math.min(u[0], Math.ceil((threat(f) - (RM[f].n.includes(t) ? G.sum([...E].map(e => G.ground(R[t].st[e]))) : 0)) * .45))), kept = n == me() ? Math.min(army(f)[0], Math.max(keepN, left)) : keepN; u[0] -= G.isP(n) && P(n).core.length < 3 && P(n).cap == f ? Math.max(kept, Math.ceil(u[0] * .4)) : kept; return { n, u, sea: G.bySea(f, t), f, from: f }; }).filter(a => G.ground(a.u));
      if (!att.length) return null; const B = s.bat[t], extra = B ? B.att.map(a => ({ n: a.n, u: a.u, sea: a.sea, from: a.from })) : []; const r = G.ratio(t, [...att, ...extra], R[t].c);
      const v = (4 + R[t].ind + RM[t].oil * 2 + (claims(n, t) ? 6 : 0) + (G.isP(R[t].c) && P(R[t].c).cap == t ? 8 : 0) + (R[t].o == n ? 8 : 0)) * Math.min(r, 3) * (G.bp ? G.bp.pull(n, t) : 1) * (G.min ? G.min.want(n, t) : 1); return { t, att, r, v };
    }).filter(x => x && x.r > 1.42 - bold * .3 + (G.we && !s.bat[x.t] ? G.we.patience(n, x.t) : 0)).sort((a, b) => b.v - a.v));
    const used = new Set(); let k = 0;
    for (const x of list) { if (going[x.t] > 0 && x.r < 3) continue; const a = x.att.filter(y => !used.has(y.f)); if (!a.length) continue; if (a.length < x.att.length && G.ratio(x.t, a, R[x.t].c) < 1.42 - bold * .3) continue;
      // send only what is needed against weak defence
      G.assault(n, x.t, a.map(y => [y.f, x.r > 3 ? y.u.map(z => Math.ceil(z * .5)) : y.u])); for (const y of a) used.add(y.f); if (++k > 4) break; }
  }
  // move spare troops to the front
  const D = {}, q = []; const mayIn = {}, ours = c => mayIn[c] ??= G.access(n, c), front = MAP.R.map(r => r.id).filter(id => (n != me() || !G.min || G.min.runs(id)) && RM[id].n.some(isE) && ours(R[id].c)); let sea = !front.length;
  const fr = front.length ? front : MAP.R.map(r => r.id).filter(id => RM[id].s.some(isE) && ours(R[id].c)); if (!fr.length) return;
  const need0 = id => [(sea ? 6 : threat(id) + 2) * (G.isP(n) && P(n).cap == id ? 2 : G.isCore(id, n) ? 1.5 : 1), G.sum(Object.keys(R[id].st).filter(a => a != n && ours(a)).map(a => G.ground(R[id].st[a]))) * .7], need = id => { const q = nm[id] ||= need0(id); return q[0] - G.ground(army(id)) - (going[id] || 0) - q[1]; };
  for (const f of mine) {
    const u = army(f); if (!G.units(u)) continue; const onFront = fr.includes(f), extra = onFront ? need(f) < -4 : true; if (!extra) { continue; }
    const guard = Math.max(watch(f), onFront ? Math.ceil(G.ground(u) * .6) : (hold || G.isP(n) && P(n).core.length < 3) && G.isCore(f, n) && RM[f].s.length ? Math.max(f == P(n).cap ? 6 : 3, Math.ceil(G.ground(u) * .6)) : G.isCore(f, n) && f == P(n).cap ? 2 : RM[f].n.some(a => !G.access(n, R[a].c)) ? 1 : 0);
    let best = null; for (const t of fr) { if (t == f) continue; const q = need(t); if (best && q * 2 <= best.v || hold && G.isCore(f, n) && !G.isCore(t, n) && q > G.ground(army(t)) + 3) continue; const far = G.dist(f, t), v = q * 2 - far / 260 - (RM[f].n.length && far > 7000 ? 12 : 0); if (!best || v > best.v) best = { t, v }; } if (!best || best.v < -12) continue;
    const g = [Math.max(0, u[0] - guard), onFront ? 0 : u[1], onFront ? 0 : u[2], !onFront || !RM[f].n.some(isE) ? G.ac ? G.ac.free(n, f) : u[3] : 0]; if (G.units(g) && (G.ground(g) || g[3])) { if (G.order(n, f, best.t, g)) going[best.t] = (going[best.t] || 0) + G.ground(g); }
  }
};
// Who fears whom most, the most worried first: [who, of whom, how much, how many times as strong].
const nervous = () => G.powers().filter(n => n != me() && !G.boss(n)).map(n => { const x = G.powers().filter(x => x != n && !G.boss(x) && !G.allied(n, x) && !G.atWar(n, x)).map(x => [x, danger(n, x)]).sort((a, b) => b[1] - a[1])[0]; return x && [n, x[0], x[1], G.strength(x[0]) / (G.strength(n) + 1)]; }).filter(x => x && x[2] > 14 && (x[3] > .8 || wants(x[1], x[0]))).sort((a, b) => b[2] - a[2]).slice(0, 3);
return { nervous, value, judge, wishes, counter, offer, month, war, react, plan, warScore, regionValue, wants };
})();
