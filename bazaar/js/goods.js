// Everything that is bought and sold, in one table, and who wants it. Sixteen things: eight from the long street, four from the players' quarter, four from the old quarter round the well.
import { BUYERS, HINTS, PITCH as P0, PARROT as R0 } from './stories.js';

// p: what it is worth on an ordinary day. st: where it is sold. many: as the market speaks of it. one: a single piece. the: the piece in question. it: it, or them.
// pitch: what its own seller says of it when it is cheap, fair, dear. bird: what the parrot calls it
const T = {
  tea: { p: 2, st: 'main', many: 'tea', one: 'a chest of tea', the: 'the tea', unit: 'chests of tea' },
  brass: { p: 3, st: 'main', many: 'brass', one: 'a brass pot', the: 'the brass pot', unit: 'brass pots' },
  cotton: { p: 4, st: 'main', many: 'cotton', one: 'a bale of cotton', the: 'the cotton', unit: 'bales of cotton' },
  sandal: { p: 5, st: 'main', many: 'sandalwood', one: 'a bundle of sandalwood', the: 'the sandalwood', unit: 'bundles of sandalwood' },
  attar: { p: 6, st: 'main', many: 'attar', one: 'a case of attar', the: 'the attar', unit: 'cases of attar' },
  saffron: { p: 8, st: 'main', many: 'saffron', one: 'a tin of saffron', the: 'the saffron', unit: 'tins of saffron' },
  silk: { p: 10, st: 'main', many: 'silk', one: 'a bolt of silk', the: 'the silk', unit: 'bolts of silk' },
  pearls: { p: 16, st: 'main', many: 'pearls', one: 'a string of pearls', the: 'the pearls', it: 'them', unit: 'strings of pearls' },
  poster: {
    p: 3, st: 'second', many: 'posters', one: 'a poster', the: 'the poster', unit: 'posters', bird: 'The face on the wall',
    pitch: [['The film was a failure. The face was not. Take it.', 'They have changed the actress. I am selling the old one by weight.', 'Low, because it rained, and she ran. Only a little, at the chin.'],
    ['The ink is honest. The heroine, I cannot speak for.', 'Unroll it slowly. She does not like to be hurried.', 'Paste it high. Goats eat them.'],
    ['Men are peeling them off the walls at night. I have never been so flattered.', 'Dear. I had to be talked into parting with her.', 'There is one left with that expression. I could not get it again.']] },
  lock: {
    p: 4, st: 'third', many: 'locks', one: 'a lock', the: 'the lock', unit: 'locks', bird: 'The mouth that says no',
    pitch: [['Nobody is being robbed this month. It is terrible for trade.', 'Take two. An honest season does not last.', 'It has been in the window since Diwali. It has kept the window very well.'],
    ['Seven levers. I could open it. You could not.', 'Two keys. Give one to somebody you trust, and then worry.', 'Aligarh brass. Listen to it close. That is the whole of what I sell.'],
    ['Somebody was robbed on Tuesday. You see the price.', 'It is dear, and tonight they will all sleep.', 'I made it for a man with a great deal to hide. He found somewhere better.']] },
  rocket: {
    p: 5, st: 'second', many: 'rockets', one: 'a bundle of rockets', the: 'the rockets', it: 'them', unit: 'bundles of rockets', bird: 'The flower that shouts',
    pitch: [['They are last season\'s. They will go up. I do not promise where.', 'Take them before the damp does.', 'My father cannot hear them now. I am clearing the shelf that was his favorite.'],
    ['Green, then white, then a noise like a door. Stand back twelve paces.', 'I pack every one myself. I have all my fingers. That is my certificate.', 'Keep them dry, keep them upright, keep your brother-in-law away from them.'],
    ['There are four weddings and a governor this week.', 'Dear. Saltpeter has gone up, and it does not come down quietly.', 'These are the ones that hang in the air. I only do it when I am in the mood.']] },
  quilt: {
    p: 6, st: 'third', many: 'quilts', one: 'a quilt', the: 'the quilt', unit: 'quilts', bird: 'The field of small fields',
    pitch: [['It is a warm week. Nobody remembers that there are others.', 'Take it at that. It has been folded too long, and it sulks.', 'She never came back for it. It ought to be on somebody.'],
    ['That square was a wedding. That one was a school. Sleep under it, and you will not have to be told.', 'Eleven people are in that one. They got on very well.', 'I do not sew where the cloth was torn. I sew next to it. It holds better.'],
    ['Everybody is cold at once. It happens.', 'I was going to keep that one. I still may.', 'His mother has asked for it back. If you want it, want it now.']] },
  drum: {
    p: 9, st: 'second', many: 'drums', one: 'a drum', the: 'the drum', unit: 'drums', bird: 'The skin that remembers',
    pitch: [['It is a little deaf on the left side. So was my teacher.', 'The damp has got into the season. Take it, and warm it before you strike it.', 'Low. I need the peg for a better one.'],
    ['Do not hit it. Ask it something.', 'I heard you coming up the road. You walk in sevens. This is the drum for it.', 'Goat, and iron, and rice paste. The rest is whatever you did all day.'],
    ['There is one skin in a hundred like that. The other goats lived in vain.', 'A man is coming for it from Baroda. He walks in fours. I would sooner it were you.', 'Dear. It has started to answer.']] },
  inlay: {
    p: 11, st: 'third', many: 'inlay boxes', one: 'an inlaid box', the: 'the box', unit: 'inlay boxes', bird: 'The room with no door',
    pitch: [['There is a star missing in the corner. I know where it is. It is in my knee.', 'People have nothing to keep, this month.', 'Take it at that. I have forgotten how the last drawer opens, and it is embarrassing me.'],
    ['It has three drawers. You have found two. Good.', 'Ivory, ebony, tin. Nine hundred pieces, and I still talk to my wife.', 'Put a letter in it. In forty years somebody will be very angry, or very happy.'],
    ['A lawyer is buying them. All the ones that lock. I did not ask.', 'My eyes made that one. I do not have those eyes now.', 'Dear. The fourth drawer is included, if you can find it.']] },
  zari: {
    p: 15, st: 'second', many: 'gold-thread costumes', one: 'a gold-thread costume', the: 'the costume', unit: 'costumes', bird: 'The king for one night',
    pitch: [['The play closed on Monday. The king is available.', 'He sweated in it. All the great ones did. I have taken that off the price.', 'My daughters want the hook it hangs on.'],
    ['Lift it. That is what a crown weighs, spread out.', 'From the back row it is gold. From here it is very nearly gold.', 'It has died eleven times, and always got up again.'],
    ['Three companies want him. He has never been so loved off the stage.', 'That is real thread. I put it in for myself. Nobody was supposed to notice.', 'Dear. A real prince sent for it. He wishes to look like one.']] },
  emerald: {
    p: 22, st: 'third', many: 'emeralds', one: 'an emerald', the: 'the emerald', unit: 'emeralds', bird: 'The green hour',
    pitch: [['It has a garden in it. Some people do not like to see the garden. Take it.', 'I cut that one on a bad morning. You would not know. I know.', 'Low. I have to pay the man for my spectacles, which do nothing.'],
    ['Listen. No, listen. A good one rings lower.', 'Hold it to your eye, and look at the street. Better, is it not?', 'There is a flaw. Without it I would not believe in the stone.'],
    ['I may not see to cut another. I am not saying it for the price. It is in the price.', 'A family has sold it. They came one at a time to say goodbye.', 'Look at it by the north window, and then sit down.']] },
};
export const GOODS = T, ALL = Object.keys(T), BASE = ALL.filter(g => T[g].st === 'main'); for (const g of ALL) { const q = T[g]; q.it = q.it || 'it'; q.pitch = q.pitch || P0[g]; q.bird = q.bird || R0[g]; }
const pick = k => Object.fromEntries(ALL.map(g => [g, T[g][k]]));
export const PRICE = pick('p'), NAMES = pick('many'), PITCH = pick('pitch'), PARROT = pick('bird'), UNIT = pick('unit');
// what was once sold where the lanterns were. Whoever still has any is given what it was worth
export const LOST = { news: 3, key: 4, echo: 5, sleep: 7, shadow: 9, map: 11, rain: 12, moon: 18 };
const cap = s => s[0].toUpperCase() + s.slice(1);
// {g} silk, {one} a bolt of silk, {the} the silk, {it} it; with a capital, the same with a capital
export const fmt = (t, g) => t.replace(/\{(\w+)\}/g, (m, k) => { const q = T[g], l = k.toLowerCase(), v = l === 'g' ? q.many : q[l]; return v === undefined ? m : k === l ? v : cap(v); });

