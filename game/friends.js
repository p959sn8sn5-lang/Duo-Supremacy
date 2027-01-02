// Why lesser nations matter: each one strengthens the power it is closest to, and friends vote together at summits.
// Loads after minors.js, tech.js, politics.js and starts.js. It works from the loyalty and deals in minors.js, so old saves need nothing.
// S.fr keeps only who stood where last month (for the news), wars joined for a friend, and when the player last called a summit.
'use strict';
G.fr = (() => {
const S = () => G.S, N = G.N, me = () => S().me, MN = G.mn, POL = G.pol, SM = G.sm, { the, The, clamp, sum, RM } = G;
// ---------- numbers ----------
const PER = { ind: 1, mil: 1.2, sup: 2 };          // percent per point of size (1 to 3) at the middle step
const STEP = [0, .5, 1, 2];                        // friend, partner, ally
const CAP = { ind: 25, mil: 25, sup: 40 };         // most a power can gain, in percent
const FIGHT = .4;                                  // percent of fighting strength for each percent of recruits
const PARTNER = 45, JOIN = 75;                     // loyalty to be a partner, and for an ally to join an attack
const VOICE = [[1 / 3, 6], [1 / 5, 3]];            // share of the lesser nations' votes, extra votes at the summit
const ASK = 25, WAIT = 1095;                       // influence and days between summits called by the player
const KIND = { ind: { t: 'Workshops', w: 'industry', d: 'Its factories work for you.' }, mil: { t: 'Soldiers', w: 'recruits', d: 'Its volunteers and officers join you.' }, sup: { t: 'Ports and roads', w: 'supply reach', d: 'Your supply passes through.' } };
const RANK = ['', 'Friend', 'Partner', 'Ally'];
const X = () => S().fr ||= { s: null, j: {}, ask: -9e9 };

// ---------- what each country is good at ---------- read from its own land on the map, so it works in every starting year
let kinds = {}, kk = ''; const kind = m => { if (G.kept && G.kept.kind == kinds && kinds[m]) return kinds[m];
  const k = S().seed0 + '|' + me() + '|' + Object.keys(MINORS).length + RM[MAP.R[0].id].ind; if (k != kk) kk = k, kinds = {}; if (G.kept) G.kept.kind = kinds;
  if (kinds[m]) return kinds[m]; const f = { ind: id => RM[id].ind, mil: id => RM[id].mp, sup: id => RM[id].s.length + RM[id].n.length * .5 };
  const val = (l, k) => sum(l.map(f[k])) / (k == 'sup' ? Math.sqrt(l.length) : 1), avg = (G.kept || {}).kavg ||= (() => { const o = {}, all = Object.keys(MINORS).map(n => POL.lands(n)).filter(l => l.length); for (const k in f) o[k] = sum(all.map(l => val(l, k))) / (all.length || 1) || 1; return o; })();
  const own = POL.lands(m).length ? POL.lands(m) : G.regs(m); return kinds[m] = own.length ? Object.keys(f).sort((a, b) => val(own, b) / avg[b] - val(own, a) / avg[a])[0] : 'sup'; };

// ---------- who stands with whom ----------
const pact = m => Object.keys(S().mn.d[m] || {}).find(n => MN.has(m, n, 'p') && G.alive(n)) || null;
const lead = m => G.kept ? G.keep('lead', m, lead0) : lead0(m), lead0 = m => G.boss(m) ? null : pact(m) || POL.leans(m);
const rank = (m, n = lead(m)) => !n || n != lead(m) || G.atWar(m, n) ? 0 : MN.has(m, n, 'p') ? 3 : MN.loy(m, n) >= PARTNER && MN.str(m, n) ? 2 : 1;
const gift = (m, r) => Math.round(PER[kind(m)] * POL.size(m) * STEP[r] * 10) / 10;
// Everything once a day. The screens ask for a fresh count, because a deal can be signed while time stands still.
let memo = null, mkey = ''; const fresh = () => { mkey = ''; };
const all = () => { const k = S().seed0 + '|' + me() + '|' + S().day; if (k == mkey && memo) return memo; const o = { p: {}, v: 0 }; G.still(() => { for (const m of MN.lesser()) { const v = MN.vw(m), n = lead(m), r = rank(m, n); o.v += v; if (!r) continue; const p = o.p[n] ||= { l: [], v: 0, ind: 0, mil: 0, sup: 0 }; p.l.push([m, r]); p.v += v; p[kind(m)] += gift(m, r); } }); mkey = k; return memo = o; };
const NONE = { l: [], v: 0, ind: 0, mil: 0, sup: 0 }, side = n => S() && S().mn && all().p[n] || NONE;
const plus = (n, k) => Math.min(CAP[k], side(n)[k]), fight = n => 1 + plus(n, 'mil') * FIGHT / 100;
const share = n => side(n).v / (all().v || 1), voice = n => (VOICE.find(x => share(n) >= x[0]) || [0, 0])[1];

// ---------- what it does ----------
const prod0 = POL.prod; POL.prod = n => prod0(n) * (1 + plus(n, 'ind') / 100);
const men0 = POL.men; POL.men = n => men0(n) * (1 + plus(n, 'mil') / 100);
const mul0 = G.te.mul; G.te.mul = (n, k) => mul0(n, k) * (k == 'sup' ? 1 + plus(n, 'sup') / 100 : 1);
// Votes: partners listen to their leader, allies follow it, except about themselves.
const mine = (m, q) => lead(m) == me() && rank(m) == 3 && q.x != m && !(q.pl || {})[m];
const vote = (m, q, v) => { const n = lead(m), r = rank(m, n); if (r < 2 || q.x == m) return v; let d = 0; if (n == me()) d = q.my || 0; else if (q.w) { const l = SM.lean(n, q); d = Math.abs(l) > 8 ? Math.sign(l) : 0; } return d ? clamp(v * (r > 2 ? .25 : .7) + d * (r > 2 ? 65 : 30), -100, 100) : v; };
const canAsk = () => { const n = me(), k = S().sm; return G.boss(n) ? 'You answer to another power.' : share(n) < VOICE[0][0] ? 'Needs a third of the lesser nations’ votes.' : k.mo || k.next - S().day < 200 ? 'A summit is already near.' : S().day - X().ask < WAIT ? `Possible again from ${G.dateText(X().ask + WAIT)}.` : N(n).inf < ASK ? `You need ${ASK} influence.` : ''; };
const ask = () => { if (canAsk()) return false; N(me()).inf -= ASK; X().ask = S().day; SM.call('friends'); return true; };

// ---------- wars ---------- allies fight beside a power that is attacked (minors.js). Very loyal ones near the enemy also join when it attacks.
const join = (m, n, e) => { if (!G.addWar(m, e)) return; X().j[m] = [n, e]; const t = `${The(m)} joins the war against ${the(e)}, beside ${the(n)}.`; G.news(t, 'war', [n, m]); G.story(t); };
const att0 = MN.attacked; MN.attacked = (a, b) => { const l = G.isP(a) ? MN.lesser().filter(m => m != b && pact(m) == a) : []; att0(a, b); for (const m of l) if (G.alive(b) && pact(m) == a && MN.loy(m, a) >= JOIN && lead(b) != a && !G.atWar(m, b) && G.reach(m, b)) join(m, a, b); if (G.isP(b)) for (const m of MN.lesser()) if (pact(m) == b && G.atWar(m, a)) X().j[m] ||= [b, a]; };

// ---------- every month ----------
const NAME = m => `${KIND[kind(m)].w} +${gift(m, rank(m))}%`;
const month = () => {
  const x = X(), now = {}; fresh();
  for (const m in x.j) { const [n, e] = x.j[m]; if (!G.alive(m) || !G.atWar(m, e)) delete x.j[m]; else if (!G.atWar(n, e) && !G.atWar(n, m)) { G.peace(m, e); delete x.j[m]; } } // the friend made peace
  for (const m of MN.lesser()) { const n = lead(m), r = rank(m, n); if (r) now[m] = [n, r]; } const was = x.s; x.s = now; if (!was) return;
  for (const m in { ...was, ...now }) { const [a, r] = was[m] || [null, 0], [b, q] = now[m] || [null, 0]; if (!G.alive(m) || G.boss(m)) continue;
    if (b == me() && (a != b || q > r)) G.news(`${The(m)} is now your ${RANK[q].toLowerCase()}: ${NAME(m)}.`, 'good', [me(), m]);
    else if (a == me() && b != a) G.news(b ? `${The(m)} turned from you to ${the(b)}.` : `${The(m)} no longer stands with you.`, 'bad', [me(), m]); } };
const month0 = MN.month; MN.month = () => { month0(); if (!S().over) month(); };
return { PER, CAP, KIND, RANK, VOICE, PARTNER, ASK, kind, lead, rank, gift, side, plus, fight, share, voice, mine, vote, canAsk, ask, fresh, all };
})();
