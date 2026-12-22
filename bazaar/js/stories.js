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
    { at: 'saris', h: [6.8, 10.5], who: ['widow', 'saris'], say: [[0, 'The red one. The one behind the one you are pretending to show me.'], [1, 'Forty rupees, Hirabai. The same as yesterday. The same as before the rains.'], [0, 'For forty rupees I would expect an apology from the silkworm. In writing.'], [1, 'Thirty-eight, then. Because the morning is fine.'], [0, 'The morning is fine and your red is tired. I will come tomorrow, when you are both rested.']] },
    { at: 'saris', h: [8, 12], who: ['brass', 'saris'], say: [[0, 'She is a widow, Bhagwandas. She wears white. What does she want with a red sari?'], [1, 'Twenty-two days she has come for it. Not once has she touched the cloth.'], [0, 'So sell it to someone else.'], [1, 'Twice I was offered fifty. Twice I said it was spoken for. Do not ask me by whom.']], visit: 0 },
    { at: 'saris', h: [7, 11], who: ['widow', 'saris'], say: [[0, 'Thirty-one.'], [1, 'Thirty-four.'], [0, 'My husband would have had it from you for thirty and a cup of tea.'], [1, 'Your husband once bargained with me from noon until the lamps were lit. Over a handkerchief.'], [0, 'He told me it was a very good handkerchief.'], [1, 'It was a very good afternoon.']] },
    { at: 'saris', h: [7, 11], who: ['widow', 'saris'], say: [[0, 'I found the handkerchief. There was a price pinned to it, in your hand. You let him win.'], [1, 'No. He let me lose. There is a difference, and he knew it, and that was the pleasure of him.'], [0, 'Thirty.'], [1, 'Thirty. And a cup of tea.']] },
    { at: 'saris', h: [7, 11], who: ['widow', 'saris'], say: [[1, 'It is wrapped. It has been wrapped since the rains.'], [0, 'And if I take it home, what will I come here for tomorrow?'], [1, 'There is a blue one behind it. A disgraceful price. I would be ashamed to tell you.'], [0, 'Tell me slowly.']] },
  ] },
  { id: 'letters', start: 1, beats: [
    { at: 'ship', h: [7.5, 12], who: ['photo', 'ship'], visit: 0, say: [[1, 'Another portrait, Sorabji. My sister likes to see that I have kept my hair.'], [0, 'Then we must hurry, Mr. Pym. Turn a little from the light. It is being honest today.'], [1, 'She writes that it is snowing in Whitby.'], [0, 'And what does one do, with snow?'], [1, 'Mostly one stands at a window, and is glad of the window.']] },
    { at: 'photo', h: [9, 14], who: ['postman', 'photo'], say: [[0, 'For Mr. Pym. From England. It is his own letter, come home again.'], [1, 'Gone away, no address. Give it here. I will put it with the others.'], [0, 'He will have to know one day, Sorabji sahib.'], [1, 'One day is a very large place. There is room in it for one more photograph.']] },
    { at: 'ship', h: [10, 15], who: ['photo', 'ship'], visit: 0, say: [[1, 'I describe this street to her so often that I have begun to see it.'], [0, 'And before that?'], [1, 'Before that I only worked here.']] },
    { at: 'photo', h: [10, 16], who: ['ship', 'photo'], visit: 0, say: [[1, 'Mr. Pym. I have something in a drawer. I have been a coward about it.'], [0, 'Four letters. I know. The postman is a kind man and a very poor actor.'], [1, 'You knew? Then why do you go on writing them?'], [0, 'A man must have somewhere to post himself.']] },
    { at: 'ship', h: [9, 15], who: ['photo', 'ship'], visit: 0, say: [[0, 'I have had a letter. From a Mr. Pym, of Bombay. Eleven pages, about a street.'], [1, 'Was it dull?'], [0, 'I have read it twice. I have written back. I said that it is not snowing here.'], [1, 'Thank you, Sorabji. I shall put it in the window.']] },
  ] },
  { id: 'cloud messenger', start: 1, beats: [
    { at: 'books', h: [6.5, 10], who: ['captain', 'books'], say: [[0, 'He saw a cloud embracing the hill. Is that it, Panditji?'], [1, 'It is correct, Captain. A door is also correct. One still has to go through it.'], [0, 'Then what have I missed?'], [1, 'The man speaking has been sent far from his wife for a year. He is asking a cloud to carry a letter.'], [1, 'Now read it again, and be ashamed of your grammar.']] },
    { at: 'books', h: [6.5, 10], who: ['captain', 'books'], say: [[0, 'There are eleven words for longing in this, and my dictionary has given me one.'], [1, 'Your dictionary was made by men with return tickets.'], [0, 'That is unkind.'], [1, 'It is geography.']] },
    { at: 'books', h: [6.5, 11], who: ['captain', 'books'], say: [[0, 'I read your verse to the mess last night. They laughed. Then nobody passed the port for quite some time.'], [1, 'What did the Colonel say?'], [0, 'That it was damned hot. He was looking at a photograph.'], [1, 'Then he has understood the commentary.']] },
    { at: 'books', h: [6.5, 11], who: ['captain', 'books'], say: [[0, 'Quetta. They are sending me to Quetta. Thursday.'], [1, 'We have forty verses left.'], [0, 'I could write to you.'], [1, 'I am blind, Captain.'], [0, 'Then I shall have to write it well enough that whoever reads it aloud has to stop halfway.']] },
    { at: 'books', h: [8, 14], who: ['gramo', 'books'], visit: 0, say: [[0, 'It says: Dear Panditji. There is a cloud here, over the hills. I have given it your address.'], [1, 'Go on.'], [0, 'That is all there is.'], [1, 'No. Go on. Read me the part where you stopped.']] },
  ] },
  { id: 'bench', start: 1, beats: [
    { at: 'broker', h: [7, 11], who: ['chhotu', 'broker', 'broker2'], say: [[1, 'Boy. Tell Maganlal his elbow is on my half of the bench.'], [0, 'He says...'], [2, 'I heard. Tell Chunilal the bench was my father\'s, and the elbow also.'], [0, 'He says the elbow is ancestral.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker', 'broker2'], say: [[2, 'Boy. Ask him what Liverpool closed at.'], [0, 'He is sitting beside you, sethji.'], [2, 'I am aware of where he is sitting. I have been aware of it since 1911.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker'], say: [[0, 'What did he do to you, in 1911?'], [1, 'There was a ship. The Sitara. He said, insure her. I said, the sea is calm.'], [0, 'And?'], [1, 'And the sea was calm. It was very calm. It closed over her like a ledger.'], [0, 'So he was right.'], [1, 'Drink your tea.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker', 'broker2'], say: [[2, 'Boy. Tell him my eyes are going. Tell him I cannot read the wire any longer.'], [1, 'Tell him to sit closer.'], [1, 'Tell him I intend to read it aloud. For my own benefit.']] },
    { at: 'broker', h: [7, 12], who: ['chhotu', 'broker', 'broker2'], say: [[0, 'I am leaving, sethji. Someone has paid my school fees. For five years.'], [1, 'Some fool.'], [2, 'Two fools. He paid half. I saw the receipt.'], [1, 'You looked at my receipt?'], [2, 'You left it on my side of the bench.'], [0, 'You are talking to each other!'], [1, 'Tell him we are not.']] },
  ] },
  { id: 'seven minutes', start: 2, beats: [
    { at: 'clock', h: [9, 14], who: ['bank', 'clock'], visit: 0, say: [[0, 'Yusufbhai, the tower clock is seven minutes slow.'], [1, 'Yes.'], [0, 'The bank opens by it.'], [1, 'Then the bank has been seven minutes late since 1904, and nobody has died of it.']] },
    { at: 'clock', h: [8, 14], who: ['flower', 'clock'], visit: 0, say: [[0, 'They say you wind the tower clock yourself.'], [1, 'Every Thursday. A hundred and eleven steps. My knees keep the count.'], [0, 'Then you could put it right.'], [1, 'In a moment. It would take me the rest of my life to forgive it.']] },
    { at: 'clock', h: [9, 15], who: ['bank', 'clock'], visit: 0, say: [[0, 'I have written to the Municipality about that clock. They are sending a man.'], [1, 'Very proper.'], [0, 'You are the man, I gather.'], [1, 'I am the man. I have inspected it. It is seven minutes slow.']] },
    { at: 'clock', h: [8, 15], who: ['flower', 'clock'], visit: 0, say: [[1, 'My daughter\'s ship was to leave at six. I climbed up the night before, and held back the hands.'], [0, 'You?'], [1, 'The harbor bell follows the tower. She had seven minutes more. We both had.'], [0, 'And you never moved it forward.'], [1, 'I would be taking them back.']] },
    { at: 'clock', h: [9, 15], who: ['bank', 'clock'], visit: 0, say: [[0, 'I have had the bank\'s clock set.'], [1, 'At last. To railway time?'], [0, 'Seven minutes slow. It seemed discourteous to be the only one who was right.']] },
  ] },
  { id: 'the record', start: 2, beats: [
    { at: 'gramo', h: [10, 16], who: ['zohra', 'gramo'], say: [[0, 'Who is that, singing?'], [1, 'Zohra Jaan of Lucknow, madam. The last great voice. This is the only record of her.'], [0, 'She is flat in the second verse.'], [1, 'She is never flat! The needle is old.'], [0, 'Everyone blames the needle.']] },
    { at: 'gramo', h: [11, 17], who: ['zohra', 'gramo'], say: [[1, 'They say a nawab gave her a village for one song.'], [0, 'It was a very small village. It had one goat.'], [1, 'How do you know that?'], [0, 'People say.']] },
    { at: 'gramo', h: [11, 17], who: ['zohra', 'gramo'], say: [[1, 'She died in Calcutta, the winter of 1909. Of a broken heart.'], [0, 'And in Rangoon, of cholera. And in Lahore, of a jealous cook.'], [0, 'She was always very busy, dying.']] },
    { at: 'gramo', h: [14, 18.5], who: ['zohra', 'gramo'], say: [[1, 'You hum it before the record does.'], [0, 'Do I?'], [1, 'That turn, there. Nobody can do that turn. Six years I have listened. I know where she breathes.'], [0, 'Then listen to where I do not.']] },
    { at: 'gramo', h: [15, 19], who: ['zohra', 'gramo'], say: [[1, 'I have taken the price off the record.'], [0, 'It is sold?'], [1, 'It was never mine. I was only looking after it, until she came for it.'], [0, 'She came for it weeks ago, child. She stayed for the boy who argued.']] },
  ] },
  { id: 'the pearl', start: 2, beats: [
    { at: 'pearl', h: [7, 12], who: ['nakhoda', 'pearl'], say: [[0, 'Eleven fathoms on one breath, for this. The boy who brought it up could not speak until evening.'], [1, 'And when he spoke?'], [0, 'He said it was dark down there, and this was the only thing looking at him.']] },
    { at: 'pearl', h: [9, 14], who: ['nakhoda', 'pearl'], say: [[0, 'You have not sold it.'], [1, 'A Frenchman came. He held it to the window and talked about his wife\'s ears.'], [0, 'And?'], [1, 'Some things should not be married.']] },
    { at: 'pearl', h: [8, 14], who: ['nakhoda', 'pearl'], say: [[0, 'In Japan they are growing them. In cages, in rows, like onions.'], [1, 'Pearls?'], [0, 'Round as lies. A thousand of them, and no two different.'], [1, 'Then soon everyone will have one, and nobody will have this.']] },
    { at: 'pearl', h: [8, 14], who: ['nakhoda', 'pearl'], say: [[0, 'If the cages are true, you should sell. All of it. Now.'], [1, 'I have sold all of it.'], [0, 'And that one?'], [1, 'I said all of it. Do not count what is in my hand.']] },
    { at: 'pearl', h: [8, 15], who: ['nakhoda', 'pearl'], say: [[1, 'Take it back to him. The boy who dived.'], [0, 'He is a man now. He has a boat. He will think you are mad.'], [1, 'Tell him it has looked at me long enough. Tell him it is his turn.']] },
  ] },
  { id: 'the kite', start: 1, beats: [
    { at: 'kites', h: [8, 14], who: ['raju', 'kasim'], say: [[0, 'It will go over the harbor. All the way over.'], [1, 'What is on the other side?'], [0, 'Africa. My uncle is in it.'], [1, 'What will you write on the tail?'], [0, 'Come home. You owe my mother a sewing machine.']] },
    { at: 'kites', h: [9, 16], who: ['raju', 'kasim'], say: [[1, 'More thread.'], [0, 'That is all the thread in Bombay.'], [1, 'My father has some.'], [0, 'Your father has some because he sells it.'], [1, 'That is what I said.']] },
    { at: 'chai', h: [15, 18.5], who: ['raju', 'kasim'], say: [[0, 'It went past the ships! And then it just stopped being ours.'], [1, 'Did you let go, or did it?'], [0, 'I do not know. My hands were open.']] },
    { at: 'kites', h: [9, 16], who: ['raju', 'kasim'], say: [[1, 'You said your uncle cannot read.'], [0, 'Somebody will read it to him.'], [1, 'What if it came down on a whale?'], [0, 'Then a whale owes my mother a sewing machine.']] },
    { at: 'ship', h: [9, 16], who: ['raju', 'kasim'], say: [[0, 'Kasim! A crate has come from Zanzibar!'], [1, 'The sewing machine?'], [0, 'A kite. A red one. There is writing on the tail.'], [1, 'What does it say?'], [0, 'I am coming. Tell her I am coming. Stop shouting.']] },
  ] },
  { id: 'the parrot', start: 2, beats: [
    { at: 'parrot', h: [10, 15], who: ['chai', 'parrot'], visit: 0, say: [[0, 'That bird has given me the same card four days running.'], [1, 'And has your life changed, in four days?'], [0, 'No.'], [1, 'Then the bird is accurate.']] },
    { at: 'bangle', h: [10, 16], who: ['parrot', 'bangle'], visit: 0, say: [[0, 'I have a confession. At night I ask the parrot for my own fortune. With a small lamp.'], [1, 'And?'], [0, 'He gives me the blank card.'], [1, 'There is a blank card?'], [0, 'That is what I said to him!']] },
    { at: 'bangle', h: [10, 16], who: ['parrot', 'bangle'], visit: 0, say: [[1, 'So write something on it.'], [0, 'On the future?'], [1, 'It is a card, Dhondu. You wrote all the others.']] },
    { at: 'bangle', h: [11, 17], who: ['parrot', 'bangle'], visit: 0, say: [[0, 'He picked it. The blank one. I had written on it, as you said.'], [1, 'And what does it say?'], [0, 'It says, ask the bangle-seller if she would take tea.'], [1, 'That is a very long card.'], [0, 'I have small handwriting. I was nervous.']] },
    { at: 'parrot', h: [12, 18], who: ['bangle', 'parrot'], visit: 0, say: [[0, 'Your parrot bit me.'], [1, 'He is jealous. It will pass. It took me nine years.']] },
  ] },
  { id: 'homespun', start: 3, beats: [
    { at: 'silk', h: [9, 14], who: ['jayant', 'silk'], say: [[0, 'Manchester silk, father. You are selling them our own rope.'], [1, 'It is Surat silk. Only the label is Manchester. Customers prefer to be cheated in English.'], [0, 'That is worse!'], [1, 'It is four annas worse.']] },
    { at: 'silk', h: [9, 15], who: ['jayant', 'silk'], say: [[0, 'On Sunday there is a bonfire of foreign cloth. I have promised them a bundle.'], [1, 'Whose bundle?'], [1, 'Take the brown. The brown has moths. Let it die for the nation.']] },
    { at: 'bank', h: [10, 16], who: ['jayant', 'bank'], say: [[1, 'You are the silk merchant\'s boy. The one with the speeches.'], [0, 'You are the bank. The one with the money.'], [1, 'I came to one of your meetings. I stood at the back.'], [0, 'Why?'], [1, 'I wanted to hear what my grandsons will be told about me. You were fair. A little long.']] },
    { at: 'tailor', h: [10, 16], who: ['silk', 'tailor'], visit: 0, say: [[0, 'He has been arrested. He held out his wrists to the constable like a bridegroom.'], [1, 'Are you ashamed?'], [0, 'I am furious. He went in that shirt. He wove it himself. One sleeve is longer than the other.']] },
    { at: 'silk', h: [10, 16], who: ['jayant', 'silk'], say: [[0, 'What is that noise at night, father?'], [1, 'Nothing. Mice.'], [0, 'The mice have bought a spinning wheel?'], [1, 'The mice are sixty-one years old, with bad wrists, and will thank you to say nothing in the bazaar.']] },
  ] },
  { id: 'one hair', start: 3, beats: [
    { at: 'bank', h: [9.5, 14], who: ['ranchhod', 'bank'], say: [[0, 'Four hundred rupees, sahib. The well has gone dry.'], [1, 'And what can you leave with me, as security?'], [0, 'The land is pledged. The bullocks are dead. I can leave this.'], [1, 'That is a hair.'], [0, 'From my moustache.']] },
    { at: 'shroff', h: [10, 16], who: ['bank', 'shroff'], visit: 0, say: [[0, 'Advise me, Hirachand. A man has pledged me one hair of his moustache.'], [1, 'Did he pull it out himself?'], [0, 'He did. His eyes watered.'], [1, 'Then lend, and sleep well. He would sooner lose his head than leave that hair with a stranger.']] },
    { at: 'bank', h: [10, 16], who: ['ship', 'bank'], visit: 0, say: [[0, 'Is it true? It is in the vault?'], [1, 'In an envelope. Between the Maharaja\'s emeralds and the municipal bonds.'], [0, 'What did you write on it?'], [1, 'One hair. Four hundred rupees. Do not sneeze.']] },
    { at: 'bank', h: [9.5, 15], who: ['ranchhod', 'bank'], say: [[0, 'Four hundred, and the interest. Count it.'], [1, 'I need not count it.'], [0, 'Count it, sahib. I counted it. It was a great pleasure, and I would not keep it from you.']] },
    { at: 'shroff', h: [10, 17], who: ['bank', 'shroff'], visit: 0, say: [[1, 'And the hair?'], [0, 'He had brought a small silver box for it.'], [1, 'Then what is troubling you?'], [0, 'Thirty years I have lent money, in four cities. I am trying to think what I own that I would come back for.']] },
  ] },
  { id: 'the lamps', start: 1, beats: [
    { at: 'shroff', h: [18.6, 22.5], who: ['ganpat', 'bahadur'], say: [[0, 'This one is Lakshmi. That one is Old Teeth. The one by the pump is my mother-in-law. She never lights the first time.'], [1, 'You have named the lamps.'], [0, 'Forty-one years. You would rather I called them lamps?']] },
    { at: 'attar', h: [18.6, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'They are putting the electric on the big road by winter.'], [0, 'I have seen it. It comes on all at once.'], [0, 'Nobody has brought it.']] },
    { at: 'books', h: [18.8, 22.5], who: ['ganpat', 'bahadur'], say: [[0, 'Do you know why I light the last one late?'], [1, 'Because you are slow.'], [0, 'There is a girl who reads on that step. When the lamp is lit, she is called inside. So I am slow.']] },
    { at: 'umbrella', h: [18.8, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'What will you do, when the wires come?'], [0, 'Walk the same road, at the same hour. Somebody should tell the dark it is expected.']] },
    { at: 'shroff', h: [18.8, 22.5], who: ['ganpat', 'bahadur'], say: [[1, 'Forty poles of electric, they have ordered. And at the end, they are leaving one gas lamp.'], [0, 'Which one?'], [1, 'By the pump.'], [0, 'Hah! The mother-in-law.']] },
  ] },
  { id: 'the collector', start: 1, beats: [
    { at: 'rope', h: [7, 12], who: ['ship', 'rope'], visit: 0, say: [[1, 'The Collector came by this morning.'], [0, 'The Collector of Bombay? Here?'], [1, 'The orange one. He inspected the rope, took a fish, and left no receipt.'], [0, 'Then it is certainly the same department.']] },
    { at: 'cotton', h: [8, 13], who: ['basket', 'cotton'], visit: 0, say: [[1, 'He slept all night on my best bale. The Collector himself.'], [0, 'You should raise the price.'], [1, 'I have.']] },
    { at: 'hakim', h: [9, 15], who: ['pots', 'hakim'], visit: 0, say: [[0, 'Has anyone seen the Collector? Three days now.'], [1, 'He was here with me.'], [0, 'Is he ill?'], [1, 'I was ill. The Collector was visiting.']] },
    { at: 'rope', h: [7, 13], who: ['ship', 'rope'], visit: 0, say: [[1, 'She has had kittens.'], [0, 'Who has?'], [1, 'The Collector.'], [0, 'I shall inform the department.']] },
  ] },
  { id: 'blue umbrella', start: 2, beats: [
    { at: 'umbrella', h: [16, 19.5], who: ['lamps', 'umbrella'], visit: 0, say: [[1, 'A man bought a blue umbrella. He paid with a coin I have not seen since my grandfather\'s box.'], [0, 'What did he look like?'], [1, 'That is what troubles me. I have described him all day, and each time it is someone else.']] },
    { at: 'pots', h: [16, 20], who: ['chai', 'pots'], visit: 0, say: [[0, 'He stands at the far end, at dusk. He never buys. When you look for him, he has just gone.'], [1, 'I saw him. He looked like my teacher.'], [0, 'No, no. He looked like my brother.']] },
    { at: 'flower', h: [16, 20], who: ['hakim', 'flower'], visit: 0, say: [[1, 'I asked him what he was looking for.'], [0, 'And?'], [1, 'He said, nothing is missing. I only came to see whether anyone was keeping count.']] },
    { at: 'lamps', h: [17, 21], who: ['clock', 'lamps'], visit: 0, say: [[0, 'He asked me the time. I told him. He said, still?'], [1, 'What does that mean, still?'], [0, 'I have been standing here since, trying to find out.']] },
    { at: 'grain', h: [18, 22.5], who: ['stranger', 'YOU'], say: [[0, 'You are the one who listens.'], [1, 'I am the one who buys.'], [0, 'It is the same ear.'], [0, 'I had a shop here once. Before there was a street. People brought what they had, and stood near each other until it was decided.'], [1, 'And what did you sell?'], [0, 'I never sold anything. I was very rich.']] },
  ] },
  { id: 'the mistake', start: 2, beats: [
    { at: 'carpet', h: [9, 14], who: ['ainslie', 'carpet'], say: [[0, 'Mr. Khan, there is a mistake in this one. In the border.'], [1, 'Yes. My grandmother put it there. Only God makes things perfectly, and she did not wish to compete.']] },
    { at: 'carpet', h: [9, 15], who: ['ainslie', 'carpet'], say: [[0, 'I have been looking for my own mistake. The one I put in on purpose.'], [1, 'And?'], [0, 'There are rather a lot. I am no longer sure which were on purpose.']] },
    { at: 'carpet', h: [9, 15], who: ['ainslie', 'carpet'], say: [[0, 'We sail on the twentieth. Nineteen years. I have packed the silver. I cannot seem to pack the noise.'], [1, 'Take the carpet.'], [0, 'How much is it?'], [1, 'It is paid. You looked at it every week. Do you know how few people look?']] },
    { at: 'carpet', h: [10, 16], who: ['tailor', 'carpet'], visit: 0, say: [[1, 'She has sailed. In the night, someone left this at my door.'], [0, 'A cushion? English roses. Very ugly.'], [1, 'Very ugly. But look, in the corner. One leaf is blue. Only one.']] },
  ] },
  { id: 'the wedding', start: 1, beats: [
    { at: 'bangle', h: [9, 14], who: ['flower', 'bangle'], visit: 0, say: [[1, 'Four hundred bangles by Thursday, and the bride has wrists like a sparrow.'], [0, 'And the groom?'], [1, 'The groom has a mother. We are making the mother\'s larger.']] },
    { at: 'flower', h: [8, 13], who: ['silk', 'flower'], visit: 0, say: [[1, 'An elephant, they have asked for. An elephant! In this lane!'], [0, 'Where will it turn around?'], [1, 'It is an elephant. Everyone else will turn around.']] },
    { at: 'clock', h: [17.6, 21], who: ['raju', 'kasim'], say: [[0, 'Is it real?'], [1, 'You touch it.'], [0, 'It looked at me.'], [1, 'What did it say?'], [0, 'It said it has been to weddings before.']] },
    { at: 'flower', h: [8, 13], who: ['bangle', 'flower'], visit: 0, say: [[0, 'How was it?'], [1, 'The bride laughed at the wrong moment, and then it was the right moment.'], [0, 'And the elephant?'], [1, 'Ate the canopy. Everyone agrees it was the best speech.']] },
  ] },
];

