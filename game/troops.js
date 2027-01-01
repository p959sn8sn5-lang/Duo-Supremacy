// More kinds of troops from 1936 on, so that every era has its own. tech.js puts them into TYPES, next to the twelve it lists itself.
// Same form as TYPES: need: the invention that brings them (none = known from 1936), old: the invention that retires them. Special skills:
// shore: how much better they land from the sea, wall: how much of a fort or wall they ignore, sky: how much of the enemy's planes they keep away. All three count by their share of the army.
'use strict';
globalThis.MORETYPES = {
  eng: { k: 0, name: 'Combat engineers', w: 1, a: 1.1, c: 1.1, on: ['city'], wall: 1, d: 'Flamethrowers and explosives. Forts and walls hardly slow them down.' },
  par: { k: 0, name: 'Paratroopers', w: 1, a: 1.15, df: .85, s: 1.3, c: 1.1, on: ['jungle', 'hills'], need: 'bom', d: 'Jump from planes behind the line. Fast, light and hard to stop.' },
  mar: { k: 0, name: 'Marines', w: 1, a: 1.1, df: 1, c: 1.1, on: ['jungle'], need: 'am', shore: 1, d: 'Trained for beaches. The more of them land, the better a landing goes.' },
  att: { k: 0, name: 'Anti-tank teams', w: 1, a: .9, df: 1.3, c: 1.05, on: ['plains', 'desert'], need: 'radio', d: 'Two people and a rocket launcher. Hold open ground that infantry would lose.' },
  spf: { k: 0, name: 'Special forces', w: 1, a: 1.35, df: 1.15, s: 1.2, c: 1.3, on: ['city', 'jungle', 'mountain'], need: 'night', wall: .5, d: 'Few, expensive, and never where the enemy is looking.' },
  dog: { k: 0, name: 'Robot dogs', w: 1, a: 1.05, df: .95, s: 1.2, c: .8, m: 0, on: ['city', 'hills'], need: 'ai', wall: .5, d: 'They go into the building first. Need no recruits.' },
  rbt: { k: 0, name: 'Robot soldiers', w: 3, a: 1.15, df: 1.15, c: 1.05, m: .1, need: 'golem', d: 'They don’t sleep, and they don’t ask why.' },
  lig: { k: 1, name: 'Light tanks', w: 2, a: .85, df: .8, s: 1.25, c: .75, on: ['desert', 'plains'], old: 'mbt', d: 'Thin armour, quick tracks, and cheap enough to have many.' },
  hvy: { k: 1, name: 'Heavy tanks', w: 1, a: 1.3, df: 1.35, s: .8, c: 1.4, on: ['plains'], need: 'slope', old: 'mbt', wall: .5, d: 'A moving fortress. Slow, expensive, and very hard to push back.' },
  tde: { k: 1, name: 'Tank destroyers', w: 1, a: .9, df: 1.3, c: .85, on: ['plains', 'forest'], need: 'spg', d: 'A big gun that waits behind a hedge. Best in defence.' },
  ugt: { k: 1, name: 'Robot escorts', w: 2, a: 1, df: 1, s: 1.1, c: .8, m: .2, on: ['city'], need: 'ghost', d: 'Small tanks without crews that drive ahead and take the first hit.' },
  wlk: { k: 1, name: 'Battle walkers', w: 2, a: 1.25, df: 1.15, s: .95, c: 1.2, on: ['forest', 'hills', 'mountain', 'jungle', 'city'], need: 'grav', wall: .5, d: 'Two legs, four guns. They step over what stops a tank.' },
  atg: { k: 2, name: 'Anti-tank guns', w: 1, a: .75, df: 1.3, c: .8, on: ['plains', 'desert'], old: 'mis', d: 'Low, light and cheap. Made for defence on open ground.' },
  aag: { k: 2, name: 'Anti-aircraft guns', w: 1, a: .8, df: 1.1, c: .95, need: 'radar', old: 'super', sky: 1, d: 'Keep enemy planes away from a battle. More of them keep more away.' },
  roc: { k: 2, name: 'Rocket launchers', w: 2, a: 1.3, df: .85, on: ['plains', 'city'], need: 'rock', d: 'A whole field of fire in ten seconds, and then a long reload.' },
  sam: { k: 2, name: 'Air defence missiles', w: 1, a: .8, df: 1.15, c: 1.1, need: 'super', old: 'fusion', sky: 1.5, d: 'Close the sky over your troops to enemy planes.' },
  las: { k: 2, name: 'Laser batteries', w: 2, a: 1, df: 1.25, c: 1.15, need: 'fusion', sky: 1.5, on: ['desert', 'plains'], d: 'A beam at the speed of light. Drones and planes fall out of the sky.' },
  gat: { k: 3, name: 'Ground attack planes', w: 1, a: 1.2, c: 1.1, on: ['plains', 'desert'], need: 'mono', d: 'Fly low over the front and hunt tanks.' },
  gsh: { k: 3, name: 'Attack helicopters', w: 1, a: 1.2, c: 1.15, on: ['forest', 'jungle', 'city'], need: 'night', d: 'They wait behind the trees, rise, and fire.' },
  rdr: { k: 3, name: 'Radar planes', w: 1, a: 1.05, c: 1.15, m: 1, need: 'chip', d: 'They see every plane within an hour’s flight and guide your own.' },
  sfi: { k: 3, name: 'Stealth fighters', w: 2, a: 1.25, c: 1.25, need: 'stealth', d: 'The fight is over before the other side knows it began.' },
  swm: { k: 3, name: 'Drone swarms', w: 2, a: 1.05, c: .6, m: 0, on: ['city', 'forest'], need: 'swarm', d: 'Hundreds of small drones that act as one. Cheap, and need no recruits.' },
  osf: { k: 3, name: 'Orbital fighters', w: 2, a: 1.35, c: 1.3, need: 'edge', d: 'They drop out of orbit, fire, and are back above the air.' },
};
