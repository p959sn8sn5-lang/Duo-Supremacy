// Alternate history: roads each power can take, odd friendships, turns opened by events, and the strange things small countries do.
'use strict';
/* Load after history.js and before ai.js. It adds its cards to G.hi.CARDS and its choices to G.hi.EV, so the game treats them like any other.
   ROADS[power] = list of roads. A road: { id, name, g: government it needs once started ('' = any), odds: in how many of 100 mixed games the computer takes it, real: 1 if it is close to real history,
   s: steps }. A step: [title, effects, months, when]. when: { y: not before this year, y2: not after, if: key of COND, cost: influence, lead: new ruler }.
   The first steps of all roads of one power close each other. Every next step opens when the one before it is done.
   What is missing to 100 (US and Soviet Union) is a game with no road at all.
   SIDES[power] = odd friendships, open next to any road. TURNS = single cards opened by what happened. SMALL = roads of small countries, which run by themselves.
   Effects are listed in FX. The text on each card is written from its effects, so the two can't disagree. */
globalThis.ROADS = {
  USA: [
    { id: 'red', name: 'The American commune', g: 'com', odds: 12, s: [
      ['The farmers stop the trains', { gov: 'com', sta: -16, like: { SOV: 30 }, likeGov: { dem: -12 }, awake: 1 }, 8, { y2: 1948, lead: 'Chairwoman|Ada Brandt|f' }],
      ['Hand the mills to the workers', { ind: 8, sta: 6, prod: 1.05 }, 8],
      ['A new name on the map', { name: ['the American Commune', 'American'], sta: 10, inf: 20 }, 5],
      ['Unions without borders', { spread: [1.5, 8], lean: { MEX: 45, CAR: 40, CAM: 40 } }, 8],
      ['Two red giants', { ally: ['SOV'], tens: 8 }, 7, { if: 'sovred' }],
      ['Break up the last empires', { cause: ['GBR', 'FRA', 'JAP'], allSmall: 12, tens: 5 }, 9, { y: 1942 }],
      ['Houses for everyone', { sta: 16, ind: 8 }, 12, { y: 1955 }],
      ['The machine that plans the harvest', { prod: 1.1, sta: -4 }, 14, { y: 1985 }],
      ['Nobody owns the stars', { pts: 8, all: 10 }, 18, { y: 2010 }] ] },
    { id: 'iron', name: 'The general in the White House', g: 'fas aut', odds: 7, s: [
      ['The general takes the microphone', { gov: 'fas', sta: -18, likeGov: { dem: -20 }, awake: 1 }, 8, { y2: 1948, lead: 'General|Royce Maddern' }],
      ['Order in the streets', { sta: 12, all: -6 }, 6],
      ['Every factory has a colonel', { unit: [.88, 8], ind: 4 }, 8],
      ['The canal and both shores', { vassal: ['CAM', 'CAR'], all: -10, tens: 8 }, 8],
      ['North to the Arctic', { cause: ['GBR', 'MEX'], troops: [4, 2, 1, 1], tens: 6 }, 9],
      ['The senators find their courage', { gov: 'dem', sta: 4, all: 18 }, 12, { y: 1958 }],
      ['A wall of names', { sta: 14, infl: 1.15 }, 10, { y: 1985 }] ] },
    { id: 'hemi', name: 'One hemisphere', g: 'dem', odds: 14, s: [
      ['Good neighbours, signed and sealed', { lean: { MEX: 35, CAM: 35, CAR: 35, VEN: 30, BRA: 30, ARG: 20, PRU: 30 } }, 8, { y2: 1948 }],
      ['A road from Alaska to Patagonia', { ind: 6, oil: 2, lean: { PRU: 25, VEN: 25, ARG: 25 } }, 12],
      ['The defence pact of the Americas', { ally: ['MEX', 'BRA', 'VEN', 'ARG'], tens: -3 }, 8],
      ['A congress in Panama', { join: ['CAM', 'CAR'], pts: 4 }, 12, { cost: 30, y: 1942 }],
      ['One dollar, one peso', { prod: 1.07, name: ['the United Americas', 'American'] }, 12, { y: 1958 }],
      ['Votes from pole to pole', { join: ['MEX', 'VEN'], pts: 8, sta: 8 }, 18, { y: 1990, cost: 40 }] ] },
    { id: 'king', name: 'The crown of Philadelphia', g: 'mon', odds: 2, s: [
      ['A very serious joke', { gov: 'mon', sta: -10, like: { GBR: 25 } }, 9, { y2: 1948, lead: 'King|Theodore Ashby' }],
      ['Dukes of Ohio and Texas', { sta: 14, inf: 15 }, 6],
      ['A cousin in London', { ally: ['GBR'], like: { FRA: -12 } }, 7],
      ['The royal tour', { allSmall: 14, infl: 1.2 }, 9],
      ['Crown prince in orbit', { pts: 6, all: 8 }, 16, { y: 1968 }],
      ['A throne on Mars', { pts: 8, sta: 10, name: ['the American Empire', 'American'] }, 24, { y: 2030 }] ] },
  ],
  SOV: [
    { id: 'world', name: 'World revolution', g: 'com', odds: 12, s: [
      ['The exile comes home', { spread: [1.6, 8], sta: -8, likeGov: { dem: -12 } }, 8, { y2: 1948, lead: 'Chairman|Lev Abramov' }],
      ['A radio in every language', { infl: 1.2, lean: { SPA: 30, CHN: 0, MEX: 25, IRL: 20 } }, 7],
      ['Brothers in Peking', { ally: ['CHN'], like: { JAP: -15 } }, 8],
      ['Help for the barricades', { cause: ['GER', 'JAP', 'ITA'], troops: [5, 1, 1, 1], tens: 6 }, 9],
      ['The union has no border', { name: ['the World Union', 'Soviet'], allSmall: 10, pts: 4 }, 10, { y: 1948 }],
      ['Vote, comrades', { gov: 'dem', sta: 8, all: 15 }, 14, { y: 1985 }],
      ['A red flag on a red planet', { pts: 8, inf: 20 }, 24, { y: 2025 }] ] },
    { id: 'tsar', name: 'The empty throne', g: 'mon', odds: 3, s: [
      ['A woman with the right surname', { gov: 'mon', sta: -18, likeGov: { mon: 15, com: -15, dem: 6 } }, 9, { y2: 1948, lead: 'Empress|Yelena Orlinskaya|f' }],
      ['The bells ring again', { sta: 16, men: 80 }, 6],
      ['Land, bread and a constitution', { sta: 8, ind: 5, likeGov: { dem: 12 } }, 8],
      ['The Russian Empire', { name: ['the Russian Empire', 'Russian'], inf: 20, cause: ['FIN', 'POL'] }, 8],
      ['The road to the warm sea', { lean: { TUR: 30, BUL: 45, GRE: 30, YUG: 35 }, navy: 4 }, 10],
      ['Ballet, caviar and rockets', { pts: 5, all: 8 }, 14, { y: 1962 }],
      ['The last palace becomes a school', { sta: 12, prod: 1.06 }, 12, { y: 2000 }] ] },
    { id: 'free', name: 'The February that lasted', g: 'dem', odds: 7, s: [
      ['The sailors want ballots', { gov: 'dem', sta: -15, all: 15, mend: 1 }, 9, { y2: 1948, lead: 'Prime Minister|Vera Lisina|f' }],
      ['Open the camps', { sta: 14, all: 10, men: 60 }, 6],
      ['Give the republics a choice', { free: [], allSmall: 14, pts: 4 }, 8],
      ['From Lisbon to Vladivostok', { ally: ['FRA', 'GBR'], tens: -6 }, 9],
      ['The Eurasian Federation', { name: ['the Eurasian Federation', 'Eurasian'], prod: 1.06 }, 12, { y: 1950 }],
      ['Siberia builds the future', { ind: 12, oil: 3 }, 14, { y: 1975 }] ] },
    { id: 'marsh', name: 'The marshal’s winter', g: 'aut', odds: 12, s: [
      ['Tanks outside the ministry', { gov: 'aut', sta: -12, unit: [.9, 6] }, 7, { y2: 1948, lead: 'Marshal|Grigori Vetrov' }],
      ['Bring back the purged officers', { troops: [4, 2, 2, 1], sta: 6 }, 6],
      ['The deep blow', { cause: ['GER', 'POL', 'JAP'], unit: [.92, 5], tens: 6 }, 9],
      ['A soldier keeps his word', { trust: 20, all: 6 }, 7],
      ['The marshal retires to his bees', { gov: 'dem', sta: 10, all: 12 }, 12, { y: 1960 }] ] },
  ],
  GER: [
    { id: 'march', name: 'The road to war', g: 'fas', odds: 67, real: 1, s: [
      ['Tear up the treaty', { troops: [3, 1, 0, 1], sta: 5, likeGov: { dem: -6 } }, 7, { y2: 1941 }],
      ['Petrol from coal', { oil: 3, ind: 2 }, 9],
      ['Pressure on Vienna', { lean: { AUT: 40 }, tens: 3 }, 5],
      ['The map in the locked room', { cause: ['FRA', 'SOV'], unit: [.93, 4], sta: -6 }, 8],
      ['Nobody claps any more', { gov: 'aut', sta: -12, all: 12 }, 12, { y: 1955 }],
      ['Open every archive', { gov: 'dem', all: 25, sta: 6 }, 14, { y: 1972 }],
      ['A memorial in the capital', { sta: 12, trust: 20, pts: 4 }, 10, { y: 1995 }] ] },
    { id: 'crown', name: 'The generals’ night', g: 'mon', odds: 12, s: [
      ['The generals march at midnight', { gov: 'mon', sta: -16, likeGov: { dem: 14, mon: 12 }, dropWar: 1 }, 7, { y2: 1948, lead: 'Emperor|Leopold Arnsberg' }],
      ['A crown with a constitution', { sta: 16, like: { GBR: 25, FRA: 12 } }, 7],
      ['The two eagles', { ally: ['HUN'], lean: { AUT: 55, CZE: 20 } }, 7],
      ['A navy the emperor can visit', { navy: 6, like: { GBR: -12 } }, 10],
      ['Settle the score with the east', { cause: ['SOV'], ally: ['POL'], tens: 4 }, 9, { y: 1940 }],
      ['A parliament of princes', { pts: 5, name: ['Imperial Germany', 'German'], infl: 1.15 }, 12, { y: 1955 }],
      ['The emperor opens the fusion plant', { prod: 1.12, sta: 6 }, 18, { y: 2030 }] ] },
    { id: 'red', name: 'The red Rhine', g: 'com', odds: 8, s: [
      ['Strike in the Ruhr', { gov: 'com', sta: -18, like: { SOV: 35 }, likeGov: { dem: -5 }, dropWar: 1 }, 8, { y2: 1948, lead: 'Chairwoman|Martha Kessel|f' }],
      ['The barons lose their mines', { ind: 7, sta: 6 }, 7],
      ['Two capitals, one song', { ally: ['SOV'], tens: 6 }, 7, { if: 'sovred' }],
      ['Dockers of the world', { spread: [1.5, 8], lean: { NED: 25, DEN: 25, AUT: 35, CZE: 30 } }, 8],
      ['The revolution crosses the river', { cause: ['FRA', 'POL', 'ITA'], unit: [.92, 5], tens: 5 }, 9],
      ['Berlin answers to nobody', { like: { SOV: -25 }, sta: 12, infl: 1.15 }, 8, { y: 1949 }],
      ['Work three days a week', { sta: 18, prod: 1.05 }, 14, { y: 1985 }] ] },
    { id: 'vote', name: 'The ballot and the coal', g: 'dem', odds: 13, s: [
      ['The chancellor loses a vote', { gov: 'dem', sta: -12, likeGov: { dem: 20 }, like: { POL: 20, FRA: 12 }, dropWar: 1 }, 8, { y2: 1948, lead: 'Chancellor|Clara Weissmann|f' }],
      ['Burn the war plans', { trust: 25, tens: -10, sta: 8 }, 5],
      ['Share the coal of the Rhine', { ally: ['FRA'], ind: 5 }, 9],
      ['Guard the border together', { ally: ['POL'], lean: { AUT: 30, CZE: 35, DEN: 30 } }, 8],
      ['A parliament for a continent', { pts: 6, prod: 1.06, lean: { BEL: 35, NED: 35, AUT: 35 } }, 12, { y: 1948 }],
      ['Europa', { name: ['Europa', 'European'], join: ['BEL', 'NED', 'AUT'], pts: 6 }, 18, { y: 1975, cost: 40 }],
      ['One passport for half the world', { all: 15, infl: 1.2 }, 14, { y: 2005 }] ] },
  ],
  JAP: [
    { id: 'south', name: 'The southern road', g: 'aut fas', odds: 66, real: 1, s: [
      ['The admirals win the argument', { navy: 2, sta: 4, like: { USA: -6, GBR: -6 } }, 7, { y2: 1941 }],
      ['Oil beyond the horizon', { lean: { SIA: 35 }, cause: ['NED'], tens: 2 }, 8],
      ['Steel for carriers', { navy: 4, sta: -4 }, 10],
      ['A promise of freedom in Asia', { lean: { SIA: 25 }, infl: 1.15 }, 8, { y: 1941 }],
      ['The admirals hand back their swords', { gov: 'dem', sta: 4, all: 16 }, 12, { y: 1952 }],
      ['Trains faster than planes', { prod: 1.08, sta: 6 }, 12, { y: 1963 }],
      ['A robot in every kitchen', { prod: 1.08, pts: 3 }, 12, { y: 2002 }] ] },
    { id: 'north', name: 'The northern road', g: 'fas', odds: 14, s: [
      ['Young officers in the snow', { gov: 'fas', sta: -14, likeGov: { dem: -12, com: -20 } }, 7, { y2: 1945, lead: 'Colonel|Arakawa Jun' }],
      ['Winter uniforms', { troops: [6, 1, 2, 0], sta: -4 }, 7],
      ['A pincer with a friend', { ally: ['GER'], tens: 6 }, 7],
      ['To the shore of Lake Baikal', { cause: ['SOV'], unit: [.9, 5], tens: 5 }, 9],
      ['Siberian oil, Siberian gold', { oil: 5, ind: 4 }, 12, { if: 'won' }],
      ['The officers grow old', { gov: 'aut', sta: 6, all: 12 }, 12, { y: 1960 }] ] },
    { id: 'civil', name: 'The cabinet of civilians', g: 'dem', odds: 14, s: [
      ['The ministers refuse to resign', { gov: 'dem', sta: -12, likeGov: { dem: 20 }, dropWar: 1 }, 8, { y2: 1945, lead: 'Prime Minister|Mori Haruko|f' }],
      ['Bring the army home from the mainland', { like: { CHN: 45 }, all: 8, tens: -8, sta: -4 }, 7],
      ['A seat between east and west', { ally: ['USA'], oil: 3 }, 8],
      ['Korea chooses', { free: ['KRN'], pts: 4 }, 9, { y: 1946 }],
      ['Friends across the Yellow Sea', { ally: ['CHN'], ind: 6 }, 9, { y: 1948 }],
      ['The Pacific League', { pts: 8, name: ['Pacifica', 'Pacific'], lean: { SIA: 40 } }, 14, { y: 1970 }] ] },
    { id: 'rice', name: 'The rice riots', g: 'com', odds: 6, s: [
      ['The fishermen’s wives march', { gov: 'com', sta: -16, like: { SOV: 30 }, likeGov: { dem: -8 }, dropWar: 1 }, 8, { y2: 1945, lead: 'Chairwoman|Okabe Sumi|f' }],
      ['The palace gardens open to everyone', { sta: 10, all: -4 }, 6],
      ['Every rice field shared', { men: 80, ind: 4 }, 8],
      ['A red tide in the Pacific', { spread: [1.6, 8], cause: ['GBR', 'NED', 'FRA'], navy: 3 }, 9],
      ['The commune of islands', { name: ['the Pacific Commune', 'Japanese'], lean: { SIA: 45 }, pts: 4 }, 10, { y: 1950 }] ] },
  ],
  ITA: [
    { id: 'sea', name: 'Our own sea', g: 'fas', odds: 62, real: 1, s: [
      ['Marble and cannons', { ind: 3, sta: 4 }, 7, { y2: 1941 }],
      ['Across the Adriatic', { cause: ['ALB', 'GRE'], tens: 2 }, 7],
      ['Shake the hand from Berlin', { like: { GER: 25, GBR: -8, FRA: -8 } }, 6, { if: 'gerfas' }],
      ['A bigger fleet than we can feed', { navy: 4, sta: -5, oil: -1 }, 10],
      ['The balcony stays empty', { gov: 'dem', sta: -4, all: 18 }, 10, { y: 1950 }],
      ['Small cars, long lunches', { sta: 14, ind: 8 }, 12, { y: 1958 }] ] },
    { id: 'king', name: 'The king says no', g: 'mon', odds: 16, s: [
      ['A short meeting at the palace', { gov: 'mon', sta: -10, likeGov: { dem: 14, mon: 12 }, dropWar: 1 }, 7, { y2: 1948, lead: 'King|Aurelio Savona' }],
      ['The black uniforms go in the fire', { sta: 14, all: 8 }, 5],
      ['Royal weddings as foreign policy', { lean: { ALB: 50, GRE: 35, BUL: 35, YUG: 35, ROU: 30 } }, 8],
      ['A league of crowns', { ally: ['GRE', 'YUG', 'ROU'], pts: 3 }, 9],
      ['The iron and the silver crown', { join: ['ALB'], name: ['the Kingdom of the Two Seas', 'Italian'], navy: 4 }, 12, { y: 1945, cost: 20 }],
      ['Opera in zero gravity', { pts: 5, all: 8 }, 18, { y: 2020 }] ] },
    { id: 'rome', name: 'New Rome', g: 'fas aut mon', odds: 14, s: [
      ['Every road leads here', { sta: 8, cause: ['GRE', 'YUG', 'TUR', 'FRA'], all: -10, tens: 6 }, 8, { y2: 1948 }],
      ['Legions, not divisions', { troops: [6, 2, 2, 1], unit: [.92, 5] }, 8],
      ['Teach Latin in Tripoli', { sta: 6, infl: 1.1 }, 8],
      ['New Rome', { name: ['New Rome', 'Roman'], pts: 5, inf: 25, tens: 5 }, 9, { if: 'won' }],
      ['Cross every river Caesar crossed', { cause: ['GBR', 'SPA', 'GER', 'BUL', 'ROU'], troops: [4, 2, 2, 2], all: -10 }, 9],
      ['A senate, for show', { sta: 14, wall: [.6, 12] }, 12, { y: 1958 }],
      ['A senate, for real', { gov: 'dem', all: 20, pts: 5 }, 14, { y: 1988 }] ] },
    { id: 'olive', name: 'The olive republic', g: 'dem com', odds: 8, s: [
      ['The printers of Turin', { gov: 'com', sta: -14, like: { SOV: 20, FRA: 10 }, dropWar: 1 }, 8, { y2: 1948, lead: 'Chairman|Nino Calabria' }],
      ['Land for those who dig it', { sta: 10, men: 50, ind: 3 }, 7],
      ['Volunteers over the mountains', { lean: { SPA: 45, YUG: 35, ALB: 35 }, spread: [1.4, 6] }, 7],
      ['Communism with good coffee', { gov: 'dem', sta: 8, all: 14 }, 9, { y: 1948 }],
      ['A league around one sea', { ally: ['SPA', 'GRE'], pts: 5, lean: { TUR: 30 } }, 12, { y: 1956 }] ] },
  ],
  GBR: [
    { id: 'keep', name: 'Keep calm', g: 'dem', odds: 70, real: 1, s: [
      ['Shelters in the garden', { sta: 6, buildAir: 2 }, 7, { y2: 1941 }],
      ['A guarantee for the east', { like: { POL: 25 }, lean: { GRE: 25, ROU: 20 } }, 6],
      ['Ships for bases', { like: { USA: 25 }, navy: 3 }, 7, { if: 'war' }],
      ['Doctors for everyone', { sta: 16, ind: 4 }, 12, { y: 1946 }],
      ['A family instead of an empire', { allSmall: 10, pts: 5 }, 10, { y: 1950 }],
      ['Guitars conquer the world', { infl: 1.2, all: 8 }, 9, { y: 1963 }],
      ['The tunnel', { prod: 1.06, like: { FRA: 30 } }, 14, { y: 1986 }] ] },
    { id: 'crown', name: 'The king who stayed', g: 'mon', odds: 11, s: [
      ['The king picks his own ministers', { gov: 'mon', sta: -14, like: { GER: 15 }, likeGov: { mon: 12, dem: -6 } }, 7, { y2: 1948, lead: 'King|Frederick Aldous' }],
      ['A queen nobody approved of', { sta: 14, like: { USA: 20 } }, 6],
      ['The imperial parliament', { prod: 1.06, pts: 4, sta: 6 }, 10],
      ['One navy for five continents', { navy: 7, men: 80 }, 10],
      ['Albion', { name: ['Albion', 'British'], inf: 25, cause: ['USA'], like: { USA: -25 } }, 9, { y: 1942 }],
      ['Crowns on the coins of the Moon', { pts: 8 }, 20, { y: 1995 }] ] },
    { id: 'strike', name: 'The general strike', g: 'com', odds: 9, s: [
      ['The miners do not go home', { gov: 'com', sta: -16, like: { SOV: 25, USA: -15 }, allSmall: 6 }, 8, { y2: 1948, lead: 'Chairwoman|Nell Hargreaves|f' }],
      ['The palace becomes a hospital', { sta: 12, ind: 4 }, 6],
      ['Free the colonies in one afternoon', { free: ['IND', 'EGT', 'WAU', 'EAF', 'BGL', 'MLY'], pts: 6, all: 6 }, 9],
      ['A union of free peoples', { ally: ['IND', 'EGT', 'WAU'], spread: [1.5, 8] }, 9],
      ['Tea, sugar and solidarity', { name: ['the Union of Britain', 'British'], sta: 10, prod: 1.05 }, 9],
      ['The people’s rocket', { pts: 5, inf: 15 }, 16, { y: 1965 }] ] },
    { id: 'sea', name: 'The Channel union', g: 'dem', odds: 10, s: [
      ['A wedding of two parliaments', { ally: ['FRA'], like: { FRA: 35 }, sta: -4 }, 8, { y2: 1948 }],
      ['French bread, English steel', { ind: 5, troops: [2, 1, 2, 1] }, 8],
      ['Invite the small kingdoms', { ally: ['BEL', 'NED', 'NOR', 'DEN'] }, 8],
      ['A wall from Narvik to Nice', { shield: 6, tens: 3 }, 9],
      ['The Channel Republic', { name: ['the Channel Union', 'British'], pts: 7, prod: 1.07 }, 14, { y: 1948 }],
      ['One football team', { sta: -6, all: 12, pts: 3 }, 9, { y: 1974 }] ] },
  ],
  FRA: [
    { id: 'wall', name: 'The wall holds', g: 'dem', odds: 62, real: 1, s: [
      ['Pour more concrete', { troops: [3, 0, 1, 0], sta: 6 }, 7, { y2: 1941 }],
      ['Extend the line to the sea', { lean: { BEL: 35 }, troops: [2, 0, 2, 0], ally: ['BEL'] }, 8],
      ['A young colonel with a tank book', { unit: [.9, 6], troops: [0, 3, 0, 1] }, 8],
      ['The republic learns to sit still', { sta: 16, infl: 1.25 }, 9, { y: 1946 }],
      ['Shake the hand across the Rhine', { like: { GER: 40 }, pts: 4, ind: 5 }, 10, { y: 1952 }],
      ['Supersonic lunch', { prod: 1.06, pts: 3 }, 12, { y: 1969 }] ] },
    { id: 'front', name: 'The barricades', g: 'com', odds: 19, s: [
      ['Paris sings all night', { gov: 'com', sta: -12, like: { SOV: 30, GBR: -10 } }, 7, { y2: 1948, lead: 'Chairwoman|Hélène Castagne|f' }],
      ['Two weeks by the sea for everyone', { sta: 16, ind: 2 }, 6],
      ['Arms over the Pyrenees', { lean: { SPA: 55 }, ally: ['SPA'] }, 7],
      ['The pact against the far right', { ally: ['SOV'], cause: ['GER', 'ITA'], tens: 5 }, 8],
      ['Liberty for the colonies too', { free: ['ALR', 'MRC', 'VTN', 'SAH', 'EQT'], pts: 6, all: 6 }, 10, { y: 1942 }],
      ['The commune of the world', { name: ['the French Commune', 'French'], spread: [1.4, 10], infl: 1.15 }, 10, { y: 1948 }] ] },
    { id: 'lily', name: 'The return of the lilies', g: 'mon', odds: 6, s: [
      ['A prince at the railway station', { gov: 'mon', sta: -14, likeGov: { mon: 15 } }, 8, { y2: 1948, lead: 'King|Armand Valmont' }],
      ['Reopen the hall of mirrors', { sta: 14, inf: 20 }, 6],
      ['Three crowns in one family', { ally: ['BEL', 'SPA', 'ITA'] }, 9],
      ['The old border on the Rhine', { cause: ['GER', 'BEL'], troops: [3, 2, 3, 1], tens: 5 }, 9],
      ['Francia', { name: ['Francia', 'French'], pts: 5, infl: 1.2 }, 12, { if: 'won' }],
      ['The sun king’s satellites', { pts: 6 }, 16, { y: 1975 }] ] },
    { id: 'sword', name: 'The sword of the republic', g: 'aut', odds: 13, s: [
      ['The marshal closes the chamber', { gov: 'aut', sta: -8, likeGov: { dem: -8 } }, 7, { y2: 1948, lead: 'Marshal|Odilon Tarn' }],
      ['No government falls this year', { sta: 16, infl: 1.3 }, 6],
      ['A Latin bloc', { ally: ['ITA', 'POR'], lean: { SPA: 35 } }, 8],
      ['Attack first, for once', { cause: ['GER'], unit: [.9, 5], tens: 5 }, 8],
      ['Africa builds the south', { ind: 6, men: 70 }, 10],
      ['The students win', { gov: 'dem', sta: -4, all: 14, infl: 1.15 }, 8, { y: 1966 }] ] },
  ],
  POL: [
    { id: 'col', name: 'Between two fires', g: 'aut', odds: 58, real: 1, s: [
      ['Steel works in the middle of nowhere', { ind: 4 }, 8, { y2: 1941 }],
      ['Mathematicians in the cellar', { leak: [.5, 10], inf: 15 }, 6],
      ['Neither Berlin nor Moscow', { sta: 12, men: 50 }, 7],
      ['Every village a fortress', { troops: [5, 0, 1, 0], unit: [.92, 5] }, 8],
      ['Shipyards and songs', { gov: 'dem', sta: 8, all: 15 }, 12, { y: 1970 }] ] },
    { id: 'sea', name: 'From sea to sea', g: 'dem aut', odds: 26, s: [
      ['Breakfast with five neighbours', { lean: { BAL: 40, ROU: 35, CZE: 30, HUN: 30, FIN: 25 } }, 7, { y2: 1948 }],
      ['Forgive the Czechs', { lean: { CZE: 35, HUN: 20 }, sta: -3 }, 5],
      ['The alliance of the in-between', { ally: ['BAL', 'ROU', 'CZE', 'FIN'], like: { GER: -12, SOV: -12 } }, 8],
      ['One staff, six languages', { troops: [4, 1, 2, 1], unit: [.92, 6] }, 7],
      ['Intermarium', { name: ['Intermarium', 'Polish'], join: ['BAL'], pts: 6, sta: 8 }, 12, { y: 1940, cost: 25 }],
      ['The bridge between oceans of grass', { join: ['CZE', 'ROU'], prod: 1.08 }, 16, { y: 1958, cost: 40 }],
      ['The capital moves every year', { sta: 12, all: 10, pts: 4 }, 12, { y: 1992 }] ] },
    { id: 'king', name: 'An elected king', g: 'mon', odds: 7, s: [
      ['Ask all of Europe for a king', { gov: 'mon', sta: -6, all: 6 }, 8, { y2: 1948, lead: 'King|Stanisław Rawicz' }],
      ['He learns to swear in Polish', { sta: 16 }, 5],
      ['The old union with the north', { join: ['BAL'], men: 40 }, 9, { cost: 25 }],
      ['Winged cavalry, with engines', { troops: [0, 4, 0, 2], unit: [.92, 5] }, 8],
      ['The Commonwealth rises', { name: ['Poland-Lithuania', 'Polish'], cause: ['SOV', 'GER'], inf: 25 }, 9],
      ['To the gates of Moscow, again', { cause: ['SOV', 'TUR'], troops: [5, 3, 2, 2], tens: 6 }, 9, { if: 'strong' }],
      ['One veto and nothing works', { sta: -8, pts: 6, all: 14 }, 10, { y: 1965 }] ] },
    { id: 'red', name: 'The Vistula commune', g: 'com', odds: 9, s: [
      ['Łódź stops the looms', { gov: 'com', sta: -14, like: { SOV: 25, FRA: -12, GBR: -8 } }, 8, { y2: 1945, lead: 'Chairman|Ignacy Sowa' }],
      ['Friends, but not servants', { like: { SOV: 20 }, sta: 8, wall: [.6, 10] }, 7],
      ['Divide the great estates', { men: 60, ind: 4 }, 7],
      ['The workers of Silesia call us', { cause: ['GER'], ally: ['SOV'], tens: 5 }, 8],
      ['A revolution with church bells', { sta: 14, infl: 1.15 }, 9, { y: 1950 }],
      ['The round table', { gov: 'dem', sta: 10, all: 18, pts: 4 }, 12, { y: 1980 }] ] },
  ],
  CHN: [
    { id: 'front', name: 'The united front', g: 'aut', odds: 60, real: 1, s: [
      ['Two enemies share one train', { sta: 10, men: 60 }, 6, { y2: 1941 }],
      ['Carry the factories upriver', { ind: 4 }, 8],
      ['The road over the mountains', { like: { USA: 15, GBR: 12 }, troops: [3, 0, 2, 1] }, 9],
      ['One currency, one army', { unify: 1, sta: 8 }, 10],
      ['The assembly meets at last', { gov: 'dem', all: 14, sta: 4 }, 12, { y: 1965 }],
      ['Cities that did not exist', { ind: 14, prod: 1.08 }, 14, { y: 1984 }] ] },
    { id: 'red', name: 'The long way round', g: 'com', odds: 22, s: [
      ['The villages surround the cities', { gov: 'com', sta: -12, like: { SOV: 25 }, men: 80 }, 9, { y2: 1952, lead: 'Chairman|Bai Zhongyi' }],
      ['Land to those who plant it', { sta: 14, unify: 1 }, 7],
      ['Backyard steel', { ind: 6, sta: -8 }, 8],
      ['A quarrel over the same book', { like: { SOV: -30 }, sta: 8, infl: 1.2 }, 9, { y: 1955 }],
      ['Teachers for three continents', { spread: [1.5, 10], allSmall: 10 }, 10, { y: 1958 }],
      ['It does not matter what colour the cat is', { ind: 14, prod: 1.1, all: 10 }, 14, { y: 1978 }] ] },
    { id: 'drag', name: 'The dragon throne', g: 'mon', odds: 6, s: [
      ['A new dynasty by telegram', { gov: 'mon', sta: -12, all: -4 }, 9, { y2: 1948, lead: 'Emperor|Zhao Jinghe' }],
      ['Exams for every governor', { unify: 1, sta: 12 }, 8],
      ['The courts of the neighbours', { lean: { SIA: 40, TIB: 40, MON: 30, AFG: 30 } }, 8],
      ['Treasure ships', { navy: 6, ind: 3 }, 10],
      ['All under heaven', { cause: ['JAP', 'SOV', 'SIA'], troops: [6, 1, 2, 1], name: ['the Celestial Empire', 'Chinese'], tens: 6 }, 10, { y: 1944 }],
      ['A palace on the far side of the Moon', { pts: 8, inf: 20 }, 20, { y: 2005 }] ] },
    { id: 'vote', name: 'Three hundred provinces', g: 'dem', odds: 12, s: [
      ['The students get their constitution', { gov: 'dem', sta: -10, like: { USA: 25, GBR: 12, FRA: 12 } }, 9, { y2: 1948, lead: 'President|Shen Yulan|f' }],
      ['Pay the warlords to be governors', { unify: 1, sta: 8 }, 7],
      ['Ships from San Francisco', { ally: ['USA'], troops: [2, 0, 1, 2] }, 8],
      ['An Asia of free nations', { lean: { SIA: 35 }, pts: 5, infl: 1.25 }, 10, { y: 1946 }],
      ['Half a billion voters', { sta: 16, pts: 6, prod: 1.06 }, 14, { y: 1960 }] ] },
  ],
};
// Odd friendships. Same steps as roads, but they don't close anything and don't need a government.
globalThis.SIDES = {
  USA: { id: 'irl', name: 'The Irish grandmother', odds: 25, s: [['Every senator has an Irish grandmother', { lean: { IRL: 60 }, like: { GBR: -6 } }, 5, { y2: 1965 }], ['An airfield on the green coast', { ally: ['IRL'], troops: [1, 0, 0, 2] }, 8], ['Dublin, fifty-first state', { join: ['IRL'], like: { GBR: -20 }, pts: 2 }, 12, { cost: 30, y: 1950 }]] },
  SOV: { id: 'spa', name: 'Oranges for tractors', odds: 20, s: [['Tractors for oranges', { lean: { SPA: 40 } }, 6, { y2: 1965 }], ['Pilots on a long holiday', { lean: { SPA: 30 }, troops: [0, 0, 0, 2] }, 7], ['A base at the gate of the sea', { ally: ['SPA'], navy: 2, like: { GBR: -18 } }, 8]] },
  GER: { id: 'bra', name: 'Berlin and Rio', odds: 25, s: [
    ['Coffee for locomotives', { lean: { BRA: 45 }, ind: 2 }, 6, { y2: 1965 }], ['Officers on the beach at Rio', { arm: { BRA: [4, 1] }, lean: { BRA: 25 }, like: { USA: -12 } }, 7],
    ['An alliance across the ocean', { ally: ['BRA'], oil: 1, like: { USA: -18, GBR: -10 }, tens: 5 }, 7], ['Brazil moves first', { wild: { BRA: ['ARG', 'PRU', 'VEN'] }, tens: 5 }, 8, { if: 'bra' }],
    ['The bridge of ships', { navy: 6 }, 10, { if: 'bra' }], ['Two halves of the world', { cause: ['USA', 'GBR', 'FRA', 'SOV'], unit: [.88, 8], all: -12, tens: 10 }, 10, { if: 'bra' }] ] },
  JAP: { id: 'swi', name: 'Watches and warships', odds: 8, s: [['A naval attaché in Zürich', { lean: { SWI: 50 }, inf: 10 }, 5, { y2: 1965 }], ['Gold under the mountain', { ind: 5, lean: { SWI: 20 } }, 7], ['The alliance nobody expected', { ally: ['SWI'], all: -4, tens: 4, pts: 2 }, 7], ['The Swiss navy', { navy: 3, wild: { SWI: ['AUT', 'ITA', 'FRA', 'GER'] }, tens: 5 }, 9, { if: 'swi' }], ['Clockwork war', { unit: [.88, 8], prod: 1.05 }, 9, { if: 'swi' }]] },
  ITA: { id: 'arg', name: 'Tango and espresso', odds: 25, s: [['Half of Buenos Aires is from Genoa', { lean: { ARG: 50 } }, 5, { y2: 1965 }], ['Beef, grain and radio operas', { ind: 4, sta: 5 }, 7], ['A second Italy in the south', { ally: ['ARG'], navy: 2, like: { USA: -12 } }, 8], ['One people, two hemispheres', { join: ['ARG'], pts: 3, like: { USA: -15 } }, 14, { cost: 40, y: 1948 }]] },
  GBR: { id: 'por', name: 'The oldest alliance', odds: 40, s: [['Dust off a treaty from 1373', { ally: ['POR'] }, 4, { y2: 1965 }], ['Port wine for destroyers', { navy: 2, lean: { POR: 30 }, sta: 3 }, 7], ['The Atlantic gate', { shield: 4, lean: { SPA: 30, BRA: 25 } }, 8]] },
  FRA: { id: 'eth', name: 'The lion and the rooster', odds: 20, s: [['A railway for the emperor', { lean: { ETH: 50 }, like: { ITA: -10 } }, 5, { y2: 1965, if: 'eth' }], ['Guns in crates marked “pianos”', { arm: { ETH: [4, 2] }, like: { ITA: -12 } }, 6, { if: 'eth' }], ['An alliance in the highlands', { ally: ['ETH'], allSmall: 8, pts: 2 }, 7, { if: 'eth' }]] },
  POL: { id: 'mad', name: 'The Polish tropics', odds: 12, s: [['A Polish expedition to Madagascar', { inf: 10, sta: 4 }, 6, { y2: 1950 }], ['Buy the island', { buy: ['MAD', 'FRA'], sta: 6 }, 8, { cost: 30, if: 'mad' }], ['Pierogi under the palms', { navy: 2, ind: 2, pts: 2 }, 9, { if: 'madmine' }], ['The Indian Ocean fleet of Poland', { navy: 5, all: 5, pts: 3 }, 12, { if: 'madmine', y: 1945 }]] },
  CHN: { id: 'tur', name: 'The new silk road', odds: 20, s: [['A caravan with typewriters', { lean: { TUR: 35, PER: 35, AFG: 35 } }, 7, { y2: 1970 }], ['Rails across the desert', { ind: 6, oil: 2 }, 12], ['The silk road league', { ally: ['TUR', 'PER', 'AFG'], pts: 4 }, 9, { y: 1940 }]] },
};
// Single cards opened by what happened in this game. [powers ('' = all), title, effects, months, condition, years before it can come again]
globalThis.TURNS = {
  tw_ruinsGER: ['GER', 'The women clear the bricks', { ind: 7, sta: 10, all: 6 }, 9, 'hurt', 0],
  tw_ruinsJAP: ['JAP', 'Repair it with gold', { ind: 6, sta: 12 }, 8, 'hurt', 0],
  tw_ruinsSOV: ['SOV', 'The siege orchestra plays on', { sta: 16, men: 80 }, 6, 'hurt', 0],
  tw_ruinsGBR: ['GBR', 'We can take it', { sta: 14, like: { USA: 20 } }, 5, 'hurtnow', 0],
  tw_ruinsFRA: ['FRA', 'A voice from the radio across the sea', { troops: [4, 1, 1, 1], sta: 10 }, 5, 'hurtnow', 0],
  tw_ruinsPOL: ['POL', 'The home army', { troops: [7, 0, 1, 0], men: 40, sta: 10 }, 5, 'hurtnow', 0],
  tw_ruinsITA: ['ITA', 'Change sides in one night', { all: 22, sta: -6, trust: -10 }, 4, 'hurtnow', 0],
  tw_ruinsCHN: ['CHN', 'Blow the dams', { shield: 2, sta: -10, troops: [4, 0, 0, 0] }, 3, 'hurtnow', 0],
  tw_ruinsUSA: ['USA', 'A day that will be remembered', { troops: [5, 2, 2, 4], navy: 4, sta: 12 }, 5, 'hurtnow', 0],
  tw_empire: ['', 'The world is ours to run', { pts: 6, inf: 25, all: -14, tens: 6 }, 8, 'huge', 15],
  tw_guilt: ['', 'Give something back', { all: 16, pts: 5, sta: -6, tens: -6 }, 7, 'huge', 20],
  tw_strange: ['', 'Invite the strangest government', { like2: 30, sta: -3, inf: 10 }, 6, 'odd', 12],
  tw_exile: ['', 'Shelter a government in exile', { inf: 20, allSmall: 6, sta: 4 }, 5, 'fallen', 12],
  tw_friend: ['', 'Honour the fallen ally', { sta: 10, trust: 12, unit: [.92, 4] }, 5, 'lostally', 10],
  tw_small: ['', 'Learn from the little conqueror', { unit: [.92, 5], troops: [2, 1, 0, 0] }, 6, 'rampage', 12],
  tw_stop: ['', 'Draw a line around the little conqueror', { allSmall: 14, pts: 3 }, 6, 'rampage', 12],
  tw_bloc: ['', 'The bloc of our own kind', { sameGov: 24, pts: 3 }, 8, 'kin', 15],
  tw_last: ['', 'The last of our kind', { wall: [.5, 10], sta: 12, infl: 1.1 }, 7, 'onlyone', 20],
};
/* Small countries. from: first and last year it can begin. odds: in how many of 100 mixed games it begins. A country follows one road a game, or none. s: steps [title, news text, effects, months].
   ask: a choice for a power, see EVS below. Effects work as for powers; wild lists who it attacks. */
