'use strict';
// GLOAMBOW pixel art. Tokens: . clear, k theme black, d dark, m mid, w light,
// r red, g gold, i ice, K pure black.
(function () {
  const G = window.G;
  const T = G.T;

  const S = (G.SPR = {});
  // ---------------------------------------------------------------- player
  S.p_down = [[
    '..wwww..', '.wwwwww.', '.wkkkkw.', '.wkgkgw.', '..wkkw..', '.wwwwww.', '.wdwwdw.', '..w..w..',
  ], [
    '..wwww..', '.wwwwww.', '.wkkkkw.', '.wkgkgw.', '..wkkw..', '.wwwwww.', '.wdwwdw.', '.w....w.',
  ]];
  S.p_up = [[
    '..wwww..', '.wwwwww.', '.wwwwww.', '.wwwwww.', '..wwww..', '.wwdwww.', '.wwwdww.', '..w..w..',
  ], [
    '..wwww..', '.wwwwww.', '.wwwwww.', '.wwwwww.', '..wwww..', '.wwdwww.', '.wwwdww.', '.w....w.',
  ]];
  S.p_side = [[
    '..www...', '.wwwww..', '.wwkkk..', '.wwkgk..', '..wkk...', '.wwwww..', '.wwdwww.', '..w..w..',
  ], [
    '..www...', '.wwwww..', '.wwkkk..', '.wwkgk..', '..wkk...', '.wwwww..', '.wwdwww.', '.w...w..',
  ]];

  // ---------------------------------------------------------------- foes (face right)
  S.rat = [['........', '........', '........', '.ww.....', 'wwwww...', 'wrwwwwm.', '.wwwww.m', '.w...w..'],
    ['........', '........', '........', '.ww.....', 'wwwww...', 'wrwwwwm.', '.wwwwwm.', '..w.w...']];
  S.crow = [['........', '........', '...ww...', '..wwrw..', '.wwwwwgg', 'wwwwww..', 'w..ww...', '........'],
    ['w.......', 'ww..ww..', '.wwwrw..', '..wwwwgg', '..wwww..', '...ww...', '........', '........']];
  S.bat = [['........', 'w......w', 'ww.rr.ww', 'wwwwwwww', 'w.wwww.w', '...ww...', '........', '........'],
    ['........', '...ww...', '.w.rr.w.', 'wwwwwwww', 'ww.ww.ww', 'w......w', '........', '........']];
  S.ghoul = [['..www...', '.wrwr...', '.wwww...', '.wwwwww.', 'wwwww.w.', '.wwww...', '.w..w...', '.w...w..'],
    ['..www...', '.wrwr...', '.wwww...', '.wwwwww.', 'wwwww.w.', '.wwww...', '.w..w...', '..w.w...']];
  S.wolf = [['........', '.....w.w', '.....www', 'wwwwwwrw', 'wwwwwww.', '.wwwwww.', '.w.w.w.w', '........'],
    ['........', '.....w.w', '.....www', 'wwwwwwrw', 'wwwwwww.', '.wwwwww.', 'w.w...w.', '........']];
  S.wraith = [['..mmmm..', '.mmmmmm.', '.mrmmrm.', '.mmmmmm.', '.mmwwmm.', '.mmmmmm.', '.m.mm.m.', 'm..m...m'],
    ['..mmmm..', '.mmmmmm.', '.mrmmrm.', '.mmmmmm.', '.mmwwmm.', '.mmmmmm.', 'm.mm.mm.', '..m..m..']];
  S.skel = [['..www...', '.wrwrw..', '..www...', '.wwwww..', 'w.www.w.', '..w.w...', '..w.w...', '.ww.ww..'],
    ['..www...', '.wrwrw..', '..www...', '.wwwww..', 'w.www.w.', '..w.w...', '.w...w..', '.w...w..']];
  S.skarch = [['..www...', '.wrwrw.m', '..www..m', 'wwwwwwwm', '..www..m', '..w.w..m', '..w.w...', '.ww.ww..'],
    ['..www...', '.wrwrw.m', '..www..m', 'wwwwwwwm', '..www..m', '..w.w..m', '.w...w..', '.w...w..']];
  S.wisp = [['...m....', '..mmm...', '.mmwmm..', '.mwwwm..', '.mwrwm..', '..mmm...', '........', '........'],
    ['....m...', '..mmm...', '.mmwmm..', '.mwwwm..', '.mwrwm..', '..mmm...', '........', '........']];
  S.leech = [['........', '........', '..mmm...', '.mrmmm..', 'mmmmmmm.', '.m...mm.', '........', '........'],
    ['........', '........', '...mmm..', '..mrmmm.', '.mmmmmmm', 'mm...m..', '........', '........']];
  S.toad = [['........', '........', '.ww..ww.', 'wrwwwwrw', 'wwwwwwww', '.wwwwww.', 'w.w..w.w', '........'],
    ['.ww..ww.', 'wrwwwwrw', 'wwwwwwww', '.wwwwww.', 'w......w', '........', '........', '........']];
  S.drowned = [['..www...', '.wrwr...', '.wwwm...', 'mwwwwww.', '.wwwmw.w', '.wmww...', '.w..w...', 'mw..wm..'],
    ['..www...', '.wrwr...', '.wwwm...', 'mwwwwww.', '.wwwmw.w', '.wmww...', '.w..w...', '.w...w..']];
  S.eel = [['........', '...ww...', '..wrww..', '..wwwg..', '..ww....', '.mww....', 'mm.mm...', '........'],
    ['........', '........', '...ww...', '..wrww..', '..wwwg..', '.mww....', 'mm.mm...', '........']];
  S.knight = [['..www...', '.wwwww..', '.wdrdw..', '..www.m.', '.wwwwmmm', '.wwwwmmm', '.w..w.m.', '.w..w...'],
    ['..www...', '.wwwww..', '.wdrdw..', '..www.m.', '.wwwwmmm', '.wwwwmmm', '.w...wm.', '..w.w...']];
  S.gargoyle = [['w......w', 'ww.ww.ww', '.wwwwww.', '.wrwwrw.', '..wwww..', '.wwddww.', '.ww..ww.', 'wwwwwwww'],
    ['........', 'w..ww..w', 'wwwwwwww', '.wrwwrw.', '..wwww..', '.wwddww.', '.ww..ww.', 'wwwwwwww']];
  S.worm = [['...mm...', '..mwwm..', '..wrrw..', '..wwww..', '..wwww..', '.wwddww.', 'wwwddwww', '........'],
    ['..m..m..', '..w..w..', '..wrrw..', '..wwww..', '..wwww..', '.wwddww.', 'wwwddwww', '........']];
  S.imp = [['m......m', 'mw....wm', '.wwwwww.', '.wrwwrw.', '..wggw..', '..wwww..', '.ww..ww.', '.w....w.'],
    ['........', 'm......m', 'mwwwwwwm', '.wrwwrw.', '..wggw..', '..wwww..', '.ww..ww.', 'w......w']];
  S.slime = [['........', '........', '...ww...', '..wwww..', '.wrwwrw.', '.wwwwww.', 'wwwwwwww', '........'],
    ['........', '........', '........', '..wwww..', '.wrwwrw.', 'wwwwwwww', 'wwwwwwww', '........']];
  S.slimelet = [['........', '........', '........', '........', '...ww...', '..wrrw..', '.wwwwww.', '........'],
    ['........', '........', '........', '........', '........', '..wrrw..', 'wwwwwwww', '........']];
  S.cultist = [['..mmm...', '.mmmmm..', '.mkkkm..', '.mgkgm..', '.mmmmm..', 'mmwmwmm.', '.mmmmm..', '.m...m..'],
    ['..mmm...', '.mmmmm..', '.mkkkm..', '.mgkgm..', '.mmmmm..', 'mmwmwmm.', '.mmmmm..', '..m.m...']];
  S.shroom = [['..mmmm..', '.mwmmwm.', 'mmmmmmmm', 'mwmmmwmm', '...ww...', '..wrrw..', '..wwww..', '.wwwwww.'],
    ['........', '..mmmm..', '.mwmmwm.', 'mmmmmmmm', '...ww...', '..wrrw..', '..wwww..', '.wwwwww.']];
  S.spider = [['........', 'w.w..w.w', '.w.ww.w.', '..wwww..', 'wwrwwrww', '..wwww..', '.w.ww.w.', 'w......w'],
    ['........', '.w....w.', 'w.wwww.w', '..wwww..', '.wrwwrw.', 'w.wwww.w', '.w....w.', '........']];
  S.spiderling = [['........', '........', '........', 'w.w..w.w', '.wwrrww.', 'w.wwww.w', '........', '........'],
    ['........', '........', '........', '.w.ww.w.', 'w.wrrw.w', '.w.ww.w.', '........', '........']];
  S.doctor = [['.wwww...', 'wwwwww..', '.mwwmm..', '.mrmgggg', '.mmmm...', 'mmmmmmm.', '.mmmmm..', '.m...m..'],
    ['.wwww...', 'wwwwww..', '.mwwmm..', '.mrmgggg', '.mmmm...', 'mmmmmmm.', '.mmmmm..', '..m.m...']];
  S.golem = [['.wwwww..', 'wwmwmww.', 'wrwwwrw.', 'wwwwwww.', 'mwwwwwm.', 'mwwwwwm.', '.ww.ww..', 'www.www.'],
    ['.wwwww..', 'wwmwmww.', 'wrwwwrw.', 'wwwwwww.', 'mwwwwwm.', 'mwwwwwm.', '.ww..ww.', 'www..www']];
  S.harpy = [['w......w', 'ww....ww', '.ww..ww.', '..wwww..', '..wrrw..', '..wwww..', '...ww...', '..g..g..'],
    ['........', '........', 'wwwwwwww', '.wwwwww.', '..wrrw..', '..wwww..', '...ww...', '..g..g..']];
  S.stormling = [['..www...', '.wwwww..', 'wwwwwwww', 'wrwwwrww', '.wwwwww.', '...m....', '..m.....', '...m....'],
    ['..www...', '.wwwww..', 'wwwwwwww', 'wrwwwrww', '.wwwwww.', '....m...', '...m....', '..m.....']];
  S.tome = [['........', 'wwwwwwww', 'wmmmwmmw', 'wmrmwmrw', 'wmmmwmmw', 'wwwwwwww', '........', '........'],
    ['........', 'w......w', 'ww....ww', 'wmw..wmw', 'wmrwwrmw', 'wwwwwwww', '........', '........']];
  S.specter = [['...ww...', '..wwww..', '.wkkkkw.', '.wkrrkw.', '.wwwwww.', 'wwwwwwww', '.w.ww.w.', 'w..w..w.'],
    ['...ww...', '..wwww..', '.wkkkkw.', '.wkrrkw.', '.wwwwww.', 'wwwwwwww', 'w.w..w.w', '.w..w...']];
  S.thornb = [['........', '.m.m.m..', 'mmmmmmm.', 'mwmmmrmw', 'mmmmmmmm', '.mmmmmm.', '.m.m.m.m', '........'],
    ['........', '.m.m.m..', 'mmmmmmm.', 'mwmmmrmw', 'mmmmmmmm', '.mmmmmm.', 'm.m...m.', '........']];
  S.rose = [['..mmmm..', '.mmwwmm.', '.mwrrwm.', '.mmwwmm.', '..mmmm..', '...ww...', '..w.ww..', '...ww...'],
    ['........', '..mmmm..', '.mmwwmm.', '.mwrrwm.', '.mmwwmm.', '..mmmm..', '..w.ww..', '...ww...']];
  S.wight = [['..www...', '.wrwr...', '.wwww...', 'mwwwww..', 'mmwwwwww', '.wwww...', '.w..w...', '.w...w..'],
    ['..www...', '.wrwr...', '.wwww...', 'mwwwww..', 'mmwwwwww', '.wwww...', '.w..w...', '..w.w...']];
  S.crab = [['w......w', 'ww....ww', '.w.rr.w.', '.wwwwww.', 'wwwwwwww', '.w.ww.w.', 'w..ww..w', '........'],
    ['w......w', 'ww....ww', '.w.rr.w.', '.wwwwww.', 'wwwwwwww', 'w.w..w.w', '.w....w.', '........']];
  S.shade = [['..mmmm..', '.mmmmmm.', '.mwmmwm.', '.mmmmmm.', '.mmmmmm.', 'mmmmmmmm', 'm.mm.m.m', '.m..m..m'],
    ['..mmmm..', '.mmmmmm.', '.mwmmwm.', '.mmmmmm.', '.mmmmmm.', 'mmmmmmmm', '.m.mm.m.', 'm..m..m.']];
  S.sentinel = [['..www...', '.wwwww..', '.wgggw..', '..www...', 'wwwwwww.', 'wmwwwmw.', '.ww.ww..', '.ww.ww..'],
    ['..www...', '.wwwww..', '.wgggw..', '..www...', 'wwwwwww.', 'wmwwwmw.', '.ww..ww.', 'ww....ww']];

  // ---------------------------------------------------------------- people
  S.sexton = [['..www..w', '.wwwww.w', '..wkw..w', '..www..w', '.wwwwwww', 'w.www..w', '..www.ww', '..w.w...']];
  S.elder = [['..www...', '.wwwww.m', '.wkwkw.m', '.wwwww.m', '.wwwww.m', '.wwwwwwm', '.wwwww.m', '.w...w.m']];
  S.widow = [['..mmmm..', '.mmmmmm.', '.mwkkwm.', '.mmkkmm.', '.mmmmmm.', 'mmmmmmm.', 'mmmmmmmm', '.mm..mm.']];
  S.child = [['........', '..www...', '.wwwww..', '.wkwkw..', '..www...', '.wwwww..', '..www...', '..w.w...']];
  S.ghostchild = [['........', '..mmm...', '.mmmmm..', '.mkmkm..', '..mmm...', '.mmmmm..', '..mmm...', '..m.m...']];
  S.ghost = [['..mmmm..', '.mmmmmm.', '.mkmmkm.', '.mmmmmm.', '.mmmmmm.', '.mmmmmm.', '.m.mm.m.', 'm..m...m']];
  S.skullpike = [['..www...', '.wwwww..', '.wkwkw..', '.wwwww..', '..w.w...', '...w....', '...w....', '..www...']];
  S.hanged = [['...w....', '...w....', '..www...', '..wkw...', '.wwwww..', '..www...', '..w.w...', '..w.w...']];
  S.witch = [['...m....', '..mmm...', '.mmmmm..', 'mmmmmmm.', '..wkw...', '.wwwww..', '.mwwwm..', '.m...m..']];
  S.frog = [['..g.g...', '..ggg...', '.ww..ww.', 'wkwwwwkw', 'wwwwwwww', '.wwwwww.', 'w.w..w.w', '........']];
  S.monk = [['..mmm...', '.mmmmm..', '.mkwkm..', '.mmwmm..', '.mmmmm..', 'mmmgmmm.', '.mmmmm..', '.mm.mm..']];
  S.frozen = [['iiiiiiii', 'i.www..i', 'i.wdw..i', 'i.www..i', 'iwwwwwii', 'i.www..i', 'i.w.w..i', 'iiiiiiii']];
  S.soldier = [['..mmm...', '.wwwww..', '.wkwkw..', '..www...', '.wwwwww.', 'w.www.w.', '..w.w...', '..w.w...']];
  S.ferryman = [['...mmm.w', '..mmmm.w', '..mkkm.w', '..mmmmmw', '.mmmmmmw', '.mmmmm.w', '.mmmmm.w', '.m...m.w']];
  S.sailor = [['.mmmmm..', '..www...', '.wkwkw..', '..www...', '.w.w.w..', '..www...', '.w.w.w..', '.w...w..']];
  S.nomad = [['..www...', '.wmmmw..', '.wkwkw..', '.mmmmm..', 'mwwwwwm.', '.wwwww..', '.wwwww..', '.w...w..']];
  S.giantskull = [['.wwwwww.', 'wwwwwwww', 'wkkwwkkw', 'wkkwwkkw', 'wwwwwwww', '.ww..ww.', '.w.ww.w.', '..wwww..']];
  S.smith = [['..mmm...', '.mmmmm..', '.mkmkm..', '.mmmmm.w', 'mmmmmmww', '.mmmmm.w', '.mmmmm..', '.m...m..']];
  S.miner = [['..ggg...', '.wwwww..', '.wkwkw..', '..www...', '.wwwwww.', 'w.www.w.', '..www...', '..w.w...']];
  S.cocoon = [['...w....', '..www...', '.wwmww..', '.wwwww..', '.wmwkw..', '.wwwww..', '.wwmww..', '..www...']];
  S.scholar = [['..www...', '.wwwww..', '.gwgwg..', '.wwwww..', '.mmmmm..', 'mmmmmmm.', '.mmmmm..', '.m...m..']];
  S.merchant = [['..www.mm', '.wwwwmmm', '.wkwkmmm', '.wwwwmmm', 'wwwwwmmm', '.wwww.m.', '.wwww...', '.w..w...']];
  S.knightn = [['..www...', '.wwwww..', '.wdkdw..', '..www...', '.wwwwww.', 'wmwwwwmw', '.w...w..', '.w...w..']];

  // ---------------------------------------------------------------- objects
  S.shrine = [
    ['........', '........', '........', '.wwwwww.', '..wddw..', '...ww...', '..wwww..', '.wwwwww.'],
    ['...g....', '..grg...', '..grrg..', '.wwwwww.', '..wddw..', '...ww...', '..wwww..', '.wwwwww.'],
    ['....g...', '...gg...', '..grrg..', '.wwwwww.', '..wddw..', '...ww...', '..wwww..', '.wwwwww.'],
  ];
  S.chest = [
    ['........', '.wwwwww.', 'wmmmmmmw', 'wwwwwwww', 'wmmgmmmw', 'wmmmmmmw', 'wwwwwwww', '........'],
    ['.wwwwww.', 'w......w', 'wwwwwwww', 'wKKKKKKw', 'wmmmmmmw', 'wmmmmmmw', 'wwwwwwww', '........'],
  ];
  S.eye = [
    ['.wwwwww.', 'wddddddw', 'wddddddw', 'wdwwwwdw', 'wddddddw', 'wddddddw', '.wwwwww.', '........'],
    ['.wwwwww.', 'wddddddw', 'wdwwwwdw', 'wwKrrKww', 'wdwwwwdw', 'wddddddw', '.wwwwww.', '........'],
  ];
  S.brazier = [
    ['........', '........', '........', 'wwwwwwww', '.wddddw.', '..wddw..', '...ww...', '..wwww..'],
    ['..g..g..', '.grggrg.', '.grrrrg.', 'wwwwwwww', '.wddddw.', '..wddw..', '...ww...', '..wwww..'],
    ['.g..g...', '.grggrg.', '..grrg..', 'wwwwwwww', '.wddddw.', '..wddw..', '...ww...', '..wwww..'],
  ];
  S.sign = [['........', 'wwwwwwww', 'wddddddw', 'wdwwwwdw', 'wddddddw', 'wwwwwwww', '...ww...', '...ww...']];
  S.well = [['.wwwwww.', 'wdddddd w'.replace(' ', ''), 'wdKKKKdw', 'wdKKKKdw', 'wdKKKKdw', 'wddddddw', '.wwwwww.', '..d..d..']];
  S.stairs = [['wwwwwwww', 'dddddddd', '.wwwwww.', '.dddddd.', '..wwww..', '..dddd..', '...ww...', '........']];

  // ---------------------------------------------------------------- icons
  S.i_bow = [['...ww...', '..w.m...', '.w..m...', '.w..m...', '.w..m...', '.w..m...', '..w.m...', '...ww...']];
  S.i_lantern = [['...ww...', '..w..w..', '.wwwwww.', '.wggggw.', '.wgrrgw.', '.wggggw.', '.wwwwww.', '........']];
  S.i_cloak = [['..wwww..', '.wwwwww.', '.wmmmmw.', 'wwmmmmww', 'wmmmmmmw', 'wmmmmmmw', 'mmm..mmm', 'm......m']];
  S.i_fire = [['......g.', '.....grg', '....wgg.', '...w....', '..w.....', '.w......', 'w.......', 'ww......']];
  S.i_frost = [['......i.', '.....iwi', '....wii.', '...w....', '..w.....', '.w......', 'w.......', 'ww......']];
  S.i_arrow = [['......w.', '.....www', '....ww..', '...w....', '..w.....', '.w......', 'w.......', 'ww......']];
  S.i_eye = [['........', '..wwww..', '.w....w.', 'w..rr..w', 'w.rKKr.w', '.w....w.', '..wwww..', '........']];
  S.i_keen = [['...w....', '..www...', '.wwwww..', 'wwwwwww.', '...m....', '...m....', '...m....', '...m....']];
  S.i_barb = [['...w....', '..www...', '.wwwww..', 'ww.m.ww.', 'w..m..w.', '...m....', '...m....', '...m....']];
  S.i_swift = [['.....w..', '....w...', '...www..', '....w...', '...w....', '..www...', '...w....', '..w.....']];
  S.i_split = [['w..w..w.', '.w.w.w..', '..www...', '...m....', '...m....', '...m....', '..m.m...', '.m...m..']];
  S.i_heart = [['........', '.rr.rr..', 'rrrrrrr.', 'rrrrrrr.', '.rrrrr..', '..rrr...', '...r....', '........']];
  S.i_ember = [['...g....', '..ggg...', '..grg...', '.ggrgg..', '.grrrg..', '..grg...', '...g....', '........']];
  S.i_sigil = [['...gg...', '.g.gg.g.', '..gggg..', 'ggg..ggg', 'ggg..ggg', '..gggg..', '.g.gg.g.', '...gg...']];
  S.i_locket = [['...w....', '..w.w...', '...w....', '..ggg...', '.gwwwg..', '.gwrwg..', '.gwwwg..', '..ggg...']];
  S.i_doll = [['..www...', '.wKwww..', '.wwwww..', '..mmm...', '.mmmmm..', 'w.mmm.w.', '..m.m...', '..w.w...']];
  S.i_bottle = [['...ww...', '...mm...', '...mm...', '..mmmm..', '.mmmmmm.', '.mwwmmm.', '.mmmmmm.', '..mmmm..']];
  S.i_page = [['.wwwww..', '.wdddww.', '.wdwwdw.', '.wddddw.', '.wdwwdw.', '.wddddw.', '.wwwwww.', '........']];
  S.i_bell = [['...ww...', '..wwww..', '..wwww..', '.wwwwww.', '.wwwwww.', 'wwwwwwww', '...ww...', '........']];
  S.i_soul = [['........', '...i....', '..iwi...', '..iwi...', '...i....', '........', '........', '........']];
  S.heartsm = [['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..']];
  S.heartem = [['.d.d.', 'd.d.d', 'd...d', '.d.d.', '..d..']];
  S.soul = [['.i.', 'iwi', '.i.'], ['...', '.w.', '...']];

  // ---------------------------------------------------------------- bosses (16x16, king 24x24)
  S.b_abbot = [[
    '.......ww.......', '......wwww......', '......wmmw......', '.....wwwwww.....', '.....wKwwKw..g..', '.....wrwwrw.ggg.',
    '......wwww...g..', '....mmmwwmmm.w..', '...mmmmmmmmmmw..', '..mmmwmmmmwmmw..', '..mmwmmmmmmwmw..', '..mmmmmmmmmmmw..',
    '...mmmmmmmmm.w..', '...mmmmmmmmm.w..', '...mm.mm.mm..w..', '..mm..mm..mm....']];
  S.b_pyre = [[
    '.......mm.......', '......mmmm......', '.....mmmmmm.....', '....mmmmmmmm....', '..mmmmmmmmmmmm..', '.....wwwwww.....',
    '.....wrwwrw.....', '.....wwwwww...g.', '......wwww...grg', '....mmmmmmmm..g.', '...mmmmmmmmmmw..', '..mmmmwmmwmmmw..',
    '..mmmmmmmmmmm...', '..gmmmmmmmmmg...', '.grgmmmmmmmgrg..', '..g.g.g.g.g.g...']];
  S.b_brood = [[
    '................', 'w..w........w..w', '.w..w......w..w.', '..w..wwwwww..w..', '...w.wwwwww.w...', '....wwrwwrww....',
    '.wwwwwwwwwwwwww.', 'w...wwwwwwww...w', '...wwmwwwwmww...', '..w.wwmmmmww.w..', '.w..wwwwwwww..w.', 'w...wwwmmwww...w',
    '....wwwwwwww....', '...w.wwwwww.w...', '..w...wwww...w..', '.w............w.']];
  S.b_mire = [[
    '................', '....mm....mm....', '...mwwm..mwwm...', '...mwrm..mrwm...', '..mmmmmmmmmmmm..', '.mmmmmmmmmmmmmm.',
    'mmwmmmmmmmmmmwmm', 'mmmKKKKKKKKKKmmm', 'mmmKwKwKwKwKKmmm', '.mmmmmmmmmmmmmm.', '.mmmmwmmmmwmmmm.', '..mmmmmmmmmmmm..',
    '.mm.mmmmmmmm.mm.', 'mm..mm....mm..mm', '................', '................']];
  S.b_wyrm = [[
    '......wwww......', '....wwmmmmww....', '...wmmmmmmmmw...', '..wmmwKmmKwmmw..', '..wmmrwmmwrmmw..', '..wmmmmmmmmmmw..',
    '...wmwwmmwwmw...', '....w.w..w.w....', '...wwwwwwwwww...', '..wmmmmmmmmmmw..', '.wmmwwwwwwwwmmw.', '.wmw........wmw.',
    '.wmmwwwwwwwwmmw.', '..wmmmmmmmmmmw..', '...wwwwwwwwww...', '................']];
  S.b_colossus = [[
    '...wwwwwwwwww...', '..wwwwwwwwwwww..', '..wwKrKwwKrKww..', '..wwwwwwwwwwww..', '...wwmmmmmmww...', '.wwwwwwwwwwwwww.',
    'wwwwwggggggwwwww', 'wwwwggrrrrggwwww', 'www.ggrrrrgg.www', 'www.wggggggw.www', 'mmm.wwwwwwww.mmm', 'mmm.wwwwwwww.mmm',
    '....www..www....', '....www..www....', '...wwww..wwww...', '...wwww..wwww...']];
  S.b_marshal = [[
    '................', '................', '......rrr.......', '....wwwwwww....w', '...wwwwwwwww..w.', '...wmwwwwwmw.w..',
    '...wwwwwwwwwww..', '..wwwwmmmwwww...', '..wwwwmmmwwww...', '..wwwwwwwwwww...', '...wwwwwwwww....', '...ww.www.ww....',
    '...ww.www.ww....', '...ww.....ww....', '..www.....www...', '................']];
  S.b_tome = [[
    '................', '.wwwwwww.wwwwwww', '.wmmmmmmwmmmmmmw', '.wmwwwmmwmwwwmmw', '.wmmmmmmwmmmmmmw', '.wmwwrmmwmmrwwmw',
    '.wmmmmmmwmmmmmmw', '.wmwwwwmwmwwwwmw', '.wmmmmmmwmmmmmmw', '.wwwwwwwwwwwwwww', '.....w.w.w.w....', '....w..w.w..w...',
    '...w...w.w...w..', '..w....w.w....w.', '................', '................']];
  S.b_saint = [[
    '.....gggggg.....', '....g......g....', '.....gggggg.....', '......wwww......', '.....wwwwww.....', '.....wKwwKw.....',
    '.....wrwwrw.....', '......wwww......', '...mmmmmmmmmm...', '..mmwmmmmmmwmm..', '.mmmwmmmmmmwmmm.', '..mmmmmrrmmmmm..',
    '...mmmmrrmmmm...', '....mmmrrmmm....', '.....mmrrmm.....', '......r..r......']];
  S.b_captain = [[
    '................', '...mmmmmmmmmm...', '..mmmmmmmmmmmm..', '.....wwwwww.....', '.....wKwwKw.....', '.....wrwwrw.....',
    '.....wwwwww.....', '......wKKw......', '...wwwwwwwwww...', '..wwmwwwwwwmww..', '..wwmwwggwwmww.g', '..ww.wwwwww.wwgg',
    '..ww.wwwwww.ww.g', '.....ww..ww.....', '.....ww..ww.....', '....www..www....']];
  S.b_ratking = [[
    '......g.g.g.....', '......ggggg.....', '.....wwwwwww....', '....wrwwwwwrw...', '...wwwwwwwwwww..', '..ww.wrw.wrw.ww.',
    '.wwwwwwwwwwwwwww', 'wrwwwwwrwwwwwwrw', 'wwwwwwwwwwwwwwww', '.wwrwwwwwwrwwww.', '..wwwwwwwwwwww..', '.ww.ww.ww.ww.ww.',
    'm...m...m...m...', '................', '................', '................']];
  S.b_roc = [[
    'w..............w', 'ww............ww', '.www........www.', '..wwww....wwww..', '...wwwwwwwwww...', '....wwwwwwww....',
    '.....wrwwrw.....', '......wggw......', '.......gg.......', '.....wwwwww.....', '....wwwwwwww....', '.....wwwwww.....',
    '......w..w......', '.....gg..gg.....', '................', '................']];
  S.b_thorn = [[
    '.....mmmmmm.....', '....mmwmmwmm....', '...mmmmrrmmmm...', '...mwmrwwrmwm...', '...mmmmrrmmmm...', '....mmmmmmmm....',
    '......wwww......', '..m..wwwwww..m..', '.m.mwwwwwwwwm.m.', 'm...wwwmmwww...m', '....wwmmmmww....', '...wwmmmmmmww...',
    '..wwmmmmmmmmww..', '.wwmm.mmmm.mmww.', '.m..m.m..m.m..m.', '................']];
  S.b_wight = [[
    '.w..............', '.wmmmm..........', '.wmmmmm.www.....', '.wmmmm.wwwww....', '.w.....wrwrw....', '.w.....wwwww....',
    '.w......www.....', '.wwwwwwwwwwwww..', '.w...wwwwwwwww..', '.w...wmwwwwwmw..', '.w...wwwwwwwww..', '.w....wwwwwww...',
    '.w....ww...ww...', '.w....ww...ww...', '.w...www...www..', '................']];
  S.b_delver = [[
    '................', '.....wwwwww.....', '...wwwwwwwwww...', '..wwwwwwwwwwww..', '..wwrwwwwwwrww..', '..wwwwwwwwwwww..',
    '...wwwmmmmwww...', '.w..wwmKKmww..w.', 'ww.wwwwmmwwww.ww', 'www.wwwwwwwww.ww', '.wwwwwwwwwwwwww.', '..wwwwwwwwwwww..',
    '...wwwwwwwwww...', '................', '................', '................']];
  S.b_king = [[
    '........g..gg..g........', '........gggggggg........', '........gwggggwg........', '.........gggggg.........',
    '........wwwwwwww........', '.......wwwwwwwwww.......', '.......wwKKwwKKww.......', '.......wwKrwwrKww.......',
    '.......wwwwwwwwww.......', '........wwKKKKww........', '.........wwwwww.........', '.....mmmmmmmmmmmmmm.....',
    '...mmmmmmmmmmmmmmmmmm...', '..mmmmmwmmmmmmmmwmmmmm..', '.mmmmmwmmmmggmmmmwmmmmm.', '.mmmmwmmmmgrrgmmmmwmmmm.',
    '.mmmmmmmmmgrrgmmmmmmmmm.', '..mmmmmmmmmggmmmmmmmmm..', '...mmmmmmmmmmmmmmmmmm...', '....mmmmmmmmmmmmmmmm....',
    '.....mmmmmmmmmmmmmm.....', '......mm.mm..mm.mm......', '.....mm..mm..mm..mm.....', '....mm...m....m...mm....']];

  // ---------------------------------------------------------------- tiles
  const TL = (G.TILES = {});
  TL.ruin = ['dmddddmd', 'dddddddd', 'mdddkddd', 'dddddddd', 'ddkddddm', 'dddddddd', 'dmdddmdd', 'dddddddd'];
  TL.stump = ['........', '........', '..dddd..', '.dmmmmd.', '.dmddmd.', '.dddddd.', 'dd....dd', '........'];
  TL.deadtree = ['.d..d.d.', '.md.dm..', 'd.mdd..d', '.dmmd.d.', '..dmmd..', '...md...', '...md...', '..dmmd..'];
  TL.gibbet = ['.mmmmm..', '.m..m...', '.m.www..', '.m.w.w..', '.m.www..', '.m..w...', '.m......', 'mmm.....'];
  TL.yew = ['..dddd..', '.dmmddd.', 'dmmdddmd', 'dmdddddd', 'ddddddmd', '.dddddd.', '...md...', '..dmmd..'];
  TL.tomb = ['..wwww..', '.wddddw.', '.wdwwdw.', '.wddddw.', '.wdwwdw.', '.wddddw.', '.wwwwww.', 'dddddddd'];
  TL.bonewall = ['dmmddmmd', 'dKmddmKd', 'ddmmmmdd', 'dddddddd', 'mmdddmmd', 'mKdddmKm', 'dmmddmmd', 'dddddddd'];
  TL.skullpile = ['........', '...ww...', '..wKKw..', '..wwww..', '.ww..ww.', 'wKKwwKKw', 'wwwwwwww', '.w.ww.w.'];
  TL.coffin = ['........', '.wwwwww.', 'wddddddw', 'wdmmmmdw', 'wddddddw', '.wwwwww.', '........', '........'];
  TL.willow = ['..dddd..', '.dmddmd.', 'dmdmdmdd', 'dmdmdmdm', '.m.m.m.m', '.m.m...m', '...d....', '..ddd...'];
  TL.rock = ['........', '..dddd..', '.dmmddd.', 'dmdddddd', 'dddddddd', 'dddddddd', '.dddddd.', '........'];
  TL.pine = ['....w...', '...wmw..', '...mmm..', '..wmmmw.', '..mmmmm.', '.wmmmmmw', '....d...', '....d...'];
  TL.icerock = ['........', '..wwww..', '.wmmmww.', 'wmmmmmmw', 'wmmmmwmw', 'wmmmmmmw', '.wwwwww.', '........'];
  TL.brick = ['dddKdddd', 'dddKdddd', 'KKKKKKKK', 'dddddKdd', 'dddddKdd', 'KKKKKKKK', 'dKdddddd', 'dKdddddd'];
  TL.pillar = ['.wwwwww.', '..dmmd..', '..dmmd..', '..dmmd..', '..dmmd..', '..dmmd..', '.wwwwww.', 'dddddddd'];
  TL.ribs = ['.wwww...', 'w....w..', 'w.....w.', 'w.....w.', 'w.....w.', 'w.....w.', 'w.....w.', 'ww....ww'];
  TL.basalt = ['.dddddd.', 'dmddddmd', 'dmddddmd', 'dddmdddd', 'dddmdddd', 'dmddddmd', 'dmddddmd', '.dddddd.'];
  TL.obsidian = ['...m....', '..mdm...', '..mdm...', '.mddm...', '.mdddm..', 'mddddm..', 'mddddmm.', 'mmmmmmm.'];
  TL.stone = ['dddddddK', 'dddddddK', 'dddddddK', 'KKKKKKKK', 'dddKdddd', 'dddKdddd', 'dddKdddd', 'KKKKKKKK'];
  TL.twisttree = ['.d.dd.d.', 'd.dmmd..', '.ddmmdd.', '..dmd.d.', '...dmd..', '..dmd...', '..dmmd..', '.dd..dd.'];
  TL.mushroom = ['..mmmm..', '.mwmmwm.', 'mmmmmmmm', '.dddddd.', '...ww...', '...ww...', '..wwww..', '........'];
  TL.cavewall = ['ddddddd.', 'dmddddd.', 'dddddmdd', '.ddddddd', 'dddmdddd', 'ddddddmd', 'dmdddddd', 'dddddddd'];
  TL.eggsac = ['........', '..www...', '.wmmmw..', '.wmmmmw.', 'wmmwmmw.', '.wmmmw..', '..www...', '........'];
  TL.house = ['dddddddd', 'dmmddmmd', 'dmKddmKd', 'dddddddd', 'dddddddd', 'dmmddmmd', 'dmKddmKd', 'dddddddd'];
  TL.crate = ['........', '.mmmmmm.', '.mddddm.', '.mdmmdm.', '.mmddmm.', '.mdmmdm.', '.mddddm.', '.mmmmmm.'];
  TL.cart = ['........', '........', 'mmmmmmmm', 'mddddddm', 'mmmmmmmm', '.w....w.', 'www..www', '.w....w.'];
  TL.crystal = ['...m....', '..mwm.m.', '..mwm.mw', '.mmwmmwm', '.mwwmmwm', 'mmwmmmmm', '.dddddd.', '........'];
  TL.crag = ['.ddmdd..', 'dmmdddd.', 'dmddddmd', 'dddddddd', 'ddmddddd', 'dddddmdd', 'dddddddd', '.dddddd.'];
  TL.shelf = ['dddddddd', 'dmwmdwmd', 'dmwmdwmd', 'dddddddd', 'dwmdmwmd', 'dwmdmwmd', 'dddddddd', 'dKKKKKKd'];
  TL.lectern = ['........', '.wwwwww.', '.wmmmmw.', '..wwww..', '...dd...', '...dd...', '..dddd..', '........'];
  TL.table = ['........', '........', 'wwwwwwww', 'mmmmmmmm', '.d....d.', '.d....d.', '.d....d.', '........'];
  TL.hedge = ['.dmddmd.', 'dmdddddd', 'ddddmddd', 'dmdddddm', 'dddmdddd', 'ddddddmd', 'dmdddddd', '.dddddd.'];
  TL.statue = ['...ww...', '..wwww..', '..wKKw..', '...ww...', '..wwww..', '.w.ww.w.', '...ww...', '.wwwwww.'];
  TL.banner = ['w.......', 'wmmmmm..', 'wmmmmmm.', 'wmmmm...', 'wmm.....', 'w.......', 'w.......', 'w.......'];
  TL.wreck = ['.m.m....', 'mdmdm...', 'mdmdmdm.', 'mdmdmdm.', 'mdmdmdm.', 'mdmdmdm.', '.m.m.m..', '........'];
  TL.spire = ['...w....', '...m....', '..mmm...', '..mdm...', '..mdm...', '.mmdmm..', '.mdddm..', 'mmmmmmm.'];
  // fences
  TL.fence = ['........', '.m....m.', 'mmmmmmmm', '.m....m.', '.m....m.', 'mmmmmmmm', '.m....m.', '........'];
  TL.ironfence = ['........', 'm.m.m.m.', 'mmmmmmmm', 'm.m.m.m.', 'm.m.m.m.', 'mmmmmmmm', 'm.m.m.m.', '........'];
  TL.lowwall = ['........', '........', 'dmmmmmmd', 'dddddddd', 'dddddddd', 'KKKKKKKK', '........', '........'];
  TL.pew = ['........', 'mmmmmmmm', 'mddddddm', 'mmmmmmmm', '.m....m.', '.m....m.', '........', '........'];
  // decor
  TL.ash = ['........', '..d.....', '......d.', '...d....', '.d......', '.....d..', '........', 'd.......'];
  TL.rubble = ['........', '........', '...dd...', '..dmd...', '........', '.d....dd', '......d.', '........'];
  TL.grass = ['........', '........', '...d....', '.d.d.d..', '.d.d.d..', '........', '........', '........'];
  TL.roots = ['........', '.d......', '..dd....', '....d.d.', '.....d..', '........', '........', '........'];
  TL.mound = ['........', '........', '..dddd..', '.dmmmmd.', 'dddddddd', '........', '........', '........'];
  TL.bones = ['........', '.m......', '..m.....', '...m.m..', '.....m..', '....m.m.', '........', '........'];
  TL.cracks = ['........', '...d....', '...dd...', '..d..d..', '.d....d.', '........', '........', '........'];
  TL.reeds = ['........', '.m...m..', '.m.m.m..', '.m.m.m..', '.d.d.d..', '........', '........', '........'];
  TL.moss = ['........', '.dd.....', 'dddd....', '.dd..d..', '....ddd.', '.....d..', '........', '........'];
  TL.stones = ['........', '........', '..d.....', '.dmd....', '..d...d.', '.....dmd', '......d.', '........'];
  TL.drift = ['........', '........', '..mmm...', '.m...m..', '........', '....mmm.', '...m....', '........'];
  TL.flag = ['........', '.w......', '.wmm....', '.wm.....', '.w......', '.w......', '........', '........'];
  TL.dune = ['........', '........', '...ddd..', '.dd...d.', '........', '..ddd...', '.d...dd.', '........'];
  TL.skull = ['........', '........', '...mm...', '..mKKm..', '..mmmm..', '...mm...', '........', '........'];
  TL.embers = ['........', '..m.....', '......d.', '...g....', '.d......', '.....m..', '........', '........'];
  TL.carpet = ['dmddddmd', 'dmddddmd', 'dmddddmd', 'dmddddmd', 'dmddddmd', 'dmddddmd', 'dmddddmd', 'dmddddmd'];
  TL.candles = ['........', '..g.....', '..w..g..', '..w..w..', '.ddd.w..', '....ddd.', '........', '........'];
  TL.spores = ['........', '..m.....', '......m.', '...d....', '.m......', '.....d..', '..m.....', '........'];
  TL.webfloor = ['m.....m.', '.m...m..', '..m.m...', '...m....', '..m.m...', '.m...m..', 'm.....m.', '........'];
  TL.cobbles = ['dd.ddd.d', '........', 'd.ddd.dd', '........', 'dd.ddd.d', '........', 'd.ddd.dd', '........'];
  TL.puddle = ['........', '........', '..dddd..', '.dddmdd.', '..dddd..', '........', '........', '........'];
  TL.rail = ['........', '.d.d.d.d', 'mmmmmmmm', '.d.d.d.d', '.d.d.d.d', 'mmmmmmmm', '.d.d.d.d', '........'];
  TL.pages = ['........', '.ww.....', '.www....', '........', '....ww..', '...www..', '........', '........'];
  TL.petals = ['........', '..m.....', '......m.', '...m....', '........', '.m...m..', '........', '........'];
  TL.spears = ['m.......', '.m......', '..m.....', '...m....', '........', '.....d..', '....d...', '........'];
  TL.shells = ['........', '..w.....', '......w.', '........', '...ww...', '........', '.w......', '........'];
  TL.runes = ['........', '..m.m...', '...m....', '..m.m...', '........', '....mm..', '.....m..', '........'];
  TL.opengrave = ['dddddddd', 'dKKKKKKd', 'dKKKKKKd', 'dKKKKKKd', 'dKKKKKKd', 'dKKKKKKd', 'dddddddd', '.mmmmmm.'];
  // generic hazards
  TL.bramble = ['m.m..m.m', '.mwm.mw.', 'mm.mmm.m', '.m.w.mm.', 'm.mm.m.w', '.wm.mmm.', 'mm.m..mm', '.m.mm.m.'];
  TL.web = ['w..w..w.', '.w.w.w..', '..www...', 'wwwwwww.', '..www...', '.w.w.w..', 'w..w..w.', '........'];
  TL.crack = ['.dddddd.', 'ddddwddd', 'dddwdddd', 'ddwwdddd', 'dddwwddd', 'ddddwdwd', 'dddwdddd', '.dddddd.'];
  TL.bars = ['.m.m.m.m', 'wwwwwwww', '.m.m.m.m', '.m.m.m.m', '.m.m.m.m', '.m.m.m.m', 'wwwwwwww', '.m.m.m.m'];
  TL.bridge = ['mmmmmmmm', 'dddddddd', 'mmmmmmmm', 'dddddddd', 'mmmmmmmm', 'dddddddd', 'mmmmmmmm', 'dddddddd'];

  // ---------------------------------------------------------------- palettes and caching
  const pals = {};
  G.pal = function (th) {
    const id = th.id || th;
    if (pals[id]) return pals[id];
    const p = th.pal || G.THEMES[id].pal;
    const P = { id, k: p[0], d: p[1], m: p[2], w: p[3], r: G.COL.red, g: G.COL.gold, i: G.COL.ice, K: '#000000' };
    pals[id] = P;
    return P;
  };
  // a palette with some colors swapped (for tinted foes)
  G.tint = function (pal, over) {
    const id = pal.id + '~' + Object.values(over).join('');
    if (pals[id]) return pals[id];
    const P = Object.assign({}, pal, over, { id });
    pals[id] = P;
    return P;
  };

  const cache = {};
  // mode: 0 normal, 1 white flash, 2 eyes only, 3 dark silhouette
  G.sprite = function (rows, key, pal, flip, mode) {
    const ck = key + '|' + pal.id + '|' + (flip ? 1 : 0) + '|' + (mode || 0);
    let c = cache[ck];
    if (c) return c;
    const h = rows.length, w = rows[0].length;
    c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let i = 0; i < w; i++) {
        const ch = row[i];
        if (ch === '.' || ch === undefined || ch === ' ') continue;
        let col;
        if (mode === 1) col = '#ffffff';
        else if (mode === 2) { if (ch !== 'r' && ch !== 'g') continue; col = pal[ch]; }
        else if (mode === 3) col = pal.k;
        else col = pal[ch];
        if (!col) continue;
        x.fillStyle = col;
        x.fillRect(flip ? w - 1 - i : i, y, 1, 1);
      }
    }
    cache[ck] = c;
    return c;
  };
  G.spr = function (name, frame, pal, flip, mode) {
    const set = S[name];
    if (!set) return null;
    const f = set[(frame || 0) % set.length];
    return G.sprite(f, name + ':' + ((frame || 0) % set.length), pal, flip, mode);
  };
  G.drawSpr = function (ctx, name, frame, x, y, pal, flip, mode) {
    const c = G.spr(name, frame, pal, flip, mode);
    if (c) ctx.drawImage(c, Math.round(x), Math.round(y));
    return c;
  };
  G.tileSpr = function (name, pal) {
    const rows = TL[name];
    if (!rows) return null;
    return G.sprite(rows, 't:' + name, pal, false, 0);
  };

  // ---------------------------------------------------------------- room tiles
  const LAVA_A = '#c8401c', LAVA_B = '#ff8a2a';
  function isT(room, x, y, t) {
    if (x < 0 || y < 0 || x >= G.RW || y >= G.RH) return false;
    return room.t[G.I(x, y)] === t;
  }
  const BLOCKY = { house: 1, ruin: 1, bonewall: 1, brick: 1, stone: 1, cavewall: 1, house: 1, crag: 1, shelf: 1, hedge: 1, basalt: 1 };

  function drawFloorDot(ctx, room, x, y, pal) {
    const v = room.v[G.I(x, y)];
    if (v % 11 === 0) { ctx.fillStyle = pal.d; ctx.fillRect(x * 8 + (v & 7), y * 8 + ((v >> 3) & 7), 1, 1); }
  }

  G.drawTile = function (ctx, room, x, y) {
    const th = room.th;
    const pal = G.pal(th);
    const i = G.I(x, y);
    const t = room.t[i];
    const px = x * 8, py = y * 8;
    ctx.fillStyle = pal.k;
    ctx.fillRect(px, py, 8, 8);
    if (room.hide[i]) { drawFloorDot(ctx, room, x, y, pal); return; }
    const v = room.v[i];
    let name = null;
    switch (t) {
      case T.FLOOR: drawFloorDot(ctx, room, x, y, pal); return;
      case T.DECOR: name = th.decor[0]; break;
      case T.DECOR2: name = (room.spec && room.spec.decor2) || th.decor[1]; break;
      case T.WALL: case T.ILLUS: name = th.wall; break;
      case T.WALL2: name = (room.spec && room.spec.wall2) || th.wall2; break;
      case T.FENCE: name = th.fence; break;
      case T.BRAMBLE: name = th.bramble || 'bramble'; break;
      case T.CRACK: name = 'crack'; break;
      case T.BARS: name = 'bars'; break;
      case T.BRIDGE: name = 'bridge'; break;
      case T.WATER: {
        ctx.fillStyle = pal.d; ctx.fillRect(px, py, 8, 8);
        if (!isT(room, x, y - 1, T.WATER) && !isT(room, x, y - 1, T.ICE)) { ctx.fillStyle = pal.m; ctx.fillRect(px, py, 8, 1); }
        return;
      }
      case T.ICE: {
        ctx.fillStyle = G.mixHex(pal.d, G.COL.ice, 0.55); ctx.fillRect(px, py, 8, 8);
        ctx.fillStyle = G.COL.ice;
        ctx.fillRect(px + (v & 3) + 1, py + 2, 3, 1); ctx.fillRect(px + 4, py + 5 + (v & 1), 2, 1);
        return;
      }
      case T.SLICK: {
        ctx.fillStyle = pal.d;
        ctx.fillRect(px + (v & 3), py + 2 + ((v >> 2) & 3), 3, 1);
        ctx.fillRect(px + 3 + ((v >> 4) & 3), py + 6, 2, 1);
        return;
      }
      case T.SHALLOW: {
        ctx.fillStyle = pal.d;
        for (let k = 0; k < 8; k += 2) ctx.fillRect(px + ((k + (y & 1)) % 8), py + k, 1, 1);
        ctx.fillRect(px + (v & 7), py + ((v >> 3) & 7), 2, 1);
        return;
      }
      case T.PIT: {
        ctx.fillStyle = '#000'; ctx.fillRect(px, py, 8, 8);
        ctx.fillStyle = pal.d;
        for (let k = 0; k < 8; k++) { const q = (k + x * 8 + y * 8) % 4; if (q === 0) for (let j = 0; j < 8; j++) if ((j + k) % 4 === 0) ctx.fillRect(px + j, py + k, 1, 1); }
        if (!isT(room, x, y - 1, T.PIT)) { ctx.fillStyle = pal.m; ctx.fillRect(px, py, 8, 1); ctx.fillStyle = pal.d; ctx.fillRect(px, py + 1, 8, 2); }
        ctx.fillStyle = pal.d;
        if (!isT(room, x - 1, y, T.PIT)) ctx.fillRect(px, py, 1, 8);
        if (!isT(room, x + 1, y, T.PIT)) ctx.fillRect(px + 7, py, 1, 8);
        return;
      }
      case T.LAVA: {
        ctx.fillStyle = LAVA_A; ctx.fillRect(px, py, 8, 8);
        ctx.fillStyle = LAVA_B; ctx.fillRect(px + (v & 3) + 1, py + ((v >> 2) & 3) + 1, 2, 1);
        if (!isT(room, x, y - 1, T.LAVA)) { ctx.fillStyle = G.COL.gold; ctx.fillRect(px, py, 8, 1); }
        return;
      }
      case T.COOLED: {
        ctx.fillStyle = '#2a1a16'; ctx.fillRect(px, py, 8, 8);
        ctx.fillStyle = '#5a2a1a'; ctx.fillRect(px + 1, py + 3, 3, 1); ctx.fillRect(px + 4, py + 6, 3, 1);
        return;
      }
      default: return;
    }
    const spr = G.tileSpr(name, pal);
    if (spr) ctx.drawImage(spr, px, py);
    if ((t === T.WALL || t === T.ILLUS) && BLOCKY[name]) {
      const same = (xx, yy) => { const tt = xx < 0 || yy < 0 || xx >= G.RW || yy >= G.RH ? T.WALL : room.t[G.I(xx, yy)]; return tt === T.WALL || tt === T.ILLUS; };
      if (!same(x, y - 1)) { ctx.fillStyle = pal.m; ctx.fillRect(px, py, 8, 1); }
      if (!same(x, y + 1)) { ctx.fillStyle = '#000'; ctx.fillRect(px, py + 7, 8, 1); }
    }
  };

  G.renderRoom = function (room) {
    if (!room.canvas) {
      room.canvas = document.createElement('canvas');
      room.canvas.width = G.PW; room.canvas.height = G.PH;
    }
    const ctx = room.canvas.getContext('2d');
    for (let y = 0; y < G.RH; y++) for (let x = 0; x < G.RW; x++) G.drawTile(ctx, room, x, y);
    room.dirty = false;
    room.anim = [];
    for (let i = 0; i < room.t.length; i++) {
      const t = room.t[i];
      if (t === T.WATER || t === T.LAVA || t === T.ILLUS || t === T.ICE || t === T.COOLED) room.anim.push(i);
    }
  };

  // animated overlay: water ripples, lava glow, false walls under the Seer's Eye
  G.drawAnimTiles = function (ctx, room, time, oy) {
    const pal = G.pal(room.th);
    const eye = G.has('EYE');
    for (const i of room.anim) {
      const t = room.t[i];
      const x = i % G.RW, y = (i / G.RW) | 0;
      const px = x * 8, py = y * 8 + oy;
      const v = room.v[i];
      if (t === T.WATER) {
        const ph = ((time * 1.6 + v / 40) | 0) % 3;
        ctx.fillStyle = pal.m;
        ctx.fillRect(px + ((v + ph * 3) & 7) - 1, py + 3 + (v & 1) * 2, 3, 1);
      } else if (t === T.LAVA) {
        const ph = Math.sin(time * 3 + v);
        if (ph > 0.6) { ctx.fillStyle = G.COL.gold; ctx.fillRect(px + (v & 7), py + ((v >> 3) & 7), 1, 1); }
      } else if (t === T.ILLUS && eye) {
        if (((time * 4) | 0) % 2 === 0) { ctx.fillStyle = pal.k; for (let k = 0; k < 8; k += 2) for (let j = (k / 2) % 2; j < 8; j += 2) ctx.fillRect(px + j, py + k, 1, 1); }
        ctx.fillStyle = G.COL.gold;
        ctx.fillRect(px + 3, py + 3, 2, 2);
      } else if (t === T.ICE || t === T.COOLED) {
        const tl = room.thaw && room.thaw[i];
        if (tl !== undefined && tl < 2.5 && ((time * 8) | 0) % 2 === 0) {
          ctx.fillStyle = t === T.ICE ? pal.d : LAVA_A;
          ctx.fillRect(px + 1, py + 1, 6, 6);
        }
      }
    }
  };

  // big door facades
  G.drawDoor = function (ctx, o, pal, oy, time) {
    const px = o.tx * 8, py = o.ty * 8 + oy;
    const d = pal.d, m = pal.m, w = pal.w, K = '#000';
    const rect = (x, y, ww, hh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
    if (o.style === 'stairs') {
      G.drawSpr(ctx, 'stairs', 0, px, py, pal);
      return;
    }
    if (o.style === 'well') {
      G.drawSpr(ctx, 'well', 0, px, py, pal);
      if (!o.locked) { const a = 0.5 + 0.5 * Math.sin(time * 3); ctx.globalAlpha = a; rect(px + 2, py + 2, 4, 3, G.COL.gold); ctx.globalAlpha = 1; }
      return;
    }
    // facade 24x16 over (tx-1..tx+1, ty-1..ty)
    const fx = px - 8, fy = py - 8;
    if (o.style === 'crypt') {
      rect(fx, fy + 2, 24, 14, d); rect(fx, fy + 2, 24, 1, w); rect(fx + 2, fy, 20, 2, m);
      rect(fx + 10, fy - 3, 4, 3, w); rect(fx + 11, fy - 5, 2, 2, w);
      rect(fx + 1, fy + 4, 2, 12, m); rect(fx + 21, fy + 4, 2, 12, m);
    } else if (o.style === 'cave' || o.style === 'mine') {
      rect(fx + 2, fy + 1, 20, 15, d); rect(fx, fy + 4, 24, 12, d);
      rect(fx + 4, fy, 16, 1, m); rect(fx + 1, fy + 4, 1, 4, m); rect(fx + 22, fy + 4, 1, 4, m);
      if (o.style === 'mine') { rect(fx + 5, fy + 5, 2, 11, m); rect(fx + 17, fy + 5, 2, 11, m); rect(fx + 5, fy + 5, 14, 2, m); }
    } else {
      rect(fx, fy, 24, 16, d);
      for (let k = 0; k < 3; k++) rect(fx, fy + 4 + k * 4, 24, 1, K);
      rect(fx, fy, 24, 1, m);
    }
    // doorway
    rect(px, py + 1, 8, 7, K); rect(px + 1, py, 6, 1, K);
    if (o.locked) {
      ctx.fillStyle = w;
      if (o.req === 'LANTERN') { rect(px + 1, py + 3, 6, 1, w); rect(px + 3, py + 1, 2, 6, w); }
    }
  };
})();
