// What goes round, held by everyone and seen whole by nobody: who chalks the circles, and where the thirty-nine minutes went.
// '@' names the speaker, '>' is the merchant, an empty line begins the next conversation.
const read = t => { const O = {}; let id; for (const l of t.trim().split('\n')) { const s = l.trim(); if (s[0] === '@') { id = s.slice(1); O[id] = [[]]; } else if (!s) { if (O[id][O[id].length - 1].length) O[id].push([]); } else O[id][O[id].length - 1].push(s); } for (const k in O) O[k] = O[k].filter(c => c.length); return O; };

export const CIRCLE = read(`
@you
Somebody has been at the road again. Before I had the shutters up.
>The circles.
Chalk. One at every door that matters. I used to have the boy scrub them. The next morning they were back, and neater.
>Who does it?
Your father asked me that in 1903. I said, children. He said, children do not draw one outside the bank.
>And you never sat up to see?
Once. I had a chair, and a flask, and a stick. At eleven minutes to five I blinked.
>And?
And there was the circle, around my chair.
>You never told me that.
You never asked me what I was afraid of. You asked me what we were owed. Stand in it, if you like. They seem to be your size.
@tea
You will think that I have been at the good tin.
>Have you?
Naturally. But listen. An old man came for tea on Thursday, very early. No hat. He held it in the mouth, the way I taught you.
>Many people must.
Nobody does! I have told four thousand people. Two have done it. You, and he.
>What did he taste?
He said, a cupboard. Then he said, no. A boy, being told about a cupboard.
>What did he look like?
Like someone who has already heard the end of what you are saying, and is being very nice about it.
>Did he pay?
With a coin that I do not know. There are three lions on it, and no king. I have looked for the king on both sides.
@brass
You did not come on Tuesday night. I waited for you.
>I was asleep on Tuesday night.
That is what I said to my wife! She said, he was here, he stood outside and put his hand flat on the big pot. To feel if it was still ringing.
>I would not do that.
You did it when you were six. Your father hit your ear for it. A low sort of hand, very patient.
>Was it a young man, that she saw?
She said that it was you. Then she said, no, it was what you will leave out in the rain.
>That does not sound like me.
Eh?
>I said, it does not sound like me!
No. She says he hummed. Eight, and a little hole, and then ten.
@cotton
I will give you odds. Seven to two that it is a woman, who chalks them.
>Why a woman?
Because they are round. My clerks cannot draw a round thing. Eleven to one, a foreigner. Evens, a policeman.
>And if it is nobody?
I do not give odds on nobody. He came in here once, and asked for credit.
>What are you giving on an old man?
Which old man?
>I do not know. People keep telling me about an old man.
Hm. Yes. There was one at the window last year when Broach fell. He said, sell. I said, who are you? He said, somebody who watched you not sell.
>Did you?
I did not. He looked quite satisfied. He wrote it on his cuff.
@sandal
Someone left me a present. In the night, on the step. Look.
>It is a bangle box.
It is mine. I know my own ear, on an elephant. One cut past. But the wood is black with handling. Sixty years of hands, I would say.
>You have been carving for thirty.
Yes. I noticed that also.
>Then you have not made it yet.
That is one way to put it. I am trying not to look too closely. If I look, I will copy it, and then who carved it?
>What is inside?
A little chalk. And two green glass splinters, wrapped up as if they were rubies.
@attar
Come here. No, closer. Give me your sleeve.
>I have not been near anything.
Chalk. River water. Old wool, mended. And the rose that I made for my wife, in the year of the comet, of which there was only one bottle.
>That was not my sleeve.
It is on you. You passed someone. They brushed by, and they did not say sorry, because they were trying not to look at you.
>I did not see anyone.
One does not. One thinks, there was a draft.
>Who has the bottle now?
Nobody. It is on that shelf. It is full. That is what I do not care for at all.
@spice
My aunt had a word for it, in the village. When a person comes to you from the wrong end.
>Of the road?
Of the year. She was making bread, and a very old woman came to the door, and corrected her salt.
>Who was it?
My aunt! She knew her by the burn on the wrist. She had only got it that morning. It was still red.
>What did they talk about?
Salt. What would you talk about? She said, I had so many questions, and it was so nice to be told I was right about the oven.
>You believe this.
I believe the bread. It was very good, after that. Everybody asked her what had changed.
@silk
I had a shawl in for mending. White, very fine. I would swear that I sold it to nobody.
>Then it is not yours.
It has my knot. I tie the selvage left-handed, because my brother broke this finger. Nobody else would be so foolish.
>Who left it?
I found it on the counter, with the right money. Mended already, all along one edge. In green.
>Badly?
Terribly! By somebody who can add, I thought. Every stitch the same length. No feeling for cloth whatever.
>And then?
And then it was gone. I had turned round to find the scissors. I would like to meet her. I would like to tell her, madam, please, use white.
@pearl
You see this one? No light in it. I have been asked to keep it for sixty years.
>By whom?
He did not say. He said, a young man will offer you four rupees for it, out of politeness. Do not take it.
>I was just about to offer you five.
Then he was mistaken by a rupee. That is a comfort. I had begun to think there was no point in getting up.
>What is it worth?
Today, nothing. He told me that they will find out how to grow them, in Japan, like onions. And after that people will want one that is a little wrong.
>He seems to have told you a great deal.
He talked the whole time that I was looking at the pearl. I thought, here is somebody who used to be quiet.
@lobo
There is a tram bell on the ship's log. Eleven minutes to five, four miles out, dead calm. The second mate wrote it down, and then he signed the pledge.
>Sound carries on the water.
From which tram? They are all asleep in Parel at that hour. I went and I asked. They counted them for me. All in.
>So it was a buoy.
You sound like the captain. Listen. I have painted that door blue every year in Zanzibar. Last year, it was already painted.
>By your wife?
She says, by you, stupid, this morning. You were so old, I gave you soup.
>What did you say to her?
I said, was I well? She said, thin. But you had stopped looking at the clock.
@dinshaw
I pay a man to know what will happen. He has a telephone. On Friday he was wrong about jute, and sorry about it, and I gave him a cigar.
>Everybody is wrong about jute.
There was a fellow on the bench who was not. He was eating nuts. He said, let the mills go before your son is fifty.
>Is that possible?
Sir, there are eighty mills. It is like being told to let go of the tide. I laughed very loudly. He offered me a nut.
>What did he say they would be?
Shops. He said, one very large shop, with the chimney left on for decoration. And that the young people would be photographed with the chimney.
>And you laughed.
I did. I went home, and I looked at the chimney. I had never noticed that it was rather handsome.
@whitlock
May I ask you something odd? It is the sort of thing I should ask Harold, if he were ever in.
>Please.
There is someone in my house. Not a burglar. He puts chairs back. I had left one in the middle of the verandah, and it was turned to the view.
>Perhaps the bearer.
The bearer is terrified. He says it is the gentleman who will live there after.
>After what?
That is precisely what I said. He said, after you all go home, memsahib. And he went quite gray, and brought me a gimlet.
>Were you frightened?
I was relieved. One does so wonder who will have the garden. I have begun leaving out notes about the roses.
@steward
Her Highness has asked about you again. She has a telescope. It was meant for the moon.
>What does she see?
A street. And she says that there are two of you. One goes up on the left side, and one comes down on the right, and you never look across.
>She is teasing you.
She does not tease. She has not the training. She says that the one who comes down is happier, but he has a bad knee.
>Which knee?
You see, that is what an intelligent man would ask. I asked, is he a suitable person? The left.
>It aches a little when it rains.
Then kindly look after it. We are all rather invested.
@delacourt
In Paris I had a customer who bought the same scent for a wife who was dead. I never said anything. I made the bottle a little smaller each year.
>Why smaller?
So that she might go gently. Here, I have the opposite. An old gentleman, who asks me for a scent that I have not composed.
>What is it called?
He would not say. He said, you will call it after a street. He described it. Chalk. Brass, warm. A wet umbrella. I said, but that is horrible.
>And he?
He laughed until he had to sit down. He said, yes, that is what you said.
>Have you tried to make it?
Every night since. I am very near. There is a green note I cannot place. It is like glass.
@uncle
I have lost a guest. I have four hundred and twelve, and there were four hundred and thirteen plates.
>Someone has miscounted.
I counted, she counted, the cook counted. He sat by the wall. He knew all the old songs, and one that nobody knew, and by the end they were all singing it.
>What did he give?
An envelope. Everyone gives an envelope. In his was a photograph of the bride. With white hair. Laughing at something on the left.
>That is not possible.
No. And very bad manners. My sister has not put it down for two days.
>Does the bride know?
She asked who was on the left. I said, I cannot see. She said, good. I shall have something to wait for.
@begum
She sent me down to ask who you were, singing.
>I do not sing.
That is what I told her. She said, not him. The other him. On the stairs, at a quarter to five. He sings the second half of my song, and I never sing the second half.
>Does nobody else know it?
It was never recorded. The man with the machine ran out of wax. He was so sorry, he cried on the horn.
>Then how can anyone know it?
She says that somebody must have heard her sing it, some day that has not come. She has begun to practice.
>After all these years?
In a whisper. With the shutters closed. If you tell the gramophone man, I will put something in your tea.
@ship
You will like this. An unclaimed ticket. First class, to nowhere in particular.
>It must say.
It says, and return. That is all it says. Here. And there is a date on it that I took for a laundry number.
>1947.
Quite. August. I put it with the others, and in the morning it had been stamped. I have the only stamp. I sleep with it.
>Would you use it?
Good Lord. I do not think that it is for me. I think it may be for all of us, rather. We shall want a great many boats.
>You are not upset.
I am from Hull. One always knew that one would have to go back to Hull.
@chai
You want to know who does the circles? Everybody knows. It is the municipality. It is my cousin. It is a tax.
>Which one?
All three! That is how you know it is the municipality. But I will tell you a true thing, for nothing, and then you will wish that I had charged you.
>Go on.
I open at five. The stove is cold, I light it. Only, some days, it is warm. And one glass is washed, and put upside down, on the left.
>You left it there.
I put them on the right. I am not an animal. And beside it are two pice, for a glass of tea that costs one.
>He is paying you too much.
That is what I thought. My wife says no. She says, he is paying for the first one. Did you ever forget to pay me?
>Once. When I was seven.
Well, then. Drink up. You are square.
@saris
It is a small matter. A lady paid for a sari in advance. Green, with a thin gold line. That is not strange.
>No.
For the wedding of her granddaughter, she said, in 1978. I wrote it down. The pencil did not break. I thought that it might.
>What was she like?
Quick! She added the bill upside down, from your side of the counter, while I was still finding my glasses. Then she took off two annas for the hole.
>What hole?
There was not a hole. Then my sleeve caught on the nail.
>Did she say anything else?
She looked at the road, where you were standing, buying something foolish. She said, give him time.
@gramo
I have found a sound on the back of a record that has no back.
>What does it sound like?
A street. This one. But there are no horses! There is a kind of a growl, all the time, like a very large cat. And horns. And someone is selling chai, exactly the same.
>Exactly?
The same note. A shade flat. And then a person laughs, close to, and says a number.
>What number?
Thirty-nine. And then it goes round again. It is a circle, do you see, there is no end cut in it. I listened until my wife took the needle.
>Can I hear it?
It only plays when I am sure that nobody will ask me to play it.
@umbrella
It came back. The yellow one. I had not lent it to anybody.
>Then it was not away.
It was wet! We have not had rain for nine days. And there was sand in it, and a ticket for a cinema. A cinema, called Regal. There is no Regal.
>What was the film?
It does not say. It says, talking. All talking. In very excited letters.
>Where would you like it to have been?
Oh, I do not mind. I only want to know that it was held properly. By the wood, and not by the bone.
>And was it?
There was a warm place on the handle. Two warm places. A big one, and a small one, just underneath.
@photo
I will show you a plate, but you must promise not to buy it.
>I promise.
The street, empty. Quarter to five, a long exposure. I wanted the light. You see that smear? It is a person, going from door to door, and bending down.
>It could be a sweeper.
A sweeper goes straight. This one stops, and steps back, and looks at it, and goes in again to fix a bit. That is an artist, or a merchant.
>Have you got a face?
Only here. He must have stood still, for a whole minute, in front of one shop. Yours. He is as sharp as a nail. He has his hand on the shutter.
>He looks like my father.
Does he? I thought so. And then I thought, no. Your father never wore green mending.
@kites
You see the white one, very high? Nobody has the string.
>It must be tied somewhere.
I followed it. It goes over the bank, over the press. It goes down, right in the middle of the tram lines, into the ground. I pulled. Something pulled back.
>What did you do?
I was polite. I gave two small tugs. That means, I see you. It gave me three.
>What does three mean?
It means, more string. So every Friday I tie on another reel. My wife says, how high will it go? I said to her, I do not think that it is going up.
@carpet
In my country a carpet has a mistake in it, on purpose. This one has a man.
>Where?
There. In the border. All the way round, flowers, flowers, flowers, and one small man with no hat. My grandmother made it. She had never been to Bombay.
>It could be a flower.
It has a stick of something in its hand. White. She told me, he walks around the edge. When he has gone all the way round, the carpet is finished.
>How far has he got?
You would have to buy it, and watch. But I will tell you, as a friend. When I was a boy he was on the other side.
@parrot
He will not say your card.
>I have not asked him to.
He picked it. He has it there, under his foot. And he looks at me as though I had walked in on him.
>What does it say?
I lifted his toe. There is no picture. It is a small round hole, and you can see the table through it.
>Perhaps it is worn out.
It is the cleanest card in the pack. I have only seen that once. For an old man, a week ago. The bird went on to his shoulder, and would not come back. It put its whole head in his ear.
>What was it telling him?
Nothing. That is what I cannot forgive. It was listening.
@bangle
Hold out your hand. I am not selling. I only want to see something. Yes, I thought so.
>What did you think?
He has the same crooked finger. An old man, last week. He bought twelve green ones, small, for a young wrist. I said, for your granddaughter?
>And he said?
He said, for my wife. She has not met me yet. And he was not even joking! I know when they joke. They look at the red ones.
>Perhaps he was unwell.
He was very well. He was so happy that he dropped one. He picked it all up, every splinter. He said, no, no. This one is supposed to break.
@music
I am building something for which I have no wood.
>What wood does it want?
A door. It must be a door that has been opened a great many times by one person, and never once shut in anger.
>There cannot be many.
There is one. He told me that he would bring it when he had finished going through it. I said, sir, how long? He played me the open string, and we listened to it.
>And when it stopped?
It has not altogether stopped. Put your ear here. Not to the sitar. To the wall.
@toys
A boy came in with a top. He said that it would not fall over.
>That is a good top.
I said so. I had not made it. He set it going, and went out to play. That was in April. It is behind the curtain. I cover it at night, so that it can rest.
>Is it still turning?
It hums. When you go past the shop, it leans a little. Like a dog, when it knows the step.
>Whose boy was it?
Serious. Ears like that. He said, if a man comes who does not laugh, tell him that it is not late, it only looks late from there.
@grain
Two thousand one hundred pigeons. I know them. And on the first of the month, there is one more.
>How can you possibly tell?
It does not eat. It walks round and round, on the chalk, all the way round your circle, and then it looks up as if someone will turn a page.
>What color is it?
Brown. It is a very plain bird. You would not buy it a drink.
>What do you think it wants?
I think that it is keeping the place. When my father read, he would put his finger in the book, and look out of the window. Like so. That is what it reminds me of.
@dye
I made a blue by accident, and now people will not stop crying in it.
>Is it so ugly?
It is so right. It is the blue of a bowl that my mother-in-law broke. Everyone says, oh, I had one like that. I had a blue bowl.
>We had one. Under the leak.
You see! And then you go quiet, like a horse. There was an old man who did not go quiet. He said, you are nearly there. It wants one drop less.
>One drop of what?
That is what I asked him. He said, I do not know. I have only ever seen it from the inside.
@rope
I have a knot here that I did not tie. It has no ends.
>All rope has ends.
Forty years, I told people that. Follow it. Go on, use your finger. Over, and under, and through. Where are you?
>Where I began.
And how do you feel?
>As if I had been somewhere.
Exactly. A man left it for me. He said, that is my whole life, and I am sorry about the lump. I said, what is the lump? He said, that is where I would not listen to you.
>What had you told him?
I have not told him yet! I am going about in terror, giving advice to everyone.
@basket
They have ordered a basket big enough for a person, and it is to have no bottom.
>Who has?
It was written on the wall, inside my own shop, in chalk. And the measure was exact. My hands knew it.
>What is it for?
My grandmother says that it is not a basket. It is what you put down on the road to draw around.
>So that is how he does it.
You are clever, but you are slow. Who do you suppose is going to ask me for it, one day, with his hat in his hand?
>I do not wear a hat.
No. Nor does he.
@shroff
I will show you a page, because you are your father's son, and because my eyes have been tired.
>It is an account. Paid.
It is your father's. The whole of the bad loan. Principal, and interest, to the last pie. Look at the date.
>1901. But he borrowed it in 1911.
Ten years after it was paid. I have audited that page for half my life. The ink is right. The hand is not mine, but it is trying to be polite to mine.
>Why did you not tell him?
I did tell him. He sat where you are sitting. He said, Hirachand, somebody has been very kind, and does not want to be thanked. So let us say that I still owe it.
>Why would he do that?
Because then he could go on being late with it. I think that he enjoyed the company.
@books
I have been waiting to be old enough to read this one.
>It has nothing in it.
It has nothing in it yet. On Mondays there is a page. I shut it on Sunday, I open it, and there you are. You bought brass, you were quite pleased. You talked with me about a book.
>This conversation?
The next one. Do not look so pale. I skip ahead no further than a week. It would be like reading over someone's shoulder.
>How does it end?
I have wondered. The binding is sewn in a ring, you see. The last page is glued to the first. I should think that it ends, somebody has been at the road again.
@clock
Everyone is asking me where the minutes went. You only asked me what time it was.
>I was being polite.
It was the right question. On the first of January, in 1906, the railway took thirty-nine minutes from us. So. A minute is a real thing. It has weight, it has a smell. You cannot just take away thirty-nine, and put them nowhere.
>Then where did they put them?
On a siding.
>A siding.
I went out there once, to Parel, with my lunch. There is one with grass growing on it, and a goat. I sat for a while. I can only tell you that when I got home I was not late.
>For what?
For anything. It wore off. By the evening I had missed a christening.
@broker
I will tell you what to do, and then you must do the opposite. That is my value. I am a very reliable compass, only I am mounted backwards.
>You have never said so before.
It was explained to me. An old man bought me tea. He said, I am a rich man because of you. I said, at last! He said, I never once took your advice.
>That was unkind.
It was the nicest thing that anyone has said to me. Consider! To be so exactly wrong, for forty years. One would have to have a gift.
>What do you advise today?
Do not get on that tram.
@press
I have tomorrow's paper. I should not have it. We have not written it.
>What does it say?
It says that you came in here, and asked what it said. Page four, near the bottom. There is a small mistake in your name.
>Does it say who draws the circles?
It says, see tomorrow. It has said that for eleven years. I believe it is the best circulation notion that anybody ever had, and I would like to shake his hand.
>Has it ever been wrong?
Once. It said rain by Friday. And it was quite right, only it did not say which.
@bank
This is confidential. There is a box in the vault, in your name. It has been there since before the vault.
>I have never had a box.
So I said. The rent on it is paid each year, in chalk. There is a line about chalk in the founding deed. No one remembers who put it in.
>May I see it?
You may, on the day that you bring the key. It is a rather silly key. I have a drawing. It has a bow like a figure of eight, lying on its side.
>And what do you think is in it?
I lifted it, once. Shook it a bit. One is not supposed to. It rang. I went straight home, and I told my wife that I should like to retire near a bell.
@tailor
I have your measurements from next year. You are happier. It has gone to the waist.
>How can you have them?
A coat came in to be let out. My stitching, my label, my chalk still on the lining. I had not cut it. But I know what I would do with that shoulder, and there it was, done.
>What was in the pockets?
You are not supposed to ask a tailor. A tram ticket, a list of names, with mine on it, thank you. And a green thread, wound around a bit of card.
>What names?
Everybody. The whole street, both sides, up and down. And next to every one, a small thing. Beside mine it says, tell him that the boy does come home from Goa.
>And does he?
I have put a chair out. It is a silly thing to do. It is a good chair.
@flower
Marigolds for the living, jasmine for the evening. And one white one, that I put out on the rails.
>For whom?
My sister. She went to see where the tram went. She was nine. She had her good ribbon on.
>I am sorry.
Do not be sorry! She sends the ribbon back. Every year, on the rail, folded. It is never any older. I have grown so fat, and that ribbon is still nine.
>Have you thought about going after her?
I have forty strings to finish by six. And I think, if she is having her tea with someone kind, why should I come running in, out of breath, an old woman, and frighten her?
>I could look for her.
Then take her a flower. No. Do not take her anything. Ask her what she is called now.
@hakim
Your pulse is running a little ahead. Thirty-nine beats, and then a small politeness, and then on.
>Is that bad?
It is unusual. I have felt it in one other wrist. He was over eighty, and I took it for a murmur. He said, no, doctor, that is where I change trams.
>What did you give him?
What could I give him? He was the healthiest man that I ever saw. I asked how he did it. He said, I stood still a good deal, when I was young. In circles.
>And that is medicine?
It may be all of it. I have been charging people for saffron.
@pots
Seven times I have mended the same bowl, and never for the same person.
>A blue bowl?
You know it! First it was a lady, with a small boy. Then a man, with bills in his hand. A sailor. A steward, with his nose up. A doctor. Then a girl, who told me that I had added wrong.
>That is six.
The seventh was last week. An old man. He had chalk in it. I said, let me fill that crack with gold, it will be beautiful. He said, no. You did it already. Turn it over.
>Had you?
I had. My own mark. And under it, in pencil, something that I would say to nobody.
>What was it?
It said, still holds water.
@lamps
One of mine went out by itself on the first of January, and it was not out of oil.
>A draft.
At eleven minutes to five. And in the dark I saw lights. Down between the shops, where there is only wall. Blue ones, and round ones. And fish.
>Fish?
Made of paper. Going along quite slowly, as if they were looking for a number on a door. I lit my lamp again, and it was wall.
>Did you put it out again, to see?
You are the first who has asked me that. Yes. Every night. I sell light all day, young man. And I sit there every night in the dark, with my hand on the switch, like a boy.
@shoes
I can tell you who he is by his heel. You will not like it.
>Tell me.
He turns the left one out. He has stood a long time on hard ground, in one spot, making up his mind. There are only two like that, that ever came to me. The one pair is worn, and the other is wearing.
>What do you mean?
Look down. The same nail. I put it there on Monday. In his, it had been there for sixty years. It had made a small, comfortable hole.
>Did you mend them?
He would not let me. He said, I have come a long way to hear that nail.
@soda
You like it with ice? I will tell you something about ice. It is only water that has been told to stand still.
>That sounds like something my father would say.
It was said by a customer. He drinks a raspberry one, very slowly. He says, where he lives, they have a machine for that in every kitchen, and nobody will talk to anybody.
>Where does he live?
Here. He says, upstairs, two doors along. I said, sir, that is a wall. He said, yes, they have not built me yet.
>And you gave him credit.
I gave him the glass. He takes it with him. It comes back every time a little more scratched, and I have only the one.
`);