globalThis.SMALL = {
  SWI: [
    { name: 'Helvetia awakens', from: [1937, 1975], odds: 12, s: [
      ['The Alps open', 'Switzerland ends four centuries of neutrality. Every man already has a rifle at home.', { gov: 'aut', arm: [6, 3], name: ['Helvetia', 'Swiss'], tens: 4 }, 0],
      ['Gold for guns', 'The vaults under the mountains turn out to be very full.', { ind: 5, arm: [4, 3] }, 7, 'gold'],
      ['The clockwork march', 'Helvetia’s columns leave their valleys, exactly on time.', { wild: ['AUT', 'ITA', 'GER', 'FRA'], arm: [5, 3], tens: 6 }, 8, 'rise'],
      ['A tunnel under everything', 'Helvetia moves whole divisions inside its mountains.', { arm: [6, 4], pace: 1.5 }, 20] ] },
    { name: 'The bank of the world', from: [1938, 1990], odds: 18, s: [
      ['Numbers, not names', 'Every government in the world now keeps money in Zürich.', { ind: 4, sta: 15 }, 0],
      ['The bank calls its loans', 'Switzerland asks for its money back, all on one Monday.', { ind: 3 }, 14, 'loan'],
      ['The Zürich peace', 'Swiss bankers refuse to lend for any new war.', { tens: -15 }, 20] ] } ],
  BRA: [
    { name: 'The green empire', from: [1937, 1970], odds: 16, s: [
      ['An emperor in Rio', 'Brazil crowns an emperor again. The party lasts nine days.', { gov: 'mon', arm: [5, 1], name: ['the Empire of Brazil', 'Brazilian'], sta: 10 }, 0],
      ['Steel mills in the jungle', 'Brazil builds an arms industry and looks for a partner overseas.', { ind: 4, arm: [4, 2] }, 8, 'pact'],
      ['From the Andes to the sea', 'Brazil claims the whole continent.', { wild: ['ARG', 'PRU', 'VEN', 'CAM'], arm: [5, 2], tens: 5 }, 10, 'rise'],
      ['Across the ocean', 'Brazilian troopships are seen off the coast of Africa.', { wild: ['POR', 'FRA', 'GBR'], arm: [7, 3], pace: 1.4 }, 24] ] },
    { name: 'The column of hope', from: [1936.5, 1970], odds: 14, s: [
      ['The long column reaches the capital', 'Rebels who marched across Brazil for years walk into the palace.', { gov: 'com', arm: [3, 0], sta: -5 }, 0],
      ['Land for the landless', 'Brazil divides its plantations, and its neighbours get nervous.', { ind: 2, sta: 15 }, 8, 'pact'],
      ['The red south', 'Brazilian volunteers appear in every neighbouring capital.', { infect: ['ARG', 'PRU', 'VEN'] }, 12] ] } ],
  SPA: [
    { name: 'The anarchist republic', from: [1936.6, 1942], odds: 15, s: [
      ['Spain abolishes its government', 'After a summer of street fighting, Barcelona declares that nobody is in charge.', { gov: 'com', sta: -15, arm: [3, 1], name: ['the Iberian Commune', 'Iberian'] }, 0],
      ['Waiters refuse tips', 'To general surprise, the trams still run.', { sta: 20, ind: 2 }, 8, 'pact'],
      ['No borders', 'Iberian volunteers cross into Portugal without passports.', { wild: ['POR'], arm: [5, 1], tens: 3 }, 9, 'rise'] ] },
    { name: 'The generals’ Spain', from: [1936.6, 1940], odds: 45, s: [
      ['War in Spain', 'The army rises against the government. After a long and bitter war, it wins.', { gov: 'aut', sta: -10, arm: [3, 2] }, 0],
      ['Spain wants the rock', 'Madrid asks who will help it take Gibraltar.', { arm: [3, 2] }, 12, 'pact'] ] },
    { name: 'The sun never sets', from: [1945, 1985], odds: 20, s: [
      ['A king on a motorcycle', 'Spain brings back its king, who arrives without an escort.', { gov: 'mon', sta: 20 }, 0],
      ['The family of the Spanish language', 'Spain and its old colonies open their borders to each other.', { ind: 4, infect: ['ARG'] }, 14, 'pact'] ] } ],
  TUR: [
    { name: 'The sultan’s grandson', from: [1938, 1970], odds: 16, s: [
      ['The palace lights are on', 'Turkey crowns a sultan who last worked as a dentist in Nice.', { gov: 'mon', arm: [5, 2], name: ['the New Ottoman Empire', 'Ottoman'], tens: 3 }, 0],
      ['Old maps on new walls', 'The sultan’s maps show a much larger country.', { ind: 3, arm: [5, 2] }, 8, 'pact'],
      ['The third siege', 'Ottoman armies march for the Balkans and the desert.', { wild: ['BUL', 'GRE', 'PER', 'ARA', 'GBR', 'FRA'], arm: [6, 3], tens: 6 }, 9, 'rise'] ] } ],
  ARG: [
    { name: 'The silver republic', from: [1938, 1982], odds: 30, s: [
      ['The colonel and the singer', 'A colonel and a radio singer fill the biggest square in Buenos Aires.', { gov: 'fas', sta: 10, arm: [4, 2] }, 0],
      ['Rockets on the pampas', 'Argentina builds rockets on the plains, and sells beef to pay for them.', { ind: 4, arm: [3, 3] }, 9, 'pact'],
      ['The war of the south', 'Argentina sends its army north.', { wild: ['BRA', 'PRU'], arm: [5, 2], tens: 4 }, 12, 'rise'] ] } ],
  HUN: [
    { name: 'The double crown', from: [1937, 1948], odds: 18, s: [
      ['An archduke in Budapest', 'Hungary has been a kingdom without a king for years. Now it has found one.', { gov: 'mon', sta: 12, arm: [3, 1] }, 0],
      ['Danubia', 'Budapest and Vienna hold a wedding, and a merger.', { takes: ['AUT'], name: ['Danubia', 'Danubian'], arm: [3, 2], tens: 4 }, 9, 'pact'],
      ['The empire under new management', 'Danubia asks its old provinces to come home, and sends tanks to hear the answer.', { wild: ['CZE', 'YUG', 'ROU'], arm: [6, 3], tens: 5 }, 10, 'rise'] ] } ],
  ETH: [
    { name: 'The lion bites back', from: [1938, 1975], odds: 20, s: [
      ['The emperor’s new army', 'Ethiopia trains every village to fight.', { arm: [6, 2], sta: 15 }, 0],
      ['Africa for Africans', 'The emperor calls on the whole continent to rise.', { arm: [4, 2], ind: 2 }, 8, 'pact'],
      ['The lion’s march', 'Ethiopian troops cross into the colonies next door.', { wild: ['ITA', 'GBR'], arm: [6, 2], name: ['the African Empire', 'African'], tens: 5 }, 9, 'rise'] ] } ],
  MEX: [
    { name: 'The eagle and the cactus', from: [1938, 1970], odds: 28, s: [
      ['The oil belongs to us', 'Mexico takes over every foreign oil well in one night.', { gov: 'com', ind: 4, sta: 12 }, 0],
      ['A painter for every wall', 'Mexico City becomes the home of every exile with a manifesto.', { arm: [4, 1], infect: ['CAM', 'CAR'] }, 9, 'pact'],
      ['The lost half', 'Old maps of Texas and California sell out in Mexico City.', { wild: ['CAM', 'USA'], arm: [6, 3], tens: 4 }, 14, 'rise'] ] } ],
  SWE: [
    { name: 'The Nordic union', from: [1938, 1965], odds: 28, s: [
      ['Coffee with the neighbours', 'Four Nordic prime ministers go on a fishing trip and come back with a treaty.', { sta: 12, arm: [3, 1] }, 0],
      ['One north', 'Sweden, Norway and Denmark vote to become one country.', { takes: ['NOR', 'DEN'], name: ['the Nordic Union', 'Nordic'], arm: [4, 2] }, 12, 'pact'],
      ['Finland says yes too', 'The Nordic Union now runs from Greenland to Lake Ladoga.', { takes: ['FIN'], ind: 4, arm: [4, 2] }, 14] ] } ],
  GRE: [
    { name: 'The great idea', from: [1938, 1965], odds: 14, s: [
      ['A very old dream', 'The new government in Athens sings an old song about Constantinople.', { gov: 'mon', arm: [5, 1], sta: 8 }, 0],
      ['Byzantium', 'Greece takes the name of an empire that ended in 1453.', { name: ['Byzantium', 'Byzantine'], arm: [4, 2] }, 8, 'pact'],
      ['To the golden gate', 'Byzantine ships cross the Aegean.', { wild: ['TUR', 'BUL', 'ALB'], arm: [6, 3], tens: 4 }, 8, 'rise'] ] } ],
  NED: [
    { name: 'The company returns', from: [1940, 1960], odds: 12, s: [
      ['Shares in a country', 'The Netherlands turns its colonies into a company, and sells shares.', { ind: 5, sta: 6 }, 0, 'loan'],
      ['The company hires an army', 'Shareholders vote for cannon.', { arm: [6, 3] }, 12, 'pact'] ] } ],
  IRL: [
    { name: 'The Celtic spring', from: [1940, 1985], odds: 14, s: [
      ['Poets in power', 'Ireland elects a government made up of poets. The budget rhymes.', { sta: 15 }, 0],
      ['The Celtic league', 'Dublin invites the Scots, the Welsh and the Bretons to dinner.', { name: ['the Celtic League', 'Celtic'], arm: [4, 1], ind: 2 }, 10, 'pact'],
      ['One island', 'Irish troops cross the northern border on a foggy morning.', { wild: ['GBR'], arm: [7, 2] }, 12, 'rise'] ] } ],
  TIB: [
    { name: 'The roof of the world', from: [1938, 1970], odds: 12, s: [
      ['The monks buy a radio', 'Tibet begins to broadcast to the world. It is mostly silence, and very popular.', { sta: 20 }, 0],
      ['The mountain that gives advice', 'Statesmen from every side climb to Lhasa to talk in secret.', { tens: -10, ind: 1 }, 12, 'loan'] ] } ],
  MON: [
    { name: 'The great khan’s heir', from: [1938, 1975], odds: 5, s: [
      ['Ten thousand riders', 'A horse breeder in Mongolia says he is the heir of the great khan. Ten thousand riders believe him.', { gov: 'mon', arm: [7, 1], name: ['the Great Khanate', 'Mongol'] }, 0],
      ['Horses, then motorcycles', 'The khan trades wool for motorcycles.', { arm: [6, 3] }, 7, 'gold'],
      ['The horde', 'The khan rides out, as his ancestors did, in every direction at once.', { wild: ['CHN', 'SOV', 'TIB', 'AFG'], arm: [8, 3], pace: 1.5, tens: 5 }, 7, 'rise'] ] } ],
  YUG: [
    { name: 'The third way', from: [1941, 1965], odds: 35, s: [
      ['The blacksmith’s state', 'Partisans in Yugoslavia throw out the king, and then politely decline help from everyone.', { gov: 'com', arm: [5, 1], sta: 12 }, 0],
      ['Neither side', 'Yugoslavia invites all countries that want no master to an island with a zoo.', { tens: -6, ind: 3 }, 12, 'pact'],
      ['The Balkan federation', 'Bulgaria and Albania join Yugoslavia.', { takes: ['BUL', 'ALB'], name: ['the Balkan Federation', 'Balkan'], arm: [4, 2] }, 12] ] } ],
  PER: [
    { name: 'The peacock throne', from: [1945, 1985], odds: 30, s: [
      ['The oil comes home', 'Persia takes control of its oil and dares anyone to object.', { ind: 5, sta: 10, arm: [3, 2] }, 0, 'loan'],
      ['A king of kings', 'Persia celebrates its 2,500th birthday with a thousand tents in the desert.', { arm: [5, 3] }, 12, 'pact'],
      ['From the Indus to the Nile', 'Persian tanks cross the desert at night.', { wild: ['ARA', 'AFG', 'TUR', 'GBR'], arm: [6, 3], tens: 5 }, 12, 'rise'] ] } ],
  SIA: [
    { name: 'The elephant’s turn', from: [1939, 1970], odds: 18, s: [
      ['The only one never conquered', 'Siam reminds its neighbours that no empire ever took it.', { arm: [5, 1], sta: 12 }, 0],
      ['The land of the free', 'Siam takes in rebels from every colony next door.', { arm: [4, 2], ind: 2 }, 9, 'pact'],
      ['Elephants and engines', 'Siamese troops cross the river to the east.', { wild: ['FRA', 'GBR'], arm: [5, 2], tens: 3 }, 9, 'rise'] ] } ],
};
{
const S = () => G.S, N = G.N, H = () => S().hi, me = () => S().me, clamp = G.clamp, { rn } = G, POL = G.pol, HI = G.hi, CARDS = HI.CARDS, EV = HI.EV, yr = () => G.year();
const nm = n => G.nm(n), the = n => G.the(n), The = n => G.The(n), list = a => (a = a.map(x => x.replace(/^(Venezuela|Argentina|Algeria|Burma) and /, '$1-'))).length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const others = n => G.powers().filter(p => p != n), small = () => Object.keys(S().n).filter(m => !G.isP(m) && G.alive(m)), free = m => G.alive(m) && !G.boss(m);
const lastWar = y => H().big && S().day - H().big < y * 365;
const great = () => S().war.some(w => G.isP(w.a) && G.isP(w.b));
const buff = (n, k, v, y) => HI.buff(n, k, v, y), pts = (n, v) => S().sm.p[n] = (S().sm.p[n] || 0) + v;
const like = (a, b, v) => { G.addOp(a, b, v); if (G.isP(a)) N(a).base[b] = clamp((N(a).base[b] || 0) + v * .6, -90, 90); };
const lean = (m, n, v) => { if (G.alive(m) && !G.isP(m)) N(m).loy[n] = clamp((N(m).loy[n] || 0) + v, 0, 95); };
const X = () => H().alt || (H().alt = { rt: {}, side: {}, sm: {}, cs: {}, wild: {}, nm: {} });        // everything this file saves
// How strange history gets: real, mixed or wild. Set it right after G.fresh.
// Each number multiplies the odds of everything that is not real history: roads, friendships, small countries.
const MOODS = { real: { alt: .15, side: .15, small: .15 }, mixed: { alt: 1, side: 1, small: 1 }, wild: { alt: 6, side: 2.5, small: 2.5 } };
const mood = () => MOODS[H().mood] || MOODS.mixed;

// ---------- new names ----------
const BASE = {}; const rawName = n => G.isP(n) ? POWERS[n].name : MINORS[n][0];
for (const n in POWERS) BASE[n] = [POWERS[n].name, POWERS[n].adj]; for (const n in MINORS) BASE[n] = [MINORS[n][0]];
const names = plain => { const k = !plain && S() && H() && H().alt ? H().alt.nm : {}; for (const n in BASE) { const v = k[n] ? [k[n][0].replace(/^the /, ''), k[n][1]] : BASE[n]; if (G.isP(n)) { POWERS[n].name = v[0]; POWERS[n].adj = v[1] || BASE[n][1]; } else MINORS[n][0] = v[0]; } };
// "the" in front of a new name, when it needs one
globalThis.ARTICLE = n => { const k = S() && H() && H().alt && H().alt.nm[n]; return k ? /^the /.test(k[0]) : null; };
const rename = (n, v) => { const old = the(n); X().nm[n] = v; names(); return `${old[0].toUpperCase() + old.slice(1)} is now called ${v[0]}.`; };

// ---------- shared actions ----------
const addUnits = (m, u) => { const own = G.regs(m); if (!own.length) return; const front = own.slice().sort((a, b) => G.RM[b].n.filter(x => S().r[x].c != m).length + S().r[b].ind - G.RM[a].n.filter(x => S().r[x].c != m).length - S().r[a].ind)[0], at = G.isP(m) ? (N(m).mus && S().r[N(m).mus].c == m ? N(m).mus : G.bestMuster(m)) : front; const k = G.st(at, m); u.forEach((x, i) => k[i] += x); };
const takeOver = (m, n) => { if (!free(m) || G.isP(m) || G.atWar(m, n)) return false; for (const r of MAP.R) { const R = S().r[r.id]; if (R.o != m && R.c != m) continue; const u = R.st[m]; if (R.c == m) { R.c = n; R.un = 0; } if (R.o == m) R.o = R.c; if (u) { delete R.st[m]; if (R.c == n) u.forEach((x, i) => G.st(r.id, n)[i] += x); } } G.kill(m); G.tidy(); const t = `${The(m)} joined ${the(n)}.`; G.news(t, n == me() ? 'good' : '', [n, m]); G.story(t); for (const id of G.regs(n)) G.dueLand(id); return true; };
const ally = (n, x) => { // a country joins an alliance with power n. Great powers may say no, and the player is asked.
  if (!G.alive(x) || n == x || G.allied(n, x) || G.atWar(n, x) || G.boss(x) || G.boss(n)) return G.allied(n, x) ? 1 : 0; const d = { a: n, b: x, sec: false, cl: [{ k: 'ally', from: n, to: x }] };
  if (x == me()) { if (!S().q.some(q => q.k == 'offer')) { S().offer = S().day; G.stop({ k: 'offer', d }); } return 2; }
  if (!G.isP(x)) { if (Object.entries(N(x).loy || {}).some(([p, v]) => p != n && G.alive(p) && v > 75) || (n != me() && me() != x && POL.leans(x) == me())) return 0; G.sign(d); lean(x, n, 30); return 1; }
  const v = G.op(x, n) + POL.aff(POL.gov(x), POL.gov(n)) + (G.tr(x, n) - 50) * .4 - (G.enemies(n).some(e => G.allied(x, e)) ? 80 : 0) - (G.ai && G.ai.wants(x, n) ? 40 : 0); if (v < 4) { like(x, n, 8); return 0; } G.sign(d); return 1; };
const fight = m => { // makes a small country go on the attack
  for (const t of X().wild[m].t) { if (!G.alive(t) || t == m || G.allied(m, t) || G.boss(t) == m || G.canWar(m, t)) continue; if (!G.regs(t).some(id => G.adj(id).some(a => S().r[a].c == m && !(G.bySea(a, id) && !G.canLand(m, t))))) continue;
    const mine = G.mil(m), his = G.isP(t) ? G.sum(G.regs(t).filter(id => G.adj(id).some(a => S().r[a].c == m)).map(id => G.ground(S().r[id].st[t]) * 15 + 25)) * (G.enemies(t).some(G.isP) ? 1 : 1.9) : G.mil(t); if (mine < his * 1.05 || (G.isP(t) && !G.enemies(t).some(G.isP) && G.side(t, m) > mine * 1.5)) continue; // it waits until a great power is busy elsewhere
     G.declare(m, t); return true; } return false; };
const setWild = (m, t, pace = 1) => { const k = X().wild[m] || (X().wild[m] = { t: [], p: 1, d: S().day }); k.t = [...new Set(t.concat(k.t))].filter(x => x != m); k.p = Math.max(k.p, pace); };

// ---------- effects: what each does, and the words on the card ----------
const say = { men: v => `${v} recruits`, ind: v => `${v} industry`, sta: v => `${Math.abs(v)} stability${v < 0 ? ' lost' : ''}`, inf: v => `${v} influence`, pts: v => `${v} political points`, navy: v => `${v} navy`, oil: v => v > 0 ? `${v} oil for good` : `you need ${-v} more oil`, tens: v => `tension ${v > 0 ? 'rises' : 'falls'} by ${Math.abs(v)}` };
const much = v => Math.abs(v) > 15 ? 'a lot ' : '', warm = v => v > 0 ? `${much(v)}more` : `${much(v)}less`, GOVP = { dem: 'democracies', com: 'communist states', fas: 'fascist states', aut: 'authoritarian states', mon: 'monarchies' };
const pct = (v, up) => `${Math.round(Math.abs(v - 1) * 100)}%`;
const LK = 'like you', alv = a => a.filter(x => !S() || G.alive(x) || NEWN[x]);
const FX = { // [do(n, v), words(v, n)]
  gov: [(n, v) => { POL.setGov(n, v, v == 'dem' ? ' after the crowds won' : ''); }, v => `your country becomes ${{ dem: 'a democracy', com: 'a communist state', fas: 'a fascist state', aut: 'an authoritarian state', mon: 'a monarchy' }[v]}`],
  name: [(n, v) => rename(n, v), v => `your country is now called ${v[0]}`],
  ind: [(n, v) => { const l = G.regs(n).filter(id => G.isP(n) ? G.isCore(id, n) : S().r[id].o == n); if (l.length) for (let i = 0; i < v; i++) S().r[G.pick(l)].ind += 1; }],
  sta: [(n, v) => { N(n).sta = clamp(N(n).sta + v, 5, 100); }], inf: [(n, v) => { N(n).inf = clamp(N(n).inf + v, 0, 150); }], men: [(n, v) => { N(n).mp += v; }], pts: [pts], navy: [(n, v) => { N(n).navy = (N(n).navy || 0) + v; }], tens: [(n, v) => { G.tension(v, v > 0 ? 'Choices of the great powers' : 'Promises of peace'); }], oil: [(n, v) => { buff(n, 'oil', v); }],
  troops: [(n, v) => addUnits(n, v), v => 'you get ' + list(v.map((x, i) => x ? `${x} ${i == 1 ? x > 1 ? 'tanks' : 'tank' : i == 3 ? x > 1 ? 'planes' : 'plane' : UNITS[i].one}` : '').filter(Boolean))],
  buildAir: [(n, v) => addUnits(n, [0, 0, 0, v]), v => `you get ${v} planes`],
  unit: [(n, v) => { buff(n, 'unit', v[0], v[1]); }, v => `units cost ${pct(v[0])} less for ${v[1]} years`],
  prod: [(n, v) => { buff(n, 'prod', v); }, v => `${pct(v)} more industry for good`], infl: [(n, v) => { buff(n, 'infl', v); }, v => `${pct(v)} more influence for good`],
  spread: [(n, v) => { buff(n, 'spread', v[0], v[1]); }, v => `your politics spread ${pct(v[0])} faster abroad for ${v[1]} years`], wall: [(n, v) => { buff(n, 'wall', v[0], v[1]); }, v => `foreign politics spread ${pct(v[0])} slower here for ${v[1]} years`],
  leak: [(n, v) => { buff(n, 'leak', v[0], v[1]); }, v => `your secrets leak ${pct(v[0])} less for ${v[1]} years`], shield: [(n, v) => { buff(n, 'shield', 1, v); }, v => `other powers almost never dare to attack you for ${v} years`],
  awake: [() => { H().awake = 1; }, () => 'the neutrality laws end'], unify: [n => { N(n).united = 1; }, () => 'the warlords obey, so your factories and recruits reach full strength'],
  trust: [(n, v) => { others(n).forEach(p => G.addTr(p, n, v)); }, v => `every power trusts you ${v > 0 ? 'more' : 'less'}`], mend: [n => { buff(n, 'infl', 1.05); }, () => '5% more influence for good'],
  dropWar: [n => { N(n).aims.forEach(a => a.off = true); }, () => ''],
  all: [(n, v) => { others(n).forEach(p => like(p, n, v)); }, v => `every power likes you ${warm(v)}`], like2: [(n, v) => { const o = others(n).filter(p => POL.gov(p) != POL.gov(n)).sort((a, b) => G.op(a, n) - G.op(b, n))[0]; if (!o) return; like(o, n, v); like(n, o, v / 2); return `${The(o)} accepted the invitation.`; }, () => 'the power with another government that likes you least warms to you'],
  sameGov: [(n, v) => { others(n).filter(p => POL.gov(p) == POL.gov(n)).forEach(p => { like(p, n, v); like(n, p, v); }); small().filter(m => POL.gov(m) == POL.gov(n)).forEach(m => lean(m, n, v / 2)); }, () => 'every country with your kind of government likes you more'],
  like: [(n, v) => { for (const p in v) if (G.alive(p)) { like(p, n, v[p]); if (v[p] > 0) like(n, p, v[p] / 2); } }, v => ['more', 'less'].map(w => [w, Object.keys(v).filter(p => v[p] > 0 == (w == 'more') && alv([p]).length)]).filter(x => x[1].length).map(([w, l]) => `${list(l.map(the))} like${l.length > 1 ? '' : 's'} you ${w}`).join(', ')],
  likeGov: [(n, v) => { for (const p of others(n)) if (v[POL.gov(p)]) like(p, n, v[POL.gov(p)]); }, v => ['more', 'less'].map(w => [w, Object.keys(v).filter(p => v[p] > 0 == (w == 'more'))]).filter(x => x[1].length).map(([w, l]) => `${list(l.map(g => GOVP[g]))} like you ${w}`).join(', ')],
  lean: [(n, v) => { for (const m in v) if (v[m]) lean(m, n, v[m]); }, v => { const l = alv(Object.keys(v).filter(m => v[m])); return l.length ? `${list(l.map(the))} lean${l.length > 1 || /^(BAL|CAR|PRU|NED|VEN|ARG)$/.test(l[0]) ? '' : 's'} to you` : ''; }],
  allSmall: [(n, v) => { small().forEach(m => lean(m, n, v)); }, () => 'small countries everywhere lean to you'],
  ally: [(n, v) => { const r = v.map(x => [x, ally(n, x)]), y = r.filter(x => x[1] == 1).map(x => the(x[0])), q = r.filter(x => !x[1] && G.alive(x[0])).map(x => the(x[0])); return [y.length ? `Allied with ${list(y)}.` : '', q.length ? `${list(q)[0].toUpperCase() + list(q).slice(1)} said no.` : ''].filter(Boolean).join(' '); }, v => { const l = alv(v); return l.length ? `you offer ${list(l.map(the))} an alliance${l.every(G.isP) && l.length == 1 ? ', which it accepts only if it likes you' : l.some(G.isP) ? ', which great powers accept only if they like you' : ''}` : ''; }],
  join: [(n, v) => { const l = v.filter(m => takeOver(m, n)); if (l.length) for (const p of others(n)) G.addOp(p, n, -4); return l.length ? '' : 'Nobody joined.'; }, v => { const l = alv(v); return l.length ? `${list(l.map(the))} join${l.length > 1 || /^(BAL|CAR|PRU|NED|VEN|ARG)$/.test(l[0]) ? '' : 's'} your country without a fight, if still independent` : ''; }],
  vassal: [(n, v) => { for (const m of v) if (free(m) && !G.isP(m) && !G.atWar(m, n)) { N(m).pup = n; N(m).loy = { [n]: 60 }; for (const e of G.enemies(n)) G.addWar(m, e); const t = `${The(m)} became a vassal of ${the(n)}.`; G.news(t, 'war', [n, m]); G.story(t); } G.tidy(); }, v => { const l = alv(v); return l.length ? `${list(l.map(the))} become${l.length > 1 || /^(BAL|CAR|PRU|NED|VEN|ARG)$/.test(l[0]) ? '' : 's'} your vassal${l.length > 1 ? 's' : ''}` : ''; }],
  free: [(n, v) => { const l = v.filter(m => !S().n[m] && HI.birth(m, n, 'gift')); return l.length ? `${list(l.map(the)).replace(/^./, c => c.toUpperCase())} ${l.length > 1 ? 'are' : 'is'} free.` : ''; }, v => v.length ? `you set ${list(v.map(the))} free, and ${v.length > 1 ? 'they stay' : 'it stays'} friendly` : ''],
  cause: [(n, v) => { for (const x of v) { X().cs[n + x] = S().day + 3650; if (n != me() && G.alive(x) && !G.allied(n, x) && !N(n).aims.some(a => a.x == x && !a.off)) N(n).aims.push({ x, y: yr() + .4 + G.rnd() * 1.4, w: .5, how: 'war', off: false, auto: 1 }); } }, v => { const l = alv(v); return l.length ? `for 10 years the world is half as angry if you attack ${list(l.map(the)).replace(/ and ([^,]*)$/, ' or $1')}` : ''; }],
  arm: [(n, v) => { if (Array.isArray(v)) return addUnits(n, [v[0], 0, v[1], 0]); for (const m in v) if (G.alive(m)) addUnits(m, [v[m][0], 0, v[m][1], 0]); }, v => list(Object.keys(v).map(m => `${the(m)} gets ${v[m][0]} infantry and ${v[m][1]} artillery`))],
  wild: [(n, v) => { if (Array.isArray(v)) setWild(n, v); else for (const m in v) if (G.alive(m)) setWild(m, v[m].filter(x => x != n)); }, (v, n) => list(Object.keys(v).map(m => `${the(m)} starts attacking its neighbours`))],
  pace: [(n, v) => { setWild(n, [], v); }],
  buy: [(n, [id, from]) => { const r = S().r[id]; if (r.c != from || r.o != from || from == me()) return 'The sale fell through.'; G.give(id, n); r.un = 0; G.st(id, n)[0] += 1; G.tidy(); like(from, n, 10); const t = `${The(n)} bought ${rn(id)} from ${the(from)}.`; G.news(t, '', [n, from]); G.story(t); return t; }, ([id, from]) => `you buy ${rn(id)} from ${the(from)}`],
  takes: [(n, v) => { v.forEach(m => POL.leans(m) == me() && N(m).loy[me()] > 60 || takeOver(m, n)); }], infect: [(n, v) => { for (const m of v) if (free(m) && !G.isP(m) && POL.gov(m) != POL.gov(n) && G.rnd() < .6) POL.setGov(m, POL.gov(n), `, inspired by ${the(n)}`); }],
};
const run = (n, e) => { const out = []; for (const k in e) { if (!FX[k]) throw Error('no effect ' + k); const t = FX[k][0](n, e[k]); if (typeof t == 'string' && t) out.push(t); } return out.join(' '); };
const words = (n, e) => { const num = [], neg = [], rest = []; for (const k in e) { const t = FX[k][1] ? FX[k][1](e[k], n) : say[k](e[k]); if (!t) continue; (FX[k][1] || k == 'tens' || k == 'oil' && e[k] < 0 ? rest : e[k] < 0 ? neg : num).push(t); } return (num.length ? [list(num)] : []).concat(neg, rest).map(t => t[0].toUpperCase() + t.slice(1) + '.').join(' '); };
// A road can bring its own ruler: 'title|name|f' (f for a woman). rulers.js picks the person, and this gives that person the name.
const withLead = (n, lead, f) => { if (!lead || !G.ru) return f(); const c = G.ru.change, [t, nm, w] = lead.split('|'); G.ru.change = (m, ...a) => { c(m, ...a); if (m == n) Object.assign(N(n).r, { t, n: nm, f: w ? 1 : 0 }); }; try { return f(); } finally { G.ru.change = c; } };

// ---------- when cards open ----------
const was = (n, k, y) => HI.was(n, k, y);
const allyOf = (n, m) => G.alive(m) && G.allied(n, m), conq = () => Object.keys(X().wild).find(m => G.alive(m) && G.regs(m).some(id => G.RM[id].o != m));
const COND = { // false, or the reason shown on the card
  hurt: n => was(n, 'hurt', 5) && G.atPeace(n) && 'War reached your home', hurtnow: n => was(n, 'hurt', .3) && !G.atPeace(n) && 'War has reached your home', won: n => was(n, 'won', 12) && 'You won a war', war: n => great() && 'The great powers are at war',
  sovred: () => G.alive('SOV') && POL.gov('SOV') == 'com', gerfas: () => G.alive('GER') && POL.gov('GER') == 'fas', strong: n => G.alive('SOV') && G.strength(n) > G.strength('SOV') * .6,
  bra: n => allyOf(n, 'BRA'), swi: n => allyOf(n, 'SWI'), eth: () => free('ETH'), mad: () => S().r.MAD.c == 'FRA' && S().r.MAD.o == 'FRA', madmine: n => S().r.MAD.c == n,
  huge: n => G.atPeace(n) && G.regs(n).filter(id => G.RM[id].o != n).length > 11 && 'You rule far more than you did in ' + Math.floor(G.year(G.t0 || 0)), odd: n => yr() > 1938 && Object.keys(X().nm).some(m => m != n && G.alive(m)) && 'The map has names nobody expected',
  fallen: n => S().story.some(s => S().day - s.d < 400 && /has fallen to|disappears|annexed/.test(s.t)) && !great() == false && 'A country has fallen', lostally: n => S().tre.some(t => (t.a == n || t.b == n) && t.cl.some(c => c.k == 'ally' && c.end == 'void') && !G.alive(t.a == n ? t.b : t.a)) && 'An ally is gone',
  rampage: n => { const m = conq(); return m && m != n && `${The(m)} is conquering its neighbours`; }, kin: n => others(n).filter(p => POL.gov(p) == POL.gov(n)).length > 1 && yr() > 1938, onlyone: n => yr() > 1942 && !others(n).some(p => POL.gov(p) == POL.gov(n)) && 'No other power is governed like yours',
};
const ROAD = {};   // card id -> [power, road, step]
const govOk = (n, g) => !g || g.split(' ').includes(POL.gov(n));
// A road also fits the governments that its own finished steps brought in.
const fits = (n, r, i = r.s.filter((_, j) => HI.P(n).done[`${n.toLowerCase()}_${r.id}${j}`] != null).length) => govOk(n, r.g) || r.s.slice(0, i).some(x => x[1].gov == POL.gov(n));
const first = (n, r) => `${n.toLowerCase()}_${r.id}0`;
// Roads a country has turned away from. Filled when the first card of another road is done, and by decisions.js.
const leftIt = (n, id) => !!((X().left || {})[n] || {})[id], leave = (n, id) => { const l = X().left = X().left || {}; (l[n] = l[n] || {})[id] = 1; };
const roadOf = n => ROADS[n].find(r => HI.P(n).done[first(n, r)] != null && !leftIt(n, r.id) && fits(n, r));
// Decisions push a country towards a road or away from it: X().psh[country][road id, 'side', or road number], about -5 to 5. No push leaves the odds alone.
const push = (n, r) => ((X().psh || {})[n] || {})[r] || 0, heavy = (w, p, k, b = 1.5) => p ? Math.max(0, w * Math.pow(b, p) + (p > 0 ? k * p : 0)) : w;
// Chances in percent for this game's setting: [[road id, or '' for none, chance], ...]
const roadOdds = n => { const l = ROADS[n].map(r => [r.id, heavy(r.odds * (r.real ? 1 : mood().alt), push(n, r.id), 4)]), left = 100 - G.sum(ROADS[n].map(r => r.odds)); if (left > 0) l.push(['', left]); const t = G.sum(l.map(x => x[1])); return l.map(x => [x[0], x[1] / t * 100]); };
const sideOdds = n => Math.max(0, Math.min(90, SIDES[n].odds * mood().side + 15 * push(n, 'side')));
const smallOdds = m => { const l = SMALL[m].map((r, i) => heavy(r.odds * mood().small, push(m, i), 6, push(m, i) > 0 ? 1.25 : 1.5)), t = G.sum(l), k = t > 97 ? 97 / t : 1; return l.map(x => x * k); };
const draw = l => { let k = G.rnd() * G.sum(l.map(x => x[1])); return (l.find(x => (k -= x[1]) <= 0) || l[l.length - 1])[0]; };
// The computer settles on one road (or none) the first time it is asked.
const wants = n => { const t = X().rt; if (t[n] === undefined) { const l = ROADS[n], real = l.find(r => r.real); t[n] = S().day < (G.t0 || 0) + 1461 ? draw(roadOdds(n)) : real ? real.id : ''; X().side[n] = G.rnd() * 100 < sideOdds(n) ? 1 : 0; (X().go = X().go || {})[n] = S().day + (t[n] && !l.find(r => r.id == t[n]).real ? 60 + G.rnd() * 800 : 0); } return t[n]; };
const make = (n, r, side) => r.s.forEach(([t, e, m, o = {}], i) => {
  const id = `${n.toLowerCase()}_${r.id}${i}`, prev = `${n.toLowerCase()}_${r.id}${i - 1}`, x = i || side ? [] : ROADS[n].filter(q => q != r).map(q => first(n, q)); ROAD[id] = [n, r, i];
  CARDS[id] = { who: n, t, m, x, cost: o.cost, road: r.name, cap: i ? r.name : side ? 'An odd friendship' : `Choose your road: ${r.name}`, get d() { return words(n, e); },
    when: p => { if (!side && leftIt(p, r.id)) return false; if (o.y2 && !(H().alt && X().open && X().open[n]) && yr() > o.y2 + 1) return false; if (o.y && yr() < o.y) return false; if (p != me()) { if (side) { wants(p); if (!X().side[p]) return false; } else if (wants(p) != r.id || (!i && S().day < X().go[p])) return false; }
      if (i && HI.P(p).done[prev] == null) return false; if (i && !fits(p, r, i)) return false; if (!i && !side && !e.gov && !govOk(p, r.g)) return false;
      if (o.if) { const c = COND[o.if](p); if (!c) return false; return typeof c == 'string' && i ? c : true; } return true; },
    do: p => { const t = withLead(p, o.lead, () => run(p, e)); if (!i && !side) { if (X().open) delete X().open[p]; for (const q of ROADS[p]) if (q != r && HI.P(p).done[first(p, q)] != null) leave(p, q.id); } return t; } }; });
for (const n in ROADS) { for (const r of ROADS[n]) make(n, r, 0); make(n, SIDES[n], 1); }
for (const id in TURNS) { const [w, t, e, m, c, rep] = TURNS[id]; CARDS[id] = { t, m, get d() { return words(w || me(), e); }, when: n => COND[c](n), do: n => run(n, e) }; if (w) CARDS[id].who = w; if (rep) CARDS[id].rep = rep; }

// The player can leave the road to chance, with this game's odds. Returns the road, or null if no road is open.
const openRoads = n => ROADS[n].filter(r => HI.why(n, first(n, r)));
const roll = n => { const l = openRoads(n); if (!l.length) return null; const o = Object.fromEntries(roadOdds(n)), id = draw(l.map(r => [r.id, o[r.id]])), r = l.find(r => r.id == id); return HI.start(n, first(n, r)) ? r : null; };

// ---------- choices small countries bring to the player ----------
const low = v => N(me()).inf < v;
const EVS = {
  pact: { show: c => [`${The(c.m)} looks for a friend`, `${c.x} Its envoy offers you an alliance. If you go to war, it will come too, and its enemies may become yours.`, [['Sign the alliance', 'You become allies. It sends its army to your wars.'], ['Keep it friendly', 'Costs 8 influence. It leans to you, with nothing signed.'], ['Send the envoy away', 'It will ask another power.']]], off: (c, i) => i == 1 && low(8), do: (n, c, i) => { if (i == 0) { G.sign({ a: n, b: c.m, sec: false, cl: [{ k: 'ally', from: n, to: c.m }] }); lean(c.m, n, 50); return `${The(c.m)} is your ally.`; } if (i == 1) { N(n).inf -= 8; lean(c.m, n, 30); return 'A warm letter, and no promises.'; } const o = suitor(c.m, n); return o && ally(o, c.m) == 1 ? `${The(o)} signed with ${the(c.m)} instead.` : 'The envoy leaves the country.'; } },
  gold: { show: c => [`Gold from ${the(c.m)}`, `${c.x} Its agents want to buy your old guns, and they pay in gold.`, [['Sell them the guns', '4 industry for you. It gets 4 infantry and 3 artillery.'], ['Refuse, and warn its neighbours', 'Costs 8 influence. Every free small neighbour gets 2 infantry and leans to you.'], ['Say nothing', 'Somebody else will sell.']]], off: (c, i) => i == 1 && low(8), do: (n, c, i) => { if (i == 0) { FX.ind[0](n, 4); addUnits(c.m, [4, 0, 3, 0]); lean(c.m, n, 25); return 'Heavy crates leave at night. The gold is real.'; } if (i == 1) { N(n).inf -= 8; for (const m of near(c.m)) { addUnits(m, [2, 0, 0, 0]); lean(m, n, 20); } return 'The neighbours thank you, and dig trenches.'; } addUnits(c.m, [2, 0, 1, 0]); return 'The crates come from somewhere else.'; } },
  loan: { show: c => [`${The(c.m)} wants to talk about money`, `${c.x} A polite man with a briefcase is waiting.`, [['Do business', 'Costs 12 influence. 4 industry for you.'], ['Tell him to wait', 'It trusts you less, and nothing else happens.']]], off: (c, i) => i == 0 && low(12), do: (n, c, i) => { if (i == 0) { N(n).inf -= 12; FX.ind[0](n, 4); lean(c.m, n, 20); return 'The briefcase was full.'; } N(c.m).loy[n] = Math.max(0, (N(c.m).loy[n] || 0) - 15); return 'He waits for three days, and then he is gone.'; } },
  rise: { show: c => [`${The(c.m)} is on the march`, `${c.x} Small countries around it ask what you will do.`, [['Back the little conqueror', 'Costs 12 influence. It leans to you. World tension rises by 4.'], ['Arm its neighbours', 'Costs 12 influence. Each free small neighbour gets 4 infantry and leans to you.'], ['Watch', 'It costs nothing. It may come your way.']]], off: (c, i) => i < 2 && low(12), do: (n, c, i) => { if (i == 0) { N(n).inf -= 12; lean(c.m, n, 50); addUnits(c.m, [2, 0, 1, 0]); G.tension(4, 'A small country on the march'); return `${The(c.m)} will remember who believed in it.`; } if (i == 1) { N(n).inf -= 12; for (const m of near(c.m)) { addUnits(m, [4, 0, 0, 0]); lean(m, n, 30); } N(c.m).loy[n] = 0; return 'Your rifles reach the border first.'; } return 'You buy a bigger map.'; } },
};
for (const k in EVS) EV['alt_' + k] = { when: () => null, ...EVS[k] };
const near = m => small().filter(x => x != m && free(x) && G.reach(m, x));
// The power a small country would most like as a friend.
const suitor = (m, not) => others(not).filter(p => p != me() && !G.boss(p) && !G.atWar(p, m) && !(X().wild[m] || { t: [] }).t.includes(p)).map(p => [p, (N(m).loy[p] || 0) + POL.aff(POL.gov(m), POL.gov(p)) * 3 + (G.reach(p, m) ? -5 : 5) + G.rnd() * 25]).sort((a, b) => b[1] - a[1]).map(x => x[0])[0];

// ---------- small countries, every month ----------
const smallMonth = () => {
  const a = X(), y = yr();
  for (const m in SMALL) {
    if (!a.sm[m] || a.sm[m].r == -1) { const o = smallOdds(m); let d = G.rnd() * 100, i = o.findIndex(x => (d -= x) < 0); if (i >= 0 && y > SMALL[m][i].from[1]) i = -2; const f = i < 0 ? 0 : SMALL[m][i].from; a.sm[m] = i < 0 ? { r: -2 } : { r: i, i: 0, d: 0, at: Math.max(y + .3, f[0] + Math.pow(G.rnd(), 1.7) * (f[1] - f[0])) }; }
    const k = a.sm[m]; if (k.r == -2 || !free(m) || (!k.i && (y < k.at || !G.atPeace(m)))) continue;
    const r = SMALL[m][k.r], s = r.s[k.i]; if (!s || S().day - k.d < s[3] * 30.4) continue;
    k.i++; k.d = S().day; const [t, txt, e, , ask] = s; const old = The(m); run(m, e); G.news(txt, e.wild ? 'war' : 'leak', [m]); G.story(txt);
    if (k.i == 1) G.stop({ k: 'news', title: t, text: txt, who: [m] });
    if (!ask) { if (k.i > 1) G.stop({ k: 'news', title: t, text: txt, who: [m] }); continue; }
    const wildAtMe = (a.wild[m] || { t: [] }).t.includes(me()), mine = !G.boss(me()) && !G.atWar(me(), m) && !(ask == 'pact' && (G.allied(me(), m) || wildAtMe)), first = ask != 'pact' || POL.leans(m) == me() || POL.gov(m) == POL.gov(me()) || G.rnd() < .45;
    if (mine && first && S().q.length < 4) G.stop({ k: 'event', id: 'alt_' + ask, c: { m, x: txt } }); else { if (k.i > 1) G.stop({ k: 'news', title: t, text: txt, who: [m] }); if (ask == 'pact') { const o = suitor(m, me()); if (o) ally(o, m); } }
  }
  for (const m in a.wild) { const w = a.wild[m]; if (!free(m)) continue; w.g = (w.g || 0) + w.p * (G.atPeace(m) ? .5 : 1) * (1 + G.regs(m).length * .12); while (w.g >= 1) { w.g--; if (G.sum([0, 1, 2].map(i => G.count(m, i))) < 14 + G.regs(m).length * 5) addUnits(m, G.rnd() < .7 ? [1, 0, 0, 0] : G.rnd() < .6 ? [0, 0, 1, 0] : [0, 1, 0, 0]); } if (G.enemies(m).length < 2 && G.rnd() < .3) fight(m); }
  // small allies keep their word and join the wars of their partner
  for (const t of S().tre) for (const c of t.cl) if (c.k == 'ally' && G.live(c)) for (const [p, m] of [[t.a, t.b], [t.b, t.a]]) if (G.isP(p) && !G.isP(m) && free(m)) for (const e of G.enemies(p)) if (G.isP(e) && !G.atWar(m, e) && !G.allied(m, e) && G.rnd() < (p == me() || G.reach(m, e) || G.homeLost(p) > .05 ? .5 : .02) && G.addWar(m, e)) { const x = `${The(p)} gets help from ${the(m)} in the war against ${the(e)}.`; G.news(x, 'war', [m, p, e]); G.story(x); }
};
// Small armies attack the weakest enemy next to them. Runs every 5 days of war.
const smallWar = m => {
  const R = S().r; for (const from of G.regs(m)) { const u = R[from].st[m]; if (!u || G.ground(u) < 2 || S().bat[from] || G.resting(from, m)) continue; let best = null; for (const to of G.adj(from)) { const c = R[to].c; if (!G.atWar(m, c) || (G.bySea(from, to) && !G.canLand(m, c))) continue; const go = [Math.max(0, u[0] - 1), u[1], u[2], 0]; if (!G.ground(go)) continue; const r = G.ratio(to, [{ n: m, u: go, sea: G.bySea(from, to) }], c); if (r > 1.2 && (!best || r > best.r)) best = { to, r, go }; } if (best) { G.order(m, from, best.to, best.go); continue; }
    // otherwise walk towards the fighting
    if (G.adj(from).some(a => G.atWar(m, R[a].c))) continue; const t = G.regs(m).filter(id => id != from && G.adj(id).some(a => G.atWar(m, R[a].c))).sort((a, b) => G.dist(from, a) - G.dist(from, b))[0]; if (t && u[0] > 1) G.order(m, from, t, [u[0] - 1, u[1], u[2], 0]); } };

// ---------- joining the game's own clock ----------
const month0 = HI.month; HI.month = mon => {
  X();
  for (const n of others(me())) { // the computer follows its road more often than it wanders
    if (G.boss(n)) continue; const k = HI.P(n); wants(n); if (!k.cur && G.rnd() < .7) { const id = Object.keys(ROAD).find(id => ROAD[id][0] == n && !(CARDS[id].cost && N(n).inf < CARDS[id].cost) && HI.why(n, id)); if (id) HI.start(n, id); } }
  // a power whose government fell some other way may take the road that fits the new one
  for (const n of G.powers()) if ((X().left || {})[n] && !roadOf(n)) { const r = ROADS[n].find(r => leftIt(n, r.id) && HI.P(n).done[first(n, r)] != null && govOk(n, r.g) && !(push(n, r.id) < 0)); if (r && n == me()) delete X().left[n][r.id]; }
  for (const n of G.powers()) { const k = HI.P(n), on = ROADS[n].find(r => k.done[first(n, r)] != null), g = POL.gov(n); if (!on || ROADS[n].some(r => k.done[first(n, r)] != null && fits(n, r))) continue; for (const r of ROADS[n]) if (k.done[first(n, r)] == null && (r.s[0][1].gov ? r.s[0][1].gov == g : govOk(n, r.g)) && k.shut && k.shut[first(n, r)]) { delete k.shut[first(n, r)]; (X().open = X().open || {})[n] = 1; if (n != me()) X().rt[n] = r.id; } }
  month0(mon); if (!S().over) smallMonth(); };
// Great powers do not all rush to war over a small conqueror. Only those close to its victim might.
const calm = () => { const f = G.ai.react; G.ai.react = (a, b) => { const w = X().wild; if (w[b] && G.isP(a)) return; if (!w[a] || G.isP(b)) return f(a, b);
  for (const p of others(a)) if (p != me() && !G.boss(p) && G.atPeace(p) && !G.canWar(p, a) && !G.allied(p, a) && (POL.leans(b) == p || (CLAIMS[p] || []).some(id => S().r[id].o == b)) && G.reach(p, a) && G.rnd() < .3) { G.declare(p, a, `, to protect ${the(b)}`); return; } }; G.ai.react.calm = 1; };
const tick0 = G.sm.tick; G.sm.tick = () => { tick0(); if (G.ai && !G.ai.react.calm) calm(); if (S().day % 5 == 0) for (const m of small()) if (!G.boss(m) && G.enemies(m).length && (X().wild[m] || G.allies(m).some(G.isP))) smallWar(m); };
// A cause for war halves the anger and the tension.
const declare0 = G.declare; G.declare = (a, b, why) => {
  const ok = G.isP(a) && H().alt && X().cs[a + b] > S().day && !G.allied(a, b) && !G.nap(a, b); if (!ok) return declare0(a, b, why); const t = S().ten, o = {}, was = G.atWar(a, b), sta = N(a).sta; for (const p of others(a)) if (p != b) o[p] = G.op(p, a);
  declare0(a, b, why); if (was || !G.atWar(a, b)) return; if (G.tenHalf) G.tenHalf((S().ten - t) / 2); S().ten = t + (S().ten - t) / 2; for (const p in o) if (G.alive(p)) G.addOp(p, a, Math.max(0, (o[p] - G.op(p, a)) / 2)); if (POL.gov(a) == 'dem') N(a).sta = Math.min(100, Math.max(N(a).sta, sta - 7)); };
const load0 = G.load; G.load = o => { const s = load0(o); X(); names(); return s; };
const fresh0 = G.fresh; G.fresh = (p, seed) => { for (const n in BASE) { if (G.isP(n)) { POWERS[n].name = BASE[n][0]; POWERS[n].adj = BASE[n][1]; } else MINORS[n][0] = BASE[n][0]; } const s = fresh0(p, seed); X(); return s; };
G.alt = { roll, openRoads, roadOdds, sideOdds, smallOdds, ROAD, COND, FX, MOODS, words, run, setMood: m => { H().mood = MOODS[m] ? m : 'mixed'; }, mood: () => H().mood || 'mixed', roadOf, names, X, push, leave, leftIt, first, fits, govOk, draw, free, small, others, lean, like, addUnits, make, BASE };
if (G.S) { X(); names(); }
}
