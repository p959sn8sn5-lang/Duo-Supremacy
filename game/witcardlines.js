// The sarcastic voice, part 6: one line for every history card. "id|line", *_hub0 stands for the same card of every country, - means that the card stays as it is. Read VOICE.md first. node tools/wittree.js says which ones are missing.
'use strict';
globalThis.WITHIST = {};
WITHIST.add = t => { for (const l of t.trim().split('\n')) { const i = l.indexOf('|'); WITHIST[l.slice(0, i)] = l.slice(i + 1); } };
Object.defineProperty(WITHIST, 'add', { enumerable: false });
WITHIST.add(`
us_jobs|Dig a hole. Great. Now there's a job in filling it.
us_arms|Everybody's fighting, everybody's buying, and you take cash.
us_out|Two oceans, zero feelings.
us_navy|One for each side. Nobody think about the canal.
us_rebuild|You broke it, they broke it, you're buying it. They'll remember.
us_home|Mum's made a pie. The small countries got a postcard.
us_pact|Finally, a group chat with nukes in its future.
us_roads|Every house the same, and you still can't find yours.
us_rights|-
us_chips|It can add up, and it can play a game where a paddle hits a dot.
su_plan|The last one worked so well that we need another one.
su_school|Somebody has to know which end of the map is up.
su_deal|Smile. Don't count your fingers until he's gone.
su_front|Everyone stands next to us, just not too close.
su_urals|They've packed a steel mill. In boxes. With labels.
su_friends|They're free to choose. We've brought the ballots and a tank for shade.
su_belt|It holds your trousers up and your enemies out.
su_thaw|The ice is melting. Now we can all see what's under it.
su_steppe|It was empty for a reason. We're about to find out the reason.
su_open|It's cold, it's loud, and somebody outside is selling jeans.
su_hold|The line's holding. The line's tired, if anyone's asking.
betray|We've written his name on the wall. In the toilets, too.
papers|He's very sorry for what you did.
ruins|Anybody seen the town hall? It was right here.
soldiers|There'll be parades, there'll be babies, there'll be a housing crisis.
victor|Everyone's always believed in you. They've just sent a fax to say so.
alone|It's fine. We didn't like their party anyway.
siege|The coffee's made of acorns, and we're saying it's better.
council|It's got armrests. You'll never agree to anything again.
outlaw|With our own table, our own badges and worse sandwiches.
family|They moved out, they're doing great, and they bring their laundry.
stand|The pamphlets go in first.
hotline|"Hello? Did you just...? No? Okay. Just checking."
atom|Same physics, and this time there's toast.
shield|-
space|It costs a fortune and it says one word. Everyone's terrified.
moon|The size's wrong for a small step, but nobody's going to correct him.
tv|The family's finally together. Shh.
chips|They do the job of a hundred clerks, and they don't steal the biscuits.
market|Everything must come in!
net|All of human knowledge. First search: "am I ill".
sun|The fuel's free. The oil guys would like a word with the sky.
robots|They've never had a day off. They've also never met a loose sock.
orbit|Great views, no gravity, and the toilet's an engineering degree.
school|The generals have been told to sit at the back.
experts|They've gone to help with a dam, and maybe with an election.
letters|Mrs Green's hip is better. Her nephew's a problem.
parade|It's a lot of steel to say "look at me".
fewer|-
common|One set of rules for cheese. It took nine years.
rivers|You can see the bottom now. There's so many trolleys.
museum|The guard's been moved to an empty room. He's guarding it beautifully.
works|Everyone gets a shovel and a mayor in a clean helmet.
fleet|Nobody can park them, but they're lovely.
reserve|They've kept the uniform. It hasn't kept up with them.
voice|He's a nobody in real life. On the radio he's basically weather.
mend|You say sorry. Then he says it. Then somebody has to hang up first.
feast|Free sausage has done more for this country than the constitution.
usa_red0|The cows are in on it.
usa_red1|The guy on the night shift has some notes. He's had them for years.
usa_red2|The stationery bill alone could sink us.
usa_red3|It comes with a song, and the song's a banger.
usa_red4|Two red phones, and both of them say "new phone, who's this?"
usa_red5|They've got the crown jewels AND the nerve.
usa_red6|They all face south. So does your neighbour, in his towel.
usa_red7|It wants nine million tonnes of wheat and one pizza.
usa_red8|Somebody's already tried to put a fence up.
usa_iron0|-
usa_iron1|It's very quiet. The birds have been spoken to.
usa_iron2|He's timed your toilet break. He's disappointed.
usa_iron3|We asked the canal. It didn't say no.
usa_iron4|There's nothing there but snow, and it's OUR nothing.
usa_iron5|It was behind the couch the whole time.
usa_iron6|-
usa_hemi0|And return the lawnmower. All of it.
usa_hemi1|The kids have been asking if we're there yet since Oregon.
usa_hemi2|If anyone touches one of us, we hold a very large barbecue about it.
usa_hemi3|It's hot, they've signed everything, and someone's fixed the fan.
usa_hemi4|The cash machines are crying.
usa_hemi5|The penguins are a swing state.
usa_king0|He did it for a bet. Then the crown fitted.
usa_king1|The Duke of Texas wanted to be king of it. He's been told "duke".
usa_king2|Two hundred years, and we're back for Christmas. Awkward.
usa_king3|He's cut ribbons, he's held babies, and he's cut one ribbon that was holding something up.
usa_king4|He's waving. It's sending him backwards.
usa_king5|It's red velvet. It's ALL red velvet. It's the dust.
usa_irl0|And she's from a different village every election.
usa_irl1|It rains on the runway, and then the runway rains back.
usa_irl2|The new senator's already on verse nine.
sov_world0|He's got a list, and the man who sent him away is on it.
sov_world1|Nobody's ever asked for it in Basque before. They're thrilled.
sov_world2|They hug, they sign, and both of them check their wallets.
sov_world3|-
sov_world4|The border guards are asking what to do with their afternoons.
sov_world5|The ballot's got more than one name on it. The clerk's fainted.
sov_world6|It doesn't show up. We really should've thought about that.
sov_tsar0|She was a librarian on Monday.
sov_tsar1|The pigeons had signed a lease.
sov_tsar2|In that order. The constitution's a bit dry without the bread.
sov_tsar3|They've found the old sign in a shed, behind the sledge.
sov_tsar4|We've been looking for a beach for three hundred years.
sov_tsar5|Someone's going to do a pirouette on the launch pad.
sov_tsar6|Forty ballrooms, and the kids only want the one with the echo.
sov_free0|They've got a battleship and a suggestion box.
sov_free1|-
sov_free2|They've asked if this is a trick. They've asked nine times.
sov_free3|The train leaves on Monday. You'll want a second book.
sov_free4|It fits on the map. It doesn't fit on the passport.
sov_free5|Shorts are optional. Briefly.
sov_marsh0|They're double parked, and nobody's going to say so.
sov_marsh1|They'd like an apology and their good boots.
sov_marsh2|He's drawn an arrow so long that it's gone off the desk.
sov_marsh3|The diplomats are going through it for a loophole. There isn't one.
sov_marsh4|They obey him. Well, they buzz and do what they like.
sov_spa0|Six oranges each, and a goat's driving.
sov_spa1|They've packed goggles, bombs and sun cream.
sov_spa2|The Brits have a rock and a very good view of this.
ger_march0|-
ger_march1|It's three times the price and smells of Tuesday.
ger_march2|-
ger_march3|-
ger_march4|-
ger_march5|-
ger_march6|-
ger_crown0|At eleven they'd rung to check that he was in.
ger_crown1|He can wear it, and he can't touch anything.
ger_crown2|They've got three heads between them, and they don't talk.
ger_crown3|He's got the hat for it. That's why we built it.
ger_crown4|The general says it'll be different this time. He's packed a coat.
ger_crown5|Nine of them claim the same castle. It's a shed.
ger_crown6|He's cut the ribbon with a sabre, and something's humming.
ger_red0|They've put the kettle on top of the furnace. They're staying.
ger_red1|The baron's been offered a job. It comes with a shovel.
ger_red2|It's in two languages, and it's got nineteen verses in each.
ger_red3|They carry crates, and nobody EVER looks in the crates.
ger_red4|It didn't bring a boat. It's surprisingly wet.
ger_red5|Moscow's ringing. Berlin's out. Berlin's having a lovely afternoon.
ger_red6|The other four are for meetings.
ger_vote0|He's asked for a recount. Then he's asked for a taxi.
ger_vote1|It's been the warmest the ministry's been in years.
ger_vote2|It's hard to bomb a guy when you've got a joint account.
ger_vote3|They've got one thermos, and they've run out of things to fight about.
ger_vote4|Twenty languages, and everyone's asked for the French chef.
ger_vote5|The name's been hanging about for three thousand years. It was free.
ger_vote6|The photo's just as bad in every country.
ger_bra0|We sent a train. They sent breakfast.
ger_bra1|They've brought nine maps and no swimming trunks.
ger_bra2|It's a long way to run if somebody shouts "help".
ger_bra3|Everyone was watching Berlin. Classic.
ger_bra4|You could walk across. You'd get wet, and somebody'd shoot you.
ger_bra5|He's drawn a line down the globe, and he's gone through the table.
jap_south0|They won it with a pie chart. The army's stopped eating pie.
jap_south1|It's just there. It belongs to someone. That's a detail for later.
jap_south2|Your pots are on there somewhere. Salute your pots.
jap_south3|Everyone's read it twice, and they'd like to see it start.
jap_south4|They've kept one each, for the cake.
jap_south5|You'd just got comfortable. You're there.
jap_south6|It's made rice, and it's judged your fridge.
jap_north0|-
jap_north1|They're rather thick, and somebody has to get through a door.
jap_north2|It's a great plan. They're only seven thousand kilometres late.
jap_north3|It's the deepest lake in the world, and we've brought swimming trunks.
jap_north4|It's frozen, it's far away, and now it's yours to dig.
jap_north5|The coup's off. His back's gone.
jap_civil0|There's three of them, they've locked the door, and they've got a lunchbox.
jap_civil1|-
jap_civil2|It's a good seat. Everyone wants to sit on it.
jap_civil3|-
jap_civil4|They've got a lot to talk about. They've started with the fish.
jap_civil5|It's mostly water. The water's agreed to everything.
jap_rice0|You don't want to be the minister who tells them to go home.
jap_rice1|The koi have never had so much bread.
jap_rice2|The frogs have been collectivised.
jap_rice3|It's good news for the movement. The fish aren't wild about it.
jap_rice4|Each one's sent a delegate and a lunch.
jap_swi0|There's no sea. He's brought binoculars. He's very committed.
jap_swi1|The mountain's got a number, and it's not going to tell you whose.
jap_swi2|Nobody expected it, including two of the guys who signed.
jap_swi3|It's a lake and a horn. Everyone stop laughing. They've started.
jap_swi4|The attack's at 6:00. It's 6:00. That was the attack.
ita_sea0|One to look good, and one to look good behind.
ita_sea1|It's a short swim. The mountains on the far side are rather more.
ita_sea2|He's got a firm grip. He isn't letting go. Hello?
ita_sea3|She's gorgeous. She drinks like a sailor.
ita_sea4|The pigeons have moved in, and they give shorter speeches.
ita_sea5|The car's outside. So's the whole family. It's the same car.
ita_king0|He was very polite. There's a van outside.
ita_king1|-
ita_king2|There are more cousins than countries. We've made a chart.
ita_king3|Whoever's got the biggest hat goes in first.
ita_king4|One's heavy and one's worse. His neck's put in for a transfer.
ita_king5|She's hit the high C, and now she's stuck to the ceiling.
ita_rome0|Including that one you were enjoying, neighbour.
ita_rome1|It's the same guys. They've got sandals now.
ita_rome2|Everyone's conjugating. Nobody's happy.
ita_rome3|The old one's asked what was wrong with it.
ita_rome4|He had a boat. We've found his boat. Somebody wake the boat.
ita_rome5|They get togas, they get a vote, and the vote gets a bin.
ita_rome6|They've kept the togas, and it's going to be a nightmare with the microphones.
ita_olive0|The news came out at five, and by six it was the government.
ita_olive1|Have you tried the soil here? It's rocks. But they're YOUR rocks.
ita_olive2|They've taken rifles, a guitar and far too much cheese.
ita_olive3|We'd seize the means of production, but it's only eleven, sit down.
ita_olive4|They all claim the olive oil. We'll sort that out in year two.
ita_arg0|And he's still telling his mother he's eating properly.
ita_arg1|He's left her, she's got amnesia, and the steak's ready.
ita_arg2|With bigger cows and the same arguing.
ita_arg3|It's summer there, it's winter here, and lunch is a holy thing in both.
gbr_keep0|The roses have been told that it's for England.
gbr_keep1|It's a very firm promise about somewhere we can't actually get to.
gbr_keep2|They're old, they leak, and they're the best present we've had all year.
gbr_keep3|It's free. Well, it's not FREE free. Cough, please.
gbr_keep4|They still come for Christmas, and somebody always mentions the jewels.
gbr_keep5|The screaming's louder than the amps.
gbr_keep6|You can drive to France, and then you have to drive on that side.
gbr_crown0|He's picked his polo team. They've got opinions on the economy.
gbr_crown1|The bishops have all gone quite pink.
gbr_crown2|Every member has three days by boat and four minutes to speak.
gbr_crown3|The sun never sets on it, so nobody gets any sleep.
gbr_crown4|It's the old name. It sounds like it's about to hand you a sword.
gbr_crown5|They're worth six times less up there, by weight.
gbr_strike0|They've brought a brass band. It's serious.
gbr_strike1|There's a guy with a broken leg in the throne room, and he's having the time of his life.
gbr_strike2|-
gbr_strike3|They've met once, and they've all brought lists of what we took.
gbr_strike4|One lump or a fair share?
gbr_strike5|There's no first class. There's one window, and there's a rota.
gbr_sea0|Both mothers-in-law have brought a thousand years of notes.
gbr_sea1|Please not in the same sandwich.
gbr_sea2|They've each brought a king and a casserole.
gbr_sea3|It's got one end in the ice and the other end in the casino.
gbr_sea4|It's damp, it's choppy, and everybody's got a vote.
gbr_sea5|THIS is what nearly broke us.
gbr_por0|It's got a stain on it, and it's still valid. Nobody's ever cancelled.
gbr_por1|By the third glass it was four destroyers.
gbr_por2|Please ring. Somebody's in. Somebody's got cannons.
fra_wall0|The concrete guy's just sent his daughter to a very good school.
fra_wall1|Somebody looked at the map, and then somebody swore.
fra_wall2|He's tall, he's right, and he won't let anyone forget either.
fra_wall3|That's eleven minutes. That's a record.
fra_wall4|It starts awkward. Then somebody brings wine, and somebody brings a sausage.
fra_wall5|You've crossed the ocean and the cheese is still on your fork.
fra_front0|By three in the morning it's mostly the one guy.
fra_front1|The factory's empty and the sea's full of accountants.
fra_front2|The mules are neutral. Officially they're carrying ham.
fra_front3|-
fra_front4|-
fra_front5|The world's been sent a seating plan and a baguette.
fra_lily0|His ticket's second class. He's keeping it for the museum.
fra_lily1|There's 357 of them, and somebody's nephew has to do the lot.
fra_lily2|They only argue over who gets Grandma's.
fra_lily3|It's there on the old map. So's a sea monster.
fra_lily4|We've taken an "e" off, and we've put an emperor in.
fra_lily5|They go round and round him, and he's finally happy.
fra_sword0|They were mid-argument. They're having it on the pavement now.
fra_sword1|The bookmakers want their money back.
fra_sword2|The agenda's lunch, and then it's siesta, and then it's Thursday.
fra_sword3|The general's checked the calendar twice. We've never had the first go.
fra_sword4|They built it. Somebody should write that down where people can see it.
fra_sword5|The pavement's been put back. Mostly.
fra_eth0|He's got a red carpet and nowhere to keep a locomotive.
fra_eth1|The customs man asked for a tune.
fra_eth2|It's so high up that the ink boils before the pen's out.
pol_col0|It's now the middle of somewhere, and it's got a tram.
pol_col1|Nobody's seen them eat. The chalk's going down, though.
pol_col2|We're standing in the middle with our arms out. It's going fine.
pol_col3|Grandma's got the high ground. It's the henhouse.
pol_col4|They've asked for bread, rights and a second chorus.
pol_sea0|Six kinds of pickle, and everyone's is the original.
pol_sea1|They've said "for what?", and now we're back at the start.
pol_sea2|The big boys on either side have both stopped chewing.
pol_sea3|"Left" came out as "fire" in two of them. Nobody's hurt.
pol_sea4|It means "between the seas". It sounds like it does magic.
pol_sea5|There's a cow on it. She was here first.
pol_sea6|The filing cabinets have seen more of Europe than you.
pol_king0|WANTED: king. Own horse. Must be good with vetoes.
pol_king1|He's gone eleven minutes without repeating himself. They're in tears.
pol_king2|They broke up in 1795, and they've both kept the photos.
pol_king3|The feathers blow off at forty. They've glued them.
pol_king4|They've found the crown, and they've found some very old grudges in it.
pol_king5|We've kept the directions from 1610.
pol_king6|Gentlemen, we've been so close. Who was that? WHO WAS THAT?
pol_red0|It's the first time anyone's heard the birds in there.
pol_red1|We'll come round for tea. We'll be keeping our coats on.
pol_red2|The count's been given a goat and a bus timetable.
pol_red3|They've called, and they're calling collect.
pol_red4|The priest's asked for the minutes, and the party's asked for a hymn.
pol_red5|There's no head of it, so there's no fighting over who sits there. Genius.
pol_mad0|They've packed for February in Poznań.
pol_mad1|France looked in its pockets, and there it was.
pol_mad2|The lemurs have had nine, and they can't get back up the tree.
pol_mad3|It's the finest fleet we've ever had that nobody here's seen.
chn_front0|They've both got the window seat, and they've both got knives.
chn_front1|It's a boiler, it's a cliff, and it's four hundred people going "heave".
chn_front2|There are twenty-four bends in it. The driver's whistling.
chn_front3|The old money's still good for lighting the stove.
chn_front4|They've been "about to meet" since somebody's granddad was a delegate.
chn_front5|The taxi driver's lost. He was born on this street.
chn_red0|The city's noticed that the vegetables have stopped.
chn_red1|-
chn_red2|-
chn_red3|They've both underlined it, and they've underlined different bits.
chn_red4|They've taken chalk, rice and a very long poem.
chn_red5|The cat's just been handed a mouse, a factory and a stock option.
chn_drag0|It said "AM EMPEROR STOP SEND ROBES STOP".
chn_drag1|One general's been caught with the answers up his armour.
chn_drag2|They've brought elephants. Did anyone plan for the elephants?
chn_drag3|They're nine masts tall, and the giraffe's getting the good cabin.
chn_drag4|It's a big claim. The sky's got no lawyer.
chn_drag5|The neighbours can't see it. We've sent them pictures.
chn_vote0|It was due on Friday, so they wrote it on Thursday night.
chn_vote1|It's cheaper than shooting them, and they get a desk.
chn_vote2|The manuals are in English. So's the chewing gum.
chn_vote3|They've all just got free, and nobody's in a mood to be told what to do.
chn_vote4|The pencil's on a string. We've had to buy a lot of string.
chn_tur0|The camels hate the noise, and they love the margins.
chn_tur1|We've laid it twice. The first one's under that dune.
chn_tur2|It's the same road. It's got a letterhead now.
tw_ruinsGER|-
tw_ruinsJAP|-
tw_ruinsSOV|-
tw_ruinsGBR|The milkman's climbing over the wreck of number nine. Two pints, as usual.
tw_ruinsFRA|-
tw_ruinsPOL|-
tw_ruinsITA|They went to bed with one lot and woke up with the other.
tw_ruinsCHN|-
tw_ruinsUSA|-
tw_empire|It's a lot bigger when you're the one who has to fix the roads.
tw_guilt|-
tw_strange|They've come with their own flag, their own food and a goat who's a minister.
tw_exile|They've got a ministry of everything, and one bathroom.
tw_friend|-
tw_small|He's got four tanks and a library card. He's read more than your whole staff.
tw_stop|He's put a toe on it, and he's looking right at you.
tw_bloc|They agree with each other so loudly that nobody can hear the agenda.
tw_last|Everyone else has changed. We've locked the door, and we've got the good biscuits.
tur_ref0|The hat rack has never been so political.
tur_ref1|They were there at nine. The men arrived at ten and asked for tea.
tur_ref2|They've each brought a flag, and they've each brought dessert.
tur_ref3|He's put one of them on hold, and the other one's the hold music.
tur_ref4|Everyone just stood there. Somebody started clapping.
tur_tra0|It's gone under the door, and it didn't open it.
tur_tra1|It sheds a bit on the corners.
tur_tra2|The ace has got a hole in his sock, and the whole squadron's seen it.
tur_tra3|Everyone's stolen one. Theirs just lies there.
tur_tur0|He's knocked the lamp over, and he's renamed it.
tur_tur1|They've written back. They'd like to know who this is.
tur_tur2|The horses have stopped to look at the map, and even they don't like it.
tur_tur3|He's only got one continent on the wall. We've spoken to him.
tur_l00|The electrician's asked for the sultan's signature.
tur_l01|We'll need a bigger wall. We'll need the neighbour's wall.
tur_l02|They say the third time's lucky. They're selling croissants from the walls.
*_drum0|He had a ruler, a brandy and a train to catch.
*_drum1|The postman's on the front line, and he's ringing his bell.
*_drum2|They'd like them back, washed, with a full tank.
*_drum3|-
*_drum4|He won every battle. Chapter six is "the weather".
*_hub0|The spies' breakfast is at eight. Everyone reads the paper upside down.
*_hub1|They hate each other, and they both love the soup. It's a start.
*_hub2|Nobody can park. Everybody's got immunity.
*_hub3|They had to stand on something to be seen, and now they're standing on you.
*_hub4|You sent everyone a fruit basket, and now you've got a majority.
tur_swe0|He stayed five years and never paid for the coffee.
tur_swe1|The historians have drawn forks.
tur_swe2|If one of us gets attacked, the other one'll be there by spring.
tur_swe3|The minaret's got an instruction booklet, and a bag of screws.
spa_rep0|It's one very big cake, and there are guards round it.
spa_rep1|The statue's been asked to hold the coats.
spa_rep2|The first session was at ten. At ten at NIGHT. Nobody had told the British.
spa_rep3|The duke's been shown a hoe. He thinks it's a flag.
spa_rep4|It had been out the whole time. We'd just been indoors, shouting.
spa_don0|The tower's fine. The horse wants to talk to somebody.
spa_don1|The other half's selling them lunch.
spa_don2|He'd just leaned on it, and it slid down on his head.
spa_don3|He's been right about them all along. He's going to be unbearable.
spa_don4|The donkey's the foreign minister. He's doing very well.
spa_ame0|"Thinking of you all. Ignore the last four hundred years. Mum."
spa_ame1|The first one's the gold.
spa_ame2|The signing took nine hoooours.
spa_ame3|The ministers' wives have all stopped unpacking.
spa_l00|The ministers have been told. They're asking who's told them.
spa_l01|They've thrown it back at you. You've never felt so respected.
spa_l02|The Portuguese would rather quite like to keep theirs.
spa_l10|-
spa_l11|It's got monkeys on it, and the British, and the monkeys are friendlier.
spa_l20|There's no licence. He said "do you know who I am?", and they did.
spa_l21|They all say that somebody else has got the accent.
*_comu0|The cows had better attendance at the meeting than the council.
*_comu1|They make house calls, and nobody's ever had to surrender to one.
*_comu2|They've got one suitcase, and it's books. And a ham.
*_comu3|Now everybody's watching us, and nobody's allowed to have a bad day.
spa_tib0|They asked for the coast. They've been climbing for nine days.
spa_tib1|They were on the first beat for a thousand years. It's a big week.
spa_tib2|The signature's gone off the edge of the paper, and out of the window.
bra_nov0|The whole coast's awake. Nobody's slept since Santos.
bra_nov1|It came with a manual, a handshake and a big list of who our friends are.
bra_nov2|It said it'd quit.
bra_nov3|It's beige. It's the scariest thing he's ever worn.
bra_nov4|The left wing's ministries, and the right wing's ministries, and everyone's late for boarding.
bra_ama0|He's not been seen since, so he's been no help at all.
bra_ama1|They've looked at our roofs. Then they've looked at our teeth.
bra_ama2|We've sent an ambassador. Well, we've sent nine. One's arrived.
bra_ama3|They've cured his cough, and his back, and his politics.
bra_sam0|The budget's in four-four, and you can dance to it.
bra_sam1|The bolts go in on the off-beat. It's really quite a car.
bra_sam2|The guards have swapped the rifles for feathers. Morale's through the roof.
bra_sam3|On Thursday everyone's got a headache and a private company.
bra_l00|He's come down to the beach in the robes, and he's regretting the robes.
bra_l01|The jaguar's been asked to wear a helmet.
bra_l02|It's a small country, if you squint and own all the others.
bra_l03|We've come to see where you all set off from. We've brought the tanks.
bra_l10|They've walked twenty-five thousand kilometres. Somebody get them a chair.
bra_l11|They've asked what's wrong with it. Nothing's wrong with it! It's yours!
bra_l12|Even the steaks.
bra_fin0|We've found our people.
bra_fin1|He's going fast, and he's on fire.
bra_fin2|They've signed it with no clothes on. Nobody had a pocket for the pen.
bra_fin3|It's forty degrees outside. They go in to cool off.
swe_hom0|It's minus nineteen. They'd BETTER not be.
swe_hom1|And we do mean everybody. Please don't compare your orders.
swe_hom2|-
swe_hom3|Four of you carry it in, and two of you are still married after.
swe_hom4|The trousers have their own gravity.
swe_kar0|The guard says it was like that when he got here.
swe_kar1|Nobody's wanted to tell him. Somebody's told him.
swe_kar2|They know this snow. They've got a score to settle with this snow.
swe_kar3|It took him two hundred years and a serious talk with his mother.
swe_kar4|He's shouting "charge", but he's got a hot chocolate.
swe_dyn0|World peace, plus VAT.
swe_dyn1|The stamps were the first breakthrough.
swe_dyn2|We've pointed it at a general, and he's taken up pottery.
swe_dyn3|You're being overthrown. There's cake. There's a form about the cake.
swe_l00|It's the ninth cup. Nobody can hold the treaty still.
swe_l01|They fought for five hundred years about who'd host.
swe_l02|It was more of a nod. For Finland that's basically fireworks.
*_crwn0|No experience needed. Must have own ermine.
*_crwn1|He's been king since Tuesday, and he's already on the fifty.
*_crwn2|She's marrying a trade deal. He's lovely, actually.
*_crwn3|It goes back to last March, and the portraits say a thousand years.
swe_eth0|-
swe_eth1|It's thirty degrees and there isn't any snow. They're getting quite good.
swe_eth2|He's had it on everything. He's asked about the meatballs.
ned_wat0|The dress is mostly lake.
ned_wat1|It's got a sea on one side, and it had a sea on the other.
ned_wat2|The finance minister's on the back with the gold.
ned_wat3|-
ned_wat4|There's a box there for everybody, and a crane driver who knows what's in yours.
ned_emp0|They'd said it was for security. They'd all packed sandals.
ned_emp1|It's forty times the votes, and somebody in The Hague's just done the maths.
ned_emp2|Forty little dishes, one small table, and somebody's elbow's in the satay.
ned_emp3|The king's renting deck chairs, and he's never been happier.
ned_mil0|The miller's gone home. He left a note. The note's just "no".
ned_mil1|The sheep are all facing west.
ned_mil2|They're slow, they're huge, and they're grinding flour as they come.
ned_mil3|They're just standing there, in a row, and everyone's got something in their eye.
ned_l00|You own a street, a duck and two percent of an admiral.
ned_l01|They've got a dental plan and a mission statement.
ned_pru0|For the potato. We couldn't have fried a cheese.
ned_pru1|They're called "fries" in the treaty. Belgium's recalled its ambassador.
ned_pru2|One lot's seasick, and the other lot can't breathe.
mex_six0|The fence guy's had a very good year.
mex_six1|He's read it twice. He's the good guy in it.
mex_six2|The ship rhymed all the way over. The captain's asked for quiet.
mex_six3|-
mex_six4|The economists are lighting candles just in case.
mex_exi0|-
mex_exi1|It's had some trouble with the first three.
mex_exi2|The barricade's closed from two until four.
mex_exi3|It's always engaged. They're both calling each other a traitor.
mex_exi4|You're behind the horse. No, the OTHER end.
mex_mas0|He's gone through the window, and he's used the elbow.
mex_mas1|The passport photo's magnificent.
mex_mas2|The vampires wanted it signed after dark.
mex_mas3|The trade minister's come off the top rope.
mex_l00|The geologists knew. The oil didn't get a vote.
mex_l01|Stand still too long, and you're a mural about wages.
mex_l02|They've kept the street names, which we thought was nice of them.
mex_irl0|They were on the wrong side, and they'd heard the better songs.
mex_irl1|It's smoky, it's green, and the judge has fallen over.
mex_irl2|The large one's asked what we're laughing about.
mex_irl3|The dog's left the country.`);

// Other starts use these ids for other cards: the line belongs to this title only.
Object.defineProperties(WITHIST, Object.fromEntries([['sov_tsar0=', 'A woman with the right surname'], ['sov_tsar1=', 'The bells ring again'], ['sov_tsar2=', 'Land, bread and a constitution'], ['chn_vote0=', 'The students get their constitution'], ['chn_vote1=', 'Pay the warlords to be governors'], ['chn_vote2=', 'Ships from San Francisco'], ['bra_sam0=', 'The drum schools take the ministries'], ['bra_sam1=', 'Every factory has a rhythm section'], ['bra_sam2=', 'Carnival in every capital'], ['bra_sam3=', 'The revolution lasts until Ash Wednesday, every year'], ['bra_fin0=', 'They drink nine cups a day'], ['bra_fin1=', 'Skis on the beach'], ['bra_fin2=', 'The alliance of sweat'], ['bra_fin3=', 'A sauna in every favela'], ['tur_l00=', 'The palace lights are on'], ['tur_l01=', 'Old maps on new walls'], ['mex_l00=', 'The oil belongs to us'], ['mex_l01=', 'A painter for every wall'], ['mex_l02=', 'The lost half']].map(([k, value]) => [k, { value, enumerable: false }])));
