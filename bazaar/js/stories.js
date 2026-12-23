// What the street is saying. Most of it is not about you.

// People who are not shopkeepers. [wardrobe kind, overrides]
export const CAST = {
  widow: ['woman', { c: [0xfaf6ec, 0xfaf6ec, 0xe8e0d0, 0xe0ae84], veil: 1, grey: .8 }],
  postman: ['clerk', { c: [0xb8442c, 0xe8d8b0, 0xb01c1c, 0xd6a47e] }],
  captain: ['british', { c: [0xc8b080, 0xc8b080, 0x7a1a28, 0xffd8c4], grey: .05 }],
  chhotu: ['boy', { c: [0xf0b030, 0x8a6a48, 0xc82030, 0xd6a47e] }],
  zohra: ['woman', { c: [0x5a1f7a, 0x2a1440, 0xf4c850, 0xe9c2a2], veil: 1, grey: .7 }],
  nakhoda: ['muslim', { c: [0x1f5a78, 0xf0e4cc, 0xe8dcc4, 0xcf9c76], hat: 'turban', beard: 1, grey: .5 }],
  raju: ['boy', { c: [0xe83a2c, 0xe8d8b8, 0x2050a0, 0xd6a47e] }], kasim: ['boy', { c: [0x18988a, 0xf0e8d8, 0xffffff, 0xdfb08c], hat: 'skull' }],
  jayant: ['plain', { c: [0xfaf4e4, 0xfaf4e4, 0xfaf4e4, 0xdfb08c], hat: 'cap2' }],
  ranchhod: ['marwari', { c: [0xf4ead0, 0xf0e4cc, 0xd83018, 0xcf9c76], grey: .6 }],
  ganpat: ['plain', { c: [0x8a5a3a, 0xe0ccac, 0xd8a030, 0xcf9c76], hat: 'turban', grey: .9 }], bahadur: ['plain', { c: [0x4a5a3a, 0xc8b890, 0x8a2020, 0xdfb08c], hat: 'topi2' }],
  ainslie: ['memsahib', { c: [0xd8e8e0, 0xf4f0e4, 0xe87a90, 0xffd8c4], grey: .8 }],
  stranger: ['merchant', { c: [0x2a48b8, 0xf4f0e8, 0x3a6ae0, 0xd6a47e], grey: 1 }],
  neighbor: ['merchant', {}], gossip: ['plain', {}],
};