// Hints. Nobody tells you to buy. They tell you what they saw, and you decide what it means.
// Some of them are wrong. Learn who.
export const HINTS = {
  cotton: { up: [
    ['Nine mills blew their whistles before it was light.', 'Nine! They will be spinning the pillows out from under us.'],
    ['The Broach carts are a week behind. Mud to the axle.', 'Then every bale already here has just become a cousin of the king.'],
    ['Worm in the Egyptian fields, the wire says.', 'Poor Egypt.', 'Poor, poor Egypt. How many bales have you?']],
    down: [['Have you seen the docks? You cannot find the sea for the bales.', 'White as a mountain. And everyone still climbing.'],
    ['The weavers have sat down at Parel. Not one loom is moving.', 'Then who is going to eat all this cotton?'],
    ['My barber bought cotton this morning.', 'Your barber?', 'He was very sure.', 'Then so am I.']] },
  tea: { up: [
    ['No steamer from Calcutta until the new moon. The captain has married again.', 'And we are to drink his health in what? Water?'],
    ['Nineteen days of rain on the Nilgiris. The pickers say the leaf has gone home.', 'Did it say when it would return?'],
    ['The new regiment marches in tomorrow. Two thousand Englishmen.', 'Two thousand. Each with a kettle where his heart should be.']],
    down: [['The godown is so full of tea they have taken off the door.', 'I walked in and could not find the walls.'],
    ['The soldiers are ordered north. All of them, by Friday.', 'Then who will be thirsty at four o\'clock?'],
    ['At the Taj they are asking for coffee now. It is the fashion.', 'Fashion!', 'How many chests are you holding?', 'Lower your voice.']] },
  brass: { up: [
    ['Forty weddings before the moon turns.', 'Forty brides. Forty kitchens. Not one of them will cook from her hands.'],
    ['The foundry at Nasik burned. Nobody hurt, God is kind. Only the molds.', 'It took his father thirty years to make those molds.'],
    ['The new hotel has eight hundred doors, and wants handles.', 'What does a man want with eight hundred doors?', 'To let his money in and out.']],
    down: [['Aluminum! It weighs nothing and shines like a liar.', 'My own wife has bought a pan. We are not discussing it.'],
    ['The scrap ships are in from Basra. Old shell-cases, a hill of them.', 'Enough to hang a bell on every goat in Gujarat.'],
    ['No weddings until the stars move. The priest was quite firm.', 'And the potter was quite pleased.']] },
  sandal: { up: [
    ['The Maharaja of Mysore has closed the forest for the season.', 'He walked in alone, and came out and locked it.'],
    ['An old prince is dying, slowly, and wishes to burn like a forest.', 'God grant him time.'],
    ['The French perfumer is back. I saw him smelling the banisters.', 'Whose banisters?', 'Everyone\'s.']],
    down: [['They caught the smugglers\' boat. Four tons of sandalwood, to be auctioned.', 'The whole harbor smells of heaven. It is making the customs men sentimental.'],
    ['Half of it is painted deodar, they say.', 'I bit one. I am still not sure.'],
    ['The old prince has recovered.', 'How inconvenient. God bless him.']] },
  attar: { up: [
    ['Frost in Kannauj. The roses went black in a single night.', 'My uncle wept. Then he counted his bottles. Then he stopped weeping.'],
    ['The theater has a new heroine.', 'I had heard. Every clerk in Bombay has begun to wash.'],
    ['Eid at the end of the week, and the landlord\'s five sons have all discovered girls.', 'On the same day?', 'The same girl.']],
    down: [['A box of scent has come from Paris. The ladies are passing it round like a newborn.', 'And whose nose has it got?', 'Nobody\'s. That is the fashion.'],
    ['The rose harvest of the century, my cousin writes.', 'They are feeding petals to the buffalo.'],
    ['In this heat the perfume is gone before she has turned her head.', 'So is my patience.']] },
  saffron: { up: [
    ['Snow on the Kashmir road. Nothing is coming down but goats.', 'And the goats are carrying nothing. I asked.'],
    ['Nine grandsons in one week, on one street.', 'Nine! And every one to be announced with sweets.'],
    ['The hakim has declared that it cures melancholy.', 'Does it?', 'It has cured his.']],
    down: [['The inspector held that saffron under a tap, and it wept.', 'Dyed corn-silk. I knew the corn.'],
    ['The high pass is open. I met the mules myself. Forty of them.', 'How did they smell?', 'Like a king\'s pillow.'],
    ['The sweet-makers are using turmeric.', 'Has anybody noticed?', 'God. And my grandmother.']] },
  silk: { up: [
    ['The Gaekwar\'s daughter is to be married.', 'He has seven daughters.', 'Yes. The other six have also noticed.'],
    ['The Shanghai boat went down off Ceylon. Every man saved.', 'God is great.', 'Every man. No silk.'],
    ['The theater burned its whole wardrobe. An accident with a candle.', 'And they open on Saturday?', 'And they open on Saturday.']],
    down: [['Students are burning silk in the square.', 'It is a bad week to rustle.'],
    ['The Japanese are bringing it in like rain.', 'One could upholster the harbor.'],
    ['The great wedding is off. The groom has joined an ashram.', 'And nine hundred yards of crimson, already cut.']] },
  pearls: { up: [
    ['The divers at Bahrain have struck for wages. Not one of them is wet.', 'The sea is keeping everything, this month.'],
    ['An American has taken the corner suite. His wife has a very long neck.', 'How long?', 'Four strands. Perhaps five.'],
    ['The Nizam has been counting his pearls.', 'And?', 'He finds there are not enough.']],
    down: [['The old Nawab\'s widow is selling. Quietly. After dark. By the basket.', 'I saw the basket. I pretended to see fish.'],
    ['In Japan they are growing them, like onions.', 'Who would wear an onion?', 'Everyone, if it is round.'],
    ['Paris has stopped wearing them.', 'Paris! Who told you?', 'Paris. By telegram.']] },
};
export const PARROT = { cotton: 'The white hill', tea: 'The green leaf', brass: 'The bell', sandal: 'The quiet forest', attar: 'The rose', saffron: 'The red thread', silk: 'The worm\'s daughter', pearls: 'The moon\'s tooth' };
export const FATE = { up: ['climbs the stairs in a borrowed crown.', 'is asked for by name at the palace gate.', 'wakes before the rooster, and is missed.', 'is a guest for whom every door opens.', 'will be weighed twice, and both times heavier.'], down: ['lies down in the road and calls it a bed.', 'arrives with too many of its brothers.', 'sings, and the street shuts its windows.', 'is given away with a smile and a cough.', 'goes home by the back stair, carrying its shoes.'] };
export const CHAI = [ // {g} = good, spoken by the tea seller, who hears everything
  { up: 'Three men asked me about {g} today. None of them knew the others. Drink.', down: 'A man who owns a great deal of {g} left without his change. Think about that. Drink.' },
  { up: 'You did not hear it here, because I do not have a mouth. But {g}. Drink.', down: 'I would not hold {g} today. I would not even hold it for a friend. Drink.' },
  { up: 'My brother-in-law says {g} is finished. So. Drink.', down: 'My brother-in-law says {g} will double. So. Drink.' }];
