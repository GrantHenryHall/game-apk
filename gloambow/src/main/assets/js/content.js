'use strict';
// GLOAMBOW content: items, the shop, special rooms, people and what they say.
(function () {
  const G = window.G;

  // ---------------------------------------------------------------------------
  // ITEMS
  // ---------------------------------------------------------------------------
  G.ITEMS = {
    BOW: { name: 'THE GLOAMBOW', icon: 'bow', desc: 'A BLACK BOW THAT HUMS WITH A HUNGRY FLAME. ITS ARROWS NEVER RUN OUT.' },
    LANTERN: { name: 'GRAVE LANTERN', icon: 'lantern', desc: 'A LIGHT FOR THE DARK PLACES BELOW. THE OSSUARY CRYPT WILL OPEN TO YOU NOW.' },
    CLOAK: { name: 'SHADOW CLOAK', icon: 'cloak', desc: 'DASH THROUGH THE AIR WITH THE DASH BUTTON. CROSS CHASMS AND SLIP PAST HARM.' },
    FIRE: { name: 'PYRE QUIVER', icon: 'fire', desc: 'FIRE ARROWS. SWAP TO THEM WITH THE SWAP BUTTON. THEY BURN THORNS AND WEBS AND LIGHT BRAZIERS.' },
    FROST: { name: 'RIME QUIVER', icon: 'frost', desc: 'FROST ARROWS FREEZE WATER INTO ICE AS THEY FLY, AND COOL LAVA INTO STONE. FOR A WHILE.' },
    EYE: { name: "SEER'S EYE", icon: 'eye', desc: 'FALSE WALLS SHIMMER AND LET YOU THROUGH. GHOSTS CAN NO LONGER HIDE FROM YOUR ARROWS.' },
    KEEN: { name: 'KEEN HEADS', icon: 'keen', desc: 'YOUR ARROWS STRIKE HARDER.' },
    BARB: { name: 'BARBED HEADS', icon: 'barb', desc: 'YOUR ARROWS STRIKE HARDER STILL.' },
    SWIFT: { name: 'SWIFT STRING', icon: 'swift', desc: 'DRAW AND LOOSE FASTER. A FULL DRAW COMES QUICKER TOO.' },
    SPLIT: { name: 'SPLITTING FLETCH', icon: 'split', desc: 'EVERY ARROW SPLITS INTO THREE.' },
    HEART: { name: 'HEART VESSEL', icon: 'heart', desc: 'ONE MORE HEART TO LOSE.' },
    EMBER: { name: 'EMBER SHARD', icon: 'ember', desc: 'YOUR FLAME BURNS TEN SECONDS LONGER BEFORE IT GUTTERS.' },
    SIGIL: { name: 'DUSK SIGIL', icon: 'sigil', desc: 'A SHARD OF THE STOLEN SUN. THE BLACK WELL IN CINDERHOLLOW HUNGERS FOR EIGHT.' },
    LOCKET: { name: 'TARNISHED LOCKET', icon: 'locket', desc: "SOMEONE'S PORTRAIT, GONE GREEN WITH BOG. A WIDOW IN CINDERHOLLOW LOST ONE." },
    DOLL: { name: 'ONE-EYED DOLL', icon: 'doll', desc: 'A RAG DOLL WITH ONE BUTTON EYE. SHE APPEARS TO BE WINKING.' },
    BOTTLE: { name: 'BRINE-RUM', icon: 'bottle', desc: 'A BOTTLE OF SOMETHING SAILORS WOULD DIE FOR. OR ALREADY HAVE.' },
    PAGE: { name: 'PAGE OF DAWNS', icon: 'page', desc: 'A TORN PAGE, CHEWED AT ONE CORNER. THE ARCHIVIST WILL WANT IT.' },
    BELL: { name: 'SILVER BELL', icon: 'bell', desc: 'A SMALL BELL STOLEN FROM THE CATHEDRAL. IT STILL RINGS TRUE.' },
    SOULS: { name: 'SOULS', icon: 'soul', desc: '' },
  };

  G.SHOP = [
    { id: 'KEEN', price: 120 },
    { id: 'SWIFT', price: 150 },
    { id: 'EMBER', price: 100, flag: 'shop_ember' },
    { id: 'HEART', price: 200, flag: 'shop_heart' },
    { id: 'SPLIT', price: 260 },
    { id: 'BARB', price: 400, needs: 'KEEN' },
  ];

  // ---------------------------------------------------------------------------
  // LAYOUTS for hand-made rooms.  # wall, T wall2, . floor, , decor, ; decor2,
  // ~ water, _ pit, % lava, * thorns, x cracked, f fence, s shallow, = bridge
  // ---------------------------------------------------------------------------
  const L_START = [
    '########....########',
    '#.T..T.......#####.#',
    '#............#,,,#.#',
    '#.T..T.......#,,,#.#',
    '#.............,,,..#',
    '...................#',
    '..........;........#',
    '...................#',
    '#.T..T......T..T...#',
    '#..................#',
    '#.T..T......T..T...#',
    '#..................#',
    '########....########',
  ];
  const L_SQUARE = [
    '####################',
    '#.####........####.#',
    '#.####........####.#',
    '#.##,#........#,##.#',
    '#..................#',
    '....................',
    '....................',
    '....................',
    '#..................#',
    '#.####........####.#',
    '#.####...T....####.#',
    '#.................,#',
    '########....########',
  ];
  const L_THRONE = [
    '########....########',
    '#__________________#',
    '#_.T............T._#',
    '#_................_#',
    '#_..T..........T.._#',
    '#_................_#',
    '#_................_#',
    '#_................_#',
    '#_..T..........T.._#',
    '#_................_#',
    '#_.T............T._#',
    '#__________________#',
    '####################',
  ];
  const L_WELL_BELOW = [
    '####################',
    '#______......______#',
    '#_T..............T_#',
    '#_................_#',
    '#..................#',
    '....................',
    '#..................#',
    '#........;.........#',
    '#_................_#',
    '#_T..............T_#',
    '#_......____......_#',
    '#______......______#',
    '########....########',
  ];

  // ---------------------------------------------------------------------------
  // ROOMS: special content per screen
  //   shrine: name | boss: id (leaf room, one way in) | npcs | chests | eyes | braziers
  //   cache types: crack fire frost lava dash eye switch braziers free
  // ---------------------------------------------------------------------------
  const R = (G.ROOMS = {});

  // CINDERHOLLOW --------------------------------------------------------------
  R['7,6'] = { layout: L_START, shrine: 'THE ASHEN GRAVE', shrineAt: [15, 2], noFoes: true, start: true, wall2: 'tomb', decor2: 'opengrave',
    npcs: [{ id: 'wendel', tx: 6, ty: 6 }], item: { item: 'BOW', tx: 10, ty: 4 } };
  R['7,5'] = { layout: L_SQUARE, noFoes: true,
    npcs: [{ id: 'elder', tx: 6, ty: 6 }, { id: 'widow', tx: 13, ty: 6 }],
    sign: { tx: 11, ty: 4, text: 'THE BLACK WELL.\nFEED IT EIGHT DUSK SIGILS AND IT WILL LET YOU DOWN.' } };
  R['6,5'] = { noFoes: true, npcs: [{ id: 'ossian', tx: 12, ty: 4 }] };
  R['8,5'] = { npcs: [{ id: 'pim', tx: 6, ty: 4 }], noFoes: true,
    chests: [{ id: 'v_crack', item: 'SOULS:20', cache: 'crack' }],
    sign: { tx: 13, ty: 8, text: 'HOLD THE SHOOT BUTTON TO DRAW DEEP. A FULL DRAW PIERCES FOES AND BREAKS CRACKED STONE.' } };
  R['6,6'] = { npcs: [{ id: 'fisher', tx: 12, ty: 4 }], foes: ['rat'], foeCount: 2,
    chests: [{ id: 'v_eye', item: 'SOULS:15', cache: 'switch' }], eyes: { n: 1, timed: 0 } };

  // MORROW YARD ------------------------------------------------------------------
  R['6,4'] = { sign: { tx: 7, ty: 9, text: 'MORROW YARD.\nTHE DEAD HERE ARE RESTLESS. KEEP MOVING.' }, foeCount: 2 };
  R['7,4'] = { npcs: [{ id: 'crane' }], chests: [{ id: 'y_ember_eye', item: 'SOULS:40', cache: 'eye' }], noFoes: true };
  R['8,4'] = { chests: [{ id: 'y_heart', item: 'HEART', cache: 'dash' }] };
  R['6,3'] = { shrine: 'MORROW ALTAR', npcs: [{ id: 'nell' }], noFoes: true };
  R['7,3'] = { foeCount: 3 };
  R['8,3'] = { chests: [{ id: 'y_lantern', item: 'LANTERN', cache: 'switch' }], eyes: { n: 3, timed: 9 }, foeCount: 2,
    sign: { tx: 4, ty: 9, text: 'THE GRAVEDIGGER\'S LANTERN, LOCKED AWAY. THREE STONE EYES KEEP IT. THEY BLINK IF YOU DAWDLE.' } };
  R['6,2'] = { sign: { tx: 12, ty: 9, text: 'MORROWGARD KEEP, WEST.\nBARRED BY THORNS SINCE THE SIEGE. THORNS FEAR FIRE.' } };
  R['7,2'] = { chests: [{ id: 'y_crack', item: 'SOULS:25', cache: 'crack' }] };
  R['8,2'] = { npcs: [{ id: 'edda', tx: 12, ty: 3 }], noFoes: true };

  // THE OSSUARY -------------------------------------------------------------------
  R['21,0'] = { shrine: 'OSSUARY STAIR', noFoes: true };
  R['20,0'] = { npcs: [{ id: 'yorrel' }], noFoes: true, chests: [{ id: 'o_souls', item: 'SOULS:30', cache: 'free' }] };
  R['22,0'] = { chests: [{ id: 'o_switch', item: 'SOULS:40', cache: 'switch' }], eyes: { n: 2, timed: 0 } };
  R['20,1'] = { chests: [{ id: 'o_crack', item: 'SOULS:30', cache: 'crack' }] };
  R['21,2'] = { chests: [{ id: 'o_ember', item: 'EMBER', cache: 'fire' }] };
  R['22,2'] = { sign: { tx: 9, ty: 9, text: 'HERE LIE THE MONKS OF MORROW. THEY PRAYED A HUNDRED YEARS FOR THE DAWN. IT DID NOT COME. THEY ARE STILL PRAYING.' } };
  R['23,2'] = { boss: 'abbot', from: 'N', entryGate: 'switch', gateEyes: { n: 3, timed: 6 } };

  // GALLOWMERE WOOD ------------------------------------------------------------------
  R['5,5'] = { sign: { tx: 13, ty: 3, text: 'GALLOWMERE.\nTHE TREES REMEMBER EVERY ROPE.' }, foeCount: 2 };
  R['4,6'] = { shrine: "HANGMAN'S REST", npcs: [{ id: 'dangle' }], noFoes: true };
  R['4,5'] = { sign: { tx: 9, ty: 9, text: 'THE DEEPS LIE PAST THE RIFT.\nONLY SHADOWS CROSS.' } };
  R['4,4'] = { chests: [{ id: 'g_crack', item: 'SOULS:30', cache: 'crack' }] };
  R['5,6'] = { chests: [{ id: 'g_ember', item: 'EMBER', cache: 'dash' }] };
  R['3,4'] = { chests: [{ id: 'g_heart', item: 'HEART', cache: 'fire' }] };
  R['3,6'] = { chests: [{ id: 'g_free', item: 'SOULS:25', cache: 'free' }] };
  R['2,4'] = { npcs: [{ id: 'woodghost' }], noFoes: true };

  // HAGWOOD ---------------------------------------------------------------------------
  R['1,5'] = { shrine: "HAG'S HEARTH", npcs: [{ id: 'murrow' }], noFoes: true };
  R['0,4'] = { boss: 'pyre', from: 'S' };
  R['0,5'] = { doorGuard: 'fire' };
  R['1,4'] = { chests: [{ id: 'h_frost', item: 'SOULS:50', cache: 'frost' }] };
  R['2,5'] = { npcs: [{ id: 'gorrible' }], noFoes: true };
  R['1,6'] = { chests: [{ id: 'h_crack', item: 'SOULS:35', cache: 'crack' }] };

  // MORROWGARD KEEP ---------------------------------------------------------------------
  R['3,3'] = { shrine: 'KEEP GATE', npcs: [{ id: 'aldous' }], noFoes: true };
  R['3,1'] = { boss: 'marshal', from: 'S' };
  R['2,2'] = { chests: [{ id: 'k_brz', item: 'SOULS:60', cache: 'braziers' }], braziers: { n: 2 } };
  R['3,2'] = { npcs: [{ id: 'ossian' }], noFoes: true };
  R['4,3'] = { chests: [{ id: 'k_crack', item: 'SOULS:40', cache: 'crack' }] };
  R['5,2'] = { sign: { tx: 13, ty: 9, text: 'MORROWGARD KEEP.\nIT FELL. IT IS STILL FALLING, SLOWLY.' } };

  // CATHEDRAL OF THE RED SAINT --------------------------------------------------------------
  R['4,1'] = { npcs: [{ id: 'tolle' }], noFoes: true };
  R['6,1'] = { shrine: 'RED NAVE', noFoes: true };
  R['5,1'] = { sign: { tx: 4, ty: 9, text: 'SHE BLED FOR US.\nNOW WE BLEED FOR HER.' } };
  R['5,0'] = { boss: 'saint', from: 'S', entryGate: 'switch', gateEyes: { n: 4, timed: 5 } };
  R['4,0'] = { chests: [{ id: 'c_eye', item: 'SOULS:60', cache: 'eye' }] };
  R['6,0'] = { chests: [{ id: 'c_ember', item: 'EMBER', cache: 'switch' }], eyes: { n: 3, timed: 4 } };

  // STORMCRAG PEAKS ---------------------------------------------------------------------------
  R['10,3'] = { shrine: 'CRAG SHRINE', npcs: [{ id: 'wyle' }], noFoes: true };
  R['9,1'] = { boss: 'roc', from: 'S' };
  R['11,2'] = { chests: [{ id: 's_dash', item: 'SOULS:45', cache: 'dash' }] };
  R['9,3'] = { chests: [{ id: 's_crack', item: 'SOULS:35', cache: 'crack' }] };
  R['9,4'] = { chests: [{ id: 's_eye', item: 'SOULS:50', cache: 'eye' }] };

  // RIMEFALL ---------------------------------------------------------------------------------
  R['11,1'] = { shrine: 'FROSTLIGHT', npcs: [{ id: 'hoarfrost' }], noFoes: true };
  R['13,2'] = { boss: 'wyrm', from: 'N' };
  R['12,0'] = { chests: [{ id: 'r_bell', item: 'BELL', cache: 'crack' }] };
  R['10,0'] = { chests: [{ id: 'r_heart', item: 'HEART', cache: 'fire' }] };
  R['13,1'] = { chests: [{ id: 'r_switch', item: 'SOULS:45', cache: 'switch' }], eyes: { n: 2, timed: 0 } };
  R['11,0'] = { sign: { tx: 9, ty: 9, text: 'HERE THE WYRM SLEPT A THOUSAND YEARS. THEN SOMEONE RANG A BELL.' } };

  // FIELD OF BROKEN BANNERS -------------------------------------------------------------------------
  R['9,5'] = { sign: { tx: 4, ty: 3, text: 'HERE TWO KINGS FOUGHT FOR A CROWN NEITHER LIVED TO WEAR.' }, foeCount: 2 };
  R['9,6'] = { shrine: 'BANNER CAIRN', npcs: [{ id: 'brin' }], noFoes: true };
  R['9,7'] = { boss: 'wight', from: 'N' };
  R['8,6'] = { chests: [{ id: 'f_free', item: 'SOULS:20', cache: 'free' }] };
  R['10,6'] = { chests: [{ id: 'f_crack', item: 'SOULS:40', cache: 'crack' }] };

  // ROTGATE ----------------------------------------------------------------------------------------
  R['11,5'] = { npcs: [{ id: 'vesalt' }], noFoes: true };
  R['12,6'] = { shrine: 'PLAGUE CHAPEL', noFoes: true };
  R['11,6'] = { npcs: [{ id: 'ossian' }], noFoes: true };
  R['13,7'] = { boss: 'ratking', from: 'W' };
  R['12,7'] = { chests: [{ id: 't_doll', item: 'DOLL', cache: 'switch' }], eyes: { n: 3, timed: 0 } };
  R['13,6'] = { chests: [{ id: 't_frost', item: 'SOULS:50', cache: 'frost' }] };
  R['11,7'] = { npcs: [{ id: 'annie' }], noFoes: true };

  // BRIARGARDEN ------------------------------------------------------------------------------------
  R['13,4'] = { shrine: 'ROSE ALTAR', npcs: [{ id: 'hesper' }], noFoes: true };
  R['14,3'] = { boss: 'thorn', from: 'S' };
  R['13,3'] = { chests: [{ id: 'b_fire', item: 'SOULS:50', cache: 'fire' }] };
  R['14,4'] = { chests: [{ id: 'b_heart', item: 'HEART', cache: 'eye' }] };
  R['13,5'] = { chests: [{ id: 'b_brz', item: 'SOULS:60', cache: 'braziers' }], braziers: { n: 3 } };

  // MIREFEN -----------------------------------------------------------------------------------------
  R['7,7'] = { sign: { tx: 13, ty: 3, text: 'MIREFEN.\nWHAT SINKS HERE, STAYS HERE.' }, foeCount: 2 };
  R['6,8'] = { shrine: 'MIRE LANTERN', npcs: [{ id: 'nettle' }], noFoes: true };
  R['8,7'] = { boss: 'mire', from: 'W' };
  R['5,7'] = { chests: [{ id: 'm_locket', item: 'LOCKET', cache: 'crack' }] };
  R['7,8'] = { chests: [{ id: 'm_ember', item: 'EMBER', cache: 'frost' }] };
  R['6,7'] = { chests: [{ id: 'm_free', item: 'SOULS:20', cache: 'free' }] };

  // LAKE VESPER AND THE ISLES ---------------------------------------------------------------------------
  R['4,9'] = { shrine: 'VESPER PIER', npcs: [{ id: 'charrow' }], noFoes: true };
  R['3,8'] = { chests: [{ id: 'l_heart', item: 'HEART', cache: 'frost' }] };
  R['5,9'] = { chests: [{ id: 'l_dash', item: 'SOULS:40', cache: 'dash' }] };
  R['1,9'] = { shrine: 'ISLE OF BELLS', npcs: [{ id: 'priest' }], noFoes: true };
  R['2,9'] = { chests: [{ id: 'i_free', item: 'SOULS:60', cache: 'free' }] };
  R['1,8'] = { chests: [{ id: 'i_eye', item: 'SOULS:70', cache: 'eye' }] };

  // WRECKER'S COAST AND THE DROWNED REACH ------------------------------------------------------------------
  R['4,10'] = { shrine: 'WRECKLIGHT', npcs: [{ id: 'fenna' }], noFoes: true };
  R['9,10'] = { boss: 'captain', from: 'W' };
  R['5,11'] = { chests: [{ id: 'x_bottle', item: 'BOTTLE', cache: 'crack' }] };
  R['8,10'] = { chests: [{ id: 'x_switch', item: 'SOULS:45', cache: 'switch' }], eyes: { n: 2, timed: 3 } };
  R['4,11'] = { chests: [{ id: 'x_dash', item: 'SOULS:45', cache: 'dash' }] };
  R['6,11'] = { npcs: [{ id: 'barnacle' }], noFoes: true };
  R['1,10'] = { chests: [{ id: 'xr_free', item: 'SOULS:40', cache: 'free' }] };
  R['2,11'] = { chests: [{ id: 'xr_eye', item: 'SOULS:80', cache: 'eye' }] };
  R['3,11'] = { chests: [{ id: 'xr_ember', item: 'EMBER', cache: 'free' }],
    sign: { tx: 14, ty: 3, text: 'THE SEA GIVES BACK WHAT IT TAKES. EVENTUALLY. IN PIECES.' } };

  // THE CINDER WASTES ------------------------------------------------------------------------------------
  R['10,9'] = { shrine: 'BONE OASIS', npcs: [{ id: 'sabbra' }], noFoes: true };
  R['11,9'] = { doorGuard: 'lava' };
  R['12,8'] = { chests: [{ id: 'w_lava', item: 'SOULS:60', cache: 'lava' }] };
  R['11,8'] = { chests: [{ id: 'w_ember', item: 'EMBER', cache: 'crack' }] };
  R['8,9'] = { sign: { tx: 9, ty: 9, text: "THE WORMS SLEEP BENEATH. WALK SOFTLY.\nOR DON'T. THEY'RE ALREADY AWAKE." } };
  R['10,10'] = { npcs: [{ id: 'oldbone' }], noFoes: true };
  R['11,10'] = { chests: [{ id: 'w_eye', item: 'SOULS:70', cache: 'eye' }] };

  // THE EMBER DEEP ---------------------------------------------------------------------------------------
  R['24,0'] = { shrine: 'EMBER GATE', noFoes: true };
  R['25,0'] = { npcs: [{ id: 'ulf' }], noFoes: true };
  R['27,1'] = { boss: 'colossus', from: 'W' };
  R['26,0'] = { chests: [{ id: 'e_lava', item: 'SOULS:70', cache: 'lava' }] };
  R['25,2'] = { chests: [{ id: 'e_switch', item: 'SOULS:60', cache: 'switch' }], eyes: { n: 3, timed: 4 } };

  // GLOOMDELVE MINES --------------------------------------------------------------------------------------
  R['28,0'] = { shrine: "DELVER'S LAMP", noFoes: true };
  R['29,0'] = { npcs: [{ id: 'rook' }], noFoes: true };
  R['32,1'] = { boss: 'delver', from: 'W' };
  R['30,0'] = { chests: [{ id: 'd_heart', item: 'HEART', cache: 'crack' }] };
  R['31,1'] = { chests: [{ id: 'd_dash', item: 'SOULS:50', cache: 'dash' }] };
  R['29,2'] = { chests: [{ id: 'd_brz', item: 'SOULS:60', cache: 'braziers' }], braziers: { n: 2 } };

  // SILKHOLLOW --------------------------------------------------------------------------------------------
  R['20,4'] = { shrine: 'SILK SHRINE', noFoes: true };
  R['23,5'] = { boss: 'brood', from: 'W' };
  R['21,4'] = { chests: [{ id: 'n_page', item: 'PAGE', cache: 'fire' }] };
  R['22,6'] = { chests: [{ id: 'n_switch', item: 'SOULS:50', cache: 'switch' }], eyes: { n: 2, timed: 0 } };
  R['21,6'] = { chests: [{ id: 'n_eye', item: 'SOULS:70', cache: 'eye' }] };
  R['22,4'] = { npcs: [{ id: 'wrapt' }], noFoes: true };

  // THE WHISPERING ARCHIVE ------------------------------------------------------------------------------------
  R['25,4'] = { shrine: 'READING ROOM', npcs: [{ id: 'quill' }], noFoes: true };
  R['24,6'] = { boss: 'tome', from: 'E', entryGate: 'switch', gateEyes: { n: 3, timed: 5 } };
  R['24,4'] = { chests: [{ id: 'a_ember', item: 'EMBER', cache: 'braziers' }], braziers: { n: 2 } };
  R['26,6'] = { chests: [{ id: 'a_crack', item: 'SOULS:50', cache: 'crack' }] };
  R['25,6'] = { sign: { tx: 4, ty: 3, text: 'FROM THE BOOK OF DAWNS: THE KING DID NOT STEAL THE SUN. HE WAS HUNGRY, AND IT WAS THERE.' } };

  // THE HOLLOW THRONE -------------------------------------------------------------------------------------------
  R['29,4'] = { layout: L_WELL_BELOW, shrine: 'THE LAST LIGHT', shrineAt: [9, 7], noFoes: true, decor2: 'runes',
    sign: { tx: 13, ty: 4, text: "THE WAY DOWN ASKS FOR EVERY GIFT: THE SHADOW'S STEP, THE PYRE, THE RIME, AND THE SEER'S SIGHT." } };
  R['30,7'] = { layout: L_THRONE, boss: 'king', from: 'N' };
  R['30,4'] = { chests: [{ id: 'z_free', item: 'SOULS:80', cache: 'free' }] };
  R['28,5'] = { chests: [{ id: 'z_eye', item: 'SOULS:90', cache: 'eye' }] };
  R['29,6'] = { npcs: [{ id: 'lastknight' }], noFoes: true };
  // the descent uses every gift: explicit inner gates
  G.ZONES.Z.edgeList = [
    ['29,4', 'W', null], ['29,4', 'E', null], ['29,4', 'S', 'dash'],
    ['29,5', 'W', null],
    ['29,5', 'E', 'fire'], ['30,5', 'N', null], ['30,5', 'E', 'frost'],
    ['31,5', 'S', 'eye'], ['31,6', 'W', null], ['30,6', 'W', null],
  ];

  // ---------------------------------------------------------------------------
  // PEOPLE. talk() returns pages; it may change the save as a side effect.
  // ---------------------------------------------------------------------------
  const give = (item, n) => G.giveItem(item, n);
  const take = (item) => { delete G.save.items[item]; G.save.given[item] = true; };
  const rot = (id, lines) => { const k = 'talk_' + id; const n = (G.save.flags[k] || 0); G.save.flags[k] = n + 1; return lines[n % lines.length]; };
  const quest = (id, item, ask, thanks, after, reward) => function () {
    if (G.save.given[item]) return after;
    if (G.has(item)) { take(item); setTimeout(() => reward(), 0); return thanks; }
    return ask;
  };

  G.NPCS = {
    wendel: { name: 'WENDEL, SEXTON', spr: 'sexton', talk() {
      if (!G.has('BOW')) return ["OH. YOU'RE UP.", 'MOST FOLK STAY WHERE I PUT THEM. GOOD MANNERS, THAT.', "THAT BOW BY YOUR GRAVE WASN'T THERE WHEN I BURIED YOU. NOT MINE. TAKE IT, IF YOU LIKE."];
      if (!G.flag('wendel2')) { G.setFlag('wendel2'); return ['THE BOW HAS ITS HOOKS IN YOU NOW. I CAN SEE THE FLAME IN YOUR CHEST.', "WHEN IT GUTTERS OUT, YOU'LL WAKE AT THE LAST SHRINE YOU LIT.", "I'D KNOW. I'VE BURIED YOU THREE TIMES THIS WEEK."]; }
      return rot('wendel', [["THE WELL IN THE SQUARE HUNGERS FOR SIGILS. EIGHT, THE ELDER SAYS. THE ELDER SAYS A LOT."], ['BRING THE DAWN BACK, WOULD YOU? MY TOMATOES ARE IN A STATE.'], ['TOUCH A SHRINE AND YOUR FLAME BURNS FULL AGAIN. REST AT A LIT ONE AND IT WILL CARRY YOU TO ANY OTHER.']]);
    } },
    elder: { name: 'THE ELDER', spr: 'elder', talk() {
      if (!G.flag('elder1')) { G.setFlag('elder1'); return ['A HUNDRED YEARS AGO THE LIGHTLESS KING SWALLOWED THE SUN.', 'HE SITS ON HIS HOLLOW THRONE BENEATH THIS VERY WELL. DIGESTING.', 'HIS HOUNDS AND HORRORS EACH HOLD A DUSK SIGIL. FEED EIGHT TO THE WELL AND IT WILL OPEN.', "WHAT HAPPENS AFTER THAT, I COULDN'T SAY. NOBODY'S COME BACK UP."]; }
      const n = G.save.sigils;
      if (n >= G.SIGILS_NEEDED) return ['THE WELL IS AWAKE. I CAN HEAR IT BREATHING.', 'GO ON, THEN. TAKE THE SUN BACK FROM HIM.'];
      return ['SIGILS: ' + n + ' OF ' + G.SIGILS_NEEDED + '.', rot('elder', ['THE WELL GROWS IMPATIENT. SO DO I.', 'NORTH, THE YARD AND ITS CRYPT. WEST, THE HANGING WOOD. EAST, THE OLD BATTLEFIELD. SOUTH, THE MIRE.', 'WHEREVER THE DARK IS THICKEST, A SIGIL WAITS.'])];
    } },
    widow: { name: 'WIDOW HESK', spr: 'widow', talk: quest('widow', 'LOCKET',
      ['MY HUSBAND WENT INTO MIREFEN TO FISH. THAT WAS FORTY YEARS AGO.', "I DON'T NEED HIM BACK. BUT HE HAD MY LOCKET IN HIS POCKET."],
      ['MY LOCKET! AND NOT EVEN TOO MUCH BOG IN IT.', 'TAKE THIS. MY HEART WAS IN IT ANYWAY.'],
      ['HE KEPT IT ALL THESE YEARS. THE FOOL. THE DEAR FOOL.'], () => give('HEART')) },
    ossian: { name: 'OSSIAN, PEDDLER', spr: 'merchant', shop: true, talk() {
      return [rot('ossian', ['SOULS FOR SALE? NO, NO. GOODS FOR SOULS. OSSIAN TRADES FAIR. MOSTLY.', 'BACK AGAIN! THE DEAD ARE MY BEST CUSTOMERS. THEY ALWAYS RETURN.', "OSSIAN HAS THREE SHOPS. OSSIAN IS IN ALL OF THEM. DON'T THINK ABOUT IT."])];
    } },
    pim: { name: 'PIM', spr: 'child', talk() { return rot('pim', [['MAMA SAYS IF YOU HOLD YOUR SHOT REAL LONG, IT GOES RIGHT THROUGH THINGS.', 'LIKE THAT CRACKED WALL. OR A SKELETON. OR TWO SKELETONS IN A ROW!'], ["I'M NOT SCARED OF THE DARK. THE DARK IS SCARED OF ME. THAT'S WHY IT STAYS OVER THERE."]]); } },
    fisher: { name: 'OLD GILL', spr: 'elder', talk() { return ['NOTHING BITES ANYMORE. NOT EVEN THE FISH.', "SEE THAT STONE EYE? SHOOT IT. THEY OPEN THINGS. DON'T ASK ME HOW. I'M A FISHERMAN."]; } },
    crane: { name: 'CRANE THE MOURNER', spr: 'widow', talk() { return rot('crane', [["I'VE MOURNED AT THIS GRAVE FOR FORTY YEARS.", "I DON'T REMEMBER WHO'S IN IT. BUT I'VE COME THIS FAR."], ['SOME GRAVES HERE HIDE MORE THAN BONES. FALSE STONES. ONLY A SEER COULD TELL.']]); } },
    nell: { name: 'LITTLE NELL', spr: 'ghostchild', talk: quest('nell', 'DOLL',
      ['I LOST MY DOLLY WHEN WE RAN FROM ROTGATE.', 'SHE HAS BUTTON EYES. ONE BUTTON. SHE WAS ALWAYS WINKING.'],
      ['MISS WINKS!! YOU FOUND HER!', "HERE. I FOUND THIS IN MY GRAVE. IT'S WARM."],
      ['MISS WINKS SAYS THANK YOU. SHE SAYS IT WITH HER EYE.'], () => give('EMBER')) },
    edda: { name: 'EDDA, WHO FELL', spr: 'ghost', talk() { return ['THE RIFT TO STORMCRAG IS ONLY A LITTLE WIDE.', 'I ALMOST MADE IT.', 'IF YOU COULD DASH THROUGH THE AIR, YOU MIGHT DO BETTER. AIM FOR THE FAR SIDE. I AIMED FOR THE BOTTOM.']; } },
    yorrel: { name: 'YORREL', spr: 'skullpike', talk() { return rot('yorrel', [["DON'T MIND ME. I'M JUST HANGING AROUND.", 'THE ABBOT IS FURTHER DOWN. HE RAISES THE DEAD. TERRIBLE FOR MORALE. GREAT FOR ATTENDANCE.'], ['HIS DOOR HAS THREE EYES. SHOOT THEM QUICK, BEFORE THEY BLINK SHUT.']]); } },
    dangle: { name: 'DANGLING TOM', spr: 'hanged', talk() { return ["OH, HELLO. DON'T MIND THE ROPE. IT'S MOSTLY DECORATIVE NOW.", 'THEY HANGED ME FOR STEALING A LOAF. THE LOAF GOT OFF.', 'THE DEEPS ARE WEST, PAST THE RIFT. THE HAG LIVES BEYOND. TWO HAGS, ACTUALLY. ONE NICE.']; } },
    woodghost: { name: 'THE WOODCUTTER', spr: 'ghost', talk() { return ['I CUT DOWN EVERY TREE IN GALLOWMERE ONCE. THEY GREW BACK DEAD.', 'NOW I HAUNT THEM. SEEMS FAIR.']; } },
    murrow: { name: 'MOTHER MURROW', spr: 'witch', talk() {
      if (G.has('FIRE')) return ['YOU KILLED MY SISTER! OH, THANK YOU. SHE WAS AWFUL AT PARTIES.', 'THE SPIDERS HAVE WEBBED UP THE CAVE TO SILKHOLLOW. BURN THEIR NONSENSE.'];
      return ['A VISITOR! AND A CURSED ONE. HOW DELIGHTFUL.', 'MY SISTER, THE PYRE WITCH, SQUATS NORTH OF HERE. SHE BURNED MY GARDEN, MY HOUSE, AND MY OTHER SISTER.', 'KILL HER AND HER QUIVER IS YOURS. FIRE ARROWS BURN WEBS AND THORNS.'];
    } },
    gorrible: { name: 'PRINCE GORRIBLE', spr: 'frog', talk() { return ["KISS ME AND I'LL TURN INTO A PRINCE.", "A DEAD ONE. IT'S THAT SORT OF WOOD."]; } },
    aldous: { name: 'SER ALDOUS', spr: 'knight', talk() { return ['WHO GOES THERE? I CANNOT SEE YOU. I CANNOT SEE ANYTHING.', "THE MARSHAL STILL RIDES THE NORTH WALL. HIS HEAD ROLLED OFF IN THE SIEGE. HE DIDN'T NOTICE.", "THE ARCHIVE BELOW HOLDS THE SEER'S EYE. WITH IT, FALSE WALLS ARE NO WALLS AT ALL. THE CATHEDRAL HIDES BEHIND ONE."]; } },
    tolle: { name: 'BROTHER TOLLE', spr: 'monk', talk: quest('tolle', 'BELL',
      ["OUR CATHEDRAL'S SILVER BELL WAS CARRIED OFF TO RIMEFALL BY THE WYRM'S FOOLS.", 'A SILENT CHURCH IS A SAD THING. A SILENT MONK IS QUITE USUAL.'],
      ['THE SILVER BELL! LISTEN... DING.', "TAKE THIS EMBER, FRIEND. MAY YOUR FLAME OUTLAST OUR SAINT'S PATIENCE."],
      ['DING. DING. I COULD DO THIS ALL DAY. I WILL, IN FACT.'], () => give('EMBER')) },
    wyle: { name: 'OLD WYLE', spr: 'elder', talk() { return ['HARPIES NEST IN THESE CRAGS. THEIR QUEEN IS A ROC THE SIZE OF A BARN.', "THE MINES BELOW ARE DARKER THAN A BAT'S ARMPIT. BRING A LANTERN. AND A NOSE PLUG."]; } },
    hoarfrost: { name: 'SER HOARFROST', spr: 'frozen', talk() { return ["DON'T MIND ME. I'M JUST CHILLING.", "I'VE BEEN FROZEN TO THIS SPOT NINE WINTERS. THE WYRM BREATHED ON ME.", 'FROST ARROWS COULD FREEZE THE BLACK LAKE. OR COOL THE LAVA OF THE EMBER DEEP. TAKE THEM FROM THE WYRM, SOUTH-EAST.']; } },
    brin: { name: 'CORPORAL BRIN', spr: 'soldier', talk() { return ['I RAN FROM THIS BATTLE. EVERYONE WHO STAYED IS STILL HERE.', "THE WIGHT WHO LEADS THEM HOLDS A SIGIL. ONLY THING ON THIS FIELD WORTH TAKING.", 'THE ROTGATE IS SHUT. TWO STONE EYES ON ITS WALL, EAST OF HERE. SHOOT THEM BOTH.']; } },
    vesalt: { name: 'DOCTOR VESALT', spr: 'doctor', talk() { return ['WELCOME TO ROTGATE. PLEASE DO NOT TOUCH ANYTHING. OR ANYONE.', 'THE RAT KING HOLDS COURT TO THE SOUTH-EAST. HE IS TWELVE RATS IN A CROWN. THE CROWN IS ALSO A RAT.']; } },
    annie: { name: 'ASH-ANNIE', spr: 'widow', talk() { return ["SPARE A SOUL? NO? THEN I'LL SPARE YOU A TIP.", 'THORNS BLOCK THE ROAD NORTH TO THE BRIARGARDEN. THORNS FEAR FIRE. SO DOES ANNIE.', 'AND LITTLE NELL OF MORROW YARD LOST HER DOLL HERE. SOMEWHERE BEHIND THREE STONE EYES.']; } },
    hesper: { name: 'HESPER', spr: 'ghost', talk() { return ['THE QUEEN OF THORNS WAS A ROSE ONCE. THE PRETTIEST IN THE GARDEN.', 'THEN THE SUN WENT OUT, AND SHE LEARNED TO DRINK OTHER THINGS.']; } },
    nettle: { name: 'OLD NETTLE', spr: 'ghost', talk() { return ['LOOKING FOR SOMETHING? EVERYONE IN MIREFEN IS. MOSTLY THEIR LEGS.', 'A FISHERMAN SANK BY THE WEST REEDS. HE HAD SOMETHING SHINY. BEHIND A CRACKED STONE, LAST I SAW.']; } },
    charrow: { name: 'CHARROW, FERRYMAN', spr: 'ferryman', talk() { return ['THERE IS NO BOAT. THERE WAS NEVER A BOAT. PEOPLE JUST BELIEVED.', 'FREEZE THE WATER, IF YOU CAN. THE ISLES ARE WEST. THE DEAD THERE RING BELLS FOR NOBODY.']; } },
    priest: { name: 'THE DROWNED PRIEST', spr: 'monk', talk() { return ['WE RING THE BELLS FOR SHIPS THAT NEVER COME.', 'IT IS SOMETHING TO DO.']; } },
    fenna: { name: 'FENNA, KEEPER', spr: 'widow', talk() { return ["MY LIGHT WENT OUT WHEN THE SUN DID. SHIPS STILL COME. THEY JUST DON'T STOP.", "THE CAPTAIN OF THE GALLOWS GALLEON WALKS THE EAST SHORE. HE SANK WITH HIS SHIP AND STILL WON'T ADMIT IT."]; } },
    barnacle: { name: 'MISTER BARNACLE', spr: 'sailor', talk: quest('barnacle', 'BOTTLE',
      ["ARR. I'D KILL FOR A DRINK. WELL. I'D DIE FOR ONE. HAVE DONE, IN FACT.", "THERE'S A BOTTLE OF BRINE-RUM ON THIS COAST. BEHIND CRACKED STONE, WEST OF ME."],
      ["THAT'S THE STUFF! GLUG. GLUG. GLUG.", "IT'S ALL RUNNING OUT BETWEEN MY RIBS. WORTH IT. HERE, HAVE MY SAVINGS."],
      ['STILL TASTING IT. FORTY YEARS DRY AND THIS IS WHAT I WAS MISSING.'], () => give('SOULS', 100)) },
    sabbra: { name: 'SABBRA', spr: 'nomad', talk() { return ['THE EMBER DEEP SLEEPS INSIDE THE BLACK MOUNTAIN, EAST. LAVA RINGS ITS MOUTH.', 'FROST COOLS FIRE. EVERY CHILD KNOWS THIS. ALSO EVERY CORPSE.']; } },
    oldbone: { name: 'THE OLD BONE', spr: 'giantskull', talk() { return ['I WAS A GIANT ONCE. NOW I AM A LANDMARK.', "PEOPLE GIVE DIRECTIONS BY ME. 'LEFT AT THE SKULL.' I'VE NEVER FELT SO USEFUL."]; } },
    ulf: { name: 'HAMMERHAND ULF', spr: 'smith', talk() { return ['THE COLOSSUS WAS MY FINEST WORK. I GAVE IT A FORGE FOR A HEART.', 'I DID NOT GIVE IT A CONSCIENCE. RAN OUT OF IRON.']; } },
    rook: { name: 'DUSTY ROOK', spr: 'miner', talk() { return ['WE DUG TOO DEEP. EVERYONE SAYS THAT. BUT WE REALLY DID.', 'SOMETHING DOWN HERE DIGS BACK. WE CALLED IT THE DELVER. IT ATE THE FOREMAN. NOBODY WAS SAD.']; } },
    wrapt: { name: 'SIR WRAPT', spr: 'cocoon', talk() { return ['MMPH! MMMPH MMPH!', '(HE SEEMS TO BE SAYING THE BROODMOTHER IS SOUTH-EAST, AND COULD YOU SCRATCH HIS NOSE.)']; } },
    quill: { name: 'ARCHIVIST QUILL', spr: 'scholar', talk: quest('quill', 'PAGE',
      ['SHH! THIS IS A LIBRARY. EVEN THE GHOSTS WHISPER.', "A PAGE WAS TORN FROM THE BOOK OF DAWNS. SPIDERS TOOK IT TO SILKHOLLOW. THEY'RE TERRIBLE READERS."],
      ["THE MISSING PAGE! IT READS: 'THE SUN WILL RISE AGAIN WHEN THE KING IS...' AND THEN A SPIDER ATE THE REST.", "TAKE THIS. YOU'VE EARNED IT. QUIETLY."],
      ['SHH.'], () => give('HEART')) },
    lastknight: { name: 'THE LAST KNIGHT', spr: 'knight', talk() { return ['YOU CAME DOWN THE WELL. I CAME DOWN TOO, LONG AGO.', 'HE SITS SOUTH OF HERE. HE IS NOT A KING. HE IS A HUNGER WEARING A CROWN.', 'SHOOT TRUE, ARCHER. THE SUN IS STILL IN HIM.']; } },
  };

  G.INTRO = [
    'THE SUN WENT OUT A HUNDRED YEARS AGO.',
    'SINCE THEN THE WORLD HAS LIVED IN THE GLOAMING: NOT QUITE NIGHT, NEVER DAY.',
    'YOU DIED IN CINDERHOLLOW. THEY BURIED YOU BY THE CHAPEL.',
    'SOMETHING HAS DECIDED YOU ARE NOT FINISHED.',
  ];
})();