// Each arc is a small life. Beats play on successive days; if you are elsewhere, they happen anyway.
// at: shop id, h: [from, to] hour, who: cast or shop ids, say: [speaker index, line]
export const ARCS = [
  { id: 'red sari', start: 1, beats: [
    { at: 'saris', h: [6.8, 10.5], who: ['widow', 'saris'], say: [[0, 'The red one. Behind the one you are showing me.'], [1, 'Forty rupees, Hirabai. It was forty yesterday.'], [0, 'The border has faded since yesterday.'], [1, 'It has been in the dark. Nobody has touched it.'], [0, 'Fold it back the way it was. I will come tomorrow.']] },
    { at: 'saris', h: [8, 12], who: ['brass', 'saris'], say: [[0, 'She wears white, Bhagwandas. What does she want with a red sari?'], [1, 'Twenty-two mornings. She has never once touched it.'], [0, 'There is a man from Nagpur who would give you fifty.'], [1, 'He offered. I told him it was spoken for.'], [0, 'By whom?'], [1, 'Mind the step as you go.']], visit: 0 },
    { at: 'saris', h: [7, 11], who: ['widow', 'saris'], say: [[0, 'Thirty-one.'], [1, 'Thirty-four.'], [0, 'My husband would have had it from you for thirty.'], [1, 'Your husband sat there until they lit the lamps. Over one handkerchief.'], [0, 'He told me it was Dacca cotton.'], [1, 'It was from Parel. We both knew.'], [0, 'He wore it to every wedding.']] },
    { at: 'saris', h: [7, 11], who: ['widow', 'saris'], say: [[0, 'I was emptying his trunk. The handkerchief still has your ticket on it.'], [1, 'What does it say?'], [0, 'Less than he paid you.'], [1, 'He knew. He said the rest was for the chair.'], [0, 'Thirty, then.'], [1, 'Thirty.']] },
    { at: 'saris', h: [7, 11], who: ['widow', 'saris'], say: [[1, 'It is wrapped. It has been wrapped since the rains.'], [0, 'And tomorrow, what shall I come for?'], [1, 'There is a blue one behind it.'], [0, 'How much?'], [1, 'Too much. We will need some weeks.']] },
  ] },
  { id: 'letters', start: 1, beats: [
    { at: 'ship', h: [7.5, 12], who: ['photo', 'ship'], visit: 0, say: [[1, 'Another portrait, Sorabji. My sister likes to see that I am eating.'], [0, 'Turn from the window, Mr. Pym. A little more.'], [1, 'She says there is snow in Whitby.'], [0, 'I have never understood what one does with it.'], [1, 'One puts on another coat, and looks at it.']] },
    { at: 'photo', h: [9, 14], who: ['postman', 'photo'], say: [[0, 'For Mr. Pym. It is his own letter, come back from England.'], [1, 'Gone away. No address. Give it to me.'], [0, 'That is the fourth, sahib.'], [1, 'I can count.'], [0, 'And the portraits inside?'], [1, 'I have kept them flat.']] },
    { at: 'ship', h: [10, 15], who: ['photo', 'ship'], visit: 0, say: [[1, 'I tell her about this street. The ice cart. Your curtains.'], [0, 'Does she ask?'], [1, 'It was only to fill the page. Now I walk about noticing things for her.'], [0, 'And she writes back?'], [1, 'She was never quick with letters.']] },
    { at: 'photo', h: [10, 16], who: ['ship', 'photo'], visit: 0, say: [[1, 'Mr. Pym, there is a drawer. I should have shown you in March.'], [0, 'Four letters. Yes. The postman stopped looking at me in March.'], [1, 'You knew. And you went on writing.'], [0, 'It was Sunday evening. One writes home on Sunday evening.']] },
    { at: 'ship', h: [9, 15], who: ['photo', 'ship'], visit: 0, say: [[0, 'I have had a letter. Eleven pages, from a Mr. Pym of Bombay.'], [1, 'I put it through your door. I hope it was not dull.'], [0, 'I have answered it. I said there is no snow here.'], [1, 'Thank you, Sorabji. I shall open it on Sunday.']] },
  ] },
  { id: 'cloud messenger', start: 1, beats: [
    { at: 'books', h: [6.5, 10], who: ['captain', 'books'], say: [[0, 'A cloud embraces the hill. Is that it, Panditji?'], [1, 'The words are right.'], [0, 'Then what have I missed?'], [1, 'The man is a year from his wife. He has nobody to send but a cloud.'], [1, 'Again. Slower. He is not describing the weather.']] },
    { at: 'books', h: [6.5, 10], who: ['captain', 'books'], say: [[0, 'There are seven words for longing here. My dictionary gives one.'], [1, 'Who made your dictionary?'], [0, 'An army chaplain. At Poona.'], [1, 'He had a return ticket.'], [0, 'So have I, Panditji.']] },
    { at: 'books', h: [6.5, 11], who: ['captain', 'books'], say: [[0, 'I read them your verse at dinner. They laughed, and then nobody spoke.'], [1, 'And the Colonel?'], [0, 'Said it was a close night. He went out and stood on the veranda.'], [1, 'For how long?'], [0, 'We had cleared the table.']] },
    { at: 'books', h: [6.5, 11], who: ['captain', 'books'], say: [[0, 'Quetta. By Thursday\'s train.'], [1, 'We have forty verses left.'], [0, 'I could write to you.'], [1, 'You know I cannot see a letter, Captain.'], [0, 'Then somebody will have to read it aloud. I shall mind my grammar.']] },
    { at: 'books', h: [8, 14], who: ['gramo', 'books'], visit: 0, say: [[0, 'It says, there is cloud here tonight, over the pass.'], [1, 'Go on.'], [0, 'It says, the grammar is correct, I have checked it. Then his name.'], [1, 'Again. Slower.']] },
  ] },
  { id: 'bench', start: 1, beats: [
    { at: 'broker', h: [7, 11], who: ['chhotu', 'broker', 'broker2'], say: [[1, 'Boy. Tell Maganlal his elbow is on my half of the bench.'], [0, 'He is just there, sethji.'], [1, 'Tell him.'], [2, 'Tell Chunilal my father bought this bench. Both halves.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker', 'broker2'], say: [[2, 'Boy. Ask him what Liverpool closed at.'], [0, 'He can hear you, sethji.'], [2, 'He has been able to hear me since 1911. Ask him.'], [1, 'Tell him it is on the board. Behind his head.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker'], say: [[0, 'What happened, in 1911?'], [1, 'A ship. The Sitara. He told me, insure her. I said the sea is like glass.'], [0, 'And it was not?'], [1, 'It was like glass. They found one hatch cover.'], [0, 'So he was right.'], [1, 'He never said so. Not once. That is what I cannot forgive.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker', 'broker2'], say: [[2, 'Boy. Tell him I cannot read the wire any longer.'], [1, 'Since when?'], [2, 'Tell him, since the winter.'], [1, 'Tell him to move closer. I am going to read it aloud in any case.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker', 'broker2'], say: [[0, 'I am leaving, sethji. Somebody has paid for my school. Five years.'], [1, 'Somebody with money to lose.'], [2, 'Two of them. I have seen his receipt.'], [1, 'You cannot see a receipt.'], [2, 'The boy read it to me.'], [0, 'You are talking to each other.'], [1, 'Well. Who is going to carry the messages now?']] },
  ] },
  { id: 'seven minutes', start: 2, beats: [
    { at: 'clock', h: [9, 14], who: ['bank', 'clock'], visit: 0, say: [[0, 'Yusufbhai, the tower clock is seven minutes slow.'], [1, 'Yes.'], [0, 'The bank opens by it.'], [1, 'Since 1904. Has anyone complained?'], [0, 'I am complaining.'], [1, 'Then you are the first.']] },
    { at: 'clock', h: [8, 14], who: ['flower', 'clock'], visit: 0, say: [[0, 'They say you climb up and wind it yourself.'], [1, 'Thursdays. A hundred and eleven steps.'], [0, 'And while you are up there, you could put it right.'], [1, 'I could. It would take one finger.']] },
    { at: 'clock', h: [9, 15], who: ['bank', 'clock'], visit: 0, say: [[0, 'I have written to the Municipality. They are sending a man to inspect it.'], [1, 'They have written to me also.'], [0, 'I see. You are the man.'], [1, 'I went up on Thursday. It is seven minutes slow.']] },
    { at: 'clock', h: [8, 15], who: ['flower', 'clock'], visit: 0, say: [[1, 'My daughter\'s ship was to leave at six. I went up in the night and held back the hands.'], [0, 'A ship waits for the tower?'], [1, 'The harbor bell does. We stood seven minutes more on the quay.'], [0, 'Where is she now?'], [1, 'Durban. She has sons.'], [0, 'And you never moved it on.'], [1, 'It would be taking them back.']] },
    { at: 'clock', h: [9, 15], who: ['bank', 'clock'], visit: 0, say: [[0, 'I have had the bank\'s clock altered.'], [1, 'To railway time?'], [0, 'Seven minutes slow.'], [0, 'I was at the pier myself, in April.']] },
  ] },
  { id: 'the record', start: 2, beats: [
    { at: 'gramo', h: [10, 16], who: ['zohra', 'gramo'], say: [[0, 'Who is that, singing?'], [1, 'Zohra Jaan of Lucknow, madam. It is the only record of her.'], [0, 'She comes in late, on the second verse.'], [1, 'That is the needle.'], [0, 'Is it.']] },
    { at: 'gramo', h: [11, 17], who: ['zohra', 'gramo'], say: [[1, 'They say a nawab gave her a village for one song.'], [0, 'Two houses and a well.'], [1, 'How do you know that?'], [0, 'One hears. The well was dry.']] },
    { at: 'gramo', h: [11, 17], who: ['zohra', 'gramo'], say: [[1, 'She died in Calcutta, in the winter of 1909.'], [0, 'I heard Rangoon.'], [1, 'Some say Lahore.'], [0, 'She moved about a good deal, for a dead woman.']] },
    { at: 'gramo', h: [14, 18.5], who: ['zohra', 'gramo'], say: [[1, 'You turn your head before the record does.'], [0, 'Do I?'], [1, 'There. That turn. Six years I have listened for where she breathes.'], [0, 'She had a cold that day. They made her sing into a horn.']] },
    { at: 'gramo', h: [15, 19], who: ['zohra', 'gramo'], say: [[1, 'I have taken the price off it.'], [0, 'It is sold?'], [1, 'I was only keeping it for someone.'], [0, 'Play it again. I want to hear where I come in late.']] },
  ] },
  { id: 'the pearl', start: 2, beats: [
    { at: 'pearl', h: [7, 12], who: ['nakhoda', 'pearl'], say: [[0, 'Eleven fathoms on one breath. The boy could not speak until evening.'], [1, 'And then?'], [0, 'He asked what it was worth.'], [1, 'What did you tell him?'], [0, 'I looked at the sea for a while.']] },
    { at: 'pearl', h: [9, 14], who: ['nakhoda', 'pearl'], say: [[0, 'You have not sold it.'], [1, 'A Frenchman held it to the window and talked about his wife\'s ears.'], [0, 'He had the money?'], [1, 'He had the money.']] },
    { at: 'pearl', h: [8, 14], who: ['nakhoda', 'pearl'], say: [[0, 'In Japan they are growing them in cages. Rows and rows, in a quiet bay.'], [1, 'Round?'], [0, 'Every one. You could not tell them apart.'], [1, 'And the boys who dive?'], [0, 'They will load dates at Basra.']] },
    { at: 'pearl', h: [8, 14], who: ['nakhoda', 'pearl'], say: [[0, 'If it is true about the cages, sell. Everything, this week.'], [1, 'I have sold everything.'], [0, 'And what is that?'], [1, 'That is not in the book.']] },
    { at: 'pearl', h: [8, 15], who: ['nakhoda', 'pearl'], say: [[1, 'Take it back to him. The boy who dived.'], [0, 'He is a grown man. He has a boat of his own.'], [1, 'Then he is old enough to be told what it was worth.']] },
  ] },
  { id: 'the kite', start: 1, beats: [
    { at: 'kites', h: [8, 14], who: ['raju', 'kasim'], say: [[0, 'If the wind holds, it will go over the harbor.'], [1, 'What is on the other side?'], [0, 'Africa. My uncle is there.'], [1, 'What will you write on the tail?'], [0, 'That my mother has kept his room.']] },
    { at: 'kites', h: [9, 16], who: ['raju', 'kasim'], say: [[1, 'It needs more thread.'], [0, 'That is all we have.'], [1, 'My father has some. He counts the spools at night.'], [0, 'Every night?'], [1, 'Not Fridays.']] },
    { at: 'chai', h: [15, 18.5], who: ['raju', 'kasim'], say: [[0, 'It went out past the ships, and then there was no pull.'], [1, 'Did you let go, or did it?'], [0, 'Look. I still have the thread.']] },
    { at: 'kites', h: [9, 16], who: ['raju', 'kasim'], say: [[1, 'What if it came down in the water?'], [0, 'Then it is wet.'], [1, 'And the writing?'], [0, 'My mother did it in pencil. Pencil stays.']] },
    { at: 'ship', h: [9, 16], who: ['raju', 'kasim'], say: [[0, 'There is a parcel from Mombasa. Pym sahib let me hold it.'], [1, 'What is in it?'], [0, 'Our kite. Somebody has mended it.'], [1, 'Is there writing?'], [0, 'It says, keep the room.']] },
  ] },
  { id: 'the parrot', start: 2, beats: [
    { at: 'parrot', h: [10, 15], who: ['chai', 'parrot'], visit: 0, say: [[0, 'Your bird has given me the same card four days running.'], [1, 'What does it say?'], [0, 'That a letter is on its way.'], [1, 'And has one come?'], [0, 'No. But I have started looking up when the postman passes.']] },
    { at: 'bangle', h: [10, 16], who: ['parrot', 'bangle'], visit: 0, say: [[0, 'At night, when the shutters are down, I let him pick one for me.'], [1, 'And what does he pick?'], [0, 'The blank one.'], [1, 'Why do you keep a blank card, Dhondu?'], [0, 'It came with the bird.']] },
    { at: 'bangle', h: [10, 16], who: ['parrot', 'bangle'], visit: 0, say: [[1, 'Then write something on it.'], [0, 'On my own future?'], [1, 'You wrote all the others.']] },
    { at: 'bangle', h: [11, 17], who: ['parrot', 'bangle'], visit: 0, say: [[0, 'He picked it last night. The one I had written on.'], [1, 'What does it say?'], [0, 'It took me nine years, and it is four words.'], [1, 'Read it to me.'], [0, 'Not with people passing.']] },
    { at: 'parrot', h: [12, 18], who: ['bangle', 'parrot'], visit: 0, say: [[0, 'Give me the cards. I will choose one myself.'], [1, 'It is the bird who chooses.'], [0, 'The bird has had nine years.']] },
  ] },
  { id: 'homespun', start: 3, beats: [
    { at: 'silk', h: [9, 14], who: ['jayant', 'silk'], say: [[0, 'The label says Manchester, father.'], [1, 'It is Surat silk, from our own looms. Only the label is Manchester.'], [0, 'Why?'], [1, 'They pay for the label.'], [0, 'And you can sleep?'], [1, 'You were educated on the difference.']] },
    { at: 'silk', h: [9, 15], who: ['jayant', 'silk'], say: [[0, 'On Sunday they are burning foreign cloth. I have promised a bundle.'], [1, 'Take the brown. The top shelf.'], [0, 'The moths have been at it.'], [1, 'Then it will burn quickly. I bought it the year you were born.']] },
    { at: 'bank', h: [10, 16], who: ['jayant', 'bank'], say: [[1, 'You are the silk merchant\'s son. I came to hear you speak.'], [0, 'I did not see you.'], [1, 'I was at the back, with the police. I wanted to know what will be said of us.'], [0, 'And?'], [1, 'You were fairer than I would have been.']] },
    { at: 'tailor', h: [10, 16], who: ['silk', 'tailor'], visit: 0, say: [[0, 'They took him this morning. He held out his wrists before they asked.'], [1, 'Sit down, sethji.'], [0, 'He had on the shirt he wove. One sleeve is longer than the other.'], [1, 'I could put that right for him in a minute.'], [0, 'No. Leave it.']] },
    { at: 'silk', h: [10, 16], who: ['jayant', 'silk'], say: [[0, 'What is that sound at night, from the back room?'], [1, 'What sound?'], [0, 'A wheel.'], [1, 'My wrists are bad. It does not run evenly yet.'], [0, 'How long have you been at it?'], [1, 'Since they took you.']] },
  ] },
  { id: 'one hair', start: 3, beats: [ // a farmer pledges the one thing he has left
    { at: 'bank', h: [9.5, 14], who: ['ranchhod', 'bank'], say: [[0, 'Four hundred rupees, sahib. The well has failed.'], [1, 'What can you leave with us?'], [0, 'The land is pledged. The bullocks are dead. I can leave this.'], [1, 'That is your turban.'], [0, 'Yes.']] },
    { at: 'shroff', h: [10, 16], who: ['bank', 'shroff'], visit: 0, say: [[0, 'Advise me, Hirachand. He has pledged his turban and gone home without it.'], [1, 'Through the whole street?'], [0, 'In the middle of the day.'], [1, 'Then lend. And do not let your clerks handle it.']] },
    { at: 'bank', h: [10, 16], who: ['ship', 'bank'], visit: 0, say: [[0, 'Is it true? It is in the vault?'], [1, 'Between the Maharaja\'s emeralds and the tramway bonds.'], [0, 'What have you written on it?'], [1, 'Property of a customer. I could not think what else.']] },
    { at: 'bank', h: [9.5, 15], who: ['ranchhod', 'bank'], say: [[0, 'Four hundred, and the interest. Count it.'], [1, 'I am sure it is right.'], [0, 'Count it, sahib. I have walked four days with it.']] },
    { at: 'shroff', h: [10, 17], who: ['bank', 'shroff'], visit: 0, say: [[1, 'And the turban?'], [0, 'He tied it on at the counter. The clerks stood up. I do not know who began it.'], [1, 'Then what is troubling you?'], [0, 'I was trying to think what I own that I would walk back for.']] },
  ] },
  { id: 'the lamps', start: 1, beats: [
    { at: 'shroff', h: [18.6, 22.5], who: ['ganpat', 'bahadur'], say: [[0, 'This one is Savitri. That one is my father. The one by the pump is Keshav, who drowned.'], [1, 'You have named the lamps.'], [0, 'Forty-one years. I had to call them something.']] },
    { at: 'attar', h: [18.6, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'They are putting electric on the big road by winter.'], [0, 'I went to see it. It comes on all at once.'], [1, 'Is that bad?'], [0, 'I looked round for the man. There was no man.']] },
    { at: 'books', h: [18.8, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'You always leave the last one late.'], [0, 'There is a girl who reads on that step. When it is lit, they call her in.'], [1, 'And if the inspector comes?'], [0, 'My knees are bad. He knows that.']] },
    { at: 'umbrella', h: [18.8, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'What will you do, when the wires come?'], [0, 'Walk the same road at the same hour, I suppose.'], [1, 'Without the ladder.'], [0, 'I have been wondering what to do with my hands.']] },
    { at: 'shroff', h: [18.8, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'Forty poles they have ordered. They are leaving one gas lamp.'], [0, 'Which?'], [1, 'The one by the pump.'], [0, 'Keshav. He was always the last one home.']] },
  ] },
  { id: 'the collector', start: 1, beats: [ // the orange cat
    { at: 'rope', h: [7, 12], who: ['ship', 'rope'], visit: 0, say: [[1, 'The Collector is down on the quay again.'], [0, 'The orange cat? The Rangoon boat is due. He came ashore from her in March.'], [1, 'And she sailed without him.'], [0, 'He has not missed one since.']] },
    { at: 'cotton', h: [8, 13], who: ['basket', 'cotton'], visit: 0, say: [[1, 'The orange cat slept on my best bale.'], [0, 'You did not chase him off?'], [1, 'He had been at the quay all day. Nobody he knew came ashore.']] },
    { at: 'hakim', h: [9, 15], who: ['pots', 'hakim'], visit: 0, say: [[0, 'Has anyone seen the Collector? Three days now.'], [1, 'He was here.'], [0, 'Is he ill?'], [1, 'I was. He lay on my feet until the fever went.']] },
    { at: 'rope', h: [7, 13], who: ['ship', 'rope'], visit: 0, say: [[0, 'The Rangoon boat came in. Her old cook stood at the rail, calling.'], [1, 'And the cat?'], [0, 'Went to the end of the quay, and sat, and let him call.'], [1, 'He is asleep in my rope.']] },
  ] },
  { id: 'blue umbrella', start: 2, beats: [
    { at: 'umbrella', h: [16, 19.5], who: ['lamps', 'umbrella'], visit: 0, say: [[1, 'A man bought a blue umbrella. He paid with a coin from my grandfather\'s time.'], [0, 'What sort of man?'], [1, 'I have described him twice today. It was not the same man.']] },
    { at: 'pots', h: [16, 20], who: ['chai', 'pots'], visit: 0, say: [[0, 'He stands at the far end, about dusk. I took him for my brother.'], [1, 'I took him for my teacher.'], [0, 'Your teacher is dead.'], [1, 'So is your brother.']] },
    { at: 'flower', h: [16, 20], who: ['hakim', 'flower'], visit: 0, say: [[1, 'I asked if he was looking for someone.'], [0, 'What did he say?'], [1, 'That the street has kept well. He bought jasmine, and left it on the step.']] },
    { at: 'lamps', h: [17, 21], who: ['clock', 'lamps'], visit: 0, say: [[0, 'He asked me the time, and I told him.'], [1, 'And?'], [0, 'He said, still so early. And it was quite dark.']] },
    { at: 'grain', h: [18, 22.5], who: ['stranger', 'YOU'], say: [[0, 'You are the one who listens.'], [1, 'I am the one who buys.'], [0, 'I had a shop where yours is. Before there was a street.'], [1, 'What did you sell?'], [0, 'Salt. People came for it, and stood about talking.'], [1, 'It did well?'], [0, 'I do not remember. I remember the talking.']] },
  ] },
  { id: 'the mistake', start: 2, beats: [
    { at: 'carpet', h: [9, 14], who: ['ainslie', 'carpet'], say: [[0, 'There is a wrong knot here, Mr. Khan. In the border.'], [1, 'My grandmother\'s. She was called away to the door.'], [0, 'By whom?'], [1, 'They had come to tell her about my grandfather. She went back to the loom after.']] },
    { at: 'carpet', h: [9, 15], who: ['ainslie', 'carpet'], say: [[0, 'I keep thinking of that knot of yours.'], [1, 'It can be unpicked, memsahib. There is a man.'], [0, 'No. I was wondering where mine is.']] },
    { at: 'carpet', h: [9, 15], who: ['ainslie', 'carpet'], say: [[0, 'We sail on the twentieth. Nineteen years. The silver is packed.'], [1, 'Take the carpet.'], [0, 'I couldn\'t possibly. What do I owe you?'], [1, 'You came to look at it every Tuesday. I would not know what to do with it on Tuesdays.']] },
    { at: 'carpet', h: [10, 16], who: ['tailor', 'carpet'], visit: 0, say: [[1, 'She has sailed. This was left at my door.'], [0, 'A cushion. English roses.'], [1, 'Look in the corner. One leaf is blue.'], [0, 'She ran out of green.'], [1, 'No. She did not run out.']] },
  ] },
  { id: 'the wedding', start: 1, beats: [
    { at: 'bangle', h: [9, 14], who: ['flower', 'bangle'], visit: 0, say: [[1, 'Four hundred bangles by Thursday. The bride has wrists like twigs.'], [0, 'Where is he taking her?'], [1, 'Nairobi. She asked me whether glass travels.'], [0, 'What did you say?'], [1, 'That I would send extra.']] },
    { at: 'flower', h: [8, 13], who: ['silk', 'flower'], visit: 0, say: [[1, 'They have hired an elephant. For this lane.'], [0, 'She is the only daughter.'], [1, 'He sold the upper house to pay for it.'], [0, 'I know. I bought it.']] },
    { at: 'clock', h: [17.6, 21], who: ['raju', 'kasim'], say: [[0, 'Is it real?'], [1, 'Its eye is wet.'], [0, 'They always look like that. My mother said.'], [1, 'Touch it.'], [0, 'You.']] },
    { at: 'flower', h: [8, 13], who: ['bangle', 'flower'], visit: 0, say: [[0, 'Did she cry?'], [1, 'Her father did. She was counting the trunks.'], [0, 'And the elephant?'], [1, 'There are marigolds all the way to the stables.']] },
  ] },
];

