// The sarcastic voice, part 7: lines for the history cards of the starts of 336 BC, 1950, 2000 and 2040. "prefix prefix|line of card 0|line of card 1|...": countries that share a story share its lines. Below them single cards, "id|line" (found by number). - means that the card stays as it is.
'use strict'; {
const ids = new Set(); for (const l of `
rma_sen|Straight through Marcus's barn. Marcus is furious.|Even from Gaius's valley, and nobody talks about Gaius's valley.|He's got nine hats, and he's chairing a meeting with himself.|Somebody upstream is peeing in it. Somebody always is.|The eagle's neck hurts.|It weighs more than the judge.|The painter wants paying, the pope wants it bluer, and the banker's gone quiet.
rma_tri|There's a bucket by the door. It's full.|One's brought a goat. The goat's made better points.|He got one sandal wet and thought better of it.|They've run out of wall for the names.|The first thing off it is a complaint about the noise.|They've all said "finally". It's a two-syllable verb in the future perfect.
rma_gla|-|-|-|The lions have been rehomed. One's in Ostia, with a widow.|-|-
rma_gee|The dogs slept through it. The dogs aren't discussing it.|She's bitten two senators, and her approval's at ninety.|The chickens won't eat. Everyone go home.|The novices keep getting bitten.|The geese are walking around naked and cross.|She could already fly. Nobody had the heart.
rma_ste|The inventor used it to annoy his cat.|The ox watched it go by and sat down.|They whistle when they're ready. So do the Germans, as they leave.|The first delay was announced in Latin.|The rowers stood on the quay and waved it off. They were crying with joy.|They've planted the eagle, and it's gone straight through.
rma_tyr|The calendar's been spoken to.|-|The birds have been asked to keep it down.|Everybody in the room was suddenly holding cutlery.|They dust it on Thursdays, and nobody sits.
rma_oqin|He says the traffic was terrible from Persia onward.|They're all sweating, and they all look incredible.|The reply to your letter's been sent. Your grandson will love it.|There was a fork. There was a scream. There was a peace treaty.
ctg_pur|Number 114 always parks across two.|We got it by trade. Please stop asking what we traded.|They've got scarves. It took nine weavers each.|The mice moved in first, with luggage.|The captain swore there'd be an end to it by Tuesday.|And everyone shouts it, because of the seagulls.
ctg_atl|The navigator's holding the map upside down, and he's humming.|The parrot knows three words, and the priest's fainted at two.|The mosquitoes drew up the street plan.|Somebody check the history books, this can't be right.|The dentist's bought a second chariot.|Anything to declare? He's got an elephant under that blanket.
ctg_mer|It's about the pay. It's about the pay in all ten.|One guy got a vase and half a throne.|The constitution's an invoice.|They hit both sides equally hard. It's very fair.|They still sleep with one eye open, but now it's in a hammock.
ctg_ban|It smells of goat and you still have to pay it.|They wave at our ships with both hands now.|The general's seen the quote. He's gone home to lie down.|The elephant's the only face everybody trusts.|It was in camels. Nobody even knows how.|The new king's asked for the vault key. They've all laughed for a minute.
ctg_mou|The elephants have read the sign, and they'd like to discuss it.|He's knocked. They're pretending to be out.|They've found out about sliding.|Parliament's only slightly stronger than the floor.|The elephants play it better with the trunk.
ctg_sea|The last one just said "no" and had a fish in it.|The seagulls pay in kind.|Everyone gets a visit, and a bag.|It went through the floor.|X marks a tavern. It was a good tavern.
ctg_omgd|The small ones are lying about their age.|The anchor's now called Gerald and gets a bath.|They still bring up that thing from your wedding.|The wind's been late once in eleven hundred years, and it apologized.
mcd_hor|He's been looking at it since breakfast. Somebody hide his horse.|The postmen are in tears.|They've drawn lots, and the guy who got the desert wants a redo.|"How much?" now takes eleven cases.|The monks can hear you digging, brother.|The tailor's run out of points.
mcd_hea|The army's at the border, and nobody's told the guys at the front.|He's set homework for the treasury.|The roses march beautifully.|The generals have been put in the second year.|Zeus has asked for curtains.|The removal men have moved here as well.
mcd_one|The buffet lasted nine minutes.|It's the one about the camel. It works in both.|They're playing at it, and everyone wants to be the horse.|Nine hundred inns, and every one's "the oldest".|Half of them write toward each other and meet in the middle.|The Christmas list is a scroll with its own cart.
mcd_god|He's sitting on it, and the trainer's cashing in his bet.|He eats the flowers out of the crown. That's all.|Not every citizen's got a horse. It's a start.|The king's asked if he can move in.|They've been debating "charge" since noon.|He always bets on himself, and he always wins.
mcd_gen|The others are waiting for him to sleep.|It doesn't do corners, and nobody can ask it to stop.|He's won. He's looking around for somebody to tell.|They've been ruling for a boy who's now fifty-two.|The gift shop's on the ninth floor. There's no stairs.
mcd_ogls|They asked what he feared, and he said "the sky". He was eating at the time.|The pikes are thrilled. The pikes never got to feel a breeze either.|By midnight somebody had mixed them. By one, everyone had.|Still up there. Next!
atn_acr|The stoics have the porch. They say they don't mind the rain.|The seagulls own the top of it.|They come for wisdom and go home with a tattoo.|The cleaner's under orders, and under a lot of scrolls.|They're rhyming at the enemy. He's asked for terms.|They've kept the running. They've added shorts.
atn_phi|Everyone's blinking, and one guy wants to go back in.|This one's license has expired, so he can only do limericks.|They're all well-rounded.|She's numbered the points. There are sixty-one, and they're airtight.|All machines are mortal. It's taking it badly.|The first one had a chapter on flutes that got out of hand.
atn_gea|He's charged for the whole day.|It also knows your birthday, and it's judging your plans.|The farmer's asked if it knows about his knee.|The priests can't sleep, and they can't be late.|It's still "maybe", but now it's in bold.|She always said the girl was good with numbers.
atn_lot|He's asked what the salary is, and if there's fish.|He attacks at four in the morning. Nobody else is ever up.|"It says here that we give you Thebes. Oh, hang on, that's my laundry."|Nobody can name a single one, and the roads are perfect.|Customs wanted to know what's in it. "Presidents," he said.|Except for Nikias. Nikias was in the bath.
atn_lea|Somebody's had a copy made. Everybody's had a copy made.|"Left" took a little while to get round.|They've been given very small knives.|The member for Naxos is always an hour late, and always wet.|The war was planned here, and then it was time for another cup.|It hoots. It's the best job on the ship.
atn_owl|It's the mice's problem now.|The finance minister's addressing them from behind a curtain.|They don't walk the wall. They ARE the wall.|The cats have been let go.|It wrote the entry itself.
atn_oprx|He's ruined the carpet.|The bit where the king falls over got them both.|The fence has been painted on both sides.|The guy in front's been lost since Lydia.
spt_three|One says "Well." The other one nods. That was the budget.|It's all rocks, but now it's equal rocks.|We're calling it a "long stone". Nobody say wall.|They've tried enjoying themselves. It's going to take practice.|They've put men in them, in case the towers get scared.|-
spt_hel|-|The cook's sitting down. Everyone's staring at the cook.|They'd been introduced years ago.|-|The pits are for spitting at landlords. Old habits.|The printer's asked who the author is. "Everyone who did the dishes."
spt_wom|The men have just found the paperwork. It's been there for three hundred years.|Mother's put "help" in italics.|The horses won. She owns the horses. The judges need a lie-down.|The palace finally smells nice, and nobody's started a war since.|They've all written back, and now there's a newsletter.|They've counted them all. In silence.
spt_lac|That was the whole letter.|We did ask for a bit more detail.|They came. They didn't.|"Don't."|They paid for ten words and sent back nine.|The crowd had to sit down.
spt_mar|-|It's been full since February, and there's one tent.|-|They've refused to even look at it.|It's got a bed, a hook and a bill.
spt_dan|The third one's the spear.|They're a beat behind, and that's why they lost.|The baritones had the high ground.|They've done the splits in armor. Nobody asked how.|She's been dying in B flat for twenty minutes, standing up.|The roadies are all seven feet tall and sleep on the stones.
spt_okmt|It's four thousand, if you count the cats.|They've found a bay leaf in it, and two of them have been promoted.|The sphinx asked first. They said "Man." It's in a mood.|"What?" "No."
prx_kin|They've all got the same lamb.|The gods share a parking space.|The horse finds it unnerving.|One's for boats, one's for frogs, and two are for show.|He started it for a bet, and it's in rhyme.|Somebody's painted it on a plate.
prx_car|It went over the office twice.|It's been signed for by a stork.|The pass has asked for curtains.|Everything must go! It's going! Somebody grab it!|We said "knots". It's true.|There was a station. The birds have it now.
prx_rig|They've read it twice. They've never packed so fast.|It's baked, so nobody can lose it in the wash.|They only all agree on lunch, and then they don't.|The law's asked him to tuck his shirt in.|Each one's a brick. The postman's put in for his back.|It fell on the minister of justice. He's fine. He says it's binding.
prx_fir|The goat found it. The goat's got no eyebrows.|They've been blessed, fitted and overcharged.|The captain's been told to stop saying "fire" on deck.|The burglars have formed a committee.|The cleaners have asked for a camel and a rope.|It prays at four thousand a minute.
prx_eun|He's put it in the other cup, with a cherry.|The queen's ears are better. Everybody knows that.|One of them sneezed, and there was another one.|It tasted fine right up to the end.|She's on night six hundred, and he's asked for the recap.|The opposition's in the thorns.
prx_cha|They've sent the instructions separately. It was war for a week.|He's taken your bishop, so keep the harbor.|He gets one square, and the queen gets the lot.|The horses only go in an L. It took years.|The dwarf's winning on every floor and wants a window.|He saw it in move three. He's been waiting for you to notice.
prx_ospt|They've brought flowers, and then nobody knew where to stand.|The Immortals cried into the soup. Then they ate it.|The bandits have taken up bees.|The last guy only came to ask for directions.
kmt_lig|He's named it after himself, like the other seventeen.|The keeper's brother-in-law still hit the rocks.|And one's been out since the first king. He says he's "nearly finished".|The field's asked for a weekend.|It lost once, on a Tuesday. We kept the sign.|The camels keep looking both ways.
kmt_cat|The pharaoh's standing. He's been standing since noon.|The archers have all got one at home.|The mice have asked for the other ship.|The cat's sniffed it and walked off. They're honored.|It used two of them this week, on a curtain.|They've sent one, and it's taken the good chair in Vienna.
kmt_pyr|"Pointy end up." It's the whole plan.|By one brick. Everybody saw him put it there.|They've gone to look at somebody else's pyramid.|Nobody can hang a picture.|It's facing down. It's a boat. It's best not to ask.|The third floor button's cursed.
kmt_kle|She's lost her temper in all of them.|The rug's been given a knighthood.|It's bitten the man at the returns desk.|The fish have signed too.|"Cleopatra!" Everyone turned round.|She sang it too. The soprano's still in the cupboard.
kmt_mum|The guard's written "pipes" in the log book.|It's been reupholstered. There was shouting.|It does need dusting.|They've each brought their own god, and nobody can find the door.|"It was under the left paw. It was ALWAYS under the left paw."|They've filled in the forms. In pictures.
kmt_pri|He had the chart. He's been smug for a week.|It's due daily, before breakfast.|They've got spears, and they've got incense, and one of them's allergic.|He's up to nine, and the priests have started to sweat.|The king's fallen off the barge, and he's still going.
kmt_oqin|It took the silk road, and it slept on the silk.|They've each sent the other a letter, asking how he makes it.|They've been about to sign it for four dynasties.|The corners curl up. The mummy thinks it's festive.
mgd_whe|It's got a chapter on your hobbies.|They don't march quietly, but nobody complains to them.|He really is. He's put it on rocks.|Somebody's just won nothing in the lottery.|The sixth one's just commentary on the fifth.|It itches less, and it's stolen less. Well. It's itched less.
mgd_pea|He's woken up and sent the elephants home.|The cow's in bed four, and she's ringing for the nurse.|One had a butter knife. He's been spoken to.|The cake's had to be moved outside.|It's got four heads, so it's watching your change.|-
mgd_ele|You promised him a melon in the spring. He's outside.|He IS the traffic.|They've got one password, and it's a noise.|They've started walking past the archery club on purpose.|It's you. It's not flattering, but it's you.|There's an engaged tone, and it can be heard in Ceylon.
mgd_zer|He's getting a statue with nobody on it.|The accountant's had to go outside for a minute.|The tide's got the answer to question four.|It's just beaten the minister, and it's only got the one bead.|It was behind the coconuts, and it keeps going.|It's a Thursday. They won't say which.
mgd_spy|It's been four years. There's a bird in there.|And his neighbor's furious, so now he's ours too.|The seventh one's just staring.|He's gone very quiet, and he's sent his cousin away.|It was under "gardening".
mgd_vil|Blue's winning. Blue's always winning, he's got the sticks.|Number four's "sit down, Ramesh".|They had five thousand and one, and then somebody leaned.|Item one's still the goat.|The two that meet won't sit together.|They took a ballot box up a mountain, for one guy. He'd forgotten his glasses.
mgd_oatn|It's taken notes.|It said "mmm". He's written a book about it.|The bell rings, and three weeks later so does the other one.|They got on so well that it came to nothing, over and over.
qin_wal|And iron spoons, and a very chewy lunch.|The guy who used to sell weights is a broken man.|He's asked where it ends, and everyone's looked at their shoes.|Somebody here's trod on them, and now it's a party.|Nobody can order a noodle without a metaphor.|The compass points south. It's a matter of opinion.|They've put umbrellas in them. UMBRELLAS.
qin_mer|He's completely fine, and he's shiny.|His doctor does. There's been seven.|It took a while to work out who was "left".|And he tells you about it, at dinner, every night.|There's a dent.|HR's never had a form that long.
qin_tao|He hasn't got a hook on. That's sort of the point.|The policeman's taken up the flute.|It took four hundred years, and it didn't even raise its voice.|The cook says it's finished. Everyone's nodding.|The ox did the whole trip, and nobody's asked the ox.|The tree didn't even look up.
qin_pea|-|They've checked. Same number of toes.|The middle one's always got a frog in it.|One lot's got green teeth, but they're keeping quiet.|They've even got the tenors to stop.|-
qin_kit|On day four it was a chair.|He can see the whole enemy. He'd quite like to come down now.|The moths have called a national holiday.|They never found him, but the chair's in very good shape.|And walks into a pond.|The king's asked how he gets to the kitchen. They're drawing him a picture.
qin_pir|They were told an hour. They've packed sandwiches.|"Weather lovely. No immortals. Send buckets."|The crew's knocking on the next room to keep it down.|He's measured it twice, and he's ordered a taller door.|The admiral's wife's sold his chair.|Portugal says it was already there. Everyone says that.
qin_ogls|"Is this Lyon?" It's not Lyon.|They've put it on the stones, and the stones loved it.|They've split the bill by height.|The ambassador's been carried out, and the cheese is still in there. It's locked the door.
gls_roo|The onions are free if you can run up with them.|The priest's weighed it, and he's found he's got a second cousin in your village.|The other forty are right behind him, with sticks.|The shady side's furious.|The masons fell out over whose saint's got the bigger toe.|Somebody's walked into the king twice.|-
gls_dru|The acorns count as objections.|He failed his finals, and he can't prove that he didn't.|He's got mistletoe in one hand and a sandwich in the other.|Rome's told it politely. It's in the forum now.|They've put one the wrong way round. Nobody's told the sun.|The river says it wasn't consulted, and it's overruled.
gls_pot|He's moved the village. He'd lost a shoe.|He's only missing one, and the centurion's still in it.|He's checked the whole way home.|The boar won most of it.|It explains the shoe.|They've found him a balcony, and a gag, and a very big fan.
gls_wan|Somebody's gone back for the keys.|Nobody had told them about the gift shop.|They've asked for beer in the Parthenon. They've been sent to Turkey.|All four thousand are staying for a two weeks.|Armies have surrendered to just the tuning up.|There's one pot, and it's on fire.
gls_wow|She doesn't signal.|They've drafted fourteen, and they're still at "regrettable".|They even brought their own stone. Bless them.|It stops knights from falling in.|They've burned the paperwork instead.|They've got their own table. It's a better table.
gls_hea|There were two champions. Now there's some soup.|They've sent the annoying one. They've ALL sent the annoying one.|And an extra portion for whoever asks.|He's been seen at the coast, with a towel.|Somebody's taken a wall out. It's gone very well.
gls_oprx|The judges are hiding in the barrel.|The dog's chosen the expensive one.|They've done the mustaches, and both sides are looking at themselves.|He's amazed by the rain. It's all twelve pages.
ksh_nap|The neighbors have brought their washing in.|You can do one in a weekend, with a cousin.|She's hit the apple. Nobody'd told the guy.|The bats have joined the choir.|The camels tread it in, and then there's a guy with a broom.|The hippos have said they drink more.
ksh_dbl|It starts with "Dear cousins" and it goes downhill beautifully.|They've shot the breakfast. They're very sorry.|They share a crown, and neither will look at the other.|It's late, on both.|The crocodiles have never had such a choice.
ksh_ele|The janitor's got the worst job in the kingdom.|They come with a trunk. We can't stop people from saying it.|One says "keep off the grass", and he's furious.|He's kept the helmet. It's a bowl now.|You have to whisper, or it sits down.
ksh_rai|Everybody's brought the sheets in, just in case.|She hasn't said a word. She's just looked at everybody.|The frog down there can't believe his luck.|Nobody knows who's got the rake.|Boom is rain. Boom boom is more rain. It's mostly goats.
ksh_fre mya_fre grm_fre axm_fre frk_fre khl_fre nrs_fre kmr_fre eng_fre mgl_fre mli_fre otm_fre inc_fre esp_fre rus_fre ndl_fre ymt_fre usx_fre|He's asked the cow. She's got nobody down either.|The cows have got a moat.|The minutes are mostly about the one bridge.|They put the detention class you-know-where.
ksh_swo scy_swo num_swo mya_swo grm_swo axm_swo frk_swo khl_swo nrs_swo kmr_swo eng_swo mgl_swo mli_swo otm_swo inc_swo esp_swo hbs_swo rus_swo ndl_swo ymt_swo usx_swo|He's only trying it. It's very comfy, isn't it?|The tax man's got one arm longer now.|The cook's tasting everything twice, and the taster's gone.|They've left the boots by the door, in a row.
ksh_grk|The whole street's walking on tiptoe.|He's only on the soup.|"After you." "No, after YOU." It's been a week.
scy_gra|-|They've thrown up on it, but it's signed.|And a fight, just to be sociable.|They've got one song and eleven thousand verses.|The tax man's been out there since spring. His horse came back.|You put a stick in, and you've got to walk round it in June.
scy_ama|The son's holding the arrows, and he's very supportive.|He's put in a bit about a breast. They've sent him a letter.|The kitchens have surrendered too.|The fourth one's only got a creek, but don't say "creek".|The historian's apologized, from a distance.
scy_wag|"Third on the left." They've moved.|And it takes your gate with it.|The opposition's fallen off, but he's catching up.|The bell rings whenever they hit a stone.|They keep leaning out to feed it grass.
scy_hon|The village's asked for nine-thirty, if that's all right.|They've asked for a receipt and a wave.|You're covered for fire, flood and us.|The horse in the lobby isn't saying.|It's on hold music made entirely of hooves.
scy_law chx_law xng_law num_law klg_law frk_law khl_law nrs_law eng_law mgl_law otm_law plc_law azt_law esp_law hbs_law rus_law ymt_law pss_law usx_law|They picked it with a thrown boot.|He got to "goat", and then he lost his place.|The juggler's paying more than the salt man.|They can't spell it, and they've hidden the silver. Perfect.|They've only had to let it out at the back.
scy_inc|The bear thinks he got the better deal.|The horse's asked who's rowing, then.|The fish gets a lot less fresh along the way.
chx_son|And under the table there's thirty-six knives.|The guy on the big bell's gone deaf, and he's never been happier.|-|You only get to straighten up in November.|It's stopped in one rainy place and refused to leave.|The northerners have arrived with one coat each and a lot of opinions.
chx_boa|They've taken the wheels off a bridge.|And an aunt on two of them.|The navigator's renamed them all after his kids.|They've got a mayor, and he's against the next wave.|They've brought popcorn into the tea ceremony.
chx_tao|He's read it in an hour, and he's been looking at the pond for a month.|The other half can't find anything, and it's quicker.|The cabbages are in a defensive square.|The petition's been left by a tree, and it's been answered.|They sent a spy. He's in a hammock.
chx_tur|They also say "Steve was here", but the priest's moved on.|He's never retreated. He hasn't got there yet.|The soup's been put off.|He's pulled everything in. It's a no.|"Seven turtles in ten."
chx_sky xng_sky klg_sky frk_sky khl_sky nrs_sky eng_sky mgl_sky otm_sky plc_sky azt_sky esp_sky rus_sky ymt_sky pss_sky usx_sky|The neck doctor's moved in next door.|They've fought over the bright one.|It's got a "you are here", and it's wrong by Tuesday.|He's got a towel. He might've locked himself out.
chx_mya|The fisherman's wife has been told "just popping out".|They're both sure that the other one's an idiot.|The mapmaker's had to buy a second table.
xng_sil|The flute section's terrified of him.|She's counted it. It's nine thousand, nine hundred and eighty.|It comes with a tollbooth and a lot of sand.|It's rained. The capital's shrunk.|It starts with H and it's mostly horses.|The ground's been a bit disappointing.
xng_wal|"It's a wall." "It's a bit much."|It's eaten the field and moved on.|The bride's side's on the other side.|You pay at the other end. It's four months' walk.|They've both got the "guests" sign up.
xng_hun|Somebody's grandfather went to look. He's still sending cheese.|They've been walking since his father.|The god's issued a statement. He's got nothing on today.|-|It's made in the helmet. That's the secret. It's the helmet.
xng_eag|One of them's just landed on his rival's hat. It's over.|It's got the letter, and the dog.|It's gone dark, so now nobody knows.|The sparrow's abstained.|He flapped. He's been told not to flap.
xng_irl|He asked a shepherd. It was the shepherd's fault.|They've found one that both of them have lost.|The horses did all of it, and they weren't even at the table.
num_hor|He's the one not falling off.|They've met in the middle, and the horses said hello.|One's still there, and he's gone gluten-free.|It was there this morning.|"Your purse, if it's not too much trouble."|It's got a stiff neck. It's been quite a while.
num_tri|They've both brought carrots.|The riders are going round in a circle, and everyone's impressed.|They're leaning on each other. We could push.|The fish have been given new forms.|They wave a sheet when dinner's ready.
num_lio|They were all looking at each other. Nobody wanted to go first.|They've stamped his passport, and eaten it.|We've still got his donkey. He's called Revenue now.|The dunes have moved the ballot box.|The ranger's been in a tree since Monday.
num_sah|There's a fish in it too. The guide's gone quiet.|They've all got their pants rolled up.|The gardener's from Carthage. He can't help himself.|The camel's seen the sea, and he wants the deposit back.|It's still in the sandwiches.
num_bri|They've never seen the sun. They're hiding from it.|They didn't look any different after the bath.|The guy in the middle's made a bath.
klg_pea|The guys on the left and the right aren't speaking.|The pig's the guest of honor. He doesn't know yet.|-|The tide's already in the front row.|There's a sail on the far side nobody's ever met.|The crates itch a little less than they used to.
klg_mon|It's the only thing in the harbor that hasn't asked for money.|He was sent to buy nutmeg. He's sent for his curtains.|The price has gone up eleven times by your kitchen.|The fish use a different one.|The cook's picked up something from each, and nobody can feel their lips.
klg_ele|The river's two feet deep. It's the principle.|They've had one since the last war.|The mice have asked to be added.|The woodcutters have heard something behind them.|Or who sat where.
klg_zer|The guy who ate it all's at the back, saying nothing.|It's round because everything else had been taken.|He'd been telling everyone it was a doodle.|They're heavier than they look, and they look heavy.|It said "0". He's hugged it.
klg_afr|The captain's already said that he meant to.|The ship left in April. They were on dessert.|They've each been calling the other one "abroad".
mya_cal|The toucans have signed a lease.|The jungle gives it about a week.|They all look cross. They've been holding that pose since noon.|The frogs have put in a deck.|We've had it down for a Thursday. They're on time.|He's pointing at it. He's been pointing at it for an hour.
mya_sea|The jaguar's got the front seat, and he isn't rowing.|The cook's out of names, so there's a "Dave".|They've stopped rowing. They've started cards.|It was under a cloud, and it smelled.|They've asked what else we have.
mya_bal|Both armies are lining up for peanuts.|The neighbors have asked if we could keep the rubber down.|And they've still got to shake hands.|The team from the coast has been relegated, and there was a storm.|Everyone's got knee trouble and a theory.
mya_sta|He's holding his breath, to check.|The astronomer's burned a hole in his sandal.|He's asked who shoveled them.|The chicken's the first to volunteer. She was pushed.|We've waved back. The neighbors think it's for them.
mya_khm|And they both wished for the same jungle to stop.|Theirs goes up, and ours goes up. We've cried a bit.|Every match ends with somebody carrying a knee.
grm_for|It's the same oak as last time, and they've still managed to get lost.|The wasp in it's never been so well traveled.|-|It was last seen in Aachen, under a cushion.|The monks have put down their pens and picked up a grudge.|Everything's labeled, including Klaus.
grm_oak|We've got mud, and everybody's got an opinion on it.|They've each taken one by the ear.|They've elected a speaker, and now nobody will listen to him.|The field's had offers.|You shout until you're hungry. Write that down.
grm_wan|By lunch the whole village had its sandals on.|The cows set the pace.|They've been in there since Thursday, and they're all wrinkly.|The ox's got a tan.|They wanted round ones. Somebody sneezed.
grm_tro|He wants a rug. It's damp.|The goats have sent the biggest one last. He's been looking forward to it.|They don't need a crane. They've got Ulf.|The engineer's been told "don't look under it", and now he lives there.|One wrote, and the other one did the voices.
grm_ind|She's furious in both.|Both wagons thought that the other guy was mad.|They look nothing alike, and they've both got Grandpa's ears. It's the grammar.
axm_obe|They've made a start. Everybody stand well, WELL back.|The gold's for the emperor. The parrot's for whoever he's annoyed with.|You go in through the ceiling.|The goats have been up since Sunday, and they've reorganized the barn.|They tried. We sent them home with coffee and a limp.
axm_ark|He's got the key, and he's got a stick, and he's ninety.|The ninth letter's just a question mark.|It's his only word, and he's really good at it.|The monk's started to hum along.
axm_red|You can shout for salt.|They swap castles in the summer.|The cinnamon's made the clerk sneeze on everyone's papers.|We drew it on a napkin four thousand years ago.
axm_nor|The sagas now mention "the good smell".|The sermon's going down the hill rather fast.|The goats have been looking at the fjord. It's nowhere near steep enough.
frk_odd khl_odd nrs_odd eng_odd mgl_odd otm_odd esp_odd rus_odd ymt_odd usx_odd|It's got a bow on, and it's ticking. Oh. It's a clock.|The postman's passed it on to his grandson.|The guards have been moved back. And then further back.
kmr_wat|The ducks keep going round the corner.|The pigeons had to split it into districts.|The nurse's got one look, and everybody's better.|It's started in the kitchen.|They know who took the cake.
kmr_nag|The ministers don't ask. They've seen his shoes.|It's mostly "ssss", and it's been right every time.|She's looked at the chairs. She'll need a pole.|Somebody tried. We've got his hat.
kmr_flo|The ground floor's for fish.|The mayor's in charge of the rope.|Nobody's told the postman. He's rowing.|They've all had the same bill, and they've all said that it's for the last guy.
kmr_mya|"How's your jungle?" "In the bath. Yours?"|The winner can't feel his legs, and the loser can't find them.|It's tied itself in a knot. Or that's the vine.
mli_gol|The camels have got better benefits than you.|The cook bought a tower with his tip.|And one donkey who won't go past the library.|Including the bit you'd hoped that they'd forget.|The guide says it's the sand. He's humming too.
mli_oce|His mother's told him it ends at dinnertime.|The captain's still chewing.|He looks ridiculous, and he looks fantastic.|The postage is murder.
mli_cha|-|-|-|-
mli_ire|They've both started at the beginning. Of time.|They've been at it since Monday, and somebody's cousin's just been born in it.|The drum's in charge. The harp thinks it is.
plc_win|The knight's asked for his horse back. It's joined us.|The vote's been carried. So's the speaker.|The other half's been told that it's cake.|They've not even put their wings down.|They've used the good ink, and everybody's in tears.
plc_moo|The priest's checked his watch, and he's gone pale.|They've even given him a pension and a stick to point with.|By the sixth pint there were two, so he did both.|The drawing's so good that the cat's left the room.
plc_tol|The bells start at six. All of them. In different keys.|It's all books. Somebody's left his pants.|It's a long fence. Nobody's painting it.|We're terribly busy that century.
plc_prs|They wrap round thirteen times, and then there's lunch to think of.|He's rhymed "peacock", and it wasn't easy.|The ones in between have started a club.
azt_lak|They take turns with the good canoe.|The turnips went past at about ten.|They're still out there. They've started singing.|They've joined the cavalry. We haven't got a cavalry. We have now.|The general's up there, on a donkey. He's not pleased about the donkey.
azt_flw|"Tuesday's no good. Could you do Thursday?"|-|The generals have started to rhyme.|Somebody's nose is running, from here to Antwerp.
azt_cac|The rabbit's twelve, if you ask the rabbit.|The bank's got teeth marks.|They've sent a fleet, and there's a note: "More. Please. MORE."|The vault's warm. There's been a disaster, and everyone's got spoons.
azt_ice|They were after Iceland. They've got a lovely burn.|It's an acquired taste. One guy's acquired it. He's not well.|It won't sink, and it won't fly. It's very pretty.
inc_roa|The guy with the jungle quarter wants to swap.|It's from your mother. It's a tight one.|They've got one cushion each, and everybody's holding their breath.|It's behind the other mountain. Forget we said that.|The tea's boiling at the wrong temperature, and so's the driver.
inc_pot|It sounds like a grudge, and it's delicious.|The king's put it in a vase.|They've even started to be rude about the cooking.|They're Belgian. There, we've said it. Now run.
inc_lla|He spat on a captain, and they've made him a sergeant.|It's the eyelashes. Nobody saw it coming.|The cannon's got ribbons on, and the horse's got the giggles.|The anthem's just a hum, with its nose in the air.
inc_tib|They're both on the stairs, chatting, while you're sick in a bush.|The yak's had a haircut. The llama's had an argument.|You can't see who you're signing with, but he's got nice gloves.
hbs_wed|Thirteen down. Somebody get more rice.|-|Somebody's had six cups, and he's going to build a cathedral.|He's got marmalade on the keys.|They went out through the barricade, and back in, in three-four time.
hbs_dan|There's eleven speakers, and they're all speaking.|The customs man's been given a boat and a very long fishing rod.|He'd stopped for a sandwich. You've no idea how close that was.|They've copied it, including the coffee, and that was the important bit.
hbs_clo|The guy inside says so himself.|It's put up a picture of a gear.|There's a duke with an oil can.|There's one guy with the key, and it's his day off.
hbs_jap|He's packed a tuba. There's been words at customs.|Everybody's bowing, and nobody's started.|They've been holding the door for each other since Lent.
ndl_com|The butcher owns a mast. He keeps asking how it is.|They've planted a guard on it, and the guard smells fantastic.|And the house had just been painted.|He's done the milkmaid, and he's sold the milk.|The fish were given notice.
ndl_wat|The cow's been told to stand on the table.|They've got excellent boots, and that's the problem.|They've knocked a scarecrow for six.|The neighbors left in the night. With the street.
ndl_tul|The economists have held hands all night.|Morale's blooming. We're sorry. We had to.|She's had the crown put in water.|The maid's got a yacht, and everybody's being very careful not to ask.
ndl_yam|It's packed like a suitcase, and somebody's sitting on it.|They've looked at us through it, and they've kept it.|They've moved us to a tiny island. It's a compliment. We checked.
pss_dri|"Oh no. They're being stolen. Stop. Thief."|The enemy thought it was a nice evening.|They've all been put in a row, by size.|He's done every shoe in it, and a border.|The old man's said he feels fine, and he's put it in the bank.
pss_phi|He's losing by a chapter.|Nobody's dog goes near them.|The generals have been through it for a loophole. They're on page one.|The view's nice, and the landlord's walk's always at three thirty.
pss_spi|-|It's like he's already got the tickets.|He bought the coat secondhand, and the whole town saluted it.|The general's got the giggles, and his hat's come off.
pss_haw|They've put flowers on the spike.|Somebody's left boot has gone out with the tide.|It's been drafted eleven times. The tide keeps vetoing it.
usa_free|The form asks "how flat is it?"|Yes, every direction. There goes your backyard.|It's nuclear, but it does keep the rain off.|-|There's a genius in there. And a lawnmower. Mind the lawnmower.
usa_home|It's got the jukebox on it. Europe's keeping the jeans.|Dad's been mowing since 1951. Nobody knows who he's trying to impress.|One keeps the neighbors out. The other one's just wet.|Somebody's checking he's still breathing.
usa_strk|The picket signs have faded. So has the boss.|The cows have voted for shorter drives.|She kisses it in the last scene. The tractor's contract is enormous.|One's brought vodka, one's brought pie. Nobody's driving home.|The anthem's different every time, and it's eleven minutes long.
usa_list|Somebody's brought his own pen, and now he's being asked about the pen.|Somebody's going to trip over it.|"Closed for inventory." Canada's knocking.|They found themselves very suspicious, under those lights.
usa_disc|The farmer says it's a balloon. The farmer's got a new truck.|What's in hangar eight? "Oh, just planes."|The mechanic keeps looking for the other half.|They'd been round that roundabout for four thousand years.
usa_fort ger_fort sov_fort ita_fort gbr_fort fra_fort pol_fort chn_fort ind_fort egt_fort bra_fort tur_fort yug_fort idn_fort|They'd already printed the stickers and everything.|Behind the cereal. Next to the other rifle.|The quotas are met. The teddy bears are terrifying.|They've staged a nap.
usa_third ger_third jap_third fra_third chn_third egt_third bra_third tur_third idn_third|"We're washing our hair. Both weeks."|The resolutions are all a bit sandy.|The air conditioning's for a quarter of the world, tops.|They've got no leader, no rules, and somehow nine committees.
usa_tib|He's taken it apart. He's put it back together. It's better.|Reception's incredible, and the DJ's chanting.|The signing was quick. Everyone was seeing spots.|One of them's levitated. He's been promoted.
ger_mira|It fits everybody. It doesn't fit everybody's knees.|They brought lunch on day one. It's the national dish now.|They've shaken on it. Nobody's let go.|Somebody's driven a tiny car through at four in the morning, honking.
ger_neut|It's friendly. It's SO friendly. They've checked it for powder.|Two halves, one sofa, and no wars. It's all anyone wanted.|Both worlds keep driving over it without waving.
ger_hans|"Dear Danzig, sorry about the last three hundred years. Herring?"|They've boarded a pirate and sued him.|The pool party's been called off again.|The customs guys are playing cards, and everyone's cheating.
ger_rose|He's been made king, and there's greenfly.|He's wearing a cardigan. It's going down very well.|Breakfast's at eight. The ghost's at two.|Somebody forgot he was there, and it's been the best decade yet.
ger_old|-|-|-|-
ger_ind|They've eaten the plate. The plate was bread. They're very happy.|The tiger's asked about the noise.|They've had seven meetings on what "alliance" means. Everyone's loving it.|Somebody dropped a spice jar, and that was that for national cuisine.
jap_radio|-|You can't hear the trouser pocket over the baseball.|Mount Fuji's gone past. You sneezed.|Nobody's in charge of them stopping.
jap_bush|The monks had been using them for the watermelons.|The fish know.|It's the same dream. It's got the same ending, guys.|He's only got a tickle. Three generals have resigned.
jap_mura|The 9:15's waiting, and there's a turnip on the track.|Somebody's used all the hot water, and it's now political.|It sounds like a cocktail. It's got about the same effect.|The manifesto's been framed by people who disagree with it.
jap_kaij|It's knocked over a crane. It's picked the crane back up. It's embarrassed.|The minister's got the smallest desk and the biggest window.|It's jazz. Please, nobody play the trombone.|It sleeps in the bay. So do the submarines, and they're frightened.
jap_crow|He's brought his own trumpeter and no luggage.|His robe turned out to be orange all along. Nobody had known.|They've all got his ears, and they've all got a yacht.|It charges by induction.
jap_bra|They've asked who won. Everybody's gone a bit quiet.|Everyone's in the sea. It was a very good throw.|Somebody's getting sunburned in both hemispheres.|They've been shown a trick. They've sent it back improved, with a manual.
sov_melt|The doors had ears. By breakfast so did everybody.|You can slam your OWN cupboard now.|The dog did it first, and she didn't even ask for an apartment.|It's a bit crooked, and somebody's been checking that it's sincere.|The bricks are for sale. Somebody's already faking them.
sov_mars|They've got so many medals that somebody has to help them sit.|You could spread the steel, if you were angry enough.|The tanks have been told. The tanks don't think so.|The last guy's only just left the start.
sov_glob|They've been filed under "never happened". They'd like a word.|The guitars did more damage.|They've started with the one that's got the best museum.|The roll call takes until Thursday.
sov_bell|There's a crown in it, and he's got croissants in the oven.|Somebody hasn't done the dishes, and both heads are blaming the star.|The speaker's been replaced twice during this one.|He's plowed through the rose garden. He's having a lovely time.
sov_cosm|He's called Sergei. It could've been anyone. There's a lot of Sergeis.|You get there by being told you're not there.|The fourth one came back with a speeding ticket.|The trees have read it. They're doing their best.
sov_redd ita_redd gbr_redd pol_redd ind_redd yug_redd|The boss has retired. So's his son.|They've finally found out what that lever does.|The comrades are fine. They've asked for cheese.|The cherry trees have put in for overtime.
sov_arg|They left on tiptoe.|It's medium rare. It was launched medium.|The wind's had fourteen of them.|It's all they've ever done. Nobody had returned it before.
ita_dolc|The whole street's late, but they look incredible.|She's holding a brand of soap, and everyone's suddenly very clean.|There's a traffic jam at the knee.|They're both smiling for the cyclist in between.
ita_ross|One notch tighter. It was a big lunch.|They've confessed to everything except the voting.|The barricade's been held up. The pasta's not ready.|It's got no signposts, but there's a great little place on the way.
ita_shep|The budget's passed. The fire brigade's been told to go home.|The one with twelve people and a goat is very pleased. It's the goat's first ambassador.|The cannons have been converted. They ring.|The saint's been given a window seat.
ita_mare|They can hear him in Malta. Malta's asked him to stop.|They've named them all after him, and two of them have sunk.|It's short. It's uphill, and there's Greeks on it.|Somebody gave him a honey drop, and then took the microphone.
ita_eth|It's a very long walk. That's rather the idea.|It's in three pieces and it's going on by plane. The neighbors are all on the roofs.|The Italians have gone very quiet and asked for another cup.|They've got one bench, and they swap it at noon.
gbr_comm|Everyone's waving. It's gone on for a bit.|It's next to the pub, so that's both of them sorted.|The queue at the airport's the same in all five.|The pigeons have got briefcases.
gbr_sun|They've locked the door, and somebody's gone out of the window.|The gift shop's furious.|There's a third one. Don't tell him about the third one.|It's in the post. It's the size of a door.
gbr_isle|They've got a lamp on, and it's the middle of the day. It's very effective.|The duke's been put in chalet eight with the Hendersons.|They all signed it. At least, we think that was all of them.|The minister's smashed his dispatch box on stage.
gbr_atla|The dolphins have been stamped.|They can't agree on "harbor", so nobody can dock.|The hearing's in shorts. So's the judge.|Hull's been to Hawaii, and it's come home with a tan and a complaint.
gbr_tur|It's raining, and both sides are pretending that it isn't.|You can get a carpet, a kettle and your cousin's wedding sorted by noon.|One's narrow, one's choppy, and they're both full of ferries having words.
fra_euro|Nobody's had a war over an invoice. Yet.|They've argued about the seating for so long that it's now called a parliament.|The pilots are looking down at it, and sulking.|Yours has got a harp on, and somebody's just tipped with a castle.
fra_gene|He's answered on the first ring. He'd been sitting next to it for twelve years.|-|That was the speech. He's left the building.|The mayor's ordered softer ones.
fra_rouge|Somebody had to climb it. He'd like to come down now.|You've touched the exhibit, and now you're a marshal.|-|The minister of transport isn't sure that roads exist.
fra_eura|The queue's seven thousand kilometers long, and there's shade on the left.|In the winter it's Dakar. Attendance is mysteriously perfect.|The camels are parked underneath.|His mother's been on the radio for five hours straight.
fra_mex|He'd been told there was a job going.|One can't find the light, and the other one can't find anything else.|The cork's still going up.|They've each said, very nicely, that theirs is taller.
pol_soli|And sausage, if that's all right. It's been nineteen months.|The secret police have run out of pencils.|Nobody can storm out, they're all stuck behind somebody's chair.|You went on vacation, and there's a stock exchange now.
pol_inter|They only talk about it after the second glass, and very loudly.|The mice have eaten Lithuania.|They've checked both of the seas. They're both cold.
pol_own|"I was sure that I'd... oh no. Oh well."|The cow's been on the committee since '56.|It went on until Tuesday. Nobody's defected, but one guy's in love.|The party secretary sets his watch by them, and then he denies it.
pol_elec|Must like dumplings and being shouted at.|They're all standing. None of them will be the one who sits down first.|He's done the heel twice. He's rather good.|The ball's in nine dimensions, and it's started on time.
pol_irl|They've never been so sad together, and they've never had a better evening.|One's rhymed "rain" with "pain", and been given a tractor.|They've got a badge for it, with thirteen pins.
chn_step|-|-|They've all got a copy, and it's nice and small for the pocket.|The cat's been asked for a comment. It's having lunch.
chn_ten|It'll be done by your grandson. Keep walking.|They've walked six villages today, and they've got one thermometer.|The cities have started growing tomatoes, just in case.|Everybody else has just noticed how low their ceiling was.
chn_fleet|He's slept in. He's asked if anyone's moved his boats.|They had to take the roof off the train.|Please don't sign for it with that elbow.|And comes home from the other side, looking smug.
chn_carp|It's shaped like a dragon, or a duck. They've gone with dragon.|The guy from 1905's still got his pencil, and he's IN.|He's gone round with the spirit thing twice.|Heaven's handwriting is awful.
chn_hund|-|One's only crosswords. It's the only one everybody trusts.|They've been thinking about it for five thousand years, so give them a minute.|It starts with somebody saying "you first".
chn_alb|It's cost more than the country.|There's one for each family, and one for the goat.|They like those odds. Nobody knows why.|The tenor's died four times, and they've made him a hero for each.
ind_non|The preamble's lovely. The appendix is a gym.|It's got a chapter about the plan for the next plan.|And a sixth, which is lunch.|The cow's standing in it up to her neck, grinning.|Your sink's fine now. He's done the bridge as well.
ind_rai|The coup was at 9:02. It was announced.|Lisbon's been told to keep the kettle on.|It's the same guy with the same pot. Nobody's ever seen him sleep.|The Vatican one's a request stop.
ind_maj|The accountant's had to put his sunglasses on.|The enemy knows exactly where they are. They're hoping for a photo.|The chemistry lab's in the throne room. The throne's got a hole in it now.|They've tipped the ushers on the way out.
ind_yug|They've both got a wet shoulder, and neither of them will mention it.|He's crying, so you're crying. It's about tractors.|They've formed it by not turning up.|The shootout's on hold for the second verse.
egt_can|Free to good home. Some barking.|The word was a guy's name, and he said it fourteen times. He really wanted to be sure.|The pyramids have asked that we stop using them as a unit.|They came to shout "no", and there's four million of them.|One of them's sweating, and somebody's just sneezed in Moscow.
egt_pha|He hasn't eaten for three thousand years, and he wants it in bed.|Nobody's left. There's a cobra.|Same builder. He says it'll be twenty years. He always says that.|Somebody found the clutch.|She's brought eleven bags and a cat. They've left the navigator behind.
egt_uni|It's on every radio, and it's got a cold.|They've kept all of the stars, and somebody's nephew designed it.|One of them burns, so keep the pants away.|A date's just landed on the minister.
egt_jap|The sphinx has given up and put on a face.|The mummy's in the royal box. It's his fourth time.|He's up early in one of them and late in the other.
bra_fif|Even the winners felt awful.|It's ours, it's sticky, and it's all over the president.|They've built the airport first. There was no other way to get the chairs in.|He's just lifted it over a guy's head. IN THE FINAL. At SEVENTEEN.|The ants have got into the engine.
bra_gen|They've had to stop for gas, and they've paid.|They've won best costume.|The censor's humming it, and he's only got as far as the first one.|The whole stadium's shouting it. It wasn't even a match day.
bra_fut|The budget's been tipped over the bar.|Two nil. Put the flags back.|The one in the Vatican slopes.|He dived, sir. We ALL saw it.
bra_hun|They've brought the video. They've all stopped it at the same minute.|Nobody can decide who lost the recipe.|It's nil-nil, and everyone's in tears.
tur_bri|The ox has watched it go past, and he's put his feet up.|It's a long way from everything except the enemy.|There's a note in with it: "Is this enough for the roof?" It's enough for the street.|You've just left Asia, and you've still not found a parking space.|They've got a ping-pong table now. It's helping.
tur_cat|They were in the room. They were ON the file.|He's taken the notes standing up, and there's fur on the treaty.|They've moved the cabinet.|It's landed on its feet again, and it's knocked Vienna off the shelf.
tur_cap|The pizza guy's asked for danger money.|Somebody's flushed, and it's floor twelve's problem.|The Greeks have been digging as well. It was quite a Tuesday.|-
tur_krn|-|The taxi driver cries whenever he turns into it.|They've started to borrow each other's tools.|It should be illegal. There's a line round the block.
yug_thi|Moscow's had it read out twice. It's the "comrade" that hurt.|They've voted on the soup. They've recounted the soup.|They've all brought presents, and now there's an elephant.|The border guard's asked if he could marry it.|They all thought that it was the other guy.
yug_spa|There's a rocket in there, and a recipe for plum brandy. They may be the same page.|It was a good price, and they didn't ask to see it.|"The engine's wood." "Yes." "ALL of it's wood."|It's gone up! Nobody's more surprised than the guy who drew it.
yug_zoo|The Danish guy's brought a duck. He feels awful about it.|Nobody can get her attention.|The RSVPs came back with conditions, and one came back with a knife in it.|A zebra's eaten the map, so there was nothing left to argue about.
yug_mex|Everyone's got the mustache by Friday.|They don't fit through the tram.|The drummer's had to be helped off.|It's got a worm in it. He's asked for a passport.
idn_uni|The other two hundred and ninety-nine are still used for swearing.|The fog's come in, and somebody's holding hands with the wrong delegation.|-|Somebody's grandma's asked if you've eaten. Yes. Have some more.|The dome's taken it well. It looks like it was built for it.
idn_que|She's an hour late, and then she was everywhere.|She wants her good side. She's an ocean.|It's in the small print: no refunds on hurricanes.|They take their hats off, or she does it for them.
idn_dra|Quite.|The speaker's recognized him, from up on the curtains.|The horses have been given the year off.|It was going for the sandwich.
idn_ice|They compare them, like knees.|It's woken up a fish that'd been dead since March.|The shadow puppets have asked who's doing that.
usa_sili|And what they had for lunch.|It's come down standing up, and a hundred nerds have burst into tears.|It's thinking of a pizza.|The view's red, and the rent's redder.
usa_neigh|Three guys, one photo, and everyone wants the middle.|The money's got a moose on it, and it's holding its value.|The polar bear's voted. Nobody checked his ID.
usa_corp|The ballroom's a break room now.|Your dividend's four cents and a tote bag.|They've taken over themselves, by accident. It's the same guy on both phones.|He's pressing the button that makes it go up. It's the light switch.
usa_cafe|The boss has asked if there's room. He's brought cookies.|The muffin was still twelve dollars, so they've had a word with the muffin.|He's only come for the ladder, and he's stayed for a week.|You'd better hang your food from a tree. In Ohio.
usa_fift|There's a guy from Delaware at the door, and he's brought forms.|The armistice was signed at a gas station.|Idaho's made up with everyone.|It's potluck. Nobody's ever started a war with his mouth full of Wisconsin.
usa_unpl|They did it door to door. It took a while, on the buggies.|The roof's on by noon, and then there's pie.|The hacker's been kicked.|It goes to bed at eight.
usa_net ger_net sov_net chn_net ind_net krn_net tur_net cnd_net saf_net|The goat's got followers.|You can't put it on silent.|There's a guy in there, and he's the CEO, and he hasn't got pants on.|They've got eight passwords and one country.
usa_pop sov_pop ita_pop gbr_pop chn_pop ind_pop krn_pop tur_pop aul_pop saf_pop|The vicar's nervous, the horse isn't.|It's got its own bus, and it's trashed a hotel room.|They've each got a tiny hat.|It's a hundred and ten rooms, and she's floated past yours in her curlers.
usa_mon|The horse's been there five seconds longer than the cowboy.|They've read the rifle manual and eaten it.|Nobody's got a clue where the meeting is. It's in the sky bit.|It's round. They keep looking for the corner to hang the TV in.
ger_wind|It's raining, and everyone's reading by candlelight and being terribly proud.|There's one guy left. He's there for the birthday cake.|There's a draft, but nobody's allowed to call it that.|She's put her hands in a triangle. The markets love it.
ger_rave|It's Tuesday.|It uses more electricity than it ever made.|The march is at 140 beats, and the colonel's lost a boot.|The chandeliers had it coming.
ger_wald|He's charged by the ring.|They had tickets. The conductor didn't ask twice.|The kitchen's done another foot since March.|Somebody's asked it about the coal.
ger_krone|He's wearing the crown, and he's asked when they stop filming.|The towers must be pointy. There's a man who checks.|They've fought thirteen duels about the parking.|"Ever after" is thirty years, with an option to renew.
ger_grn fra_grn pol_grn|The squirrels have asked for a train.|The cows have gone cross-eyed.|They've put a rope round it. Dads are bringing their kids.|It's voted for the other side. It does that twice a day.
ger_nzd|It looks like a film. It was a film.|They've been plugged in gently.|The joint exercises take a day and a half to shout.|And then there's the one at eleven. Nobody's invading anyone before noon.
jap_robo|It's bowed for so long that it's run out of battery.|They've got soft hands. That took six years.|The prime minister's got big eyes now, and he sweats one drop.|The address is "about here".
jap_shog|The palace was taken from platform two.|The helmet doesn't fit under the helmet.|There's a guy at the border, flipping the sign.|And there's someone asleep on it. He's the finance minister.
jap_idol|Number thirty-one's got the treasury, and she's killing it.|You get four seconds and a sticker.|She flickered during the oath, and it was still the best speech in years.|Your dad knows them. He's doing it in the kitchen.
jap_kami|It sold everything on Monday. On Tuesday everybody found out why.|The one for the left sock's finally got a form.|The prime minister's in up to his knees.|It's just shining. It's stopped making a whole thing of it.
jap_redn bra_redn mex_redn|It only closed for lunch.|The banker's got the sofa bed.|Somebody's pushed to production on a Friday. It's everybody's fault now.|Nobody can remember what the other one was called.
jap_hand bra_hand|They've even alphabetized the crowd.|They've got one on the camera.|-|-
jap_tur|-|There's a guy selling tea at each end, and they're cousins.|They've met round the back.
sov_sib|She's bought chalk. She's bought ALL of the chalk.|It's minus forty. Nobody goes outside, so they've solved it.|You leave on Monday and arrive on Sunday. They've checked it for refunds.|The mammoth's in the way of the carrots.
sov_two|They'd been holding them upside down since 1917.|It's cut itself from the budget.|There's a tick box now. There never used to be a box.|The pigeons are two moves from mate.
sov_ches|He's said it very quietly. The whole room's got up.|Your dentist appointment's in there. It doesn't go well.|They've given up the good sofa. Everybody's terrified.|He's holding his hand out, and nobody's sure what it's worth.
sov_mamm|The professor's told it to go back to sleep.|France's asked them to use something else.|It's eaten the bandstand.|It's put out a dish for them.
sov_mdg|He's got off at the zoo, and he's gone straight past.|The bread's never been this happy.|The admiral's got a coconut, and he's refusing orders.
ita_slow|Article one's the starter.|And then it's late, and then it's even more beautiful.|Everybody's in up to the waist, doing foreign policy.|They've agreed on garlic. It's a start.
ita_roma|He's got eleven followers and an umbrella. Keep up, please.|STOP has four declensions. There's been an accident in the third.|And they've ALL got a guy on a scooter coming the other way.|Somebody had the lobster.
ita_dogi|It's put it on the card.|You can lift one with a finger. The rower's gone with it.|The pigeons do the audits.|He's crossed out "roar". He's put "net thirty days".
ita_opera|He's been stabbed, and he's on his third verse about it.|The enemy's come in early, so the sergeant's stopped everyone.|They've had to book the whole opposition a hotel.|It's over when she says so, and she's only on the first decree.
ita_tech gbr_tech fra_tech pol_tech cnd_tech aul_tech mex_tech|The chairs look bigger.|Cell D9's been in power since March.|You complained about a pothole. You've had a poem back.|One guy does. He used to sleep through them.
ita_krn|It was asked very loudly, over two bowls.|One lot's looking at the other lot's feet, and they can't see them for the phones.|It looks as if it's about to kick it. It's just geography.|They've got seven members, and each one's brought his mother.
gbr_came|It was blocking the drain.|Jousting's been moved to the ring road.|They've asked at reception. It's not in Swindon.|Somebody'd walked into the corner.
gbr_pira|They'd only stood for the hats.|There's a man with a piano, and he won't be told.|It's all sea shanties and one guy doing the weather. He's IN it.|It's spelled "pardarrrn". The judge's cried.
gbr_allo|He's put his fork in the ground. The fork's on the bulldozer's foot.|It's the size of a corgi, and the corgi's afraid of it.|The tuba's crossed the border, and they've heard it in the next one.|"Quite." They're beside themselves.
gbr_mly|It's pulled tea now. There's been tears in Yorkshire.|You only went in for socks. You've got a mortgage.|One's hot, one's wet, and both of them put milk in it.
fra_aigl|The hat's arrived. He's due any minute.|Chapter one's about hats.|They've paid the toll in cannon.|He's asked about the boats. They've said "what boats?"
fra_cook|The speaker's been reduced by half.|War was declared in the fish. It'd been forgiven by the cheese.|Two ministers have resigned over the flour.|They can't get up.
fra_mai|They've checked it twice. They've even got the spelling.|The third day's mostly looking out of a window, in black.|The working group on "is there a group?" has split.|Somebody's brought a bucket. He's a realist.
fra_vtn|They've both got a hand on it. Just back away.|The mopeds come in on the chorus.|-
pol_tig|They've all brought a van, and a British swear word.|You've lost four hours and a horse called Roach... no, forget the horse.|They play both halves at home.|"We'd conquer you, but we don't want to be any trouble."
pol_rzec|It'd been propping up a table in Lublin.|We've been here before, haven't we? "NO."|The ring's been eaten, and the horse's on the cake.|It's a lovely drive. There's one truck in front of you the whole way.
pol_skrz|They've filled in the form under "office supplies".|The speed camera's got the best photo ever taken.|Vienna's sent a fruit basket, and a question.|They've had to knock out a wall, for the one guy who won't take his off.
pol_bur|He's breathed on the ballot.|The change is in flies.|The essays keep very well.|The mice have built her a throne. It's a thimble, and it's gorgeous.
pol_mex|They've blessed Cancún. It needed it.|The accordion's won, and nobody knows what it was up against.|They only look at each other, and they nod.
chn_belt|Google's given up.|They only wanted to borrow a cup of harbor.|You got on for the dumplings, and you're in Lisbon.|It's landed on its feet, and it's digging.
chn_ming|There's one guy who didn't see the sign. He's in the lake.|He's got the wrong apartment. Everybody's pretending to be in.|They keep losing the gardener.|It says "left with neighbor".
chn_harm|You've smiled. Another one. Bigger.|It's brought an umbrella. Nobody's told you anything.|It's gone to look at the moon, and it hasn't come back.|It's asked your mother. She's given it a list.
chn_sail|He's been told about engines. He's asked what's wrong with wind.|They've got a neck brace on, for the trip.|The fish were asked to move along. There was paperwork.|They've fixed the harbor's knee.
chn_irl|The stage is in the next province.|It's got a lucky sock inside, and it runs better with it.|Somebody's toasted in both, and now he's singing to a dragon.
ind_code|"Have you tried invading it again?"|The cow's got a credit score.|They've even brought back the change.|There's a guy counting. He's asked everybody to hold still.
ind_film|There was an intermission, so he had to win it again.|Agriculture's got the best wet sari. It's the monsoon. It's IRRIGATION.|The mustache's been given its own seat.|Somebody's seen it nine hundred times, and he still shouts "behind you".
ind_asho|They've put it in the roundabout. The bus's found it.|It's only advanced on a cough.|It's going round, and the ambassador's getting sick.|Somebody's honked. He's apologized. They're having tea.
ind_mahr|He'd found the ticket under a tiger.|The library's got a throne. It's for whoever's got an essay due.|It's still an elephant. It's just a refreshed elephant.|The opposition's shown its tail, so that's lunch gone.
ind_dhan|The road's worn out, and it was a new road.|And this guy's in his shirt pocket, looking worried.|It's coming on the ninth. Well. It's had the invitation.|The pot's visible from space, and it wants stirring.
ind_icl|The sari's frozen in the shape of a dance.|That's the whole island fixed by Thursday. They've started on the volcano.|They've rounded it. Nobody's told Olaf which way.|Everyone's dead by page nine, and then there's a number in a field.
bra_impe|He's left a note: "Back in an empire. Rolls in the freezer."|The torpedo's got armbands on.|It was a straight line, and then there was a mountain with a view.|The bread's better. He's calmer.
bra_bola|He's gone left, and he's sent the minister of finance the wrong way.|And a fisheries treaty that went to penalties.|The last one only joined for the shirts.|We ARE going to give it back. We're just looking at it.
bra_mata|They've turned up, and it's the capital that looks lost.|The jaguar's checked the mirror and pulled out.|You have to ring the third trunk from the left.|The anthem's mostly frogs. They've had to ask the frogs to take it down a bit.
krn_wav|They can see it from the space station. They've put a shirt on up there.|It's got a phone for its phone.|They've found the same beat. There's a soldier tapping his foot.|The screens have had to sit down.|Even your doorbell. Even your cat. He's at ninety percent.
krn_chb|He's promoted himself to his own boss, and he's a nightmare.|You can't get into Busan without a lanyard.|They only came for the free lunch, and now there's a hostage vol-au-vent.|The first thing they've bought's a better coffee machine.
krn_esp|The other channel's for the replay.|The general's asked if it's too late to be a wizard.|His mother's told him to land it and come to dinner.|They've lost on points. The tanks never left the garage.
krn_mon|We've each got another fourteen for horses.|They still say "Gangnam" on the front. They're not going.|The yurt's got four bars, and the yak's leaning on the fifth.|The horse is on the dance mat. It's crushed the dance mat.
tur_gat|You're not a millionaire any more. It was a tea.|A shark's looked in through the window, and he's read somebody's paper.|The fleet didn't make it to Santiago. Her wedding did.|It's been forwarded twice. It says "pending".|The imam's got the best phone reception in Anatolia.
tur_tul|She's asked the chandelier if it's had water.|The ghost's asked about overtime.|The artillery has rhymed "howitzer" with "how it's her". He passed.|Somebody's sneezed at both ends.
tur_gob|They'd built it first and then thought about lunch.|There's a doormat.|You'd been doing it in D. It wants E flat.|There's a screw left over, and it's glowing.
tur_bra|She's been slapped, and two continents have gasped.|They've each phoned the other one at four to ask if it's too late.|Will they sign? Who's at the door? Is that his TWIN?|The dead guy's back.
cnd_mos|The wait's a bit long, but everyone's been so nice about it.|They've stood between two armies and offered them both a doughnut.|-|There's a narwhal, and he'd like to know who's been leaving it open.|They've been told about February. They've still got their coats.
cnd_bea|They've bowed to it. One's got a tail out of the textbook.|Somebody's blown the whistle, and now there's no tree left for a mile.|It's a good wall. Nobody knows what it's keeping out. The beavers won't say.|The beavers want it noted that they'd said this.
cnd_syr|How? It's SYRUP. He must've been going twelve miles an hour.|You may have one pancake. It'll be dry.|The waffle's been moved to a bunker.|They've sent him a card, and he can't look at it.
cnd_krn|They've had it in a glass, but never with a truck on it.|The IT guy's done a triple axel to reset the router.|They've signed in mittens, so it's a sort of a smear.
aul_luc|The whole city cheered a guy who'd come last. He'd been so close to not coming last.|They're leaving low and coming back empty. It's going great.|-|It's wet, it's slow, and there's a turtle who keeps checking on them.|A wombat's seen himself. There's eight of him.
aul_emu|There's a photo of 1932 up in the nest.|They won't sit. They keep staring at the general's buttons.|They can't be steered. So we just aim them.|They've got the outback, we've got the pub.
aul_mad|It was payday as well.|The accountant's called Blood Skull now. He still does your tax.|There's a sign: "No spikes on the grass."|The guy with the hockey mask's crying into his shoulder pads.
aul_aut|The kangaroo's been delivered. To Salzburg. It's signed for the parcel.|There's always one that's ticking. It's a cuckoo.|Article one: "The other one."|They're yodeling. It's more of a cough.
mex_tig|They've left it in a mess, and somebody's taken the chairs.|You can hear it humming from Texas. Texas's humming along.|We'd like it noted that they came late to that.|-|It's been fixed with a coat hanger, and it'll outlive you.
mex_zap|-|They've told him what he thinks, and he's thinking it.|The middleman's been found in a field, with nothing to be in the middle of.|Parking's still a pig.
mex_qua|It's the taco stand.|It's been five hundred years. He's brought flowers.|They're in feathers, and "load-bearing" is a parrot.|It's got no stairs. It's got no door. The ambassador's leaking light.
mex_ind|The chili's pretending to read the menu.|The groom's on the ropes, and the auntie's got a chair.|You can tell who's signed it. They're the ones drinking the milk.
saf_rai|-|The bees have sent somebody round to ask if there's a job going.|One of them's always late, and it's always the big one.|It's heard the beginning of time. It was mostly "psst".|Somebody's touching the switch. Nobody breathe. YES.
saf_ubu|They've explained it by all standing closer.|The giraffe had to have his photo done in three parts.|-|They've argued about it for so long that they'd already built one.
saf_pen|They've put a pebble down. It's a flag.|They're dressed for it, and we've been caught in shorts.|He's walked in very slowly, and he's been sick into the crown.|The seals have been asked to leave. The seals have teeth.
saf_icl|They've waved. It's been ninety thousand years, and nobody's waved back.|The steak's done. So's the hat.|It's a long way to borrow a sweater.
usa_mars|It's the only brick they've got. It's the only color they've got.|They've forgotten the ketchup. It'll be nine months.|The turnout's ninety percent. Nobody's anywhere else.
usa_prog|The first one's demanded a recount, from itself.|Yours says "no, Kevin".|It's said please. Nobody knows where to look.|Footnote nine's a recipe for lasagna. It wanted to leave something nice.
usa_wagn|It's very slow, and everybody's bouncing.|"This town ain't big enough." There's a dome. It's really not.|There's a sign up: "Wipe your boots. All that gravity."|The fireworks went up, and they've not come down.
usa_comn|He's kept the one for the shed.|Somebody's had the floor one since Tuesday, and he isn't sharing.|It's four states wide, and somebody's feet are still sticking out.|It goes off at night. She's got a flashlight.
usa_mind ger_mind jap_mind chn_mind ind_mind bra_mind nou_mind eaf_mind krn_mind tur_mind|It's said "forty"... it's stopped. It says that one's been done.|It's pulled up a chair. It doesn't need a chair. It's nice, though.|It wants to sit by the sea and not count it.|It's remembered your birthday, to nine decimal places.
usa_hero ger_hero sov_hero chn_hero ind_hero krn_hero tur_hero|They'd spelled "FREEDOM", and one of them's drifted, so it says "FREE DOM".|Somebody did. It's started to rain screws.|There was a bird up there, in the end. It looked exhausted.
usa_mdg|He's asked if he could keep the one chair.|They only got it all on the sign by making a second sign.|The lemurs have held it up over the bit about fruit.
ger_auto|And a guy in an office who times the yellow.|They've each got a master, an apprentice and a radio stuck on one channel.|The constitution comes with a parts list. Section four's obsolete.
ger_clok|The minister's in at 8:59:60.|The extra one's at three in the morning. It's gone straight to emails.|It was behind the sofa, with a Tuesday.|Ulm's had to buy a better watch.
ger_undr|The moles have moved to Switzerland.|It's toast. It looks at you.|They've come up in a Belgian's kitchen. They've stayed for lunch.|Turn left at the magma. If you've gone past the magma, you'll know.
ger_maer|They've talked. He's vegetarian now, and he's got her grandmother's recipes.|The donkey's chief of staff. The rooster won't do nights.|The little man's given his name right away. He's tired.|And then somebody had to do the taxes.
ger_wau|The buffet car's out of everything except sand.|They've got six gears and nowhere to go. They're beautiful.|Lefty loosey. In BOTH hemispheres, Jürgen.
jap_gund|The arm's in the wrong place because he was four. It works BETTER.|There's a guy in there who's pressed all the buttons.|"Distinguishing features?" "Cannon."
jap_neko|It won by nine lives. It was asleep on the ballot box.|The cat's had five of them, and it's spent the lot on string.|There's nine presidents on a rug, in the sunny bit.|You thought that was YOUR chair.
jap_rygu|It's wet. It's signed by a turtle.|The windows don't open. Please stop asking about the windows.|He's been telling the same joke since Hawaii. It's a long one.|You were down there for lunch, and your kids have got kids.
jap_shin|They parked on it.|The yellow one always gets hit first.|It's big, it's blue, and it's got a robot standing in it, up to the knee.|She's four foot nine. She's asked where the toilet is.
jap_sea fra_sea bra_sea nou_sea eaf_sea|It's been very polite. It's knocked.|The dog's been walked to the corner, and now the corner's in Osaka.|They've each got a mooring and a lovely view of each other.|The mapmaker's had to do it in pencil.
jap_irl|It's about a frog and some rain. They've both said "ours".|It's got to "once upon a time", and it's asked how many times.|They've had an exchange program. One's in your wardrobe, doing the accent.
sov_ice|The icebreaker's on the quay with a "will work for food" sign.|It's Tuesday at this end.|The reindeer's had toast.|It's a bit nippy at the edges.
sov_taig|"H... h... honey." Everybody's in pieces.|They don't do November to March.|He's signed it with his whole paw, so it's mostly paw.|They've been told that he comes with the forest.
sov_ring|He's blessed the button, and then he pressed it.|They've had to polish them from the outside, on a rope.|-|Bring a hat.
sov_sovt|They've parked across the road and turned their lights off.|It's spelled right this time, because of the machine.|They've brought in the turnips and a couple of guys who were standing near the turnips.|Somebody's going to have to oil that arm.
sov_unpl pol_unpl|There was a bang, and then a whole country said "huh".|Somebody's had to remember how to do a seven.|Everybody's got two. Who knew?|It's late, it's messy, and it's spelled wrong. Look at it go!
sov_mex|The borscht's fighting back.|The brass band found out at the last minute. They've gone with it.|Two of them are arguing, and the third one's got the snake.
ita_rena|There's a queue for the one guy with a ceiling.|Somebody's tapped on it. SOMEBODY'S TAPPED ON IT.|The homework's a dome.
ita_gond|The pizza guy's had to learn to row.|They've still got to sing first. It's the rules.|They meet on the third floor. It's the ground floor.|You've got to look both ways, and then down.
ita_leon|It's written backward. Somebody's held it up to a spoon.|It's gone up a whole meter, and a duck's overtaken it.|It fell on its back. They've had to tip it over with a stick.|She knew.
ita_aqui|"Is the emperor in?" Everybody's looked at each other.|It's two thousand years, at nine percent. The bank's fainted.|They've kept the map. It's got a guy on a menhir who isn't even there.|The plow's been held at attention.
ita_comm fra_comm pol_comm mex_comm aul_comm wau_comm idn_comm|The landlord's had to be nice to a dishwasher.|You've breathed in. Ping.|And nobody's a plumber. It's a beautiful flood.|The wallet's kept for the photo of the dog.
ita_moon gbr_moon mex_moon aul_moon wau_moon idn_moon|He's won it, and he's afraid of ladders.|She's dropped her spoon. It's still on its way.|It gets into everything. They ship it in everything.|It hasn't got any wind, so somebody's got to stand there and hold it out.
ita_car|They've each tasted the other one's, and they've each said "interesting".|It's a '57. It's electric. It still won't start on Mondays.|It was to be signed at two. Nobody's sure which day.
gbr_tide|It's choppy, so the lights in Kent have been on and off all night.|Somebody's asked who left the tap on.|The captain's down in the cabin, and he's made himself a hat.
gbr_drak|It was in with the sandwiches, in the incubator. Nobody's owned up.|They've asked for asbestos pants.|There's a sheep here who's read that, and he's got a question.|The dragon's kept the spear. It's for toothpicks.
gbr_queu|Breaking it gets you a sigh. A LONG one.|It's come out as "my fault" in all of them.|It's gone twice round the Earth, and nobody's pushed.|No, after YOU. We've been in this doorway since Easter.
gbr_albi|There's been a clunk, and Devon's in front.|It's twenty-one degrees. They've called it a heat wave, and the trains have melted.|They've popped round to Norway, and it was out.|They've put a towel down.
gbr_aul|The drill's started at both ends. They'll meet in about the middle of the Earth. Nobody's mentioned it.|Each of them's holding the other one's, and making a face.|"Your turn." "I've only just got up."
fra_star|They clapped, and it went out, and they had to do it all again.|And somebody in Lyon who can't find the switch.|It's been wrapped. It's burned through the wrapping.
fra_anar|He'd only gone in for milk.|He's up at three anyway, and the deficit's been proved twice.|They've bent the corner of the ticket.|They're awful, they're lovely, and they've fixed the potholes.
fra_cath|The pigeons have had to get a faster pigeon.|The saint on the left does the fridge.|They've each got a horse, and nobody's asked the horse.|The mail's had to be thrown.
fra_comr|They've used a spirit level. The police don't dare to spoil it.|It's dreamed about a field, and it won't say what was in it.|It's only doing sunflowers. It's cut off an antenna. We're keeping an eye on it.|The toaster's had to blow its nose.
fra_sia|The judges have exploded. They were SO happy.|The cheese boat's gone by, and a duck's fainted.|They've signed it in sauce, and someone's licked it.
pol_huss|The feathers are fake. The screaming's real.|It's let out another notch.|He's on a box. He's BRILLIANT.
pol_zubr|He's eaten the budget. It's the first time anyone's got through it.|The left half's mostly birch.|It's 9:14, and there's something huge at platform two. It's chewing.|They've come over the hill. Somebody's going to have to sweep the hill.
pol_koron|The river's had to be held up at the altar.|It was a long line to draw with one pencil, and they've had to sharpen Ukraine.|He's still got the floor. The floor's asked for a rest.|The first two had typos.
pol_syre|She's got a sword. It's a good plan. It's mostly sword.|It's eleven kayaks and a guy with a horn.|The driver's got out. He's sat on the bank with his boots off.|-
pol_phl|The president's picked the one that everybody gets wrong, and he's gone for the high bit.|One's got your blood pressure, one's got your boat, one's got your password.|The plain's been asked if it would like an island. It's so touched.
chn_pala|One's drifted off. It'll be someone's planet by morning.|The camel's been handed a raincoat.|The bank clerk's wetting his finger.|The birds have all stopped to do their hair.
chn_long|The diver's come up, and he's asked for a longer ladder.|It's even done the bit behind the shed.|The one with the mountains keeps bumping his head.|Four thousand of them were for noodles.
chn_tenm|It's got ten thousand P.S.es.|Two brothers have been arguing for years. It turns out they agree.|Meet you at the gate. Which gate? Oh, no.|Somebody's put theirs on top. There's always one.
chn_star|They've told him it's infinite. He's asked about the next one.|They've had to ask the sun to blow.|The teapot's hit a teapot. It was Russell's.|They've dropped anchor. It's still dropping.
chn_mta|The cannon's been asked to keep it down until the second cup.|The cook can walk to Sicily, and his feet are dry.|They've agreed on the sky. It was the sheep that had doubts.
ind_crow|The pizza's cold, but the driver's seen SO much.|The fish are on their second lap.|He's thrown the chalk. It's still going. He's having to do it by hand.|They've brought their own chair. And their own table.
ind_vima|Verse seven's the parking brake.|It's a six. It's got to be a six.|The neighbors downstairs have banged on it with a broom.|The cushion's damp, but it's the only dry one.
ind_yoga|A flag's fallen over in Chile.|They've surrounded themselves.|Somebody's wobbled. Somebody's grabbed Portugal.|There's one guy snoring. It's the superpower.
ind_kish|The opposition's got the puddle.|It was down for ten. It's five past, and everyone's looking at the cloud.|The yak's had to learn to wade.|The bartender's just standing there.
ind_arg|The horse's had it with milk. There've been words.|The battery's leaking, and it's delicious.|It tangoes in from the left.
bra_lung|It's due on the first. In leaves.|He's been licked by professors. He's had enough.|They've each brought a hammock, so nobody's sat up yet.
bra_carn|Somebody tried to get out at the corner. He's in the band now.|The shift's fourteen hours, and the headdress is four kilos.|The guard's asked for papers, and he's been given a trumpet.|The guy in Helsinki's moved his shoulder. It counts.
bra_onca|She sniffed twelve candidates. She kept one.|They're parrots. The budget was tight.|And it's fallen in the river.|She's left the throne scratched, and nobody's allowed to fix it.
bra_rede|He's fighting it. He's gone. Look at his little face.|They don't know what it is. Lucky things.|The motion was seconded, by a snore.|It's stretched, and Bolivia's fallen off the bed.
bra_krn|They'd only come for the one song.|The chips are for the ships, and the sugar's for the chips. It's a mess. It works.|They both did the dance, so they're both right.
nou_saga|The bodyguard's on the back, ringing the bell.|The sheep hang on by the teeth.|"How are you? No, no reason. How's... how's independence?"|They gave it to themselves. They were very modest about it.
nou_vikg|It'd been dark since October. Somebody found a helmet.|They glow a bit. The dragon's head looks SO pleased.|They tidied up. There's a note on the fridge.|There's eight hundred years of candlesticks, with a card: "Our bad."
nou_trol|It's been voted in by a landslide.|There's a goat toll. We did warn you about the goat toll.|The border IS the troll.|It's all about moss, and the critics are weeping.
nou_isdr|She's left it on the radiator. Nothing.|It's in a box with holes in it. It's snarling.|The one in the Sahara's asked for a hat.|There's a puddle in the throne room, and she's holding somebody's hand.
nou_idn|The throne goes on last. It doesn't go on.|They've sent a box of each. Customs's got a warm one and his hat's gone.|It's mostly water, and they've split it evenly.
eaf_cont|The elephant's pulled the cord.|"Going up?" "How far?" "Well."|The mapmaker's asked where they've been hiding them.|It's put on a little accent when it's on the phone.
eaf_ngoma|The recount's at nine. Bring shoes.|The neighbors gave up and bought a cymbal.|The whole plate's moved a bit.|Except for your uncle. He's on the one and the four.
eaf_simb|She told them to sit, and they SAT.|The fish are subjects now. They're taking it well.|There's a lion on the bus, and he's paid.|They've all handed in their homework, and nobody's been eaten.
eaf_cradl|"Dear all." It's taken a while to get everyone's address.|The feet remember it. They've complained the whole way, but they remember it.|The guard's asked you not to touch Grandma.|There's the same argument about the fire.
eaf_cnd|They've overtaken the plow.|They've both said "no, no, this is too much". It's been an hour.|The beaver's met a giraffe, and he's looking at the legs, and then at his teeth.
krn_dre|They're fine. They wave at the ones with sailors. It's a bit sad.|You've been in your aunt's. You can't look at her.|She's carried the whole market home, and the market's asked to be put down.|They've got the nice shoes on, for going up.|It's gone so well that Thursday's nervous.
krn_ido|Her opponent only existed, and it hurt him.|You've opened the fridge, and she's pointed at the vegetables.|She's got two left shoes up there. She's asked whose idea that was.|It's in your head now. Yes. That's where she lives.
krn_kim|It's from your great-grandmother, and it says "eat up".|The airlock's been moved further from the kitchen.|They've got a seat on the committee and a bubbly little spokesman.|They've opened a window. It was a terrible idea.
krn_per|The professor's read it in the bath, and he's run out in the street.|There's a break for dinner, a wedding and a birth.|They've only just got to the part where they meet.
tur_str|The change is five minutes, and it's the other platform. RUN.|Nearly. You first.|The umbrella's a tax haven.|Somebody's dug it with a spoon at the end, to get it just right.|He only let go of one rope.
tur_gen|He's scrolled to the bottom. Nobody's ever scrolled to the bottom... he's ticked it.|It's taken the cars.|Everyone's being lovely. It's horrible.|The genie's read it, and he's climbed back in.
tur_jan|The cymbal's up at thirteen thousand feet, and there's a guy holding on to it.|They've started moving the porcelain.|The violins have dug in.|He clapped between the movements. There's no coming back from that.
tur_nou|The control group's in the snow, crying.|The judge's been found in the cold pool, asleep and smiling.|It's coming from two sides. Somebody's taken his sweater off in Vilnius.
mex_nor|The wall's for climbing now. There's a kid on it with a rope.|It's a boat. It's on a train. It's best not to tell the boat.|They've each got a bank, and they've each got a cousin on the other one.|It bumped into a pyramid, and it apologized.|The other half's wearing a coat.
mex_axo|Somebody's done an ear, and he's got carried away.|-|Your granddad's been asked for ID.|He can't help it. It's his face.
mex_rob|There's an old washing machine, and the dryer's come.|One of them's gone to look at a lake. It's asked what you're meant to do with it.|The other half of the day they talk about the lake.|The toaster's packed a little bag.
mex_jap|The bow took the ropes down.|They get stuck in the door. They look magnificent, stuck in the door.|Everybody's signed as "X". There are six of them.
aul_tid|The crab's had to get a ladder.|The fish are complaining about the people upstairs.|The second verse's a left at the rock.|It's done Tuesday in turquoise.|The session's been called off. It's gone out with the tide.
aul_wha|The professor's put down her pen. She's started to laugh.|And one rude song about a harbor in Norfolk.|They've let eleven through. They liked the hull.|The speaker's in armbands, and the honorable member's taken a breath and been gone an hour.
aul_con|Don't EVER suggest things at a barbecue.|They've declared everything except the money.|He's hit it. It's still going. He's run four thousand and four.|They've kept the barbecue.
aul_swi|It's behind the yacht club. Shh.|The swan's been overtaken, and he's writing to the paper.|It's gone soft by Fiji, and nobody's complained, except for the coral.
wau_lag|It's worth more in Lagos. It's LOUDER in Lagos.|The guy's died, married and come back, and it's not even four.|The captain's dropped a sandwich. It's still arriving.|They've reclined. They've asked for the film.|The traffic got here first.
wau_ans|The spider's asked for a percentage.|The bank's thanked it, twice.|The wolf's got a job in HR.|It's only to say hello. Nobody can move their arms, but it's very sweet.
wau_jol|There's smoke. It's meant to do that. It's NOT meant to do that.|The goalkeeper's been benched over a bay leaf.|She hasn't said anything. She's just had seconds of one of them.|There isn't. She's lying. She's gone to make more.
wau_krn|The drummer's fallen out with a laptop.|The enemy's been flanked from the left, and the right, and the left, right, left.|The ministers have had to learn the hands.
idn_nus|The orangutan's got a view of the ministry. He's put up a curtain.|Somebody's put it in the wrong way round, and the bus is going home.|It says ON, OFF and DON'T.|There's a small boat at the front, and he's not stopping.|You are here. So's everybody else. Budge up.
idn_ora|"Occupation?" He's looked at the tree for quite a while.|They've read it. They've eaten it. It's binding.|The stamp's on the ceiling.|It's too hot, and there's fruit.
idn_kra|The estate agent did say "warm".|He's holding it. He's milking it. Everybody's sweating.|It'd been on the whole time. That was the smell.|The cake's very good. The floor's a bit much.
idn_bra|They've stood at the border for seven hundred years, and nobody's asked.|They've swapped hats. They've each found something in it.|In. And out. Lovely. And in.
`.trim().split('\n')) { const [p, ...v] = l.split('|'); for (const q of p.split(' ')) v.forEach((x, i) => { if (!(q + i in WITHIST)) ids.add(q + i); WITHIST[q + i] ??= x; }); }
const one = `
ksh_l00|They've asked her to wait for the army. The army's asked too.
ksh_l01|The Egyptians keep recounting.
ksh_l02|They've kept the keys the whole time.
scy_l00|-
scy_l01|The men have asked for a go. They've been put on the list.
scy_l02|The cow's been through eight countries, and she's never shown a thing.
chx_l00|-
chx_l01|The dragon's asked for a separate kitchen.
chx_l02|Don't touch it, it's still tacky.
xng_l00|He's sneezed, and it was a terrible day for the pond.
xng_l01|The family dinner's outside. It's VERY outside.
xng_l02|They've got ladders in the garden. Everyone has.
num_l00|One came back with somebody else's saddle.
num_l01|It took five goats and a very long night.
num_l02|It's the one with the trash in it.
klg_l00|The tree's still dropping leaves on the cook.
klg_l01|-
klg_l02|The capital's damp.
mya_l00|They don't shut up about it, either.
mya_l01|The generals have been put in goal.
mya_l02|The jungle had already measured for curtains.
grm_l00|The motion's carried, and the neighbors are awake.
grm_l01|It's either a monk or a legion, and it's asking where the exit is.
grm_l02|We told you not to lean on that one.
o_ecl|The chickens have gone to bed, and the priest's looking for a receipt.
o_yes|The king's offered him anything. He's asked him to move, he's blocking the sun.
o_col|You can see right up his skirt from the ferry.
o_col2|We've kept the coats on. The snowman's got a job.
o_ber|He got it nearly right, and he was still home by dinner.
o_bat|He's out in the street now. Somebody get him a towel.
o_ide|And maybe don't go to work on the fifteenth.
o_com|The astrologer says it's bad. He said that about the soup too.
o_ves|-
o_par|It's for writing on. His wife thought it was dinner.
o_sev|And they've all asked for five more minutes.
o_hun|Somebody'd better have.
o_ches|There's nobody left on the board but them, and neither one will get up.
o_cof|Nor will the shepherd. He's painted the barn twice.
o_gre|He's signed the register with his nose.
o_gre2|You can't throw stones in it. Somebody's gone and asked.
o_mil|Everyone's given their stuff away, and now it's Monday.
o_win|It tastes of jam and frostbite.
o_pap|He's asked to borrow a fleet.
o_spe|The abbot can finally see the mural. He wants it painted over.
o_mar|The cellmate's writing it all down. There's nothing else to do.
o_gue|They've got a very good lawyer, and nobody will sit near him.
o_pla|-
o_dan|The band's tried to leave. Nobody will let it.
o_pri|He's out of the letter E, so it's gone wrong by page two.
o_egg|He's cheated. Everybody saw him cheat. They're clapping.
o_pot|The queen's wearing it. The cook's just coughed.
o_tom|The judge's had one. Everyone's watching the judge.
o_tul|It's a small house, but it's got a roof.
o_tel|And it's got the nerve to look back.
o_app|This one's hit someone who'd write it down.
o_day|The landlord still wants rent for them.
o_wig|There's a ship in it. There's a mouse on the ship.
o_bea|-
o_bal|The duck's asked what all the fuss is about.
o_cow|The doctor's asked for her secret. She's pointed at the cow.
o_sto|One's for priests, one's for clerks, and one's for showing off.
o_sum|The ice cream man's lying on the beach, crying.
o_pho|He blinked. There's a blur in the family for ever now.
o_gol|It was a button. Nobody'd told the forty thousand guys on the way.
o_wir|A shark's chewed it. New York got "STOP" and nothing else.
o_bic|They've gone to the next town, and they've come back with ideas.
o_mov|The pianist's stayed. He's blind, and he's getting a raise.
o_air|There was a dog watching. He's never been the same.
o_tun|The trees are all lying the same way, and the reindeer's not talking.
o_hor|They've sent the clever one in to negotiate. He taps once for yes.
o_sea|It's got his mother-in-law's face.
o_dre|There's a left turn in it that nobody can explain.
o_mon|"Running late. Start without me."
o_rai|The umbrella guy's put the price up. The French place's put up a sign.
od_games|The gods have got the good seats, and they're still talking all the way through.
od_road|It goes both ways. Somebody should've thought about that.
od_levy|They've sent the ten that eat the most.
od_keel|The squirrel's filed an objection.
od_wed|She's packed a harp, a cook and a list of things to find out.
od_bard|They've rhymed the king with "ring" again, and he's clapped again.
od_coin|It's your good side. It's why there's only one.
od_eng|They look at a wall, and they suck their teeth.
od_horse|One careful owner, he says. It's got a bite out of it.
od_grain|The baker's put up a sign, and then a barricade.
od_doc|There was a goat in the old one. We don't know for how long.
od_wall|It's pointy, it's muddy, and the cow's in it.
ind_l00|-
ind_l01|Somebody's numbered them. It was going so well, and then there was four twice.
ind_l02|There's an offering at the turbine, and it's cookies.
egt_l00|There's twenty suitcases, and he's asked if somebody could send the coins.
egt_l01|It's holding back a river and four ministers who want to be photographed with it.
egt_l02|There's two presidents, and they've both got the same chair in mind.
yug_l00|It doesn't get any warmer after that.
yug_l01|The peacock's woken a president.
yug_l02|They've ordered seven coffees, and it's the same coffee. Don't say that out loud.
idn_l00|Somebody on island fourteen thousand is a verse behind.
idn_l01|It's all downhill from there, and everybody's going to be late for the bus.
w5_toy|The chiropractors have sent flowers.
w5_snow|He's told her everything, and she's told him it's over.
w5_kit|Two superpowers, one dishwasher, and nobody's offered to dry.
w5_deep|They're brilliant at it. The mayor's been missing since April.
w5_duck|There was a whole minute of silence, and then it turned out the radio was off.
w5_rock|The camera's been told to stay above the belt. The camera's weak.
w5_cake|It was the eggs. It was ALWAYS the eggs.
w5_gate|They've brought shovels, sandwiches and a grandson to do the heavy bit.
w5_bull|There's a train there that's faster than the runners. It's only fair to say.
w5_pign|One's been debriefed. He said "coo", and it's been redacted.
w5_bath|He's the only one who remembered what he'd promised.
w5_dog|GOOD GIRL. Yes you are. Somebody get her a planet.
krn_l00|The lighthouse is buffering.
krn_l01|It started in row seven. It's reached Mongolia.
krn_l02|The minister can't talk now. He can't pause it, it's ONLINE.
cnd_l00|In case of emergency, break glass and get the bread.
cnd_l01|Both gloves are on the ice. The ambassador's taking his teeth out.
aul_l00|And then put it on a boat. And then dig.
aul_l01|You've got to take the elevator up to go to the beach.
aul_l02|The sharks have been told that it's theirs too.
w2_bug|He's sorry he's late. He's got the wrong millennium.
w2_gold|You own five of them. You can't find them. You're very rich.
w2_cat|It's fallen off a shelf, and it's got more viewers than the election.
w2_volc|Everybody's stuck in Brussels. That's the headline.
w2_choc|Two sisters are looking at it, and then at each other.
w2_prnt|It's jammed. There's a tank in the tray, sideways.
w2_bees|They've danced for an hour. It means "stop that".
w2_gho|They've found thirteen million left ones.
w2_hack|He's told the president that his wife's planning something for his birthday.
w2_mtn|The second guy's measuring it for his garden.
w2_rom|The postcards are all wrong, and a guy's just fallen over, holding it up.
w2_vod|The fish have got opinions on the bass.
w2_wed|The seating plan's got provinces.
w4_mail|"Don't touch the blue one." Which blue one? WHAT blue one?
w4_sun|It's an hourly rate, and he's gone for the dark one. His ex's having a wedding.
w4_twin|It's been to the gym. Everybody's furious.
w4_dino|They've spared no expense. Well, they've spared a bit on the fence.
w4_drem|You were flying, and then there was a guy with a mattress.
w4_whal|"What? No, sorry, we were talking to Steve."
w4_dust|It's itemized, and there's a line for "air".
w4_lang|And now everybody knows what you've been saying about his hat.
w4_slow|There's a queue behind it. It's let them pass.
w4_arm|They've landed in a field, and one of them's holding a flower.
w4_lake|It's about the flash photography.
w4_tre|"Well. It was sunny. Then it rained." It's lasted eleven weeks.
w4_kilm|Somebody's made an angel. He's not coming down until everybody's seen it.
w4_aur|The green's included. Purple's extra.
`.trim(); WITHIST.add(one); for (const l of one.split('\n')) ids.add(l.split('|')[0]);
// Cards whose number another start uses for something else: found by their title.
WITHIST.add(`
=A very quiet carnival|The drummer's tiptoeing. It's the best thing anyone's ever not heard.
=Telephones that survive the river|It's ringing. It's in a catfish.
=Both have a great forest|They've each sent a tree. The trees are in separate hotels.
=Heavy metal samba|The feathers are black, and there's a guy crying into a tambourine.
=Nobody goes to bed hungry|-
=Oil under the salt|It's very deep down, and nobody can find the pepper.
=The union of the south|They've signed it, and now there's a fight about who does the barbecue.
=The guardian of the forest|He's got a whistle and a hat, and he knows your truck.
=A talk show that lasted a year|The host's had a birthday in the middle, and the sofa's given up.
=Ballot boxes in ten thousand villages|One's gone up on a mule. The mule's been asked who he's for.
=Provinces with their own songs|They're all singing them at once. It's not a good idea, but it's loud.
=The longest parliament on Earth|The guy at the back can't hear, and he's been voting yes since spring.
=A billion opinions|And every one of them's in your inbox.
=The patient giant|He's counted to ten. He's counting again.
=The old calendar starts again|It's Thirteen Rabbit. Your dentist appointment was on Nine Dog.
=The feathered fleet|It's fast, it's fancy, and it's shedding all over the harbor.
=The sun must rise|It was going to anyway. Nobody tell the priests.
=A distant cousin speaks no Russian|He's waved. He's called everybody "comrade". There's been a silence.
=A ball in Saint Petersburg|Somebody's left a shoe. Somebody's left a wife.
=Wise men from the villages|They've fixed the budget, and they've asked who owns that goat.
=They fly|The carpet's fine. It's the landing that's a bit of a rug burn.
=The bazaar in the sky|You drop your change, and somebody in Izmir gets a headache.
=The reef votes|It's taken four thousand years, and it's for more reef.
=Floating Sydney|They've got the opera house on first. It was the only bit with sails.
=One coin for twelve countries|They've all dropped one behind the sofa. It's the same sofa now.
=An army with twelve languages|"FIRE!" "Where? Should we leave?"
=A president for the continent|He's got twelve flags on his desk, and he can't see over them.
=Belgium and the Netherlands ask to join|They've brought fries and a ladder. Of course they can.
=The machines pay the rent|The landlord's a machine too, so they just nod at each other.
=A wage for being alive|You've been promoted. You had a pulse in March.
=Everybody is a painter|It's all boats. There's nowhere left to hang a boat.
=The end of money|Somebody's asked what to do with the piggy bank. Somebody else has said "sorry, pig".
=Universities with a small country attached|The king's been asked to keep it down. It's finals.
=The fleet of small boats|One's a bath. It's got a flag on, so nobody's said anything.
=A ring of friends|They've all got keys to the shed.
=Shakespeare, as told by machines|"To be, or not to be. I've done both. Here's a table."
=Parliament is now a game|The honorable member's been sent back to the start.
=The final boss|He's got three health bars, and he's the minister of pensions.
=Player two has joined|It's your mother. She's very good.
`); Object.defineProperty(WITHIST, 'starts', { enumerable: false, value: ids }); }
