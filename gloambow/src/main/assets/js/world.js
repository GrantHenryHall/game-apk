'use strict';
// GLOAMBOW world structure: the 21 settings (themes), zones, the screen grid,
// links between zones (with ability gates) and doors to the underground places.
(function () {
  const G = window.G;

  // ---------------------------------------------------------------------------
  // THEMES: palette [bg, dark, mid, light], generator style, tile art, foes, music
  // ---------------------------------------------------------------------------
  G.THEMES = {
    cinder: { pal: ['#0d0a0b', '#3b2622', '#d4743c', '#ecdcc4'], style: 'village', wall: 'ruin', wall2: 'stump', fence: 'fence', decor: ['ash', 'rubble'], foes: ['rat', 'crow'], music: 'cinder', parts: 'ash' },
    gallow: { pal: ['#090c0a', '#1f3024', '#79a25e', '#e0e4cf'], style: 'forest', wall: 'deadtree', wall2: 'gibbet', fence: 'fence', decor: ['grass', 'roots'], foes: ['crow', 'wolf', 'wraith'], music: 'gallow', parts: 'fireflies' },
    yard: { pal: ['#0a0b10', '#252d3e', '#8398be', '#e6e8ee'], style: 'graveyard', wall: 'yew', wall2: 'tomb', fence: 'ironfence', decor: ['grass', 'mound'], foes: ['ghoul', 'wraith', 'crow'], music: 'yard', parts: 'mist' },
    ossuary: { pal: ['#0c0a08', '#30281c', '#bca76c', '#eee4c6'], style: 'dungeon', wall: 'bonewall', wall2: 'skullpile', fence: 'coffin', decor: ['bones', 'cracks'], foes: ['skel', 'archer', 'rat'], music: 'ossuary', parts: 'dust' },
    mire: { pal: ['#0a0c06', '#2b3219', '#a6b63c', '#e6e9cd'], style: 'swamp', wall: 'deadtree', wall2: 'stump', fence: 'fence', decor: ['reeds', 'moss'], foes: ['wisp', 'leech', 'toad'], music: 'mire', parts: 'fireflies' },
    vesper: { pal: ['#06090c', '#15303a', '#43939f', '#d9e9e9'], style: 'lake', wall: 'willow', wall2: 'rock', fence: 'fence', decor: ['reeds', 'stones'], foes: ['drowned', 'eel', 'wisp'], music: 'vesper', parts: 'mist' },
    rime: { pal: ['#080b10', '#24384e', '#90d2f2', '#f3f8ff'], style: 'snow', wall: 'pine', wall2: 'icerock', fence: 'fence', decor: ['drift', 'stones'], foes: ['wolf', 'icewraith', 'harpy'], music: 'rime', parts: 'snow' },
    keep: { pal: ['#0b0910', '#2c233b', '#8f76c4', '#e7e1f1'], style: 'castle', wall: 'brick', wall2: 'pillar', fence: 'lowwall', decor: ['rubble', 'flag'], foes: ['knight', 'archer', 'gargoyle'], music: 'keep', parts: 'dust' },
    wastes: { pal: ['#0e0b08', '#3b3125', '#c8a67d', '#f0e7d7'], style: 'desert', wall: 'rock', wall2: 'ribs', fence: 'fence', decor: ['dune', 'skull'], foes: ['worm', 'crow', 'skel'], music: 'wastes', parts: 'ash' },
    ember: { pal: ['#0f0606', '#401611', '#ff5c2a', '#f7e1c9'], style: 'volcano', wall: 'basalt', wall2: 'obsidian', fence: 'lowwall', decor: ['cracks', 'embers'], foes: ['imp', 'slime'], music: 'ember', parts: 'embers' },
    saint: { pal: ['#0e0608', '#3c111a', '#d42a3e', '#f1ddd9'], style: 'cathedral', wall: 'stone', wall2: 'pillar', fence: 'pew', decor: ['carpet', 'candles'], foes: ['cultist', 'knight', 'gargoyle'], music: 'saint', parts: 'dust' },
    hag: { pal: ['#0b070e', '#2f1939', '#c45cd4', '#ede1f1'], style: 'hagwood', wall: 'twisttree', wall2: 'mushroom', fence: 'fence', decor: ['spores', 'moss'], foes: ['toad', 'shroom', 'spider'], music: 'hag', parts: 'spores' },
    silk: { pal: ['#08080a', '#27272f', '#aaaac2', '#f4f4f8'], style: 'cave', wall: 'cavewall', wall2: 'eggsac', fence: 'lowwall', decor: ['webfloor', 'bones'], foes: ['spider', 'spiderling'], music: 'silk', parts: 'dust', bramble: 'web' },
    rot: { pal: ['#0c0b06', '#34311b', '#cab24a', '#ede7cd'], style: 'city', wall: 'house', wall2: 'crate', fence: 'cart', decor: ['cobbles', 'puddle'], foes: ['rat', 'doctor', 'ghoul'], music: 'rot', parts: 'rain' },
    gloom: { pal: ['#08060c', '#251b37', '#9c6cff', '#e9e1f9'], style: 'mines', wall: 'cavewall', wall2: 'crystal', fence: 'cart', decor: ['rail', 'rubble'], foes: ['golem', 'bat', 'rat'], music: 'gloom', parts: 'dust' },
    storm: { pal: ['#070a0e', '#1f2935', '#6cb2ff', '#eef4ff'], style: 'peaks', wall: 'crag', wall2: 'rock', fence: 'fence', decor: ['stones', 'grass'], foes: ['harpy', 'stormling', 'wolf'], music: 'storm', parts: 'rain' },
    archive: { pal: ['#0c0a06', '#34290f', '#e2b242', '#f3ebd3'], style: 'library', wall: 'shelf', wall2: 'lectern', fence: 'table', decor: ['pages', 'carpet'], foes: ['tome', 'specter', 'gargoyle'], music: 'archive', parts: 'dust' },
    briar: { pal: ['#0d070a', '#3b1929', '#e26c9a', '#f5e1eb'], style: 'garden', wall: 'hedge', wall2: 'statue', fence: 'lowwall', decor: ['petals', 'grass'], foes: ['thorn', 'rose', 'crow'], music: 'briar', parts: 'petals' },
    banner: { pal: ['#0d0908', '#3b2319', '#b45a3c', '#eddcd1'], style: 'battlefield', wall: 'rock', wall2: 'banner', fence: 'fence', decor: ['spears', 'skull'], foes: ['wight', 'archer', 'crow'], music: 'banner', parts: 'ash' },
    wreck: { pal: ['#060a0b', '#19312f', '#6ccab2', '#e1f1ed'], style: 'coast', wall: 'rock', wall2: 'wreck', fence: 'fence', decor: ['shells', 'stones'], foes: ['crab', 'drowned', 'eel'], music: 'wreck', parts: 'rain' },
    throne: { pal: ['#050307', '#211931', '#6c52a4', '#f8f4ff'], style: 'void', wall: 'obsidian', wall2: 'spire', fence: 'lowwall', decor: ['runes', 'cracks'], foes: ['shade', 'sentinel'], music: 'throne', parts: 'motes' },
  };
  Object.keys(G.THEMES).forEach((k) => { G.THEMES[k].id = k; });

  // ---------------------------------------------------------------------------
  // ZONES: a connected group of screens that share a theme
  // ---------------------------------------------------------------------------
  G.ZONES = {
    V: { name: 'CINDERHOLLOW', theme: 'cinder', tier: 1, edges: 'all' },
    G: { name: 'GALLOWMERE WOOD', theme: 'gallow', tier: 1 },
    g: { name: 'GALLOWMERE DEEPS', theme: 'gallow', tier: 2 },
    H: { name: 'HAGWOOD', theme: 'hag', tier: 2 },
    Y: { name: 'MORROW YARD', theme: 'yard', tier: 1 },
    K: { name: 'MORROWGARD KEEP', theme: 'keep', tier: 3 },
    C: { name: 'CATHEDRAL OF THE RED SAINT', theme: 'saint', tier: 4 },
    S: { name: 'STORMCRAG PEAKS', theme: 'storm', tier: 3 },
    R: { name: 'RIMEFALL', theme: 'rime', tier: 3 },
    F: { name: 'FIELD OF BROKEN BANNERS', theme: 'banner', tier: 2 },
    T: { name: 'ROTGATE', theme: 'rot', tier: 2 },
    B: { name: 'BRIARGARDEN', theme: 'briar', tier: 3 },
    M: { name: 'MIREFEN', theme: 'mire', tier: 2 },
    L: { name: 'LAKE VESPER', theme: 'vesper', tier: 2 },
    l: { name: 'THE VESPER ISLES', theme: 'vesper', tier: 3 },
    X: { name: "WRECKER'S COAST", theme: 'wreck', tier: 2 },
    x: { name: 'THE DROWNED REACH', theme: 'wreck', tier: 3 },
    W: { name: 'THE CINDER WASTES', theme: 'wastes', tier: 2 },
    O: { name: 'THE OSSUARY', theme: 'ossuary', tier: 2, dark: true, area: 'ossuary' },
    E: { name: 'THE EMBER DEEP', theme: 'ember', tier: 4, area: 'ember', glow: true },
    D: { name: 'GLOOMDELVE MINES', theme: 'gloom', tier: 3, dark: true, area: 'mines' },
    N: { name: 'SILKHOLLOW', theme: 'silk', tier: 3, dark: true, area: 'silk' },
    A: { name: 'THE WHISPERING ARCHIVE', theme: 'archive', tier: 3, area: 'archive' },
    Z: { name: 'THE HOLLOW THRONE', theme: 'throne', tier: 5, dark: true, area: 'throne' },
  };
  Object.keys(G.ZONES).forEach((k) => {
    const z = G.ZONES[k];
    z.id = k;
    z.area = z.area || 'world';
  });
  G.AREA_NAMES = { world: 'THE GLOAMING', ossuary: 'THE OSSUARY', ember: 'THE EMBER DEEP', mines: 'GLOOMDELVE MINES', silk: 'SILKHOLLOW', archive: 'THE WHISPERING ARCHIVE', throne: 'THE HOLLOW THRONE' };

  // The surface (x 0-15) and the places beneath it (x 20-35). One char = one screen.
  const SURFACE = [
    '....CCC...RRR...',
    '...KCCC..SRRRR..',
    '..KKKKYYYSSSRR..',
    '..KKK.YYYSSS.BB.',
    'HHggG.YYYS..BBB.',
    'HHHgGGVVVFFTTB..',
    '.HHgGGVVFFFTTT..',
    '..H.GMMMMFFTTT..',
    '.lLLLMMMMWWWW...',
    '.llLLLM.WWWW....',
    '.xXXXXXXXXWW....',
    '.xxxXXX.........',
  ];
  const BELOW = [
    'OOO.EEE.DDD.....',
    'OOOO.EEE.DDDD...',
    '.OOO.EE..DD.....',
    '................',
    'NNN.AAA.ZZZ.....',
    'NNNN.AA.ZZZZ....',
    '.NN.AAA..ZZZ....',
    '..........Z.....',
  ];

  // Links between zones: [cellA, dir from A, gate]. The gate strip is built in cellA.
  // gates: null (open), dash (chasm), fire (thorns), frost (water), lava (frost), eye (false wall), switch (eye targets)
  G.LINKS = [
    ['6,5', 'N', null],      // village -> Morrow Yard
    ['6,5', 'W', null],      // village -> Gallowmere Wood
    ['8,5', 'E', null],      // village -> Field of Broken Banners
    ['7,6', 'S', null],      // village -> Mirefen
    ['4,5', 'W', 'dash'],    // wood -> deeps (chasm)
    ['2,4', 'W', null],      // deeps -> Hagwood
    ['3,6', 'W', null],      // deeps -> Hagwood
    ['2,7', 'S', null],      // Hagwood -> Lake Vesper
    ['6,2', 'W', 'fire'],    // yard -> keep (bramble barricade)
    ['4,2', 'N', 'eye'],     // keep -> cathedral (false wall)
    ['8,2', 'E', 'dash'],    // yard -> peaks (chasm)
    ['10,2', 'N', null],     // peaks -> Rimefall
    ['10,5', 'E', 'switch'], // field -> Rotgate (gatehouse)
    ['12,5', 'N', 'fire'],   // Rotgate -> Briargarden (thorns)
    ['10,7', 'S', 'dash'],   // field -> wastes (craters)
    ['4,7', 'E', null],      // wood -> Mirefen
    ['5,8', 'W', null],      // Mirefen -> Lake Vesper
    ['8,8', 'E', null],      // Mirefen -> Cinder Wastes
    ['6,9', 'S', null],      // Mirefen -> Wrecker's Coast
    ['3,9', 'S', null],      // Lake Vesper -> coast
    ['2,8', 'W', 'frost'],   // lake -> isles (water)
    ['2,10', 'W', 'frost'],  // coast -> drowned reach (water)
  ];

  // Doors between the surface and the places below: [roomA, tx, ty, styleA, roomB, tx, ty, styleB, requirement]
  G.WARPS = [
    ['7,3', 9, 3, 'crypt', '21,0', 9, 10, 'stairs', 'LANTERN'],
    ['0,5', 9, 3, 'cave', '20,4', 9, 10, 'stairs', null],
    ['11,3', 9, 3, 'mine', '28,0', 9, 10, 'stairs', null],
    ['11,9', 9, 3, 'cave', '24,0', 9, 10, 'stairs', null],
    ['2,3', 9, 3, 'arch', '25,4', 9, 10, 'stairs', null],
    ['7,5', 9, 4, 'well', '29,4', 9, 10, 'stairs', 'SIGILS'],
  ];
  G.SIGILS_NEEDED = 8;

  // ---------------------------------------------------------------------------
  G.cells = {};   // 'x,y' -> zone id
  G.edges = {};   // 'x,y|x,y' -> { gate, host }
  G.cellList = [];

  const ekey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  G.ekey = ekey;
  const kxy = (x, y) => x + ',' + y;
  G.kxy = kxy;
  G.pxy = (k) => k.split(',').map(Number);

  G.initWorld = function () {
    G.cells = {}; G.edges = {}; G.cellList = [];
    const put = (rows, ox) => rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = row[x];
        if (c !== '.') { G.cells[kxy(x + ox, y)] = c; G.cellList.push(kxy(x + ox, y)); }
      }
    });
    put(SURFACE, 0);
    put(BELOW, 20);

    // internal edges per zone: random spanning tree + a few loops. Boss rooms and
    // rooms marked leaf get exactly one way in.
    const byZone = {};
    G.cellList.forEach((k) => { (byZone[G.cells[k]] = byZone[G.cells[k]] || []).push(k); });
    G.zoneCells = byZone;
    Object.keys(byZone).forEach((zid) => {
      const zone = G.ZONES[zid];
      const list = byZone[zid].slice().sort();
      const r = G.rng(G.strHash('zone' + zid) ^ G.SEED);
      const isLeaf = (k) => { const s = G.ROOMS[k]; return !!(s && (s.boss || s.leaf)); };
      const nb = (k) => {
        const [x, y] = G.pxy(k);
        return Object.keys(G.DIRS).map((d) => kxy(x + G.DIRS[d][0], y + G.DIRS[d][1])).filter((n) => G.cells[n] === zid);
      };
      if (zone.edges === 'all') {
        list.forEach((a) => nb(a).forEach((b) => { G.edges[ekey(a, b)] = { gate: null, host: a }; }));
        return;
      }
      const core = list.filter((k) => !isLeaf(k));
      const seen = {};
      if (zone.edgeList) {
        zone.edgeList.forEach(([a, d, gate]) => {
          const [x, y] = G.pxy(a);
          const b = kxy(x + G.DIRS[d][0], y + G.DIRS[d][1]);
          G.edges[ekey(a, b)] = { gate: gate, host: a };
          seen[a] = seen[b] = 1;
        });
      } else {
        const start = core[0] || list[0];
        const stack = [start]; seen[start] = 1;
        while (stack.length) {
          const cur = stack[stack.length - 1];
          const opts = G.shuffle(r, nb(cur).filter((n) => !seen[n] && !isLeaf(n)));
          if (!opts.length) { stack.pop(); continue; }
          const n = opts[0];
          seen[n] = 1;
          G.edges[ekey(cur, n)] = { gate: null, host: cur };
          stack.push(n);
        }
        core.forEach((a) => nb(a).forEach((b) => {
          if (isLeaf(b) || G.edges[ekey(a, b)]) return;
          if (r() < (zone.loops === undefined ? 0.4 : zone.loops)) G.edges[ekey(a, b)] = { gate: null, host: a };
        }));
      }
      // attach leaves
      list.filter(isLeaf).forEach((k) => {
        const s = G.ROOMS[k];
        let ns = nb(k).filter((n) => !isLeaf(n));
        if (s.from) {
          const [x, y] = G.pxy(k);
          const n = kxy(x + G.DIRS[s.from][0], y + G.DIRS[s.from][1]);
          if (G.cells[n] === zid) ns = [n];
        }
        const n = ns[0];
        if (!n) return;
        // the gate (if any) is built in the room you approach from
        G.edges[ekey(k, n)] = { gate: s.entryGate || null, host: n };
      });
      // any core cells still unreached (should not happen) get joined to a seen neighbour
      core.forEach((k) => {
        if (seen[k]) return;
        const n = nb(k).find((m) => seen[m]);
        if (n) { G.edges[ekey(k, n)] = { gate: null, host: n }; seen[k] = 1; }
      });
    });

    G.LINKS.forEach(([a, d, gate]) => {
      const [x, y] = G.pxy(a);
      const b = kxy(x + G.DIRS[d][0], y + G.DIRS[d][1]);
      if (!G.cells[a] || !G.cells[b]) { console.warn('bad link', a, d); return; }
      G.edges[ekey(a, b)] = { gate: gate, host: a };
    });

    // doors
    G.doors = {};
    G.WARPS.forEach((w, i) => {
      const [ra, ax, ay, sa, rb, bx, by, sb, req] = w;
      (G.doors[ra] = G.doors[ra] || []).push({ id: 'w' + i, tx: ax, ty: ay, style: sa, to: rb, ttx: bx, tty: by, req: req });
      (G.doors[rb] = G.doors[rb] || []).push({ id: 'w' + i + 'b', tx: bx, ty: by, style: sb, to: ra, ttx: ax, tty: ay, req: null });
    });
  };

  G.zoneAt = (x, y) => G.ZONES[G.cells[kxy(x, y)]];
  // exit info for leaving room (x,y) in direction d
  G.exitInfo = function (x, y, d) {
    const a = kxy(x, y);
    const b = kxy(x + G.DIRS[d][0], y + G.DIRS[d][1]);
    const e = G.edges[ekey(a, b)];
    if (!e) return null;
    return { to: b, gate: e.gate, host: e.host === a };
  };
})();