// Hints. Nobody tells you to buy. They tell you what they saw, and you decide what it means.
// Some of them are wrong. Learn who.
export const HINTS = {
  cotton: { up: [
    ['The mill whistles went before light. Every one of them.', 'Then they are behind with their orders.'],
    ['The Broach carts are a week behind. Mud to the axle.', 'So what is in the sheds is all there is.'],
    ['Worm in the Egyptian fields, the wire says.', 'All of it?', 'They have stopped counting the acres.'],
    ['Liverpool has cabled twice since morning.', 'What do they want?', 'Whatever we have. They did not ask the grade.'],
    ['The rain came on the open bolls, up in Khandesh.', 'My cousin farms there.', 'I know. I am sorry.']],
    down: [['You cannot see the water at the docks, for bales.', 'And more carts coming behind.'],
    ['The weavers have sat down at Parel. Not a loom moving.', 'Then who is to use all this cotton?'],
    ['My barber has bought cotton. So has the man who sweeps for him.', 'Then who is left to sell it to?'],
    ['America has such a crop, they cannot find sacks for it.', 'It will be here by the next boat.'],
    ['They have put the mills on half days.', 'I saw the men. Sitting on the wall at noon, in clean shirts.']] },
  tea: { up: [
    ['No steamer from Calcutta until the new moon. She has broken a shaft.', 'Then we drink what is in the shed.'],
    ['Three weeks of rain on the Nilgiris. They cannot pick.', 'And what was picked?', 'Black with mold.'],
    ['Two new regiments at the barracks, and more behind them.', 'They will want tea before they want boots.'],
    ['The pickers have walked out in Assam. Whole families, on the road.', 'With the leaf still on the bush.'],
    ['Frost on the high gardens.', 'My brother put one leaf in his letter. It broke when I opened it.']],
    down: [['The sheds are so full of tea, they cannot shut the doors.', 'I smelled it from the bridge.'],
    ['The regiments are going north. All of them, by Friday.', 'It will be quiet. Who will drink the tea?'],
    ['They ask for coffee at the Taj now.', 'It will pass.', 'How many chests are you holding?'],
    ['Ceylon has picked twice what it did last year.', 'And where will they send it?', 'Where do they always send it.'],
    ['Three tea ships off the light, waiting for a berth.', 'And nobody on the quay to meet them.']] },
  brass: { up: [
    ['Forty weddings before the moon turns.', 'Forty kitchens, and not a pot in them.'],
    ['The foundry at Nasik burned. No one was hurt.', 'And the molds?', 'His father made those molds.'],
    ['The new hotel has eight hundred doors.', 'And wants handles.', 'By the cold weather.'],
    ['The metal boat is ten days late. The beaters are sitting idle.', 'How do you know?', 'Listen to their lane.'],
    ['The railway is buying lamps. Every station from here to Delhi.', 'In brass?', 'They will not have tin.']],
    down: [['My own wife has bought an aluminum pan.', 'What does it weigh?', 'Nothing. That is what she likes.'],
    ['The scrap ships are in. Shell cases from the war, a hill of them.', 'What will they do with them?', 'Water pots.'],
    ['No weddings until the stars move. The priest was firm.', 'Then who is buying pots?'],
    ['Three beaters have shut up shop in that lane.', 'Too much work?', 'Too many pots.'],
    ['The hotel has changed its mind. Glass handles.', 'And the brass ones?', 'Stacked in the yard, in the rain.']] },
  sandal: { up: [
    ['Mysore has closed the forest.', 'For how long?', 'The guard did not know. He had sent for his family.'],
    ['The old prince is sinking. He has asked for sandalwood, for the pyre.', 'How much does it take?', 'For a prince? All of it.'],
    ['The French perfumer is at the Taj again.', 'What does he want?', 'He stopped a carpenter on the stairs, and smelled his hands.'],
    ['The young trees are dying from the top.', 'And the old ones?', 'Were cut in my father\'s time.'],
    ['Three buyers came off the China boat, for the temples there.', 'Did they bargain over the wood?', 'No.']],
    down: [['They caught the smugglers. Four tons of sandalwood, to be auctioned.', 'The whole customs house smells of it.'],
    ['Half of what is sold is deodar, rubbed with oil.', 'Do people know?', 'They have begun to smell it, and put it back.'],
    ['The old prince has recovered. He is taking soup.', 'And the wood they had bought?', 'They would like to return it.'],
    ['The forest is open again. The elephants have been hauling all week.', 'Down to the river?', 'You could cross on the logs.'],
    ['They have sent the carvers home, at Mysore.', 'No orders?', 'None since the rains.']] },
  attar: { up: [
    ['Frost in Kannauj. The roses went black in one night.', 'My uncle has a field there.', 'He had.'],
    ['The theater has a new heroine.', 'I have noticed. Every clerk on this street is wearing scent.'],
    ['Eid at the end of the week, and the weddings behind it.', 'I went for one small bottle. He had four left.'],
    ['The old distiller at Kannauj has died.', 'He had sons.', 'They are railway men.'],
    ['Her ladyship\'s women were out asking for rose attar. In every shop.', 'What did they find?', 'Empty glass.']],
    down: [['A crate of scent has come from Paris. In boxes, with ribbon.', 'Do they like it?', 'They have stopped asking for ours.'],
    ['Such a rose harvest, my cousin writes. They are giving petals to the buffalo.', 'And the price?', 'He did not mention it.'],
    ['In this heat the scent is gone before she turns her head.', 'So nobody buys.', 'Not until the rains.'],
    ['The theater is dark. The heroine has gone to Lahore.', 'With the lawyer?', 'With the lawyer. The clerks smell of soap again.'],
    ['The stills at Kannauj have run day and night since spring.', 'Where do they keep it all?', 'In the cellar. In the well house. Under the beds.']] },
  saffron: { up: [
    ['Snow on the Kashmir road. Nothing is coming down.', 'Not even the mules?', 'They found the mules.'],
    ['Nine births on our street since the full moon.', 'Nine trays of sweets, then.', 'And not a thread of saffron in the house.'],
    ['The hakim says that saffron lifts the heart.', 'Does it?', 'There was a line out to the pump.'],
    ['They get one day to pick it. This year it rained on the day.', 'And?', 'It turned in the baskets.'],
    ['The feast has been moved up. They are cooking for ten thousand.', 'Where will they find the saffron?', 'That is what they asked me.']],
    down: [['The inspector held that saffron under a tap, and it ran.', 'Corn silk?', 'And red ink. No one will touch it now.'],
    ['The high pass is open. I met the mules myself, forty of them.', 'Loaded?', 'You could smell them before the bend.'],
    ['The sweetmakers are using turmeric.', 'Has anyone noticed?', 'Nobody has sent a box back.'],
    ['Persia is sending saffron by the tin now.', 'Is it any good?', 'It is good enough. That is the trouble.'],
    ['A fine dry autumn in Kashmir. Every field purple, up to the wall.', 'Then they will all be selling at once.']] },
  silk: { up: [
    ['The Gaekwar\'s daughter is to be married.', 'He has seven daughters.', 'Yes. They will all need something to wear.'],
    ['The Shanghai boat went down off Ceylon. The men were saved.', 'And the silk?', 'The men were saved.'],
    ['The theater lost its whole wardrobe in the fire.', 'And they open on Saturday.', 'He is asking for silk at every door.'],
    ['The worms have sickened at Bangalore. Whole sheds gone quiet.', 'I did not know they made a sound.', 'Like rain. You notice when it stops.'],
    ['The Viceroy is coming in January.', 'Then every lady on the hill will want a gown.', 'They have begun sending their maids.']],
    down: [['The students are burning silk in the square.', 'I saw the smoke. I walked home in cotton.'],
    ['The Japanese are landing silk by the bargeload.', 'Is it good?', 'It is very even. You would not know a person had made it.'],
    ['The great wedding is off. He has gone to join an ashram.', 'And the crimson?', 'Cut already. They are selling it back by the yard.'],
    ['The ladies are wearing homespun to dinner.', 'For how long?', 'Since the arrests. My wife has put her silks in the trunk.'],
    ['In Lyon they are making silk out of wood.', 'Out of wood?', 'It shines. The girls ask for it by name.']] },
  pearls: { up: [
    ['The divers at Bahrain have struck. The boats are on the sand.', 'All of them?', 'Children are playing in them.'],
    ['An American has the corner suite. His wife stops at every pearl in the street.', 'Does she ask the price?', 'No.'],
    ['The Nizam has had his pearls counted.', 'Why now?', 'A wedding. He finds there are not enough.'],
    ['A storm on the pearl banks. Sixteen boats.', 'And the season?', 'That was the season.'],
    ['Paris is asking for pearls again. Long ones, to the waist.', 'Who has so many, all alike?', 'That is what Paris is asking.']],
    down: [['The old Nawab\'s widow is selling her pearls. After dark, by the back stairs.', 'Many?', 'A basket. She carried it herself.'],
    ['In Japan they are growing pearls in cages.', 'Can you tell?', 'I could not. And I have done this all my life.'],
    ['Paris has stopped wearing pearls.', 'Who says so?', 'Paris. They sent mine back.'],
    ['The best season on the pearl banks since my father\'s time.', 'Then every boat in Basra will be at the door.'],
    ['The bank is selling the Raja\'s necklace, to cover the loan.', 'Who is buying?', 'They have left the door open. No one has gone in.']] },
};
export const PARROT = { cotton: 'The white field', tea: 'The green leaf', brass: 'The bell', sandal: 'The quiet forest', attar: 'The rose', saffron: 'The red thread', silk: 'The moth who never flew', pearls: 'The moon in the well' };
export const FATE = { up: ['is asked for at the palace gate.', 'is missed from the house by noon.', 'comes home by the front door.', 'will be weighed twice, and heavier the second time.', 'will be wept for by those who let it go.', 'is a guest they keep the lamp lit for.'],
  down: ['waits at a gate that nobody opens.', 'arrives with too many brothers.', 'sings, and the shutters close.', 'goes home by the back stairs.', 'is left on the step overnight.', 'calls at every house, and is thanked.'] };