// ---- down at the water, where everyone is from somewhere else --------------------------------------------------------
export const DOCK = read(`
@gomes
Unclaimed! Everything here is unclaimed. Do not claim it, or I must give you a form.
>What is in the boxes?
If I knew what was in them, they would be freight. I sell them shut. That is the whole business.

You have the look of a person who wants to shake it. Shake it.
>It is moving.
That one moves on Wednesdays. Put it down, please, and let it feel that it was its own idea.
>Where do they come from?
The manifest says, forwarded. From where? Forwarded. I followed one back, on paper. Rangoon, Aden, Port Said, Hull. And then here. It had been sent from this shed.
>To whom?
To this shed! It has been round the world eleven times. It has more stamps than the Viceroy.
>And you are going to sell it to me.
I am going to sell you the one next to it. I would miss that one.

My father had this post, and his father. Three generations of men who did not look inside.
>Were you never tempted?
My grandfather was. In 1871, he opened one. There was a smaller box, and a note. It said, Mr. Gomes, really.
>What did he do?
He nailed it up again, and went to confession. We have been very respected ever since.
>I heard that something will happen here, on the docks.
Who told you that? An old man, bareheaded, nuts in his pocket? He told me too. He said, one April it will rain gold. Real bars. One goes through a roof, in the third lane, and lands beside a man having his tea.
>Do you believe it?
He told me the date. I have asked for that week off.
@okada
Good morning. I have been in Bombay for one hundred days. You are the first person who has let me finish a

I am sorry. I thought that you were going to interrupt. I had left some room.
>Please. Go on.
Thank you. I buy cotton for a house in Osaka. In my trunk I have eleven notebooks. Ten are about cotton.
>And the eleventh?
Circles. In my town a teacher makes one each morning, with a brush, in one breath. It is never quite closed. He says, that is where one gets in.
>Ours are closed.
Look again. On the north side, always, the width of a thumb. I have measured two hundred of them. Whoever draws them has had to stop there, to step out.
>I have walked past those every day of my life.
Yes. I think that is the correct way to be shown something.

I wrote to my wife about your street. She replied with a drawing. She has never been here, and I had left out the clock. She drew in the clock.
>At what time?
You would ask that. Eleven minutes to five.
>What is she like?
She is a person who puts out two cups, and then sees who comes. I used to think that it was a kind of forgetting. I think now that it is more like fishing.
>When will you go home?
When I can draw one in a single breath. I am told that there will be a bad time, between our countries and everyone's. An old man said so. He took both my hands. He said, write to me afterward. So I shall.
>Did he give you an address?
He gave me yours.
@irina
Do not say that it is beautiful. Everybody says that it is beautiful, and then they offer me half.
>How many are left?
You count first, and you look after. Good. You I can sell to.

There were ninety-one. My mother counted them on to my neck, in the train, in the dark, so that I would have something to be bored by.
>Where was the train going?
Away. That was all that was painted on it. One pearl was Odessa. Two were a cabin. Seven, a doctor in Constantinople, who had cold hands and was very kind.
>And here?
Here I sell one when I am hungry, and I eat it very slowly. I say, this is the ballroom. This is the lake.
>What will you do when they are gone?
I will have a neck! It will be marvelous. Do you know how heavy it is, a ballroom?
>You could work.
I dance. I teach fat captains to dance. One day I will have a school here, on the hill, with a bad piano. Little girls will be frightened of me. It is all that I have ever wanted.

A man asked me yesterday to dance. No music, on the stones, at five in the morning. He was eighty. He had one bad knee and he counted under his breath.
>Was he any good?
He was dreadful! He was like a cupboard. But he knew where I would put my foot. Every time. I said, who taught you? He said, you will. Thursdays, for eleven years. My wife insisted.
>What did you say to him?
I told him what I will tell you, then. Do not look at your feet. They know that you are there.
@suleiman
Peace on you. I came in on the night wind, with dates, and one thing that I do not usually carry. It is always one thing. Look.

You are standing like a man on land.
>I am on land.
For now. My grandfather took one road all of his life, Muscat, Bombay, Zanzibar, Muscat. The wind blows one way for half of the year, and then it changes its mind. You do not go anywhere. You lean, and it brings you round.
>What if you wanted to go straight?
There was a man of Sur who wanted to go straight. We tell the children about him. He is still going.
>What does the sea say is coming?
Iron. Ships with no wind in them at all. And then under the sand, at home, where we are poorest, something black, that burns. My son's son will be so rich that he will have a dhow in his garden, on the grass, with a light on it.
>Who told you that?
One of my passengers. I took him off the Bombay steps, in the dark, and I set him down on the Bombay steps, in the dark. He wanted, he said, to have once arrived.
@halvorsen
Is it always so warm, or are you doing it for me?

I have ice in the number two hold. Real ice, from a lake at home. I bring it eight thousand miles, and half of it gets here. The other half, I think of as rent.
>What do you do with the empty space?
That is a merchant's question. A priest would have asked about the sea. I take back tea. In Tromsø, in January, they sit in the dark, and drink your hills.
>Is it dark all day?
For two months. You learn who you married. And then one noon, there is a small red line, and everybody comes out of doors, and nobody has anything to say.
>I would like to see that.
You will. You will hate it. You will bring her a stone from it. She will keep it by the scales.
>Who told you so?
You did. Excuse me. I am sailing backward and forward across the date line since I was fourteen, and I do not always know which way I am facing.

There is a place out there where my compass goes round. Not wrong. Round. Like a dog, before it lies down.
>Where is it?
It is not on the sea. It is there, up your street, where the trams cross. I took a bearing from the deck. Every ship in this harbor swings to point at it, when she is let alone. Watch them tonight.
>What do you think it is?
In the north we have holes in the ice, where the warm comes up. Seals use them. You sit by it, you stay quite still, you do not think about seals.
>And then?
And then there is a face.
`);

