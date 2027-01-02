// The decision tree, part 2: a branch of its own for every great power. Same form as treetext.js, with "@year" behind the parents: not before that calendar year.
/* A step without a year has that of its latest parent. A game that begins long after a step's year leaves it out (see tree.js).
   An id the game doesn't know is skipped. A country without a branch here gets TREES.own.any, filled with its own name and neighbours.
   Old nations keep their branch from 336 BC into the far future, so the years are spread over the ages. */
'use strict';
Object.assign(TREES, { own: {
any: `
a 2 - | A country with a long memory | sta:8 cul:6
b .6 a | Make one thing better than anyone | ind:6 | c
c 2 a | Be useful to everybody | all:6 infl:1.04 | b
d 3.5 a | Every citizen knows the password | dfn:1.08/12 men:30
e .2 b | Our name on every crate | prod:1.05
f 1.3 b | The hidden valley factory | unit:.9/10 b:fort=1
g 2.4 c | Host the awkward meetings | pts:2 trust:6
h 3.5 d | A hedgehog, not a lion | shield:3 b:wall=1/fort=1
i 1 e/f/g | Borrow a giant’s shoulders | like2:24 gold:10
j 2.8 g/h | Neighbours start to ask for advice | allSmall:10
k 2 i/j | Room to grow | claim:1 men:60 | l
l 3.2 i/j | Large enough already | sta:12 pts:2 | k
m 2.5 k/l | The country everybody underestimated | prod:1.05 pts:4`,
// ================================================================ the ten of 336 BC
RMA: `
a 2 - | Seven hills, one wall | dfn:1.05/12 b:wall=1
b .5 a | The plough and the short sword | tr:3/0/0/0 men:40 | c
c 1.8 a | Citizens, whether they like it or not | infl:1.06 loyal:8 | b
d 3.5 a | Copy the stranded galley | navy:4
e .5 b | Three lines, one gap | atk:1.08/12
f 1.8 c | The games are free | sta:12 cul:5
g 3.5 d | Our lake | navy:4 claim:1
h 1.2 e/f @-120 | A plot of land for every veteran | sta:6 tr:3/0/1/0
i 2.8 f/g @-60 | Concrete | b:fort=1/plant=1/port=1 ind:3
j .8 h @100 | A wall across the far island | b:wall=3 | k
k 2 h+i @100 | One more province | claim:1 atk:1.07/10 | j
l 3.4 i @480 | Barbarians make good generals | tr:3/2/0/1 sta:-3
m 1.5 j/k @900 | The pope and the senate share a garden | cul:16 trust:5
n 3 l @1500 | A ceiling takes four years | cul:24 pts:2
o 2.2 m/n @1870 | All roads, now with rails | b:rail=4 ind:4
p 2.2 o @1950 | La dolce vita, for export | cul:16 infl:1.08
q 2.2 p @2050 | The eagle lands on Mars | pts:8 atk:1.05/15`,
CTG: `
a 2 - | Purple from a sea snail | gold:10 ind:2
b .6 a | The sacred band drills again | dfn:1.07/12 tr:3/0/0/0 | c
c 2 a | Why fight? We can hire | tr:2/2/1/1 gold:-4 | b
d 3.5 a | Past the pillars | navy:3 cul:6
e .6 b | An oath sworn as a child | claim:1 atk:1.07/12
f 2 c | The elephant stables | tr:0/4/0/0
g 3.5 d | Tin, amber and a coast of gold | gold:12 infl:1.05
h 1.3 e/f | The council learns to say yes | sta:9 unit:.93/10
i 2.8 f/g @-100 | Ports numbered, goods counted | prod:1.05 b:port=2
j 1 h @200 | Olive groves to the desert’s edge | ind:5 men:40
k 2.4 i @700 | The ship that carried a village | men:60 navy:4
l 3.6 i @1000 | Gorillas, says the old captain | cul:10 allSmall:5
m 1.7 j/k @1500 | Insurance | gold:16 trust:5
n 3 l/k @1850 | A phoenix on every funnel | navy:7 ind:3
o 2.3 m/n @1960 | The free port of everything | prod:1.06 all:4
p 2.3 o @2060 | Trade winds between planets | pts:6 gold:20`,
MCD: `
a 2 - | A spear as long as a house | atk:1.06/12
b .6 a | Companions eat with the king | tr:0/3/0/0 | c
c 2 a | Hill men come down to farm | men:60 ind:3 | b
d 3.5 a | The philosopher’s pupil | res:1.05 cul:5
e .6 b | Cut the knot | claim:1 atk:1.07/10
f 2 c | Gold from the northern hills | gold:14
g 3.5 d | A library by a lighthouse | res:1.05 cul:10
h 1.2 e | Ten thousand weddings in one day | all:6 sta:6 | i
i 2.4 e/f | Ten thousand statues | cul:14 infl:1.04 | h
j .6 h @-280 | The successors shake hands | sta:12 trust:5
k 2 h/i+g @-200 | Koine: one language for the bazaar | infl:1.09
l 3.5 g @50 | The gears that show the planets | res:1.06 pts:1
m 1.4 j/k @860 | Two brothers write an alphabet | cul:14 allSmall:7
n 2.9 l @1400 | Printers flee to us | res:1.05 cul:8
o 2.1 m/n @1900 | The sixteen-pointed sun rises | men:80 sta:6
p 2.1 o @1970 | Drive to the edge of India again | b:rail=3 ind:4
q 2.1 p @2060 | There is always another world | claim:1 pts:6`,
ATN: `
a 2 - | Owls on the silver | gold:10
b .5 a | Row, citizens | navy:3.5 | c
c 1.9 a | Hire a few Scythians | tr:1/0/0/2 sta:4 | b
d 3.4 a | Sit in the theatre, for free | cul:14 sta:3
e .5 b | The league meets on a small island | loyal:10 allSmall:6
f 1.9 c | Long walls to the harbour | b:wall=2/port=1
g 3.4 d | A question on every corner | res:1.07
h .5 e | The treasury moves to our hill | gold:16 loyal:-4 | i
i 1.7 e/f | The treasury stays on the island | trust:8 all:3 | h
j 3 g | The academy never closes | res:1.06 cul:8
k 1.1 h/i @-150 | Rome sends its sons to school here | infl:1.08 like2:16
l 2.8 j @350 | Books hidden in jars | cul:12 leak:.7/10
m 1.1 k @1100 | Ships for hire, songs for free | navy:3 ind:4
n 2.8 l @1600 | The ruins get visitors | gold:12 cul:8
o 2 m/n @1896 | A race of forty-two kilometres | all:7 cul:10
p 2 o @1950 | The merchant fleet of the world | prod:1.05 navy:5
q 2 p @2045 | Vote with your thoughts | infl:1.1 pts:5`,
SPT: `
a 2 - | Black soup | sta:8 dfn:1.04/15
b .6 a | Brothers of the shield | tr:3/0/0/0 dfn:1.07/12 | c
c 2 a | Free the helots who fight | men:110 sta:3 | b
d 3.5 a | One word is an answer | wall:.5/12 leak:.5/12
e .6 b | No walls. We have men | atk:1.1/12
f 2 c | A new class of citizen | men:60 ind:4
g 3.5 d | Two kings are cheaper than one tyrant | sta:10
h 1.2 e/f | Women own the land | ind:5 men:40
i 2.7 f/g | Persian gold, just this once | gold:14 navy:2
j .8 h @-200 | Mercenary captains to the world | gold:10 atk:1.06/12 | k
k 2 h @-200 | Stay at home and sharpen | dfn:1.09/15 | j
l 3.3 i @200 | Tourists pay to see the whipping | gold:10 cul:5
m 1.4 j/k @1000 | The mountain monks learn to box | tr:3/0/0/0 cul:5
n 2.9 l/k @1700 | Revolutionaries quote us | infl:1.08 spread:1.4/10
o 2.1 m/n @1930 | Everyone serves, everyone eats | men:120 sta:6
p 2.1 o @1985 | Three hundred specialists | agent:1 atk:1.08/12
q 2.1 p @2060 | With the ship, or on it | navy:8 pts:4`,
PRX: `
a 2 - | The king’s eyes and the king’s ears | agent:1 sta:5
b .6 a | Ten thousand, always | tr:4/0/0/0 dfn:1.05/12 | c
c 2 a | Peoples in their own clothes | sta:12 loyal:6 | b
d 3.5 a | Water that runs under the desert | ind:5 men:30
e .6 b | Archers behind a wall of wicker | dfn:1.08/12
f 2 c | Taxes in silver, by weight | gold:16
g 3.5 d | A walled garden called paradise | cul:12 sta:5
h 1.2 e/f | Pay Greeks to fight Greeks | like2:20 tr:3/0/0/0 | i
i 2.6 f/g | Invite Greeks to dinner | all:7 cul:5 | h
j .8 h @-240 | Shoot while riding away | tr:0/2/0/3 atk:1.06/12
k 2.6 i @230 | Horsemen in scales | tr:0/4/0/0 dfn:1.04/10
l 1.7 j/k @550 | Chess, backgammon and medicine | res:1.07 cul:6
m 3.4 i @1000 | The book of kings | cul:20
n 1.2 l @1590 | Half the world is a square | cul:14 ind:5
o 2.8 m @1900 | The black pools are worth something | oil:8
p 2 n/o @1960 | Postcards from Persepolis | gold:16 infl:1.06
q 2 p @2055 | Paradise, on a cold planet | pts:7 men:60`,
KMT: `
a 2 - | The river was high this year | ind:5 men:20
b .6 a | Old gods, new paint | sta:10 cul:6 | c
c 2 a | New gods, old temples | infl:1.07 all:3 | b
d 3.5 a | Forts where the road meets the sand | b:fort=2
e .6 b | One more pyramid, a small one | cul:18 gold:-5
f 2 c | Greeks may trade in one town | gold:12 navy:2
g 3.5 d | Nubian bows | tr:3/0/0/0 atk:1.05/12
h 1.2 e/f | The canal to the red sea | ind:5 b:port=1
i 2.7 f/g | Cats are not for sale | sta:9 pts:1
j .9 h @-250 | A light seen for thirty miles | navy:4 cul:10
k 2.5 i @-200 | The stone in three scripts | res:1.05 infl:1.04
l 1.7 j/k @970 | A mosque with a university in it | res:1.07 cul:8
m 3.3 g @1250 | The slave soldiers stop an army | dfn:1.1/12 tr:1/2/0/0
n 1.2 l @1830 | Cotton | ind:7
o 2.6 m/l @1869 | Dig, and the world passes through | gold:22 pts:2
p 2 n/o @1960 | A dam for the river that never obeyed | b:plant=3
q 2 p @2050 | The fourth pyramid is a power station | prod:1.07 cul:10`,
MGD: `
a 2 - | A hall of a thousand pillars | cul:10 sta:3
b .6 a | The adviser with a shaved head | agent:1 leak:.6/10 | c
c 2 a | A king who listens under a tree | sta:13 | b
d 3.5 a | Elephants in the royal forest | tr:0/3/0/0
e .6 b | Poison, patience and paperwork | claim:1 gold:8
f 2 c | Edicts on pillars | trust:7 infl:1.05
g 3.5 d | The grand road to the northwest | b:rail=2 ind:3
h 1.2 e | Win the coast, regret it | claim:1 sta:-3 pts:2 | i
i 2.4 f | Send monks instead of soldiers | all:8 cul:12 | h
j .8 h @-100 | Hospitals for people and for cows | men:70 sta:5
k 2.5 i+g @450 | Nothing is a number | res:1.09
l 3.6 g @500 | Ten thousand students, one gate | res:1.06 cul:10
m 1.4 j @1560 | A poet at the court of every faith | sta:10 cul:10
n 2.9 k/l @1640 | A tomb made of moonlight | cul:24
o 2.1 m/n @1930 | Salt, and a long walk | spread:1.5/8 pts:3
p 2.1 o @1990 | The world calls our number | prod:1.06 gold:12
q 2.1 p @2045 | Zero gravity was our idea too | res:1.08 pts:5`,
QIN: `
a 2 - | One law for lords and farmers | sta:6 unit:.95/10
b .6 a | A head, a rank, a field | atk:1.07/12 | c
c 2 a | A bushel, a rank, a field | ind:6 | b
d 3.5 a | The canal the spy designed | ind:5 agent:1
e .6 b | Six crowns in one box | claim:1 tr:3/0/1/0
f 2 c | Axles of one width | b:rail=3
g 3.5 d | Rivers told where to go | men:70 b:plant=1
h 1.2 e/f @-240 | An army under the ground | cul:14 tr:3/0/0/0 | i
i 2.6 f/g @-240 | An army sent back to the farms | ind:7 sta:5 | h
j .8 h @-210 | Ten thousand li | b:wall=4
k 2.5 i @-130 | The road where silk goes out | gold:16 infl:1.05
l 1.6 j/k @620 | The examination cell | sta:9 res:1.06
m 3.3 k @1000 | Powder, paper, compass | res:1.06 tr:0/0/3/0
n 1.1 l @1405 | The treasure fleet sails | navy:8 allSmall:8 | o
o 2.3 l/m @1405 | Burn the charts | sta:10 wall:.5/12 | n
p 3.4 m @1900 | The students cut their hair | spread:1.4/8 res:1.05
q 2 n/o/p @1985 | Cities that grow overnight | ind:13
r 2 q @2050 | A wall you can see from Mars, this time | b:wall=2 pts:6`,
GLS: `
a 2 - | The druids count the nights | sta:5 res:1.03
b .6 a | One chief of chiefs | tr:3/1/0/0 sta:5 | c
c 2 a | A hundred chiefs, one feast | sta:9 allSmall:5 | b
d 3.5 a | Smiths who keep secrets | unit:.92/10
e .6 b | To the seven hills, again | claim:1 atk:1.08/10
f 2 c | Beer, boar and a long speech | infl:1.06 sta:4
g 3.5 d | Towns behind timber and stone | b:fort=2 ind:2
h 1.2 e/f @-120 | Burn the barns before they come | dfn:1.1/10 ind:-1
i 2.7 f/g @-80 | Chariots for show, wheels for work | ind:5 b:rail=1
j 2 h/i @50 | The village that never gave up | shield:3 sta:6
k .7 h @780 | A school in the palace | res:1.06 cul:5
l 3.3 i @1150 | Glass that turns the sun blue | cul:18
m 1.3 j/k @1420 | A farm girl hears voices | atk:1.08/10 men:60
n 2.7 l @1680 | Dinner has eleven courses | infl:1.09
o .8 m @1789 | The kitchen cupboards are empty | spread:1.6/10 sta:-5 tr:4/0/1/0 | p
p 2.2 m/n @1789 | The king sells his spoons | sta:9 gold:8 | o
q 1.5 o/p @1900 | The iron tower stays up | cul:14 res:1.04
r 1.5 q @2040 | The sky has not fallen | pts:6 sta:8`,
KSH: `
a 2 - | Bows taller than the archer | tr:3/0/0/0 atk:1.05/12
b .7 a | The queen leads | atk:1.06/12 sta:5 | c
c 2.2 a | The queen negotiates | all:6 gold:6 | b
d 3.6 a | More pyramids than Egypt | cul:16
e 1.3 b/c | Furnaces at the island city | ind:6 unit:.94/10
f 3 c/d | Our grandfathers were pharaohs | claim:1 infl:1.05
g 1.3 e @0 | Keep the statue’s head, under the step | sta:9 cul:6
h 3 f @550 | Churches painted like the sky | cul:14 sta:5
i 2.1 g/h @1500 | Sultans with blue turbans | tr:0/4/0/0 ind:3
j 2.1 i @1900 | Where two rivers meet | ind:7 b:plant=1
k 2.1 j @2040 | The sun works for us now | prod:1.07 oil:5`,
SCY: `
a 2 - | Born on horseback | oil:2 tr:0/0/0/2
b .7 a | Burn the grass and wait | dfn:1.1/12 | c
c 2.2 a | Ride to where it is warm | claim:1 atk:1.07/10 | b
d 3.6 a | Gold deer, gold griffins | cul:14 gold:6
e 1.3 b/c | A bow for each hand | atk:1.07/12
f 3 c/d | Grain for the Greeks | gold:14 ind:3
g 1.3 e @-100 | The women ride too | tr:0/2/0/2 men:40
h 3 f @900 | A town on the great river | ind:5 b:port=1
i 2.1 g/h @1550 | Free riders write a rude letter | tr:0/5/0/0 sta:5
j 2.1 i @1930 | Black earth, bread for a continent | ind:8 men:40
k 2.1 j @2050 | The steppe of Mars | pts:6 oil:5`,
CHX: `
a 2 - | Nine heavens and a dragon boat | cul:10 sta:3
b .7 a | Lacquer on leather | dfn:1.06/12 tr:2/0/0/0 | c
c 2.2 a | The long river fleet | navy:4 | b
d 3.6 a | The poet may criticise | infl:1.06 cul:6
e 1.3 b/c | Two kingdoms against one tiger | like2:22 claim:1
f 3 c/d | Rice in flooded squares | men:90
g 1.3 e @-210 | Three households will be enough | atk:1.09/12 tr:3/0/0/0
h 3 f @250 | The east wind arrives on time | navy:4 atk:1.04/10
i 2.1 g/h @1150 | Paper money, real prosperity | gold:16 ind:4
j 2.1 i @1911 | It starts in the barracks by the river | spread:1.5/8 sta:3
k 2.1 j @2000 | Workshop of the world | ind:12
l 2.1 k @2050 | The dragon boat leaves the water | pts:6 cul:8`,
XNG: `
a 2 - | The left king and the right king | sta:6 tr:0/1/0/1
b .7 a | Arrows that whistle | atk:1.08/12 | c
c 2.2 a | Silk, or we come and fetch it | gold:16 all:-2 | b
d 3.6 a | Market day at the wall | ind:4 all:3
e 1.3 b/c | Pretend to run | atk:1.05/10 dfn:1.05/10
f 3 c/d | A princess in a felt tent | like2:22 cul:4
g 1.3 e @370 | West, until the grass ends | claim:1 tr:0/3/0/2
h 3 f @550 | Letters cut in standing stones | cul:12 infl:1.05
i 2.1 g/h @1300 | Winter camp becomes a city | ind:6
j 2.1 i @1920 | Motorbikes herd the horses | tr:0/3/0/1 ind:4
k 2.1 j @2045 | Copper, sky and silence | gold:20 res:1.05`,
NUM: `
a 2 - | No bridle, no saddle, no fear | tr:0/3/0/0
b .7 a | The king changes sides in time | like2:24 trust:-3 | c
c 2.2 a | Our word is worth a cavalry | trust:9 tr:0/1/0/0 | b
d 3.6 a | Wheat where the lions were | ind:5 men:20
e 1.3 b/c | Everything is for sale in Rome | gold:10 agent:1
f 3 c/d | Tombs like stone beehives | cul:10 sta:4
g 1.3 e @100 | A bishop with good questions | cul:12 res:1.04
h 3 f @700 | The queen of the mountains | dfn:1.1/12 sta:3
i 2.1 g/h @1100 | Veiled riders cross the strait | claim:1 tr:0/4/0/0
j 2.1 i @1954 | The casbah has a thousand stairs | dfn:1.08/12 spread:1.4/8
k 2.1 j @2035 | Mirrors across the great sand | oil:9 prod:1.03`,
KLG: `
a 2 - | Elephants that can swim | tr:0/2/0/0 navy:1
b .7 a | Never kneel to the north | dfn:1.09/12 | c
c 2.2 a | Sell to the north | gold:12 ind:3 | b
d 3.6 a | Pepper, pearls and peacocks | gold:10 all:3
e 1.3 b/c | The field where the river ran red | dfn:1.06/12 pts:2
f 3 c/d | The monsoon is a road | navy:3 infl:1.05
g 1.3 e @50 | Roman coins in every village | gold:16
h 3 f @1000 | The fleet that took the straits | navy:7 claim:1
i 2.1 g/h @1250 | A temple shaped like a chariot | cul:18
j 2.1 i @1950 | Steel towns by the coal | ind:8
k 2.1 j @2025 | The moon probe cost less than a film | pts:5 res:1.04`,
MYA: `
a 2 - | Names for every day | res:1.05 cul:4
b .7 a | City against city | tr:3/0/0/0 atk:1.05/12 | c
c 2.2 a | City beside city | sta:10 ind:3 | b
d 3.6 a | Venus is late | res:1.05
e 1.3 b/c | Gardens that float | men:60 ind:4
f 3 c/d | A game with a rubber ball | cul:12 sta:5
g 1.3 e @250 | White roads through green jungle | b:rail=2 ind:2
h 3 f @700 | Nobody leaves the cities | ind:6 sta:6
i 2.1 g/h @1500 | The jungle hides us | dfn:1.13/15 b:fort=1
j 2.1 i @1850 | The speaking cross | spread:1.5/8 tr:3/0/0/0
k 2.1 j @2012 | The world did not end | gold:14 all:5
l 2.1 k @2060 | The long count goes on | pts:6 res:1.05`,
GRM: `
a 2 - | The oak where we meet | sta:7 men:20
b .7 a | Vanish between the trees | dfn:1.1/12 | c
c 2.2 a | Go south with the wagons | claim:1 tr:3/0/0/0 | b
d 3.6 a | Amber on the beach | gold:10
e 1.3 b/c @-50 | Three legions ask the way | atk:1.09/12
f 3 c/d @-50 | Runes for beginners | cul:8 infl:1.04
g 1.3 e @800 | An emperor with a beard | claim:1 sta:6
h 3 f @1200 | The league of merchant towns | gold:16 navy:3
i .9 g @1517 | A monk with a hammer | spread:1.5/8 sta:-4 res:1.05 | j
j 2.2 g/h @1517 | A monk with a feather | sta:8 cul:10 | i
k 3.2 h @1840 | One customs union for forty states | prod:1.06
l 2.1 i/j/k @1900 | Chemistry | res:1.07 ind:4
m 2.1 l @1990 | The forest is a national park | sta:8 cul:8 pts:3`,
// ================================================================ those who rise later
FRK: `
a 2 - | The soldier who broke the vase | atk:1.05/12 sta:4
b .7 a | Divide the land among the sons | sta:4 men:60 | c
c 2.2 a | Keep the land together | infl:1.05 ind:3 | b
d 3.6 a | The mayor does the real work | ind:5
e 1.3 b/c @730 | Stand like a wall of ice | dfn:1.1/12
f 3 c/d @780 | Lower case letters | res:1.05 cul:6
g 1.3 e @800 | A crown on Christmas day | infl:1.08 pts:2
h 3 f @1160 | The students’ quarter | res:1.05 cul:8
i 2.1 g/h @1660 | Move the court out of town | sta:10 cul:8
j 1.3 i @1792 | The levy of everybody | tr:6/1/2/0 | k
k 2.9 i @1792 | The salon of reasonable people | infl:1.08 res:1.03 | j
l 2.1 j/k @1950 | Coal and steel are friends now | like2:24 prod:1.04
m 2.1 l @2040 | The empire of good taste | cul:20 pts:3`,
KHL: `
a 2 - | Camels know the way | tr:0/2/0/2 atk:1.04/10
b .7 a | On to the next river | claim:1 atk:1.07/10 | c
c 2.2 a | People keep their customs | sta:10 loyal:6 | b
d 3.6 a | A round city | ind:5 cul:5
e 1.3 b/c @760 | Paper is cheaper than sheepskin | res:1.06
f 3 c/d @800 | Algebra | res:1.08
g 1.3 e @830 | Translate everything | res:1.05 cul:10
h 3 f @900 | A thousand and one nights | cul:18
i 2.1 g/h @1260 | Turn the riders back at the spring | dfn:1.1/12
j 2.1 i @1500 | The coffee trade | gold:16 ind:3
k 2.1 j @1930 | Somebody was looking for water | oil:10
l 2.1 k @1975 | The price of a barrel | gold:22 infl:1.05
m 2.1 l @2040 | A city without shadows | prod:1.06 pts:4`,
NRS: `
a 2 - | Shields along the rail | navy:3 atk:1.03/10
b .7 a | Take the silver | gold:14 all:-3 | c
c 2.2 a | Take the farmland | men:60 ind:4 | b
d 3.6 a | The talking stone of the law | sta:9
e 1.3 b/c @870 | An island of ice and fire | cul:8 b:port=1
f 3 c/d @900 | Guards for a distant emperor | gold:10 agent:1
g 1.3 e @1000 | Grapes, says Leif | pts:3 infl:1.05
h 3 f @1100 | Churches with dragon heads | cul:12 sta:5
i 2.1 g/h @1400 | Dried cod | gold:12 men:40
j 2.1 i @1630 | Small country, loud cannon | tr:0/0/4/0 atk:1.05/10
k 2.1 j @1901 | A prize for peace, paid by dynamite | pts:5 trust:5
l 2.1 k @1970 | Oil, and a very large savings box | oil:8 gold:16
m 2.1 l @2040 | The happiest people in the cold | sta:14 pts:3`,
ENG: `
a 2 - | Count every pig in the country | gold:10 ind:2
b .7 a | Cross the channel | claim:1 navy:2 | c
c 2.2 a | Stay on the island | dfn:1.07/15 sta:4 | b
d 3.6 a @1215 | The barons bring a document | trust:6 sta:5
e 1.3 b/c @1340 | Practise every Sunday | atk:1.07/12 tr:2/0/0/0
f 3 c/d @1400 | Parliament would like a word | infl:1.06
g 1.3 e @1588 | A storm on our side | navy:6
h 3 f @1600 | A playwright from a small town | cul:20
i 1.3 g @1690 | The national debt, a clever idea | gold:20 navy:2
j 3 h @1687 | An apple | res:1.08
k 2.1 i/j @1770 | The kettle that moved mills | prod:1.07
l 2.1 k @1850 | A palace made of glass | cul:12 pts:2 ind:3
m 2.1 l @1963 | Four lads and a guitar shop | cul:18 infl:1.06
n 2.1 m @2040 | Queue for the spaceship, please | pts:6 sta:6`,
MGL: `
a 2 - | One arrow breaks, five do not | sta:8 tr:0/1/0/1
b .7 a | Like hail on a roof | atk:1.1/10 | c
c 2.2 a | Open your gate and live | claim:1 trust:5 | b
d 3.6 a | The yellow post riders | agent:1 b:rail=1
e 1.3 b/c @1215 | Engineers are spared | tr:0/0/4/0
f 3 c/d @1220 | All faiths argue before the khan | sta:8 all:4
g 1.3 e @1241 | The Danube is only a river | claim:1 atk:1.06/10
h 3 f @1260 | A virgin with gold could walk across it | gold:18 infl:1.05
i 1.3 g @1270 | Khans of the four corners | loyal:12 tr:0/3/0/2 | j
j 2.9 g/h @1270 | A capital with a lake in it | ind:7 cul:8 | i
k 2.1 i/j @1580 | Monasteries on the grass | cul:12 sta:6
l 2.1 k @1925 | Felt tents, electric light | ind:6 men:30
m 2.1 l @2040 | The open sky is for sale to astronauts | pts:5 gold:14`,
OTM: `
a 2 - | Holy men, farmers, riders | men:50 tr:0/2/0/0
b .7 a | The new soldiers | tr:3/0/0/0 dfn:1.05/12 | c
c 2.2 a | The old families | tr:0/3/0/0 sta:4 | b
d 3.6 a | Soup in the public kitchen | sta:9
e 1.3 b/c @1440 | A gun named after nobody | tr:0/0/4/0
f 3 c/d @1453 | Ships dragged over a hill | navy:4 claim:1
g 1.3 e @1520 | The lawgiver | sta:8 trust:5 pts:1
h 3 f @1550 | Domes that seem to float | cul:18
i 2.1 g/h @1683 | The croissant incident | atk:1.07/10 cul:4
j 1.3 i @1718 | The age of tulips | cul:14 gold:8 | k
k 2.9 i @1718 | The age of cannon schools | atk:1.06/12 res:1.03 | j
l 2.1 j/k @1890 | The orient express | b:rail=4
m 2.1 l @1923 | New letters, new hats | res:1.06 infl:1.05
n 2.1 m @2030 | A third bridge, a fourth, a tunnel | prod:1.06 b:rail=2`,
ESP: `
a 2 - | The captain insists the world is small | navy:3 cul:4
b .7 a | Gold | gold:22 sta:-3 | c
c 2.2 a | Sugar, tobacco and potatoes | ind:5 men:40 | b
d 3.6 a | The university argues about souls | trust:6 res:1.03
e 1.3 b/c @1520 | Pike, sword and gun in one square | atk:1.07/12 dfn:1.04/12
f 3 c/d @1565 | A galleon every year | gold:16 navy:3
g 1.3 e @1588 | It cannot possibly rain in the channel | navy:7
h 3 f @1605 | A knight attacks the windmills | cul:22
i 2.1 g/h @1750 | Count the olive trees | ind:6
j 2.1 i @1808 | The little war | dfn:1.1/12 tr:3/0/0/0
k 2.1 j @1975 | The long night is over | spread:1.4/8 sta:8 cul:6
l 2.1 k @1992 | Two hundred kilometres of beach towels | gold:18 b:rail=2
m 2.1 l @2045 | Ships named after the first three | pts:7`,
RUS: `
a 2 - | Fur, as far as it goes | gold:12 claim:1
b .7 a | Shave | res:1.05 navy:2 | c
c 2.2 a | Keep the beard | sta:11 | b
d 3.6 a | The general is called January | dfn:1.09/15
e 1.3 b/c @1703 | A window, in a swamp | b:port=2 navy:3
f 3 c/d @1720 | Cossacks reach the other ocean | infl:1.05 tr:0/3/0/0
g 1.3 e @1765 | The empress buys a library | cul:14 res:1.03
h 3 f @1812 | Let them have the city | dfn:1.1/12
i 2.1 g/h @1861 | The serfs may leave | men:110 ind:3
j 2.1 i @1869 | A very long novel | cul:20
k 2.1 j @1891 | Nine thousand kilometres of track | b:rail=5
l 2.1 k @1957 | It goes beep | pts:5 res:1.04
m 2.1 l @2045 | The taiga heals the sky | oil:6 all:5`,
YMT: `
a 2 - | A sword folded a thousand times | atk:1.06/12 cul:4
b .7 a | Close the harbours | sta:11 wall:.5/12 | c
c 2.2 a | One harbour stays open | gold:8 res:1.04 | b
d 3.6 a | The great wave | cul:16
e 1.3 b/c @1700 | Forty-seven men wait for snow | sta:8 atk:1.04/12
f 3 c/d @1720 | Rice futures | gold:14
g 1.3 e @1853 | The black ships leave a letter | navy:4 res:1.04
h 3 f @1868 | Engineers sent to every country | res:1.07 ind:3
i 2.1 g/h @1905 | The fleet that sailed around the world was late | navy:7
j 2.1 i @1955 | Small radios | ind:9
k 2.1 j @1985 | A plumber jumps on turtles | cul:18 gold:12
l 2.1 k @2040 | Cherry blossom under a dome | pts:5 cul:10`,
USX: `
a 2 - | We, the people, with footnotes | sta:6 infl:1.05
b .7 a | Checks | trust:6 sta:6 | c
c 2.2 a | Balances | ind:4 gold:8 | b
d 3.6 a | Wagons, west | men:60 claim:1
e 1.3 b/c @1803 | Half a continent, at a discount | ind:6 pts:1
f 3 c/d @1848 | Gold in the river | gold:18 men:40
g 1.3 e @1863 | A very short speech | sta:10 men:60
h 3 f @1869 | A golden spike | b:rail=4
i 2.1 g/h @1886 | Give me your tired | men:110 infl:1.04
j 2.1 i @1903 | Twelve seconds in the air | tr:0/0/0/2 res:1.05
k 2.1 j @1927 | The pictures learn to talk | cul:20 infl:1.05
l 2.1 k @1969 | One small step | pts:8
m 2.1 l @2045 | The next frontier has no air | pts:5 ind:5`,
AXM: `
a 2 - | Stones taller than palaces | cul:12 sta:3
b .7 a | Ivory for silk | gold:12 | c
c 2.2 a | Cross the narrow sea | claim:1 navy:2 | b
d 3.6 a | Fields like staircases | ind:5 men:30
e 1.4 b/c @330 | A cross on the coin | sta:9 all:4
f 3 c/d @520 | Shelter for the strangers | trust:8 pts:2
g 2.1 e/f @1200 | Churches carved downwards | cul:20
h 2.1 g @1400 | The king in the letters | infl:1.08 like2:16
i 2.1 h @1896 | The mountain eats an army | dfn:1.13/12 pts:2
j 2.1 i @1963 | The continent meets here | pts:5 allSmall:6
k 2.1 j @2035 | The highlands grow coffee and code | prod:1.06 gold:10`,
KMR: `
a 2 - | The king of the mountain | sta:7 inf:6
b .7 a | A lake made by hand | men:80 ind:2 | c
c 2.2 a | A temple made by hand | cul:16 | b
d 3.6 a | War elephants with crossbows | tr:0/3/1/0
e 1.4 b/c @1000 | Three harvests | ind:6
f 3 c/d @1180 | Two hundred smiling faces | cul:14 sta:6
g 2.1 e/f @1200 | A hospital on every road | men:60 sta:5
h 2.1 g @1430 | The court moves to the river | gold:12 navy:2
i 2.1 h @1860 | The painters come back from the jungle | cul:12 infl:1.05
j 2.1 i @1955 | Jazz in the capital | cul:12 ind:4
k 2.1 j @2035 | The lake feeds the cloud | prod:1.06`,
MLI: `
a 2 - | The prince who learned to walk | sta:9 men:20
b .7 a | Gold for salt | gold:18 | c
c 2.2 a | Salt for friendship | allSmall:8 loyal:5 | b
d 3.6 a | Riders along the bend of the river | tr:0/3/0/0
e 1.4 b/c @1300 | Two hundred boats go west | navy:3 pts:2
f 3 c/d @1324 | The price of gold falls in Cairo | infl:1.09
g 2.1 e/f @1330 | A city of books and sand | res:1.07 cul:8
h 2.1 g @1500 | The singers remember everything | cul:14 sta:4
i 2.1 h @1880 | The general with the silver rifle | dfn:1.09/12 tr:3/0/0/0
j 2.1 i @1960 | A railway, a radio, a flag | ind:7 pts:2
k 2.1 j @2035 | The green wall across the sand | men:60 pts:4`,
PLC: `
a 2 - | A marriage of two forests | men:50 like2:12
b .7 a | Every noble may say no | infl:1.06 trust:4 | c
c 2.2 a | The king may say so | unit:.93/10 sta:4 | b
d 3.6 a | Rye down the river | gold:12 ind:2
e 1.4 b/c @1410 | Two swords as a present | atk:1.08/12
f 3 c/d @1543 | The sun stays where it is | res:1.07
g .9 e @1573 | Feathers on their backs | tr:0/5/0/0
h 2.6 e/f @1573 | Nobody is burned for a prayer | sta:9 all:5
i 1.8 g/h @1683 | The ride down the hill | atk:1.08/10 pts:2
j 1.8 i @1791 | A constitution in May | sta:8 infl:1.05
k 1.8 j @1900 | Two elements, one scientist | res:1.06
l 1.8 k @1980 | The electrician climbs the fence | spread:1.6/8 pts:3
m 1.8 l @2040 | The crossroads of the continent | prod:1.06 b:rail=2`,
AZT: `
a 2 - | The eagle on the cactus | sta:8
b .7 a | The flower wars | atk:1.08/12 | c
c 2.2 a | The flower markets | gold:12 ind:3 | b
d 3.6 a | Islands that grow maize | men:80
e 1.4 b/c | Tribute, counted in feathers | gold:14 loyal:-3
f 3 c/d | School for every child | res:1.05 sta:4
g .9 e @1519 | Men with beards, on deer | dfn:1.09/12 | h
h 2.6 e/f @1519 | Ask them for a horse | tr:0/3/0/0 res:1.03 | g
i 1.8 g/h @1600 | The lake city gets canals | ind:6 cul:6
j 1.8 i @1810 | A bell in the small hours | spread:1.5/8 men:50
k 1.8 j @1930 | Walls that tell everything | cul:18
l 1.8 k @2000 | Thirty million and the best tacos | men:60 infl:1.06
m 1.8 l @2050 | The fifth sun is a reactor | prod:1.07 pts:3`,
INC: `
a 2 - | Earth-shaker takes the throne | sta:6 claim:1
b .7 a | Everybody builds for two months | b:rail=2/fort=1 | c
c 2.2 a | Everybody eats from the store | sta:12 | b
d 3.6 a | Gold is only the sweat of the sun | cul:10 gold:8
e 1.4 b/c | Knots that count | res:1.05 ind:2
f 3 c/d | Stones without a gap | b:wall=2 cul:5
g .9 e @1532 | Brothers make peace, just in time | sta:8 dfn:1.07/12
h 2.6 e/f @1532 | A city nobody finds | shield:4
i 1.8 g/h @1600 | The potato conquers the world | men:80 all:4
j 1.8 i @1780 | The condor rises | spread:1.5/8 tr:3/0/0/0
k 1.8 j @1910 | Trains above the clouds | b:rail=3 ind:3
l 1.8 k @2000 | Lithium under the white desert | gold:20 oil:5
m 1.8 l @2050 | Nearest to the stars, as always | pts:6 res:1.04`,
HBS: `
a 2 - | Let others fight, you marry | all:7 loyal:5
b .7 a | Hold the city on the river | dfn:1.09/12 b:fort=1 | c
c 2.2 a | Ride out of the city on the river | claim:1 atk:1.06/10 | b
d 3.6 a | Eleven languages in one army | men:70 sta:-2
e 1.4 b/c @1683 | They left their coffee behind | sta:7 gold:8
f 3 c/d @1740 | The empress has sixteen children | like2:16 all:5
g .9 e @1780 | A child plays for the court | cul:22
h 2.6 e/f @1815 | The congress dances | pts:4 tens:-8
i 1.8 g/h @1867 | Two crowns, one moustache | sta:8 ind:3
j 1.8 i @1900 | Everybody lies on the couch | res:1.06 cul:6
k 1.8 j @1955 | Neutral, with cake | trust:8 wall:.6/12
l 1.8 k @2040 | The Danube federation | infl:1.07 pts:5`,
NDL: `
a 2 - | Pump | ind:5 men:20
b .7 a | Everyone may buy a share | gold:18 | c
c 2.2 a | Everyone may pray in peace | sta:8 all:4 | b
d 3.6 a | A herring, a barrel, a fleet | navy:4
e 1.4 b/c @1640 | Paintings in the butcher’s shop | cul:20
f 3 c/d @1667 | Up their own river | navy:5 atk:1.04/10
g .9 e @1674 | Tiny animals in a drop of water | res:1.07
h 2.6 e/f @1672 | Flood the fields | dfn:1.12/12
i 1.8 g/h @1870 | Margarine | ind:6 gold:8
j 1.8 i @1932 | The sea becomes a field | men:50 ind:5
k 1.8 j @1965 | Everyone cycles | sta:9 oil:4
l 1.8 k @1990 | The machine that makes the machines | res:1.07 gold:12
m 1.8 l @2050 | We know something about rising water | all:8 pts:4`,
PSS: `
a 2 - | The king collects tall soldiers | tr:3/0/0/0
b .7 a | An army that has a state | unit:.9/10 atk:1.04/12 | c
c 2.2 a | A state that has potatoes | men:70 ind:3 | b
d 3.6 a | Refugees with good trades | ind:5
e 1.4 b/c @1740 | The slanting attack | atk:1.09/12
f 3 c/d @1750 | The king plays the flute | cul:12 res:1.03
g .9 e @1763 | The miracle | sta:10 dfn:1.05/10
h 2.6 e/f @1810 | A university that asks why | res:1.08
i 1.8 g/h @1866 | Seven weeks | claim:1 b:rail=2
j .9 i @1871 | Insurance for the workers | sta:11 | k
k 2.7 i @1871 | Iron, and the other thing | tr:2/1/3/0 | j
l 1.8 j/k @1905 | Everything is relative | res:1.08
m 1.8 l @2030 | The trains are on time again | b:rail=3 sta:5`,
// ================================================================ 1936 and later
USA: `
a 2 - @1936 | The new dealers | ind:6 sta:4
b .5 a | The arsenal hires | unit:.91/8 ind:3 | c
c 1.9 a | The front porch | sta:10 gold:10 | b
d 3.4 a | A fleet on both coasts | navy:6
e .5 b @1941 | The letter about a strange metal | lab:.4 res:1.04
f 1.9 b/c @1941 | Rosie rolls up a sleeve | ind:7 men:40
g 3.4 d @1941 | Island by island | navy:4 atk:1.06/8
h 1.2 e/f @1947 | A plan with a general’s name | all:6 allSmall:8 gold:-6
i 2.8 f/g @1950 | The thing under the bed | agent:1 wall:.6/8 | j
j 3.9 g @1950 | Have you no decency? | sta:8 infl:1.05 | i
k .6 h @1956 | Forty-one thousand miles of road | b:rail=3 ind:4
l 2 h/i/j @1961 | Before this decade is out | pts:5 res:1.05
m 3.4 i/j @1964 | I have a dream | infl:1.09 sta:6
n 1.2 k/l @1977 | The garage in the orchard valley | res:1.07 gold:10
o 2.7 m/l @1984 | Morning in America | gold:16 sta:5
p 2 n/o @1999 | Everybody gets a dot com | prod:1.06
q 1.2 p @2008 | Too big to fail | gold:20 sta:-4 | r
r 2.8 p @2008 | Small enough to care | sta:10 ind:4 | q
s 2 q/r @2040 | The fifty-first star is red | pts:8`,
SOV: `
a 2 - @1936 | The second five years | ind:7 sta:-2
b .5 a | Machines for the villages | ind:4 men:40 | c
c 1.9 a | Let the villages breathe | sta:11 | b
d 3.4 a | Parachutes at the county fair | tr:4/0/0/1
e .5 b @1938 | Magnitka never sleeps | ind:9 sta:-4
f 1.9 c/b @1940 | Move the factories east | b:plant=2 dfn:1.04/10
g 3.4 d @1940 | A simple tank with sloping sides | tr:0/5/0/0
h 1.2 e/f @1942 | Not one step back | dfn:1.11/8 sta:3
i 2.8 f/g @1943 | Organs that howl | tr:0/0/5/0 atk:1.04/8
j 2 h/i @1949 | The closed city | lab:.4 res:1.04 leak:.6/8
k .8 h/j @1956 | The secret speech | all:8 sta:-3 | l
l 2 j @1956 | No speech | sta:8 unit:.93/8 | k
m 3.3 i/j @1957 | A dog goes up | pts:4 cul:4
n .8 k/l @1961 | He said: let’s go | pts:6 infl:1.05
o 2.2 k/l @1970 | Pipes to the west | gold:20 oil:3
p 3.3 m @1972 | Chess, hockey, ballet | cul:16 infl:1.04
q 1.4 n/o @1985 | Say it aloud | infl:1.09 spread:1.3/8 | r
r 2.8 o/p @1985 | Computers for the plan | prod:1.07 | q
s 2 q/r @2005 | The northern sea route melts open | gold:16 navy:4
t 2 s @2045 | The station is called Peace | pts:7 all:5`,
GER: `
a 2 - @1936 | Precision | prod:1.04
b .5 a | Steel for tanks | tr:0/4/0/0 | c
c 1.9 a | Steel for trams | ind:6 sta:4 | b
d 3.4 a | The laboratory stays open | res:1.06
e .5 b @1938 | Lead from the front | atk:1.08/8
f 1.9 c/b @1938 | A people’s car, actually for the people | ind:7
g 3.4 d @1942 | The thing flies without a pilot | res:1.05 b:silo=1
h 1.2 e/f @1948 | Hands that clear the rubble | ind:7 sta:5
i 2.8 f/g @1949 | Raisins fall from the sky | like2:24 cul:5
j .6 h @1955 | Soldiers in plain grey | tr:3/2/1/1 dfn:1.04/10 | k
k 2 h/i @1955 | No soldiers at all | trust:10 all:5 | j
l 3.4 i @1954 | A wonder in the rain | sta:12 cul:5
m 1.3 j/k @1970 | The chancellor kneels | trust:10 pts:4
n 2.8 k/l @1972 | No speed limit | ind:8
o 2 m/n @1989 | The night of the open gate | sta:10 pts:5 cul:6
p .9 o @2000 | Switch off the reactors | sta:5 oil:-2 all:6 | q
q 3 o @2000 | Keep them running | oil:6 prod:1.03 | p
r 2 p/q @2035 | The workshop that thinks | prod:1.08 res:1.03`,
JAP: `
a 2 - @1936 | The largest battleship ever drawn | navy:5
b .5 a | Army first | tr:5/1/1/0 | c
c 1.9 a | Navy first | navy:5 | b
d 3.4 a | The silver fighter | tr:0/0/0/4
e .5 b @1938 | Bicycles through the jungle | atk:1.08/8
f 1.9 c @1940 | Torpedoes for shallow water | atk:1.06/8 navy:3
g 3.4 d @1941 | Oil, from anywhere | oil:5 claim:1
h 1.2 e/f @1946 | A constitution without an army | trust:10 sta:5 | i
i 2.7 f/g @1946 | The fleet stays | navy:6 dfn:1.05/12 | h
j .8 h @1955 | The transistor costs less than lunch | ind:8 res:1.03
k 2.1 h/i @1954 | A lizard steps on the capital | cul:16
l 3.3 i/g @1964 | The bullet train leaves at six | b:rail=4
m 1.5 j/k @1975 | Just the right number of screws | prod:1.07
n 2.8 k/l @1983 | The console under every television | cul:14 gold:12
o 2 m/n @1989 | The palace garden is worth California | gold:24 sta:-4
p .9 o @2000 | The quiet decades | sta:10 cul:6 | q
q 3 o @2000 | The third opening | men:60 all:5 ind:3 | p
r 2 p/q @2035 | A robot pours the tea | prod:1.06 sta:6`,
ITA: `
a 2 - @1936 | The trains, and whether they ran | b:rail=2 sta:3
b .5 a | The fleet gets new paint | navy:5 | c
c 1.9 a | The mountain troops get new boots | tr:3/0/1/0 dfn:1.05/10 | b
d 3.4 a | Wireless men and frog men | agent:1 res:1.03
e .5 b @1939 | Six divers, two battleships | atk:1.08/8 navy:2
f 1.9 c @1939 | Gas from the plain | oil:4 ind:2
g 3.4 d @1938 | The boys from Via Panisperna | res:1.08
h 1.2 e/f @1943 | The partisans come down | spread:1.4/8 sta:5
i 2.8 f/g @1948 | A scooter for two | ind:6 cul:6
j 1.2 h @1957 | Six signatures in Rome | pts:4 like2:20
k 2.8 i @1960 | The sweet life | cul:20
l 2 j/k @1970 | Statute of the workers | sta:10
m .8 l @1980 | Small firms, large ties | prod:1.06 | n
n 3.2 l @1980 | The state owns the panettone | ind:10 | m
o 2 m/n @1992 | Clean hands | trust:8 sta:5
p 2 o @2010 | The accelerator runs on espresso | res:1.05 sta:5
q 2 p @2040 | Venice floats, on purpose | cul:16 pts:4`,
GBR: `
a 2 - @1936 | Masts along the cliffs | dfn:1.06/10 b:aa=1
b .5 a | Spitfires before butter | tr:0/0/0/4 | c
c 1.9 a | Peace, and an umbrella | tens:-8 all:4 | b
d 3.4 a | The country house with the huts | agent:1 leak:.5/10
e .5 b @1940 | Little ships | dfn:1.07/8 sta:5
f 1.9 c/b @1940 | The empire sends its sons | tr:5/1/1/1 men:30
g 3.4 d @1941 | The bombe is not a bomb | lab:.3 res:1.05
h 1.2 e/f @1948 | From the cradle to the grave | sta:13
i 2.8 f/g @1947 | Leave before they ask | allSmall:12 pts:3 | j
j 3.9 g/f @1947 | Stay a while longer | loyal:10 gold:12 all:-3 | i
k .6 h @1959 | A very small car | ind:7
l 2 h/i/j @1962 | The agent with a number | agent:1 cul:12
m 3.4 i/j @1966 | They think it’s all over | sta:8 cul:8
n 1.2 k/l @1984 | Close the pits | prod:1.06 sta:-6 | o
o 2.7 l/m @1984 | Keep the pits | ind:6 sta:6 | n
p 2 n/o @1994 | A train under the sea | b:rail=2 like2:16
q 2 p @2012 | The queen jumps from a helicopter | cul:12 all:6
r 2 q @2040 | The commonwealth of planets | pts:7 allSmall:5`,
FRA: `
a 2 - @1936 | A government a year | infl:1.05 sta:-1
b .5 a | The wall gets a roof | b:fort=3 | c
c 1.9 a | The wall gets wheels | tr:0/4/0/1 | b
d 3.4 a | The fleet at Brest | navy:5
e .5 b @1938 | Dig to the sea | b:fort=1/wall=2
f 1.9 c @1939 | Counter-attack at dawn | atk:1.08/8
g 3.4 d @1940 | A voice from across the channel | spread:1.4/8 sta:5
h 1.2 e/f @1944 | The barricades of August | sta:10 cul:4
i 2.8 f/g @1947 | A new look | cul:14 gold:8
j 1.2 h @1950 | A cognac seller’s idea | pts:4 like2:22
k 2.8 i @1958 | The fifth one holds | sta:12 unit:.94/8
l .6 j @1960 | Our own button | shield:3 tens:3 | m
m 2 j/k @1960 | No button, thank you | all:7 trust:5 | l
n 3.4 k @1968 | Under the paving stones, the beach | cul:14 sta:-4 infl:1.05
o 1.3 l/m @1974 | Fifty reactors | b:plant=3 oil:3
p 2.8 m/n @1981 | The fastest train on rails | b:rail=3 res:1.02
q 2 o/p @2002 | The same coin from Lapland to Crete | prod:1.06
r 2 q @2040 | The ministry of beautiful things | cul:22 pts:3`,
POL: `
a 2 - @1936 | A port out of a fishing village | b:port=2 ind:2
b .5 a | The central triangle | ind:6 | c
c 1.9 a | The eastern villages | men:60 sta:5 | b
d 3.4 a | Lancers, and what comes after | tr:0/3/0/1
e .5 b @1938 | The best anti-tank rifle nobody heard of | dfn:1.07/10
f 1.9 c @1938 | One more language at the table | sta:8 allSmall:5
g 3.4 d @1938 | Three mathematicians | res:1.06 agent:1
h 1.2 e/f @1940 | The underground state | dfn:1.08/10 agent:1
i 2.8 f/g @1944 | A bear carries the shells | sta:9 tr:0/0/3/0
j 2 h/i @1950 | Rebuild the old town from a painting | cul:14 sta:5
k .8 j @1962 | Shipyards | ind:8 navy:3 | l
l 3.2 j @1962 | Science fiction | res:1.06 cul:6 | k
m 2 k/l @1978 | A friend in Rome | infl:1.08 sta:5
n 2 m @1980 | Ten million members | spread:1.6/8 pts:3
o .9 n @1990 | Shock, then therapy | prod:1.07 sta:-7 | p
p 3.1 n @1990 | Therapy, no shock | ind:7 sta:4 | o
q 2 o/p @2004 | The plumber of Europe | gold:12 men:30
r 2 q @2040 | From sea to shining sea, by rail | b:rail=3 pts:4`,
CHN: `
a 2 - @1936 | One clock for five time zones | sta:5 b:rail=1
b .5 a | The best divisions | tr:4/0/2/0 | c
c 1.9 a | Every village | men:120 | b
d 3.4 a | Universities in caves | res:1.05 sta:3
e .5 b @1938 | The burning road | dfn:1.08/10
f 1.9 c @1938 | The sparrow war | dfn:1.06/10 tr:3/0/0/0
g 3.4 d @1941 | Tigers painted on planes | tr:0/0/0/3 like2:12
h 1.2 e/f @1946 | Count the people | gold:12 ind:3
i 2.8 f/g @1950 | Simple characters | res:1.05 infl:1.04
j .6 h @1958 | Great leap | ind:12 sta:-10 | k
k 2 h/i @1958 | Small steps | ind:6 sta:6 | j
l 3.4 i @1964 | The east is bright for a second | shield:2 res:1.03
m 1.3 j/k @1971 | Ping-pong | like2:30 all:3
n 2.8 k/l @1979 | A fishing village gets a stock exchange | prod:1.07
o 2 m/n @2001 | Join the club of traders | ind:12 all:3
p .9 o @2008 | Two thousand and eight drummers | cul:14 infl:1.05
q 3 o @2013 | A belt and a road | allSmall:10 b:port=2
r 2 p/q @2035 | The rabbit on the Moon has company | pts:7`,
IND: `
a 2 - @1947 | At the stroke of midnight | sta:8 pts:2
b .6 a | Dams are the new temples | b:plant=3 | c
c 2 a | The spinning wheel | sta:8 men:50 | b
d 3.5 a | Five hundred princes sign | sta:5 gold:10
e .6 b @1955 | The institute of technology | res:1.07
f 2 c @1966 | The green revolution | men:110 ind:3
g 3.5 d @1955 | The conference of the unaligned | allSmall:12
h 1.3 e/f @1975 | A rocket on a bicycle | res:1.05 pts:3
i 2.8 f/g @1975 | Three hours, nine songs, one fight | cul:20
j .8 h @1991 | Tear up the licences | prod:1.08 sta:-3 | k
k 2.2 h/i @1991 | One licence at a time | ind:7 sta:4 | j
l 3.3 i @1998 | The desert shakes | shield:3 tens:4
m 1.5 j/k @2010 | A billion fingerprints | gold:14 ind:4
n 2.1 m @2023 | The south pole of the Moon | pts:6
o 2.1 n @2040 | The largest democracy on two planets | pts:5 infl:1.06`,
BRA: `
a 2 - @1936 | The new state | ind:5 sta:2
b .6 a | Steel at the red river | ind:7 | c
c 2 a | Coffee, and nothing but coffee | gold:16 | b
d 3.5 a | The smoking snakes | tr:4/0/1/1
e .6 b @1956 | Fifty years in five | ind:9 sta:-3
f 2 c @1958 | Tall, tanned and a new beat | cul:20
g 3.5 d @1958 | A boy of seventeen scores | sta:10 cul:5
h 1.3 e/f @1960 | A capital shaped like an aeroplane | cul:8 ind:5
i 2.8 f/g @1975 | Sugar in the tank | oil:6
j .8 h @1985 | The yellow shirts march | spread:1.4/8 sta:5
k 2.2 h/i @1992 | The summit about the planet | all:7 pts:3
l .8 j/k @2005 | Cut the forest | ind:10 all:-5 | m
m 2.4 j/k @2005 | Guard the forest | all:9 pts:4 | l
n 1.6 l/m @2008 | Oil beneath the salt | oil:7
o 1.6 n @2040 | Carnival in low gravity | cul:18 pts:4`,
NOU: `
a 2 - @2040 | Five flags, one cabin | sta:8 trust:4
b .7 a | The fund buys the future | gold:24 | c
c 2.2 a | The fund buys forests | all:8 pts:2 | b
d 3.6 a | A sauna in every barracks | tr:4/1/1/1 sta:3
e 1.3 b/c @2045 | Green steel | prod:1.06
f 3 c/d @2045 | The ice road patrol | navy:6 b:coast=1
g 1.3 e @2055 | Instructions without words | cul:12 ind:4
h 3 f @2055 | The seed vault opens | men:60 trust:6
i 2.1 g/h @2065 | The long table | pts:6 sta:8`,
EAF: `
a 2 - @2040 | Three lakes, one parliament | sta:7 pts:2
b .7 a | Pay by phone, as always | prod:1.06 | c
c 2.2 a | Pay with sunlight | oil:7 | b
d 3.6 a | The rift gives steam | b:plant=3
e 1.3 b/c @2045 | The silicon savannah | res:1.07
f 3 c/d @2045 | A launch pad on the equator | pts:5
g 1.3 e @2055 | The best runners, and now the best coders | cul:10 infl:1.05
h 3 f @2055 | Elephants have the right of way | sta:8 all:5
i 2.1 g/h @2065 | The cradle sends its children out | pts:7`,
TUR: `
a 2 - @1936 | The father of the nation retires a hat | sta:8 res:1.03
b .6 a | Guard the straits | b:coast=2/fort=1 | c
c 2 a | Sell passage through the straits | gold:16 | b
d 3.5 a | Village institutes | res:1.05 men:30
e 1.3 b/c @1950 | A brigade for a far war | tr:3/0/1/0 like2:20
f 3 c/d @1960 | Guest workers write home | gold:14
g 1.3 e @1980 | The generals step in, then out | unit:.9/8 sta:3
h 3 f @1990 | Twenty-two dams | b:plant=3
i 2.1 g/h @2005 | Door of two continents | all:6 ind:5
j .9 i @2018 | Drones from a family firm | tr:0/0/0/5 | k
k 3.2 i @2018 | Soap operas in ninety countries | cul:16 infl:1.05 | j
l 2.1 j/k @2045 | A moon on the Moon | pts:6`,
SPA: `
a 2 - @1936 | Two Spains at one table | sta:12
b .6 a | The republic drills | tr:4/0/1/1 | c
c 2 a | The republic reads | res:1.05 cul:5 | b
d 3.5 a | The painter paints no bombs | cul:16
e 1.3 b/c @1938 | They shall not pass | dfn:1.1/10
f 3 c/d @1942 | Neutral between giants | gold:12 trust:5
g 1.3 e @1955 | Sun for the northerners | gold:16
h 3 f @1957 | Small cars, big families | ind:7 men:40
i 2.1 g/h @1976 | The pact of forgetting | sta:10 | j
j 3.4 h @1976 | The commission of remembering | trust:9 cul:5 | i
k 2.1 i/j @1992 | The games and the fair, in one summer | cul:14 infl:1.05
l 2.1 k @2040 | The empire of orange trees and glass | oil:7 prod:1.03`,
SWE: `
a 2 - @1936 | The people’s home | sta:11
b .6 a | Good guns for everybody | tr:0/0/3/0 gold:8 | c
c 2 a | Good iron for everybody | gold:16 | b
d 3.5 a | Every rock is a bunker | b:fort=2/coast=1
e 1.3 b/c @1942 | White buses | trust:9 all:5
f 3 c/d @1950 | Roads that are runways | tr:0/0/0/4
g 1.3 e @1965 | A seat belt, free for all | pts:3 men:30
h 3 f @1960 | The fourth-largest air force | tr:0/0/0/3 dfn:1.05/10
i 2.1 g/h @1974 | Waterloo | cul:20
j 2.1 i @2006 | Songs for a small monthly fee | prod:1.05 cul:6
k 2.1 j @2040 | The last oil barrel, in a museum | oil:8 pts:3`,
NED: `
a 2 - @1936 | The queen’s own radio | sta:8 infl:1.03
b .6 a | Tin, rubber and steamers | gold:16 navy:2 | c
c 2 a | A promise to the islands | loyal:10 pts:3 | b
d 3.5 a | The water line | dfn:1.1/10
e 1.3 b/c @1948 | A new lake, then a new province | men:40 ind:5
f 3 c/d @1953 | Never again that wave | b:coast=3
g 1.3 e @1965 | The largest harbour on Earth | b:port=3
h 3 f @1974 | Total football | cul:12 sta:5
i 2.1 g/h @1988 | One company, one light, one chip | res:1.08
j 2.1 i @2002 | The world’s judges live here | pts:4 trust:6
k 2.1 j @2045 | Farms in towers, cities on rafts | men:70 pts:3`,
MEX: `
a 2 - @1936 | The oil belongs to the nation | oil:6 all:-2
b .6 a | Land for the villages | men:60 sta:6 | c
c 2 a | Looms and breweries | ind:7 | b
d 3.5 a | The painters take the ministry | cul:16
e 1.3 b/c @1942 | The eagle squadron | tr:0/0/0/4
f 3 c/d @1945 | The miracle has a mild climate | ind:7
g 1.3 e @1968 | Games in thin air | cul:8 all:5
h 3 f @1970 | Hotels where the flamingos were | gold:16
i 2.1 g/h @1994 | One market, three languages | prod:1.06
j .9 i @2000 | The other party wins | sta:8 trust:5
k 3.2 i @2006 | Masks in the mountains | spread:1.4/8 dfn:1.05/12
l 2.1 j/k @2045 | The day of the living | sta:8 cul:10 pts:2`,
EGT: `
a 2 - @1947 | The free officers meet for tea | unit:.93/8 sta:4
b .6 a | The canal is ours | gold:20 tens:3 | c
c 2 a | The canal is everyone’s | all:7 gold:10 | b
d 3.5 a | The voice that stops traffic | cul:18
e 1.3 b/c @1960 | The high dam | b:plant=4
f 3 c/d @1958 | One flag for two countries | infl:1.07 claim:1
g 1.3 e @1973 | Across the water, at two in the afternoon | atk:1.08/8 tr:2/2/1/1
h 3 f @1978 | A president flies to the enemy | tens:-14 pts:4
i 2.1 g/h @2011 | Eighteen days on the square | spread:1.5/8 sta:3
j 2.1 i @2020 | The largest museum in the world | cul:14 gold:10
k 2.1 j @2045 | Green from delta to cataract | men:80 ind:5`,
YUG: `
a 2 - @1947 | Six republics, five peoples, four languages | sta:9
b .6 a | The marshal says no to Moscow | shield:3 infl:1.04 | c
c 2 a | The marshal says maybe | like2:24 | b
d 3.5 a | The brigade of volunteers builds a railway | b:rail=3
e 1.3 b/c @1952 | The workers run the works | prod:1.05 sta:3
f 3 c/d @1961 | Friends of nobody in particular | allSmall:12 pts:3
g 1.3 e @1965 | The coast is full in August | gold:18
h 3 f @1968 | Everyone hides a rifle | dfn:1.09/12
i .9 g @1974 | More say for the six | sta:8 | j
j 2.2 g/h @1974 | More say for the seven hundred | unit:.92/8 | i
k 2 i/j @1984 | A wolf at the winter games | cul:12 all:5
l 2 k @1991 | It holds | sta:16 pts:4
m 2 l @2045 | Six republics and a moon base | pts:6`,
IDN: `
a 2 - @1947 | Seventeen thousand islands | sta:6 navy:2
b .6 a | Guided, he calls it | sta:7 unit:.94/8 | c
c 2 a | Debated, all night | infl:1.07 | b
d 3.5 a | One new language for everyone | sta:8 cul:4
e 1.3 b/c @1955 | Bandung | allSmall:14 pts:2
f 3 c/d @1960 | Fishing rights | navy:5 claim:1
g 1.3 e @1970 | Rice enough | men:90
h 3 f @1972 | Oil, gas and nutmeg | oil:6 gold:8
i 2.1 g/h @1998 | The students sit on the roof of parliament | spread:1.5/8 sta:4
j 2.1 i @2010 | Two wheels for everyone, by phone | prod:1.05
k .9 j @2030 | The capital moves to the forest | ind:7 sta:-2 | l
l 3.2 j @2030 | The capital learns to swim | sta:8 cul:6 | k
m 2.1 k/l @2045 | The ring of fire powers the region | b:plant=3 pts:3`,
KRN: `
a 2 - @1997 | Gold rings for the national debt | gold:20 sta:4
b .6 a | Six family firms | prod:1.06 | c
c 2 a | Six thousand start-ups | res:1.06 | b
d 3.5 a | Five hundred and eighteen days of service | tr:5/2/1/1
e 1.3 b/c @2002 | The whole street wears red | sta:10 cul:5
f 3 c/d @2002 | Trains to the last station | tens:-10 pts:3
g 1.3 e @2012 | A horse dance | cul:20
h 3 f @2018 | Two hands over a low line of concrete | tens:-12 sta:5
i 2.1 g/h @2030 | Seven singers fill every stadium | cul:12 infl:1.08
j 2.1 i @2040 | Chips, ships and face cream | prod:1.06 navy:4
k 2.1 j @2050 | The tiger has room on Mars | pts:7`,
CND: `
a 2 - @1950 | Sorry, and we mean it | trust:8 all:4
b .6 a | Blue helmets were our idea | pts:4 | c
c 2 a | Radar across the ice | dfn:1.08/12 res:1.02 | b
d 3.5 a | Oil in the sand | oil:7
e 1.3 b/c @1967 | A fair on two islands | cul:12 men:40
f 3 c/d @1995 | Two languages, one cereal box | sta:10
g 1.3 e @2005 | Hockey, and manners | sta:7 cul:5
h 3 f @2005 | The passage opens | navy:5 gold:12
i 2.1 g/h @2020 | Room for forty million more | men:120
j 2.1 i @2040 | The wheat moves north | ind:8 pts:2`,
AUL: `
a 2 - @1950 | The lucky country | ind:6 sta:3
b .6 a | Dig it up | gold:20 | c
c 2 a | Leave it in the ground | all:6 sta:5 | b
d 3.5 a | Coast watchers | agent:1 navy:3
e 1.3 b/c @2000 | A cathy, a flame, a stadium | cul:10 sta:6
f 3 c/d @2000 | Sorry, said in parliament | trust:6 sta:6
g 1.3 e @2021 | Boats that stay below for months | navy:8
h 3 f @2025 | A battery as large as a town | oil:7
i 2.1 g/h @2040 | Islands that rise together | allSmall:10 loyal:6
j 2.1 i @2050 | The reef comes back | all:8 pts:5`,
SAF: `
a 2 - @1994 | The longest queue in the world | sta:12 pts:3
b .6 a | Tell the truth, go home | trust:10 | c
c 2 a | Tell the truth, go to court | sta:6 infl:1.05 | b
d 3.5 a | Eleven languages, one anthem | cul:10 sta:4
e 1.3 b/c @1995 | A president in a green shirt | sta:8 cul:5
f 3 c/d @2000 | Bring the big companies home | ind:8
g 1.3 e @2010 | A million plastic trumpets | cul:12 all:5
h 3 f @2012 | Lights on, lights off, lights on | b:plant=3
i 2.1 g/h @2024 | The largest ear in the desert | res:1.07 pts:2
j 2.1 i @2040 | Ubuntu, the country | sta:10 pts:5`,
WAU: `
a 2 - @2035 | Twelve anthems in a row | sta:6 cul:5
b .7 a | One currency called after a river | gold:20 | c
c 2.2 a | One army called after nobody | tr:6/2/2/2 | b
d 3.6 a | Two thousand films a year | cul:18
e 1.3 b/c @2042 | The coastal highway | b:rail=3/port=1
f 3 c/d @2042 | The youngest people on Earth | men:140
g 1.3 e @2052 | Cocoa stays here, chocolate leaves | ind:9
h 3 f @2052 | The harmattan turns turbines | oil:8
i 2.1 g/h @2062 | The century of Lagos | infl:1.08 pts:5`,
} });
