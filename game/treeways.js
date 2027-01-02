// The decision tree, part 3: the routes a country can take. Nationalism, the three factions inside every route, and the steps that neighbouring routes share.
/* Loaded after treetext.js and treelands.js, before tree.js. Same lines as there. Blocks ending in 1 are for games before 1936, in 2 from then on.
   Six routes stand side by side in this order: com, dem, nat, mon, fas, aut. Five are kinds of government (GOVS in politics.js). Nationalism is none: it works under any government except a communist one.
   fac[route]: three factions, one column each. Starting one closes the other two. The faction of the last finished head leads the country (G.tree.faction), with lasting effects for as long as it does.
   bridge: steps where two routes overlap. Open to a country on either side. "turn:mon" hands the country over to the route next door. */
'use strict';
Object.assign(TREES, {
// [name from 1936, name before, one line, colour, emblem]
ways: {
  com: ['Communism', 'The commune', 'Everything belongs to everybody', '#d0525a', 'gear'],
  dem: ['Democracy', 'The republic', 'Count the heads instead of cutting them off', '#5f9bdc', 'urn'],
  nat: ['Nationalism', 'Our own people', 'This country first, whoever governs it', '#4fae8b', 'peak'],
  mon: ['Monarchy', 'The crown', 'One family, one throne', '#a884d8', 'crown'],
  fas: ['Fascism', 'The cult of the leader', 'One leader, no questions', '#b98a55', 'boot'],
  aut: ['Strong hand', 'The strong hand', 'Order first, the rest later', '#adb266', 'sabre'] },
// key: [name from 1936, name before, what it wants, pulls towards, lasting effects]. cap: stability it adds or takes. The others multiply, as in HI.mul
factions: {
  com: { a: ['The councils', 'The village elders', 'Every factory votes', 'dem', { cap: 4, tatk: .98 }], b: ['The party machine', 'The stewards', 'The plan is never wrong', 'aut', { prod: 1.03, wall: .8, cap: -2 }], c: ['World revolution', 'The wanderers', 'No border is holy', 'com', { spread: 1.3, tatk: 1.03, cap: -3 }] },
  dem: { a: ['The reformers', 'The plain people', 'A fair share for everybody', 'com', { cap: 5, prod: .98 }], b: ['The liberals', 'The traders', 'Open doors, open markets', 'dem', { prod: 1.03, infl: 1.03, wall: 1.15 }], c: ['The conservatives', 'The old families', 'Slowly, and with a flag', 'mon', { unit: .97, cap: 2, infl: .97 }] },
  nat: { a: ['Homeland first', 'The hearth', 'Mind our own house', 'dem', { wall: .75, cap: 3, infl: .95 }], b: ['Greater borders', 'The lost lands', 'The old maps were right', 'mon', { tatk: 1.04, infl: .97 }], c: ['The street', 'The torchbearers', 'Loud, young and in a hurry', 'fas', { unit: .96, spread: 1.1, cap: -4 }] },
  mon: { a: ['The constitutionalists', 'The council of the crown', 'A crown that asks first', 'dem', { cap: 4, infl: 1.02, unit: 1.02 }], b: ['The court', 'The palace', 'Everything for the dynasty', 'mon', { infl: 1.05, prod: .98 }], c: ['The old guard', 'The sword nobles', 'The throne stands on swords', 'fas', { tatk: 1.03, unit: .97, cap: -2 }] },
  fas: { a: ['The party bosses', 'The keepers of the cult', 'A medal for every manager', 'fas', { prod: 1.03, leak: 1.1, cap: -2 }], b: ['The militia', 'The chosen guard', 'They march because they can', 'fas', { tatk: 1.05, infl: .97, cap: -4 }], c: ['The uneasy generals', 'The doubters', 'They salute, and take notes', 'aut', { tdfn: 1.04, cap: 2, spread: .8 }] },
  aut: { a: ['The generals', 'The captains', 'The army is the state', 'aut', { unit: .95, infl: .97 }], b: ['The technocrats', 'The counters', 'Numbers do not argue', 'dem', { prod: 1.04, tatk: .98 }], c: ['The secret service', 'The listeners', 'They already know', 'fas', { wall: .7, leak: .7, cap: -2 }] } },
// Nationalism is no government, so it has a trunk of its own
nats: {
nat1: `
a 2 - | We were here first | sta:6 men:30
b .7 a | The songs of the grandfathers | cul:12 sta:4
c 2.1 a | One word for all the tribes | prod:1.03 sta:3 | d
d 3.5 a | Strangers pay double | gold:12 all:-3 | c
e .9 b/c | A stone at every border | b:wall=1 dfn:1.04/10
f 2.8 c/d | The oath at the old tree | men:60 loyal:5
g 1.9 e/f | A people with a name | infl:1.06 pts:2`,
nat2: `
a 2 - | This country first | sta:6 inf:6
b .7 a | A flag on every balcony | sta:7 cul:5
c 2.1 a | Buy what we make | ind:6 all:-2 | d
d 3.5 a | Our language, our schools | sta:4 res:1.03 like2:-8 | c
e .2 b | The national day | sta:8 cul:6
f 1.4 b/c | Steel with our stamp on it | ind:7
g 2.7 c/d | Leave the club | wall:.6/10 trust:-4 gold:8
h 3.9 d | The museum of our victories | cul:12 infl:1.03
i .9 e/f | A border you can see from space | b:wall=2 dfn:1.04/10
j 2.9 g/h | Citizens abroad | inf:12 agent:1
k 1.9 i/j | A nation among nations | infl:1.06 pts:4 sta:5` },
fac: {
com1: `
a1 0 - | The elders sit in a circle | sta:8 | b1 c1
a2 0 a1 | Nobody speaks twice | sta:5 trust:4
a3 0 a2 | The circle reaches the sea | allSmall:5 ind:4
b1 1 - | The stewards count the grain | ind:4 | c1
b2 1 b1 | A seal for every sack | prod:1.03 wall:.8/8
b3 1 b2 | The stewards own the keys | prod:1.04 sta:-4 agent:1
c1 2 - | Walk, and tell the others | spread:1.3/8 inf:5
c2 2 c1 | Songs in foreign fields | spread:1.4/8 all:-2
c3 2 c2 | A commune over the hills | claim:1 men:60`,
com2: `
a1 0 - | Every factory votes on Monday | sta:8 | b1 c1
a2 0 a1 | The foreman is replaceable | prod:1.03 sta:3
a3 0 a2 | Posters that disagree | infl:1.04 leak:1.1/8
a4 0 a3 | Socialism with a friendly face | trust:9 all:5 sta:5
b1 1 - | The plan for the plan | ind:5 | c1
b2 1 b1 | A file for every citizen | leak:.6/8 agent:1 sta:-3
b3 1 b2 | The leader’s portrait, larger | wall:.5/10 cul:6
b4 1 b3 | The plan is fulfilled, twice | prod:1.07 trust:-4
c1 2 - | A school for foreign comrades | spread:1.4/8 inf:5
c2 2 c1 | Rifles in the diplomatic bag | spread:1.5/8 tens:3
c3 2 c2 | One, two, many uprisings | agent:2 allSmall:6 tens:3
c4 2 c3 | Borders are a habit | atk:1.07/10 sameGov:14`,
dem1: `
a1 0 - | Cancel the old debts | sta:9 gold:-4 | b1 c1
a2 0 a1 | Land for those who plough it | men:70 sta:4
a3 0 a2 | The poor may hold office | sta:9 infl:1.03
b1 1 - | The harbour stays open at night | gold:12 | c1
b2 1 b1 | One weight for every market | prod:1.04
b3 1 b2 | The money changers get a roof | gold:16 infl:1.03
c1 2 - | The families know best | sta:5 inf:5
c2 2 c1 | Sons who serve first | unit:.93/8
c3 2 c2 | The fathers of the city | dfn:1.05/10 sta:5`,
dem2: `
a1 0 - | A pension for everybody | sta:9 gold:-4 | b1 c1
a2 0 a1 | The eight-hour day | sta:6 prod:1.02
a3 0 a2 | Free doctors, long queues | men:60 sta:6
a4 0 a3 | Tax the yachts | gold:22 all:-2 sta:4
b1 1 - | Tear down the tariffs | gold:10 all:3 | c1
b2 1 b1 | Every start-up gets a garage | res:1.04
b3 1 b2 | Cheap flights to everywhere | infl:1.05 like2:8
b4 1 b3 | The market finds a way | prod:1.07 sta:-3
c1 2 - | Church, family and fishing | sta:7
c2 2 c1 | A bigger navy, for the parades | navy:3 inf:4
c3 2 c2 | Law, order and overtime | sta:6 wall:.7/8
c4 2 c3 | The iron prime minister | unit:.9/8 infl:1.04`,
nat1: `
a1 0 - | Shut the gate at dusk | wall:.7/8 sta:4 | b1 c1
a2 0 a1 | Bread from our own fields | ind:4 sta:3
a3 0 a2 | No foreign king sleeps here | dfn:1.06/12 sta:5
b1 1 - | Draw the land as it was | claim:1 | c1
b2 1 b1 | Cousins on the other bank | allSmall:5 men:40
b3 1 b2 | The march to the old stones | atk:1.07/10 men:50
c1 2 - | Torches, and plenty of them | men:50 sta:-3
c2 2 c1 | The young men choose a captain | tr:3/0/0/0
c3 2 c2 | Who is not with us | wall:.5/8 atk:1.04/8 all:-3`,
nat2: `
a1 0 - | Jobs for people who live here | ind:5 sta:3 | b1 c1
a2 0 a1 | Bring the machines back | ind:8 all:-2
a3 0 a2 | We are not the world’s police | trust:5 sta:6
a4 0 a3 | The quiet, closed garden | wall:.5/12 dfn:1.06/12 sta:5
b1 1 - | A map in every classroom | claim:1 inf:4 | c1
b2 1 b1 | Passports for our people abroad | allSmall:5 agent:1
b3 1 b2 | The province votes, more or less | claim:1 inf:10 trust:-4
b4 1 b3 | From one river to another | atk:1.07/10 tens:4 men:60
c1 2 - | Ten thousand boots on Sunday | men:60 sta:-3
c2 2 c1 | The drummer gets a radio show | infl:1.05 trust:-3
c3 2 c2 | Broken windows | wall:.5/8 sta:-5 tr:3/0/0/0
c4 2 c3 | The march on the capital | unit:.9/8 inf:14 sta:-4`,
mon1: `
a1 0 - | The crown asks the council | sta:8 | b1 c1
a2 0 a1 | A charter under an oak | trust:6 sta:4
a3 0 a2 | The king may be sued | infl:1.05 sta:5
b1 1 - | The court travels | inf:8 | c1
b2 1 b1 | Nine hundred cooks | cul:12 gold:-3
b3 1 b2 | A marriage in every kingdom | all:7 pts:1
c1 2 - | Swords laid at the throne | men:50
c2 2 c1 | The order of the long table | atk:1.05/10 tr:0/2/0/0
c3 2 c2 | Nobody rides before the nobles | unit:.92/8 sta:-3 atk:1.03/10`,
mon2: `
a1 0 - | The speech is written by others | sta:8 | b1 c1
a2 0 a1 | The palace pays taxes | trust:6 sta:4
a3 0 a2 | The heir drives an ambulance | sta:7 cul:5
a4 0 a3 | A crown above the parties | infl:1.06 pts:3
b1 1 - | The favourites | inf:9 | c1
b2 1 b1 | The crown jewels go on tour | cul:12 gold:6
b3 1 b2 | A royal bank | prod:1.05
b4 1 b3 | The dynasty buys a football club | infl:1.07 cul:10
c1 2 - | Medals from the last war | men:60
c2 2 c1 | The officers dine at the palace | unit:.92/8
c3 2 c2 | An oath to the throne alone | tr:3/2/1/0 sta:-3
c4 2 c3 | The regiments of the king | atk:1.07/10 dfn:1.04/10`,
fas1: `
a1 0 - | Priests with a price list | gold:12 sta:-2 | b1 c1
a2 0 a1 | The quarry of his statues | ind:6
a3 0 a2 | A feast in his honour, monthly | cul:12 gold:-3 sta:4
b1 1 - | Masks of bronze | tr:3/0/0/0 | c1
b2 1 b1 | The guard sleeps in armour | atk:1.06/10 sta:-3
b3 1 b2 | They guard him from his friends | unit:.9/8 leak:.6/8
c1 2 - | The general looks at his sandals | dfn:1.04/10
c2 2 c1 | A letter that is never sent | leak:.6/8 trust:4
c3 2 c2 | The oracle changes its mind | sta:10 trust:5`,
fas2: `
a1 0 - | A uniform for every manager | ind:5 sta:-2 | b1 c1
a2 0 a1 | The motorway to nowhere | b:rail=2 ind:2
a3 0 a2 | The minister collects paintings | cul:10 gold:8 trust:-3
a4 0 a3 | The state within the party | prod:1.07 sta:-4
b1 1 - | The bullies get badges | tr:4/0/0/0 sta:-3 | c1
b2 1 b1 | A night the city remembers | wall:.4/8 sta:-6 all:-4 men:60
b3 1 b2 | The militia wants the tanks | tr:0/4/0/0 unit:.95/8
b4 1 b3 | An army beside the army | atk:1.09/10 sta:-4
c1 2 - | The map table stays honest | dfn:1.05/10
c2 2 c1 | A briefcase under the desk | agent:1 sta:-2 leak:.7/8
c3 2 c2 | The order nobody carried out | trust:7 sta:5
c4 2 c3 | The generals count to three | sta:8 dfn:1.05/12 all:4`,
aut1: `
a1 0 - | The captains divide the walls | dfn:1.05/10 | b1 c1
a2 0 a1 | Veterans get the best land | men:60 sta:3
a3 0 a2 | A captain for every road | unit:.92/8 loyal:4
b1 1 - | Count everything, twice | ind:4 | c1
b2 1 b1 | The engineer outranks the cousin | res:1.05
b3 1 b2 | Canals, straight ones | ind:8
c1 2 - | The barber reports to us | agent:1
c2 2 c1 | Doors with a second lock | wall:.6/10
c3 2 c2 | A box for unsigned letters | leak:.5/10 agent:1 sta:-3`,
aut2: `
a1 0 - | The barracks get new roofs | unit:.95/8 men:30 | b1 c1
a2 0 a1 | The council of colonels | tr:3/2/1/0
a3 0 a2 | The parade lasts four hours | inf:10 cul:5
a4 0 a3 | The army owns the airport | ind:5 dfn:1.06/12
b1 1 - | Ministers with doctorates | ind:5 | c1
b2 1 b1 | The dam, the bridge, the tower | ind:8 sta:-2
b3 1 b2 | A laboratory instead of a palace | lab:.3 res:1.03
b4 1 b3 | Growth before questions | prod:1.07 sta:-3
c1 2 - | The third floor has no windows | agent:1 wall:.8/8
c2 2 c1 | Everybody’s neighbour writes | leak:.5/10 sta:-3
c3 2 c2 | A dossier on every ambassador | agent:2 inf:6
c4 2 c3 | The service picks the president | wall:.4/10 infl:1.05 sta:-3` },
// Where two routes overlap: s is a step both would take, l hands the country to the route on the left, r to the one on the right.
bridge: {
com_dem1: `
s 0 - | Bread for the whole city | sta:8 men:40
l 0 s | The assembly opens the barns | turn:com sta:-6
r 0 s | The commune casts lots | turn:dem sta:-4`,
com_dem2: `
s 0 - | The people’s front | sta:8 infl:1.04
l 0 s | The last free election | turn:com sta:-8
r 0 s | The wall gets a gate | turn:dem sta:-5`,
dem_nat1: `
s 0 - | Every citizen carries a shield | men:70 sta:4
r 0 s | The assembly names its enemies | claim:1 inf:6`,
dem_nat2: `
s 0 - | A vote about the border | sta:6 wall:.7/8
r 0 s | The coalition nobody wanted | inf:14 sta:-3 unit:.95/8`,
nat_mon1: `
s 0 - | A king from our own hills | sta:7 men:40
r 0 s | The tribes lift him on a shield | turn:mon sta:-4`,
nat_mon2: `
s 0 - | Throne and homeland | sta:7 cul:6
r 0 s | The people want their king back | turn:mon sta:-6`,
mon_fas1: `
s 0 - | The god in the throne room | inf:9 cul:5
l 0 s | The prophet kneels to a prince | turn:mon sta:-5
r 0 s | The king is a god now | turn:fas sta:-7`,
mon_fas2: `
s 0 - | The king shakes his hand | inf:10 men:40
l 0 s | The king dismisses the leader | turn:mon sta:-6
r 0 s | The king signs without reading | turn:fas sta:-8`,
fas_aut1: `
s 0 - | Spears around the temple | unit:.94/8
l 0 s | The warlord hears voices | turn:fas sta:-7
r 0 s | The captains close the temple | turn:aut sta:-5`,
fas_aut2: `
s 0 - | Uniforms, and more uniforms | unit:.93/8 men:40
l 0 s | The general joins the party | turn:fas sta:-8
r 0 s | Tanks around party headquarters | turn:aut sta:-6` } });