export const TOUT = [ // the share-bazaar tout: nearly always, magnificently, wrong
  { up: 'Psst. {G}! By sunset you will need two men to carry the money!', down: '{G} is dead. I attended the funeral. Sell, sell, sell!' },
  { up: 'My astrologer, my barber and my wife all said it. {G}! They have never agreed before!', down: 'Whatever you do, not {g}. I weep for the man holding {g}.' },
  { up: 'I have put my mother\'s house on {g}. She does not know. Is it not exciting?', down: 'I sold every last bit of {g} this morning. I feel light as a feather. As a man with no {g}!' }];
export const NAMES = { cotton: 'cotton', tea: 'tea', brass: 'brass', sandal: 'sandalwood', attar: 'attar', saffron: 'saffron', silk: 'silk', pearls: 'pearls' };

export const PITCH = { // sellers: cheap / fair / dear today
  cotton: [['Take it, take it. It is only cloud. I am tired of the sky.', 'A soft price, for a soft thing.'], ['Broach staple. My father slept on it, and died rich and rested.', 'Put your hand in. Go on. Now try to take it out.'], ['Today it is not cotton. Today it is white gold with a cough.', 'The price? Sit down first.']],
  tea: [['The chest is heavier than the price. That does not happen often.', 'I am selling it before I drink it.'], ['High-grown. It was looking down on both of us only last month.', 'Smell. No. With your eyes shut.'], ['This leaf has traveled first class, and it wishes to be paid as such.', 'Dear? Of course it is dear. It has been missed.']],
  brass: [['By the weight of the metal. I am giving you the work for nothing, like a fool.', 'Listen to it ring. Then listen to the price. The price is quieter.'], ['It holds water, it holds light, it will hold your daughter-in-law\'s opinion of you.', 'Beaten eleven hundred times, and look, it bears no grudge.'], ['Everyone wants to shine this week.', 'You see your face in it? That face is about to be surprised.']],
  sandal: [['A sad day. I am selling a forest by the armful.', 'Cheap, yes. Do not tell the elephants.'], ['Sixty years to grow. It can wait for you to decide.', 'The axe goes home smelling sweet. Remember that, in business.'], ['The forest has raised its price. I am only the messenger.', 'Bring a cloth to wrap it in, and another for your tears.']],
  attar: [['A whole field of roses, and I am asking for the price of the fence.', 'My nose is tired. Take advantage of me.'], ['One drop. She will turn her head. That is all I promise, the head.', 'Nine thousand roses died in this bottle, and not one complained.'], ['This one is memory. Memory is expensive now.', 'I should charge you for standing there.']],
  saffron: [['The red has never been so modest.', 'Weigh it with your own hand. I trust you, and also I am desperate.'], ['Each thread was picked before sunrise by someone\'s grandmother.', 'A pinch, and the whole house knows you have arrived.'], ['Do not breathe so hard. You are breathing four rupees.', 'It is dearer than gold today, and better company.']],
  silk: [['Quickly, before my brother comes back and tells you the real price.', 'It is falling through my fingers. Catch it.'], ['Wear it, and you will hear yourself arrive.', 'A worm ate one tree its whole life, and made this. What have we made?'], ['This is not a price. It is an introduction.', 'Look with the left hand. The right hand is for paying.']],
  pearls: [['Close the curtain. I would not like the street to hear this price.', 'The sea is generous this week. I cannot explain the sea.'], ['Roll it on your lip. If it is rough, it is true.', 'Give me your hand, under the cloth. We will let our fingers discuss it.'], ['She does not wish to be sold. I am asking you to persuade her.', 'Look, but look respectfully. She has turned down a duke.']],
};
export const BROKE = ['Your eyes and your purse are not on speaking terms today.', 'Come back when the purse is as heavy as the thought.', 'Ah. We are only admiring. Admiration is free.', 'I will keep it for you. In the sense that nobody else will be told you asked.'];
export const FULL = ['Your man has no room left on his head. Nor, I think, have you in yours.', 'Even an elephant puts something down before he picks something up.'];
export const BUYERS = {
  lobo: { at: 'rope', x: -.9, wants: ['tea', 'cotton'], look: ['sailor', { c: [0x1c3058, 0xf4f0e4, 0xf4f0e4, 0xdfb08c] }], call: ['We sail on the tide. Have you tea? Cotton? The tide will not ask twice.', 'Purser of the Malabar. I buy what floats and what soaks.'] },
  dinshaw: { at: 'bank', x: 2.5, wants: ['cotton', 'silk'], look: ['parsi', { c: [0xfaf6ea, 0x2a2830, 0x7a1a28, 0xf0c8a4] }], call: ['Dinshaw, of the mills. Cotton for the looms. Silk for the directors\' wives.', 'Show me cotton. Or show me silk. Do not show me hope.'] },
  whitlock: { at: 'umbrella', x: .4, wants: ['brass', 'sandal', 'tea'], look: ['memsahib', { c: [0xf8d8d0, 0xfff4ec, 0x7ab0c0, 0xffdfcc], pose: 0 }], call: ['Good morning. I am furnishing a house entirely out of this street. Brass? Sandalwood? Tea?', 'My aunt in Bath will not believe a word of it. I need brass, as evidence.'] },
  steward: { at: 'flower', x: .2, wants: ['pearls', 'silk'], look: ['marwari', { c: [0x8a1430, 0xfff0d0, 0xf4b820, 0xdfb08c], shawl: 1 }], call: ['The Maharani dreams in pearls, and wakes in silk. She does not dream of prices.', 'I am the Maharani\'s hand. Put something in it.'] },
  delacourt: { at: 'lamps', x: -.3, wants: ['pearls', 'attar', 'sandal'], look: ['british', { c: [0x5a4a6a, 0xe8dcc8, 0xd82848, 0xffd8c4, 0xf8e8c0], hat: 'boater', grey: .1 }], call: ['Delacourt, of Paris. Pearls, scent, sandalwood. Anything that remembers.', 'In Paris they want the Orient. I tell them it is mostly people waiting for tea.'] },
  uncle: { at: 'bangle', x: 1.2, wants: ['saffron', 'silk', 'brass'], look: ['merchant', { c: [0xf0a020, 0xfffaf0, 0xc81838, 0xd6a47e], belly: 1, grey: .3 }], call: ['I am the bride\'s uncle! Saffron! Silk! Brass! I have a list, and a headache!', 'A wedding is a war with sweets. Have you saffron? Silk? Pots?'] },
  hakimb: { at: 'hakim', keeper: 1, wants: ['saffron', 'sandal'], call: ['Saffron for the heart, sandalwood for the head. Both are in poor repair, generally.', 'I am out of saffron, and my patients are out of hope. Which have you brought?'] },
  begum: { at: 'gramo', x: -1.4, wants: ['attar', 'saffron'], look: ['woman', { c: [0x0f6a6a, 0xf4e0b0, 0xf4c850, 0xe9c2a2], veil: 1 }], call: ['My lady buys attar as other people buy bread. What have you?', 'Attar or saffron. She says one is for memory, and one for forgetting. She never says which.'] },
  irani: { at: 'soda', keeper: 1, wants: ['tea', 'brass'], call: ['Tea for the pot. Brass for the pot. I am a simple man with a pot.', 'Sixty cups an hour and the leaf is running out. Tell me you have tea.'] },
  pereira: { at: 'tailor', keeper: 1, wants: ['silk', 'cotton'], call: ['Three gentlemen, one wedding, no cloth. Silk? Cotton? I will take curtains.', 'Bring me silk, and I will make a clerk look like a decision.'] },
};
export const OFFER = [ // buyers' manner: cool / fair / eager
  ['Hm. It is good. My enthusiasm is elsewhere today.', 'I could take it. I could also not take it.', 'You bring me this as if I had asked.'],
  ['Yes. That will do nicely.', 'Fair goods. Let us be fair about them.', 'Set it down. Let us both be sensible.'],
  ['Where have you been? Quickly. Quickly, before anyone else sees.', 'I have been standing here since dawn for exactly that.', 'Do not move. Do not speak to anyone. I will take it.']];