// ---- who buys, and what the new things are ---------------------------------------------------------------------------
export const DOCKBUY = {
  okada: { at: 'dock', wants: ['cotton', 'pearls'], look: ['british', { c: [0x3a4048, 0x3a4048, 0x7a1a28, 0xf3cfae], hat: 'hair', specs: 1, tache: 0, cane: 0, grey: 0 }], call: ['Good morning. Cotton, for Osaka. Pearls also, for a wife who does not ask.', 'I look for cotton. Long in the staple, please. And one good pearl.'] },
  halvorsen: { at: 'dock', wants: ['tea', 'saffron'], look: ['british', { c: [0x1f2f48, 0x1f2f48, 0xe8b050, 0xffd2b8, 0xe8dcc0], hat: 'cap', beard: 1, grey: .5, cane: 0, belly: 1 }], call: ['Tea, for the dark months. And something yellow, so that they remember the sun.', 'I sail when I am full. Tea. Saffron, if you have it.'] },
};
export const DOCKLOOK = { gomes: ['goan', { grey: .6, belly: 1 }], irina: ['memsahib', { c: [0x2a2a4a, 0xf4ecec, 0xd8c8e8, 0xffe2d2], pose: 0 }], suleiman: ['muslim', { c: [0xfaf6ea, 0xf0e4cc, 0xc8502c, 0xd6a47e], hat: 'turban', beard: 1, grey: .4, scale: 1.18 }] };
export const LANELOOK = {
  old: ['plain', { c: [0xfaf5ea, 0xfaf5ea, 0x2f9a5a, 0xe2b692], hat: 'hair', grey: 1, shawl: 1, tache: 1 }], tram: ['sepoy', { c: [0x1f2a5a, 0x1f2a5a, 0xf0c040, 0xe5bb98], grey: .4 }] };
