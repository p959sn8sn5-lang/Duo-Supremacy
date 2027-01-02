// The history book: records the map month by month, remembers big moments as front pages, and keeps achievements.
// No drawing in here, so it also runs in the automatic tests. Screens are in bookview.js. Everything of one game is in S.hb.
'use strict';
G.hb = (() => {
const S = () => G.S, me = () => G.S.me, { the, The, nm, isP } = G, N = n => G.S.n[n], alive = n => !!N(n) && G.alive(n);
// One letter per country. Quotes and backslashes are left out because they take double room in a save, dot and dash because they separate.
const ABC = (() => { let s = ''; for (let i = 35; i < 127; i++) if (i != 92 && i != 45 && i != 46) s += String.fromCharCode(i); for (let i = 192; i < 400; i++) s += String.fromCharCode(i); return s; })();
const b36 = (v, w) => Math.max(0, Math.round(v)).toString(36).padStart(w, '0').slice(-w);

// ---------- what is saved ----------
/* S.hb: R region names, N country names, d0 first day, b owner of every region on that day, pb vassals that day ("country + master"),
   m changes ["day.regions.vassals"], i share of the world's industry per power and year (two signs each, in thousandths), iy first year,
   p front pages [day, kind, a, b, detail, readers], n counters, f flags, a copy of the achievements, old: joined a game already under way. */
const num = (h, n) => { let i = h.N.indexOf(n); if (i < 0) i = h.N.push(n) - 1; return ABC[i] || ABC[0]; };
const land = h => h.R.map(id => num(h, S().r[id] ? S().r[id].c : '-')).join('');
const ties = h => Object.keys(S().n).filter(n => G.boss(n) && alive(n)).map(n => num(h, n) + num(h, G.boss(n))).join('');
const make = () => { const s = S(), old = !(s.hb && s.hb.raw) && s.day - (G.t0 || 0) > 40, h = s.hb = { v: 1, id: Math.random().toString(36).slice(2, 9), R: MAP.R.map(r => r.id), N: [], d0: G.off ? G.t0 : s.day, b: '', pb: '', m: [], i: {}, iy: 0, p: [], n: {}, f: {}, a: {} };
  if (old) { h.old = s.day; h.d0 = G.t0 || 0; h.b = h.R.map(id => num(h, G.RM[id].o)).join(''); for (const e of s.story) page(e.t, e.d, 1); } else { h.b = land(h); h.pb = ties(h); }
  h.L = h.b; h.P = h.pb; if (old) snap(); names(); meet(); return h; };
const hb = () => { const s = S(); if (!s) return null; return s.hb && s.hb.v ? s.hb : make(); };
// Write down what changed since last time.
const snap = () => { const h = hb(), l = land(h), p = ties(h); let c = ''; for (let i = 0; i < l.length; i++) if (l[i] != h.L[i]) c += b36(i, 2) + l[i]; if (!c && p == h.P) return; h.m.push(S().day.toString(36) + '.' + c + '.' + (p == h.P ? '' : p || '-')); h.L = l; h.P = p; if (h.m.length > 1500 || h.m.length % 50 == 0 && h.m.join('').length > 45000) thin(h); };
// Very long games: the older half keeps every second step.
const split = s => s.split('.');
const thin = h => { const k = h.m.length >> 1, out = []; for (let i = 0; i < k; i += 2) { const A = split(h.m[i]), B = h.m[i + 1] && i + 1 < k ? split(h.m[i + 1]) : null; if (!B) { out.push(h.m[i]); continue; } const o = {}; for (const s of [A[1], B[1]]) for (let j = 0; j < s.length; j += 3) o[s.slice(j, j + 2)] = s[j + 2]; out.push(B[0] + '.' + Object.entries(o).map(x => x.join('')).join('') + '.' + (B[2] || A[2])); } h.m = out.concat(h.m.slice(k)); };
// The map at every step: [{d, own: {region: country}, pup: {country: master}}]
const film = h => { const un = s => h.N[ABC.indexOf(s)], tie = s => { const o = {}; if (s != '-') for (let i = 0; i < s.length; i += 2) o[un(s[i])] = un(s[i + 1]); return o; }; let own = {}, pup = tie(h.pb); h.R.forEach((id, i) => own[id] = un(h.b[i])); const F = [{ d: h.d0, own, pup }];
  for (const x of h.m) { const [d, c, p] = split(x); own = { ...own }; for (let i = 0; i < c.length; i += 3) own[h.R[parseInt(c.slice(i, i + 2), 36)]] = un(c[i + 2]); if (p) pup = tie(p); F.push({ d: parseInt(d, 36), own, pup }); } return F; };
// Countries can change their name on the way. nl: {country: [[day, name, name with "the"], ...]}, only for those that did.
const names = () => { const h = hb(), o = h.nl ||= {}, w = h.nn ||= {}; for (const n of new Set([...G.PID, me()])) { const t = nm(n); if (w[n] && w[n] != t) (o[n] ||= [[h.d0, w[n], w[n + '_']]]).push([S().day, t, the(n)]); w[n] = t; w[n + '_'] = the(n); } };
const nameAt = (h, n, d, art) => { const l = h.nl && h.nl[n]; if (!l) return null; let x = l[0]; for (const q of l) if (q[0] <= d) x = q; return x[art ? 2 : 1]; };
const census = () => { const h = hb(), y = G.off ? Math.floor(G.year()) : G.date().getUTCFullYear(), v = {}; let all = 0; for (const n of Object.keys(S().n)) if (alive(n)) { const k = G.boss(n) || n, x = isP(n) ? G.output(n) : G.indOf(n) * .3; all += x; v[k] = (v[k] || 0) + x; } if (!h.iy) h.iy = y; const at = (y - h.iy) * 2; for (const n of new Set([...G.PID, me()])) { const s = (h.i[n] || '').padEnd(at, '0'); if (s.length > at) continue; if (h.i[n] || v[n]) h.i[n] = s + b36((v[n] || 0) / (all || 1) * 1000, 2); } };
const tick = mon => { const s = S(); names(); snap(); if (mon == 0 || !hb().iy) census(); watch(); };

// ---------- big moments ----------
// Which countries a sentence names, in order.
const named = t => { const out = [], ok = (i, w) => !/[\p{L}]/u.test(t[i - 1] || ' ') && !/[\p{L}]/u.test(t[i + w.length] || ' '); for (const n of new Set([...Object.keys(S().n), ...Object.keys(globalThis.NEWN || {})])) { const w = nm(n), i = t.indexOf(w); if (i >= 0 && ok(i, w)) out.push([i, n, w.length]); } return out.sort((a, b) => a[0] - b[0] || b[2] - a[2]).filter((x, i, l) => !l.some((y, j) => j < i && x[0] < y[0] + y[2])).map(x => x[1]); };
/* kind: [words to look for, weight in the book, makes a front page?]. Weight 3 is shown as a key moment, 2 only if it is about the player's country.
   A front page needs texts for its kind in PRESS (bookview.js). To add a kind, add one line here and one there. */
const KIND = {
  betray: [/broke its word and declared war on/, 3, 1], war: [/declared war on/, 3, 1], fall: [/surrenders to/, 3, 1], small: [/has fallen to/, 2, 1], end: [/stands alone as the last great|held most of the world|^Your government fell/, 3, 1],
  peace: [/ made peace/, 3, 1], alone: [/^(.+) abandoned (.+) and did not join/, 2, 1], moon: [/first people on the Moon/, 3, 1], bomb: [/tested a weapon that could end the world/, 3, 1], proj: [/finished its (.+)\.$/, 3, 1],
  land: [/^Visitors from space landed/, 3, 1], hello: [/^Visitors from space came in peace/, 3, 1], gone: [/^The visitors (are beaten|left)/, 3, 1], rock: [/^A giant rock fell/, 3, 1], saved: [/saved the world from a falling rock|^A giant rock missed/, 3, 1], beast: [/^A monster walked out of the sea/, 3, 1], vanish: [/^One person in fifty vanished/, 3, 1], fever: [/^The gr[ae]y fever/, 3, 1],
  cold: [/^A long standoff began/, 3, 1], thaw: [/standoff .*(ends|ended|is over)/, 3, 1], brink: [/holds its breath|nuclear|missiles? /i, 3, 0], free: [/rose up and threw out/, 1, 1], gov: [/ became an? (.+?)(?:,| after|\.)/, 2, 1], vote: [/^Voters in .+ threw out/, 2, 1], shot: [/ (was|is) (shot|killed|assassinated)|assassin/, 3, 1], join: [/agreed to join| joined /, 2, 1],
  leak: [/^Secret treaty/, 2, 1], sea: [/^Battle in the (.+?): /, 2, 1], civil: [/civil war/i, 3, 0], raze: [/ razed /, 3, 0], annex: [/ annexed | restored | its independence/, 2, 0],
};
const kindOf = t => { for (const k in KIND) { const m = t.match(KIND[k][0]); if (m) return [k, m]; } return ['', null]; };
const great = t => G.PID.filter(p => [nm(p), ...((S() && S().hb && S().hb.nl || {})[p] || []).map(x => x[1])].some(w => t.includes(w))).length; // how many great powers it names
const weight = (t, n) => { const [k] = kindOf(t), mine = n && t.includes(nm(n)) || /^Your /.test(t); return k ? KIND[k][1] - (/^(war|betray|peace)$/.test(k) && great(t) < 2 ? 1 : 0) + (mine ? 1 : 0) : mine ? 1 : 0; };
// How a country's press sees it: a (did it), b (it was done to), n (neither), then + or - for friends of the one and the other, then the first letter of its government.
const view = (n, a, b, past) => { const g = (G.pol.gov(n) || 'aut')[0]; if (n == a) return n + 'a=' + g; if (n == b) return n + 'b=' + g; if (past) return n + 'n=' + g; const like = x => !x || !N(x) || !isP(n) ? 0 : (G.allied(n, x) ? 60 : 0) + (G.atWar(n, x) ? -80 : 0) + G.op(n, x), v = like(a) - like(b); return n + 'n' + (v > 30 ? '+' : v < -30 ? '-' : '=') + g; };
const page = (t, day, past) => { const [k, m] = kindOf(t); if (!k || !KIND[k][2]) return; const h = S().hb, w = k == 'end' && /^Your/.test(t) ? [me(), ...named(t)] : named(t), mine = w.includes(me()), a = w[0] || '', b = w[1] || '', X = '';
  if (/gov|vote/.test(k) && !(mine || k == 'gov' && isP(a)) || k == 'sea' && !mine || /join|small|free|leak|alone/.test(k) && !mine && !w.slice(0, 2).some(isP)) return;
  if (h.p.some(p => p[1] == k && p[2] == a && p[3] == b && day - p[0] < 200)) return;
  const x = m[1] && /proj|gov|sea/.test(k) ? m[1] : k == 'land' || k == 'rock' ? t.replace(/^.*(landed in|fell on) |\.$/g, '') : k == 'end' ? (/^Your/.test(t) ? 'fell' : /points/.test(t) ? 'pol' : 'con') : '';
  const ps = G.powers().filter(p => !w.includes(p)), far = ps.map(p => [p, Math.abs(G.op(p, a || p)) + Math.abs(G.op(p, b || p)) + (G.allied(p, a) || G.allied(p, b) ? 50 : 0) + day % 7 * (p.charCodeAt(0) % 5)]).sort((p, q) => q[1] - p[1]).map(p => p[0]);
  const who = [...new Set([me(), a, b, ...far].filter(n => n && N(n) && n != 'XEN'))].slice(0, 4); h.p.push([day, k, a, b, x, who.map(n => view(n, a, b, past)).join(',')]);
  if (h.p.length > 140) { const i = h.p.findIndex(p => /small|gov|leak|vote|sea|join|free/.test(p[1]) && p[2] != me() && p[3] != me()); h.p.splice(Math.max(0, i), 1); } };
G.onStory = t => { if (!S() || !S().n || !N(me())) return; hb(); page(t, S().day); if (/broke its word and declared war|declared war/.test(t)) watch(); };

// ---------- achievements ----------
// They belong to the player: kept apart from the game, with a copy in every save in case the phone clears the first.
const KEY = 'duo-feats'; let mem = null; const store = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; } return mem; }, keep = () => { try { localStorage.setItem(KEY, JSON.stringify(store())); } catch {} };
const meet = () => { const a = S().hb.a || {}, s = store(); let n = 0; for (const k in a) if (!s[k]) s[k] = a[k], n++; if (n) keep(); S().hb.a = s; };
const over = () => S().over || {}, won = () => !!over().win && !S().ch, yrs = () => S().day / 365.25 - (hb().d0 || 0) / 365.25, h0 = k => hb().f[k], cnt = k => hb().n[k] || 0, gov = () => G.pol.gov(me()), free = () => alive(me()) && !G.boss(me()), od = () => S().od || {}, pact = m => N(m) && alive(m) && (G.allied(me(), m) || !!(S().mn && S().mn.d[m] && /[pb]/.test(S().mn.d[m][me()] || '')) || G.boss(m) == me());
const wars = () => S().story.filter(e => e.t.startsWith(The(me()) + ' ') && /declared war on/.test(e.t)).length, vass = () => Object.keys(S().n).filter(n => alive(n) && G.boss(n) == me()).length, fans = () => G.mn.list().filter(m => !G.boss(m) && G.pol.leans(m) == me()).length, secrets = () => S().tre.filter(t => t.sec && (t.a == me() || t.b == me()) && t.cl.some(G.live)).length, trust = () => G.powers().filter(p => p != me() && G.tr(p, me()) >= 70).length;
const GROUPS = { win: 'Winning', war: 'War', pol: 'Politics', tech: 'Discovery', odd: 'Strange days' };
/* g: group, t: name, d: what to do, ok: done? (asked every month and when the game ends), p: [have, need] for a bar, s: secret until earned.
   Other files may add their own: FEATS.myname = { g, t, d, ok }. */
