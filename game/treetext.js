// The decision tree, part 1: the branches every nation shares, ten ages long, and the branches that belong to a kind of government.
/* One step is one line:  name column parents | title | effects | steps it closes
   parents: "a+b" needs both, "a/b" needs one of them, "-" stands on its own. Columns run from 0 to 4, halves are fine. A line that closes another closes it both ways.
   Effects are written name:value and are those of FX in paths.js and of tree.js (list and prices in months: PRICE in tree.js). Lists use "/", countries with a number use "=".
   Nobody writes how long a step takes: tree.js works it out from what the step gives, so a step can't be too good. Words on the card come from the effects too. */
'use strict';
globalThis.TREES = {
// [name, first calendar year, years in words]
ages: [0, ['Antiquity', -9999], ['The Middle Ages', 500], ['Sails and gunpowder', 1450], ['Steam and steel', 1800], ['The world wars', 1936], ['The atom', 1950], ['The microchip', 1975], ['The network', 2000], ['Thinking machines', 2030], ['Among the stars', 2065]],
parts: { ppl: ['People', '#e0a24a'], ind: ['Work and wealth', '#7fb56a'], arm: ['Army', '#d9694a'], sea: ['Sea and sky', '#58a8c9'], wld: ['The world', '#b08ad0'] },
shared: {
// ---------------------------------------------------------------- ANTIQUITY
ppl1: `
a 2 - | A well in every square | sta:8 men:20
b 1 a | Write the law on stone | sta:8 infl:1.04 | c
c 3 a | The elders remember the law | sta:12 wall:.7/8 | b
d .5 b | Every free man has a voice | infl:1.06 all:3 | e
e 1.5 b | One strong hand | sta:6 unit:.94/6 | d
f 2.5 c | Old songs, learned by heart | cul:14 sta:4
g 3.5 c | The feast of the ancestors | men:40 sta:6
h 1 d/e | A school under the olive tree | res:1.05 cul:6
i 3 f/g | Healers who wash their hands | men:60 sta:5
j 2 h/i | A people, not a tribe | sta:10 pts:2 calm:1`,
ind1: `
a 2 - | Count the sheep | ind:3
b .5 a | Ditches to the dry fields | ind:4 men:20
c 2 a | Coins that weigh the same | ind:3 gold:6
d 3.5 a | A road straight through the hill | b:rail=2
e 0 b | Two harvests a year | ind:5 | f
f 1 b | Herds as far as you can see | oil:2 ind:2 | e
g 2.5 c | Honest weights | trust:5 ind:2
h 3.5 d | Inns one day apart | ind:3 infl:1.04
i 1 e/f+c | The granary with nine locks | sta:8 ind:3
j 3 g+h | The long market | prod:1.05 all:3`,
arm1: `
a 2 - | Sandals that fit | unit:.95/5 tr:1/0/0/0
b .5 a | A shield covers two men | dfn:1.06/12 | c
c 2 a | Run the last hundred steps | atk:1.06/12 | b
d 3.5 a | Horses nobody has to drag | tr:0/2/0/0
e .5 b | A camp every evening | b:fort=2
f 2 c | Who is first on the wall? | atk:1.05/10 tr:2/0/0/0
g 3 d | Riders who look before they fight | tr:0/1/0/1 agent:1
h 4 d | The ram, the tower and the rope | tr:0/0/2/0
i 1.2 e/f | Pay on the first of the month | sta:4 unit:.93/8
j 3 g/h+e/f | The army that never goes home | tr:3/1/1/0 atk:1.04/10 dfn:1.04/10`,
sea1: `
a 2 - | A mast from one tree | navy:1.5
b .7 a | Three rows of oars | navy:3 | c
c 2 a | Round ships with a deep belly | ind:5 | b
d 3.5 a | A fire on the cape | b:port=1 ind:2
e .7 b | A bronze nose below the water | navy:3.5
f 2 c | Wine goes out, tin comes in | ind:3 gold:6
g 3.5 d | The stars have names | cul:6 res:1.03
h 1.3 e/f | A wall across the harbour | b:coast=2
i 2.8 f/g | The wind that turns twice a year | allSmall:5 ind:3`,
wld1: `
a 2 - | A gift comes before a question | all:4
b .6 a | Sons brought up at a foreign court | like2:26 trust:3
c 2 a | Every neighbour is a cousin | allSmall:7 | d
d 3.3 a | Every neighbour is late with his tribute | claim:1 gold:6 | c
e 0 b | A treaty sworn on two altars | trust:9
f 1.2 b | The merchant who listens | agent:1 leak:.7/6
g 2 c | Friends who pay no taxes | loyal:10 allSmall:4
h 3.5 d | The border moves at night | claim:1 tr:2/1/0/0
i 1.5 e/f+g/h | The known world knows us | infl:1.08 pts:2`,
// ---------------------------------------------------------------- MIDDLE AGES
ppl2: `
a 2 - | Bells that order the day | sta:6 ind:1
b .7 a | A charter for the towns | infl:1.06 ind:2 | c
c 2.2 a | Everyone has a lord | sta:10 tr:2/0/0/0 | b
d 3.7 a | The brothers copy books | cul:10 res:1.03
e .3 b | The council of bakers | ind:4 sta:4
f 1.3 b | City air makes you free | men:60 infl:1.03
g 2.5 c | The lord eats with his people | sta:10
h 3.7 d | A dispute with seven hundred students | res:1.06 cul:6
i 1.3 e/f/g | Three ways to plough | men:50 ind:3
j 3 g/h | A cathedral takes two hundred years | cul:20 sta:8 pts:1`,
ind2: `
a 2 - | A mill on every stream | ind:4
b .7 a | The masters close their books | ind:4 sta:4 | c
c 2 a | The fair is open to all | ind:3 all:3 infl:1.03 | b
d 3.4 a | A bridge with shops on it | b:rail=1 gold:6
e .3 b | A masterpiece, or no licence | prod:1.04
f 1.7 c | Silk, pepper and gossip | ind:4 agent:1
g 3.4 d | Salt is worth a war | gold:10 claim:1 | h
h 4.3 d | Salt without a tax | sta:10 ind:2 | g
i 1 e/f | A letter worth a thousand coins | prod:1.05 trust:4
j 2.6 f/g/h+i | The bank that outlives its kings | prod:1.05 gold:10`,
arm2: `
a 2 - | Iron from hoof to helmet | tr:1/1/0/0
b .7 a | Land in exchange for lances | tr:0/3/0/0 | c
c 2.3 a | Every yeoman owns a bow | dfn:1.07/12 men:30 | b
d 3.7 a | Masons who think like enemies | b:fort=1/wall=1
e .3 b | A code for riders | trust:5 atk:1.05/10
f 1.3 b | The charge that shakes the ground | atk:1.09/10
g 2.5 c | Stakes in front of the line | dfn:1.08/12
h 3.7 d | Round towers have no corners | b:fort=2 dfn:1.04/10
i 1.7 e/f/g | A stone as heavy as an ox | tr:0/0/3/0
j 3 h/i | Soldiers instead of vassals | unit:.9/10 tr:3/0/1/0`,
sea2: `
a 2 - | Planks that overlap | navy:2
b .7 a | The dragon on the bow | navy:3 atk:1.03/10 | c
c 2.2 a | A cog full of herring | ind:5 | b
d 3.7 a | A needle that knows the north | res:1.03 navy:1
e .7 b | A beach at dawn | navy:2 claim:1
f 2.2 c | The league of harbours | ind:4 allSmall:4
g 3.7 d | A map with the edges filled in | cul:6 infl:1.05
h 1.5 e/f | Castles on both ends of a ship | navy:4
i 3 f/g | A rudder behind, not beside | navy:2.5 b:port=1`,
wld2: `
a 2 - | An envoy may not be harmed | trust:6 all:2
b .6 a | Marry well, marry often | all:6 | c
c 2 a | A hostage in the east tower | wall:.6/8 leak:.6/8 | b
d 3.5 a | Pilgrims need beds | gold:6 infl:1.04
e 0 b | An heir to three thrones | claim:1 pts:1
f 1.2 b | A dowry of castles | b:fort=2 like2:20
g 2.2 c | The spymaster is a cook | agent:2
h 3.6 d | A truce for harvest time | tens:-8 all:3
i 1.3 e/f/g | An oath that several kings swear | sameGov:12 allSmall:5
j 3 g/h | Letters in four alphabets | infl:1.08 pts:2`,
// ---------------------------------------------------------------- SAILS AND GUNPOWDER
ppl3: `
a 2 - | Words made of lead | infl:1.06 res:1.03
b .6 a | Let them print anything | infl:1.08 sta:-3 cul:8 | c
c 2 a | A stamp on every page | sta:9 wall:.6/8 | b
d 3.5 a | The anatomy lesson | res:1.05
e .2 b | A coffee house full of opinions | cul:10 infl:1.04
f 1.2 b | Everyone may pray as they like | all:5 sta:6 calm:1
g 2.2 c | The king is the sun | sta:10 cul:8
h 3.5 d | A small scratch against the pox | men:90 sta:3
i 1.2 e/f/g | A theatre with cheap seats | cul:12 sta:5
j 3 g/h+d | The society of curious people | res:1.07 lab:.3`,
ind3: `
a 2 - | Shares in a ship | gold:10 ind:2
b .7 a | Buy little, sell much | ind:6 all:-2 | c
c 2.2 a | Tear down the toll gates | ind:3 all:4 infl:1.03 | b
d 3.7 a | The odd root from across the sea | men:70 sta:3
e .3 b | The royal mirror works | prod:1.05
f 1.2 b | A company with its own army | gold:10 tr:2/0/1/0
g 2.5 c | Canals, locks and patience | b:rail=2 ind:2
h 3.7 d | Fences around the common land | ind:6 sta:-5 | i
i 4.5 d | The common stays common | sta:9 men:30 | h
j 1.6 e/f/g | The flower that cost a house | gold:14 sta:-3
k 3 g/h/i | Double the books, find the thief | prod:1.05 leak:.7/8`,
arm3: `
a 2 - | One size of bullet | unit:.94/8
b .7 a | Pikes around the muskets | dfn:1.08/12 | c
c 2.2 a | Fire by ranks | atk:1.07/12 | b
d 3.7 a | The bell becomes a cannon | tr:0/0/2/0
e .7 b | Forts shaped like stars | b:fort=2
f 2.2 c | March to the drum | atk:1.05/10 tr:2/0/0/0
g 3.3 d | Guns on light wheels | tr:0/1/2/0 | h
h 4.3 d | Guns that need forty horses | tr:0/0/4/0 | g
i 1.4 e/f | The same coat for everyone | sta:5 unit:.92/8
j 2.8 f/g/h+i | A school for cadets | atk:1.05/12 dfn:1.05/12 men:30`,
sea3: `
a 2 - | Three masts and a hold full of hope | navy:2 ind:2
b .7 a | Holes in the hull, guns behind them | navy:4 | c
c 2.2 a | A letter that makes piracy legal | gold:12 navy:1.5 all:-3 | b
d 3.7 a | Sail until you meet somebody | infl:1.06 cul:5
e .7 b | The line of battle | navy:4 atk:1.03/8
f 2.2 c | The pirate becomes a governor | navy:3 sta:4
g 3.7 d | A clock that works at sea | res:1.05 navy:1
h 1.4 e/f | Lemons | navy:3 men:20
i 2.9 f/g | A harbour on the other side | b:port=2 allSmall:5
j 2.2 h+i | Nobody sails without our leave | navy:5 infl:1.05`,
wld3: `
a 2 - | An embassy that stays | infl:1.05 agent:1
b .6 a | The balance on the scales | all:5 tens:-5 | c
c 2 a | The map with a ruler on it | claim:1 tr:2/0/1/0 | b
d 3.5 a | Gifts from a strange coast | allSmall:7
e .6 b | Peace signed in two rooms | trust:8 tens:-6
f 2 c | The black chamber opens letters | agent:1 leak:.5/10
g 3 d | Trade first, flag later | ind:4 loyal:8 | h
h 4 d | Treat them as equals | allSmall:10 pts:1 | g
i 1.4 e/f | A book on the laws of war | trust:6 pts:2
j 2.8 f/g/h | Fashion from our capital | infl:1.1 cul:8`,
// ---------------------------------------------------------------- STEAM AND STEEL
ppl4: `
a 2 - | Every child reads | res:1.05 infl:1.03
b .6 a | The vote for all who pay taxes | sta:5 infl:1.05 | c
c 2 a | The police have a photograph | sta:10 wall:.6/10 | b
d 3.5 a | Pipes under the city | men:80 sta:4
e .2 b | The vote for everyone | infl:1.08 sta:5 all:3
f 1.2 b | Ten hours are enough | sta:10 ind:-1
g 2.2 c | An anthem before school | men:60 sta:6
h 3.5 d | Nurses with lamps | men:60 sta:5
i 1 e/f/g | A newspaper for a penny | infl:1.08
j 2.6 f/g/h | A pension at seventy | sta:12 pts:1
k 1.8 i+j | The world’s fair | cul:18 all:5 pts:2`,
ind4: `
a 2 - | The engine that pumps water | ind:5
b .7 a | Chimneys as far as you can see | ind:8 sta:-5 | c
c 2.2 a | Factories with a garden | ind:5 sta:6 | b
d 3.7 a | The iron road | b:rail=3
e .7 b | Steel by the shipload | prod:1.05 ind:2
f 2.2 c | The loom at home | ind:4 sta:5
g 3.7 d | One clock for the whole country | ind:3 b:rail=1
h 1.2 e/f | The trust owns everything | prod:1.05 gold:10 sta:-4 | i
i 2.6 f/e | Break up the trust | sta:8 ind:4 infl:1.03 | h
j 2 h/i+g | Light without fire | prod:1.06
k 3.6 g | The cable under the ocean | infl:1.06 agent:1`,
arm4: `
a 2 - | Grooves inside the barrel | atk:1.05/12
b .7 a | Everybody’s son is a soldier | men:120 tr:3/0/0/0 sta:-4 | c
c 2.2 a | Small army, long service | unit:.9/10 atk:1.04/10 | b
d 3.7 a | The general staff plays war | dfn:1.05/12 agent:1
e .7 b | Reserves by railway | tr:4/0/0/0 b:rail=1
f 2.2 c | Marksmen in green | atk:1.06/10 tr:2/0/0/0
g 3.3 d | Trenches and wire | dfn:1.1/12 | h
h 4.3 d | The attack at all costs | atk:1.1/10 sta:-3 | g
i 1.4 e/f | Loaded from behind | tr:0/0/4/0
j 2.8 i+g/h | Six hundred rounds a minute | dfn:1.07/12 atk:1.04/12`,
sea4: `
a 2 - | Paddles on a warship | navy:3
b .7 a | Iron sides | navy:5 | c
c 2.2 a | Fast ships that carry mail | ind:5 infl:1.04 | b
d 3.7 a | A man in a basket under a balloon | tr:0/0/0/1 agent:1
e .7 b | All big guns | navy:6
f 2.2 c | Coal on every island | b:port=2 navy:2
g 3.7 d | The bicycle makers fly | tr:0/0/0/2 res:1.03
h 1.4 e/f | The boat that hides below | navy:5
i 2.9 f/g | A canal between two seas | ind:6 b:port=1
j 3.9 g | Aces with silk scarves | tr:0/0/0/3 cul:5`,
wld4: `
a 2 - | The telegram ends the long wait | infl:1.06
b .6 a | The concert of powers | tens:-8 all:5 | c
c 2 a | A place in the sun | claim:1 navy:3 | b
d 3.5 a | The explorers’ club | cul:8 infl:1.04
e .6 b | Rules for prisoners | trust:8 pts:2
f 2 c | Small wars, far away | claim:1 atk:1.05/10
g 3 d | Gunboats at the river mouth | loyal:12 navy:3 all:-3 | h
h 4 d | Doctors at the river mouth | allSmall:12 cul:4 | g
i 1.4 e/f | The secret clause | agent:1 leak:.5/10 like2:20
j 2.8 g/h | Games for the whole world | all:7 cul:10 pts:1`,
// ---------------------------------------------------------------- THE WORLD WARS
ppl5: `
a 2 - | The voice by the fireside | sta:8 infl:1.04
b .6 a | Work for idle hands | ind:5 sta:5 | c
c 2 a | Tighten every belt | gold:14 unit:.95/5 sta:-4 | b
d 3.5 a | Bread, butter and ration books | sta:6 men:30
e .2 b | Theatres built by the unemployed | cul:12 sta:4
f 1.2 b | A holiday, paid | sta:10
g 2.2 c | War bonds at school | gold:14 ind:2
h 3.5 d | Women run the assembly line | ind:6 men:40
i 1.2 e/f/g | The cellar becomes a shelter | dfn:1.05/8 b:aa=1
j 2.8 g/h | Mould that saves lives | men:120 res:1.03
k 2 i+j | Nobody is left behind | sta:14 pts:2`,
ind5: `
a 2 - | The five-year blueprint | ind:5
b .7 a | Guns from the car works | unit:.9/6 | c
c 2.2 a | Cars from the gun works | prod:1.04 sta:3 | b
d 3.7 a | The dam that lights a valley | b:plant=2
e .3 b | One model, a million times | unit:.91/8
f 1.3 b | Factories under the mountain | b:plant=1/fort=1 ind:3
g 2.5 c | Shops with their lights on | ind:5 sta:4
h 3.7 d | Petrol from coal, rubber from oil | oil:4
i 1.6 e/f/g | Three shifts | ind:7 sta:-4
j 3 g/h | Roads without crossings | b:rail=3 ind:2
k 2.3 i+j | The arsenal | prod:1.06 tr:2/2/2/1`,
arm5: `
a 2 - | Rewrite the field manual | atk:1.03/10 dfn:1.03/10
b .5 a | Tanks in one fist | tr:0/3/0/0 atk:1.04/8 | c
c 1.8 a | Tanks for every regiment | dfn:1.05/10 tr:1/2/0/0 | b
d 3.2 a | The line of concrete | b:fort=2/wall=1 | e
e 4.2 a | Ski troops, climbers and divers | tr:4/0/0/0 atk:1.03/8 | d
f .5 b | Through the forest, nobody expects it | atk:1.09/8
g 1.8 c | Infantry that rides | tr:3/1/0/0 unit:.95/8
h 3.2 d | Every gun knows every hill | tr:0/0/4/0 dfn:1.04/10
i 4.2 e | Silk over the bridge | tr:3/0/0/2
j 1.2 f/g | The hunter with a long gun | tr:0/2/2/0
k 3 h/i | Fight by radio | atk:1.05/10 dfn:1.05/10
l 2 j+k | The great offensive | atk:1.08/5 tr:3/2/2/1`,
sea5: `
a 1 - | New slipways | navy:3
b .2 a | A floating runway | navy:6 tr:0/0/0/1 | c
c 1.4 a | The biggest guns afloat | navy:7 | b
d 3.5 - | A tower that hears planes | dfn:1.04/10 b:aa=2
e 2.7 d | Fighters first | tr:0/0/0/3 | f
f 4.2 d | Bombers first | tr:0/0/0/3 tens:2 | e
g .2 b | Pilots who land in the dark | navy:3 atk:1.03/8
h 1.4 c | Smoke, mines and bluff | navy:3 b:coast=2
i .8 g/h | Wolves below the waves | navy:5
j 2.7 e | The few | dfn:1.07/10 sta:4
k 4.2 f | A thousand engines at night | tr:0/0/0/4 atk:1.03/6 all:-3
l 3.4 j/k | A plane without a propeller | tr:0/0/0/3 res:1.04
m 2 i+l | Ships that bring their own sky | navy:6 tr:0/0/0/2`,
wld5: `
a 2 - | Ambassadors pack a second suitcase | infl:1.05
b .5 a | Guarantees for the small | allSmall:9 tens:2 | c
c 1.8 a | Spheres on a napkin | like2:26 claim:1 | b
d 3.5 a | A house full of crossword lovers | leak:.6/8 agent:1
e .5 b | Lend them what they need | all:5 loyal:8
f 1.8 c | The pact nobody reads aloud | like2:24 leak:.5/8
g 3 d | The message in the machine | agent:2 lab:.2
h 4 d | The man who never was | agent:1 atk:1.05/8
i 1.1 e/f | A conference by the sea | pts:3 trust:4
j 3.4 g/h | Radio in forty languages | spread:1.5/8 infl:1.04
k 2.2 i+j | The charter | pts:5 all:5`,
// ---------------------------------------------------------------- THE ATOM
ppl6: `
a 2 - | A cradle for every second | men:90 sta:3
b .6 a | The doctor sends no bill | sta:12 | c
c 2 a | The doctor sends a fair bill | ind:5 sta:3 | b
d 3.5 a | A television in the window | infl:1.07
e .2 b | New towns with round squares | sta:7 ind:3
f 1.2 b | University for free | res:1.06 sta:3
g 2.2 c | A house, a lawn, a mower | ind:5 sta:6
h 3.5 d | Loud music in the basement | cul:16 sta:-3
i 1.2 e/f/g | March until it changes | infl:1.1 sta:4
j 2.8 g/h | The summer without shoes | cul:14 all:5
k 2 i/j | Ask what you can do | sta:8 pts:3`,
ind6: `
a 2 - | Rebuild twice as large | ind:7
b .7 a | The plan decides | ind:8 infl:1.02 | c
c 2.2 a | The customer decides | prod:1.05 | b
d 3.7 a | Electricity too cheap to count | b:plant=2 prod:1.02
e .3 b | The city around one factory | ind:9 sta:-4
f 1.3 b | Cranes on every horizon | ind:4 sta:7
g 2.5 c | A card instead of money | gold:16 ind:3
h 3.7 d | Pipelines over the mountains | oil:5
i 1.6 e/f/g | Boxes that fit every ship | prod:1.05 b:port=1
j 3 g/h | Small engines, long queues | oil:5 sta:-3 ind:3
k 2.3 i+h/j | The miracle years | prod:1.06 sta:5`,
arm6: `
a 2 - | Helmets for the third world war | tr:2/1/0/0 dfn:1.03/10
b .5 a | The umbrella opens | shield:3 tens:4 | c
c 1.8 a | An army that needs no umbrella | tr:3/2/2/1 | b
d 3.5 a | Helicopters instead of horses | tr:3/0/0/2
e .5 b | Trains that are missile bases | b:silo=2 tens:3
f 1.8 c | Tanks in the thousands | tr:0/5/0/0
g 3.5 d | They own the jungle at night | tr:4/0/0/0 atk:1.05/10 | h
h 4.4 d | Win the village first | sta:4 dfn:1.05/12 allSmall:4 | g
i 1.1 e/f | The red telephone | tens:-12 trust:5
j 2.8 f/g/h | A missile on one man’s shoulder | dfn:1.1/10 b:aa=2
k 2 i+j | Peace, armed to the teeth | dfn:1.05/15 pts:3`,
sea6: `
a 1 - | Engines that never need coal | navy:5
b .2 a | The fleet that stays at sea | navy:7 | c
c 1.4 a | Ninety days under the ice | navy:5 shield:2 | b
d 3.5 - | Faster than its own noise | tr:0/0/0/3
e 2.8 d | A plane that sees everything | agent:2 res:1.02
f 4.2 d | Wings that fold | tr:0/0/0/4
g .8 b/c | Missiles instead of guns | navy:6
h 3.5 e/f | A monkey goes up and comes back | res:1.05 pts:2
i 3.5 h | Somebody walks in space | pts:4 cul:8
j 2 g+h | A net of sonar across the ocean | navy:4 agent:1`,
wld6: `
a 2 - | Flags outside a glass building | pts:3
b .5 a | Our half of the world | sameGov:16 tens:3 | c
c 1.8 a | No halves, thank you | allSmall:12 | b
d 3.5 a | The embassy has thirty cultural attachés | agent:2
e .5 b | Dollars, tractors and advisers | loyal:14 allSmall:5
f 1.8 c | The hall of the hundred flags | pts:4 all:3
g 3 d | A coup with our fingerprints wiped off | spread:1.6/8 agent:1 trust:-5 | h
h 4 d | A ballet tour behind the wall | all:8 cul:8 | g
i 1.1 e/f | Volunteers with shovels | allSmall:10 pts:2
j 3.3 g/h | Chess as a matter of state | infl:1.07 cul:6
k 2.2 i+j | Less shouting, more signing | tens:-14 trust:6 pts:2`,
// ---------------------------------------------------------------- THE MICROCHIP
ppl7: `
a 2 - | Jogging, yoghurt and worry | sta:6 men:30
b .6 a | Less state, please | ind:5 prod:1.02 sta:-4 | c
c 2 a | The net that catches everyone | sta:13 | b
d 3.5 a | Save the whales | all:6 sta:3
e .2 b | Everybody owns shares | gold:16 sta:3
f 1.2 b | Work is a career | ind:7
g 2.2 c | Kindergartens open at six | ind:4 men:50 sta:3
h 3.5 d | Forests older than the nation | cul:8 sta:7
i 1.2 e/f/g | Three minutes of music video | infl:1.1 cul:6
j 2.8 g/h | A test for a silent virus | men:80 all:4
k 2 i+j | The wall is only a wall | pts:4 all:6`,
ind7: `
a 2 - | A garage with two dreamers | res:1.05 ind:2
b .7 a | Cheaper over there | prod:1.06 sta:-5 | c
c 2.2 a | Made here | ind:7 sta:4 | b
d 3.7 a | Rain that eats statues | sta:5 oil:3
e .3 b | The big bang on the trading floor | gold:22 ind:2
f 1.4 b | Just in time | prod:1.05 b:rail=1
g 2.5 c | Robots paint the cars | prod:1.05
h 3.7 d | Glass towers that save heat | oil:5
i 1.6 e/f/g | The chip inside everything | prod:1.06
j 3 g/h | The valley of start-ups | res:1.07 ind:3
k 2.3 i+j | One big market | prod:1.05 all:5`,
arm7: `
a 2 - | No more drafted boys | unit:.93/10 atk:1.03/12 men:-30
b .5 a | The bomb that looks out of the window | atk:1.09/10 | c
c 1.8 a | Cheap, simple and very many | tr:5/3/2/0 | b
d 3.5 a | Armour that explodes outwards | dfn:1.07/12 tr:0/2/0/0
e .5 b | A hundred hours | atk:1.08/8 tr:0/2/0/2
f 1.8 c | Every cousin has a rifle | dfn:1.09/12 men:60
g 3.5 d | Blue helmets | pts:4 trust:6 | h
h 4.4 d | Black helmets | agent:2 atk:1.05/10 | g
i 1.1 e/f | See at night, strike at night | atk:1.06/12
j 2.8 f/g/h | The soldier carries a computer | dfn:1.05/12 unit:.94/10
k 2 i+j | Scrap half the warheads | tens:-15 all:6 pts:3`,
sea7: `
a 1 - | A ship with a flat face | navy:5
b .2 a | The carrier is a city | navy:8 | c
c 1.4 a | Quiet, quieter, silent | navy:6 agent:1 | b
d 3.5 - | The plane radar cannot find | tr:0/0/0/4
e 2.8 d | Refuel in the clouds | tr:0/0/0/2 atk:1.04/10 | f
f 4.2 d | A shield in the sky | dfn:1.06/12 b:aa=2 | e
g .8 b/c | Fire from under the horizon | navy:6 atk:1.03/8
h 3.5 e/f | A lorry that flies to orbit | res:1.05 pts:3
i 3.5 h | A star that tells you where you are | atk:1.04/15 dfn:1.04/15
j 2 g+h | The phone that works anywhere | infl:1.06 agent:1`,
wld7: `
a 2 - | Summits with a wine list | all:5
b .5 a | Squeeze them until they sing | spread:1.5/8 tens:3 | c
c 1.8 a | Shake the cold hand | like2:30 tens:-8 | b
d 3.5 a | The summit of rich and poor | allSmall:9
e .5 b | Stars, wars and budgets | res:1.04 shield:2
f 1.8 c | Openness, and what came out of it | all:8 leak:1.2/8 pts:3
g 3 d | Forgive the debt | allSmall:14 gold:-8 pts:2 | h
h 4 d | Collect the debt | gold:20 loyal:6 allSmall:-4 | g
i 1.1 e/f | A song for hungry children | cul:10 all:5
j 3.3 g/h | News, around the clock | infl:1.09
k 2.2 i+j | The end of history, says a professor | pts:5 infl:1.03`,
// ---------------------------------------------------------------- THE NETWORK
ppl8: `
a 2 - | Everyone has a page | infl:1.07
b .6 a | Nobody watches you | infl:1.06 all:3 sta:2 | c
c 2 a | Somebody watches everyone | sta:11 wall:.5/10 | b
d 3.5 a | The genome on a desk | men:60 res:1.04
e .2 b | The square fills by text message | infl:1.06 spread:1.4/8
f 1.2 b | Marry whom you love | sta:8 all:4
g 2.2 c | Points for good citizens | sta:8 ind:4
h 3.5 d | A vaccine in a year | men:90 res:1.04
i 1.2 e/f/g | Cats, songs and arguments | cul:16
j 2.8 g/h | Work from the kitchen | prod:1.04 sta:4
k 2 i+j | A week of four days | sta:14 pts:2`,
ind8: `
a 2 - | The shop that sells everything | prod:1.04
b .7 a | Move fast | prod:1.06 sta:-5 | c
c 2.2 a | Read the small print | sta:6 ind:5 | b
d 3.7 a | Wind farms on the horizon | oil:6
e .3 b | A rocket in red shoes | res:1.05 cul:5
f 1.4 b | Money that nobody printed | gold:24 sta:-3
g 2.5 c | The factory comes home | ind:8 sta:3
h 3.4 d | A roof full of sun | oil:5 sta:3 | i
i 4.4 d | The reactor in a box | b:plant=3 | h
j 1.6 e/f/g | Print it at home | prod:1.05
k 3 g/h/i | Cars without exhausts | oil:5 ind:4
l 2.3 j+k | Nothing is thrown away | prod:1.05 sta:6`,
arm8: `
a 2 - | The pilot sits at home | tr:0/0/0/3
b .5 a | A swarm in a suitcase | atk:1.09/10 | c
c 1.8 a | Dig in again | dfn:1.1/12 b:fort=1 | b
d 3.5 a | The first shot is an e-mail | agent:2
e .5 b | Ten thousand propellers | tr:0/0/0/5
f 1.8 c | The gun that shoots forty kilometres | tr:0/0/5/0
g 3.1 d | Patch the holes | leak:.4/10 dfn:1.04/10 | h
h 4.2 d | Know the holes, tell nobody | agent:2 spread:1.3/8 | g
i 1.1 e/f | Nets, wires and old tricks | dfn:1.07/12
j 2.8 f/g/h | One screen shows the battle | atk:1.06/12 dfn:1.04/12
k 2 i+j | The army of specialists | unit:.88/10 tr:4/2/2/2`,
sea8: `
a 1 - | Ships without a crew | navy:6
b .2 a | One big deck, many small ones | navy:8 | c
c 1.4 a | The island becomes a fortress | b:coast=3 navy:4 | b
d 3.5 - | The rocket lands on its feet | res:1.05 pts:2
e 2.8 d | A thousand small moons | infl:1.06 agent:1
f 4.2 d | The fifth generation | tr:0/0/0/5
g .8 b/c | Faster than any answer | navy:5 atk:1.05/10
h 3.5 e/f | A rover sends a postcard | cul:10 pts:3
i 3.5 h | Back to the Moon, to stay | pts:5 res:1.03
j 2 g+h | Cables guarded like borders | navy:4 leak:.6/10`,
wld8: `
a 2 - | The summit has a hashtag | infl:1.06
b .5 a | Open the borders | men:80 all:6 sta:-3 | c
c 1.8 a | Guard the borders | sta:8 b:wall=2 all:-3 | b
d 3.5 a | The climate accord | all:6 pts:2 tens:-4
e .5 b | A road with a new name | allSmall:10 b:rail=1
f 1.8 c | Friends only | sameGov:16 loyal:6
g 3 d | Pay for other people’s forests | allSmall:10 pts:2 | h
h 4 d | Plant our own | sta:8 oil:3 | g
i 1.1 e/f | Chips as diplomacy | like2:28 res:1.03
j 3.3 g/h | The influencers land | infl:1.09 cul:8
k 2.2 i+j | The table of twenty | pts:6 trust:4`,
// ---------------------------------------------------------------- THINKING MACHINES
ppl9: `
a 2 - | The machine passes the exam | res:1.06
b .6 a | Money for everybody, every month | sta:15 gold:-6 | c
c 2 a | Work for everybody, every day | ind:9 sta:3 | b
d 3.5 a | A hundred candles | men:80 sta:4
e .2 b | A nation of painters | cul:24
f 1.2 b | A nation of inventors | res:1.07
g 2.2 c | Your colleague is made of light | prod:1.06 sta:-3
h 3.5 d | Spare parts for people | men:90 sta:4
i 1.2 e/f/g | Every child has a private teacher | res:1.06 infl:1.05
j 2.8 g/h | A court for machines | trust:8 sta:5
k 2 i+j | Both kinds of mind may vote | pts:5 sta:8`,
ind9: `
a 2 - | The factory in the dark | prod:1.06
b .7 a | The machines plan the year | ind:13 | c
c 2.2 a | The machines only advise | ind:7 sta:6 | b
d 3.7 a | A small sun in a bottle | oil:10
e .3 b | Nobody has understood it since March | prod:1.08 sta:-7
f 1.4 b | A red button, just in case | ind:5 sta:6
g 2.5 c | Made by hand, sold for a fortune | gold:24 cul:6
h 3.7 d | A power line to the desert | b:plant=3 ind:2
i 1.6 e/f/g | Cities that repair themselves | ind:9 sta:4
j 3 g/h | Steaks that never said moo | men:70 sta:6
k 2.3 i+j | Enough | prod:1.08 sta:8`,
arm9: `
a 2 - | The suit that walks by itself | tr:5/0/0/0 dfn:1.03/12
b .5 a | Soldiers from the press | tr:6/3/0/0 | c
c 1.8 a | A human gives the order | trust:8 dfn:1.07/12 | b
d 3.5 a | Guns that run on electricity | tr:0/0/5/0
e .5 b | They do not sleep | atk:1.1/10 all:-3
f 1.8 c | Medics that fly | dfn:1.07/12 men:50
g 3.5 d | Invisible, for a minute | atk:1.07/10 agent:1
h 1.1 e/f | The battle lasts nine seconds | atk:1.08/10
i 2.8 f/g | A dome over the capital | shield:3 b:aa=2
j 2 h+i | War becomes unthinkable, nearly | tens:-15 pts:4 dfn:1.05/15`,
sea9: `
a 1 - | A fleet on a memory stick | navy:8
b .2 a | The ocean floor is ours | navy:8 ind:3 | c
c 1.4 a | The ocean floor is nobody’s | all:8 pts:2 | b
d 3.5 - | A hotel on the Moon | pts:4 gold:10
e 2.8 d | Mine the small planets | gold:26 ind:4 | f
f 4.2 d | The telescope on the far side | res:1.08 cul:8 | e
g .8 b/c | Cities that float | men:80 ind:5
h 3.5 e/f | A lift into the sky | prod:1.05 pts:4
i 3.5 h | Red dust on your boots | pts:7 cul:10
j 2 g+h | Lunch in the capital, dinner anywhere | infl:1.08 ind:3`,
wld9: `
a 2 - | The interpreter in your ear | infl:1.08 all:3
b .5 a | Share the machines | all:9 pts:2 | c
c 1.8 a | Lock up the machines | res:1.06 leak:.4/10 all:-3 | b
d 3.5 a | Turn the desert green | allSmall:10 men:40
e .5 b | A treaty with footnotes by a machine | trust:10 tens:-8
f 1.8 c | The world queues at our door | infl:1.1 loyal:8
g 3 d | Set the thermostat | pts:4 tens:3 ind:4 | h
h 4 d | Ask before you touch the sky | all:9 trust:4 | g
i 1.1 e/f | Embassies in virtual worlds | infl:1.07 cul:8
j 3.3 g/h | No child has seen a war | tens:-14 sta:5
k 2.2 i+j | The parliament of the planet | pts:8`,
// ---------------------------------------------------------------- AMONG THE STARS
ppl10: `
a 2 - | Born in orbit | cul:10 sta:5
b .6 a | We stay human | sta:12 cul:6 | c
c 2 a | We become something new | res:1.09 sta:-5 | b
d 3.5 a | Old age is cancelled | men:120 sta:4
e .6 b | Handwriting is taught again | cul:18 sta:5
f 2 c | One thought, many heads | res:1.07 leak:.4/12
g 3.5 d | A festival that lasts a year | sta:14 cul:8
h 1.3 e/f | The library of everybody who ever lived | cul:22 pts:3
i 2.7 f/g | A flag nobody needs to defend | sta:12 all:8 pts:3`,
ind10: `
a 2 - | Mirrors around the sun | prod:1.06
b .7 a | Take Mercury apart | ind:16 | c
c 2.2 a | Leave Mercury alone | sta:9 ind:7 | b
d 3.7 a | Fuel from the clouds of Jupiter | oil:12
e .7 b | The shipyard is a moon | navy:8 ind:5
f 2.2 c | The garden planet | sta:10 men:90
g 3.7 d | Any thing, from any sand | prod:1.08
h 1.5 e/f | Work is a hobby | prod:1.06 sta:8
i 3 f/g | The price of everything is zero | prod:1.08 gold:20`,
arm10: `
a 2 - | The guard in zero gravity | tr:6/2/2/2
b .7 a | A sword of light | atk:1.12/12 | c
c 2.2 a | A wall of light | dfn:1.13/12 | b
d 3.7 a | Thinking armour | unit:.85/12
e .7 b | One ship, one planet | atk:1.1/10 tr:0/0/0/6
f 2.2 c | No weapon works here | shield:5
g 3.7 d | The army grows on trees | tr:8/3/3/0
h 1.5 e/f | The officer is four hundred years old | atk:1.07/15 dfn:1.07/15
i 3 f/g | The last parade | tens:-20 pts:6`,
sea10: `
a 2 - | Sails pushed by sunlight | navy:8 pts:2
b .7 a | A road of gates | prod:1.06 pts:3 | c
c 2.2 a | The long quiet ship | pts:6 cul:12 | b
d 3.7 a | An ocean under the ice of Europa | res:1.07 cul:8
e .7 b | Customs at the edge of the system | gold:24 navy:5
f 2.2 c | They write home once a century | cul:20 sta:6
g 3.7 d | Something down there sings | res:1.09
h 1.5 e/f | A second sun to live by | pts:8
i 3 f/g | The answer arrives | pts:8 all:10 tens:5`,
wld10: `
a 2 - | The embassy of Mars | infl:1.08 pts:2
b .7 a | One people under many suns | all:11 pts:2 | c
c 2.2 a | The empire of light | claim:1 infl:1.1 | b
d 3.7 a | The last border post becomes a café | tens:-15 all:5
e .7 b | The common calendar | trust:10 sta:6
f 2.2 c | Governors of far moons | loyal:16 gold:16
g 3.7 d | A language everybody invented | infl:1.1 cul:12
h 1.5 e/f | A seat kept free for guests | pts:7 all:5
i 3 f/g | The story so far, told to children | cul:20 pts:6`,
},
// ---------------------------------------------------------------- BRANCHES OF A GOVERNMENT. Steps with the number 2 in the name of the block belong to the years from 1936 on.
govs: {
dem1: `
a 2 - | The assembly meets in the open | sta:6 infl:1.05
b .7 a | Lots, not votes | sta:9 trust:4 | c
c 2.3 a | Speeches, then votes | infl:1.08 | b
d 3.7 a | A seat for every quarter | men:40 sta:4
e .3 b | Nobody rules twice | sta:8 all:3 | f
f 1.3 b | A second term, in an emergency | unit:.92/8 atk:1.04/10 | e
g 2.5 c | The tribune may say no | sta:10 wall:.7/8
h 3.7 d | Foreigners may become citizens | men:90 allSmall:5
i 1.3 e/f/g | Pots with names scratched on them | leak:.6/10 sta:6
j 3 g/h | The long peace of the voters | prod:1.05 pts:2`,
mon1: `
a 2 - | The crown is oiled and blessed | sta:9 inf:6
b .7 a | The eldest inherits | sta:10 | c
c 2.3 a | The ablest inherits | atk:1.05/12 sta:3 res:1.03 | b
d 3.7 a | A palace with a thousand doors | cul:14 inf:6
e .3 b | A cousin in every castle | dfn:1.06/12 loyal:6
f 1.3 b | The royal touch | sta:9 men:30
g 2.5 c | The prince learns a trade | ind:5 sta:3
h 3.4 d | Nobles who must live at court | sta:10 leak:.6/8 | i
i 4.4 d | Nobles who stay on their land | tr:3/1/1/0 ind:3 | h
j 1.6 e/f/g | The queen mother writes letters | all:6 agent:1
k 3 g/h/i | By the grace of several gods | infl:1.08 pts:2`,
aut1: `
a 2 - | The captain of the guard takes a seat | unit:.94/8 sta:4
b .7 a | Share the spoils | sta:9 gold:6 | c
c 2.3 a | Keep the spoils | gold:16 sta:-3 | b
d 3.7 a | Whispers are written down | agent:1 wall:.7/8
e .7 b | The soldiers choose the next one | atk:1.07/12 tr:2/0/0/0
f 2.5 c | Governors with short contracts | ind:4 loyal:6
g 3.7 d | The prison has a pleasant view | sta:8 leak:.6/8
h 1.5 e/f | A general at every gate | dfn:1.08/12
i 3 f/g | He builds baths | sta:12 cul:6`,
com1: `
a 2 - | The fields belong to the village | men:50 sta:6
b .7 a | One pot for everybody | sta:12 | c
c 2.3 a | To each by his work | ind:6 | b
d 3.7 a | The masters’ names are forgotten | infl:1.05 spread:1.3/8
e .7 b | The common barn | ind:4 sta:5
f 2.5 c | Guilds run the city | prod:1.04
g 3.7 d | Runaways are welcome | men:90 all:-2
h 1.5 e/f | The commune walks to the next valley | spread:1.5/10 loyal:5
i 3 f/g | Nobody kneels | sta:10 pts:2 dfn:1.04/10`,
fas1: `
a 2 - | The prophet of the nation | inf:12 sta:5
b .7 a | Torches every night | men:60 sta:4 | c
c 2.3 a | Drill every morning | unit:.93/8 atk:1.03/10 | b
d 3.7 a | His face on the coins | infl:1.05
e .7 b | The chosen ones | atk:1.08/10 all:-3
f 2.5 c | Everyone in step | dfn:1.06/10 tr:3/0/0/0
g 3.7 d | Temples to a living man | cul:10 wall:.6/10
h 1.5 e/f | The war that was promised | claim:1 atk:1.06/8
i 3 f/g | The statue has clay feet | sta:10 trust:6 all:4`,
dem2: `
a 2 - | The ballot is secret | sta:7 infl:1.04
b .6 a | A strong president | infl:1.06 unit:.95/8 | c
c 2 a | A strong parliament | sta:10 trust:4 | b
d 3.5 a | A free press, unfortunately | infl:1.09 leak:1.15/8
e .2 b | The hundred days | ind:7 sta:2
f 1.2 b | The doctrine with his name on it | allSmall:8 claim:1
g 2.2 c | The grand coalition | sta:12
h 3.1 d | The lobby of the lobbyists | gold:18 sta:-2 | i
i 4.1 d | Every donation is public | trust:9 sta:5 | h
j 1 e/f | Friends from the free world | sameGov:18
k 2.5 g/h/i | The court strikes it down | sta:8 leak:.6/8
l 1.8 j+k | Democracy for export | spread:1.6/10 pts:3
m 1.8 l | The union of the voters | sameGov:12 pts:5 all:4`,
com2: `
a 2 - | The mines belong to us now | ind:6 sta:3
b .6 a | The party knows best | unit:.91/8 sta:4 | c
c 2 a | The councils know best | sta:12 infl:1.03 | b
d 3.5 a | Night school for a million | res:1.06
e .2 b | Steel, steel and steel | ind:11 sta:-6
f 1.2 b | Examine the comrades | sta:8 leak:.5/8 trust:-3
g 2.2 c | The factory elects its boss | prod:1.05 sta:3
h 3.5 d | Textbooks in ninety languages | spread:1.5/10
i .7 e/f | The guards of the revolution | tr:5/2/1/0
j 2 f/g | A market, but call it a plan | prod:1.06 | k
k 3.2 g/h | No market, on principle | sta:9 sameGov:14 | j
l 1.5 i/j/k | The brother countries | sameGov:12 loyal:10 pts:2
m 2.5 l | The state begins to wither | pts:5 sta:10 all:5`,
mon2: `
a 2 - | The coronation is on television | cul:10 sta:5
b .6 a | The crown reigns | sta:8 all:4 | c
c 2 a | The crown rules | unit:.93/8 inf:10 | b
d 3.5 a | Cousins in six capitals | all:6 like2:12
e .2 b | The royal charity | sta:9 allSmall:4
f 1.2 b | The tabloids adore them | infl:1.08
g 2.2 c | The royal guard gets tanks | tr:2/4/0/0
h 3.5 d | A wedding the whole world watches | all:8 cul:8
i .9 e/f | A monarch on a bicycle | sta:10 ind:3
j 2.2 f/g | The crown council | prod:1.04 sta:5
k 3.2 g/h | The circle of thrones | sameGov:20 pts:2
l 2 i/j+k | A throne for the next century | infl:1.08 pts:4 sta:6`,
aut2: `
a 2 - | Order first | sta:9
b .6 a | The colonels share the cake | sta:6 tr:2/1/1/0 | c
c 2 a | Only one chair | inf:12 unit:.93/8 | b
d 3.5 a | Ministers who can count | ind:6
e .2 b | The army builds bridges | b:rail=2 ind:3
f 1.2 b | Barracks in the suburbs | dfn:1.06/12 wall:.6/8
g 2.2 c | A yearly interview with himself | infl:1.05 sta:4
h 3.5 d | The export zone | prod:1.06
i .8 e/f | Elections, one of these days | all:6 sta:3 | j
j 2 f/g | Elections, with the result attached | sta:10 trust:-4 | i
k 3.2 g/h | The tiger economy | prod:1.05 gold:14
l 1.8 i/j | The general writes his memoirs | sta:8 leak:.6/8
m 2.5 l+k | A quiet handover | pts:5 all:8 sta:6`,
fas2: `
a 2 - | The marches never stop | men:70 sta:4
b .6 a | Everything for the army | unit:.88/8 sta:-3 | c
c 2 a | Everything for show | cul:12 infl:1.04 sta:3 | b
d 3.5 a | One party, one newspaper | wall:.5/10 sta:5
e .2 b | The war economy | ind:9 all:-4
f 1.2 b | Youth in boots | men:90 atk:1.03/10
g 2.2 c | A stadium for half a million | cul:12 inf:10
h 3.5 d | The secret police has a budget | agent:2 leak:.5/10
i .9 e/f | The ultimatum | claim:1 atk:1.07/8 tens:5
j 2.5 g/h | A bloc of uniforms | sameGov:18 | k
k 3.7 h | Nobody believes the newspaper | sta:-5 trust:8 all:8 | j
l 2 i/j/k | The cracks in the marble | dfn:1.05/12 sta:6`,
},
};
