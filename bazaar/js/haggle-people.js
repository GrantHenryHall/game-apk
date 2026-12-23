// Those who come to your own door, and what they say there. Each is one conversation, or several on different days.
//   open   what follows the first price          -  they go on talking        +  they go on, and move toward you with the price
//   >      what you say, dryly, if you are still standing there                last   as far as they mean to go
//   over   it was not as far as they meant       gone  you stood too long     yes    it is agreed
//   no     you stepped away, and they go         back  you stepped away, and they do not like it
//   fair, dear, left   how they greet you on another day, after a good price, a hard one, or none
//   wish   what they would like you to find      ==    the next time
// {the} is the thing on the counter, {one} is one of them, {g} is what the trade calls it, {it} is it.
import { GOODS } from './goods.js';

// g: what they come for. m: what they will go to, as a part of what the street pays. o: where they begin, as a part of that.
// n: how many silences they can stand. b: how often their last word is not their last. p: how likely they are to walk when you turn away.
const N = (g, m, o, n, b, p, x = {}) => ({ g: g.split(' '), m, o, n, b, p, ...x });
const SMALL = 'tea brass cotton poster lock rocket', HOUSE = 'brass cotton quilt lock tea sandal', FINE = 'silk attar pearls saffron inlay zari emerald', ANY = Object.keys(GOODS).join(' ');
export const WHO = {
  hira: N(SMALL + ' sandal attar quilt', [1.3, 1.5], .6, [3, 4], 0, .1, { story: 1, first: 1, look: ['girl', { c: [0xe8a020, 0xc8284c, 0xf4c850, 0xe0b088], scale: .8 }] }),
  dahya: N('silk saffron brass sandal attar rocket pearls', [1.3, 1.65], .62, [4, 6], .4, .1, { look: ['merchant', { c: [0xf4ead0, 0xfffaf0, 0xb82030, 0xd8a880], belly: 0, grey: .7, specs: 1, cane: 0 }] }),
  chunilal: N('brass silk quilt inlay sandal attar', [1.45, 1.8], .55, [4, 5], .3, .05, { story: 1, look: ['clerk', { c: [0x7a6a4a, 0xf0e4cc, 0xa03028, 0xd8a47c], belly: 1, tache: 1, grey: .2 }] }),
  perrin: N('silk brass poster drum rocket inlay emerald', [1.5, 1.9], .72, [2, 3], 0, .75, { rich: 1, look: ['british', { c: [0xc8b080, 0xc8b080, 0x7a1a28, 0xffd8c4], grey: 0, hat: 'topi', cane: 0 }] }),
  jivi: N('cotton brass quilt silk saffron tea', [1.25, 1.5], .42, [6, 8], .9, 0, { sport: 1, look: ['woman', { c: [0x2a2030, 0xb82030, 0xf0b030, 0xc89870], veil: 1, grey: 1, scale: 1.0 }] }),
  hukam: N('silk brass lock sandal pearls emerald cotton', [1.1, 1.25], .55, [6, 8], .7, .15, { look: ['marwari', { c: [0xfaf4e4, 0xfaf4e4, 0xd84a18, 0xd2a07a], grey: .8, belly: 1 }] }),
  vinayak: N('attar silk poster drum sandal inlay', [1.3, 1.6], .6, [3, 5], .2, .2, { story: 1, look: ['clerk', { c: [0x2a4a5a, 0xf4ecd8, 0x2a2a30, 0xdcae88], grey: 0, specs: 1, hat: 'hair' }] }),
  bhogilal: N('brass tea sandal lock inlay cotton', [1.1, 1.3], .8, [3, 4], 0, .7, { story: 1, look: ['merchant', { c: [0xa89878, 0xe8dcc4, 0x7a4030, 0xd2a07a], belly: 0, grey: .95, cane: 1 }] }),
  guard: N('tea brass poster silk attar quilt rocket', [1.5, 1.9], .6, [2, 3], 0, .55, { look: ['sepoy', { c: [0xf4f0e8, 0x1f2a4a, 0x1f2a4a, 0xdcae88], hat: 'cap', tache: 1, grey: .2 }] }),
  pandu: N('silk brass lock attar poster drum', [1.2, 1.4], .7, [3, 4], 0, .5, { look: ['plain', { c: [0x3a6a9a, 0xe8dcc4, 0xe8a030, 0xcf9c76], grey: 0, hat: 'cap', tache: 0 }] }),
  baptista: N('saffron tea brass silk sandal', [1.4, 1.75], .7, [3, 5], .5, .2, { look: ['goan', { c: [0xfaf6ec, 0xf4ecd8, 0xc82030, 0xd6a47e], belly: 1, grey: .4, cane: 0 }] }),
  rukhsana: N('cotton quilt brass sandal tea', [1.1, 1.3], .72, [3, 4], 0, .2, { story: 1, soft: 1, look: ['woman', { c: [0x1f7a70, 0xf4ecd8, 0xf4c850, 0xe2b692], veil: 1, grey: 0 }] }),
  nawab: N(FINE, [1.0, 1.12], .93, [1, 2], 0, 1, { proud: 1, look: ['muslim', { c: [0x5a2a5a, 0xf4e8d0, 0xd8b050, 0xe9c2a2], hat: 'topi2', beard: 1, grey: .3, cane: 1 }] }),
  omen: N(ANY, [1.4, 1.9], .5, [5, 6], 0, .4, { look: ['plain', { c: [0xe0a838, 0xf0e4cc, 0xb82030, 0xd6a47e], hat: 'pagdi', belly: 1, grey: .3 }] }),
  pathan: N('silk lock drum emerald pearls quilt saffron tea', [1.3, 1.6], .75, [3, 4], .5, .3, { look: ['muslim', { c: [0xe8dcc4, 0xe8dcc4, 0x2a5a8a, 0xe9c2a2], hat: 'turban', beard: 1, scale: 1.3, grey: .1 }] }),
  strand: N('brass inlay zari drum quilt lock poster', [1.6, 2.1], .45, [4, 6], .5, .3, { rich: 1, look: ['british', { c: [0xb8a888, 0xe8dcc8, 0x3a5a3a, 0xffd8c4], hat: 'boater', specs: 1, grey: .9, cane: 0 }] }),
  arvind: N('tea lock poster cotton brass quilt', [1.05, 1.25], .7, [4, 5], .2, .3, { look: ['clerk', { c: [0xf4ecd8, 0xf4ecd8, 0x3a5a8a, 0xdcae88], hat: 'hair', specs: 1, grey: 0, satchel: 1, tache: 0 }] }),
  ismail: N('brass sandal attar quilt silk drum saffron', [1.3, 1.6], .7, [3, 4], .2, .2, { once: 1, look: ['muslim', { c: [0x8a4a2a, 0xf0e4cc, 0xf4ecd8, 0xd6a47e], hat: 'skull', beard: 0, tache: 1, grey: 0 }] }),
  rampyari: N(FINE + ' brass quilt', [1.4, 1.8], .8, [2, 3], 0, .1, { rich: 1, look: ['woman', { c: [0xd8307a, 0xe8a020, 0xf4c850, 0xdfb08c], grey: .3 }] }),
  mulji: N(ANY, [1.0, 1.15], .7, [4, 5], .5, .6, { look: ['merchant', { c: [0xd8c8a8, 0xfffaf0, 0x1f6a5a, 0xdfb08c], belly: 1, grey: .5 }] }),
  abbott: N('tea cotton quilt poster lock brass', [1.12, 1.2], 1, [1, 1], 0, 1, { fixed: 1, look: ['memsahib', { c: [0xc8ccd0, 0xf4f0e8, 0x5a6a7a, 0xffd8c4], grey: .8 }] }),
  kallu: N('lock inlay pearls emerald brass silk', [1.4, 1.75], .75, [2, 4], 0, .3, { look: ['plain', { c: [0xc8b090, 0xe8dcc4, 0x8a5a3a, 0xcf9c76], hat: 'hair', grey: .5, tache: 1 }] }),
  dhondu: N('saffron brass tea sandal', [1.2, 1.4], .7, [3, 4], 0, .2, { soft: 1, look: ['plain', { c: [0xf4ecd8, 0xf4ecd8, 0xe8a030, 0xcf9c76], hat: 'turban', grey: .8, tache: 1 }] }),
  winner: N(FINE + ' drum rocket', [1.6, 2.2], .62, [2, 3], .2, .4, { rich: 1, look: ['merchant', { c: [0xe8d8b0, 0xfffaf0, 0xe8307a, 0xe5bb98], belly: 1, grey: .1 }] }),
  kamala: N('brass cotton tea saffron quilt lock', [1.15, 1.35], .72, [2, 4], 0, .3, { soft: 1, look: ['woman', { c: [0x2a8a4a, 0xe8a020, 0xc82030, 0xe5bb98], grey: 0, scale: 1.06 }] }),
  dinbai: N('silk pearls attar inlay emerald zari sandal', [1.6, 2.0], .6, [2, 3], 0, .8, { rich: 1, proud: 1, look: ['woman', { c: [0xb8a8d0, 0xf4f0f4, 0xd8c8e8, 0xf0c8a4], grey: .8, scale: 1.14 }] }),
  joao: N('silk brass quilt attar pearls saffron', [1.3, 1.7], .65, [3, 4], .3, .2, { look: ['sailor', { c: [0xf4f0e4, 0x1c3058, 0xf4f0e4, 0xdcae88] }] }),
  daruwala: N('brass lock tea inlay sandal silk', [1.35, 1.6], .5, [4, 5], .3, .3, { look: ['parsi', { c: [0xf4ecd8, 0x3a3a44, 0x2a2830, 0xf0c8a4], grey: .7, belly: 1 }] }),
  // those who keep shops of their own, and have shut them for a quarter of an hour
  clock: N('brass tea lock sandal', [1.2, 1.45], .7, [3, 5], .3, .2, { known: 1 }),
  books: N('tea sandal inlay quilt poster', [1.05, 1.25], .72, [3, 5], .2, .2, { known: 1 }),
  natak: N('silk zari pearls attar emerald', [1.4, 1.8], .55, [4, 6], .8, .1, { known: 1 }),
  school: N('poster drum cotton tea brass', [1.2, 1.25], .92, [2, 3], 0, .6, { known: 1, day: 4 }),
  akhara: N('attar silk saffron poster sandal', [1.3, 1.6], .7, [3, 4], 0, .1, { known: 1 }),
  teeth: N('tea inlay brass silk', [1.25, 1.5], .75, [3, 4], .2, .3, { known: 1 }),
  tache: N('attar cotton silk sandal', [1.2, 1.5], .6, [3, 5], .5, .2, { known: 1 }),
  stars: N('saffron emerald brass silk', [1.3, 1.6], .6, [3, 4], .3, .3, { known: 1 }),
  tower: N('rocket drum brass poster lock', [1.0, 1.2], .6, [3, 4], .3, .05, { known: 1 }),
  midwife: N('cotton sandal brass quilt', [1.1, 1.3], .75, [2, 3], 0, .3, { known: 1 }),
  // those who come to sell. here m is what they ask, o what they will come down to as a part of that
  ramaben: N('pearls', [.95, 1.1], .6, [3, 4], 0, .3, { sell: 1, story: 1, soft: 1, look: ['woman', { c: [0xfaf6ec, 0xfaf6ec, 0xe8e0d0, 0xe0ae84], veil: 1, grey: .8 }] }),
  olsen: N(ANY, [.5, .6], .55, [3, 4], .3, .2, { sell: 1, odd: 1, look: ['sailor', { c: [0x2a3a5a, 0x2a3a5a, 0x7a8aa0, 0xffd2b8], scale: 1.3 }] }),
  nathu: N('lock', [.7, .8], .4, [4, 5], 0, .5, { sell: 1, story: 1, day: 2, look: ['boy', { c: [0x8a7a5a, 0x9a8a6a, 0xc82030, 0xcf9c76], scale: .92 }] }),
  fatima: N('zari', [.95, 1.1], .6, [4, 5], .4, .3, { sell: 1, look: ['woman', { c: [0x8a1a4a, 0xe8b040, 0xf4c850, 0xe9c2a2], grey: .5, scale: 1.12 }] }),
  tukaram: N('cotton', [.75, .85], .6, [3, 4], .2, .3, { sell: 1, look: ['plain', { c: [0xd8c8a8, 0xd8c8a8, 0xc8502c, 0xcf9c76], hat: 'cap', grey: .3 }] }),
  imam: N('drum', [.9, 1.05], .55, [3, 4], 0, .4, { sell: 1, soft: 1, look: ['muslim', { c: [0xf0e4cc, 0xf0e4cc, 0x5a7a5a, 0xdfb08c], hat: 'skull', beard: 1, grey: 1 }] }),
  desai: N('inlay', [.9, 1.05], .5, [3, 5], .5, .4, { sell: 1, look: ['clerk', { c: [0x2a2a34, 0xf4ecd8, 0x8a1a20, 0xe5bb98], grey: 0, hat: 'cap' }] }),
  anthony: N('silk tea brass saffron', [.85, 1.0], .55, [3, 4], .3, .3, { sell: 1, look: ['goan', { c: [0xf8f4ea, 0x2a2830, 0x2a2830, 0xd6a47e], grey: .8, cane: 0 }] }),
};

