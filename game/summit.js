// World summits: when they meet, what is on the agenda, how powers vote, what the votes do. Also the political win.
'use strict';
{
const S = () => G.S, N = G.N, clamp = G.clamp, { the, The, nm, rn } = G;
const YEARS = 5, CALL = 90, WIN = 120, ASK = 15, LOBBY = 10; // years between summits, days of warning, months of majority to win, influence costs
const M = () => S().sm, me = () => S().me;
const fill = s => { if (!s.sm) s.sm = { next: s.day ? s.day + 150 : 547, no: 0, big: 0, day: 0, mo: null, open: 0, p: {}, chair: null, rules: [], lead: null, lm: 0, old: [] }; return s; };
const voters = () => G.powers().filter(n => !G.boss(n));
const rule = (k, x) => M() && M().rules.some(r => r.k == k && r.until > S().day && (x == null || r.x == x));
const bigWar = () => S().war.some(w => G.isP(w.a) && G.isP(w.b));
const honour = n => POWERS[n].honour;

// ---------- motions ----------
const MO = {
  chair: { t: m => `Elect ${the(m.x)} to lead the council`, d: m => `${The(m.x)} gets 3 more votes and 5 political points until the next summit.` },
  sanction: { t: m => `Sanctions on ${the(m.x)}`, d: m => `${The(m.x)} loses a fifth of its industry for 3 years, and nobody may trade with it.` },
  peace: { t: () => 'A ceasefire in every war', d: () => 'Every war stops and everyone keeps the land they hold. A power can defy it, but then faces sanctions.' },
  disarm: { t: () => 'Limits on armies', d: () => 'Every new unit costs a quarter more for 3 years. World tension falls by 12.' },
  guard: { t: m => `Protect ${the(m.x)}`, d: m => `Whoever attacks ${the(m.x)} in the next 5 years faces sanctions and the anger of every power.` },
  ret: { t: m => `Free ${the(m.x)}`, d: m => `${The(m.y)} must give ${the(m.x)} its independence back, or face sanctions.` },
  trade: { t: () => 'Open world trade', d: () => 'Every power without sanctions makes 6% more industry for 3 years.' },
  quiet: { t: () => 'No meddling abroad', d: () => 'Spreading your politics to other countries costs twice as much for 3 years.' },
  open: { t: () => 'Publish every secret treaty', d: () => 'All secret treaties in the world are read out loud, including yours.' },
};
const title = m => MO[m.k].t(m), about = m => MO[m.k].d(m);
const valid = m => m.k == 'chair' ? G.alive(m.x) && !G.boss(m.x) : m.k == 'sanction' ? G.alive(m.x) && !G.boss(m.x) && !rule('sanction', m.x) : m.k == 'peace' ? bigWar() : m.k == 'guard' ? G.alive(m.x) && !G.boss(m.x) && !rule('guard', m.x) : m.k == 'ret' ? !G.alive(m.x) && G.alive(m.y) && G.pol.lands(m.x).some(id => S().r[id].c == m.y && !S().bat[id]) : m.k == 'open' ? true : !rule(m.k);
// Great powers that follow n: its allies that like it and have fewer points. Up to half of their points count for the alliance n leads, by how much they like n.
const FOLLOW = .5, LIKE = 10, FULL = 50, followers = n => voters().filter(p => p != n && G.allied(p, n) && G.op(p, n) > LIKE && G.pol.total(p) < G.pol.total(n)), lends = (p, n) => G.pol.total(p) * FOLLOW * clamp((G.op(p, n) - LIKE) / (FULL - LIKE), 0, 1);
const shareOf = n => G.still(() => G.keep('shareOf', n, shareOf0)), shareOf0 = n => { const t = G.sum(voters().map(G.pol.total)) || 1; return (G.pol.total(n) + G.sum(followers(n).map(p => lends(p, n)))) / t; };
const losing = n => G.sum(MAP.R.map(r => { const R = S().r[r.id]; return R.o == n && R.c != n ? 1 : R.o != n && R.c == n ? -1 : 0; }));
// What a power thinks of a motion before anyone talks to it. Above 0 is yes.
const base = (n, m) => {
  const g = G.pol.gov(n), dem = g == 'dem', war = G.enemies(n).some(G.isP), x = m.x;
  switch (m.k) {
    case 'chair': return n == x ? 95 : G.op(n, x) * .7 + G.pol.aff(g, G.pol.gov(x)) - 16 - (shareOf(x) > .35 ? 30 : 0) + (G.allied(n, x) ? 25 : 0) - (G.atWar(n, x) ? 90 : 0);
    case 'sanction': return n == x ? -100 : G.allied(n, x) ? -75 : -G.op(n, x) * .9 - 14 + (G.atWar(n, x) ? 60 : 0) + (N(x).cred < -3 ? 12 : 0) + (S().ten > 60 && dem ? 8 : 0);
    case 'peace': return war ? clamp(losing(n) * 14, -70, 75) + 5 : 18 + (dem ? 18 : 0);
    case 'disarm': return (dem ? 30 : -6) + (war ? -60 : 0) + (N(n).aims.some(a => !a.off && a.how == 'war' && G.alive(a.x)) ? -35 : 8);
    case 'guard': return (CLAIMS[n] || []).some(id => S().r[id].o == x) || N(n).aims.some(a => !a.off && a.x == x) || G.atWar(n, x) ? -85 : 12 + (dem ? 18 : 0) + (G.pol.leans(x) == n ? 45 : 0) + (G.pol.gov(x) == g ? 10 : -8);
    case 'ret': return n == m.y ? -95 : G.allied(n, m.y) ? -45 : 6 - G.op(n, m.y) * .7 + (dem ? 16 : 0);
    case 'trade': return dem ? 35 : g == 'com' ? -30 : g == 'fas' ? -18 : 12;
    case 'quiet': return (g == 'com' ? -28 : g == 'aut' || g == 'mon' ? 32 : 0) + (N(n).sta < 50 ? 25 : -6) - (n == 'USA' ? 15 : 0);
    case 'open': return 34 + (dem ? 12 : 0) - 32 * S().tre.filter(t => t.sec && (t.a == n || t.b == n) && t.cl.some(G.live)).length;
  } return G.sx ? G.sx.lean(n, m) : 0;
};
const lean = (n, m) => clamp(base(n, m) + (m.w[n] || 0) + (m.push[n] || 0) + (m.by && m.by != n ? G.op(n, m.by) * .15 : m.by == n ? 30 : 0), -100, 100);
const say = v => v > 45 ? 'Yes' : v > 8 ? 'Leans yes' : v >= -8 ? 'Undecided' : v >= -45 ? 'Leans no' : 'No';
// Votes: 5 for a great power, 3 more for the chair, 2 for each power and 1 for each small country that is its vassal. Free small countries vote for themselves.
const weight = n => { let v = 5 + (M().chair == n ? 3 : 0) + (G.fr ? G.fr.voice(n) : 0); for (const m in S().n) if (m != n && G.alive(m) && G.boss(m) == n) v += G.isP(m) ? 2 : 1; return v; };
const find = x => M().mo && M().mo.find(m => m.id == parseInt(x));
const dir = x => String(x).endsWith('y') ? 1 : -1;
const promises = (n, m) => S().tre.flatMap(t => t.cl.filter(c => G.live(c) && c.k == 'vote' && c.from == n && parseInt(c.x) == m.id).map(c => ({ t, c })));
const pledged = (n, m) => { const p = promises(n, m)[0]; return p ? dir(p.c.x) : 0; };

// Everything that could be put to a vote now.
const ideas = () => {
  const l = [], a = (k, x, y) => { const m = { k, x, y }; if (valid(m)) l.push(m); };
  for (const n of voters()) a('sanction', n); a('peace'); a('disarm'); a('trade'); a('quiet'); a('open'); if (G.sx) for (const k of G.sx.motions()) a(k);
  for (const n of Object.keys(S().n).filter(n => !G.isP(n))) { if (G.alive(n)) { if (G.powers().some(p => N(p).aims.some(z => !z.off && z.x == n) || (CLAIMS[p] || []).some(id => S().r[id].o == n))) a('guard', n); } else { const id = G.pol.lands(n).find(id => G.isP(S().r[id].c)); if (id) a('ret', n, S().r[id].c); } }
  return l;
};
const add = (m, by) => { m.id = ++S().uid; m.by = by; m.push = {}; m.w = {}; for (const n of G.powers()) m.w[n] = Math.round((G.rnd() - .5) * 24); M().mo.push(m); return m; };
const call = why => {
  const s = S(), k = M(); k.no++; k.day = s.day + CALL; k.mo = []; k.open = 0; k.asked = 0; k.why = why;
  const top = voters().sort((a, b) => G.pol.total(b) - G.pol.total(a)).slice(0, 3); if (top.length > 2) add({ k: 'chair', x: G.pick(top) }, null);
  const l = ideas().map(m => { let by = null, v = 0, yes = 0, no = 0; for (const n of voters()) { if (n == me()) continue; const b = base(n, { ...m }); if (b > v) v = b, by = n; if (b > 8) yes += weight(n); if (b < -8) no += weight(n); } return { m, by, v: v * (.55 + .9 * G.rnd()) + Math.min(yes, no) * 5 + yes * 1.5 + (m.k == 'guard' ? -18 : 0) + (m.k == 'peace' ? 45 : 0) + (m.k == 'sanction' && s.ten < 25 ? -30 : 0) - (k.old.includes(m.k) ? 22 : 0) }; }).filter(x => x.by).sort((a, b) => b.v - a.v);
  const used = new Set(); for (const x of l) { if (k.mo.length >= 3) break; if (used.has(x.m.k)) continue; used.add(x.m.k); add(x.m, x.by); } k.old = [...used];
  const t = `The powers will meet at the ${k.no == 1 ? 'first world summit' : 'world summit'} on ${G.dateText(k.day)}.`; G.news(t, '', []); G.story(t); G.stop({ k: 'summon', why });
};
const propose = i => { const k = M(), m = mine()[i]; if (!m || k.asked || N(me()).inf < ASK) return false; N(me()).inf -= ASK; k.asked = 1; add(m, me()); return true; };
const mine = () => ideas().filter(m => fresh(m) && !(m.k == 'sanction' && m.x == me()) && m.y != me());
const fresh = m => !M().mo.some(x => x.k == m.k && x.x == m.x);
const lobbyGain = n => 20 * (G.op(n, me()) > 20 ? 1.3 : G.op(n, me()) < -20 ? .6 : 1);
const lobby = (by, n, id, d) => { const m = find(id); if (!m || N(by).inf < LOBBY || G.atWar(by, n)) return false; N(by).inf -= LOBBY; m.push[n] = (m.push[n] || 0) + d * (by == me() ? lobbyGain(n) : 16); return true; };

// ---------- voting ----------
const choice = (n, m) => { const v = lean(n, m), p = pledged(n, m); if (p && (v * p > -20 || G.rnd() < honour(n) * .7 + .25)) return p; return v > 8 ? 1 : v < -8 ? -1 : 0; };
// The player votes my: 1 yes, -1 no, 0 stay out. Returns who voted what. `ask` is set when the player must then obey or defy.
const vote = (m, my) => {
  const r = { v: {}, w: {}, yes: 0, no: 0, notes: [] };
  for (const n of voters()) { const v = r.v[n] = n == me() ? my : choice(n, m), w = r.w[n] = weight(n); if (v > 0) r.yes += w; if (v < 0) r.no += w; }
  r.s = G.mn.mvote(m, my); for (const c in r.s) { if (r.s[c] > 0) r.yes += G.mn.vw(c); if (r.s[c] < 0) r.no += G.mn.vw(c); }
  r.pass = r.yes > r.no; const p = M().p, win = r.pass ? 1 : -1;
  for (const n of voters()) { if (r.v[n] == win) p[n] = (p[n] || 0) + 1.5; if (m.by == n) p[n] = (p[n] || 0) + (r.pass ? 2 : -1); }
  for (const n of voters()) for (const { t, c } of promises(n, m)) { const o = t.a == n ? t.b : t.a; if (r.v[n] == dir(c.x)) { c.end = 'kept'; G.addTr(o, n, 10); G.addOp(o, n, 6); N(n).cred = (N(n).cred || 0) + 1; } else { c.end = 'broken'; c.by = n; G.breach(t, c); if (n != me() && o == me()) r.notes.push(`${The(n)} broke its promise to you about this vote.`); } }
  // people remember votes against them
  for (const n of voters()) for (const o of [m.x, m.y]) if (G.isP(o) && n != o && r.v[n]) G.addOp(o, n, (m.k == 'chair' ? 1 : -1) * r.v[n] * (m.k == 'chair' ? 5 : 9));
  if (m.by && m.by != me()) { const v = r.v[me()]; if (v) G.addOp(m.by, me(), v * 5); }
  r.ask = r.pass && (m.k == 'peace' ? G.enemies(me()).length > 0 : m.k == 'ret' && m.y == me());
  const t = `World summit: “${title(m)}” ${r.pass ? 'passed' : 'failed'}, ${r.yes} to ${r.no}.`; G.news(t, '', []); if (r.pass) G.story(t);
  return r;
};
const addRule = (k, x, y) => { M().rules = M().rules.filter(r => !(r.k == k && r.x == x)); M().rules.push({ k, x, until: S().day + Math.round(y * 365.25) }); };
const sanction = (x, y = 3) => { addRule('sanction', x, y); for (const t of S().tre) if (t.a == x || t.b == x) for (const c of t.cl) if (G.live(c) && (c.k == 'ind' || c.k == 'oil')) c.end = 'void'; };
const defy = n => { G.hi.mark(n, 'defied'); N(n).cred = (N(n).cred || 0) - 4; for (const p of G.powers()) if (p != n) { G.addOp(p, n, -14); G.addTr(p, n, -10); } sanction(n, 2); G.tension(4, 'A summit vote was defied'); const t = `${The(n)} defied the world summit and now faces sanctions.`; G.news(t, n == me() ? 'bad' : 'war', [n]); G.story(t); return t; };
// Carries out a motion that passed. obey: what the player decided, when asked.
const apply = (m, r, obey = true) => {
  const out = r.notes; if (!r.pass) return out;
  const resist = n => n == me() ? !obey : lean(n, m) < -35 && G.rnd() < (1 - honour(n)) * .8;
  if (G.sx) G.sx.passed(m, addRule);
  if (m.k == 'chair') M().chair = m.x;
  if (m.k == 'sanction') sanction(m.x);
  if (m.k == 'disarm') { addRule('disarm', null, 3); G.tension(-12, 'A summit agreement'); }
  if (m.k == 'trade') addRule('trade', null, 3); if (m.k == 'quiet') addRule('quiet', null, 3); if (m.k == 'guard') addRule('guard', m.x, 5);
  if (m.k == 'ret') { if (resist(m.y)) out.push(defy(m.y)); else { G.pol.revive(m.x, m.y, 'rebel'); const t = `${The(m.y)} gave ${the(m.x)} its independence back.`; out.push(t); G.news(t, 'good', [m.x, m.y]); G.story(t); } }
  if (m.k == 'peace') { const bad = new Set(G.powers().filter(n => !G.boss(n) && G.enemies(n).length && resist(n))); for (const n of bad) out.push(defy(n)); const top = n => G.boss(n) || n; let k = 0; for (const w of S().war.slice()) if (!bad.has(top(w.a)) && !bad.has(top(w.b)) && G.atWar(w.a, w.b)) { G.peace(w.a, w.b); k++; } if (k) { G.tension(-10, 'The summit ended a war'); out.push(k == 1 ? 'One war has ended.' : `The fighting stopped between ${k} pairs of countries.`); } M().big = 0; for (const r of MAP.R) G.dueLand(r.id); }
  if (m.k == 'open') { let k = 0; for (const t of S().tre) if (t.sec) { t.sec = false; t.leaked = S().day; if (!t.cl.some(c => G.live(c) || S().day - t.d < 900)) continue; k++; for (const c of t.cl) if (c.k == 'vote' && G.live(c)) c.end = 'void'; G.stakes(t, .7); const s = `Read out at the summit: ${the(t.a)} and ${the(t.b)} agreed ${G.summary(t)}.`; out.push(s); G.news(s, 'leak', [t.a, t.b]); G.story(s); } if (!k) out.push('There was nothing to read out.'); }
  return out;
};
const end = () => { const k = M(); k.mo = null; k.open = 0; k.next = S().day + Math.round(YEARS * 365.25); for (const t of S().tre) for (const c of t.cl) if (c.k == 'vote' && G.live(c)) c.end = 'void'; G.checkWin(); };
// A vote deal that becomes public no longer counts.
const exposed = t => { for (const c of t.cl) if (c.k == 'vote' && G.live(c)) { c.end = 'void'; if (find(c.x)) { const m = find(c.x); m.push[c.from] = (m.push[c.from] || 0) - dir(c.x) * 15; } } };
// Called when someone declares war on a protected country.
const attack = (a, b) => { if (!G.isP(a) || !rule('guard', b)) return; for (const p of G.powers()) if (p != a) G.addOp(p, a, -18); N(a).cred = (N(a).cred || 0) - 3; sanction(a); G.tension(6, 'A banned attack'); const t = `${The(a)} attacked ${the(b)}, which the world summit protects. Sanctions follow.`; G.news(t, 'war', [a, b]); G.story(t); };

// ---------- time ----------
const tick = () => { const k = M(); if (k.mo && !k.open && S().day >= k.day) { k.open = 1; k.mo = k.mo.filter(valid); if (!k.mo.length) return end(); G.stop({ k: 'summit', i: 0, r: null }); } };
const month = () => {
  const k = M(), s = S(); k.rules = k.rules.filter(r => r.until > s.day); for (const n in k.p) k.p[n] *= .99;
  if (k.chair && (!G.alive(k.chair) || G.boss(k.chair))) k.chair = null;
  if (bigWar()) k.big = k.big || s.day; else if (k.big) { if (s.day - k.big > 240 && !k.mo) { k.big = 0; if (k.next - s.day > 200) { call('war'); return lead(); } } k.big = 0; }
  if (!k.mo && s.day >= k.next - CALL) call('time');
  else if (k.mo && !k.open && k.day - s.day > 5) for (const n of voters()) if (n != me()) deals(n);
  lead();
};
const deals = n => { // computer powers look for votes
  const m = M().mo.filter(m => Math.abs(lean(n, m)) > 35).sort((a, b) => Math.abs(lean(n, b)) - Math.abs(lean(n, a)))[0]; if (!m || G.rnd() > .55) return; const d = Math.sign(lean(n, m));
  const to = voters().filter(o => o != n && !G.atWar(n, o) && !pledged(o, m) && (o == me() || lean(o, m) * d < 30 && lean(o, m) * d > -70)); if (!to.length) return;
  const o = to.includes(me()) && G.rnd() < .3 ? me() : G.pick(to), x = m.id + (d > 0 ? 'y' : 'n'), v = { k: 'vote', from: o, to: n, x };
  const swap = M().mo.find(q => q != m && !pledged(n, q) && Math.abs(lean(n, q)) < 30 && (o == me() || Math.abs(lean(o, q)) > 30)), pay = Math.max(1, Math.min(4, Math.round(G.output(n) * .08)));
  const tries = []; if (o == me()) { tries.push([v, { k: 'ind', from: n, to: o, x: pay }]); } else { tries.push([v]); if (swap) tries.push([v, { k: 'vote', from: n, to: o, x: swap.id + (lean(o, swap) > 0 ? 'y' : 'n') }]); tries.push([v, { k: 'ind', from: n, to: o, x: pay }]); }
  const sec = G.rnd() < .7; for (const cl of tries) if (G.ai.offer({ a: n, b: o, cl, sec })) return;
  if (N(n).inf > 30 && o != me()) lobby(n, o, m.id, d);
};
// More than half of the world's political points for ten years wins the game. In a game that starts in ancient times this counts from 1800: before that nobody can lead a world they can't reach.
// The share of all political points that wins. Over the ages many powers fall, and with few left one of them soon has half. So from the ancient start it takes more: 54% with seven powers, 66% with four or fewer.
const need = () => G.off ? .5 + .04 * clamp(8 - voters().length, 0, 4) : .5, most = () => need() == .5 ? 'more than half' : `more than ${Math.round(need() * 100)}%`;
const early = () => !!G.off && G.age() < 4;
const lead = () => {
  const k = M(), v = voters(), top = G.still(() => v.map(n => [n, shareOf(n)])).sort((a, b) => b[1] - a[1]).map(x => x[0])[0]; if (top && G.gs && !G.gs.may('pol', top)) { if (k.lm) { k.lead = null; k.lm = 0; } return; } if (!top || v.length < 2 || S().over || early()) return;
  if (shareOf(top) > need()) { if (k.lead != top) { k.lead = top; k.lm = 0; } k.lm++; if (k.lm == 1 || k.lm == 60 || k.lm == 108) { if ((k.said || {})[top + k.lm] == null || S().day - k.said[top + k.lm] > 900) { (k.said = k.said || {})[top + k.lm] = S().day; G.stop({ k: 'lead', n: top, left: WIN - k.lm }); } for (const p of v) if (p != top) { N(p).base[top] = (N(p).base[top] || 0) - 6; G.addOp(p, top, -6); } }
    if (k.lm >= WIN) { S().over = { win: top == me() ? 1 : 0, pol: 1, by: top, d: S().day }; S().q = []; G.story(`${The(top)} held most of the world’s political points for ten years and leads the world.`); G.onOver && G.onOver(); } }
  else if (k.lm > 0) { k.lm = Math.max(0, k.lm - 2); if (!k.lm) k.lead = null; }
};
// What a promised vote is worth in a deal. [value, reason]
const worth = (n, c, o) => {
  const m = find(c.x), d = dir(c.x); if (!m || M().open) return [-999, 'that vote is over']; const L = lean(n, m) * d;
  if (c.from == n) { if (G.boss(n)) return [-999, 'they have no vote of their own']; const p = pledged(n, m); if (p) return p == d ? [0, 'they promised that already'] : [-999, 'they promised that vote to someone else']; return L < -70 ? [-90, 'they feel too strongly about that vote'] : L < 0 ? [-4 + L * .35, 'they would rather vote the other way'] : [-2, 'their vote is worth something']; }
  return [L * .22 * clamp(G.tr(n, o) / 60, .3, 1.2) * clamp(weight(o) / 4, .7, 1.6), L > 0 ? 'they want that vote' : 'they want the vote to go the other way'];
};
const wishes = (n, o) => !M().mo || M().open ? [] : M().mo.filter(m => Math.abs(lean(n, m)) > 35 && !pledged(o, m)).map(m => m.id + (lean(n, m) > 0 ? 'y' : 'n'));
const voteText = (x, old) => { const m = find(x); return `${dir(x) > 0 ? 'yes' : 'no'} to “${m ? title(m) : old || 'an old motion'}”`; };
const upset = c => { const m = find(c.x); return m ? voters().filter(p => p != c.from && p != c.to && lean(p, m) * dir(c.x) < -40) : []; };
const prod = n => rule('sanction', n) ? .8 : rule('trade') ? 1.06 : 1;
const unit = () => rule('disarm') ? 1.25 : 1;
// The player's answer to a rival who leads: its allies cool towards it and lend it less, and it loses a year of its lead.
const BLOCK = { cost: 30, more: 20, old: 2192, wait: 365, op: 25, back: 12 }; // each time in the last six years makes the next one dearer, so it buys time and doesn't win by itself
const said = () => (M().bl || []).filter(d => S().day - d < BLOCK.old), blockCost = () => BLOCK.cost + BLOCK.more * said().length;
const noBlock = () => { const k = M(), n = me(); return !k.lead || k.lead == n || !k.lm || G.boss(n) ? 'Nobody is ahead.' : S().day - (k.blk ?? -9e9) < BLOCK.wait ? `Possible again from ${G.dateText(k.blk + BLOCK.wait)}.` : N(n).inf < blockCost() ? `You need ${blockCost()} influence.` : ''; };
const block = () => { if (noBlock()) return ''; const k = M(), n = me(), L = k.lead, f = followers(L); N(n).inf -= blockCost(); k.bl = [...said(), S().day]; k.blk = S().day; for (const p of f) if (p != n) { G.addOp(p, L, -BLOCK.op); N(p).base[L] = (N(p).base[L] || 0) - 8; } G.addOp(L, n, -20); k.lm = Math.max(1, k.lm - BLOCK.back); const t = `${The(n)} speaks out against the power of ${the(L)}.`; G.news(t, 'leak', [n, L]); G.story(t); return `${f.length ? `${f.filter(p => p != n).map((p, i) => i ? the(p) : The(p)).join(', ').replace(/, ([^,]*)$/, ' and $1')} listened. ` : ''}${The(L)} now has ${Math.round(shareOf(L) * 100)}% of the political points.`; };
G.sm = { BLOCK, blockCost, noBlock, block, need, most, early, YEARS, WIN, ASK, LOBBY, MO, early: () => early() || !!G.gs && !G.gs.live('pol'), fill, voters, rule, title, about, base, lean, say, weight, find, dir, pledged, ideas, mine, propose, lobby, lobbyGain, vote, apply, end, exposed, attack, tick, month, worth, wishes, voteText, upset, prod, unit, shareOf, followers, lends, FULL, call };
if (G.S) fill(G.S);
}