// ---- who sells what: shop id, thing
export const SELLS = { tea: 'tea', brass: 'brass', cotton: 'cotton', sandal: 'sandal', attar: 'attar', spice: 'saffron', silk: 'silk', pearl: 'pearls', hoarding: 'poster', costume: 'zari', rockets: 'rocket', drums: 'drum', locks: 'lock', quilts: 'quilt', inlay: 'inlay', gems: 'emerald' };
// ---- who buys, on the other two streets, and what they call out
export const WANTED = {
  edward: { wants: ['lock', 'tea'], call: ['A lock, for the film cupboard. And tea. There are four reels to go, and I know how it ends.', 'Have you a lock? Somebody has been taking home the last reel.', 'Tea, please. Strong. I have to watch it again at six.'] },
  natak: { wants: ['silk', 'pearls', 'emerald'], call: ['Silk, my dear, or pearls. An emerald, if you are serious. They look at me from the ninth row, and they know.', 'She is to be a queen on Saturday. I have the walk. I need the silk.', 'Paste, they tell me. Glass, they tell me. Show me one real stone, and I will play it better.'] },
  tache: { wants: ['attar', 'cotton'], call: ['Attar, for the wax. Cotton, for the cheeks of fat ministers.', 'A villain smells of attar. It saves the author a page.', 'Cotton? I have a whole council of elders to stuff by tonight.'] },
  magic: { wants: ['lock', 'inlay', 'silk'], call: ['A lock I have not met. A box I cannot open. A yard or two of silk. It is for my profession.', 'Bring me a lock, senhor. I am getting out of all the ones I own.', 'Have you a box with a drawer too many? I shall know what to do with it.'] },
  circus: { wants: ['quilt', 'cotton'], call: ['Quilts. We sleep in the wagons, and the lion has the good one.', 'Cotton, for the net. A quilt, for under the net. I am not nervous. My mother is.', 'Have you a quilt? Up there it is the only thing I think about.'] },
  akhara: { wants: ['saffron', 'sandal', 'brass'], call: ['Saffron, for the milk. Sandalwood, for the skin. A brass pot that cannot be bent. They bend them.', 'Eleven wrestlers, two buckets of milk, no saffron. You see my position.', 'Sandalwood? It is for after. Nobody writes about after.'] },
  bakery: { wants: ['tea', 'saffron'], call: ['Saffron for the buns. Tea, for the baker.', 'I was up at two. Have you tea? Have you a great deal of tea?', 'A pinch of saffron in four hundred buns, and they all say it is their mother\'s.'] },
  harmonium: { wants: ['brass', 'sandal'], call: ['Brass, for the reeds. Good brass. I shall hear it if it is not.', 'Sandalwood, for the keys. It keeps the insects out, and the amateurs in.', 'Walk a little more quietly, if you would. Have you any brass?'] },
  teeth: { wants: ['tea', 'inlay'], call: ['Tea, please. My father would weep at what they drink here. And a box, with small drawers. For the teeth.', 'Have you an inlaid box? They want to keep it, and then they leave it on my chair.', 'Good morning. Tea? No, I am asking you for some.'] },
  peep: { wants: ['brass', 'quilt'], call: ['Brass, to mend the king of England. His hinge has gone.', 'A quilt, young sir. I have shown them Simla for fifty years, and I am the one who is cold.', 'See Delhi, see Paris, and have you any brass?'] },
  well: { wants: ['brass', 'cotton'], call: ['Brass pots. They drop them. I hear them all the way down.', 'Cotton, for rope. The old one has begun to talk.', 'It has eaten another pot. Have you brass?'] },
  stars: { wants: ['saffron', 'emerald'], call: ['Mercury is weak in this street. I need an emerald. Also saffron, for Jupiter, who sulks.', 'You were going to come today. I had it down for yesterday. Have you saffron?', 'An emerald, for a client. His troubles are not in the stars, but he can afford them.'] },
  letters: { wants: ['attar', 'sandal'], call: ['Attar, for the ones to a sweetheart. Sandalwood, for the ones to a landlord. It softens nobody, but one tries.', 'Have you attar? One drop in the fold. It does more than I do.', 'Sandalwood shavings, for the drawer. There are letters there that nobody has called for.'] },
  school: { wants: ['poster', 'drum'], call: ['Posters, please. They learn to read from them faster than from me.', 'A drum. The bell was melted down for a governor.', 'Have you a poster? With large letters, and nobody kissing.'] },
  things: { wants: ['zari', 'poster', 'brass'], call: ['A costume with a history. A poster with a tear in it. Brass that somebody cried over.', 'Bring me something that was once in a front room.', 'Old zari I would take. New zari I would take, and wait.'] },
  clay: { wants: ['saffron', 'zari'], call: ['Saffron, for the yellow horse. Gold thread, for his reins. He is going a long way.', 'They stand in the fields till the rain has them. I like them to go well dressed. Have you zari?', 'Saffron? I use it where nobody will see. The horse knows.'] },
  sweets: { wants: ['saffron', 'rocket'], call: ['Saffron! I am down to coloring them with conversation.', 'Rockets, for the shop\'s birthday. I am forty this year. The shop is. I am a good deal more.', 'Have you saffron? There is a bride who counts the threads.'] },
  tower: { wants: ['rocket', 'drum'], call: ['Have you a rocket? It is not for the birds. It is for me.', 'I have saved up. All of the boys have. We want a drum, or else a rocket.', 'The birds will not mind. I have explained it to them.'] },
  midwife: { wants: ['cotton', 'sandal'], call: ['Cotton. They all arrive with nothing on.', 'Sandalwood, for the smoke. It tells the house to be quiet.', 'Cotton, child. And stand up straight. I went to a great deal of trouble over you.'] },
  khadi: { wants: ['cotton', 'drum'], call: ['Cotton. Not mill cotton. I can tell, and so can the police.', 'A drum, for a procession. No, I cannot tell you which one.', 'Have you raw cotton? There are forty women here, and forty wheels, all humming.'] },
};
// ---- a third of those who were always here have begun to want something from further off
const ALSO = {
  lobo: ['lock', 'A lock, too, for the strongroom. The last one went ashore with the key.'], dinshaw: ['poster', 'And a poster, if you have one. For the boardroom. I want to see their faces.'], whitlock: ['quilt', 'It is a cold house, at four in the morning. Have you such a thing as a quilt?'],
  steward: ['emerald', 'An emerald, if there is one. She has been looking out at the garden.'], uncle: ['rocket', 'And rockets! She was afraid of them, as a child. She used to hold on to my ear.'], begum: ['zari', 'My lady asks for a costume. The one from the theater. I am not to say that it is for her.'],
  delacourt: ['inlay', 'I look also for a box, inlaid, with a drawer that lies. Paris is quite full of letters.'], okada: ['drum', 'Also a small drum, please. My son has written to ask me what India sounds like.'], halvorsen: ['quilt', 'A quilt, I would take. My wife says I may bring home one thing that is not a barrel.'],
};
for (const b in BUYERS) if (BUYERS[b].at === 'lane') delete BUYERS[b]; // nobody lives there now
for (const b in ALSO) if (BUYERS[b] && !BUYERS[b].wants.includes(ALSO[b][0])) { BUYERS[b].wants = [...BUYERS[b].wants, ALSO[b][0]]; BUYERS[b].call = [...BUYERS[b].call, ALSO[b][1]]; }
// ---- what is overheard about the new things. Most of it is true
Object.assign(HINTS, {
  poster: { up: [['They are putting up a second screen at the Edward.', 'Then they will want a second face.'], ['Somebody has torn down every heroine from here to Grant Road.', 'The police?', 'Admirers.']], down: [['It has been raining on the hoardings since Sunday.', 'And the paint?', 'It is on the goats.'], ['The new film has no heroine in it.', 'Then what do they paint?', 'A train.']] },
  lock: { up: [['They took the door as well.', 'The door?', 'It was a good door.'], ['The banker\'s cook has been buying keys.', 'For which lock?', 'That is what the banker asked.']], down: [['Nothing has been stolen for a month.', 'You sound sorry.', 'My cousin makes the hasps.'], ['They have caught him.', 'The one with the rope?', 'The one with the ladder. The one with the rope retired.']] },
  rocket: { up: [['Four weddings on Thursday. The pandit is hiring a bicycle.', 'And the noise?', 'Ordered.'], ['The governor is coming. They want something in the air.', 'Flags?', 'Louder.']], down: [['The fire brigade has written a letter.', 'To whom?', 'To everyone.'], ['She has made eight hundred, and the bride\'s father has died.', 'So they will wait a year.', 'Gunpowder does not like to wait.']] },
  quilt: { up: [['My breath showed this morning.', 'In Bombay?', 'I called my wife to look.'], ['They are opening the night shelter. Two hundred beds.', 'With what on them?', 'That is what they are asking.']], down: [['I slept on the roof again.', 'So did I. So did the landlord.'], ['The mission has sent a shipload of blankets.', 'Are they warm?', 'They are gray.']] },
  drum: { up: [['Every theater is rehearsing, and there is one drummer between them.', 'Can he manage?', 'He runs.'], ['The goats have had a good year.', 'So?', 'So nobody is selling the skins.']], down: [['The new plays have a piano.', 'What for?', 'For feelings.'], ['Three pupils have left the Ustad.', 'He was too hard?', 'He told them that they walked badly.']] },
  inlay: { up: [['A lawyer from Poona is buying boxes.', 'What for?', 'He would not say. He tapped the bottom of every one.'], ['The old man\'s hands are shaking.', 'Then there will be fewer.', 'There will be the ones there are.']], down: [['They make them in Germany now. By machine.', 'With the drawers?', 'With a picture of the drawers.'], ['A whole house was sold up on Tuesday. Forty boxes.', 'Anything in them?', 'Buttons.']] },
  zari: { up: [['Two companies are playing the same king.', 'The same night?', 'The same crown.'], ['The Baroda people have sent for costumes. A cartload.', 'For a play?', 'For a wedding. It is harder to tell than you think.']], down: [['The Mandali has closed for want of a hero.', 'What happened to him?', 'He got married.'], ['They are melting old zari for the silver.', 'How much is there in it?', 'Enough to be sorry.']] },
  emerald: { up: [['An old family is not selling after all.', 'Which stone?', 'The one they all wanted to be buried with.'], ['The astrologers have agreed on something.', 'On what?', 'Green.']], down: [['A box of stones has come in from Rangoon. Green as frogs.', 'Real?', 'Some of the frogs were.'], ['The cutter has sold three this week. He is afraid of the dark coming.', 'Poor man.', 'Poor prices.']] },
});