const TEXT = `
@hira
open Good morning. I am Hira. I am eight. I am to start with that.
> Good morning. And then?
- Then you say nothing, and I am to look at my feet.
+ You did say nothing! So now it is this.
> What else did she tell you?
- If you step up to me, it is sold, and I must not jump. If you step away, I am to look sad. I have practiced.
> And if I only stand here?
+ Then I go up. But only until the cloth is empty, she said. You would not go on after that, she said. You have a kind back.
last That is all there is in the cloth. You may look. There is a button, but it is mine.
gone She said that some people do not stop. She said, then say thank you, and walk, and do not cry until the corner.
yes I did it! I am not to say that. I did not say it.
no This is my sad face.
back You stepped away! Then I have a different number. I was hoping you would.
==
fair It is me. I have been practicing on my uncle. He owes me four rupees.
dear It is me. My mother says that you may look kind from the back, but she would like to see the front.
left It is me. I have changed the sad face. It was too sad. People gave me things.
open My mother has a cough, so I do all of it now. The stairs, the water, and you.
> Who cooks?
- I do. I stand on the tin. The tin says "Biscuits," so it is a good tin.
+ She said to tell you that the rice was very nice. It was not. I was there.
> Is there a doctor?
- He came. He looked at her, and then he looked at the room, and he did not write down the price.
+ That is with the button. I asked it, and it said that it did not mind.
last That is all of it. She does not know I have come. She thinks that I am at the pump.
yes I shall tell her that you were hard. She likes it when I have beaten somebody.
==
fair It is me. You need not say good morning. I am in a hurry, I am a grown-up now.
dear It is me. I have not got long. She is by herself.
left It is me. I nearly went to the other shop. Their backs are all wrong.
open I need {it} for her room. She looks at the wall all day, and there is nothing on that side.
> How is the cough?
- It has gone quiet. The doctor does not like it quiet. I liked it.
+ She told me a story, and in the middle she asked me to finish it. She has never done that.
> And did you?
- I made them all live. There was a crocodile, too. He lives as well.
last There is no more. I am not doing the face. This is only my own one.
gone All right. I am not cross. I have not got the time.
yes I will put it where she can see. Then she will have to turn over.
==
fair It is me! Say nothing. You are good at that. Look over there, by the post. Do not look!
dear It is me! Do not look, but there is somebody by the post, and she has a list, and you are on it.
left It is me! Look by the post. No, do not look!
open She walked here. All of it, on her own feet, with me in front. She is only getting her breath.
> That is your mother?
- She wished to see your front. She says it is as she thought. She says that you must eat more.
+ She says, too, that I have been paying too much for weeks, and that she is never ill again.
> Tell her that she taught you very well.
- I will not. She will want to come every time.
last And that is a number I made up by myself. It is not on the list. It is for you, because you have only got a clerk.
yes She is waving. You may wave back. Small. That is enough.

@dahya
open My daughter is to be married on Thursday. I tell you that, so that you will be kind.
> To whom?
- A boy in the railway. He is twenty-two, and there is a pension already.
+ The mother has made a list. {The} is on it. It is under the elephant.
> There is to be an elephant?
- There was. We have come down to a horse. The horse is thinking about it.
+ I have sold the upper room. I still go up. I sit on the stairs.
- She does not know. She believes that I have grown fond of the stairs.
+ She asked me yesterday, Bapuji, can we afford it? I said, afford what? I was so good. I nearly believed myself.
last That is the horse's money. He can walk. He has a very good position.
over And that is what I had put by for the photograph. We shall simply have to remember it.
gone I see. I forgot that you have no daughter. How would you know? Good day.
yes Thank you. If you hear a band on Thursday, and it is a bad one, that is us.
no No? I shall tell her mother that it was the wrong color.
back Wait, wait. I have been adding it up wrongly. I have been doing that since March.
==
fair She is married. The house is so quiet that I came out to hear somebody say a price.
dear She is married. I have forgiven everybody, even you. It was the band. They were so bad.
left She is married. We managed without. She said that she had never liked it, and I have never been so happy to be lied to.
open It is for the upper room. I have rented it back, by the week. One has to put something in it.
> And the stairs?
- I walk straight past them now. Like a man with an appointment.
+ She writes every day. It is mostly about the kitchen. I read it out loud, and my wife corrects her.
> Is she happy?
- She has not said so. She said that he hums. One does not mention a man's humming if it is going badly.
+ I put her bed against the other wall. Then I put it back. Then I came here.
last That is what I have. I find that I do not need very much, all of a sudden. It is terrible.
yes I will tell you where I shall stand it. In the window. She will see it from the corner, when she comes.

@chunilal
open It must look exactly as if it has been in my house for nine years.
> Why nine?
- My wife is at Nasik, with her sister. She comes home on Friday. She will look at the shelf before she looks at me.
+ There was one there. I lent it to a friend. In a manner of speaking. In the manner of cards.
> You lost it.
- I had two queens! You are a merchant, you have seen a balance sheet. What would you have done, with two queens?
+ She was given the first one by her mother. The mother is alive. The mother visits.
last I can go to that. Then I must walk home. It is four miles, and I shall use them to think of what I was doing.
over There. That is my watch money. She will not ask me the time. She will tell me the time.
gone You are enjoying this. No, you are. I shall go to a man with a worse memory.
yes I will drop it a little. Once. On the corner where the other one had a dent.
no Then I am finished. I will say that there were thieves, and that they had taste.
back Come back! You have not got a wife. You do not understand Fridays.
==
fair It is you. Good. Do not greet me too warmly. We have never met.
dear You! You had the coat off my back, and I have to come back for the lining.
left You turned me away, before. I told her about the thieves. She has been asking the neighbors to describe them.
open It is worse. She said nothing. She picked it up, and she put it down, and she said, how clean it is.
> That is all?
- For six days. "How clean it is." She said it to the milkman.
+ So now it has to have a sister. If there are two, you see, then nobody is looking at the one.
> You could tell her.
- I have been married for nineteen years. I have told her things twice. We still speak of both.
+ She has begun to hum. She only hums when she is counting.
last That is everything, and I have sold my umbrella. If it rains, that will need a story too.
yes If anybody should ask you, I came in to inquire about the time.
==
fair Good morning. I am not hiding. You will notice that I am standing quite straight.
dear Good morning. You may charge me what you like. I have nothing left to be afraid of.
left Good morning. I have come in by the front this time.
open I told her. The cards, the queens, you, the dent. All of it, on my feet, by the shelf.
> And what did she say?
- She said that she knew before she had put her bag down. The old one had been in the pawnbroker's window. She walked past it, coming from the station.
+ She bought it back. It was in the cupboard the whole time. She was waiting to see how many I would bring her.
> How many had you brought?
- We have three. The mother is coming on Sunday. She will think that we have done well.
+ She wants another. She says that she has grown to like me, when I am frightened.
last That is my own money, out of my own pocket, and I can say where I got it. Listen to how that sounds!
yes She is waiting at the corner. She said, go in by yourself, and we shall see what you pay.

@perrin
open I say, is that all right? One never quite knows. Is it frightfully low?
> It is a beginning.
+ Right. Yes. I rather thought so. Then shall we say this?
- It is for my sister, at Cheltenham. She thinks that I am having adventures. I am in Stores.
+ You are being awfully decent about it. You have gone quite quiet. Is it that I have not taken my hat off?
last Look here, I have made a hash of this. That is what I have, and I shall not look at your face any longer.
gone I have been rude in some way. I can tell. I do beg your pardon. I will just go out backward.
yes Oh, good. Oh, I am so glad. I thought we should both have to go on.
no No, quite. Quite right. I should not sell to me, either.
back I say! Sorry. I seem to have more than I thought.
==
fair Hello! It is Perrin. You will not remember. I said "frightfully" a good deal.
dear Hello again. The fellows tell me that I paid rather through the nose. I said that you had been so kind about it.
left Hello. I went away backward, last time. I hit a cow.
open My sister wrote. She says that it smells of India. I had packed it in with my boots.
> Then she was not wrong.
+ I am being sent up to the hills. Accounts. They count the blankets there, and I am to count the counting.
- I had a map of all this, when I was nine. I had colored it in. There were tigers, here. This was all tigers.
+ Do you know that you are the only person who has asked me nothing at all this week?
last I had better stop there. I have stopped, look. I am quite calm.
yes Thank you. If I ever do have an adventure, I shall come and tell you first.

@jivi
open Do not look like that. I have only just started. I have come eleven miles for this.
> For {the}?
- For the argument. My daughter-in-law agrees with me. It is like living with a curtain.
+ There. I have moved. Now you be angry. My cousin at Mandvi used to throw his cap.
> I am very angry.
- You are not even trying! Your chin is all wrong. Say that I am robbing your children.
+ I had a husband who said yes to everything. Forty years. I used to go out to the well and quarrel with the bucket.
> You are robbing my children.
- Better! He has no children, and he is hurt about them already.
+ I once got a camel down to six rupees. The man wept. We are still friends. He is dead.
last That is my last word. I have several.
over That was not my last word. That was the one before. This is it.
gone He just stands there. It is like bargaining with the sea. I have enjoyed myself very much. I am going home.
yes Done. Oh, that was good. I have not been so well since the wedding.
no Go on, go! I know that walk. My husband never had it in him.
back Ha! Come back here. I taught that walk to half of Kutch.
==
fair You. The quiet one. I have been telling them about you. They think that I made you up.
dear You. You beat me the other day. I did not sleep. I lay there and I was twenty-five.
left You. We did not finish. I have been answering you in my head for days.
open I shall start lower than is decent. It gives us both somewhere to go.
> My poor children.
- He remembers! Now, that is a merchant. Put your hand on your heart. The other side.
+ They want to buy me a chair. To sit in, on the step. I know what comes after a chair.
> What did you say?
- I asked what it cost. They told me, and I said, too much. They had not even asked for a reduction. My own blood!
+ All right. That is the chair, and it is going into your pocket. I would sooner stand.
last My last word. I mean it, this time. I meant it the other times, too.
over I found one more in my sleeve. How did that get there?
yes Good. Do not carry it for me. If I have to be old, I will be old with something under my arm.

@hukam
open I do not ask you to be reasonable. I ask you to be quick. I have a man coming, and he owes me money.
> There is no hurry.
- There is not. I said it to see what you would do.
- You did nothing. It is correct. I was taught it by my uncle, with a stick.
+ I will tell you where I made that. I made it by sitting still. I walked here from Shekhawati. After that I sat down.
> And who comes to you?
- Everyone. In the evening. They look at the ceiling, first. It is a very well-known ceiling.
+ That is half a rupee for your silence. I have paid more for worse conversation.
- I lend to men who need things. You sell things to men who want them. It is the nicer end of the same stick.
last That is what it is worth. We both knew it when I came in.
over You have a good uncle, too. Very well. That, and I shall write it down as weather.
gone Then keep it. In a year I will buy it from your landlord.
yes Good. You see? Nobody was happy. That is how you know that it was fair.
no I have seen a man walk away like that. He came back in the evening. He looked at the ceiling.
back Sit down. I mean, stand still. I do not chase.
fair It is Hukamchand. I have looked at it at home, every day. I could not find what was wrong with it.
dear It is Hukamchand. I have told nobody what I paid you. I ask you for the same courtesy.
left It is Hukamchand. You did not come to my landlord. I was a little disappointed.
wish inlay lock silk | I could use {one}. In a week or two. I say it now, so that you may pretend that it was difficult.

@vinayak
open It is a present. For a person at a window. I have not been introduced to the window.
> Which window?
- Opposite my desk. I copy letters at Greaves, Cotton. There is a geranium. She waters it at ten past four.
+ I have thought of a way. I will leave it on the sill, with no name. Then she will wonder.
> Then she will think that it is from somebody else.
- I had not thought of that. There is a man on the floor above, with a violin.
+ I will put a name! Not mine. A name that sounds like somebody who might be me.
last I have only that until the first of the month. And I eat, unfortunately.
gone You think that I am a fool. So does the desk. I am sorry to have taken up the light.
yes At ten past four, then. If you should hear nothing more of me, it went well, or it did not.
no Perhaps it is a sign. I get a good many. They all say that.
back No, please. If I go home without it, I shall have to write another poem.
==
fair It is Vinayak. With the window.
dear It is Vinayak. I have eaten nothing but bananas because of you, and I regret nothing.
left It is Vinayak. I left her a poem instead. It has rained on it. I think it is better.
open She put it on the sill, next to the geranium! She turned it round, to face the street. To face me!
> So she knows.
- No. She looked up at the violin, and she smiled.
+ I have to be braver. I want something that nobody with a violin would think of.
> You could cross the road.
- I have measured it. It is thirty-one feet. I have written to Bombay Municipality, about the traffic.
+ I have a second-class pass in Logic. It has not been the slightest use.
last That is the violin money. I had begun to save up, to learn the violin. You see how far things have gone.
yes I have signed it, this time. In very small letters. On the bottom.
==
fair It is Vinayak. I have something to tell you, and I would like to buy something while I do it.
dear It is Vinayak. You may take what you want. I am in no state to notice.
left It is Vinayak. It is quite over. I am quite well. You need not step back.
open I crossed the road. I had my umbrella up. It was not raining.
> And?
- An old lady came to the door. She waters it. Ten past four. The girl is a coat, on a hook.
- She had kept them both. She had put them where her son's things are. She said, I wondered which of you it was.
> What did you tell her?
+ I said that I had come about the geranium. She made tea. She has nobody, you know. She talks just like the letters that I copy, only she means it.
- I go on Tuesdays, now. She does not see very well. She thinks that I am taller.
last It is for her. It is not on a sill this time. I shall carry it up, and I shall knock.
yes Thank you. The violin is hers as well, by the way. It is on the gramophone.

@bhogilal
open I will not trouble you long. I used to know this shop.
> Before it was mine?
- Two before, I think. The counter was on the other side. The afternoon sun gets into the cloth, there. You have done better.
+ You have mended that hinge. It used to drop. One lifted it a little, with the hip.
last That is the right price. I do remember what things cost.
gone No, you are right. A shop is not a waiting room. I will be on my way.
yes Thank you. It feels strange, to carry something out.
no Of course. Of course. Good morning to the shop.
back One moment. I would like to have bought something here. Let us say this.
==
fair I was passing. One is always passing somewhere.
dear I was passing. You hold a price well. I never could. They would tell me about their mothers.
left I was passing. I do not have to buy. I would like to, if you will let me.
open Would you mind if I stood on this side? There was a board here that spoke. Yes. There. It still does.
> You know it very well.
- I had better say it. The name under your name is mine. If you scrape the door, I am still there.
+ Eleven years. Then three bad months. I gave credit to a man who made me laugh.
> The clerk never told me.
- He was good. He came to see me, after. He sat, and we talked about the price of string.
last I will not go beyond that. It was going beyond that which did it.
yes You wrap it better than I did. I always ran out of string.
==
fair It is I. You need not find me a chair. I know where it is.
dear It is I. I have been saving up to be cheated by you again.
left It is I. I came the other day, and I could not think what to ask for.
open I have had a letter from my son. He has opened a shop. In Nairobi. He did not dare to tell me.
> What does he sell?
- He does not say. He says that it is on a corner. He says that the counter is on the left, as you go in. He was nine when we closed. I did not know that he had been looking.
+ I would like to send him the first thing he puts on the shelf. I should like it to come from here.
> Shall I put my name on the paper?
- If there is room for two. He will laugh. He has got my father's laugh. It cost me nothing, that laugh, and it is the only thing that I handed on.
last Let me pay that. No, let me. I am a customer.
yes I shall not come so often now. I have somebody to write to about string.

@guard
open The Punjab Mail goes in fourteen minutes, and she goes when I wave.
> Then you must hurry.
+ She has never left without me. I would like to see her try. Quickly!
- Twenty-two years. I have waved at every sort of person. Nobody waves back at a guard. They think it is a signal.
+ Eleven minutes. There is a colonel in the second carriage, and he has a watch.
last That is what there is, and I can hear her breathing. Yes or no?
gone I have a train to stop from leaving. Another day!
yes Throw it! Good. Tell nobody that you saw me run.
no Then let it be. Nine minutes. I shall walk, and look calm.
back Man, do not walk away from me, I am the one who is in a hurry! There!
fair The Mail is late today. I am not. We have eleven whole minutes, you and I.
dear You held me up for two minutes, the other day. Two hundred and forty people reached Delhi late. I said that it was a buffalo.
left I came through here at a run, and you let me go by. I waved. It was not a signal.
wish quilt silk drum | I shall want {one}, if you come across such a thing. I am through here every few days, at speed.

@pandu
open Today is the first time that I have been paid. For the whole month. They put it into your hand.
> Which mill?
- The Jacob Sassoon. The noise is so big that there you talk with your eyebrows. See? That means, is it dinnertime?
+ I am sending most of it home. But I wanted to go into a shop, and to be asked what I would like.
> What would you like?
- I would like {the}, please. You see how I said it? I practiced that on the tram.
last If I go over that, then I must walk to work until the new moon. I have thought about it. I do not mind.
gone I think that you would sooner have somebody else in here. That is all right. It was a nice shop to stand in.
yes I will write to them that I went into a shop. With a door. And the man said, thank you.
no Oh. Did I say it wrong?
back Sir! Sir, wait. I had put a little in my shoe.
==
fair It is Pandurang! It has been a month. They paid me again. They just go on doing it!
dear It is Pandurang. I walked, in the end, until the new moon. I know every dog on the way.
left It is Pandurang. I came in too quickly, the last time. I have stood outside, today, first, and breathed.
open It is for my mother. She says that I must not send things. She says it in every letter, so she has thought about it.
> You talk more softly than you did.
- Do I? It is the machines. You stop hearing the small noises. My friend dropped a coin, and I saw it, and I did not hear it.
+ They made me a jobber's boy. I carry the oil. I am the only one who can walk under the belts without bending.
last I counted it before I came in. I know now that one does that outside.
yes She will put it on the high shelf, and nobody will be allowed to touch it. That is how I shall know.

@baptista
open That is what I pay. What you write on the paper is a different matter. Write three more.
> I write what I am paid.
- Naturally. I am speaking of the paper. The paper is for Madam. She likes it to have been difficult.
+ There is a judge coming to dinner. He has one lung, and opinions. Eight o'clock, and I have no {g}.
> What does Madam think that things cost?
- She has a book. It is from 1911. We are all living in that book, she and I and the butcher.
+ Listen. I trained under a Frenchman. He threw a duck at me once. Now I boil things, for people who are afraid of taste.
last That, and write what you like. I am an artist, and it is a quarter to twelve.
over Holy Mother. That. And I shall take it out of the pudding.
gone Then the judge shall have it without, and he will die, and I will say your name.
yes Wrap it badly. She does not trust a neat parcel.
no Go! I shall make a sauce. One can hide anything in a sauce. I have hidden a whole cat's opinion.
back Come, come, come. We are both in service. You to that clerk, and I to her.
==
fair Baptista. You remember, the judge. He asked for more! Nobody has asked for more since the armistice.
dear Baptista. You took all the pudding from me. They had fruit.
left Baptista. I told the judge about you. He says that it is not a crime.
open They are going home. For good. She wept into the soup, so I did not salt it.
> And you?
- Thirty-one years. She has given me the book. The one from 1911. She wrote in the front, "To Baptista, who will know."
+ So I am opening a place. Six tables, at Mazagaon. No boiling. There is to be a duck on the sign.
> In flight?
- Coming straight at you.
last That is with my own money. It is quite a different color, one's own. Look at it.
yes And write what I paid! I would like to see that, once, on a paper.

@rukhsana
open It is not for now. It is for after the rains. There will be three of us.
> I am glad.
- He does not know yet. He is at Basra, on the boats. The letter goes by the same boats. It may have to find him while he is carrying it.
+ I have sewn all the small things. I made them too small. My aunt laughed so much that she had to sit down.
last I must keep the rest for the woman who comes. She is very old, and she will not say what she costs.
gone I should not have asked. I have been asking for all sorts of things. They tell me that it passes.
yes Thank you. He kicked. I think that he likes you. Or else he does not like the tram.
no It is all right. He has not got a room yet to put it in.
back Please. I do not like to climb back up with empty hands. They look at my hands, first, on the stairs.
==
fair Do not get up. Everyone gets up. I feel like a magistrate.
dear I have come back. I told them what I paid, and my aunt sat down again.
left I have come back. I am slower, so I have had more time to think about it.
open I have had an answer! It is six weeks old. It says, "Good." He has never been a talker.
> Only that?
- He wrote it, and he crossed it out, and he wrote it again more neatly. You can see that he pressed very hard.
+ I sleep with it under the pillow. It makes a noise when I turn over. "Good," it says.
> Is he coming home?
- The boat is to come on the ninth. They say the ninth every time.
last That is what I have, and I will not put my hand to my back while I say it. It would not be honest.
yes If you hear a woman shouting, one night this week, it is not robbers.
==
fair Look. Do not breathe on her.
dear Look. You may have been hard on me, but look.
left Look what I had with me, all that time.
open It is a girl. She came on the eighth. She could not wait for anybody.
> And the boat?
- On the ninth! He walked up from the docks with his bag, and there were eleven women in the room, and all of them said, "Shh."
+ He has not put her down. He carries her along the landing, and he tells her the names of the ports.
> He is talking?
- He never stops! Aden, Bushire, Muscat, Basra. I lie there and I listen. I did not know that he had so much in him.
last And he told me to pay what I am asked. He said, "Good." He was not talking about the price.
yes Say goodbye to the gentleman. No? She is thinking. She is a thinker.

@nawab
open I name one figure. My father named one figure, and his father used to throw it.
> It is a good figure.
- My carriage is being mended. I came on foot, for the pleasure of it.
last I have named it. I do not think that we heard each other.
gone Good morning. I shall mention to my friends that you were out.
yes Send it up. No. No, I shall carry it. I am walking in that direction.
no Just so. There is always another street.
fair We have met. I was on foot.
dear We have met. You drove a bargain with me. My grandfather would have had you to dinner, or shot.
left We have met. I was hasty. It is hereditary.
==
open You will see that it is less than the last time. The world is less than the last time.
> The carriage?
- There is no carriage. There is a door with a crown on it, in a shed at Mahim. I sit in it. Children think that I am a ticket office.
last I will say it to you, since you do not smile. That is the week. The whole of the week.
gone No, no. Do not explain. Everybody explains so kindly.
yes You are a gentleman. I would know. There used to be several of us.

@omen
open My astrologer told me, buy something today, of any kind, from a man who says nothing. Are you him?
- You did not answer! He said that you would not answer.
+ I must be sure. The last man said, "Good morning," and I lost a cow.
- Look at you. Not a word. It is very exact. My hair is standing up.
+ He said, "The more silent he is, the better is your luck." I am going up. I am going up, before you cough!
> Excuse me. The dust.
- A cough is not a word. I have asked him about coughs.
+ There were nine bad houses in my chart, and you are standing in the tenth. Do not move!
last That is all, and it is the money for the ceremony. But what is the ceremony for, if not for this?
gone No. No, he said silence. He did not say stone. Something is wrong with you.
yes It has turned! Did you feel it? The whole street went a little to the left.
no He is walking away without a word. Is that better, or worse? I shall have to ask, and he charges by the question.
back Do not take it with you! The luck, I mean. There. There!
fair It is the silent man! I bought from you, and that same night my brother-in-law went home.
dear It is the silent man. I paid you a great deal, and I found my cow. I do not say that they are connected. He does.
left It is the silent man. You walked away with all my luck. I would like some of it back.

@pathan
open That is the price.
- You are quiet.
- Good.
> You also.
+ In my country, two men can stand like this until the snow comes. Then one offers tea.
- The other day I sat with my brother. All day. At evening he said, "The dog is dead." I said, "Yes." It was a good talk.
last That. I have now spoken more than in the whole month.
over Ha! You are from Gujarat? There must have been a mistake. That, then. By God.
gone You are quieter than I am. I do not like it. It is like meeting oneself on a bridge.
yes Good. Now we have a road between us.
no So. Go with God. Slowly, there is dung.
back You. Quiet one. That.
fair Quiet one. Peace be on you.
dear Quiet one. I told my brother about you. He said nothing. He was very impressed.
left Quiet one. We had begun something.
wish drum lock quilt | I want {one}. You do not have it. I can wait. It is what I do.
==
open The price.
> Your brother?
- He came with me. That is he, by the wall. He has said that he likes the sea.
+ We have been looking at it for three days. It is always leaving. Where does it need to go?
- You did not laugh. He told me that you would not laugh.
last That. He is holding up his fingers behind me. I know that he is. He was always the generous one.
over He has put up the other hand!
yes He says, "Good." You do not know what that is, from him. I have waited for one since I was six.

@strand
open I am bound to tell you that it is wrong. Quite wrong. The style is wrong, and so is the date.
> It is for sale all the same.
- The workmanship is late. The proportions are unfortunate. It is a very poor example of its kind.
+ I would take it off your hands as a warning to students.
> They could come here, and be warned.
- And that is a repair. Somebody has loved it, and has repaired it. It is ruinous.
+ I have eleven like it, in a drawer, at South Kensington. All of them better. None of them, I grant you, has that.
- It is hardly worth the ink on the label. I should put it by the door, where the light is.
last I shall be criticized for this. I shall be the one who does it.
over Damn it. That. My wife says that my ears go red. Have they gone red?
gone Then let it rot, sir. Let it be used. Let someone be happy with it.
yes You have no idea what you have sold me. Neither have I! It is perfectly wonderful.
no Quite right. It is rubbish. Good day. It is rubbish.
back Do not put it in the sun! There, look, I have raised my voice.
fair Strand, of the museum. I have written a paper about your last piece. I was very severe.
dear Strand, of the museum. I showed them what I paid, and they have asked me to stay in India.
left Strand, of the museum. That wretched thing. I have been unable to work.
wish zari inlay drum | If you should come upon {one}, an ugly one, do keep it out of the sun until I am back.

@arvind
open Before you reply, may I ask you something? What is a rupee?
> You have several in your hand.
- I have eleven pieces of silver. It is a rupee only because you believe that the next man will believe it.
+ So if I give you more of them, I am only asking you to believe harder. Very well.
> Have you had anything to eat?
- That is not an argument. It is a point, but it is not an argument.
+ I have an examination, in Political Economy. I have read nine books about value, and I do not own a blanket.
- If I were to buy {it}, then there would be a demand. I would be a curve. I have never been a curve.
last That is where the two lines cross. Below it you starve. Above it, I do.
over The lines have moved. It happens. Marshall has a footnote.
gone Then the market has failed. We are living through Chapter Six.
yes It is extraordinary. We each think that we have gained. It is the only thing in all nine books that I believe.
no Interesting. You have withdrawn the supply.
back Wait! You are elastic. I had assumed that you were not elastic.
==
fair I passed! Second class. They asked for a definition of price. I described your face.
dear I passed. Third class. I put what you did to me into the answer. The examiner wrote "Unlikely" next to it.
left I failed. I am to take it again in March. I would like to do the practical part with you.
open I have been offered a post. In a bank. I shall be on the other side of the paper.
> You do not sound pleased.
- They showed me a room. There were forty clerks in it, and nobody was asking what a rupee is.
+ My father has told the whole village. They think that I shall be handing it out.
last That is my first advance. I was going to buy a tenth book.
yes If I should ever stop asking, would you remind me? I would come in, and you would say, "What is a rupee?"

@ismail
open I sail tonight. Zanzibar. My uncle has a shop there. I am to be the nephew.
> For how long?
- They say five years. Everybody whom I know who went for five years has sent a photograph, with a hat on.
+ I want one thing that is from this street. Something that I can put down in a room, so that it is my room.
> Take something that has a smell.
- You think so? Yes. You are right. My mother gave me her keys. I said, what will I open there? She said, nothing. Take them.
+ Say something to me in Gujarati. No, not a price. Anything. I would like the last one to be from a stranger.
last That is my last Indian money. After this, it has got a clove on it.
gone No. I see. I shall go without, then. It is lighter, to go without.
yes When I come back, I will be fat, and you will not know me. I shall say, it was I who sailed that night.
no Then that is the last thing that anyone here ever said to me. "No." It has a nice sound, in its way.
back No, wait. I cannot leave on that. Take this.

@rampyari
open Is that enough? Could it not cost more?
> More?
- He has been paid. He is at the barber's. After the barber, he goes to the races. I have until his chin is done.
+ I have to come home with no money, and with a thing that he cannot put on a horse.
> You could buy two.
- You do not know him. He put a cupboard on a horse. It came in fourth.
last There. That is the whole of the envelope. Take it, and look like a man who will not give it back.
gone What sort of shop is this? I am trying to be robbed!
yes Oh, well done. Now, if he should come, you never give refunds. Say it. Louder.
no You will be sorry. There is a horse called Prince of Baroda, and he has three legs.
back Do not go! I can hear the scissors. This much!
fair He came to see you, did he not? He says that you have the face of a wall. I was so proud.
dear He found out what I paid you. He was silent for an entire evening. I could have paid you double.
left The horse lost. I tell you that only so that you will feel it.

@mulji
open Mulji, from across the way. I am not buying. I am only saying a number, as one neighbor to another.
> It is a neighborly number.
- I like to know how a man is getting on. You have put it at the front. I would have put it at the back, and looked worried.
+ I might buy, in fact. I might have a customer, who does not care to be seen coming in here.
> He could wear a hat.
- Everybody asks me, what is he like, the Shah boy? I say, he is a boy. He sells things. I say it warmly.
+ Between ourselves, you ought not to be able to stand there so long. Your rent is due on the fourth. Mine is, too.
last That is my last. I have to go. There may be somebody in my shop. It is not likely, but there may be.
over There. I had hoped to find out that you were stupid. It would have been such a comfort.
gone I have learned what I wanted to know. I shall do it tomorrow in my own shop, and call it Mulji's Method.
yes Ha. I can get two more for it, over there. No, I cannot. But I shall enjoy trying.
no There he goes. He does it well. I must practice that with my nephew.
back Neighbor! Do not be like that. I will not tell anyone.
==
fair Neighbor. I sold it! At a loss. But I sold it in front of people.
dear Neighbor. I have still got it. It looks at me.
left Neighbor. I tried standing still, like you. A lady asked my nephew if I had died.
open I shall be plain with you. I have not sold a thing since Monday. I put on a clean coat to come over here.
> The street is slow.
- It is slow on my side. They come out of the tram, and they turn to you. It is your left hand, I think. It is something about a left turn.
+ My wife told me to come and hate you in person. She said that it would do me good.
> Has it?
- No. You are very restful. That is the worst of it.
last I will give you that. I need something to put in the window that did not come from my nephew.
yes Send the next fat one over to me, will you? Say that you are out of it. I shall do the same. I have never had one, but I should do the same.

@abbott
open That is my price, Mr. Shah. I have only the one. I was brought up without the other kind.
> It is a fair one.
last I have already said it. I cannot say a different one. I should have to go home and tell somebody.
gone Then I must not keep you. God bless you. I do mean it, I am not being short.
yes Thank you. How pleasant that was. Everybody else shouts, and I have to sit down in a church.
no I quite understand. It was mission money, and it does not stretch, however one prays.
fair Good morning, Mr. Shah. I have told the Sisters that there is one shop with a single price. They want to see it.
dear Good morning, Mr. Shah.
left Good morning, Mr. Shah. I have not been offended, if that is what you were wondering. I went and dug the garden.

@kallu
open I am paying for this. I want you to notice that. I am taking the money out of my own pocket.
> Whose pocket would it be?
- Ah. Well. I was thirty years on the trams. I had the best two fingers between Colaba and Dadar. I could have your watch, and wind it, and put it back.
+ I have given it up. The knuckles. And my granddaughter asked me what I do.
> What did you tell her?
- I said that I am in transport.
+ I have never bought a thing in my life. Is this how it goes? One stands here, and one feels poorer and poorer?
last That is all of it, and I know that is all of it. I went through myself this morning.
gone I could have had it off you when I came in. You would never have known. I want you to think about that, in a friendly way.
yes So that is it. How odd! It is heavier. When you have paid, it is heavier.
no Do not turn your back on me. I say it as a friend. It has got a pocket in it.
back No, no. Face this way. Look, both hands. There.
==
fair It is the gentleman from transport. Your clerk has just touched his watch. It is all right, I am not hurt.
dear It is the gentleman from transport. You took more from me than I ever took from one man. Hat off.
left It is the gentleman from transport. I had a clean conscience with me, that day, and you would not let me spend it.
open It is for her birthday. She is seven. She wants to learn a trade.
> Which one?
- She found my old purse. The practice one, with the bells sewn on it. I came in, and she had it off the hook, and it had not rung. Not once!
- I was so proud that I had to go outside. Then I was so ashamed that I had to come in.
+ So I need something else for her to be good at. Something with a noise in it.
last That is honest money, off a tea stall. Smell it. It smells of ginger.
yes She will have it open in a minute. You will see. Such hands. Oh, God, such hands.

@dhondu
open I need {it} for a dish. I do not know which dish. It was yellow, and we had it on Sundays.
> What was in it?
- She never said. I never asked. I ate it for thirty-six years, and I said, "It is good." I did not even say what was good.
+ I have been going at it since the Tuesday after. I have made it eleven times. The neighbors' boy is very fat now.
> Was there cardamom?
- I thought that it was cardamom! It was not. You could see her turn her back, and put something in. She knew that I was looking.
last I can manage that. There is only one of me. I still go and buy for two.
gone It does not matter. I daresay it was something else. It was probably just that she made it.
yes If this is the one, I will come and tell you. If it is not, I will have to come anyway, and buy the next.
no You are right. What would I do with it? I would only be sitting there and knowing.
back Would this do? I am not good at it. She did all the talking, in shops.
==
fair It is Dhondu, of the yellow dish. Sit. No, you are standing. I will stand.
dear It is Dhondu. You are not cheap. She would have had words with you, and then she would have sent you some.
left It is Dhondu. I found the wrong thing by myself. It was blue.
open It was nutmeg! A scrape of it. I made it, on Sunday, and I put a spoonful in my mouth, and I had to go and stand on the landing.
> It was right?
- It was right. I said, "It is good. It is the nutmeg." I said it out loud, in the kitchen. It took me thirty-six years.
+ So now I cook. People come. There are nine of them, on Sundays, on the stairs. One of them sings.
last That is out of the plate that they pass round. I did not ask for a plate. It just started.
yes Come on Sunday. It is the third landing. You will hear a man telling everybody what is in it.

@winner
open Ask me what happened to me today. Go on! I put nine rupees on a number.
> And it came in.
- It came in like a ship! With flags on! They paid me in the street. I made them count it twice, so that I could hear it.
+ I have to have it gone by dinner. If my wife sees it, it will be a roof. I have had roofs. I want {the}.
> A roof is a fine thing.
- You are all the same! I tell a man that God has kissed me on the mouth, and he says, "Roof."
last That! For no reason at all! I have never in my life done anything for no reason at all.
over More! What is it? It is paper! It is a number that a boy wrote down!
gone You have made me tired. I was so happy, and now I am thinking about gutters.
yes Ha! Look at that. Tomorrow I will be a fool again, and I shall have this to prove it.
no Go, then! All of Kalbadevi wants my money today.
back Come here, you long thin man! Do you want to see me happy, or not?
fair It is I! I lost it all again on the Wednesday. But I have still got what you sold me, and it was the only good bet of the week.
dear It is I! You skinned me. It was glorious. My wife wants to meet you.
left It is I! You would not take my money. I gave it to a man with a horse. You should feel dreadful.

@kamala
open Is that how one does it? I say a number, and then we both look at the floor?
> You are doing it very well.
- I have been married for three weeks. He put the money in my hand this morning, and he said, "You will know." I do not know!
+ My mother always had it in a knot, here. I have it in a knot, but it is so new that everyone can hear it.
> Take your time.
- He likes his tea weak. His mother likes it strong. I make it in the middle, and all three of us are polite about it.
last That is as high as I can go, and still buy the vegetables. I have to come home with vegetables.
gone I am sorry. I thought that we were still talking. I will ask my sister to come.
yes I bought something! I shall put it down where they will all fall over it.
no Was it the floor? Did I look too long at the floor?
back Oh! Are we not finished? My sister said that if he turned away I was to say this.
==
fair Good morning. I did not stop at any of the other ones. I just walked past them. Like that.
dear Good morning. My mother-in-law asked what I had paid, and then she held on to the door. She is telling everybody.
left Good morning. I went home without vegetables, either, that day. We had a very interesting rice.
open I am going to be quite hard today. I told them so, at breakfast. He put down his cup.
> I am frightened already.
- Do not make me laugh, I am holding my face. I have made the tea strong. For everybody. Nobody has died.
+ His mother gave me the other key. She did not say anything. She put it by my plate, as if it was salt.
last And that is my price, and I am looking at you, and not at the floor. You see?
yes Thank you. I shall say that you wept.

@dinbai
open One does not discuss it. One says it, and somebody carries it to the car.
> The car is in front of the elephant.
- Is it? He was a coachman. He still tells it to whoa.
+ I am seventy. I have been cheated by experts. You are only standing there. It is quite a new method.
last I have moved once. I do not make a practice of it. I am going to look at my glove now.
gone Come along, Framroze. He is waiting for me to embarrass myself. It is an excellent face, but it is wasted on trade.
yes There. That was hardly painful. My late husband would have been here until Easter.
no Did he just walk away from me? Nobody has done that since the old Duke of Connaught.
back Young man. I had not finished being difficult.
fair You again. I have it in the hall. The Governor's wife asked where I had got it. I said, "Oh, that."
dear You again. I told my sister what I paid you. She laughed for the first time since 1919. I consider it cheap.
left You again. I went home without it, and I found that I had been thinking about you. It is most annoying.
wish emerald pearls zari | I shall want {one}, before the Willingdon ball. I tell you now, because I shall be unbearable by then.
==
open You may say something, if you like. I am in a listening mood. It comes over me about twice a year.
> It is a good piece. I am sorry to see it go.
- Is that true? I believe that it is true. How very odd! They usually say that it was made for me.
+ I am giving it to my maid. She is leaving me. She is sixty-four, and she is getting married.
- I said, "What on earth for, Piroja?" She said, "He warms the plates."
last There. I have no idea how to be left, you see. I am trying to do it expensively.
gone No. You were nearly human. Drive on. Whoa, or whatever it is.
yes He warms the plates! I have had eleven cooks, and I have never once thought of it.

@joao
open For my mother. In Margao. She has buried me two times already. There was a mistake with the lists.
> She must have been glad.
- The first time, she fainted. The second time, she hit me. She had paid for the Mass.
+ So I must bring something good. I have been away for three years, and I have sent her one parrot, and he only knew Dutch.
> What did he say?
- We found out from a priest. We gave the parrot to the priest.
+ Look, I put this in my cap, so that I could not drink it. I have worn my cap for two days. I slept in it.
last That is the whole of the cap. The rest of it is only head.
over There was some in the lining. I had hidden it from myself. I am very clever, at sea.
gone All right, brother. I will take her the cap.
yes She will say that it cost too much. She will say it to the entire church.
no Then she gets another parrot, and that is on your soul.
back Not so fast! I have still my land legs. There!
fair Hello, brother! She wept. Then she asked me why I had not brought two.
dear Hello, brother. I told the whole ship about you. We have named a pump after you.
left Hello, brother! I took her a fish. A big one. Do not ask.

@daruwala
open I should warn you that I return things. It is well known. I have been asked to leave the Army and Navy Stores.
> What was wrong with them?
- Nothing! That is what is so suspicious. I had a kettle that was perfect. I could not sleep.
+ Does it squeak? Does it lean? Tell me now. I would sooner know its faults than find them by myself, at night.
> It is a little heavier than it looks.
- Good. Good! At last, somebody is honest with me. My wife was like that. "I snore," she said, and we were married.
+ I went back to return the kettle, and the man had died. I have still got it. It whistles at me.
last I will risk that, and not a pie more. I have to be able to bear it, if it turns out well.
over You are wearing me down. I shall return that, too.
gone You see, I had no sooner got fond of it. This is why I return things. It is so much better if I leave first.
yes I shall bring it back on Thursday. You will be here on Thursday? I like to know that somebody is going to be there.
no There. That is what they all do, in the end. They are quite right.
back You would let me go, just like that? With nothing to complain of?
fair I have come to return it. I have not got it with me. I found that I was dusting it.
dear I have come to return it. No. I have come to look at the man who got that price out of me.
left I have nothing to return to you. It has spoiled my whole week.

@clock
open I have eleven minutes. Or I have thirty. It depends on which of them you ask.
> Who is minding the clocks?
- They are minding each other. It is the only time that they get to talk.
+ I walked here, and I counted. Two hundred and six steps. Yesterday it was two hundred and four. Something is stretching.
- A lady left a watch with me for one day. That was in 1908. I wind it every night. I should not like her to come and find it dead.
last That is my last figure. It has stopped, you see. There is no use in shaking it.
over No, it has gone again. They do that.
gone I must go. They will all be striking, and nobody there to say, "Yes, yes."
yes Good. Do you feel that? A quarter of an hour, and neither of us noticed. That is the most expensive thing there is.
no Is it so late?
back Wait. You were ahead of me, that is all. I shall set myself by you.
fair Yusufbhai. You see that I am on time! I had no idea that I was coming.
dear Yusufbhai. You had more out of me than I noticed. It only struck me on the way home.
left Yusufbhai. I was here once, and I left. Or have I not come yet?

@books
open I ought not to. There is a roof that wants the money. But it has not rained for a week, and one forgets.
> Is it any better, the roof?
- I have moved the poets. They do not mind the wet. The law reports I keep in my bed.
+ A man came in this morning, and he read a whole novel, on his feet. He was crying at the end. He asked if I had it in a cheaper edition.
> What did you say?
- I gave it to him. It was the only time that I had seen anybody finish it.
last That is this month's roof. There. I shall put a bucket under it, and call it a fountain.
over And that is the bucket.
gone No matter. I will go back and read about it. There is a very good description in Gibbon.
yes Wonderful. I shall write on the bottom where I had it from. Somebody always wants to know, a hundred years on.
no Then I shall do without. I have done without some magnificent things.
back Do come back. I can sell the Bradshaw. Nobody is ever going to go to all those places.
fair Good morning. I looked you up. You are not in anything. I thought that was rather fine.
dear Good morning. I have been reading Machiavelli, so as to be ready for you.
left Good morning. I got as far as the corner, last time, and then I thought of what I should have said.

@natak
open You are too young to have seen my Shakuntala. Men left their wives. Some of the wives sent flowers.
> My aunt saw it.
- Did she weep?
> She says not. She keeps the ticket.
+ For the ticket, then. Look at me. I am forty-four, and I have to be sixteen by nine o'clock, and there is less of the night every year.
- You watch my hands. Everyone does. I learned them from my mother. She was hanging up the washing.
+ I will weep, if you like. The left eye first. It is quite real, I merely decide when.
last That is my last word, and I say it from the staircase, with one hand on the rail.
over No, no, they are clapping. I come back. That.
gone Exit. I leave you with the silence. You seem to know what to do with it.
yes Tonight I shall wear it, and I will say one line to the ninth row, a little to the left. That is you.
no Oh, very good! He turned on the wrong foot, but the back was superb.
back Never walk off before I do! It is the first rule of the house.
fair Sundarlal. You know me without the paint? Hardly anybody does. I go about like a ghost.
dear Sundarlal. You robbed me, and I have used it. In Act Three. I think of you, and my voice breaks.
left Sundarlal. We had a scene, you and I, and it had no ending. I cannot bear that.

@school
open That is what you gave for it, and a quarter. I am a teacher. I did it on the way in.
> I did not say what I gave.
- You looked at the left side of the scale. It is all right. I shall not tell the others.
+ You are waiting for me to feel uncomfortable. I teach forty girls. I have been waited at by experts.
last Seven parts in six. It is exact, and I am not going to round it up in order to please you.
gone Then I have to go. They will have got to the end of the nine-times table by now, and there will be nobody to stop them.
yes Good. Now carry the one.
no That is a subtraction, Mr. Shah.
back Very well. I had forgotten your rent. That was careless.
fair Good morning. I have used you in a problem. A merchant buys six, and says nothing. How many has he left?
dear Good morning. I went over our last sum. You had four annas too much out of me. I thought that you would like to know.
left Good morning. We did not finish. I dislike it when there is a remainder.

@akhara
open Could you speak low? I am known in this street. I lift people, over my head, for money.
> And what is {the} for?
- It is for a feeling that I had. On the Tuesday. There was a leaf on my shoulder, and I did not brush it off for the whole of the bout.
+ I won. But I had to turn very slowly.
> You could write it down.
- I have written it down! Forty of them. They are in the flour bin. If the others find out, they will let me win.
+ "The mountain was asleep. A sparrow sat on it. It thought, I am a mountain." That one is about me. I am the sparrow.
last I have only that much with me. The rest is in milk.
gone I will go. I have a hand like a door, and I have been shaking your counter with it. I am sorry.
yes Thank you. You did not laugh. If you ever need anybody lifted, only say.
no It is just. It was a small poem.
back Brother, please. I do not beg well. There is too much of me.
fair It is Bhima. I will stand here, at the side, so that I do not block out the shop.
dear It is Bhima. I paid a great deal. I wrote about it. "The purse is thin. The hand is wide. The bird is gone."
left It is Bhima. I went away. I was not angry. When I am angry, people know. It gets in the papers.

@teeth
open Good morning. You have not been to see me. You are chewing on the right side.
> It is nothing.
- They all say that, sitting up. When they are lying down, they say other things.
+ It is the gas. A bank manager told me where it was buried. I have never known what. I sent him home with a clove.
> Do you write them down?
- Only the good ones. One lady said, "It was I who left the gate open." She was seventy. She said it so clearly.
last That is my price. I shall not press. Pressing is for the other thing.
over A little more, then. You may feel this.
gone Then rinse, as we say. I have a judge at eleven. He sings.
yes There. It is out. That did not hurt, did it?
no You are gripping the arms of the chair, and there is no chair.
back One moment. Open a little wider.
fair Chen. The tooth will wait. It has more patience than you do.
dear Chen. That was a very clean extraction, last time. I could not have done it better myself.
left Chen. I have been thinking about our conversation. You did not tell me anything. It is rare.

@tache
open You see before you a man without one. I know. Everybody looks, and then they look at the ceiling.
> I had not noticed.
- You are kind. I make eleven kinds. The Admiral, the Widower, the Bank of Bengal. And I put my hand up here in the morning, and it is Friday, forever.
+ A man came to me who had lost his, in a fire. I gave him one. He looked into the glass, and he said his own name.
> And have you never worn one of your own?
- Once. In the evening, at home, by myself. My wife came in, and she was so polite to me. I took it off.
last That is what I can do. I could go higher, with whiskers.
over There. That is with whiskers.
gone I see. Yes. If I had one, I would be stroking it now, and you would feel dreadful.
yes Splendid! Come and see me. You have an excellent lip, there is nobody living on it.
no One feels these things. Just here.
back My dear fellow! I shall put it another way.
fair Popatlal! You did not know me. Nobody ever says, "That one, with the..." and then they stop.
dear Popatlal. You trimmed me very close.
left Popatlal. I went home, and I glued. It is what I do.

@stars
open I knew that you would stand just there. I had it as Wednesday, but still.
> What else do you know?
- That you will ask me that. Also, that it is going to rain on somebody called Govind.
+ I have cast this whole street. The banker will be happy. The baker will be surprised. For myself, I do not look. I looked once.
> What was there?
- My own handwriting. It said, "Do not look."
+ You are going to hold out a little longer. I have it here. I had hoped that I was wrong.
last That is the figure. It is written. I wrote it myself, in the tram.
over Mars! It is always Mars. Very well.
gone So. It was today. I thought that I should be sorry about it, and I find that I am hungry.
yes Exactly as foretold! Between ourselves, I had put down a good deal less.
no There, you see? "He will turn his back to the north." I took it to mean something larger.
back Come back, come back. There are two readings of that line.
fair Joshi. You were expecting me. No? Then one of us has made a mistake.
dear Joshi. I looked for that price in your chart, afterward. It is there, under "Calamities, small."
left Joshi. We parted under a bad moon. I checked. It was a perfectly good moon. It was us.

@tower
open It is for the birds. I mean, it is not for the birds. It is for me, but they said that I could.
> You asked them?
- You have to ask the gray one. She decides. She walked twice along the rail, and that is yes.
+ I know every one of them. If one does not come home, then I leave the lamp on. My uncle says that it costs oil. I say that it is only a small bird.
> And do they come?
- They come when you have stopped looking. So I look at my foot. I look at it very hard.
last That is all. It is all in little ones, I am sorry. It is from sweeping up. You can weigh it.
over There is this one, too. It is Portuguese. You can have it for the picture.
gone I have to go up. It is nearly evening, and one of them always pretends that she is lost.
yes I will show it to the gray one first. If you hear a lot of noise, it is only them being pleased.
no Oh. That was twice along the rail, too. She does not always tell me what the yes is for.
back Mister! Mister, I had it in the other hand!
fair It is Bhola. From the tower. You can see your roof from up there. There is a ball on it.
dear It is Bhola. I am still sweeping, for the last one. The birds are helping. They are not helping.
left It is Bhola. I came down all the steps again. There are ninety.

@midwife
open Put your shoulders back. That is what I pay, and I have paid it since before you could hold up your head. I was holding it.
> Yes, Moti-ma.
- "Yes, Moti-ma." You did not cry, you know. I turned you over twice. You were looking about you.
+ Four thousand and eleven. I count them. That tall one, with the drum? Blue as a plum. I breathed on him.
- They nod to me in the street. Bankers. They have no idea why they stand up straighter.
last That is enough. I am eighty. I have not got the time to be charming.
gone I have waited for people who took three days to arrive. I will not wait for you.
yes Good boy. Eat something. And whoever she is, tell her that I still have the good towels.
no Go on, then. Walk. I was there for the first one, and it was no better than that.
back Come here. Your ears have gone red. They did that then, too.
fair You are thinner. Say, "Good morning, Moti-ma."
dear You were hard on an old woman. I was pleased. I thought, well, he has come out all right.
left You let me go home with nothing. I told your clerk's mother. I delivered him, too.

@ramaben
open They are good ones. He bought them for me, in Bahrain, in the year of the comet. I would like that to be the price, please.
> They are very good.
- I have not told my sons. They think that I have lost them. They have been so kind to me about it.
+ It is the lamp oil, and the school. And the man who looks after the stone. One has to keep on paying for a stone.
> You need not explain it.
- No. But then nobody will ever have heard it.
+ I wore them on Fridays. He used to say, "It is Friday, then." That was the whole of the joke. We had it for thirty years.
last I cannot go under that. It is not that I am proud. It is that I would have to tell him.
gone I think that I will take them home. I have been very foolish. It is Friday.
yes Would you do the clasp for me? No. To close it. I never could, by myself.
no You are quite right. They ought not to go.
back Please. I shall not have the courage for this twice.
==
fair It is about the pearls. No, I do not want them back. I came to see if they had gone somewhere.
dear It is about the pearls. You gave me less than he did. But you did stop, when I stopped. I noticed that.
left It is about the pearls. I got as far as the door with them, the last time. Today I have not brought the box, so that I cannot change my mind.
open There was a second string. The small ones. I used to wear them when he was away at sea.
> Has the school been paid?
- It has! My grandson is second in arithmetic. He can tell me exactly what I have lost.
+ It is so odd, to have nothing round the neck. I keep on putting up my hand. I feel like a house without a number.
last That is for the small ones. They were never worth so much. They were only the ones I was happiest in.
yes There. That is the end of Bahrain.
==
fair Good morning! I have not brought you anything. I have come in like anybody else.
dear Good morning. I had made up my mind not to come here again, and then I found that I had my shoes on.
left Good morning. I have kept them, in the end. They are in the rice. I wanted to tell somebody.
buy tea brass saffron sandal cotton quilt attar
open That is what I will give, and I shall not be argued with! I have wanted to say that for sixty years.
> You are looking well.
- I have taken in a lodger. She is a girl who types. She comes home, and she says, "Ramaben, what a day!" And then I have had a day, too.
+ She asked me what was in the empty box. I told her, "Fridays." And now she calls it that. We keep the tram money in it.
last My last offer. I am going to stand here and be dreadful, until you agree.
gone No, no, no. I was only playing. You take it all so seriously. He did too.
yes Thank you. And put it in a paper with string! I want them all to see that I have been shopping.

@olsen
open It is a lamp. Or it is a musical instrument. Or it is a god. I had it from a man in Surabaya, and he was crying.
> What is under the tar?
- More tar. I thought about it all the way to Colombo. The cook says that it is a cheese.
+ It moves around at night, in the locker. That is just the sea. I tell myself that it is the sea.
> Why are you selling it?
- We go home by the ice. I do not want to be alone with it, at the ice.
last That is only what I gave for the rope it was tied up in. Take it, and I will have two good nights.
over All right! All right. I pay you, almost.
gone Then I put it back in the locker. If the ship goes down, you will read about it.
yes Good. Good! Now it is looking at you.
no Everybody says no to it. I think that it is used to it.
back Mister, come back. I heard it move.
fair Olsen. You are still here! I had thought that maybe you would be a goat, or so.
dear Olsen. I slept like a child after you took it. So now I have got another one.
left Olsen. It is still in the locker. We have given it a name.

@nathu
open It is mine. I found it, and then it was mine.
> Where did you find it?
- On a door.
+ It was not doing anything. The door was open. It was open afterward.
> Whose door?
- I do not know. A man who sells rope. He gives water to people. He gave me some. I said, "Thank you." I did say, "Thank you."
+ My brother told me that you do not ask anything. He said, "Go to the Shah boy, he only stands there." You are asking a lot, for somebody who only stands there!
- I could hear him looking for it. I was behind the barrels. He was saying, "Now, where did I...?" He was talking to it. To the lock.
last You can have it for that. You can have it for less. I do not even want it, now. Why will you not say something?
gone I could put it back. Could I? If he is at his dinner, I could just hang it on. He would think that it was the heat. I am going to run!
yes You did not even count it. I thought that you would count it.
no I will put it back, then. You need not look like that. I am going! I will hang it on, and I will knock, and I will run.
back Wait. Is that the no that means no, or the other one?
==
fair You bought it off me. He had to get another. He asked me to hold the ladder while he put it up. I held it. I was sick, afterward.
dear You bought it off me, and I was sick, with the money in my hand. He has given me a job. He does not know.
left I put it back! He caught me. I had it in my hand, and he said, "Oh, you found it! Good boy." And he has given me a job!
buy brass tea cotton lock poster
open I get four annas a day, and my dinner. I carry the ends of things. This is out of my own money, and it is for him.
> Does he know, now?
- No. I try to tell him. I open my mouth, and he puts a banana in it.
+ He leaves the door open when he goes out. He says, "Nathu is there." Me! As if I were a dog. As if I were a good dog.
last That is four days. I would like it to be five, but I have a tooth.
gone He would not have liked it, anyway. He only likes rope.
yes I will tell him today. I will give him this first, and then I will tell him, and then I will run. No. I will not run.

@fatima
open It was made for me when I played the Mughal. Yes, I. The hero had the measles, and there were nine hundred people.
> Did they notice?
- In the first act. By the third, they were ashamed that they had. Feel it. That is real sweat.
+ I was the Emperor for one night, and the next day they gave me back the tray, and I was Second Maid until the war.
> Why part with it now?
- Because I put it on last week, and it fitted. It fitted, and I still had to go and buy onions.
+ My nephew says that I ought to have it photographed. I said, by whom? With what face?
last That is how much an empire costs. I have seen them go for less. In fact, I have only ever seen them go for less.
over Take it, take it. I cannot haggle. An Emperor does not know the price of anything.
gone Then he shall go back into the trunk. He is not used to waiting in a shop.
yes If it should go to a tall girl, tell her this. The turn comes from the hip. The cloak arrives afterward.
no I have been refused by better houses than this one. The Tivoli, in Karachi. That was a refusal!
back You bow, before you turn your back on him.
fair You remember me? Second Maid. And, for one night, everything.
dear You remember me? You had the whole Mughal Empire for the price of a goat.
left You remember me? I have brought him back. He did not care for the trunk.

@tukaram
open It is from the floor. I tell you that at once. It is good cotton, but it has been on the floor.
> Does the mill know?
- The mill sweeps it out through the door. I stand at the door. It is not stealing, if you are the broom.
+ It took four months. A bit under the shirt, every night. My wife said, "You are getting fat!" She was so happy.
> You could spin it yourself.
- I have spun it for eleven hours, and then I come home. She asks me what I dream about. I do not tell her.
last I can come down to that. It is a new roof on one side. We shall all sleep on that side.
over There. It is not a very big roof.
gone I cannot carry this home through the gate again. It is very difficult to explain a man who comes in fatter than he went out.
yes Good. I am going home thin. She will be sorry, for a minute, and then she will see the money.
no Then it will have to be a mattress. We shall be the only house in the chawl with a mattress, and no floor.
back Brother, wait. I am not used to selling. I only know how to make.
fair It is Tukaram. I am fat again.
dear It is Tukaram. The roof is on. It is a little short. You can see one star. My daughter says that it is hers.
left It is Tukaram. We sleep on it. It is like a cloud. I am here to get us off it, before we get used to it.

@imam
open It has played for three Maharajas, and for one bear. The bear had the best ear.
> Then why sell it?
- Look at my fingers. No, I will hold them up. There. That is me, holding them still.
+ My son does not want it. He is in the Post Office. He stamps. I have stood outside and listened, and he stamps very well, he has my left hand.
> You should tell him that.
- I did. He was quite offended. And then for a whole day he stamped in seven and a half.
+ I tune it each morning, still. One does not play. But one says, "Good morning."
last I can say that, and no lower. It would hear me.
gone It is not to be. Come, old friend. No, I was talking to the drum.
yes Keep it out of the draft. And now and then, just with the flat of the finger, like this. So that it does not think it has died.
no I am almost glad. Do you know, I am glad? I shall have to walk home on foot, and I am glad.
back Young man. Let us not be foolish. One of the three of us has got to eat.
fair It is Imam Bux. I have come by to hear if it is in tune. You have it a little flat.
dear It is Imam Bux. I sold you my right hand, at a very fair discount. I have brought you what goes with it.
left It is Imam Bux. We have talked it over, the two of us, and we have come back.

@desai
open My uncle's. He is dead. Very sad. It is empty. I have looked.
> Have you looked in all of it?
- Why? What is there? What have you heard?
+ It does rattle. All of them rattle! I want to be quite open with you. It rattles.
> They often have a fourth drawer.
- He laughed, when he left it to me. He was dying, and he laughed. He said, "To Ramesh, who never could sit still."
+ I have been at it for a fortnight. I have pressed every star upon it. I have dreamed that I was inside, pressing.
last Take it away! At that. But if you should find anything, you will tell me. You will tell me? You would not tell me.
over There. I hope that it is full of bees.
gone Give it back. I know that look. You heard something move.
yes It is yours. I feel ten years younger. If it clicks, do not tell me. No, tell me! No.
no You are not even curious? Do you know something?
back What? What did you see? Come back here!
fair Desai. Has it opened? You can tell me. I have quite got over it. Has it?
dear Desai. I have taken up walking, to calm myself. I walked here.
left Desai. I took an ax to it. I could not. It smells of his tobacco.

@anthony
open From the big house, on the Ridge. They have gone home, sir. They told me to take whatever I liked. I took what she liked.
> How long were you there?
- Twenty-six years. I know how they all take their eggs. It is a great deal to know, and there is nobody left to ask me.
+ They shook hands with me. At Ballard Pier. He had never done it before. I think that he was as surprised as I was.
> Have you anywhere to go?
- I go up there in the mornings. I open the shutters. One cannot have them closed by day, people would think that something had happened.
last That would do very nicely, sir. I would not want it to be said that I drove a bargain.
over As you wish, sir. Very good, sir. I am so sorry. It is a habit.
gone Quite so, sir. I will see myself out.
yes Thank you, sir. If I may, the parting is a little to the left, today. There. Now you are ready for anybody.
no Very good, sir. Will that be all?
back If I might be so bold, sir. I have not been quite frank with you about the price.
fair Anthony, sir. I came down by the back road, and I found that I was at the front.
dear Anthony, sir. You were very firm with me, last time. The Colonel would have offered you a cigar.
left Anthony, sir. There was one more thing in the linen room.
`;
const KEY = { '-': 'say', '+': 'up', '>': 'me' }, ONCE = new Set(['fair', 'dear', 'left', 'wish', 'buy']);
export const PEOPLE = {}; { let p = null, v = null; for (const raw of TEXT.split('\n')) {
  const l = raw.trim(); if (!l) continue; if (l[0] === '@') { const id = l.slice(1); p = PEOPLE[id] = { id, ...WHO[id], v: [v = { t: [] }] }; if (!WHO[id]) throw new Error('who is ' + id); continue; } if (l === '==') { p.v.push(v = { t: [] }); continue; }
  const i = l.indexOf(' '), k = l.slice(0, i), t = l.slice(i + 1); if (KEY[k]) v.t.push([KEY[k], t]); else if (k === 'wish') { const [g, s] = t.split(' | '); p.wish = [g.split(' '), s]; } else if (k === 'buy') v.buy = t.split(' '); else if (ONCE.has(k)) v[k] = t; else (v[k] = v[k] || []).push(t);
} }
// what a later visit does not say for itself, it says as the first one did
export const line = (p, i, k) => { const v = p.v[Math.min(i, p.v.length - 1)], q = v[k] || (ONCE.has(k) ? p.v.map(x => x[k]).find(Boolean) : p.v[0][k]); return q; };

