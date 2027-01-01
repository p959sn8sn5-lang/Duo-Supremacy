// All the numbers that describe countries. To add a playable power, add one entry to POWERS and give it regions in the map.
'use strict';
globalThis.UNITS = [
  { id: 'inf', name: 'Infantry', one: 'infantry', cost: 10, mp: 10, atk: 1, def: 1.7, hp: 1, kmd: 45 },
  { id: 'tan', name: 'Tanks', one: 'tank', cost: 28, mp: 4, atk: 3.4, def: 2.1, hp: 1.7, kmd: 90 },
  { id: 'art', name: 'Artillery', one: 'artillery', cost: 18, mp: 5, atk: 2.4, def: 1.9, hp: .8, kmd: 40 },
  { id: 'air', name: 'Planes', one: 'plane', cost: 24, mp: 2, atk: 1.7, def: 1.5, hp: 1, kmd: 250 },
];
// What factories can make: the four units, then industry, then navy.
globalThis.MAKE = [...UNITS.map(u => ({ name: u.name, cost: u.cost })), { name: 'Factories', cost: 15 }, { name: 'Navy', cost: 40 }];
globalThis.TERRAIN = { // def: how much the defender gains. tan: what tanks are worth there.
  plains: { name: 'Plains', def: 1, tan: 1.1 }, hills: { name: 'Hills', def: 1.2, tan: .8 }, forest: { name: 'Forest', def: 1.15, tan: .75 },
  mountain: { name: 'Mountains', def: 1.5, tan: .45 }, jungle: { name: 'Jungle', def: 1.3, tan: .45 }, city: { name: 'City', def: 1.25, tan: .6 }, desert: { name: 'Desert', def: 1.05, tan: 1.1 },
};
/* A power:
   core: home regions, lost ones count towards surrender. falls: share of home that must be lost before it surrenders.
   army: {region: [infantry, tanks, artillery, planes]}. make: starting factory orders.
   mods: cost/atk/def are per unit type, the rest are multipliers (1 = normal).
   aims: what the computer wants: [target, year, eagerness, 'war' or 'court'].
   honour: 0..1, how likely the computer is to keep its word. */
