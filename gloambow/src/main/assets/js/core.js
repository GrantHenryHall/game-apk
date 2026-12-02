'use strict';
// GLOAMBOW core: constants, tiles, random numbers, noise, math, save data.
(function () {
  const G = (window.G = window.G || {});

  G.TS = 8;            // tile size in pixels
  G.RW = 20;           // room width in tiles
  G.RH = 13;           // room height in tiles
  G.W = 160;           // canvas width
  G.H = 112;           // canvas height
  G.TOP = 8;           // HUD strip height; the room is drawn below it
  G.PW = G.RW * G.TS;  // room pixel width (160)
  G.PH = G.RH * G.TS;  // room pixel height (104)
  G.SEED = 90210;

  // ---- tiles ---------------------------------------------------------------
  const T = (G.T = {
    FLOOR: 0, WALL: 1, WALL2: 2, WATER: 3, ICE: 4, PIT: 5, LAVA: 6, BRAMBLE: 7,
    CRACK: 8, ILLUS: 9, DECOR: 10, SHALLOW: 11, BARS: 12, BRIDGE: 13, FENCE: 14,
    COOLED: 15, SLICK: 16, DECOR2: 17,
  });
  const N = 18;
  const mk = (list) => { const a = new Uint8Array(N); list.forEach((t) => (a[t] = 1)); return a; };
  // blocks walking for normal ground movers
  G.SOLID = mk([T.WALL, T.WALL2, T.WATER, T.PIT, T.LAVA, T.BRAMBLE, T.CRACK, T.ILLUS, T.BARS, T.FENCE]);
  // blocks things that fly (bats, crows): only tall things
  G.TALL = mk([T.WALL, T.WALL2, T.BRAMBLE, T.CRACK, T.ILLUS, T.BARS]);
  // stops arrows and bullets
  G.BLOCKSHOT = mk([T.WALL, T.WALL2, T.BRAMBLE, T.CRACK, T.ILLUS, T.BARS]);
  G.SLIPPERY = mk([T.ICE, T.SLICK]);
  G.HAZARD = mk([T.PIT, T.LAVA, T.WATER]);

  // ---- random ----------------------------------------------------------------
  G.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  G.hash = function () {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < arguments.length; i++) {
      h ^= arguments[i] | 0;
      h = Math.imul(h, 16777619);
      h ^= h >>> 13;
      h = Math.imul(h, 0x5bd1e995);
      h ^= h >>> 15;
    }
    return h >>> 0;
  };
  G.strHash = function (s) {
    let h = 7;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 2654435761) >>> 0;
    return h >>> 0;
  };
  G.irand = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  G.pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  G.shuffle = function (r, arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  };
  // smooth value noise in world tile space
  G.noise = function (seed) {
    const h = (a, b) => (G.hash(a, b, seed) & 0xffff) / 0xffff;
    return function (x, y) {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  };
  // two octaves
  G.fbm = function (seed) {
    const n1 = G.noise(seed), n2 = G.noise(seed + 77);
    return (x, y) => n1(x, y) * 0.68 + n2(x * 2.1, y * 2.1) * 0.32;
  };

  // ---- math ---------------------------------------------------------------------
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  G.ang = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
  G.approach = (v, t, d) => (v < t ? Math.min(v + d, t) : Math.max(v - d, t));
  G.angDiff = function (a, b) {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  };
  G.DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
  G.OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };

  // ---- global colors (themes supply their own four) ----------------------------
  G.COL = {
    red: '#d63c46', gold: '#f2b442', ice: '#a6ecff', black: '#000000', white: '#ffffff',
    soul: '#cfe6ff', blood: '#8a1c26',
  };
  G.hexToRgb = function (h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  G.mixHex = function (a, b, t) {
    const A = G.hexToRgb(a), B = G.hexToRgb(b);
    const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  };

  // ---- save data ---------------------------------------------------------------------
  const SAVE_KEY = 'gloambow_save_v1';
  const OPT_KEY = 'gloambow_opts_v1';
  G.newSave = function () {
    return {
      v: 1, started: false, done: false,
      items: {},      // ability / quest items held
      given: {},      // quest items already handed over
      flags: {},      // misc story flags, chest ids, bosses
      mods: {},       // per-room tile overrides: { 'x,y': { idx: tile } }
      visited: {},    // rooms seen (for the map)
      lit: {},        // shrines kindled: { roomKey: true }
      shrine: null,   // respawn room key
      souls: 0, maxhp: 3, embers: 0, sigils: 0,
      deaths: 0, time: 0, kills: 0,
    };
  };
  G.defaultOpts = function () {
    return { music: 0.7, sfx: 0.85, curse: true, assist: true, shake: true, haptic: true };
  };
  G.loadSave = function () {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (s && s.v === 1) return Object.assign(G.newSave(), s);
    } catch (e) { /* corrupted save: start over */ }
    return null;
  };
  G.writeSave = function () {
    if (!G.save) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); } catch (e) { /* storage full */ }
  };
  G.wipeSave = function () {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  };
  G.loadOpts = function () {
    try {
      const o = JSON.parse(localStorage.getItem(OPT_KEY) || 'null');
      if (o) return Object.assign(G.defaultOpts(), o);
    } catch (e) { /* ignore */ }
    return G.defaultOpts();
  };
  G.writeOpts = function () {
    try { localStorage.setItem(OPT_KEY, JSON.stringify(G.opts)); } catch (e) { /* ignore */ }
  };
  G.has = (item) => !!(G.save && G.save.items[item]);
  G.flag = (f) => !!(G.save && G.save.flags[f]);
  G.setFlag = (f, v) => { G.save.flags[f] = v === undefined ? true : v; };
})();