export const CHAI = [ // {g} = good, spoken by the tea seller, who hears everything
  { up: 'Three men asked me for {g} today. Each thought he was the only one.', down: 'A man who owns a great deal of {g} left without his change.' },
  { up: 'They lower their voices now when they talk of {g}. I would want some.', down: 'I would not hold {g} today. Not even for a friend.' },
  { up: 'There is no {g} left at the far end. I went to look.', down: 'They are giving {g} on credit now. You know what that means.' },
  { up: 'The big house sent a man for {g}. On foot, so as not to be noticed.', down: 'Somebody tried to pay me in {g} this morning. I said I would wait.' },
  { up: 'My wife\'s brother has sold all his {g}. He has never once been right.', down: 'My wife\'s brother is buying {g}. He has never once been right.' }];
export const TOUT = [ // the share-bazaar tout: nearly always, and very smoothly, wrong
  { up: '{G}, before sunset. I would not tell my own brother.', down: '{G} is finished. Be out of it before the lamps are lit.' },
  { up: 'I have put my mother\'s house on {g}. She will thank me.', down: 'I sold all my {g} this morning. I have not felt so young in years.' },
  { up: 'Everyone who matters is in {g}. I can get you in.', down: 'A man wept at the Exchange today, over {g}. I held his hat.' },
  { up: 'You have an honest face. Buy {g}. Do not ask me how I know.', down: 'They will be giving {g} away by Friday. You heard it from me.' },
  { up: 'I was wrong about the last one. That is why I am right about {g}.', down: 'Whoever is holding {g} tonight, I am glad I am not his son.' }];
