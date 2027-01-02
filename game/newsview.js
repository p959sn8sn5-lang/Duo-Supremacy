// The Duo Dispatch: a page with what is new after an update. It opens by itself once for each issue, and can be read again from the title and from Nation, Menu.
// A new version that players should hear about gets a new issue at the top of ISSUES, with the next number. localStorage 'duo-news' keeps the newest number this device has seen.
// It also decides whether this device has played before, so that the tutorial is only offered once (ui.js asks WN.played).
'use strict';
const ISSUES = [ // n: number. d: date. t: headline. l: [what, a sentence or two about it]
  { n: 44, d: '2 January 2027', t: 'Battlefields look real now', l: [
    ['Real ground', 'Leafy trees, grass, snow, earth and roads, in every land and age.'],
    ['Houses that break open', 'Brick, plaster, tiles and glass, and when they are hit you see their floors. The towns on the map got the new houses too.'],
  ] },
  { n: 43, d: '2 January 2027', t: 'Less walking, less waiting', l: [
    ['Shorter marches', 'From 1936 on, long marches over land take up to a third less time.'],
    ['Less work for your computer', 'In quiet times the map is drawn half as often, and Nation and Research open faster the first time.'],
    ['The end stays on screen', 'After a win or a defeat the last page with "Keep playing" and "New game" always comes up.'],
    ['Pinned countries', 'Their strip no longer lies over the army cards.'],
  ] },
  { n: 42, d: '2 January 2027', t: 'A joke for every card', l: [
    ['2,547 new lines', 'Every history card of 336 BC, 1950, 2000 and 2040 has a remark of its own.'],
    ['Word repairs', 'Nobody rents "an riding post" any more, and there are no photos before 1850.'],
  ] },
  { n: 41, d: '2 January 2027', t: 'Armies that march', l: [
    ['Everything moves', 'Soldiers and horses march in steps and fall when hit, guns recoil, lost tanks burn, planes crash and ships sink, in every age.'],
    ['A proper ending', 'Victory and defeat have their own film, for conquest, politics, technology and the day it all goes wrong. 2040 has its own paintings too.'],
    ['Real ground up close', 'Trees, rocks and soil look real when you zoom in.'],
    ['Money', 'Granting one demand no longer sends your finance minister home for good, and the world economy grows more slowly after 2040.'],
    ['Repairs', 'The advisor has stopped sending America to Spain. "Who runs your wars?" is back in the War room.'],
  ] },
  { n: 40, d: '2 January 2027', t: 'Fewer interruptions, fewer doors', l: [
    ['Questions in small doses', 'What can wait comes two or three at a time, with a pause in between. Urgent matters still stop the clock at once.'],
    ['A shorter list of pages', 'Small pages that belong together are tabs of one window now. Search and keys still know the old names.'],
    ['What your influence can buy', 'The advisor and the to-do list name what you can afford today, with the price and a button.'],
    ['Bombing hurts', 'Planned strikes on factories and power plants are felt in big countries too.'],
    ['Surprise me', 'A button on the start screen picks a random country.'],
  ] },
  { n: 39, d: '2 January 2027', t: 'Tidied up for version 1.0', l: [
    ['One look for every window', 'Each window says its own name, Back stands in the title bar, and the last gray pages match the rest.'],
    ['A calmer first hour', 'While the tutorial speaks, everybody else waits.'],
    ['A fairer ancient start', 'Small nations forgive more in the first two ages, and no more than two of a league march at once.'],
    ['War', 'The Attack button stays in sight and says when troops arrive. A line of forts takes about two years instead of ten. Ships take the right sea.'],
    ['Politics', 'The page is much shorter. Prizes are harder to win twice, and villages have to earn their embassies.'],
    ['The ruler you pick is the ruler you get', 'The start screen and the campaign show the same face.'],
    ['Painted scenes for 2000', 'Modern times have their own paintings now. Those for 2040 follow.'],
    ['Repairs', 'A late merchant could freeze an ancient campaign. He still comes late, but the game goes on.'],
  ] },
  { n: 38, d: '2 January 2027', t: 'Lighter zooming, and every page within reach', l: [
    ['Lighter zooming', 'The sharp hills wait until the wheel rests, and the globe is ready before you get there.'],
    ['More pages where you look for them', 'The big pages end with a line such as "More about war" that opens the rest of their group.'],
    ['Repairs', 'The War room on the open iPhone, buttons in World finance and Energy, the friendly colors, and texts that lay over each other.'],
  ] },
  { n: 37, d: '2 January 2027', t: 'Livelier writing everywhere', l: [
    ['The decision tree talks back', 'Every step has its own remark now, except the grim ones.'],
    ['Less stuffy texts', 'The tutorial, tips, hints, settings and your advisor sound like people. Prefer it serious? The serious voice still shows the old texts.'],
  ] },
  { n: 36, d: '2 January 2027', t: 'Finer coasts for big screens, smoother at high speed', l: [
    ['Finer coasts and hills', 'Zoom in on a big screen: real fjords, bays and mountain ridges now appear. Switch under Settings, Video.'],
    ['Advice without a hitch', 'Looking at a choice from both sides no longer makes the whole map draw itself again.'],
    ['Smoother at 16x and 32x', 'Waves, clouds and traffic step aside when your computer falls behind. Settings, Video, "Small moving things" decides.'],
    ['More painted scenes', 'They now cover every great power of 336 BC.'],
  ] },
  { n: 35, d: '2 January 2027', t: 'Painted short scenes and realistic units for every age', l: [
    ['Painted short scenes', 'Wars, peace, treaties and new rulers are painted now, and every great power has its own city, people and flag. Ancient times, 2000 and 2040 follow as their pictures are finished.'],
    ['Realistic units for every age', 'From the phalanx to the far future.'],
    ['Treaties signed in style', 'When you sign an alliance, you see it happen.'],
    ['Lighter', 'The iPhone needs less memory, discovering land no longer stops the game for a moment, and another campaign opens with a shorter wait.'],
  ] },
  { n: 34, d: '2 January 2027', t: 'Realistic units and music that follows the war', l: [
    ['Realistic units', 'Tanks, ships and planes from 1936 to our age look like the real thing. You can go back to the classic look where you pick your map style.'],
    ['An advisor who guides you', 'From your first day to the end of the game, somebody tells you what to do next and why. You choose how much they say.'],
    ['Real faces', 'Rulers and generals look like real people and grow old. All of them are invented.'],
    ['The music follows the war', 'Tense when an army gathers at your border, louder with your battles, and silent after a loss.'],
    ['Ministers who bicker', 'They comment on your choices and on each other. See Around the table on the Control page.'],
    ['Medals for bad ideas', '17 silly awards for your finest mistakes, in the history book.'],
    ['Lighter on your computer', 'A new campaign is ready almost at once. Pictures need about a third less memory, and the first battle no longer stutters. On battery a laptop stays cool and quiet.'],
  ] },
  { n: 33, d: '2 January 2027', t: 'Living seas and a world that reacts', l: [
    ['The sea has moods', 'Waves in a storm, calm water in the sun, and ice in the far north that comes and goes with the seasons.'],
    ['The world reacts to you', 'Small signs on the map show how each country feels about you: a cheering crowd, your flag, or your statue under a sheet.'],
    ['Why can’t I do that?', 'Point at a gray button and it says what is missing and where to get it.'],
    ['Descriptions that stay open', 'Tap Alt and the description stays. Point at an underlined word in it to open that one too.'],
    ['Ten at a time', 'Shift and a click orders ten, Ctrl and a click orders all you can. One Take back undoes it.'],
    ['Arrows drawn by hand', 'Your battle plans look as if a general drew them on the map.'],
    ['A slow look at your world', 'Pause and leave the mouse alone for two minutes, and the camera travels over your country. Settings, Video switches it off.'],
    ['Spare parts', 'Tanks and planes wear out on long marches and in battle, and are repaired where they rest. It runs by itself. See it under The army at home.'],
    ['Poor regions and open borders', 'Help the regions that fell behind, and decide border by border who and what may pass. Both are in The country at home.'],
    ['Leaflets and power plants', 'Drop leaflets over enemy cities, or strike their power plants and answer for what follows.'],
    ['Repaired', 'Reports from the front and the patents page open again, and world prizes are given out.'],
  ] },
  { n: 32, d: '1 January 2027', t: 'Eight map styles and a cheat menu', l: [
    ['Pick how your map looks', 'Eight styles, in the bar above the small map, or in the map filter on the phone.'],
    ['Cheats', 'The key left of the 1 opens them, or the pause menu. Your campaign is kept under Rewind first, and a campaign with cheats earns no achievements.'],
    ['Arms race in one picture', 'Your arsenal and a rival’s over the years, and who pulls ahead next.'],
    ['Sort any list', 'Click the top of a column, or type a word to see only what fits.'],
    ['Watch one number', 'Right-click any number to keep it in your top bar.'],
    ['Wild stories about you', 'Deny them, laugh about them, or quietly help them along. And a village may declare itself a country. It is only a joke, until somebody sends an ambassador.'],
    ['Small nations unite', 'Lesser nations can merge into one, and some get a very strange leader.'],
    ['The clerk has more to say', 'Tips, units, buildings, laws and endings now have the new voice too.'],
  ] },
  { n: 31, d: '1 January 2027', t: 'A sarcastic voice, scouts and war aims', l: [
    ['The game talks back', 'A tired clerk who has filed every war since the first one now comments on yours. Prefer it serious? Settings, Gameplay, The voice.'],
    ['No more waiting for the first of the month', 'The other countries now think up to three days ahead.'],
    ['What needs you, and when', 'Press R for the next thing that needs you, and ask the game to tell you when something happens.'],
    ['Explanations in two levels', 'Keep the mouse on a hint and it tells you more.'],
    ['Union bosses, tycoons and cartoons', 'Powerful people want favors, and newspapers draw you with a wink or with anger.'],
    ['The press, pardons and prizes', 'Answer hard questions, forgive or punish, and win a world prize.'],
    ['The army at home', 'Guns need shells, you choose how long people serve, and one order sends the army home in peace.'],
    ['Reserves and scouts', 'Keep an army in reserve and it hurries to where you are losing. Send scouts over the border, or ask to walk out of a siege.'],
    ['Say what you fight for', 'Name your aims, draw the new borders on the map, gather a coalition, and call the other leader.'],
    ['Stealth and cables', 'Radar ships, stealth planes, cables under the sea, and a jet built with friends. At the docks you choose who is repaired first.'],
    ['Bank and trust', 'Set the interest, mind your credit rating and put thieves on trial. All in the Economy window.'],
  ] },
  { n: 30, d: '1 January 2027', t: 'Map views, a second window and your cabinet', l: [
    ['Map views on one key', 'Hold V and flick the mouse to change the map. There are two new ones, oil and danger.'],
    ['A second window', 'Put the map, a ledger or another page on your other monitor.'],
    ['Papers you sign', 'Treaties and declarations of war arrive as documents.'],
    ['Less work for your PC', 'Flags, trucks and trains on the map no longer cost extra while you zoom.'],
    ['Sharp after zooming', 'The land is sharp about half a second after you turn the wheel.'],
    ['The cabinet room', 'Meet your ministers. Their faces show what they think.'],
  ] },
  { n: 29, d: '1 January 2027', t: 'Politics at home, missiles and a living map', l: [
    ['Ask the people, and face parliament', 'Put a big question to a vote of the whole nation. See who sits where in parliament, make deals to get a law through, or sign it alone. Judges can say no.'],
    ['Embassies and bases', 'Open an embassy in another great power, and rent a harbor or an airfield so your ships and planes reach farther.'],
    ['World finance', 'Crashes spread from bank to bank. Buy a rival’s debt and call it in, join the oil club, or share money with your friends.'],
    ['Energy and industry', 'Choose how your nation gets its power, lay pipelines, build chip factories, and decide who pays the taxes.'],
    ['War in the air', 'Air defenses, drones and closed skies.'],
    ['Missiles and threats', 'Launchers that move, lasers and railguns, a nuclear standoff, and exercises that show your strength.'],
    ['Your office', 'The start screen is now an office of your age, and everything on the desk opens something. Windows and maps follow the centuries.'],
    ['A living map', 'Trains and trucks on the roads, storms that drift, front lines that move with the battle, and smoke over the fighting. Zoom in on your capital and keep going.'],
    ['Select several units', 'Hold Shift and drag a box on the map. The first drag explains it and lets you switch to a plain drag.'],
    ['Fairer wars', 'After an attack on a small nation, fewer great powers join in on the same day.'],
    ['More help', 'Eleven small helps for new and returning players. Look in All pages.'],
  ] },
  { n: 28, d: '1 January 2027', t: 'Generals and advisors who run things for you', l: [
    ['Generals run a whole war', 'One switch for each war, or for every new one. They move the armies, fleets and planes and call reserves, as carefully or boldly as you like. Take it back at any time in the War room.'],
    ['Seven more advisors', 'Laws and people, the decision tree, companies and food, other nations, faith and culture, health and disasters, voyages and space. Switch each on or off.'],
    ['The Control tab', 'See who runs every department, war, army and fleet, and take it back or hand it over with one click.'],
    ['Officers with a mind of their own', 'Open an officer school, learn from the last war, hear from generals who refuse a bad attack, and prepare one bold night.'],
    ['Quit game', 'The main menu, the pause menu and the end screen of the Windows game now have it.'],
    ['Learn from how I play', 'Settings, Gameplay. Off until you turn it on. It notes where you get stuck in a report you can save. Nothing is sent.'],
    ['Save battery and Speed test', 'Settings, Video. The test suggests the best settings for your PC or phone.'],
    ['Peace conference repaired', 'Making a beaten country pay and choosing who gets a region did nothing in a campaign. They work again.'],
  ] },
  { n: 27, d: '1 January 2027', t: 'Clear borders and a faster clock', l: [
    ['Clear borders', 'Every country has a crisp line in its own color, neighbors no longer look alike, and armies stand back from the border.'],
    ['What needs to be done', 'Rest the mouse on a reminder, the envelope or an alert sign and a list shows what to do. A click on a line goes there. On the phone, press and hold.'],
    ['Alert signs are back', 'The six-sided signs at the top left show again, and they renew while days pass.'],
    ['The other countries think in the background', 'The game no longer freezes at the start of a month in a big war.'],
    ['Quicker map and marching', 'Changing the map mode takes a fraction of the time, and marching troops move more smoothly.'],
    ['Fewer calls to war', 'An ally asks for help only when it needs you, not while you fight another power, and at most once in two years.'],
    ['Famous works of art', 'They were missing from every campaign. Now they exist.'],
  ] },
  { n: 26, d: '1 January 2027', t: 'War at sea, trenches and new cities', l: [
    ['Much smoother in the Windows game', 'The map no longer unpacks its pictures again for every frame. Dragging, zooming and opening windows should feel several times faster.'],
    ['Cut-off troops can come home', 'Order an army in Kaliningrad, Alaska or an overseas base to the mainland as usual. It goes by ship, or by plane if that is quicker. If no way is open, the game says what is missing.'],
    ['War at sea', 'Plan a landing on one page and see what could go wrong. Send carriers on patrol, hunt submarines square by square, guard your convoys, and hop from island to island.'],
    ['Trenches, forts and hospitals', 'Order an army to dig in and watch trenches and bunkers grow on the map. Draw one line and your engineers fill it with forts. Great cities fall district by district.'],
    ['Plans and standing orders', 'Tell your armies what to do by themselves, prepare a war in peace, and see what your codebreakers read.'],
    ['Peace, piece by piece', 'Stop a war where the armies stand, trade regions at the table, send peacekeepers, choose sanctions one by one, and claim the seas.'],
    ['Found new cities', 'Empty land can get a town of your own, with a name you choose.'],
    ['Military police', 'Station them where people are restless.'],
    ['Five special units for every nation', 'They change with every age, like the others.'],
    ['Close at hand', 'Small numbers on the buttons show what is free or waiting, and you choose the four buttons nearest to your mouse or thumb.'],
    ['Houses that break, skies that shine', 'Towns fall apart step by step in a battle. Comets, eclipses and northern lights pass over the map.'],
    ['Hear the weather', 'Zoom in for rain, storm and snow. War correspondents report from your battles with a picture of the place.'],
    ['Steadier money and full granaries', 'Modern economies grow 2 to 6 percent a year now instead of 20. Fill granaries in good years, and a siege or a bad harvest hurts less.'],
    ['Stolen treasures', 'Great works can be taken, hidden and brought home.']] },
  { n: 25, d: '1 January 2027', t: 'Save, and a smoother map', l: [
    ['Save game', 'In the pause menu, or Ctrl+S on a PC. Your saves wait under Rewind as “Saved by you”.'],
    ['A smoother map', 'Weather, night and armies cost less drawing, most of all when you look from far away.'],
    ['Smoother zooming and windows', 'Zooming costs about half the work, and open windows cost much less. If your PC still can’t keep up, the map gets a little less sharp by itself. You can switch that off in Settings, under Video.'],
    ['Tell Claude it was slow', 'Settings, Video has a speed display and a button that copies a short report.']] },
  { n: 24, d: '1 January 2027', t: 'Know before you march', l: [
    ['Scroll the research tree', 'On a PC the whole timeline scrolls now, also down.'],
    ['Why is the world tense?', 'Rest the mouse on world tension in the top bar to see what raised it. You can also choose what the bar shows.'],
    ['Ledger and war room', 'Compare every nation in one table. See every front and send your reserves. Before you declare war, see who joins and how the first year may go.'],
    ['Army groups and storage', 'Tie armies into a group and move them with one order. Put old ships and tanks away, compare two attacks, and press B to jump from battle to battle.'],
    ['Airlifts', 'An army is surrounded? Tap it and choose “Fly in supplies”. The enemy can do the same.'],
    ['Double agents', 'Turn a caught spy and choose what the other side believes. Some of your own may work for somebody else.'],
    ['Land for sale', 'Countries in debt sell land far from home. Look under Economy, or tap a region.'],
    ['Promises and rebels', 'Pay rebels abroad in secret, ask for old land back, build giant works with a rival, and see every promise on one page.'],
    ['Quiet days', 'Empty the land along a border, stop the guns for a holiday, and dig shelters and tunnels.'],
    ['When a war ends', 'One page tells what it cost and which battle decided it, with a picture in the style of its age. An album shows your capital in every age.']] },
  { n: 23, d: '1 January 2027', t: 'Raise your colors', l: [
    ['Command like a general', 'On a PC, hold Shift and drag a box around your armies, then right-click where they should go. Armies and fleets can live on the number keys, right-click opens a short menu, and X clears the screen.'],
    ['Design your flag', 'Stripes, colors and 27 symbols. It flies over your cities, your troops and your ships. Look beside your country’s name under Nation.'],
    ['The streets are full', 'Win a war, crown a ruler or discover something first, and your cities celebrate with crowds, flags and fireworks.'],
    ['Rebuild and help', 'Send food and doctors after a disaster, even to a rival, and it will not forget. After a war, pay to put a beaten nation back on its feet. It becomes a friend, and a customer.'],
    ['Time slows when it matters', 'When an attack or a war next door starts, the clock eases down and tells you why. Turn it off in Settings, under Gameplay.']] },
  { n: 22, d: '1 January 2027', t: 'The command room', l: [
    ['A new look for the whole game', 'Metal windows, a flag for every country, a card for every army and fleet, and a top bar with what counts.'],
    ['Politics in one window', 'Your leader, the parties, the national spirits, and every law and budget together.'],
    ['Research on one timeline', 'On a PC, right-click an invention to start it.'],
    ['Windows for everything', 'Armies, battles, navy, air, economy, trade and letters each have their own. Flags stand on the map.'],
    ['Factions and influence', 'Groups at home judge what you do. Win over other countries with a steady campaign.'],
    ['The decision tree is a map now', 'Six ways to rule each have their own ground, with strips between them where one can turn into the other. Turn the wheel to zoom and drag to move.'],
    ['Rest the mouse on anything', 'See what it is, what changes it and what it leads to.'],
    ['New music', 'A full orchestra, one great theme through every age, and a heavier version of every nation’s own theme. Orders, alerts and battles sound the part too.']] },
  { n: 21, d: '1 January 2027', t: 'More powers, unknown lands and your rule', l: [
    ['More great powers', 'Dozens of new choices, from Kush and the Maya to the West African Union. New games only.'],
    ['Most of the world is dark', 'In a new ancient campaign your maps show only the lands your people have heard of. Send explorers, trade and write letters to open the rest. You can switch this off in the map filters.'],
    ['Your rule', 'Give speeches, campaign in elections, move the capital, put up statues and earn a name in history. Look under Politics.'],
    ['The Moon and Mars', 'Land, build towns and argue over ice. It opens once you have a Moon base.'],
    ['A to-do list', 'See what waits for an order, most useful first. Alerts, pins and a building queue keep the rest in order.'],
    ['Undo and watch', 'Take back your last order while the clock stands still, or let the computer play your country for a while.'],
    ['March through', 'Your army stops at a neighbor’s border? Ask. Every country names its price. Be out on time, or you make enemies.'],
    ['Your keys, your way', 'On a PC, press ? to see every key, and click one to change it. The maps have names now, and the More list is sorted.'],
    ['A new pause menu', 'Resume on top, everything else sorted under Campaign, Options and Help. The sound button works again on a PC.']] },
  { n: 20, d: '1 January 2027', t: 'A bigger, stranger world', l: [
    ['A changing climate', 'Smoke warms the world, seas rise and summits argue over who pays. Clean energy and sea walls help.'],
    ['Outbreaks, voyages and ruins', 'A sickness can travel along borders. Send ships past the edge of the map, and dig up what fallen countries left behind.'],
    ['The future knocks', 'Race for the poles and the sea floor, clear space junk, and answer robots who ask for rights.'],
    ['Heirlooms', 'Keep one treasure from a finished campaign and take it into the next.'],
    ['Trade roads and treasures', 'Silk and spices, later uranium and lithium. Build a great road and earn tolls. Look under Nation, Economy.'],
    ['Patents and smugglers', 'Be first with an invention and sell it, share it or guard it. High taxes feed smugglers.'],
    ['Visitors and forests', 'Ruins and beaches bring visitors. Forests give wood now or safety later.'],
    ['More about your people', 'Count them, choose what children learn, and mind the gray flower on your desk.']] },
  { n: 19, d: '1 January 2027', t: 'A living, changing map', l: [
    ['Change how the map looks', 'Four map styles: command map, old parchment, war room table and satellite photo. Color the world by friendship, wealth or age. Look under the map filters.'],
    ['Day, night and the seasons', 'Daylight sweeps across the map and the cities light up behind it. Snow creeps south in winter. Switch either one off under the map filters.'],
    ['Wild things', 'Herds roam the land, whales the sea and cranes the sky. Zoom in to find them.'],
    ['The whole world in your hand', 'Keep zooming out and the map becomes a globe. Turn it, and tap a place to fly there.'],
    ['Watch the battle up close', 'Open a battle and choose Watch up close, or keep zooming in on it.'],
    ['True stories', 'Every new campaign opens with a true story from its era. Read them again under All pages, True stories.'],
    ['Lighter on your device', 'The game uses less memory, and long campaigns take half the room.']] },
  { n: 18, d: '1 January 2027', t: 'War has many faces', l: [
    ['Sieges, blockades and rivers', 'Starve a city out or offer terms, ring ports with warships, lay minefields and blow bridges. Look under Sieges and blockades.'],
    ['Tricks of war', 'Burn your land and retreat, hunt a beaten army, keep captured tanks, and place dummy armies.'],
    ['Nerve, secrets and promises', 'Test a neighbor at the border, pay for one hidden project, and agree on rules of war, or break them.'],
    ['Friends in need', 'Send tanks and planes to a friend at war, welcome volunteers and leaders in exile, and fight under one plan.'],
    ['After the war', 'Exchange prisoners, build memorials on old battlefields and hold a victory parade.'],
    ['Aces and special missions', 'Star pilots rise and fall, and small teams open forts or sink ships in port.'],
    ['Play by your rules', 'Choose which ways to win count, change the game settings, and play on after the end.']] },
  { n: 17, d: '1 January 2027', t: 'Money makes the world go round', l: [
    ['Your economy', 'See what every country makes in a year. Set taxes, army, schools, health, welfare and police, and mind your debt. Your finance minister runs it until you move a slider. Open it under Nation.'],
    ['Big business', 'Giant companies grow in every nation and open branches abroad. Support them, tax them or break them up, under Nation, Economy.'],
    ['Let your ministers do it', 'Hand over armies, fleets, planes, factories, budget, research or spies, one by one or all at once. Take anything back whenever you want.'],
    ['No flag, no mercy', 'Pirates prey on rich trade. Hunt them for their treasure, pay them off or hire them. Look for the skull on the map.'],
    ['Design your own units', 'Build your own tank, ship, plane, gun or soldier and name it, under Research. Troops that win real battles earn a name and medals.'],
    ['Ties abroad', 'Find sister cities, offer neutral ground, swap heirs and host the games.']] },
  { n: 16, d: '1 January 2027', t: 'Settings in one place', l: [
    ['Settings', 'One page for video, sound, gameplay and controls, in the main menu and in the menu while you play.'],
    ['New choices', 'A lighter map to save battery, smoother pictures, less movement, and how long messages stay. On a PC the mouse can also move the map at the edge of the screen.']] },
  { n: 15, d: '1 January 2027', t: 'Draw your battle plans', l: [
    ['Battle plans', 'In a war, tap the arrow button and draw on the map. An arrow tells your generals where to attack, a line tells them what to hold.'],
    ['Rule the skies', 'Send planes to win the air over a region, bomb factories or cover your troops. Drop paratroopers behind the line, and reach them before their supplies run out.'],
    ['The decision tree', 'Every country has a big tree of steps, with its own branch and its paths through history. Plan years ahead. Open it from History.'],
    ['Special units everywhere', 'Every great power has two special units in every era, and every lesser nation has one of its own.'],
    ['Tired of war', 'Long wars wear your people out. Ration, rally them or make peace, under Politics, Your people.'],
    ['Listen', 'Your nation has its own music, rulers speak, big headlines are read aloud, and places have their own sound when you zoom in. Each can be turned off under Sound.'],
    ['Short scenes', 'The biggest moments get a scene of a few seconds. Tap to skip, or turn them off under Short scenes in the search list.'],
    ['On a PC', 'Esc opens the menu and pauses the game. The spacebar pauses or plays at any time.']] },
  { n: 14, d: '1 January 2027', t: 'Ask the map anything', l: [
    ['Search', 'Tap the magnifier and type a country, a city or an army, and the map goes there. It lists every page of the game too. Press / on a PC.'],
    ['Words that explain themselves', 'Tap a word with dots under it, or hold a button, to read what it does and when it is worth it. Compare puts two nations side by side.'],
    ['Buttons near your thumb', 'With the phone closed and upright, play, speed and search now sit at the bottom. Choose your hand in the Menu. Sound moved into the Menu.'],
    ['A living map', 'Cities grow as regions get richer and change with every age. War leaves ruins, until the scaffolding goes up.'],
    ['Great people', 'Inventors, artists and explorers look for a home. Make them an offer before another ruler does, on the page Faith and culture.'],
    ['Fairer wins', 'If another nation rules over yours, you can break free from the World page. You can also speak out against a rival who is close to winning by politics, and a strong nation gets two months to win its home back.'],
    ['Faster late game', 'The other powers need about half as long to think in big modern wars.']] },
  { n: 13, d: '1 January 2027', t: 'Your people have opinions', l: [
    ['Rewind', 'Go back to an earlier moment and choose differently. The game keeps moments by itself, above all before your wars. You find it in the Menu, also after a defeat.'],
    ['Lands you rule', 'Lands you conquer fight back now. Rule them with a soft hand or a strict one, or set them free. Politics, then Your people.'],
    ['People on the move', 'People flee wars and look for a better life. You decide how wide your door is open.'],
    ['News and campaigns', 'Win hearts at home and abroad, and live with a press that is free, guided or censored.'],
    ['Charts', 'See every nation’s army and industry rise and fall, in the history book or from any category of the leaderboard.'],
    ['Share your story', 'Turn a campaign into a short film for your friends, from the history book.']] },
  { n: 12, d: '1 January 2027', t: 'Families and challenges', l: [
    ['Ten short challenges', 'Ten short games with one goal each. Save Athens, win as Poland, or race for the asteroids. Find them on the title screen. Your campaign waits where you left it.'],
    ['Ruling families', 'Kings and queens now have children, heirs and jealous relatives. Teach your heir, arrange a wedding with another court, and watch the brother who smiles too much. Republics choose between two candidates instead.'],
    ['Play on your PC', 'Open the same address in a browser on a computer. It has its own big-screen look, with every page in a bar at the top and a small world map in the corner. Right-click sends troops, the wheel zooms, Space stops time, F fills the screen, and ? shows all keys.'],
    ['Quicker first start', 'The game fetches the pictures of an age when you play it, so a new device is ready sooner.']] },
  { n: 11, d: '1 January 2027', t: 'Ask your advisor', l: [
    ['A menu button on the map', 'The button with three lines, beside zoom. It leads to the main menu, and your game waits there under Continue.'],
    ['Ask your advisor', 'One tap under World or Nation shows your biggest danger, your best chance and a good next move.'],
    ['Faith and culture', 'Faiths and ideas travel between countries. Choose how your state treats faith, support the arts, and turn on Faiths in the map filters.'],
    ['More troops for every era', '23 new kinds since 1936, from paratroopers to battle walkers, each with its own 3D model. Soldiers can also be part of a deal now.'],
    ['Easier to read', 'Bigger text and color-blind friendly map colors, in the same menu.'],
    ['Kinder to your battery', 'The map is drawn far less often while nothing on it moves.']] },
  { n: 10, d: '1 January 2027', t: 'Keep every campaign', l: [
    ['Several campaigns', 'Start a new game without losing the old one, and switch between them from the title or under Nation, Menu.'],
    ['Save a backup', 'One file holds all your campaigns, books and achievements. Save it to Files and you can restore it on any phone.'],
    ['Big wars move smoothly', 'The modern maps, full of armies and buildings, follow your finger much better.']] },
  { n: 9, d: '1 January 2027', t: 'Calmer and quicker', l: [
    ['No more flicker', 'Names and borders fade gently while you zoom, and armies keep their place instead of blinking in and out.'],
    ['Opens faster', 'The game loads in a fraction of the time it took before, and the map appears sooner when you start or continue a game.'],
    ['Smoother with big armies', 'Units are made ready while you read, so a crowded map has less to catch up on when you move it.']] },
  { n: 8, d: '1 January 2027', t: 'A smoother map', l: [
    ['The map follows your finger', 'Dragging no longer stops while new land is drawn. The clock also waits while you move the map, so you miss nothing.'],
    ['Room to breathe in ancient times', 'On Normal, nobody starts a war with you in the first two game years, until about 276 BC. The World page points out a weaker neighbor.'],
    ['Stronger homes', 'Soldiers cost less in the old ages and capitals have city walls. A great power that loses its home but still holds other land of its own has a few years to win it back.']] },
  { n: 7, d: '1 January 2027', t: 'More map, older music', l: [
    ['Put the side panel away', 'With the phone sideways, tap the small arrow beside the panel, or swipe the panel to the right, and the map fills the screen. Tap the arrow again to bring it back.'],
    ['It comes out when you need it', 'Tap a region and the panel opens for it, then goes away again when you close it. A yellow arrow means that something is waiting for your answer.'],
    ['Music for the old ages', 'The centuries before 1936 have their own music and battle sounds. The Sound panel also has a switch to hear the game when the phone is in silent mode.']] },
  { n: 6, d: '1 January 2027', t: 'The ancient world', l: [
    ['Start in 336 BC', 'A new game now begins with Rome, Carthage, Macedon, Athens, Sparta, Persia, Egypt, Magadha, Qin or Gaul, on an old map with its own history paths. 1936, 1950, 2000 and 2040 are still there.'],
    ['One game, every age', 'Play from hoplites and war elephants through knights, sailing ships and tanks to the stars. Years pass quicker in old times. New powers such as the Franks, the Norse and the Ottomans rise when their time comes.'],
    ['Every age looks its own', 'Armies, ships, buildings, wonders, newspapers and rulers change with the centuries.'],
    ['Leave the year to chance', 'Pick Random and the game draws a starting year, earlier ones a little more often.'],
    ['Leading the world takes ships', 'In an ancient game, political points count towards a win from the year 1800.']] },
  { n: 5, d: '1 January 2027', t: 'Know your nation', l: [
    ['Your nation at a glance', 'The Nation tab shows your numbers, your place in the world and how close you are to each way to win. It was called Home before. Factories and generals are under Orders, on the same tab.'],
    ['Generals keep guards at home', 'They no longer empty your own regions to fight far away.'],
    ['Know the odds', 'When an ally calls for help, you see how strong both sides are before you answer.'],
    ['Alliances can sour', 'A power that can’t stand its ally leaves. Allies that like you lend you political points, so you can win through politics.']] },
  { n: 4, d: '1 January 2027', t: 'Take your time', l: [
    ['A much slower clock', 'A month of peace now takes about 18 seconds at 1×. You can still speed it up to 32×.'],
    ['News waits for you', 'Nothing fades away while you look elsewhere. It waits behind the envelope next to the clock.'],
    ['Time holds while you read', 'The clock stands still while a card is open. Small news arrives together, so the game stops less often.']] },
  { n: 3, d: '1 January 2027', t: 'A golden age begins', l: [
    ['Golden and dark ages', 'Your deeds count. Every ten years the world looks back, and a busy decade brings a golden age. Find it under Nation.'],
    ['Twelve world wonders', 'Only one of each can exist. Whoever holds the region holds the wonder, so guard it well.'],
    ['Deliveries and one-time powers', 'Deeds also bring gifts from home. And once in each era you choose a power that you can use a single time.'],
    ['Doctrines and trenches', 'Your army learns from its battles. Troops that face an enemy for long dig themselves in.'],
    ['A new look', 'A title screen with a turning globe, mountains and sea floor on the map, and a proper ending for every game.'],
    ['This newsletter', 'You get one after each big update. The tutorial is now offered only once on each device. It is still there under Nation, Menu, How to play.']] },
  { n: 2, d: '1 January 2027', t: 'Stranger roads, shorter pages', l: [
    ['More alternate history', 'The games that start in 1950, 2000 and 2040 have many more strange turns, for powers and small countries.'],
    ['Small countries matter', 'A lesser nation makes the power it is closest to stronger, and votes with it at summits.'],
    ['Simpler screens', 'Details are folded into one line. Tap a line to open it. Help and settings moved to Nation, Menu.'],
    ['A faster game', 'The computer needs about half the time for each day.']] },
  { n: 1, d: '31 December 2026', t: 'Four beginnings', l: [
    ['Start in 1936, 1950, 2000 or 2040', 'Lead a great power, a lesser nation, or a country you make yourself.'],
    ['War and peace', 'Commanders, peace conferences, civil wars, nuclear standoffs and winter weather.'],
    ['A world market', 'Oil, steel and food are bought and sold, and can run short.'],
    ['Your history book', 'Front pages, a story of every game, and achievements.']] } ];
