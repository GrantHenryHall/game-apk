// who minds the shops of the other two streets. (stand-ins, until the story's own cast arrives)
const L = (kind, a, b, c, o = {}) => ({ look: [kind, { c: [a, b, c, 0xdfb08c], ...o }], seated: 0 });
export const CAST2 = {};
['edward', 'natak', 'hoarding', 'tache', 'magic', 'rockets', 'drums', 'akhara', 'bakery', 'harmonium', 'teeth', 'peep', 'locks', 'inlay', 'gems', 'stars', 'letters', 'things', 'sweets'].forEach((id, i) => { CAST2[id] = L(['merchant', 'muslim', 'plain', 'parsi'][i % 4], [0xf4ecd8, 0x3a6a5c, 0x8a3a2c, 0x3a4a6a][i % 4], 0xf0e4cc, [0xc82030, 0xf0a818, 0x1f7a6c][i % 3]); });
['costume', 'circus', 'well', 'quilts', 'school', 'clay', 'midwife', 'khadi'].forEach((id, i) => { CAST2[id] = L('woman', [0xc83a5c, 0x1f7a6c, 0xe0a030, 0x3a4a8a][i % 4], [0xf0a818, 0xf4ecd8][i % 2], 0xf4c850); }); CAST2.tower = L('boy', 0xf4ecd8, 0xf0e4cc, 0xc82030);