export const NAMES = { cotton: 'cotton', tea: 'tea', brass: 'brass', sandal: 'sandalwood', attar: 'attar', saffron: 'saffron', silk: 'silk', pearls: 'pearls' };

export const PITCH = { // sellers: cheap / fair / dear today
  cotton: [['Take it today. I need the floor more than the cotton.', 'It is low. I will not pretend otherwise.', 'Make me an offer before my son comes back.'], ['Broach staple. Put your hand in, up to the wrist.', 'My father slept on these bales, the year of the flood.', 'It is worth what it is worth. We are both grown men.'], ['Sit down first. Then ask me.', 'They all want it this week. I have stopped being polite.', 'I am not eager to sell. You can hear that.']],
  tea: [['It is good tea, and nobody has come. Take it.', 'I am asking less than the chest cost me.', 'Low, yes. It has been a long week.'], ['High-grown. It was up in the cloud a month ago.', 'Smell it. No, with your eyes shut.', 'A fair leaf at a fair price. I have nothing to add.'], ['Dear, yes. There is no more behind it.', 'It has gone up while we were talking.', 'I am sorry about the price. I was surprised myself.']],
  brass: [['By the weight of the metal. The work I give away.', 'There is too much of it. I walk into it at night.', 'Take two. My brother will not stop beating.'], ['Two thousand blows, that one. You can count them.', 'Ring it. Then let it finish.', 'It will be in the house longer than you will.'], ['They are all marrying, and brass knows it.', 'That is the price. I had to say it twice myself.', 'There are three left, and a man coming at four.']],
  sandal: [['I am selling a forest by the armful. It is not a good day.', 'Cheap. I would rather not say why.', 'Take it. The storeroom smells like a funeral.'], ['Sixty years to grow. Think as long as you like.', 'Rub it with your thumb. Smell it tonight.', 'My grandfather marked this tree. I only cut it.'], ['What you see is what there is.', 'It is dear. It was always going to be, in the end.', 'I could wait another year. So could the wood.']],
  attar: [['A whole field of roses, and I am asking the price of the glass.', 'Nobody wears it this month. I cannot tell you why.', 'It does not keep forever. Nor do I. Take it.'], ['One drop. On the wrist, not the collar.', 'Wait. The second smell is the true one.', 'It smells of my father\'s coat. I cannot say it better.'], ['This is the last of that year.', 'Very dear. I half hope you will say no.', 'Do not open it unless you mean it.']],
  saffron: [['Red all the way down, and cheap. Look for yourself.', 'Weigh it with your own hand. I am tired of it.', 'The road is open. You have come on the right day.'], ['Picked before sunrise. After that it is only a flower.', 'An honest price. Ask next door. I will wait.', 'A pinch is enough. More is for guests.'], ['Close the lid quickly, please.', 'By the thread today. Not by the pinch.', 'There is snow on the road. You see the price.']],
  silk: [['Take it quickly. My brother does not know I am selling.', 'Low. I am not in a mood to explain it.', 'It is going out of my hands. Better to yours.'], ['Fold it. Good silk speaks when you fold it.', 'From my own looms. The label is for others.', 'Hold it at the door. See how it takes the light.'], ['This is not the day to be fond of silk.', 'I will say the price once.', 'The palace has sent for it twice. I am being civil.']],
  pearls: [['Draw the curtain. I do not want the street to hear this.', 'I have never asked so little. Remember that I said so.', 'There are too many this year. Even the good ones.'], ['Against the teeth. If it is rough, it is true.', 'Give me your hand, under the cloth.', 'Look at it by the door. Not by the lamp.'], ['I would have to miss it afterward. That is in the price.', 'Look at it. Then look at me, and see if I want to sell.', 'There may not be others. I do not often say that.']],
};
export const BROKE = ['Another day, I think. We have both seen the purse.', 'Look as long as you like. Looking costs me nothing.', 'I will put it to one side. People do come back.', 'Not today, young man. I began with less than that.', 'You have the eye. The rest comes later.'];
export const FULL = ['Your man has no room left on his head.', 'Sell something first. He is standing very straight.', 'He cannot carry it. Look at his neck.', 'Come back lighter. I will be here.'];
export const BUYERS = {
  lobo: { at: 'dock', wants: ['tea', 'cotton'], look: ['sailor', { c: [0x1c3058, 0xf4f0e4, 0xf4f0e4, 0xdfb08c] }], call: ['Lobo, purser of the Malabar. Tea and cotton, before the tide.', 'Tea. Cotton. I sign for it, and it is gone by dark.', 'Rangoon by Sunday. They have asked us for tea, and for cotton.'] },
  dinshaw: { at: 'bank', x: 2.5, wants: ['cotton', 'silk'], look: ['parsi', { c: [0xfaf6ea, 0x2a2830, 0x7a1a28, 0xf0c8a4] }], call: ['Dinshaw, of the mills. Cotton for the looms. Silk for my wife\'s sisters.', 'Show me cotton. Or show me silk. There is a meeting I would like to miss.', 'My father bought his cotton in this same spot. Silk, too, when he could.'] },
  whitlock: { at: 'dock', wants: ['brass', 'sandal', 'tea'], look: ['memsahib', { c: [0xf8d8d0, 0xfff4ec, 0x7ab0c0, 0xffdfcc], pose: 0 }], call: ['I am furnishing a house. Brass, sandalwood, some decent tea.', 'It is a very empty house. Have you brass? Sandalwood? Tea?', 'My husband is up-country until March. I am buying brass, and tea, and sandalwood.'] },
  steward: { at: 'flower', x: .2, wants: ['pearls', 'silk'], look: ['marwari', { c: [0x8a1430, 0xfff0d0, 0xf4b820, 0xdfb08c], shawl: 1 }], call: ['I buy for the Maharani. Pearls, silk. She will not ask what it cost.', 'Pearls, or silk. She has not come out of her rooms this week.', 'Her Highness wishes for silk and pearls. I wish for a chair.'] },
  delacourt: { at: 'dock', wants: ['pearls', 'attar', 'sandal'], look: ['british', { c: [0x5a4a6a, 0xe8dcc8, 0xd82848, 0xffd8c4, 0xf8e8c0], hat: 'boater', grey: .1 }], call: ['Delacourt, of Paris. Pearls, attar, sandalwood.', 'I buy what keeps its scent. Attar, sandalwood. And pearls, for the rent.', 'I had a shop in the rue Daunou, before the war. Pearls? Attar? Sandalwood?'] },
  uncle: { at: 'bangle', x: 1.2, wants: ['saffron', 'silk', 'brass'], look: ['merchant', { c: [0xf0a020, 0xfffaf0, 0xc81838, 0xd6a47e], belly: 1, grey: .3 }], call: ['I am the bride\'s uncle. Silk, saffron, brass. I have a list.', 'We are sending her off well. I need brass, silk, saffron, by tonight.', 'I carried her down this street on my shoulders. Have you silk? Saffron? Brass?'] },
  hakimb: { at: 'hakim', keeper: 1, wants: ['saffron', 'sandal'], call: ['I am out of saffron, and of sandalwood. The patients are still here.', 'Saffron for the heart. Sandalwood for the fever. I need both.', 'It has been a bad month for fevers. Sandalwood? Saffron?'] },
  begum: { at: 'gramo', x: -1.4, wants: ['attar', 'saffron'], look: ['woman', { c: [0x0f6a6a, 0xf4e0b0, 0xf4c850, 0xe9c2a2], veil: 1 }], call: ['My lady wants attar. Saffron also. She does not come down herself.', 'Attar, the old kind. And saffron, if it is honest.', 'She opens the bottle and closes it again. We need more attar. And saffron.'] },
  irani: { at: 'soda', keeper: 1, wants: ['tea', 'brass'], call: ['Tea by the chest, if you have it. Brass, if it pours.', 'Sixty cups an hour. I need tea, and I need brass pots.', 'My cousins in Yazd think I am a rich man. Sell me tea. Sell me brass.'] },
  pereira: { at: 'tailor', keeper: 1, wants: ['silk', 'cotton'], call: ['A wedding on Saturday, and no cloth. Silk? Cotton?', 'Silk for the groom. Cotton for the rest of us.', 'I have cut for three governors. Bring me silk. Bring me good cotton.'] },
};
export const OFFER = [ // buyers' manner: cool / fair / eager
  ['I could take it. I would not thank you.', 'It is good. I have no need of it today.', 'Everyone has been bringing me this.', 'Not much for that. Not this week.', 'You are a little late with it, I am afraid.'],
  ['Yes. That will do.', 'Good goods. Let us be fair about them.', 'Set it down. We can both live with this.', 'About what you would expect.', 'I can use that. The usual terms.'],
  ['Where have you been with that? Set it down.', 'I have been standing here since dawn for exactly this.', 'Do not show it to anyone else.', 'All of it. I will not haggle today.', 'At last. I had begun to think there was none left.']];