globalThis.FEATS = {
  first: { g: 'win', t: 'It can be done', d: 'Win a game, any way you like.', ok: won },
  conq: { g: 'win', t: 'Last one standing', d: 'Win by conquest.', ok: () => won() && !over().pol && !over().tech },
  pol: { g: 'win', t: 'The world follows you', d: 'Win by politics.', ok: () => won() && !!over().pol },
  sun: { g: 'win', t: 'The sun is yours', d: 'Win by technology.', ok: () => won() && !!over().tech },
  poland: { g: 'win', t: 'Poland is not yet lost', d: 'Win as Poland.', ok: () => won() && me() == 'POL' },
  china: { g: 'win', t: 'The long march', d: 'Win as China.', ok: () => won() && me() == 'CHN' },
  flags: { g: 'win', t: 'Three flags', d: 'Win with three different countries.', ok: () => Object.keys(store()._w || {}).length > 2, p: () => [Object.keys(store()._w || {}).length, 3], all: 1 },
  clean: { g: 'win', t: 'Clean hands', d: 'Win without ever declaring a war.', ok: () => won() && !wars() },
  quick: { g: 'win', t: 'In a hurry', d: 'Win before 1950.', ok: () => won() && G.year() < 1950 },
  wild: { g: 'win', t: 'Stranger than fiction', d: 'Win in a wild world.', ok: () => won() && !!G.alt && G.alt.mood() == 'wild' },
  giant: { g: 'war', t: 'Giant killer', d: 'Make a great power surrender to you.', ok: () => S().story.some(e => e.t.endsWith(`surrenders to ${the(me())}.`) && named(e.t).some(n => isP(n) && n != me())) },
  four: { g: 'war', t: 'Me against the world', d: 'Be at war with four great powers at once, and still be there a year later.', ok: () => h0('four') && S().day - h0('four') > 365 && free() },
  tide: { g: 'war', t: 'Turn the tide', d: 'Lose a third of your home, then win all of it back.', ok: () => h0('low') && isP(me()) && G.homeLost(me()) < .001 },
  wall: { g: 'war', t: 'Not one step', d: 'Hold your ground in 25 battles in one game.', ok: () => cnt('held') > 24, p: () => [cnt('held'), 25] },
  sea: { g: 'war', t: 'Ruler of the waves', d: 'Have a navy as strong as the next two together.', ok: () => { const l = G.powers().filter(p => p != me()).map(G.navyOf).sort((a, b) => b - a), v = G.navyOf(me()); return v > 3 && v >= (l[0] || 0) + (l[1] || 0); } },
  calm: { g: 'war', t: 'Twenty quiet years', d: 'Stay out of every war for 20 years in a row.', ok: () => quiet() >= 20, p: () => [Math.floor(quiet()), 20] },
  chair: { g: 'pol', t: 'Head of the table', d: 'Be elected to lead the world council.', ok: () => S().sm && S().sm.chair == me() },
  fans: { g: 'pol', t: 'Everybody’s friend', d: 'Have ten lesser nations on your side without ruling them.', ok: () => fans() > 9, p: () => [fans(), 10] },
  puppet: { g: 'pol', t: 'Puppet master', d: 'Rule five vassals at once.', ok: () => vass() > 4, p: () => [vass(), 5] },
  spider: { g: 'pol', t: 'The spider', d: 'Keep four secret treaties at the same time.', ok: () => secrets() > 3, p: () => [secrets(), 4] },
  word: { g: 'pol', t: 'A word like gold', d: 'Have four great powers trust you fully.', ok: () => trust() > 3, p: () => [trust(), 4] },
  free: { g: 'pol', t: 'Let them go', d: 'Give a country its freedom.', ok: () => S().story.some(e => e.t.startsWith(The(me()) + ' ') && /independence\.$|as a free country\.$/.test(e.t)) },
  three: { g: 'pol', t: 'Third time lucky', d: 'Live under three kinds of government in one game.', ok: () => Object.keys(h0('gov') || {}).length > 2, p: () => [Object.keys(h0('gov') || {}).length, 3] },
  red: { g: 'pol', t: 'Red, white and red', d: 'Lead a communist United States.', ok: () => me() == 'USA' && gov() == 'com' },
  alps: { g: 'pol', t: 'Mountains and rising sun', d: 'Bring Japan and Switzerland together in a pact.', ok: () => me() == 'JAP' && pact('SWI') || me() == 'SWI' && G.allied('SWI', 'JAP') },
  samba: { g: 'pol', t: 'Samba in Berlin', d: 'Bring Germany and Brazil together in a pact.', ok: () => me() == 'GER' && pact('BRA') || me() == 'BRA' && G.allied('BRA', 'GER') },
  moon: { g: 'tech', t: 'Footprints', d: 'Put the first people on the Moon.', ok: () => S().hi.moon == me() },
  eye: { g: 'tech', t: 'Eye in the sky', d: 'Put a spy satellite into orbit.', ok: () => ((S().sp || {}).sat || []).some(b => b.n == me()) },
  giantp: { g: 'tech', t: 'Too big to fail', d: 'Finish one of the five giant projects.', ok: () => isP(me()) && (G.te.k(me()) || {}).pj > 0 },
  y2k: { g: 'tech', t: 'A new century', d: 'Lead a free country into the year 2000.', ok: () => G.year() >= 2000 && free() && yrs() > 10 },
  hundred: { g: 'tech', t: 'A hundred years', d: 'Play one game for a hundred years.', ok: () => yrs() >= 100, p: () => [Math.floor(yrs()), 100] },
  alien: { g: 'odd', t: 'Not today', d: 'Survive an alien invasion.', ok: () => h0('inv') && !od().inv && alive(me()) },
  hero: { g: 'odd', t: 'Champion of Earth', d: 'Take back more land from the visitors than anyone else.', ok: () => h0('hero') == me() && !od().inv },
  piano: { g: 'odd', t: 'They took the piano', d: 'Part as friends with visitors from space.', ok: () => S().story.some(e => /came in peace, and left/.test(e.t)), s: 1 },
  mabel: { g: 'odd', t: 'Old Mabel', d: 'See a sea monster come and go.', ok: () => h0('beast') && !od().b, s: 1 },
  rock: { g: 'odd', t: 'Good aim', d: 'Save the world from a falling rock.', ok: () => S().story.some(e => e.t == `${The(me())} saved the world from a falling rock.`), s: 1 },
  storm: { g: 'odd', t: 'Whatever the weather', d: 'Live through ten disasters in your own country in one game.', ok: () => cnt('dis') > 9, p: () => [cnt('dis'), 10] },
};
const quiet = () => (S().day - (h0('war') ?? hb().d0)) / 365.25;
const watch = () => { const h = hb(), m = me(), f = h.f, foes = G.enemies(m), o = od(); if (!N(m)) return;
  if (f.war == null) f.war = h.old || h.d0; if (foes.length) f.war = S().day; if (foes.filter(isP).length > 3) f.four ||= S().day; else if (S().day - (f.four || 0) < 366) delete f.four;
  if (isP(m) && G.homeLost(m) > .333) f.low = 1; (f.gov ||= {})[gov()] = 1; if (o.inv) { f.inv = 1; const v = o.inv.hero || {}, k = Object.keys(v).sort((a, b) => v[b] - v[a])[0]; if (k) f.hero = v[m] == v[k] ? m : k; } if (o.b) f.beast = 1; if (o.mine != null && o.mine != f.mine) { if (f.mine != null && o.mine > 0) h.n.dis = (h.n.dis || 0) + 1; f.mine = o.mine; }
  if (won() && !S().xc) { const w = store()._w ||= {}; if (!w[m]) { w[m] = 1; keep(); } }
  return G.hb.earn(); };
