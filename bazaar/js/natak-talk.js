// What is overheard on the trams. c the conductor, d the driver, p and q two gentlemen, w and x two ladies.
// at: only while the car is between these two places. on: only for somebody who is riding. dir: only on the way there, or back.
export const RIDE = [
  { say: [['p', 'One for me. The boy is under three.'], ['c', 'He has a moustache.'], ['p', 'It runs in the family.']] },
  { say: [['w', 'Is this the car for the hospital?'], ['c', 'No, madam.'], ['w', 'Good.']] },
  { say: [['c', 'Change for a rupee? For one anna?'], ['p', 'It is what I have.'], ['c', 'Then ride. Pay me when you are poorer.']] },
  { say: [['p', 'You are on my newspaper.'], ['q', 'You had finished it.'], ['p', 'I had finished the front.']] },
  { say: [['w', 'She sent the mangoes back.'], ['x', 'All of them?'], ['w', 'With a note. Eleven words.']] },
  { say: [['p', 'Is that a goat?'], ['q', 'She has a ticket.'], ['c', 'She has yours. You have hers.']] },
  { say: [['q', 'We used to do this in eight minutes, with horses.'], ['c', 'And who swept up?'], ['q', 'That also gave work.']] },
  { say: [['p', 'My umbrella. I left it in this car on Tuesday.'], ['c', 'Black?'], ['p', 'Black.'], ['c', 'We have forty.']] },
  { say: [['w', 'He has written that he is well, and that he has bought a hat.'], ['x', 'What kind?'], ['w', 'He does not say. That is what worries me.']] },
  { say: [['q', 'My son has passed.'], ['p', 'First class?'], ['q', 'He has passed.']] },
  { say: [['c', 'Hold the strap, please.'], ['p', 'It is sticky.'], ['c', 'That is how you know that it holds.']] },
  { say: [['x', 'Whose child is this?'], ['w', 'I thought that he was with you.'], ['c', 'He is with the company. He rides until six.']] },
  { say: [['p', 'You were going to pay me on the first.'], ['q', 'It was a Sunday.'], ['p', 'It was a Monday.'], ['q', 'It felt like a Sunday.']] },
  { say: [['w', 'They have painted the whole house for the wedding.'], ['x', 'What color?'], ['w', 'She says cream. I would not say anything, if I were you.']] },
  { say: [['c', 'No spitting. It is on the board.'], ['q', 'I cannot read English.'], ['c', 'It is in four languages.'], ['q', 'I was not going to spit.']] },
  { say: [['p', 'They say that in London it runs under the ground.'], ['q', 'Why?'], ['p', 'They do not say.']] },
  { say: [['w', 'I told the doctor, it is not my heart. It is the stairs.'], ['x', 'What did he say?'], ['w', 'Two rupees.']] },
  { on: 1, say: [['q', 'Sit, sit. There is room.'], ['p', 'He is standing for his health.'], ['q', 'At his age I also had health.']] },
  { on: 1, say: [['c', 'Ticket. Look at the number.'], ['c', 'Nothing. Some people like to.']] },
  { on: 1, say: [['w', 'Is that not the Shah boy?'], ['x', 'Which?'], ['w', 'Do not turn round.'], ['x', 'I have to turn round, to see him.']] },
  { at: [-66, -34], say: [['p', 'That is my window. The one with the green shirt.'], ['q', 'It is a very good shirt.'], ['p', 'It is my brother-in-law\'s. He has been with us since March.']] },
  { at: [-92, -66], say: [['q', 'Out. He was out. Did you see that?'], ['p', 'I saw a buffalo.'], ['q', 'It was behind the buffalo.']] },
  { at: [-92, -66], say: [['p', 'My nephew bowls for them.'], ['q', 'Which one is he?'], ['p', 'The one who is looking for the ball.']] },
  { at: [-122, -98], say: [['w', 'Eleven hours, for nine annas.'], ['x', 'And the noise.'], ['w', 'He says he misses it on Sundays.']] },
  { at: [-122, -98], say: [['c', 'If the whistle goes, we fill up. If it does not go, we wait for it to go.'], ['p', 'And today?'], ['c', 'Today I am sitting down while I can.']] },
  { at: [-142, -118], say: [['d', 'Lift your feet, if you are nervous.'], ['p', 'Is the bridge not safe?'], ['d', 'It is safe. It is the noise that people mind.']] },
  { at: [-142, -118], say: [['w', 'My mother was married across this creek.'], ['x', 'There was no bridge then.'], ['w', 'No. She has never let us forget it.']] },
  { at: [-160, -138], say: [['q', 'I learned to drive on number seven. She is there, in the grass, with a hen in her.'], ['p', 'You were a driver?'], ['q', 'For a week.']] },
  { at: [-160, -138], dir: -1, say: [['p', 'What is playing tonight?'], ['q', 'The same one. The husband comes back in the third act.'], ['p', 'Still?']] },
];
export const CALLS = {
  main: ['Bazaar. Bazaar crossing. Cloth, spice, and bad advice.', 'Bazaar! Mind the banyan, it does not mind you.', 'Bazaar crossing. Let them get down first. They have been good.'],
  second: ['Natak Road. All the way. Mind the paint.', 'Natak Road. The matinee is at three, and it is long.', 'Natak Road. Last stop. The car goes back. You may please yourselves.'],
  third: ['Wells. Well Street. Everybody who is thirsty.', 'Well Street. Last stop. Take the hen, please.', 'Well Street. Slowly. She has a pot.'],
  halt: ['The halt. Nobody lives here, but people will get down.', 'The maidan. Two minutes, if they are quick, and they are not.'],
  held: ['There is a buffalo on the line. We are waiting for her to have a thought.', 'They are putting back a piece of the wire. It will not be long. It was not long last time.'],
  arm: ['Not at this speed. Afterward, as much as you like.', 'In a minute. The road is still going past.', 'Inside, inside. I have to fill in a form.'],
  ask: ['You want the halt? You had only to lean.', 'He wants the halt. Ring him the halt.'],
};
// from the driver, to somebody who is standing on the rails
export const ASIDE = ['I can wait. It is the forty behind me.', 'You are on the rails, seth. They are ours.', 'It cannot go round you. I have asked it.'];