export const THOUGHT = { // the merchant, to himself
  great: ['I was nearly sure. I shall remember the nearly.', 'Good. Walk slowly now.', 'That is the spring paid for, and some of the summer.', 'It was the way they closed the lid.', 'Father would have asked what took me so long.', 'Say nothing. Buy the clerk a better lamp.'],
  good: ['A little over. It adds up, if one stays awake.', 'Enough for the porter, the rent, and a margin.', 'Not clever. Correct.', 'Small. But I saw it coming.', 'One more page I will not mind showing.'],
  poor: ['Wrong. And I know exactly where.', 'They were very sure. I should have noticed how sure.', 'I heard what I wanted to hear.', 'So. Somebody else knew.', 'I will leave this one out of the letter home.', 'Write it down. All of it.', 'I bought the voice, and not the goods.'],
  kind: ['That was more than it was worth. We both knew it.', 'They knew my father, I think. Nothing was said.'],
  listen: ['Who gains, if I believe that?', 'Neither of them looked at the thing they were discussing.', 'The voice dropped for the wrong part.', 'If it is true, the carters will know by noon.', 'That has been said before, I think. To someone else.', 'That cost somebody something to say.', 'Now, who was meant to hear it?'],
};
export const MUNIM = { // your old clerk, who also kept your father's books
  morning: ['You are up. Your father was always out by now.', 'I have written the date. The rest is yours.', 'He used to walk the whole lane once before he touched his purse.', 'The porter is here. The book is open.', 'There is a letter from your aunt. It will keep until you have sold something.', 'I slept here again. The trams, you understand.'],
  poor: ['It is a thin box. I have seen it thinner.', 'We are not ruined. I know what ruined looks like.', 'I have not told your aunt. I write that we are careful.'],
  some: ['There is something in the box. I locked it twice.', 'We could afford one mistake. I would not hurry to it.', 'The landlord bowed to me. Slightly.'],
  rich: ['I have had to buy a second box.', 'Men who looked past me now ask about my knees.', 'Your father worked thirty years for a page like this.'],
  vast: ['I counted it twice, and then I sat with it a while.', 'I would have liked to show him this page.', 'There is nobody left who would be surprised. I did try to think of one.'],
  evening: ['Stand a moment. I will close the book.', 'The shutters are down. That is enough for one day.', 'Come in. It will be here tomorrow.', 'I kept the light on. You were a long time at the far end.'] };