export const THOUGHT = {
  great: ['Well. I had thought I was only guessing.', 'I shall tell them I knew. I did not know.', 'It went up like a kite. I only held the string.', 'Quietly, now. Luck startles easily.', 'So the old man by the wall was right. I must buy him tea.'],
  good: ['A little more than I gave. That is all a morning is for.', 'Enough. Enough is a very underrated number.', 'Father would have nodded. Once.', 'The small ones add. They always add.'],
  poor: ['Wrong. Interesting.', 'I paid for a lesson. At least I have the receipt.', 'He was so sure of himself. I should have listened to how sure.', 'So that is what it was worth. To somebody else.', 'Well. The street has eaten its share.', 'I heard what I hoped to hear. Again.'],
  kind: ['He paid more than he should have. Nobody will ever explain that to me.'],
  listen: ['He did not look at the thing he was talking about.', 'Who gains, if I believe that?', 'Perhaps. Perhaps is where the money is.', 'That was either gossip or the whole of the market.', 'The loud ones have already bought.', 'One hears it twice, and it begins to sound like truth.'],
};
export const MUNIM = { // your old clerk, who has opinions
  morning: ['The street is open, young sir, and you are looking at me.', 'I have written the date. The rest of the page I leave to you.', 'Your father walked the whole lane once before he touched his purse. I only mention it.', 'Go and listen. I shall sit here and be proved right.'],
  poor: ['We have enough for tea. I do not mean to trade. To drink.', 'The box is light. But so is a bird.'],
  some: ['There is something in the box. Not courage, but something.', 'We could afford a mistake. A modest one.'],
  rich: ['We have enough for silk, if silk has enough for us.', 'I have had to buy a second box. I am not complaining. I am boasting.'],
  vast: ['I counted it twice, and then sat with it for a while.', 'Your father could not have imagined this. I could. But nobody asked me.'],
  evening: ['Stand still a moment, and I will close the book.', 'The lamps are lit. Shall we call it a day, before it calls us something else?'] };
