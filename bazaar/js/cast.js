// Who lives on the two new streets, and who comes to them. look: [wardrobe kind, overrides], as in life.js: c = coat, lower cloth, hat or border, skin, scarf.
// From above one knows a person by the color of a hat and the width of a shoulder, so no two neighbors share either.
const P = 0xf0c8a4, A = 0xe9c2a2, B = 0xe5bb98, C = 0xdfb08c, D = 0xd6a47e, E = 0xcf9c76;
export const CAST2 = {
  // ---- Natak Road
  edward: { name: 'Behram Irani', seated: 0, look: ['parsi', { c: [0x2a2a34, 0xe8dcc0, 0xc82030, P], hat: 'cap', specs: 1, tache: 1, cane: 0, suit: 0, grey: .5, belly: 1 }] }, // shirtsleeves, a clerk's cap turned back, round glasses
  natak: { name: 'Sundarlal', seated: 0, look: ['merchant', { c: [0xf0a8b8, 0xfffaf0, 0xf0a8b8, B, 0xb82060], hat: 'hair', tache: 0, belly: 0, specs: 0, shawl: 1, cane: 0, grey: 0, scale: 1.16, front: 0 }] }, // rose silk, a long crimson shawl, clean-shaven, hair to the collar
  hoarding: { name: 'Baburao', seated: 0, look: ['plain', { c: [0xf4d040, 0x5a7ab0, 0xe05a20, D], hat: 'turban', tache: 1, pose: 4, belly: 0, scale: 1.24 }] }, // yellow shirt, blue cloth, an orange turban with the brush in it
  costume: { name: 'Mehrunnissa', seated: 1, look: ['woman', { c: [0x6a1a7a, 0xf0c040, 0xf0c040, A], veil: 1, grey: .5, scale: 1.16 }] }, // purple and gold, like something she has not finished
  tache: { name: 'Popatlal', seated: 0, look: ['merchant', { c: [0x9ad0b0, 0xfffaf0, 0x7a1a28, C], hat: 'pagdi', tache: 0, beard: 0, belly: 1, specs: 0, cane: 0, shawl: 0, grey: 0, scale: 1.08 }] }, // mint green, round, the only bare lip on the street
  magic: { name: 'Professor Alvares', seated: 0, look: ['goan', { c: [0x1a1a24, 0x1a1a24, 0xc81838, D, 0xc81838], hat: 'topi', tache: 1, grey: .7, shawl: 1, scale: 1.2, front: 2 }] }, // black tails, a red-lined cape
  rockets: { name: 'Noor', seated: 0, look: ['woman', { c: [0xe86a1a, 0x3a3a44, 0xf4d040, B], veil: 0, scale: 1.12, pat: 3 }] }, // orange, sleeves tied up
  drums: { name: 'Ustad Bashir', seated: 1, look: ['muslim', { c: [0x3a7a5a, 0xf0e4cc, 0xfaf6ea, C], hat: 'skull', beard: 1, grey: 1, shawl: 1, pose: 4 }] }, // sage green, white cap, white beard, hands never still
  circus: { name: 'Tara', seated: 0, look: ['girl', { c: [0xe03048, 0xf4f0e8, 0xf0d060, D], scale: .98, pose: 2, pat: 1 }] }, // red with white spots, small
  damoo: { name: 'Damoo', seated: 0, look: ['marathi', { c: [0xc81828, 0xf4ecd8, 0xf0c030, C], hat: 'pheta', tache: 1, belly: 1, coat: 1, cane: 1, grey: .8, front: 6, scale: 1.24 }] }, // a ringmaster's red coat, a yellow turban as large as he can get it
  akhara: { name: 'Bhima Pahalwan', seated: 0, look: ['hamal', { c: [0xe8a878, 0xc83020, 0xc83020, D], hat: 'hair', bundle: 0, tache: 1, pose: 2, scale: 1.38 }] }, // bare arms, red langot, twice as wide as anybody
  bakery: { name: 'Khodadad', seated: 0, look: ['parsi', { c: [0xfaf6ea, 0xfaf6ea, 0xfaf6ea, P], hat: 'skull', tache: 1, cane: 0, grey: .9, suit: 0, belly: 1, front: 0 }] }, // flour, from head to foot
  harmonium: { name: 'Vishnu Pandit', seated: 1, look: ['plain', { c: [0xa84a6a, 0xfffaf0, 0x3a3a44, C, 0xf0e4cc], hat: 'cap', specs: 1, tache: 0, grey: .4, shawl: 1, pose: 2 }] }, // plum coat, black cap, shoulders by his ears
  teeth: { name: 'Dr. Chen', seated: 0, look: ['clerk', { c: [0xf8fbff, 0x2a3a52, 0x2a3a52, 0xf0cca8], hat: 'hair', specs: 1, tache: 0, grey: .15, suit: 1, front: 5, scale: 1.14 }] }, // a white coat buttoned to the neck
  peep: { name: 'Kadar', seated: 1, look: ['muslim', { c: [0x2a5aa8, 0xf0e4cc, 0xf0c030, D], hat: 'turban', beard: 1, grey: 1, scale: 1.04 }] }, // sky-blue coat, yellow turban, very small now
  // ---- Well Street
  well: { name: 'Jamna', seated: 1, look: ['woman', { c: [0x3a5a4a, 0x2a4a3a, 0xd8d0b8, E], veil: 1, grey: .8, scale: 1.14 }] }, // moss green, no gold
  locks: { name: 'Taj Mohammed', seated: 1, look: ['muslim', { c: [0x5a5a64, 0xf0e4cc, 0x8a1a20, B], hat: 'fez', beard: 1, specs: 1, grey: .5, pose: 4 }] }, // iron gray, a dark red fez
  quilts: { name: 'Rukmini', seated: 1, look: ['woman', { c: [0xfaf6ec, 0xe08040, 0x4a7ab8, C], veil: 1, grey: .4, scale: 1.16, pat: 7 }] }, // white, as a widow should, and every other color in her lap
  inlay: { name: 'Ardeshir', seated: 1, look: ['parsi', { c: [0xfaf6ea, 0x8a6a4a, 0x3a2418, P], hat: 'parsi', beard: 1, specs: 1, cane: 0, grey: 1, scale: 1.06 }] }, // white coat, tall dark hat
  gems: { name: 'Panna Mistry', seated: 1, look: ['merchant', { c: [0x147a4a, 0xfffaf0, 0xfffaf0, C], hat: 'pagdi', specs: 0, belly: 0, grey: .9, shawl: 0, cane: 0, scale: 1.12 }] }, // emerald coat, white turban, head on one side
  stars: { name: 'Vishwanath Joshi', seated: 1, look: ['plain', { c: [0xe89020, 0xfffaf0, 0xb01c1c, B, 0xe89020], hat: 'pagdi', specs: 1, shawl: 1, tache: 0, belly: 1, grey: .6 }] }, // saffron shawl, red pagdi, stomach
  letters: { name: 'Harilal', seated: 1, look: ['clerk', { c: [0x3a4a7a, 0xf4ecd8, 0x1a1a24, B], hat: 'cap', specs: 1, tache: 1, satchel: 0, grey: .1, pose: 4 }] }, // ink blue, ink on the cuff
  school: { name: 'Leela Mehta', seated: 0, look: ['woman', { c: [0xf4ecdc, 0x1f8a5a, 0x1f8a5a, B], veil: 0, scale: 1.13, pat: 0, pose: 2 }] }, // cream cotton with a green border, green at the wrist, no veil and no patience
  things: { name: 'Abdeali Bohra', seated: 0, look: ['bohra', { c: [0xf8f2e6, 0xf8f2e6, 0xd8a838, A], hat: 'skull', beard: 1, grey: .7, belly: 1, pose: 2 }] }, // white and gold cap, hands folded over his stomach
  clay: { name: 'Soma', seated: 0, look: ['woman', { c: [0xb85430, 0x7a3a2a, 0xf4f0e4, E], veil: 0, scale: 1.24, pat: 0, pose: 4 }] }, // the color of her own horses, tall
  sweets: { name: 'Ladkaka', seated: 1, look: ['merchant', { c: [0xf4f0e0, 0xfffaf0, 0xf4a0b0, B], hat: 'pagdi', belly: 1, specs: 0, tache: 1, grey: .9, shawl: 0, cane: 0, scale: 1.26 }] }, // white, wide, a pink pagdi
  tower: { name: 'Bhola', seated: 0, look: ['boy', { c: [0x8ac0e0, 0x8a6a48, 0xc82030, D], hat: 'cap', scale: .84 }] }, // pale blue shirt, a red cap
  midwife: { name: 'Moti-ma', seated: 1, look: ['woman', { c: [0x8a1a28, 0x5a1018, 0xf0e0c0, D], veil: 1, grey: 1, scale: 1.0 }] }, // dark red, folded up like a shawl
  khadi: { name: 'Vasudha', seated: 1, look: ['woman', { c: [0xf0e8d4, 0xf0e8d4, 0x3a6aa8, B], veil: 0, scale: 1.13, pat: 0, pose: 4 }] }, // undyed cotton, one blue line
  // ---- people of the story, who have no counter to stand behind. guest: placed by the story itself, on the day
  vithal: { guest: 1, name: 'Vithaldas', seated: 0, look: ['plain', { c: [0xe8e0c8, 0xf4ecd8, 0xe8a030, C, 0x3a7a4a], hat: 'hair', tache: 1, beard: 0, shawl: 1, grey: 1, belly: 0, scale: 1.2, pose: 0 }] }, // a farmer's cloth and a green shawl, white hair, one shoe better than the other
  jasu: { guest: 1, name: 'Mr. Jasubhai Vakil', seated: 0, look: ['clerk', { c: [0x8a8a7a, 0xf4ecd8, 0x1a1a24, B], hat: 'cap', specs: 1, umbrella: 0, satchel: 1, tache: 0, grey: 0, scale: 1.1 }] },
  moti: { guest: 1, name: 'Motilal', seated: 0, look: ['merchant', { c: [0xf4c0a0, 0xfffaf0, 0x3a6ae0, B, 0xf0d060], hat: 'hair', tache: 1, belly: 0, specs: 0, cane: 1, shawl: 1, grey: 0 }] }, // a very good shawl
  baban: { guest: 1, name: 'Baban', seated: 0, look: ['boy', { c: [0xf4ecdc, 0xe4d8c0, 0x3a7a5a, D], hat: 'hair', scale: 1.04, head: 1.04, pose: 2 }] },
  shinde: { guest: 1, name: 'Constable Shinde', seated: 0, look: ['sepoy', { c: [0x2a3a7a, 0x2a3a7a, 0xf0c030, D], hat: 'turban', scale: 1.22 }] }, // blue, and a yellow turban: a Bombay constable
  mehta: { guest: 1, name: 'Kantilal Mehta', seated: 0, look: ['merchant', { c: [0xb8b098, 0xfffaf0, 0x6a2a30, B], hat: 'pagdi', specs: 1, belly: 0, tache: 1, grey: .6, cane: 0, shawl: 0, scale: 1.1 }] },
  gauri: { guest: 1, name: 'Gauri', seated: 0, look: ['girl', { c: [0x4a7ab8, 0xf0e4cc, 0xe08040, C], scale: .98 }] },
  savita: { guest: 1, name: 'Savita', seated: 0, look: ['woman', { c: [0xe8b0c0, 0x7a1a3a, 0xf0d060, B], veil: 1, scale: 1.1, pose: 2 }] },
  kamala: { guest: 1, name: 'Kamala', seated: 0, look: ['woman', { c: [0x18808a, 0xf0c040, 0xf0c040, D], veil: 0, scale: 1.16, pose: 1 }] },
  tram: { guest: 1, name: 'the conductor', seated: 0, look: ['sepoy', { c: [0x1f2a5a, 0x1f2a5a, 0xf0c040, B], grey: .4 }] },
  old: { guest: 1, name: '', seated: 1, look: ['plain', { c: [0xfaf5ea, 0xfaf5ea, 0x2f9a5a, C], hat: 'hair', grey: 1, shawl: 1, tache: 1 }] },
};