export const ABOUT_YOU = [ // what the lane says about you, as the shop grows
  ['That is the Shah boy, from Ahmedabad. He listens more than he buys.', 'Shah and Company, it says. There is him, and an old clerk.', 'He stood at my counter an hour, and thanked me.', 'His father traded here once. You would not remember.', 'He has done the sum before you finish the sentence.', 'He took the small shop. The one where the last man failed.', 'He never asks the price twice.'],
  ['The Shah boy has put up an awning.', 'He lost on Tuesday. I watched his face. Nothing.', 'He does not say yes. He stops walking.', 'He paid me a day early. It worried me.', 'He writes to his aunt every week. I have seen the envelopes.', 'He asked my opinion, and then he used it.'],
  ['Have you seen the balcony? Nobody ever sits on it.', 'I told him he was wrong. He said, very likely, and bought it.', 'The old clerk has started wearing a watch.', 'He asked after my son by name. I had told him once.', 'There are cousins arriving from Ahmedabad now.'],
  ['When he stands still, I look at my own prices.', 'They offered him the corner house. He asked who would have to leave it.', 'Shah and Company. There is a company now.', 'I refused him credit once. He has never mentioned it. I wish he would.', 'His aunt came to see it. She counted the windows.'],
  ['My son asked me what a merchant is. I pointed.', 'He still walks it end to end every morning. I do not know what for.', 'I knew him when he had one porter and one good coat.', 'They say he bought back his father\'s house. He has not moved in.', 'He could send a man to do this. He comes himself.']];

// Things said by people walking past, to nobody, or to each other. None of it is any use to you.
export const PASSING = [
  'He wrote that he would come after the rains. He did not say which.', 'The house is let now. They have cut down the mango tree.', 'I still set out two cups. It is only habit.', 'Mind the step. My father always said that, here.', 'He went to Rangoon for two years. That was four years ago.',
  'It is the same room. The voices are downstairs now.', 'They have taken down the swing.', 'I said I would stay for one season.', 'He never asked for it back. I cross the road when I see him.', 'My brother\'s children write to me in English.',
  'You can smell a shut house from the stairs.', 'The doctor was very kind. That was how we knew.', 'Somebody was singing on the roof last night. I did not get up to look.', 'She married well. We see the carriage.', 'Do not wave until it turns. Then wave.',
  'He is at the mill now. He used to draw birds.', 'I have the key still. There is no door.', 'There was a field here, and a well. My mother remembers the well.', 'It is a good coat. It was his.', 'They changed the name of the road. The letters still find us.',
  'I told the children he was at sea. It was true when I said it.', 'Keep the change. No, keep it. I am happy today.', 'It is a girl. She has his ears, and she is perfect.', 'He is nineteen and has bought a hat. We must be patient.', 'If I had his nerve, I would have his creditors.',
  'I have worn this ring since I was twelve. It used to be loose.', 'Look at the light on that wall. Quickly, before it goes.', 'He learned the whole song, and then she moved to Surat.', 'I was awake anyway. One hears the first tram.', 'They say he was handsome. I only knew him tired.',
  'We were seven on that bench once. Move over, we used to say.', 'Everything is in the trunk. He never sent for the trunk.', 'The bread is still warm. Walk a little faster.', 'She forgave him. He has not been the same since.', 'I know that tune. I do not know from where.',
  'Come and eat with us. There is always too much.', 'I paid it all off this morning. I keep feeling for the paper.', 'My eyes are going. I know you by your walk.', 'It was raining the day we left, and raining when we came back.', 'Leave the door. He likes to hear the street.',
  'Nobody told me it was the last time.', 'They wanted a photograph, so he smiled. He is still smiling, in the hall.', 'You grow used to the stairs. Then one day you count them.', 'It was only a small shop. It was open every day.', 'I asked the price, and then I was ashamed to leave.',
  'He is back from Karachi, and he has become very quiet.', 'The jetty went in the storm. The boats still turn in for it.', 'Good news. No, sit down first. It is good.', 'They let him sing, in front of everyone. He did not stop once.', 'I dreamed in my mother\'s language. I woke up answering.',
];
export const VOICES = { // the same, but only these people would say it. Key: the kind of passer-by
  british: ['One writes that one is well. It fills the first line.', 'I came out for two years. That was the year of the comet.', 'They play the old waltzes at the Yacht Club. Nobody gets up.', 'I do miss rain that does not mean it.', 'A letter from my mother every week, and every one about the garden.', 'It is the evenings. The days are perfectly all right.', 'I went home on leave. I kept listening for the noise.', 'There is a stone at Sewri with my name on it. An uncle, they tell me.'],
  memsahib: ['The children are at school in Kent. I post them shells.', 'I press the flowers. By the time they arrive they are only brown.', 'He is up-country again. One learns to dine with a book.', 'She sailed on Thursday. She had not told anyone.', 'I have some sixty words now. The cook pretends to know half of them.', 'Smell that. That is what I shall never be able to describe.'],
  sailor: ['Nine days without wind. The cook began to sing.', 'Every port has a street like this one. I walk it, and go back aboard.', 'I never sleep the first night ashore. It keeps too still.', 'I have a daughter in Goa who calls me sir.', 'We buried him off Socotra. It took four minutes.', 'We sail on the tide. I have bought nothing for anyone.', 'You can see the Colaba light for miles. I stay on deck for it.', 'My mother lights a candle for every ship. Even the English ones.'],
  hamal: ['I can carry more than this. Last year I carried more than this.', 'Carry it level, she said. There is a photograph in it.', 'Three flights, then the landing. Then somebody gives you water.', 'It is a bed. They are all moving to Poona.', 'Coming through. Slowly, but coming through.', 'I have carried my son home from the fair. He was heavier than this.', 'I never ask what is in them.', 'My father had good legs. He carried the stones for that clock.'],
  woman: ['She sold her bangles one at a time. The house grew quieter.', 'I still cook for five. It is only the hand.', 'He will come for the festival. He said so last year also.', 'I named her for my mother. Now I call out to both of them.', 'She laughed so hard that the baby laughed. I could have stayed there.', 'My sister\'s house has a window on the sea. She keeps it shut.', 'Sixty steps from the pump. I count them aloud, since her eyes went.', 'Let them talk. I have water to fetch.', 'Walk with me as far as the corner. I do not like that corner.'],
  boy: ['If you stand there at noon you have no shadow. I checked.', 'I am not lost. I am looking at things.', 'You can hear the tram before it comes. Put your ear down.', 'My father said next year. I have worked it out in days.', 'When I am big I will get on the train and not get off.', 'I am faster than him. He knows it.'],
  girl: ['I can read that one. And that one. Not that one.', 'She let me hold the bird. It was mostly warm.', 'I know where the cat sleeps. I am not telling.', 'My grandmother can thread a needle in the dark. I have seen it.', 'I am keeping the string. It is good string.', 'My brother went on a ship. I waved to all of it.'],
  parsi: ['My great-grandfather built ships here. They are all firewood now.', 'We are six at table. There used to be a second table.', 'I have two tickets for the Gaiety, and a cold.', 'She drives the motor car herself. Straight down Hornby Road.', 'He plays the piano when he thinks we have gone out.', 'The house has thirty rooms. We live in the one with the breeze.'],
  merchant: ['Never lend to a man who admires your house.', 'We had the money on Tuesday.', 'He asked for time. I gave him a week, and my chair.', 'Thirty years in one shop. I know the ceiling very well.', 'I owe him nothing. That is why we do not speak.', 'My father\'s sign is still there, under the paint. You see it when it rains.', 'He counts well, my youngest. He counts when he is afraid.'],
  marwari: ['I walked here from Shekhawati with a blanket. I still have the blanket.', 'Twelve years, and I have seen my wife in four of them.', 'In my country you can watch a man coming for an hour.', 'There the well is two hundred feet. Here they wash the road.', 'I send the money on the first. The letter takes longer.', 'I am building a house there. It has twelve windows. I have not seen it.'],
  muslim: ['He copied the whole book by hand. Then the press came.', 'The call carries further when there is mist.', 'We came from Kutch by boat. My mother brought the front door.', 'I keep my father\'s watch wound. It is the one thing he asked.', 'My brother went on the Haj, and stayed in Jeddah. He sends dates.', 'I learned to swim in that tank. It is a garage now.'],
  clerk: ['I passed. Third class, but I passed.', 'I copy other men\'s letters all day. I have a beautiful hand and no news.', 'They have promised me the desk by the window.', 'I walk home. It saves an anna, and I like the hour.', 'There is a poem in my desk. It has been there since August.', 'I play the violin for the silent pictures. I have never seen the end of one.'],
};
VOICES.potwoman = VOICES.basketwoman = VOICES.woman;
export const PAIRS = [ // longer nothing-in-particular, two voices
  ['If you could have one thing back?', 'The stairs of the old house. The sound of them.'], ['You are late.', 'I came by the sea road.', 'It is longer.', 'Yes.'], ['He sat by the sea for a week, and came home well.', 'Of what?', 'We did not ask.'], ['I have had the same dream all week.', 'What happens?', 'I am opening a shop. It is early. That is all.'],
  ['They opened up a wall in the old house.', 'And?', 'A child\'s handwriting. Sums. All of them correct.'], ['Why do you always stop here?', 'There was a bench.'], ['The wire says there is fighting.', 'Where?', 'It was torn there.'], ['This street was longer when I was young.', 'You were shorter.', 'No. More people stopped us.'],
  ['I left the lamp burning for him.', 'It has been years.', 'It is not an expensive lamp.'], ['He speaks seven languages.', 'What does he say?', 'Less than you would expect.'], ['Does one get used to it, in the end?', 'To the heat, yes.'], ['Did you tell her?', 'I told her about the trains.', 'And the rest?', 'The trains took some time.'],
  ['Is he coming back?', 'He took the good umbrella.', 'That could mean either.'], ['I saw your son at the station.', 'Was he eating?', 'He was laughing.', 'Good. Good.'], ['She has not worn it.', 'It was the wrong blue.', 'There is a right blue?', 'There was.'], ['You owe me for the rope.', 'It was your father I owed.', 'He mentioned you. Often.'],
  ['How is the leg?', 'It knows about the rain before I do.', 'And?', 'Not today.'], ['We were going to build upstairs.', 'When?', 'When the boys were small.'], ['I bought the field.', 'The one by the river?', 'Yes.', 'Your father worked that field.', 'Yes.'], ['They are all married now.', 'So you can rest.', 'I keep waking at four to light the stove.'],
  ['What did the letter say?', 'That he is well. Four pages.', 'Then he is not well.'], ['She sang all night, that one.', 'Did you complain?', 'I opened the window.'], ['Is it a good school?', 'They have a globe.', 'Then it is a good school.'], ['I sold him the horse.', 'You loved that horse.', 'He has a bigger yard.'],
  ['Listen.', 'I hear nothing.', 'Yes. The wind has dropped.'], ['Two tickets to the Gaiety, and no one to take.', 'Your sister?', 'She has seen it. With him, in 1912.'], ['What will you call the boat?', 'After my mother.', 'She hated the sea.', 'She will have to come round.'], ['He has his father\'s hands.', 'And his father\'s debts.', 'The hands are better.'],
  ['Do you ever hear from them?', 'At the new year. A card, with snow on it.'], ['You walk fast.', 'I like to be home when the sun reaches the stairs.'], ['How much did you lose?', 'I stopped at the watch.', 'Your grandfather\'s?', 'It never kept time.'], ['What are they like, the new people?', 'Very pleasant. They have painted it.'],
  ['She is learning to drive a motor car.', 'Alone?', 'She says there is no other way.'], ['I dreamed in Marathi last night.', 'Is that strange?', 'I have not spoken it since my mother.'], ['What is in the box?', 'His shoes.', 'Will he want them?', 'No.'], ['You kept the ticket?', 'It was a good seat.', 'You did not go.', 'No.'],
];
export const DAWN = ['Mist on the water, and a boat going out through it.', 'Someone has swept the street already, and gone.', 'The light reaches the brass first.', 'A cart goes by with nothing in it.', 'All night the sea, and then the first shutter.', 'Blue smoke. A kettle. Somebody coughing, somebody singing.', 'The lamplighter walks home, against everyone.', 'It smells of rain. There is no rain.', 'Long shadows, and nobody in them yet.', 'A woman is drawing a pattern at her step. She does not look up.', 'The early boat has left its wash on the stairs.', 'The tower says six. It is a little after.', 'Crows first. Then the milk. Then everyone.', 'There is a letter under the door. It is for the last tenant.', 'The road is dark where they have watered the dust.', 'You woke before the clerk, and let him sleep.', 'Somewhere a child is reading aloud, one word at a time.', 'The gulls are walking about on the empty quay.'];
export const RAINY = 'Rain since four o\'clock. Every roof has a different note.';
export const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
const N = ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times'];
const n = k => N[k] || 'more often than you counted';
export function ledger(right, wrong, gain) { // right and wrong count sales, so a day of buying alone is a quiet day here
  if (!right && !wrong) return 'Nothing was sold today. The clerk ruled a line under it all the same.';
  if (gain > 0) return !right ? 'The day paid for itself, and nothing more. The clerk wrote it in small.' : wrong ? `Right ${n(right)}, wrong ${n(wrong)}. The right was larger.` : `Right ${n(right)}, and not wrong at all. The clerk looked at you a little longer than usual.`;
  return right ? `Right ${n(right)}, wrong ${n(wrong)}. The wrong was larger. He wrote it in the same hand.` : `Wrong ${n(wrong)}. The clerk blotted the page, and said the lamp was low.`;
}
export const GROWN = ['', 'By morning there is an awning, and a clean white mattress. The clerk sits at the very edge of it.', 'By morning there is a balcony. You stand on it once, to see how far the street goes.', 'By morning there are gold domes on the roof. From the harbor, they say, it is the first thing you see.', 'By morning the whole house is hung with marigolds. Nobody will say who did it.'];
export const FINALE = 'Your name is over the door, and people give directions by it. You still go out before the shutters and walk the lane to its end. Someone is always talking. You slow down to listen.';