export const ABOUT_YOU = [ // what the lane says about you, as the shop grows
  ['Who is that one?', 'The Shah boy. From Ahmedabad. He listens a great deal, for someone who has nothing.', 'He bought nothing for an hour, and thanked me for it.', 'Shah and Company. Where is the company? To follow, it says.', 'He has the face of a man doing sums in the dark.'],
  ['The Shah boy has an awning now.', 'He lost on Tuesday, and whistled. I did not like it. A man should howl.', 'He never says yes. He only stops walking.'],
  ['Have you seen his balcony? His munim has started wearing a watch.', 'I told him he was wrong. He said, very likely. Then he bought it anyway.', 'He is wrong as often as my cousin. But my cousin is wrong loudly.'],
  ['When he stands still, I check my own prices.', 'He was offered the corner house. He asked who would miss it.', 'Shah and Company. The company has followed.'],
  ['My son asked me what a merchant is. I pointed.', 'They say he hears coins thinking.', 'The richest man on the street, and he still walks it end to end every morning. Why?', 'He is not looking for goods, that one. He likes the conversation.']];

// Things said by people walking past, to nobody, or to each other. None of it is any use to you.
export const PASSING = [
  'I told her the moon was out. She said, who let it?', 'Left at the well, and then ask again. Everyone has to ask again.', 'My knees say rain. My knees said rain last week as well.', 'If he calls it a small matter once more, I shall need a larger house.', 'Carry it like water, I said. He carried it like a drunk uncle.',
  'Two brothers, one inheritance, and a very patient goat.', 'She has not forgiven the river. She only crosses it.', 'The dentist asked me to be brave. I asked him to go first.', 'He writes poetry now. The family is telling people it is asthma.', 'There is a door on this street that only opens for bad news. I always knock softly.',
  'I dreamed I was the Governor. It was mostly shoes.', 'Nobody is ever early. We simply agree on how late.', 'The pigeon came back. Without the message, but with an expression.', 'In my village the well had an echo that answered a little too late.', 'My grandmother left me her silence. It is worth more than the bangles.',
  'It is not a lie. It is a story that has not finished happening.', 'He is learning the violin. The whole building is learning patience.', 'I have crossed two oceans, and I still cannot cross that road.', 'They have named the baby after the lawyer.', 'The sea took the ring and gave back a spoon. We use the spoon.',
  'Someone has painted my door blue. It is a much better door.', 'You may borrow the ladder, but it knows its way home.', 'He proposed by telegram. She replied by ship.', 'I sold the clock and bought a rooster. I have never been so punctual, or so tired.', 'Do not look now. No, do not look. Well, now he has seen us.',
  'There were four of us in the photograph. I count five.', 'That is not smoke, that is Mrs. Fernandes cooking.', 'I do miss marmalade. One feels foolish, missing marmalade.', 'First letter from home in six weeks, and it is chiefly about the dog.', 'I came for two years. That was the year of the comet.',
  'One stops noticing the smell of jasmine. Then one goes home on leave, and there is a hole in the air.', 'He says he will return. He took his good umbrella, so I have hopes.', 'The mango seller sings the prices. When he is sad, they rise.', 'I was the ghost in the school play. I have never felt so seen.', 'It rained on one side of the street. We were on the other side. Naturally.',
];
export const PAIRS = [ // longer nothing-in-particular, two voices
  ['If you could have one thing back, what?', 'The afternoon before I was sensible.'], ['Is that your goat?', 'I am his.'], ['What is in the box?', 'If I tell you, you will help me carry it.', 'Is it heavy?', 'It is my brother\'s advice.'], ['You are late.', 'I met a man who had been to Zanzibar.', 'And?', 'And now I have been to Zanzibar a little, too.'],
  ['He sat by the sea for a week, and it cured him.', 'Of what?', 'Of telling us about it, at first.'], ['Your moustache is crooked.', 'It is the mirror.', 'I am not the mirror.'], ['I have had the same dream for nine nights.', 'What happens?', 'Nothing. A very beautiful nothing, with a staircase.'], ['She reads palms, that one.', 'What did yours say?', 'That I should wash it.'],
  ['They found a door inside the wall of the old house.', 'What was behind it?', 'Another family, having dinner. They were very polite.'], ['Why do you always stop here?', 'My shadow gets tired at this corner.'], ['My tailor says I have the shoulders of a prince.', 'And the rest?', 'He is working on the rest.'], ['The wire says there is war in some place.', 'Which place?', 'It was torn there.', 'Poor place.'],
  ['When I was young this street was longer.', 'You were shorter.', 'No. We walked it with more stops.'], ['What is the opposite of a debt?', 'A friend. No. A friend is the same thing.'], ['He speaks seven languages.', 'What does he say?', 'Mostly that he is lonely.'], ['I left the lamp burning for him.', 'It has been eleven years.', 'It is not a very expensive lamp.'],
  ['One gets used to it, I find.', 'To the heat?', 'To being looked at kindly. It takes some getting used to.'], ['Is it true that you once met a tiger?', 'We were introduced.', 'What did you do?', 'I agreed with him.'],
];
export const DAWN = ['Mist. The gulls are quoting prices to one another.', 'Someone has already swept the street, and left no name.', 'The light arrives first at the brass, then at everyone else.', 'A cart goes by with nothing in it, which is how every fortune begins.', 'The street remembers yesterday, but is too polite to mention it.', 'Every shutter opens with the same small lie: that it has slept well.', 'The sea has been talking all night. It has not said anything you can use.', 'Blue smoke, first kettles, and somebody singing the wrong words.', 'A good morning to be mistaken in.', 'The parrot is awake. The parrot knows. The parrot is not saying.', 'Long shadows. Even the short men look like emperors.', 'It smells of rain, and rain smells of money, and money smells of brass.'];
export const RAINY = 'Rain. The whole street has been varnished in the night.';
export const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth'];
const N = ['never', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times'];
const n = k => N[k] || 'more times than was polite';
export function ledger(right, wrong, gain) {
  if (!right && !wrong) return 'You bought nothing and sold nothing, and heard a great deal. The page is blank. It is a handsome page.';
  if (gain > 0) return wrong ? `You were wrong ${n(wrong)} and right ${n(right)}, and the right was larger.` : `You were right ${n(right)}. Do not get used to it.`;
  return right ? `You were right ${n(right)} and wrong ${n(wrong)}, and the wrong was larger. It often is. It is not always.` : `You were wrong ${n(wrong)}. The street thanks you. Tomorrow it will have forgotten, and so should you.`;
}
export const GROWN = ['', 'In the morning there is an awning, and a white mattress, and somebody has drawn a flower at your step.', 'In the morning there is a balcony. You do not remember agreeing to a balcony.', 'In the morning there are gold domes on the roof, and the pigeons have already approved them.', 'In the morning the whole house is hung with marigolds. The street did it, in the night. It would not say why.'];
export const FINALE = 'People say your name now the way they say monsoon. And you still walk the lane end to end each morning, touching nothing, listening. It was never the money. It was the conversation.';
