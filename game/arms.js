// Units of your own design. A country takes an ordinary type as the body, picks a weapon, protection and an engine (or what stood for them in its age),
// adds one speciality and gives it a name. The design then joins TYPES or SHIPS as a unit only that country has, so mixes, fleets, battles and the map treat it like any other.
// The great powers of the computer do the same. Rules only, the screens are in armsview.js. Saved in S.dz, everything else is worked out from it. Own dice.
'use strict';
// days: until a new design serves, and until a modernised one does. w: its share in the class, like the numbers in TYPES. old: what is left of its edge after each age. cheap: designs cost a little less than they are worth.
globalThis.DZRULE = { days: 120, redo: 60, w: 6, old: .9, least: .73, cheap: .97, a: [.84, 1, 1.2], df: [.84, 1, 1.2], s: [.88, 1, 1.14], load: [1.08, 1.04, 1, .94, .86] };
globalThis.DZKIND = ['Soldiers', 'Tanks', 'Guns', 'Planes', 'Ships'];
// t: name, d: what it does, k: the classes that can have it (4 = ships), on: ground where it fights better, x: other numbers, c: price
globalThis.DZEXTRA = {
  rough: { t: 'Hills and forest', d: 'Better in hills, forest and mountains.', k: [0, 1, 3], on: ['forest', 'hills', 'mountain'], c: 1.05 },
  open: { t: 'Open country', d: 'Better on plains and in the desert.', k: [1, 2, 3], on: ['plains', 'desert'], c: 1.05 },
  city: { t: 'Street fighting', d: 'Better in cities.', k: [0, 1, 2], on: ['city'], c: 1.02 },
  heat: { t: 'Jungle and desert', d: 'Better in jungle and desert.', k: [0, 3], on: ['jungle', 'desert'], c: 1.03 },
  wall: { t: 'Wall breakers', d: 'Forts and walls trouble them only half as much.', k: [0, 2], x: { wall: .5 }, c: 1.04 },
  shore: { t: 'Beach landings', d: 'Land from the sea much better.', k: [0], x: { shore: .6 }, c: 1.04 },
  sky: { t: 'Sky watch', d: 'Keep enemy planes away from your troops.', k: [2], x: { sky: 1 }, c: 1.05 },
  few: { t: 'Small crew', d: 'Need far fewer recruits.', k: [1, 2, 3], x: { m: .55 }, c: 1.03 },
  cheap: { t: 'Simple to build', d: 'A little weaker, and a good deal cheaper.', k: [0, 1, 2, 3, 4], x: { a: .93, df: .93, gun: .93 }, c: .82 },
  hunt: { t: 'Hunter', d: 'Finds submarines and raiders better.', k: [4], x: { hunt: 1.35 }, c: 1.05 },
  raid: { t: 'Raider', d: 'Sinks more enemy trade.', k: [4], x: { raid: 1.35 }, c: 1.05 },
  land: { t: 'Landing support', d: 'Helps troops ashore more.', k: [4], x: { land: 1.5 }, c: 1.05 },
};
// What the three parts are called, by class and by age: four ages before 1936, then the five eras. light, normal, heavy | ...
globalThis.DZPARTS = [
  [['Weapon', 'Protection', 'Pace'],
    'Javelins,Spears and swords,Long pikes|Shields only,Bronze and linen,Full bronze|Heavy packs,Steady march,Forced march', 'Axes and knives,Swords and spears,Great axes|Padded coats,Mail shirts,Plate and mail|Heavy packs,Steady march,Ponies for all', 'Light muskets,Muskets,Muskets and grenades|Cloth coats,Leather coats,Breastplates|Heavy packs,Drill step,Light packs', 'Carbines,Repeating rifles,Rifles and machine guns|Cloth uniforms,Field kit,Steel helmets|On foot,Trains to the front,Bicycles',
    'Bolt-action rifles,Rifles and light machine guns,Submachine guns and mortars|Cloth and helmets,Field kit,Steel plates|On foot,Trucks,Half-tracks', 'Old rifles,Assault rifles,Rifles and rockets|Helmets,Flak vests,Heavy vests|On foot,Trucks,Helicopters', 'Carbines,Smart rifles,Rifles and guided missiles|Light vests,Ceramic plates,Full body armour|Trucks,Armoured trucks,Tiltrotors', 'Needle guns,Smart rifles,Rail rifles|Woven armour,Powered vests,Powered suits|Trucks,Hover trucks,Jump packs', 'Pulse guns,Beam rifles,Plasma lances|Second skin,Living armour,Force shields|Hover sleds,Jump packs,Drop pods'],
  [['Weapon', 'Armour', 'Engine'],
    'Javelins,Spears,Long lances|Hide,Bronze scales,Bronze for all|Farm animals,Trained animals,The king’s stables', 'Bows,Spears and swords,Couched lances|Leather,Mail,Plate|Ponies,Riding horses,Warhorses', 'Sabres,Pistols and sabres,Carbines and lances|Cloth,Breastplate,Three-quarter armour|Farm horses,Cavalry horses,Thoroughbreds', 'Sabres,Carbines,Machine guns|Cloth,Steel shields,Riveted plates|Tired horses,Fresh horses,Petrol engine',
    'Machine guns,75 mm gun,88 mm gun|Thin plates,Sloped plates,Thick plates|Truck engine,Diesel engine,Aircraft engine', '90 mm gun,105 mm gun,120 mm gun|Light steel,Cast steel,Layered steel|Petrol engine,Diesel engine,Gas turbine', '105 mm gun,120 mm gun,140 mm gun and missiles|Light alloy,Composite,Composite and reactive blocks|Diesel engine,Turbo diesel,Gas turbine', 'Autocannon,Smart gun,Rail gun|Light composite,Active armour,Double active armour|Hybrid drive,Electric drive,Fuel cells', 'Pulse gun,Heavy rail gun,Plasma cannon|Smart skin,Self-healing armour,Force shield|Tracks,Hover drive,Gravity drive'],
  [['Weapon', 'Crew cover', 'Transport'],
    'Light frame,Strong frame,Giant frame|None,Hides,Roof and wet hides|Oxen,Mules,Horses', 'Small stones,Heavy stones,Gunpowder shot|None,Wooden screens,Timber roof|Oxen,Mules,Teams of horses', 'Six-pounder,Twelve-pounder,Twenty-four-pounder|None,Wicker baskets,Earth and timber|Oxen,Horse teams,Galloping teams', 'Light shells,High explosive,Heavy howitzer|None,Steel shield,Dugout kit|Horse teams,Railway,Motor tractors',
    '75 mm gun,105 mm gun,155 mm gun|Open mount,Gun shield,Armoured cab|Horses,Trucks,Tracks', '105 mm gun,155 mm gun,203 mm gun|Gun shield,Armoured cab,Closed turret|Trucks,Tracks,Airlift', '105 mm gun,155 mm gun,Guided rockets|Truck cab,Armoured cab,Closed turret|Trucks,Fast tracks,Airlift', 'Smart shells,Rail gun,Long rail gun|Truck cab,Robot turret,Active armour|Electric trucks,Fast tracks,Hover drive', 'Beam gun,Plasma mortar,Sun lance|Smart skin,Robot fortress,Force shield|Hover drive,Gravity drive,Folding in space'],
  [['Weapon', 'Protection', 'Engine'],
    'Slings,Javelins,Bows|None,Small shield,Leather and shield|Ponies,Light horses,Desert horses', 'Slings,Short bows,Composite bows|None,Small shield,Mail|Ponies,Light horses,Steppe horses', 'Pistols,Sabres,Carbines|None,Leather,Light breastplate|Ponies,Light horses,Hunters', 'Rifle,Machine gun,Two guns and bombs|Canvas,Wood and canvas,Steel seat|80 horsepower,160 horsepower,300 horsepower',
    'Machine guns,Cannon,Cannon and rockets|Bare metal,Armoured seat,Armoured cockpit|In-line engine,Radial engine,Supercharged engine', 'Cannon,Heat-seeking missiles,Radar missiles|Light frame,Armoured belly,Titanium tub|Small turbine,Strong turbine,Twin turbines', 'Cannon,Long-range missiles,Smart bombs and missiles|Light frame,Decoys,Decoys and titanium|Small turbine,Twin turbines,High-thrust turbines', 'Micro missiles,Hypersonic missiles,Laser cannon|Light frame,Decoy drones,Smart skin|Electric fans,Twin jets,Scramjet', 'Pulse guns,Beam cannon,Plasma torpedoes|Smart skin,Mirror hull,Force shield|Scramjet,Fusion drive,Gravity drive'],
  [['Weapon', 'Hull', 'Drive'],
    'Archers,Bronze ram,Ram and catapult|Light planks,Oak,Double oak|One row of oars,Two rows,Three rows', 'Archers,Ram and archers,Fire pots|Light planks,Oak,Castles of oak|Oars,Oars and sail,Two masts', 'Small cannon,A row of cannon,Two decks of cannon|Pine,Oak,Double oak|Two masts,Three masts,Copper bottom', 'Small shells,Rifled guns,Heavy turret guns|Wood,Iron plates,Hardened steel|Sail and steam,Steam,Steam turbine',
    'Light guns,Guns and torpedoes,Heavy guns and torpedoes|Thin steel,Armoured steel,Double steel|Old boilers,Steam turbines,High-pressure turbines', 'Guns,Missiles,Cruise missiles|Aluminium,Steel,Double hull|Diesel,Gas turbine,Nuclear reactor', 'Gun and missiles,Missile cells,Twice the missile cells|Aluminium,Stealth steel,Double stealth hull|Diesel,Gas turbine,Nuclear reactor', 'Smart missiles,Laser,Rail gun|Composite,Stealth hull,Active armour|Electric drive,Water jets,Small reactor', 'Pulse guns,Heavy rail guns,Plasma lances|Smart hull,Self-healing hull,Force shield|Water jets,Fusion drive,Gravity drive'],
];
const DZNAMES = ['Flint,Ember,Bramble,Granite,Lantern,Thistle,Redoubt,Hearth,Gauntlet,Vanguard,Beacon,Ironwood', 'Badger,Bison,Mastiff,Basilisk,Rhino,Boar,Grizzly,Warden,Wolverine,Stallion,Juggernaut,Nightshade', 'Thunder,Anvil,Hailstone,Bellow,Drumfire,Firebrand,Echo,Avalanche,Hammer,Basalt,Landslide,Quake', 'Kestrel,Swift,Shrike,Heron,Gale,Comet,Goshawk,Petrel,Mistral,Starling,Wasp,Zephyr', 'Resolute,Vigilant,Northwind,Leviathan,Trident,Marlin,Osprey,Undaunted,Barracuda,Kraken,Steadfast,Albatross'].map(s => s.split(','));
G.dz = (() => {
const { N, clamp, isP, alive, powers, the, The } = G, S = () => G.S, me = () => G.S.me, K = DZRULE, TE = G.te, NV = G.nv, LIVE = new Set();
const D = () => S().dz ||= { u: 0, rs: ((S().seed0 || S().seed || 7) ^ 0x2f6e2b1) | 0, n: {}, o: [] }, of = n => D().n[n] || [], roll = () => { const s = D(); s.rs = s.rs + 0x6D2B79F5 | 0; let t = s.rs; t = Math.imul(t ^ t >>> 15, 1 | t); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[Math.floor(roll() * a.length)];
const period = () => G.age() < 5 ? G.age() - 1 : 4 + TE.era(), kOf = b => SHIPS[b] ? 4 : TYPES[b] ? TYPES[b].k : -1, X = x => DZEXTRA[x] || {};
const clean = s => String(s || '').replace(/[<>&"'`\\:]/g, c => c == "'" ? '’' : '').replace(/\s+/g, ' ').trim().slice(0, 20), roman = v => ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'][v] ?? ' ' + v;
const label = r => r.nm + roman(r.mk || 1), slots = (k, p = period()) => DZPARTS[k][0].map((t, i) => i < 2 || k != 1 && k != 3 ? t : p < 3 ? 'Mounts' : p < 4 && k == 1 ? 'Drive' : t), parts = (k, p = period()) => DZPARTS[k][1 + p].split('|').map(s => s.split(','));
const fresh = () => { for (const k in TE.KC) delete TE.KC[k]; };
// ---------- what a design is worth ----------
// r: { b: body, p: [weapon, protection, engine] each 0 to 2, x: speciality, g: the age it was made for }
const body = r => TYPES[r.b] || SHIPS[r.b], edge = r => Math.max(K.least, Math.pow(K.old, Math.max(0, period() - r.g)));
const numbers = r => { const b = body(r), k = kOf(r.b), [w, a, e] = r.p, x = X(r.x), y = x.x || {}, s = K.s[e] * K.load[w + a], q = edge(r), rd = v => Math.round(v * 1000) / 1000;
  if (k == 4) { const gun = K.a[w] * (y.gun || 1), hull = K.df[a]; return { k, cost: Math.round(b.cost * Math.pow(gun * hull, .9) * Math.pow(s, .4) * (x.c || 1) * K.cheap * 10) / 10, gun: rd(b.gun * gun * q), land: rd(b.land * Math.sqrt(gun) * (y.land || 1) * q), raid: rd(b.raid * s * (y.raid || 1) * q), hunt: rd(b.hunt * s * (y.hunt || 1) * q), hull: rd(hull) }; }
  // A plane's strength is one number in the rules, so all three parts go into it. Protection also brings crews home, which saves recruits.
  const fly = k == 3, m = (y.m || 1) * (fly ? [1.25, 1, .75][a] : 1), at = (fly ? [.88, 1, 1.13][w] * [.97, 1, 1.03][a] * [.91, 1, 1.09][e] * (w + a > e + 2 ? .95 : 1) : K.a[w]) * (y.a || 1), df = (fly ? at : K.df[a]) * (y.df || 1) / (fly ? y.df || 1 : 1), sp = fly ? K.s[e] : s;
  const c = (fly ? Math.pow(at, .85) : Math.pow(.55 * at + .45 * df, .62) * Math.pow(sp, .3)) * (x.c || 1) * K.cheap, on = [...new Set([...(b.on || []), ...(x.on || [])])];
  const o = { k, a: rd((b.a ?? 1) * at * q), df: rd((b.df ?? 1) * df * q), s: rd((b.s ?? 1) * sp), c: rd((b.c ?? 1) * c), m: rd((b.m ?? 1) * m) }; if (on.length) o.on = on; for (const f of ['wall', 'shore', 'sky']) { const v = Math.max(b[f] || 0, y[f] || 0); if (v) o[f] = v; } return o; };
// The same as multiples of its body, for the screens: { a: 1.2, ... }
const versus = r => { const v = numbers(r), b = body(r), o = {}; for (const f of v.k == 4 ? ['gun', 'hull', 'raid', 'hunt', 'land', 'cost'] : ['a', 'df', 's', 'c', 'm']) { const z = b[f] ?? 1; if (z) o[f] = v[f] / z; } return o; };
const line = r => { const k = kOf(r.b), P = parts(k, clamp(r.g, 0, 8)), l = r.p.map((v, i) => P[i][v]).filter(Boolean), t = l.map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join(', '); return `${t}.${X(r.x).d ? ' ' + X(r.x).d : ''}`; };
// ---------- in and out of the lists the rest of the game reads ----------
const put = (n, r, gone) => { const b = body(r); if (!b) return false; const v = numbers(r), k = v.k, low = b.name.toLowerCase(), o = { ...v, of: n, like: r.b, dz: 1, name: `${label(r)} ${low}`, d: line(r), age: b.age || 5 }; if (b.old) o.old = b.old; if (gone) o.need = '-'; delete o.k;
  if (k == 4) SHIPS[r.i] = { ...o, many: `${label(r)} ${b.many}` }; else TYPES[r.i] = { ...o, k, w: K.w }; LIVE.add(r.i); return true; };
const drop = i => { delete TYPES[i]; delete SHIPS[i]; LIVE.delete(i); };
const sail = () => { NV.keys(); NV.touch(); };
const load = s => { const ship = [...LIVE].some(i => SHIPS[i]); for (const i of [...LIVE]) drop(i); const z = s && s.dz; if (z) { for (const n in z.n) for (const r of z.n[n]) if (!r.at) put(n, r); for (const o of z.o) put(o.n, o, 1); } fresh(); if (ship || z) sail(); };
const again = () => { for (const n in D().n) for (const r of D().n[n]) if (!r.at) put(n, r); for (const o of D().o) put(o.n, o, 1); fresh(); NV.touch(); };
// ---------- what can be designed ----------
const bodies = (n, k) => k == 4 ? Object.keys(SHIPS).filter(b => !SHIPS[b].of && NV.canBuild(b, n)) : TE.kinds(n, k).filter(b => !TYPES[b].of && TE.known(n, b));
const extras = k => Object.keys(DZEXTRA).filter(x => DZEXTRA[x].k.includes(k)), now = (n, k) => of(n).find(r => !r.at && kOf(r.b) == k), next = (n, k) => of(n).find(r => r.at && kOf(r.b) == k), free = n => [0, 1, 2, 3, 4].filter(k => !now(n, k) && !next(n, k) && bodies(n, k).length && (k < 4 || coastal(n)));
const coastal = n => Object.keys(NV.coast(n)).length > 0, stale = (n, k) => { const r = now(n, k); return !!r && r.g < period(); };
const near = (n, r, k = kOf(r.b)) => { const a = body(r), f = b => { const c = TYPES[b] || SHIPS[b]; return k == 4 ? Math.abs(Math.log(a.cost / c.cost)) + Math.abs(a.raid - c.raid) * .2 + Math.abs(a.hunt - c.hunt) * .4 : Math.abs((a.a ?? 1) - (c.a ?? 1)) + Math.abs((a.df ?? 1) - (c.df ?? 1)) + Math.abs((a.s ?? 1) - (c.s ?? 1)) * .7 - (c.w > 3 ? .06 : 0); }; return bodies(n, k).sort((x, y) => f(x) - f(y))[0]; };
const name = (n, k) => { const l = DZNAMES[k], used = new Set(Object.values(D().n).flat().map(r => r.nm)), f = l.filter(x => !used.has(x)); return pick(f.length ? f : l); };
const fits = (n, r) => { const k = kOf(r.b); return k >= 0 && bodies(n, k).includes(r.b) && r.p.length == 3 && r.p.every(v => v === 0 || v === 1 || v === 2) && (!r.x || extras(k).includes(r.x)); };
// Starts work on a design. It takes the place of the one it follows when it is ready.
const order = (n, r) => { if (!fits(n, r)) return null; const k = kOf(r.b), was = now(n, k), nm = clean(r.nm) || name(n, k), same = was && was.nm == nm, l = D().n[n] ||= [], i = l.findIndex(q => q.at && kOf(q.b) == k); if (i >= 0) l.splice(i, 1); const q = { i: `z${++D().u}_${r.b}_`, b: r.b, p: r.p.slice(), nm, g: period(), at: S().day + (same ? K.redo : K.days), ...(r.x ? { x: r.x } : {}), ...(same ? { mk: (was.mk || 1) + 1 } : {}) }; l.push(q); return q; };
const renew = (n, k) => { const r = now(n, k); return r ? order(n, { ...r, b: bodies(n, k).includes(r.b) ? r.b : near(n, r) }) : null; };
const cancel = (n, k) => { D().n[n] = of(n).filter(r => !(r.at && kOf(r.b) == k)); };
// Ships at sea keep the old plans until the last one is gone. New ones are built to the new plans.
const retire = (n, r, to) => { const q = N(n) && TE.k(n) && TE.k(n).mix; if (kOf(r.b) < 4) { if (q && q[r.i] != null) { if (to) q[to] = q[r.i]; delete q[r.i]; } drop(r.i); return; }
  let used = G.dep && G.dep.holds(r.i) ? 1 : 0; for (const f of NV.F()) { const h = f.s[r.i] || 0, w = f.w[r.i] || 0; if (to && w > h) { f.w[to] = (f.w[to] || 0) + w - h; if (h) f.w[r.i] = h; else delete f.w[r.i]; } if (h || f.w[r.i]) used = 1; } if (used) { const o = { ...r, n }; D().o.push(o); put(n, o, 1); } else drop(r.i); };
const serve = (n, q) => { const k = kOf(q.b), was = now(n, k); delete q.at; if (!bodies(n, k).includes(q.b)) { const b = near(n, q, k); if (b) q.b = b, q.i = `z${++D().u}_${b}_`; } put(n, q); if (k == 4) NV.keys(); if (was) { D().n[n] = of(n).filter(r => r != was); retire(n, was, q.i); } fresh(); if (k == 4) sail();
  const t = TYPES[q.i] || SHIPS[q.i]; if (n == me()) { G.stop({ k: 'arrive', t: q.i }); G.news(`Your own design enters service: the ${t.name}.`, 'good', [n]); } else if (G.atWar(n, me()) || G.reach(me(), n)) G.news(`${The(n)} fields a design of its own: the ${k == 4 ? t.name : t.name}.`, '', [n]); };
// The body a design was built on has left service, or a new age has begun: the makers carry it over as well as they can, and its edge wears off until it is modernised.
const carry = (n, r) => { const k = kOf(r.b), b = near(n, r); if (!b) { D().n[n] = of(n).filter(q => q != r); retire(n, r); return; } const old = { ...r }; r.b = b; r.i = `z${++D().u}_${b}_`; put(n, r); if (k == 4) NV.keys(); retire(n, old, r.i); fresh(); if (k == 4) sail(); };
// ---------- the designers of the other powers ----------
const taste = n => { const P = POWERS[n], b = P ? P.bold : .4, w = roll() < .25 + b * .6 ? 2 : roll() < .5 ? 1 : 0, a = w == 2 ? roll() < .35 ? 2 : roll() < .6 ? 1 : 0 : roll() < .7 ? 2 : 1, e = w + a > 2 ? roll() < .6 ? 2 : 1 : Math.floor(roll() * 3); return [w, a, e]; };
const ground = n => { const c = {}; for (const r of MAP.R) { const o = S().r[r.id].c; if (o == n || r.n.some(x => S().r[x].c == n)) c[r.t] = (c[r.t] || 0) + 1; } return c; };
const think = n => { const l = of(n); if (l.some(r => r.at)) return; const old = l.find(r => r.g < period()); if (old) { if (roll() < .14) renew(n, kOf(old.b)); return; }
  const age = S().day - (G.t0 || 0), want = age < 150 ? 0 : age < 1500 ? 1 : age < 4000 ? 2 : 3; if (l.length >= want || roll() > .09) return; const m = G.mod(n), c = free(n); if (!c.length) return;
  const wt = k => k == 4 ? Math.min(3, G.navyOf(n) * .25) : [1.3, 1.6, 1, .8][k] * ((m.atk || [])[k] || 1) * (G.count(n, k) ? 1 : .2) / ((m.cost || [])[k] || 1), tot = G.sum(c.map(wt)); let q = roll() * tot, k = c[0]; for (const x of c) if ((q -= wt(x)) <= 0) { k = x; break; }
  const B = bodies(n, k), b = B.sort((x, y) => (y == '') - (x == '') || ((TYPES[y] || {}).w || 2) * (.5 + roll()) - ((TYPES[x] || {}).w || 2) * (.5 + roll()))[0], g = ground(n), E = extras(k), ew = x => DZEXTRA[x].on ? G.sum(DZEXTRA[x].on.map(t => g[t] || 0)) / 4 : 1, x = E.sort((p, q) => ew(q) * (.4 + roll()) - ew(p) * (.4 + roll()))[0]; order(n, { b, p: taste(n), x, nm: name(n, k) }); };
let era = -1; const tick = () => { const s = S(), d = D(); let p = period(); if (era != p) { era = p; again(); } // an age has passed: every edge is worked out again
  for (const n in d.n) { for (const r of d.n[n].slice()) if (r.at && s.day >= r.at) serve(n, r); }
  if (s.day % 30 != 11) return;
  for (const n in d.n) { if (!alive(n)) { for (const r of d.n[n]) if (!r.at) retire(n, r); delete d.n[n]; sail(); fresh(); continue; } for (const r of d.n[n].slice()) if (!r.at && !bodies(n, kOf(r.b)).includes(r.b)) carry(n, r); }
  if (d.o.length) { const keep = d.o.filter(o => G.dep && G.dep.holds(o.i) || NV.F().some(f => f.s[o.i] || f.w[o.i])); if (keep.length < d.o.length) { for (const o of d.o) if (!keep.includes(o)) drop(o.i); d.o = keep; sail(); } }
  for (const n of powers()) if (n != me() && TE.k(n)) think(n); };
const fresh0 = G.fresh, load0 = G.load; G.fresh = (...a) => { load(null); era = -1; return fresh0(...a); }; G.load = o => { load(o); const s = load0(o); if (s.dz) { again(); era = period(); } return s; };
(G.advice ||= []).push(['designs', n => { if (!isP(n) || !TE.k(n) || S().day - (G.t0 || 0) < 60) return; const k = [0, 1, 2, 3, 4].find(k => stale(n, k) && !next(n, k)), r = k != null && now(n, k); return r ? { k: 'do', w: 34, t: `Your ${label(r)} design is getting old`, d: 'It was made for an earlier age. One tap brings it up to date.', a: 'designs', b: 'See your designs' } : !of(n).length ? { k: 'do', w: 27, t: 'Design a unit of your own', d: 'Pick its weapon, armour and engine, and give it a name. It costs nothing but time.', a: 'designs', b: 'Design one' } : null; }]);
return { D, of, now, next, free, bodies, extras, parts, slots, period, numbers, versus, line, label, clean, name, order, renew, cancel, stale, edge, fits, tick, load, kOf, coastal, carry };
})();