// ---- money, and what is said around it. No numbers on the screen: they are spoken, like everything else here.
const ONES = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
export const num = v => v < 20 ? ONES[v] : v < 100 ? TENS[v / 10 | 0] + (v % 10 ? '-' + ONES[v % 10] : '') : v < 1000 ? ONES[v / 100 | 0] + ' hundred' + (v % 100 ? ' and ' + num(v % 100) : '') : num(v / 1000 | 0) + ' thousand' + (v % 1000 ? ' ' + num(v % 1000) : '');
export const rs = x => { const w = Math.floor(x), h = x - w > .4; return h ? w ? `${num(w)} and a half rupees` : 'half a rupee' : w === 1 ? 'one rupee' : `${num(w)} rupees`; };
export const MORE = ['Another?', 'And one more?', 'The next, then.', 'You may as well take two.'];
export const NEXT = ['And the next?', 'I will take that as well.', 'Have you another?', 'Put that one down too.'];
export const CALLBACK = { buy: ['Wait. Come back.', 'Do not walk off like that.', 'All right. Because I knew your father.', 'You walk away just as your father did. Come here.', 'Stop. We have not finished.'], sell: ['Wait. I can do a little better.', 'Do not take it to anyone else.', 'Come back. I was only asking.', 'Very well. You have seen my face.'] };
export const FIRM = { buy: ['Go, then. It will be here, and dearer.', 'Everyone walks. Then they come back.', 'That was my price. It still is.'], sell: ['As you like. I have others to see.', 'Then keep it. It suits you.', 'I do not run after anyone.'] };
export const UNIT = { tea: 'chests of tea', cotton: 'bales of cotton', brass: 'brass pots', sandal: 'bundles of sandalwood', attar: 'cases of attar', saffron: 'tins of saffron', silk: 'bolts of silk', pearls: 'strings of pearls' };
export const WHOM = { lobo: ['The purser of the Malabar', 'By the rope shop.'], dinshaw: ['Dinshaw of the mills', 'Outside the bank.'], whitlock: ['Mrs. Whitlock', 'By the umbrella shop.'], steward: ['The Maharani\'s steward', 'Among the flower sellers.'], delacourt: ['Delacourt, of Paris', 'By the lamp shop.'], uncle: ['The bride\'s uncle', 'By the bangle shop.'], hakimb: ['The hakim', 'At his own door.'], begum: ['The begum\'s maid', 'By the talking machines.'], irani: ['The Irani', 'At the soda shop.'], pereira: ['Pereira the tailor', 'At his own door.'] };
export const KEPT = ['You came. I had stopped looking up.', 'To the hour. Your father was the same.', 'You said it, and here it is. That is rarer than the goods.', 'I told them you would come. I was not sure of it.'];
export const RULES = ['A whole circle, and they are selling. A broken circle, and they are buying.', 'Stand still, and it is agreed. Walk away, and they may call me back with a better price.', 'What I set down at my own shop, the clerk will sell while I am out.', 'Buy early. Sell when the price has moved.'];
export const HOUSE = ['its awning', 'its balcony', 'its gold domes', 'marigolds up to the roof'];
// ---- and what goes round
import * as C from './circles.js';
Object.assign(BUYERS, C.DOCKBUY); Object.assign(NAMES, C.NEWNAMES); Object.assign(PITCH, C.NEWPITCH); Object.assign(PARROT, C.NEWPARROT); Object.assign(UNIT, C.NEWUNIT);
PASSING.push(...C.WHISPERS); MUNIM.morning.push(...C.CLERK); C.DAWNS.forEach((d, i) => DAWN.splice(i * 4 + 2, 0, d));