globalThis.WN = (() => {
const KEY = 'duo-news', get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
// Anything the game keeps while somebody plays means this device is not new. Read once, before this session writes anything.
const played = get('duo-guide') == 'done' || ['duo1936-1', 'duo-feats', 'duo-books'].some(k => { const v = get(k); return !!v && v != '{}' && v != '[]'; });
let U = null, back = null; const top = ISSUES[0].n, seen = () => +(get(KEY) || 0);
const issue = (i, open) => `<details ${open ? 'open' : ''}><summary><span class="no">No. ${i.n}</span><b>${i.t}</b><span class="no">${i.d}</span></summary>${i.l.map(([t, x]) => `<h3>${t}</h3><p>${x}</p>`).join('')}</details>`;
const show = from => { let e = document.getElementById('news'); if (!e) { e = document.createElement('div'); e.id = 'news'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'What’s new'); document.body.append(e); }
  U.ui.play = false; back = document.activeElement; e.innerHTML = `<div class="sheet" tabindex="-1"><header><div class="mast">The Duo Dispatch</div><p>What’s new in Duo Supremacy</p></header><div class="in">${ISSUES.map((i, k) => issue(i, k == 0 || i.n > from)).join('')}</div><footer><button class="go" data-a="wnclose">${document.getElementById('start').hidden ? 'Back to the game' : 'Let’s play'}</button></footer></div>`; e.hidden = false; put(KEY, top); e.querySelector('.sheet').focus({ preventScroll: true }); };
const close = () => { const e = document.getElementById('news'); if (!e || e.hidden) return; e.hidden = true; e.innerHTML = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); };
document.addEventListener('keydown', e => { if (e.key == 'Escape') close(); });
// Called once when the game opens. A new player has missed nothing. Someone who played before this page existed gets the newest issues.
const boot = () => { if (!played) return put(KEY, top); const s = seen() || 1; if (s < top) show(s); };
const css = `#news{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:calc(12px + var(--t)) calc(12px + var(--r)) calc(12px + var(--b)) calc(12px + var(--l));background:#060d11d9}#news[hidden]{display:none}
#news .sheet{outline:0;display:flex;flex-direction:column;width:min(560px,100%);max-height:100%;background:#efe8d6;color:#221d16;border-radius:4px;box-shadow:0 12px 50px #000a;overflow:hidden}#news header{text-align:center;padding:14px 18px 9px;margin:0 18px;border-bottom:3px double #221d16}#news .mast{font:700 31px/1.05 Georgia,'Times New Roman',serif}#news header p{margin:5px 0 0;font-size:14.5px;color:#4a4334}
#news .in{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:4px 20px 10px;flex:1;min-height:0}#news details{border-bottom:1px solid #221d1640;padding:4px 0 8px}#news details:last-child{border:0}#news summary{display:flex;align-items:baseline;gap:10px;min-height:44px;padding-top:10px;cursor:pointer;list-style:none}#news summary::-webkit-details-marker{display:none}#news summary b{flex:1;font:700 21px/1.15 Georgia,'Times New Roman',serif}#news .no{font-size:13.5px;color:#5a5240;white-space:nowrap}
#news h3{font:700 16.5px/1.25 Georgia,'Times New Roman',serif;color:#221d16;margin:12px 0 2px}#news .in p{margin:0;font:400 16px/1.42 Georgia,'Times New Roman',serif;color:#2e291f}#news footer{padding:10px 18px 14px;border-top:1px solid #221d1630}#news footer button{width:100%;min-height:48px}
.stage .wn{position:absolute;left:calc(44px + var(--l));top:calc(18px + var(--t));min-height:44px;padding:8px 14px;background:#1c3742d0;border:1px solid var(--line)}@media(orientation:portrait){.stage .wn{left:calc(22px + var(--l))}}@media(orientation:landscape) and (max-height:520px){.stage .wn{left:auto;right:calc(76px + var(--r));top:calc(10px + var(--t))}}`;
const st = document.createElement('style'); st.textContent = css; document.head.append(st);
const join = u => { U = u; u.A.news = () => show(top); u.A.wnclose = close; };
return { played, show, close, boot, join, top, titleBtn: () => '<button class="wn" data-a="news">What’s new</button>' };
})();