globalThis.POWERS = {
  USA: { name: 'United States', adj: 'American', color: '#3f8f83', leader: 'President Walter Harlan', cap: 'NYC', level: 'Relaxed start', core: ['NYC', 'CHI', 'TEX', 'CAL'], falls: .6, navy: 10, honour: .85, bold: .15, infl: 1.1, mp: 200,
    army: { NYC: [2, 0, 1, 1], TEX: [1, 0, 0, 0], CAL: [1, 0, 0, 1], PHI: [1, 0, 0, 0], HAW: [1, 0, 0, 0] }, make: [1, 1, 1, 2, 4, 2],
    plus: [['Arsenal of the world', 'By far the largest industry on the map, and most of the world’s oil.'], ['Two oceans', 'Enemies landing in your home regions fight at 60% strength.']],
    minus: [['Great Depression', 'Factories start at under half speed. They wake up as world tension rises, or at once if you are at war.'], ['Neutrality laws', 'You can’t declare war or sign an open alliance until world tension reaches 40. Secret ones are allowed.']],
    mods: { landDef: .6 }, aims: [], tip: 'Sell industry and oil for influence and favours. Pick your side in secret before the laws allow it.' },
  GER: { name: 'Germany', adj: 'German', color: '#8d4a3c', leader: 'Chancellor Konrad Veltin', cap: 'BER', level: 'Aggressive', core: ['BER', 'HAM', 'RHI', 'BAV', 'SIL', 'EPR'], falls: .6, navy: 3, honour: .3, bold: .9, infl: 1, mp: 220,
    army: { BER: [4, 1, 1, 1], RHI: [3, 1, 1, 1], BAV: [2, 0, 0, 0], SIL: [2, 0, 0, 0], EPR: [2, 0, 0, 0] }, make: [3, 2, 1, 2, 3, 0],
    plus: [['Massed armour', 'Tanks attack 25% harder and move faster.'], ['Rearmament', 'Infantry, tanks, artillery and planes cost 15% less.']],
    minus: [['Almost no oil', 'Without oil from deals or conquest, tanks and planes soon fight at half strength.'], ['Watched by everyone', 'Each of your attacks raises world tension by half as much again.']],
    mods: { atk: [1, 1.25, 1, 1], spdTan: 1.35, cost: [.85, .85, .85, .85, 1, 1], tension: 1.5 }, aims: [['AUT', 1937.6, .8, 'court'], ['CZE', 1938.7, .8, 'war'], ['POL', 1939.5, .8, 'war'], ['FRA', 1940.3, .6, 'war'], ['SOV', 1941.4, .6, 'war']], tip: 'You sit between rivals. Make sure only one of them fights you at a time.' },
  JAP: { name: 'Japan', adj: 'Japanese', color: '#b9853b', leader: 'Prime Minister Ishida Masaru', cap: 'TOK', level: 'Aggressive', core: ['TOK', 'OSA'], falls: .6, navy: 9, honour: .45, bold: .85, infl: .9, mp: 160,
    army: { TOK: [2, 0, 1, 2], OSA: [3, 0, 1, 1], KOR: [2, 0, 0, 0], MAN: [6, 1, 1, 1], TAI: [1, 0, 0, 0] }, make: [3, 0, 1, 2, 3, 2],
    plus: [['Hardened infantry', 'Infantry attack 20% harder, and jungle does not slow them down.'], ['Carrier navy', 'Landings from the sea lose half the usual penalty.']],
    minus: [['Imported oil', 'You own no oil fields. The nearest are in the East Indies.'], ['Army against navy', 'The services compete for steel, so tanks cost 40% more and artillery 15% more.']],
    mods: { atk: [1.2, 1, 1, 1], cost: [1, 1.4, 1.15, 1, 1, 1], land: 1, jungle: 1 }, aims: [['CHN', 1937.5, .9, 'war'], ['SIA', 1940.5, .4, 'court'], ['NED', 1941.3, .5, 'war'], ['FRA', 1940.8, .4, 'war'], ['USA', 1941.9, .35, 'war']], tip: 'China is huge. Decide early whether to take it, or to sail south for oil.' },
  SOV: { name: 'Soviet Union', adj: 'Soviet', color: '#a8353f', leader: 'Premier Viktor Sorokin', cap: 'MOW', level: 'Slow giant', core: ['MOW', 'LEN', 'MIN', 'KIE', 'DON', 'CAU', 'VOL', 'URA'], falls: .7, navy: 2, honour: .45, bold: .5, infl: .9, mp: 420,
    army: { MOW: [4, 2, 2, 2], LEN: [3, 0, 1, 1], MIN: [3, 1, 0, 0], KIE: [4, 1, 1, 1], CAU: [1, 0, 0, 0], VLA: [3, 0, 1, 1], KAZ: [1, 0, 0, 0] }, make: [3, 2, 2, 1, 4, 0],
    plus: [['Endless reserves', 'Twice the recruits of a normal power.'], ['Winter and distance', 'Your units defend 20% better on home soil, and enemies lose men there from December to February.']],
    minus: [['Officer purges', 'Your attacks are 25% weaker until 1941.'], ['Nobody trusts you', 'Every leader asks for more before signing anything.']],
    mods: { mp: 2, home: 1.2, trust: 7 }, aims: [['FIN', 1939.9, .5, 'war'], ['BAL', 1940.4, .6, 'court'], ['ROU', 1940.5, .3, 'war'], ['POL', 1940.5, .25, 'war']], tip: 'Build industry, and use treaties to buy the time you need until 1941.' },
  ITA: { name: 'Italy', adj: 'Italian', color: '#5f8f45', leader: 'Prime Minister Ugo Ferrante', cap: 'ROM', level: 'Schemer', core: ['ROM', 'MIL', 'SIC', 'SAR'], falls: .5, navy: 5, honour: .25, bold: .6, infl: 1.25, mp: 130,
    army: { MIL: [4, 0, 1, 1], ROM: [2, 0, 1, 1], LBY: [2, 0, 0, 0], SOM: [7, 0, 2, 1] }, make: [3, 1, 1, 1, 3, 1],
    plus: [['Plays both sides', 'Secret treaties you sign leak half as often, and you earn 25% more influence.'], ['Middle of the sea', 'A strong Mediterranean navy close to France, Greece and the Suez route.']],
    minus: [['Thin industry', 'The smallest economy of the older great powers.'], ['Old equipment', 'Tanks and artillery fight 20% weaker.']],
    mods: { atk: [1, .8, .8, 1], def: [1, .8, .8, 1], leak: .5 }, aims: [['ALB', 1939.2, .7, 'war'], ['GRE', 1940.6, .5, 'war'], ['YUG', 1941, .4, 'war'], ['FRA', 1940.5, .3, 'war']], tip: 'You are too weak to win alone. Sell your support to whoever pays most, then decide.' },
  GBR: { name: 'Britain', adj: 'British', color: '#8a6bb0', leader: 'Prime Minister Edmund Harcourt', cap: 'LON', level: 'Worldwide', core: ['LON', 'MID', 'SCO'], falls: .65, navy: 12, honour: .8, bold: .2, infl: 1.5, mp: 110,
    army: { LON: [2, 1, 1, 2], MID: [1, 0, 0, 1], EGY: [1, 0, 0, 0], PAL: [1, 0, 0, 0], DEL: [2, 0, 0, 0], MAL: [1, 0, 0, 0], QUE: [1, 0, 0, 0], AUS: [1, 0, 0, 0] }, make: [1, 1, 1, 3, 3, 2],
    plus: [['Ruler of the seas', 'The largest navy. Anyone crossing the sea to reach you pays for it.'], ['Voice of an empire', 'You earn 50% more influence, and Iraq brings oil.']],
    minus: [['Tiny army', 'You start with few soldiers and infantry cost 20% more.'], ['Spread thin', 'Regions on five continents to guard, and recruits are short.']],
    mods: { cost: [1.2, 1, 1, .9, 1, 1] }, aims: [], tip: 'Use influence and money to keep the continent divided, and let allies do the fighting on land.' },
  FRA: { name: 'France', adj: 'French', color: '#4a7fc1', leader: 'Premier Étienne Vauclain', cap: 'PAR', level: 'Under threat', core: ['PAR', 'LOR', 'BRE', 'LYO'], falls: .5, navy: 6, honour: .7, bold: .2, infl: .6, mp: 130,
    army: { PAR: [3, 1, 2, 1], LOR: [5, 0, 1, 1], LYO: [2, 0, 0, 0], ALG: [1, 0, 0, 0], SYR: [1, 0, 0, 0], IDC: [1, 0, 0, 0] }, make: [2, 1, 2, 1, 4, 0],
    plus: [['Border forts', 'Lorraine is fortified, so its defenders fight 60% better.'], ['Heavy guns', 'Artillery hits 20% harder.']],
    minus: [['Governments keep falling', 'You earn 40% less influence.'], ['Slow doctrine', 'Units move 30% slower, and France surrenders once half its home is lost.']],
    mods: { atk: [1, 1, 1.2, 1], def: [1, 1, 1.2, 1], spd: .7, fort: { LOR: 1.6 } }, aims: [], tip: 'Lorraine will hold. Worry about the way around it, and about who stands on Germany’s other side.' },
  POL: { name: 'Poland', adj: 'Polish', color: '#c9708e', leader: 'President Jan Zawilski', cap: 'WAR', level: 'Very hard', core: ['WAR', 'POZ', 'KRA', 'LWO', 'WIL'], falls: 1, navy: 1, honour: .7, bold: .25, infl: 1, mp: 120,
    army: { WAR: [3, 0, 1, 1], POZ: [2, 0, 0, 0], KRA: [2, 0, 0, 0], LWO: [1, 0, 0, 0], WIL: [2, 0, 0, 0] }, make: [4, 0, 2, 1, 3, 0],
    plus: [['Codebreakers', 'Your spies nearly always succeed, are never caught, and overhear one secret a year for free.'], ['Never surrenders', 'Poland fights on until its last region falls. Infantry defend 15% better.']],
    minus: [['Between giants', 'Flat land, and two strong neighbours who both want it.'], ['Young industry', 'Few factories, and tanks cost 20% more.']],
    mods: { def: [1.15, 1, 1, 1], cost: [1, 1.2, 1, 1, 1, 1], spy: 1 }, aims: [], tip: 'You can’t beat either neighbour alone. Know their secrets, and turn them on each other.' },
  CHN: { name: 'China', adj: 'Chinese', color: '#7d9a3e', leader: 'Chairman Liang Wenhao', cap: 'NAN', level: 'Hard', core: ['NAN', 'PEK', 'WUH', 'CAN', 'CHU', 'XIA'], falls: .85, navy: 0, honour: .6, bold: .3, infl: .8, mp: 500,
    army: { NAN: [5, 0, 1, 1], PEK: [4, 0, 0, 0], WUH: [3, 0, 0, 0], CAN: [3, 0, 0, 0], CHU: [2, 0, 0, 0], XIA: [2, 0, 0, 0] }, make: [5, 0, 1, 0, 4, 0],
    plus: [['Half a billion people', 'The largest pool of recruits, and infantry cost 20% less.'], ['Defence in depth', 'China surrenders only when 85% of home is lost. Invaders holding Chinese land keep losing men to partisans.']],
    minus: [['Warlords', 'Factories and recruits run at 60% until a major power attacks you, which unites the country.'], ['No heavy industry', 'Tanks and planes cost twice as much.']],
    mods: { cost: [.8, 2, 1.1, 2, 1, 1], partisans: 1 }, aims: [['MON', 1940, .2, 'war']], tip: 'Trade space for time. Every month Japan waits makes you stronger.' },
};
// Small countries: name, infantry and artillery they start with, colour shade.
globalThis.MINORS = {
  ETH: ['Ethiopia', 5, 0], AUT: ['Austria', 3, 0], CZE: ['Czechoslovakia', 6, 2], HUN: ['Hungary', 3, 0], ROU: ['Romania', 5, 1], YUG: ['Yugoslavia', 6, 0], BUL: ['Bulgaria', 3, 0], GRE: ['Greece', 4, 0], ALB: ['Albania', 1, 0], TUR: ['Turkey', 7, 1], SPA: ['Spain', 7, 1], POR: ['Portugal', 3, 0], BEL: ['Belgium', 4, 1], NED: ['Netherlands', 4, 0], SWI: ['Switzerland', 5, 1], DEN: ['Denmark', 1, 0], NOR: ['Norway', 2, 0], SWE: ['Sweden', 4, 1], FIN: ['Finland', 5, 0], BAL: ['Baltic States', 3, 0], IRL: ['Ireland', 1, 0], PER: ['Persia', 3, 0], AFG: ['Afghanistan', 2, 0], ARA: ['Arabia', 2, 0], SIA: ['Siam', 3, 0], MON: ['Mongolia', 2, 0], TIB: ['Tibet', 1, 0], MEX: ['Mexico', 4, 0], CAM: ['Central America', 2, 0], CAR: ['Caribbean States', 2, 0], VEN: ['Venezuela and Colombia', 3, 0], PRU: ['Andean States', 3, 0], BRA: ['Brazil', 5, 0], ARG: ['Argentina and Chile', 5, 1],
};
// Opinions in 1936, both ways unless a second number is given (first thinks of second, second thinks of first).
globalThis.OPINIONS = { 'GER-FRA': [-45, -50], 'GER-POL': [-30, -25], 'GER-SOV': [-50, -50], 'GER-GBR': [0, -15], 'GER-ITA': [20, 15], 'GER-JAP': [20, 20], 'GER-CHN': [15, 30], 'JAP-CHN': [-60, -75], 'JAP-SOV': [-40, -40], 'JAP-USA': [-20, -30], 'JAP-GBR': [-5, -15], 'FRA-GBR': [45, 40], 'USA-GBR': [45, 45], 'USA-FRA': [35, 35], 'USA-CHN': [30, 35], 'FRA-POL': [35, 45], 'FRA-SOV': [5, 5], 'ITA-GBR': [-20, -20], 'ITA-FRA': [-15, -10], 'SOV-POL': [-45, -45], 'SOV-CHN': [10, 5], 'GBR-POL': [20, 25], 'USA-POL': [20, 25], 'SOV-GBR': [-25, -25], 'SOV-USA': [-10, -15], 'ITA-SOV': [-25, -25], 'GBR-CHN': [15, 15] };
// Regions a power believes it should own. It values them highly in deals.
globalThis.CLAIMS = { GER: ['POZ', 'AUT', 'CZE', 'LOR', 'KRA'], SOV: ['WIL', 'LWO', 'BAL', 'FIN', 'ROU'], ITA: ['COR', 'ALB', 'ETH', 'ALG', 'GRE', 'MLT'], JAP: ['PEK', 'NAN', 'CAN', 'IDC', 'INW', 'INE', 'MAL'], POL: ['EPR', 'SIL', 'CZE', 'BAL'], CHN: ['MAN', 'TAI', 'INM', 'TIB', 'MON', 'KOR'], FRA: ['RHI', 'BEL'], GBR: ['PER', 'ETH', 'ARA'], USA: ['CUB', 'CEN', 'PAC'] };
// Treaties already signed on 1 January 1936: [a, b, kind, year it ends]
globalThis.TREATIES36 = [['FRA', 'POL', 'ally', 0], ['GER', 'POL', 'nap', 1944], ['SOV', 'POL', 'nap', 1945], ['FRA', 'SOV', 'nap', 1940]];