export const NEWPRICE = {};
export const NEWSELL = {};
export const NEWNAMES = {};
// (the names below are still asked for elsewhere; what belonged to them is gone)
export const YEARN = {};
export const YEARNED = {};
export const NEWPITCH = {};
export const NEWPARROT = {};
export const NEWUNIT = {};
export const ARRIVE = [['']];
export const RETURN = [['']];
export const CRATE = ['Sealed. It has been forwarded eleven times.', 'It knocks, when you turn it over. Politely.', 'It is lighter than it was yesterday.', 'There is a name on it. It is not a name that I would open a box with.', 'The dog will not sit near it. The cat will not leave it.', 'It says, this way up, on all six sides.'];
export const CRATED = ['Well! So that is what it was.', 'I have wondered about that since 1919.', 'And a note. It says, there you are.', 'My grandfather would have had to sit down.', 'No birds? There were birds in the last one.'];
export const RUSH = ['The tide turns inside the hour. I shall not argue with you.', 'They are holding the gangway for me. Quickly, name it.'];
// said by nobody in particular
export const WHISPERS = ['Do not step on the chalk. Step in it.', 'There was a tram, last night. There are no trams at night.', 'Who is that, on the other side? He walks just like the Shah boy.', 'He paid me before I had asked. He said, I remember what it came to.', 'They have chalked one outside the bank again.', 'He called me by a name that I have not been given yet.', 'My girl followed him. She says that he turned left, and there is no left.', 'Eleven minutes to five. Every clock, and then on again.', 'She found a green thread on the step, tied in a bow.', 'He asked if they still have the swing. I said, they have not put it up yet.', 'Someone has washed a glass, and left it upside down.', 'The old one was laughing at the parrot. The parrot was laughing first.', 'My father saw him too. He was the same age then.', 'It goes all around the street, and it comes back. The bowl, I mean.', 'If you stand still in one, you can hear the others.', 'I was sure that I had said this to you before.', 'He gave the boy a coin with no king on it.', 'You see? It does not quite join up. There, by your heel.'];
export const DAWNS = ['The chalk is still wet in one of them.', 'A tram bell, far off, from a street that has no rails.', 'Someone has turned the chair on the balcony to face the sea.', 'All the ships in the harbor have swung round in the night. They are pointing at the crossing.', 'There is a glass on the step, washed, and set upside down.', 'A yellow umbrella, leaning on the wrong door.', 'You dreamed that you were adding something up, and that somebody had already said the answer.', 'A brown bird walks once around the circle, and stops where it began.'];
export const CLERK = ['It is always the same drawing. Only the one who stands in it changes.', 'Your father used to step around them. You never have.'];