// ---- what you say yourself, of your own accord
export const ME = {
  hold: ['Hm.', 'I am listening.', 'I know.', 'Go on.', 'That is a number, certainly.', 'We are in no hurry here. It is our one luxury.', 'It is a good one. That is the trouble with it.', 'My clerk has written down something else.', 'I heard you.', 'I am thinking about it. I think slowly.'],
  last: ['It is the last of it.', 'There is only the one. You are looking at it.', 'When that is gone, I have an empty shelf.'],
  low: ['I paid more than that to have it carried here.', 'I gave more for it than that, and I was not cheated.', 'At that, I would be buying it from you.'],
  near: ['That is nearer.', 'I can hear you from here.', 'We are nearly in the same street.', 'Now I am listening.'],
  cough: ['Excuse me. The dust.', 'Excuse me.'],
  yes: ['Done.', 'Agreed.', 'It is yours.', 'Yes. Wrap it, please.', 'Then we agree.', 'Take it, and may it last.'],
  no: ['No. I am sorry.', 'I cannot.', 'Not at that.', 'Then it stays with me.', 'No.'],
  take: ['Yes. I will take it.', 'Agreed.', 'It has found a place.', 'Done. Count it, please.'],
  drop: ['It is good. I have not said that it is not good.', 'I would have to find somebody who wants it.', 'Hm.', 'I am listening.', 'Let me look at it a little longer.'],
  poor: ['I have not got that in the box.', 'That is more than there is in the box.'],
};
// ---- the clerk, who has been writing all this down
export const CLERK = {
  sigh: ['He had {p} in the other hand. I only mention it.', 'That one would have gone to {p}, I think. I have written it down as kindness.', '{P}. That is what was in the purse. I can hear a purse.', 'So quickly! Your father used to count to nine.', 'I had already sharpened the pencil for {p}.'],
  good: ['I have used the good ink for that one.', 'You said nothing for so long that I stopped breathing.', 'I shall write that a little larger than the rest.', 'I looked up, for that. You did not see me.', 'So that is where the ceiling was. I would have stopped a good deal lower.'],
  lost: ['It would have been {p}, I think, and yes. A moment ago.', 'One silence too many. It happens. It is the same silence, from the outside.', 'The feet had already gone. I saw them turn.', 'That one was proud. You could hear it in the first price.'],
  hard: ['I have written it down. I have not written it large.', 'It is a good price. I would sooner have paid the other one.'],
  keep: ['{L} stays with me. Nobody out there is asking for it today.', 'I am keeping back {l}. Not today, I think.', '{L} can wait. The street is not in the mood.'],
  promised: ['I am keeping back {l}. It has been asked for.', '{L} stays. Somebody is coming for it.'],
  all: ['All of it, then. As you like.', 'You turned back for {l}. Take it.'],
  home: ['Put it down by the light. Gently.', 'Your father stood things a little to the left. There. Yes.', 'In a straight line, please. It is all that we have over the others.', 'Mind the step. No, the other one.'],
  full: ['There is no more room. Keep that on your head a little longer.', 'The shelf is full. It is a pleasant thing to have to say.'],
  empty: ['There is nothing on the counter. They will look in, and then they will look at me.', 'It is a bare shelf. Bring me something, and somebody will want it.'],
};
export const TEA = ['Ah. Tea. Now I shall have to be civil.', 'For me? You have ruined it. I was about to be firm.', 'That is not fair. One cannot be angry with a glass in one\'s hand.', 'Good. Hot. Where were we?', 'With ginger! You are a dangerous man.'];
export const WAIT = ['Take your time. I like to listen.', 'I am only sitting. Do not mind me.', 'I would not have said that, if I were him.', 'It is a good bench.', 'Is it always so quiet when he does it?'];
export const KEPT = ['You kept it! I said it only once, and I did not think that you had heard.', 'You remembered. I told them that you would. I was not sure of it.', 'There it is. I had stopped looking at counters.'];
export const EMPTY = ['Have you {one}? No. I can see that you have not.', 'I was told that you had {g}. I see that I have been told wrongly.', 'I had hoped for {one}. Never mind. It is a nice clean shelf.'];
export const SEEK = 'If you should come by {one}, I would be back for {it}, in a day or two. I would not quarrel about it.';
export const FOUND = ['Under the tar, it is {one}. I have washed my hands twice.', 'I have scraped it. It is {one}. I am almost disappointed.', 'It is {one}. The cook was wrong.'];
// ---- those who have told you everything, and still come: small talk, which is the greater part of any bargain. each is one round of it
export const SMALL_TALK = `
- They have painted the tram. It goes at the same speed, but it seems to think that it does not.
> I had noticed a change in its manner.
+ There. That is because you made me laugh, and I had not meant to.
=
- My brother says that everything was better before. I asked him, before what? He is still thinking.
+ He would pay you half of this. So I am being modern.
=
> How is everybody at home?
- They are all well, and they are all in one room. You will understand why I am in no hurry.
+ I will go up by that much, for the peace.
=
- I dreamed that I was in here, and you spoke the whole time. I woke up in a sweat.
> I am sorry. What did I say?
- You recited the timetable.
+ So I shall be generous. I am only glad that it is really you.
=
- That crow has been watching us. He has the look of somebody who knows what you paid.
> He was here when I bought it.
+ Then I had better come up a little, before he says something.
=
- I had three other things to do this morning. I have forgotten two, and the third one was you.
+ I am moving. Look how I am moving! At my age.
=
- When I was small, a man in this street sold air. In bottles. From Matheran. My father bought one, and we were not allowed to open it.
> Have you still got it?
- My sister sneezed. We never proved anything.
+ I tell you so that you will see what I come from. We pay too much. There, a little more.
=
> You are looking at the door.
- I am looking at the light on the door. It is what I do instead of thinking.
+ It has made me go up. You ought to charge for that light.
=
- They say that onions will be dear again. I have started to look at them with respect.
+ And if onions are going up, then I suppose that I must.
=
- There was a wedding band stuck behind the bullock cart, just now. They played the same eight bars from the pump to the bank. It got sadder every time.
> I heard. I took it for a funeral.
+ So did the bridegroom. There, I have added something, for music.
=
- You have a way of looking at a person as if they had not finished.
> Had you finished?
+ Apparently not.
=
- I have had a letter from the Municipality. They thank me for my letter. I had not written one.
+ I am going to answer them. It will need all my strength, so let us settle this. A little more.
=
- My neighbor has bought a gramophone. He has got one record. It is a lady, and she has been unhappy since Tuesday.
> One could lend him another.
- We clubbed together. It was the other side of the same lady.
+ I shall pay that for a quarter of an hour in your shop. You have no idea how quiet you are.
=
- Do you know what I like here? There is nowhere to sit. One comes to a decision.
> There is a bench.
- That is for people who have already made up their minds. They look so smug.
+ I am coming to one. Do you see it? It is that much higher.
=
- I walked past the sea this morning. It was just going on with it. It does not even look up.
+ It put me in a good mood, for some reason. Take it, before it goes off.
=
- I had made up a very good speech for you. It had a pause in the middle. I have lost the beginning.
> You could start with the pause.
+ We seem to have. There. That was the end of the speech.
=
- That boy who carries the tea has grown. Nobody told me. One turns round, and they have elbows.
> He has asked for a longer apron.
+ It goes so fast. I am not going to stand here and save half a rupee.
=
- Somebody has written "Forgive me" on the wall by the pump, and somebody else has written "No."
> And which of them could spell?
- The second one. It is always the second one.
+ I went and stood there for quite a while. It has made me feel that I ought to give a little.
`.trim().split('\n=\n').map(r => r.split('\n').map(l => [KEY[l[0]], l.slice(2)]));
export const PLAIN = {
  open: ['I shall begin there, and you may look as sad as you like.', 'It is only a beginning. Do not frown.', 'That is what I said to myself on the way here, and I agreed at once.', 'I know. But one has to open somewhere.'],
  last: ['That is as far as I go today. My feet have already turned.', 'That is all of it, and I have counted it twice.', 'No further. There is a wall there, and I live on the other side of it.'],
  over: ['There was a little more behind the wall. That is really all.', 'You are a dreadful man. That, and not a pie more.'],
  gone: ['Well. We nearly did. That is something, too.', 'No. I can hear when a door is shut. Another day.', 'You waited a little too long, my friend. It went by. Did you not see it?'],
  yes: ['Good. That was nicely done, on both sides.', 'There. Now I can go home and complain of you.', 'I shall be sorry in a minute. Quick, wrap it.'],
  no: ['As you like. The street is long.', 'Very well. I had only come for the talk.', 'Then I shall go on wanting it. It is quite a pleasant feeling.'],
  back: ['Wait! I had not finished being stubborn.', 'Not so fast. I can go up to that.', 'Come, come back. We are both too old for this. That.'],
};