const earn = () => { const h = hb(), m = me(); // achievements
  const got = []; if (!S().ch && !S().xc) for (const k in FEATS) if (!store()[k]) { let y = false; try { y = FEATS[k].ok(); } catch {} if (y) { store()[k] = { n: m, d: S().day, ...(G.off ? { y: G.yn() } : {}) }; got.push(k); } } if (got.length) { h.a = store(); (h.got ||= []).push(...got); keep(); G.onFeat && G.onFeat(got); } return got; };
// Called when a battle ends in the player's favor while defending.
const held = (id, won1, B) => { if (S() && !won1 && B && B.fought && S().r[id].c == me() && B.an != me()) { const h = hb(); h.n.held = (h.n.held || 0) + 1; } };
const finish = () => { names(); snap(); watch(); };

// ---------- joining the game ----------
const fresh0 = G.fresh; G.fresh = (...a) => { const r = fresh0(...a); G.S.hb = { raw: 1 }; return r; };
const load0 = G.load; G.load = o => { const r = load0(o); if (S().hb && S().hb.v) meet(); else hb(); return r; };
const month0 = G.hi.month; G.hi.month = mon => { month0(mon); tick(mon); };
return { nameAt, get: hb, film, snap, finish, held, watch, kindOf, weight, named, store, keep, again: () => { mem = null; }, earn, KIND, GROUPS, page, get feats() { return store(); } };
})();
