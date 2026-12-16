'use strict';
// Sunreef: game flow, camera, HUD and menus.

const SAVE_KEY = 'sunreef-save-v1';
const FONT = 'Fredoka, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const View = { cv: null, g: null, dpr: 1, W: 0, H: 0, u: 1, safe: { l: 0, r: 0, t: 0, b: 0 }, cssW: 0, cssH: 0 };

// ======================================================================= play session
const G = {
  state: 'boot', t: 0, world: null, player: null, cam: { x: 0, y: 0, w: 800, h: 480 },
  shakeA: 0, levelIdx: 0, gems: 0, stars: [false, false, false], checkpoint: null, timer: 0,
  combo: 0, comboT: 0, banner: 0, stateT: 0, arena: false, arenaDone: false, fade: 0, flash: 0,
  results: null, hintT: 0, bossMusic: false,
  save: { unlocked: 1, levels: {}, music: true, sfx: true, seenHint: false },

  shake(a) { this.shakeA = Math.max(this.shakeA, a); },
  startLevel(i) {
    this.levelIdx = i;
    const w = this.world = new World(LEVELS[i], i);
    Scene.setTheme(w.theme);
    this.player = new Player(w.spawn.x, w.spawn.y);
    this.gems = 0; this.stars = [false, false, false]; this.timer = 0; this.combo = 0;
    this.checkpoint = { x: w.spawn.x, y: w.spawn.y };
    const st = w.items.filter(it => it.kind === 'star').sort((a, b) => a.x - b.x);
    st.forEach((s, k) => (s.idx = k));
    this.arena = false; this.arenaDone = false; this.bossMusic = false; this.wallDropT = 0; this.wallRise = 0;
    FX.list.length = 0;
    this.cam.x = clamp(this.player.cx - this.cam.w * 0.4, 0, Math.max(0, w.w - this.cam.w));
    this.cam.y = camBase();
    this.banner = 3.2; this.fade = 1;
    this.hintT = (!this.save.seenHint || i === 0) ? 7 : 0;
    this.state = 'play'; this.stateT = 0;
    Input.releaseAll();
    Sound.music(w.theme.song);
  },
  gotGem(x, y, col = '#FFFFFF') {
    this.gems++;
    if (this.comboT <= 0) this.combo = 0;
    Sound.play('gem', this.combo++);
    this.comboT = 0.9;
    FX.sparkle(x, y, 5, 70, col);
    if (this.gems % 50 === 0 && this.player.hearts < 3) { this.player.hearts++; FX.text(this.player.cx, this.player.y - 16, 'Heart refilled!', '#FFB8D8'); Sound.play('heart'); }
  },
  bonusGem(x, y) { this.gotGem(x, y, '#FFE45C'); FX.text(x, y - 10, '+1', '#FFF6B0', 13); },
  gotStar(item) {
    this.stars[item.idx ?? 0] = true;
    Sound.play('star');
    FX.sparkle(item.x, item.y, 16, 150, '#FFE45C'); FX.stars(item.x, item.y, 10); FX.ring(item.x, item.y, '#FFE45C', 40);
    FX.text(item.x, item.y - 26, 'Starfish ' + this.stars.filter(Boolean).length + ' of 3!', '#FFF1A8', 16);
    this.player.happy = 1;
  },
  gotHeart(x, y) {
    if (this.player.hearts < 3) this.player.hearts++;
    Sound.play('heart'); FX.sparkle(x, y, 10, 100, '#FF9ACB'); FX.ring(x, y, '#FF9ACB', 30);
  },
  setCheckpoint(x, base) { this.checkpoint = { x, y: base }; },
  fellIn() {
    if (this.state !== 'play') return;
    const p = this.player;
    p.hearts--;
    Sound.play('hurt');
    this.flash = 0.5;
    if (p.hearts <= 0) { this.outOfHearts(); return; }
    const hearts = p.hearts;
    p.reset(p.safe.x, p.safe.y); p.hearts = hearts; p.inv = 1.6;
    FX.bubbles(p.cx, p.cy, 12, 14, 80);
  },
  outOfHearts() {
    this.state = 'oops'; this.stateT = 0;
    this.player.frozen = true; this.player.hurtT = 1.6;
    Sound.jingle('oops');
  },
  respawn() {
    const c = this.checkpoint, p = this.player, w = this.world;
    p.reset(c.x, c.y); p.hearts = 3; p.inv = 1.5;
    if (w.arenaX != null && c.x < w.arenaX && this.arena) {
      this.arena = false; w.wallsUp = false;
      const b = w.boss;
      if (b) { b.setState('idle'); b.x = b.homeX ?? b.x; b.y = b.homeY ?? b.y; b.vx = 0; b.vy = 0; b.say = null; }
      w.ents = w.ents.filter(e => !(e instanceof Shockwave));
      Sound.music(w.theme.song); this.bossMusic = false;
    }
    this.cam.x = clamp(p.cx - this.cam.w * 0.4, 0, Math.max(0, w.w - this.cam.w));
    this.state = 'play'; this.fade = 1;
    FX.bubbles(p.cx, p.cy, 14, 16, 80);
  },
  levelClear(shrine) {
    this.state = 'clear'; this.stateT = 0;
    this.player.frozen = true; this.player.happy = 99;
    this.clearShrine = shrine;
    Sound.stopMusic();
    Sound.jingle('clear'); Sound.play('pearl');
    FX.sparkle(shrine.x, shrine.base - 60, 24, 200, '#FFE45C');
    const w = this.world, id = w.def.id;
    const prev = this.save.levels[id] || { done: false, stars: [false, false, false], gems: 0, time: 0 };
    const rec = {
      done: true, stars: prev.stars.map((s, k) => s || this.stars[k]), gems: Math.max(prev.gems, this.gems),
      time: prev.time ? Math.min(prev.time, this.timer) : this.timer,
    };
    this.save.levels[id] = rec;
    this.save.unlocked = Math.max(this.save.unlocked, Math.min(LEVELS.length, this.levelIdx + 2));
    this.save.seenHint = true;
    this.results = { gems: this.gems, total: w.totalGems, stars: this.stars.slice(), time: this.timer, best: rec, last: this.levelIdx === LEVELS.length - 1 };
    persist();
  },
  startArena() {
    const w = this.world;
    this.arena = true; w.wallsUp = true; this.wallRise = 0;
    const b = w.boss;
    b.homeX = b.homeX ?? b.x; b.homeY = b.homeY ?? b.y;
    b.setState('intro');
    b.speak('Who swims into MY palace? These pearls keep my shell toasty! Shoo!', 2.6);
    Sound.music('carnival'); this.bossMusic = true;
    Sound.play('slam'); this.shake(8);
  },
  bossDefeated() {
    const w = this.world;
    this.arena = false; this.arenaDone = true;
    this.wallDropT = 1.5;
    Sound.music('title');
    FX.stars(w.boss.x + 50, w.boss.y, 16);
  },
  arenaBounds() {
    const w = this.world;
    const L = Math.min(...w.wallCols) * TILE + TILE, R = Math.max(...w.wallCols) * TILE;
    return [L, R];
  },
};

// The camera shows a little less than the full level height so Lolo and friends read big on
// phones; it rests just above the bottom of the reef floor and follows upward when needed.
const VIEW_H = 404;
function camBase() { return LEVEL_H - 14 - G.cam.h; }

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.save)); } catch (e) { /* private mode: keep going */ }
}
function loadSave(extra) {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { s = null; }
  const pickBest = (a, b) => (!a ? b : !b ? a : (a.unlocked || 0) >= (b.unlocked || 0) ? a : b);
  s = pickBest(s, extra && extra.unlocked ? extra : null);
  if (s && typeof s === 'object') G.save = Object.assign(G.save, s, { levels: Object.assign({}, s.levels || {}) });
}

// ======================================================================= UI helpers
function font(size, w = 700) { return `${w} ${Math.round(size)}px ${FONT}`; }
function txt(g, s, x, y, size, fill = '#FFFFFF', align = 'center', stroke = '#0C6F93', w = 700) {
  g.font = font(size, w); g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = Math.max(2, size * 0.2); g.strokeStyle = stroke; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}
function panel(g, x, y, w, h, r) {
  g.save();
  g.shadowColor = 'rgba(8,60,90,0.35)'; g.shadowBlur = r; g.shadowOffsetY = r * 0.3;
  g.fillStyle = 'rgba(255,255,255,0.94)';
  g.beginPath(); rrect(g, x, y, w, h, r); g.fill();
  g.restore();
  g.strokeStyle = '#7FDDEA'; g.lineWidth = Math.max(2, r * 0.18);
  g.beginPath(); rrect(g, x, y, w, h, r); g.stroke();
}

const Game = {
  last: 0, buttons: [], focus: 0, awake: false, frameMs: [], titleWorld: null, mapSel: 0, mapT: 0, endT: 0,
  loadT: 0, fontsReady: false, prevFocusState: '',

  boot(data) {
    View.cv = document.getElementById('c');
    View.g = View.cv.getContext('2d');
    loadSave(data);
    Sound.setMusicOn(G.save.music); Sound.setSfxOn(G.save.sfx);
    window.claude?.hot?.snapshot?.(() => G.save);
    Input.init(View.cv, () => G.state, (x, y) => this.pauseHit(x, y));
    addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') this.pause(); });
    screen.orientation?.addEventListener?.('change', () => setTimeout(() => this.resize(), 120));
    this.resize();
    const fl = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 40px Fredoka'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
    fl.then(() => { this.fontsReady = true; }, () => { this.fontsReady = true; });
    document.getElementById('load')?.remove();
    G.state = 'boot';
    requestAnimationFrame(ts => this.loop(ts));
  },
  pauseHit(x, y) {
    const u = View.u;
    return x > View.W - View.safe.r - 70 * u && y < View.safe.t + 64 * u;
  },
  // called from inside a real user gesture (pointerup / keydown)
  gesture(touch) {
    Sound.init();
    if (touch && !this.triedFs && G.state === 'title') { this.triedFs = true; this.fullscreen(); }
  },
  wake() {
    Sound.init();
    if (!this.awake) {
      this.awake = true;
      if (G.state === 'title') Sound.music('title');
    }
  },
  fullscreen() {
    const d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        const pr = req.call(el, { navigationUI: 'hide' });
        if (pr && pr.then) pr.then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {});
      }
    } catch (e) { /* the frame may not allow fullscreen; the page already fills the window */ }
  },
  canFullscreen() { const el = document.documentElement; return !!(el.requestFullscreen || el.webkitRequestFullscreen) && document.fullscreenEnabled !== false; },

  resize() {
    const cv = View.cv;
    const cssW = innerWidth, cssH = innerHeight;
    const touch = isTouchDevice();
    const q = Scene.quality;
    const maxPx = (touch ? 1.35e6 : 2.4e6) * q * q;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (cssW * cssH * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (cssW * cssH));
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    View.dpr = dpr; View.W = cv.width; View.H = cv.height; View.cssW = cssW; View.cssH = cssH;
    let s = cv.height / VIEW_H;
    if (cv.width / s < 440) s = cv.width / 440;
    if (cv.width / s > 1150) s = cv.width / 1150;
    Art.setScale(s);
    G.cam.w = cv.width / s; G.cam.h = cv.height / s;
    View.u = clamp(Math.min(cv.width / 800, cv.height / 450), 0.55, 3);
    const sd = getComputedStyle(document.getElementById('safe'));
    View.safe = { l: parseFloat(sd.paddingLeft) * dpr || 0, r: parseFloat(sd.paddingRight) * dpr || 0, t: parseFloat(sd.paddingTop) * dpr || 0, b: parseFloat(sd.paddingBottom) * dpr || 0 };
    if (G.world) G.world.invalidate();
    if (this.titleWorld) this.titleWorld.invalidate();
    Scene.invalidate(); Scene.scratch = null;
  },

  // ------------------------------------------------------------ main loop
  loop(ts) {
    requestAnimationFrame(t2 => this.loop(t2));
    const dt = Math.min(0.05, Math.max(0, (ts - (this.last || ts)) / 1000));
    this.last = ts;
    this.watchPerf(dt);
    Input.poll();
    Sound.tick();
    G.t += dt;
    try {
      this.update(dt);
      this.render(dt);
    } catch (err) {
      console.error(err);
    }
    Input.clearPresses(); Input.clearNav();
  },
  watchPerf(dt) {
    if (G.state !== 'play') { this.frameMs.length = 0; return; }
    this.frameMs.push(dt * 1000);
    if (this.frameMs.length >= 150) {
      const avg = this.frameMs.reduce((a, b) => a + b, 0) / this.frameMs.length;
      this.frameMs.length = 0;
      if (avg > 25 && Scene.quality > 0.55) { Scene.quality = Math.max(0.55, Scene.quality - 0.2); this.resize(); }
    }
  },

  update(dt) {
    switch (G.state) {
      case 'boot': {
        this.loadT += dt;
        const k = Caustics.step(14);
        if (k >= 1 && this.fontsReady && this.loadT > 0.4) {
          this.titleWorld = new World(LEVELS[0], 0);
          Scene.setTheme(THEMES.shallows);
          G.state = 'title'; G.fade = 1;
          G.cam.y = camBase();
        }
        break;
      }
      case 'title': {
        const w = this.titleWorld;
        G.cam.x = (G.t * 24) % Math.max(1, w.w - G.cam.w - 200);
        G.cam.y = camBase();
        Scene.updateLife(dt, G.cam, null);
        FX.update(dt);
        if (Input.nav.confirm && this.awake && this.titleReady) { this.toMap(); break; }
        if (this.awake) { this.titleReady = true; this.uiNav(); }
        break;
      }
      case 'map': this.updateMap(dt); break;
      case 'play': this.updatePlay(dt); break;
      case 'pause':
        if (Input.nav.back) this.resume();
        this.uiNav();
        break;
      case 'oops':
        G.stateT += dt;
        this.updatePlay(dt, true);
        if (G.stateT > 1.7) G.respawn();
        break;
      case 'clear':
        G.stateT += dt;
        this.updatePlay(dt, true);
        if (G.stateT > 3.8) { G.state = 'results'; G.stateT = 0; this.focus = 0; Sound.music('map'); }
        break;
      case 'results':
        G.stateT += dt;
        Scene.updateLife(dt, G.cam, G.player);
        FX.update(dt);
        this.uiNav();
        break;
      case 'ending':
        this.endT += dt;
        G.cam.x += dt * 30;
        Scene.updateLife(dt, G.cam, null);
        if (Math.random() < dt * 3) FX.sparkle(G.cam.x + rnd(0, G.cam.w), G.cam.y + rnd(0, G.cam.h * 0.7), 8, 120, rpick(['#FFE45C', '#FF9ACB', '#7DF0FF']));
        if (Math.random() < dt * 6) FX.bubbles(G.cam.x + rnd(0, G.cam.w), LEVEL_H - 20, 2, 10, 80);
        FX.update(dt);
        this.uiNav();
        break;
    }
    if (G.fade > 0) G.fade = Math.max(0, G.fade - dt * 2.2);
    if (G.flash > 0) G.flash = Math.max(0, G.flash - dt * 2);
  },

  updatePlay(dt, passive = false) {
    const w = G.world, p = G.player, cam = G.cam;
    if (!passive) {
      G.timer += dt;
      if (Input.nav.back) { this.pause(); return; }
      for (const c of Input.clicks) if (this.pauseHit(c.x, c.y)) { this.pause(); return; }
      if (Input.state.x || Input.state.jumpPressed) G.hintT = Math.min(G.hintT, 2.5);
    }
    G.banner -= dt; G.hintT -= dt; G.comboT -= dt;
    // physics in small steps so nothing tunnels through the reef
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    const x0 = cam.x - 640, x1 = cam.x + cam.w + 640;
    for (let i = 0; i < steps; i++) {
      for (const e of w.ents) {
        const ex = e.x ?? e.cx ?? e.x0 ?? 0;
        if (e instanceof Boss || e instanceof Shockwave || (ex > x0 && ex < x1)) e.update(h);
      }
      p.update(h);
      if (i === 0) Input.clearPresses();
      // keep Lolo inside the boss arena
      if (G.arena) { const [L, R] = G.arenaBounds(); if (p.x < L) { p.x = L; p.vx = Math.max(0, p.vx); } if (p.x + p.w > R) { p.x = R - p.w; p.vx = Math.min(0, p.vx); } }
    }
    for (const it of w.items) if (it.x > x0 && it.x < x1) it.update(dt, p);
    w.items = w.items.filter(it => it.alive);
    w.ents = w.ents.filter(e => e.alive);
    w.platforms = w.platforms.filter(e => e.alive);
    if (w.arenaX != null && !G.arena && !G.arenaDone && p.x > w.arenaX + 20 && G.state === 'play') G.startArena();
    if (G.arena) G.wallRise = Math.min(1, (G.wallRise || 0) + dt * 2.5);
    if (G.wallDropT > 0 && (G.wallDropT -= dt) <= 0) {
      w.wallsUp = false; Sound.play('clam');
      for (const c of w.wallCols) for (let y = 60; y < 400; y += 85) FX.sparkle(c * TILE + 16, y, 6, 120, '#FFE45C');
    }
    FX.update(dt);
    Scene.updateLife(dt, cam, p);
    // camera
    const look = p.face * 46 + clamp(p.vx * 0.3, -60, 60);
    let tx = p.cx - cam.w * 0.42 + look;
    let minX = 0, maxX = Math.max(0, w.w - cam.w);
    if (G.arena) {
      const [L, R] = G.arenaBounds();
      if (R - L <= cam.w) { minX = maxX = (L + R) / 2 - cam.w / 2; }
      else { minX = Math.max(minX, L - 40); maxX = Math.min(maxX, R + 40 - cam.w); }
    }
    cam.x = clamp(smooth(cam.x, clamp(tx, minX, maxX), 4.5, dt), minX, maxX);
    const base = camBase();
    let ty = base;
    const topZone = cam.h * 0.2;
    if (p.y - 30 < base + topZone) ty = p.y - 30 - topZone;
    cam.y = smooth(cam.y, Math.min(base, ty), 5, dt);
    G.shakeA = Math.max(0, G.shakeA - dt * 22);
  },

  pause() { G.state = 'pause'; this.focus = 0; Input.releaseAll(); Sound.play('select'); },
  resume() { G.state = 'play'; Input.releaseAll(); Sound.play('back'); },
  toMap() {
    G.state = 'map'; G.fade = 1; this.focus = 0;
    Scene.setTheme(THEMES.shallows);
    this.mapSel = clamp(Math.min(G.save.unlocked - 1, this.mapSel || G.save.unlocked - 1), 0, LEVELS.length - 1);
    G.cam.y = camBase();
    Sound.music('map');
    Sound.play('confirm');
  },

  // ------------------------------------------------------------ menus
  uiNav() {
    const n = this.buttons.length;
    if (!n) return;
    if (this.focus >= n) this.focus = 0;
    if (Input.nav.right || Input.nav.down) { this.focus = (this.focus + 1) % n; Sound.play('select'); }
    if (Input.nav.left || Input.nav.up) { this.focus = (this.focus - 1 + n) % n; Sound.play('select'); }
    if (Input.nav.confirm) { const b = this.buttons[this.focus]; if (b) { b.act(); return; } }
    for (const c of Input.clicks) for (const b of this.buttons) if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) { b.act(); return; }
  },
  button(g, b, i) {
    const u = View.u, focused = this.focus === i && !Input.usedTouch;
    const r = b.h * 0.42;
    g.save();
    g.shadowColor = 'rgba(8,60,90,0.35)'; g.shadowBlur = 8 * u; g.shadowOffsetY = 4 * u;
    g.fillStyle = b.primary ? linGrad(g, 0, b.y, 0, b.y + b.h, ['#FFE266', '#FFB52E', '#FF8C1A']) : linGrad(g, 0, b.y, 0, b.y + b.h, ['#9AF3FF', '#45CDEB', '#1FA4D0']);
    g.beginPath(); rrect(g, b.x, b.y, b.w, b.h, r); g.fill();
    g.restore();
    g.strokeStyle = b.primary ? '#C25E00' : '#0C6F93'; g.lineWidth = 2.5 * u;
    g.beginPath(); rrect(g, b.x, b.y, b.w, b.h, r); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); rrect(g, b.x + r * 0.5, b.y + b.h * 0.12, b.w - r, b.h * 0.28, b.h * 0.14); g.fill();
    if (focused) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 3 * u; g.beginPath(); rrect(g, b.x - 5 * u, b.y - 5 * u, b.w + 10 * u, b.h + 10 * u, r + 5 * u); g.stroke(); }
    txt(g, b.label, b.x + b.w / 2, b.y + b.h * 0.53, b.h * 0.42, '#FFFFFF', 'center', b.primary ? '#B14E00' : '#0A5F80');
  },
  layoutButtons(list, cx, y, bw, bh, gap, cols = list.length) {
    const rows = Math.ceil(list.length / cols);
    const out = [];
    for (let rI = 0; rI < rows; rI++) {
      const row = list.slice(rI * cols, rI * cols + cols);
      const tw = row.length * bw + (row.length - 1) * gap;
      row.forEach((b, i) => out.push({ ...b, x: cx - tw / 2 + i * (bw + gap), y: y + rI * (bh + gap), w: bw, h: bh }));
    }
    return out;
  },

  // ------------------------------------------------------------ map
  mapNodes() {
    const W = View.W, H = View.H, u = View.u;
    const portrait = H > W;
    const n = LEVELS.length;
    return LEVELS.map((L, i) => {
      if (portrait) {
        const row = i < 4 ? 0 : 1, k = i < 4 ? i : i - 4, cnt = i < 4 ? 4 : 3;
        const fx = 0.15 + k * (0.7 / (cnt - 1 || 1));
        return { x: W * (row ? 1 - fx : fx), y: H * (0.42 + row * 0.2) + (k % 2) * 18 * u };
      }
      return { x: W * (0.1 + i * (0.8 / (n - 1))), y: H * (0.42 + (i % 2 ? 0.12 : 0) - (i === n - 1 ? 0.08 : 0)) };
    });
  },
  updateMap(dt) {
    this.mapT += dt;
    G.cam.x += dt * 14; G.cam.y = camBase();
    Scene.updateLife(dt, G.cam, null);
    FX.update(dt);
    const nodes = this.mapNodes(), u = View.u;
    const unlocked = G.save.unlocked;
    if (Input.nav.left && this.mapSel > 0) { this.mapSel--; Sound.play('select'); }
    if (Input.nav.right && this.mapSel < unlocked - 1) { this.mapSel++; Sound.play('select'); }
    if (Input.nav.back) { G.state = 'title'; G.fade = 1; Sound.music('title'); Sound.play('back'); return; }
    if (Input.nav.confirm) { this.play(this.mapSel); return; }
    for (const c of Input.clicks) {
      for (let i = 0; i < nodes.length; i++) {
        if (Math.hypot(c.x - nodes[i].x, c.y - nodes[i].y) < 34 * u) {
          if (i >= unlocked) { Sound.play('bump'); return; }
          if (this.mapSel === i) { this.play(i); return; }
          this.mapSel = i; Sound.play('select'); return;
        }
      }
      for (const b of this.buttons) if (c.x >= b.x && c.x <= b.x + b.w && c.y >= b.y && c.y <= b.y + b.h) { b.act(); return; }
    }
  },
  play(i) {
    Sound.play('confirm');
    this.mapSel = i;
    G.startLevel(i);
  },

  // ------------------------------------------------------------ rendering
  render(dt) {
    const g = View.g, W = View.W, H = View.H;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    this.buttons = [];
    switch (G.state) {
      case 'boot': this.drawBoot(g); return;
      case 'title': this.drawWorld(g, this.titleWorld, false); this.drawTitle(g); break;
      case 'map': this.drawMap(g); break;
      case 'ending': this.drawEnding(g); break;
      default:
        this.drawWorld(g, G.world, true);
        this.drawHUD(g);
        if (G.state === 'pause') this.drawPause(g);
        if (G.state === 'results') this.drawResults(g);
        if (G.state === 'oops') this.drawOops(g);
    }
    if (G.fade > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(150,240,245,${G.fade})`; g.fillRect(0, 0, W, H); }
    if (G.flash > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,255,255,${G.flash * 0.8})`; g.fillRect(0, 0, W, H); }
  },

  drawWorld(g, w, withPlayer) {
    const S = Art.S, t = G.t;
    const sh = G.shakeA;
    const cam = { x: G.cam.x + (sh ? rnd(-sh, sh) : 0), y: G.cam.y + (sh ? rnd(-sh, sh) : 0), w: G.cam.w, h: G.cam.h };
    Scene.drawBack(g, cam, t);
    const wt = () => g.setTransform(S, 0, 0, S, -Math.round(cam.x * S), -Math.round(cam.y * S));
    wt();
    const vis = x => x > cam.x - 160 && x < cam.x + cam.w + 160;
    for (const e of w.ents) if (e.drawBack && vis(e.x)) e.drawBack(g, t);
    w.drawDecor(g, cam, t, false);
    w.drawTerrain(g, cam);
    Scene.drawCaustics(g, cam, t, w);
    wt();
    if (w.wallCols.length && (w.wallsUp || G.wallRise > 0)) this.drawWalls(g, w);
    for (const e of w.ents) if (e.layer === 0 && vis(e.x ?? e.x0)) e.draw(g, t);
    for (const it of w.items) if (vis(it.x)) it.draw(g, t);
    for (const e of w.ents) if (e.layer === 1 && vis(e.x ?? e.cx ?? 0)) e.draw(g, t);
    if (withPlayer && G.player) G.player.draw(g);
    if (G.state === 'clear' && G.clearShrine) this.drawSwirl(g, G.clearShrine, t);
    w.drawDecor(g, cam, t, true);
    FX.draw(g);
    Scene.drawFront(g, cam, t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    Scene.drawFishLayer(g, cam, 4, t);
    Scene.drawFore(g, cam);
    const b = w.boss;
    if (b && b.sayT > 0 && b.say) { wt(); speech(g, b.x + b.w / 2, b.y - 70, b.say); g.setTransform(1, 0, 0, 1, 0, 0); }
    // sunlight pouring in from the top
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sy = (0 - cam.y) * S;
    if (sy > -200 * S) {
      g.fillStyle = linGrad(g, 0, Math.max(0, sy), 0, sy + 220 * S, [[0, 'rgba(255,255,225,0.28)'], [1, 'rgba(255,255,225,0)']]);
      g.fillRect(0, Math.max(0, sy), View.W, 220 * S);
    }
  },
  drawWalls(g, w) {
    const k = w.wallsUp ? Ease.outBack(Math.min(1, G.wallRise || 1)) : 0;
    if (!w.wallsUp) return;
    for (const c of w.wallCols) {
      const x = c * TILE;
      for (let r = 0; r < 13; r++) {
        const y = r * TILE + (1 - k) * (13 - r) * 20;
        g.fillStyle = linGrad(g, x, 0, x + TILE, 0, ['#FFB4D2', '#FF7FB0', '#E2558C']);
        g.strokeStyle = '#9C2E5E'; g.lineWidth = 2;
        g.beginPath(); rrect(g, x + 2, y + 1, TILE - 4, TILE - 2, 8); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath(); circ(g, x + 10, y + 9, 2.2); circ(g, x + 20, y + 20, 1.6); g.fill();
      }
    }
  },
  drawSwirl(g, s, t) {
    const k = Math.min(1, G.stateT / 1.2);
    const [px, py] = s.pearlPos(t);
    const sp = ['tang', 'bluetang', 'clown', 'angel', 'butterfly', 'gramma', 'wrasse', 'parrot', 'idol'];
    for (let i = 0; i < 18; i++) {
      const a = t * 1.4 + i * TAU / 18, r = (60 + (i % 3) * 22) * Ease.outBack(k);
      const x = px + Math.cos(a) * r * 1.4, y = py + Math.sin(a) * r * 0.7;
      drawFish(g, sp[i % sp.length], '#ffffff', 0, x, y, Math.sin(a) > 0 ? -1 : 1, 0.7, Math.sin(t * 12 + i) * 0.4);
    }
  },

  // ------------------------------------------------------------ HUD
  drawHUD(g) {
    const u = View.u, W = View.W, H = View.H, sf = View.safe;
    const p = G.player;
    const x0 = sf.l + 16 * u, y0 = sf.t + 16 * u;
    g.setTransform(1, 0, 0, 1, 0, 0);
    // hearts
    for (let i = 0; i < 3; i++) {
      const s = heartSprite(i >= p.hearts);
      const hs = 26 * u / Art.S / 24 * 1.15;
      const pulse = i === p.hearts - 1 && p.hearts === 1 ? 1 + Math.sin(G.t * 8) * 0.08 : 1;
      g.save(); g.translate(x0 + 14 * u + i * 30 * u, y0 + 12 * u); g.scale(Art.S * hs * pulse, Art.S * hs * pulse);
      Art.draw(g, s, 0, 0); g.restore();
    }
    // gems
    const gy = y0 + 42 * u;
    this.icon(g, gemSprite(0), x0 + 12 * u, gy, 1.15 * u);
    txt(g, String(G.gems), x0 + 28 * u, gy + 1 * u, 20 * u, '#FFFFFF', 'left');
    // starfish
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = G.stars[i] ? 1 : 0.35;
      this.icon(g, starSprite(), x0 + 120 * u + i * 26 * u, y0 + 12 * u, 0.72 * u);
      g.globalAlpha = 1;
    }
    // pause button
    const bx = W - sf.r - 36 * u, by = sf.t + 34 * u;
    g.fillStyle = 'rgba(255,255,255,0.32)'; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2.2 * u;
    g.beginPath(); circ(g, bx, by, 19 * u); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF';
    g.beginPath(); rrect(g, bx - 7 * u, by - 8 * u, 5 * u, 16 * u, 2 * u); rrect(g, bx + 2 * u, by - 8 * u, 5 * u, 16 * u, 2 * u); g.fill();
    // level banner
    if (G.banner > 0 && G.state === 'play') {
      const k = Math.min(1, (3.2 - G.banner) * 3, G.banner * 2);
      const by2 = H * 0.24 - (1 - Ease.outCubic(clamp(k, 0, 1))) * 60 * u;
      g.globalAlpha = clamp(k, 0, 1);
      txt(g, G.world.def.name, W / 2, by2, 38 * u, '#FFF6B0', 'center', '#0A6A8E');
      txt(g, G.levelIdx === LEVELS.length - 1 ? 'The last Sun Pearl is in the palace!' : 'Find the Sun Pearl!', W / 2, by2 + 36 * u, 18 * u, '#FFFFFF', 'center', '#0A6A8E', 600);
      g.globalAlpha = 1;
    }
    // first-time control hints (the controls themselves stay invisible)
    if (G.hintT > 0 && G.state === 'play') {
      const a = clamp(G.hintT / 1.2, 0, 1) * 0.95;
      g.globalAlpha = a;
      if (Input.usedTouch || isTouchDevice()) {
        const yy = H * 0.72;
        g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2 * u; g.setLineDash([8 * u, 8 * u]);
        g.beginPath(); g.moveTo(W / 2, H * 0.45); g.lineTo(W / 2, H * 0.95); g.stroke(); g.setLineDash([]);
        txt(g, 'Slide a thumb here', W * 0.25, yy - 16 * u, 19 * u);
        txt(g, 'to swim left and right', W * 0.25, yy + 10 * u, 15 * u, '#FFFFFF', 'center', '#0C6F93', 600);
        txt(g, 'Tap to jump, tap again to kick up', W * 0.75, yy - 16 * u, 17 * u);
        txt(g, 'swipe to spin', W * 0.75, yy + 10 * u, 15 * u, '#FFFFFF', 'center', '#0C6F93', 600);
      } else {
        txt(g, 'Arrow keys to swim   Space to jump (again to kick up)   X to spin', W / 2, H * 0.8, 16 * u, '#FFFFFF', 'center', '#0C6F93', 600);
      }
      g.globalAlpha = 1;
    }
    // faint touch ripples
    for (const r of Input.ripples) {
      g.globalAlpha = 0.28 * (1 - r.t / 0.35);
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 2 * u;
      g.beginPath(); circ(g, r.x, r.y, (10 + r.t * 90) * u); g.stroke();
    }
    g.globalAlpha = 1;
  },
  icon(g, s, x, y, sc) {
    g.drawImage(s.c, x + s.x * sc, y + s.y * sc, s.w * sc, s.h * sc);
  },

  // ------------------------------------------------------------ screens
  drawBoot(g) {
    const W = View.W, H = View.H, u = View.u;
    g.fillStyle = linGrad(g, 0, 0, 0, H, ['#B8FFF3', '#3FD3E0', '#1499C9']);
    g.fillRect(0, 0, W, H);
    const k = Caustics.frames.length / Caustics.count;
    txt(g, 'Sunreef', W / 2, H * 0.42, 60 * u, '#FFE266', 'center', '#0B6E92');
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); rrect(g, W / 2 - 120 * u, H * 0.58, 240 * u, 12 * u, 6 * u); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); rrect(g, W / 2 - 120 * u, H * 0.58, 240 * u * k, 12 * u, 6 * u); g.fill();
    txt(g, 'Filling the sea with sunshine...', W / 2, H * 0.66, 16 * u, '#FFFFFF', 'center', '#0B6E92', 600);
  },
  drawLogo(g, cx, cy, size) {
    const t = G.t;
    // sun behind the logo
    g.save(); g.translate(cx - size * 1.5, cy - size * 0.2); g.rotate(t * 0.2);
    g.fillStyle = 'rgba(255,236,140,0.55)';
    for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(-size * 0.08, size * 0.5); g.lineTo(0, size * 1.05); g.lineTo(size * 0.08, size * 0.5); g.closePath(); g.fill(); }
    g.fillStyle = radGrad(g, 0, 0, 0, size * 0.55, ['#FFFBD0', '#FFD84A']);
    g.beginPath(); circ(g, 0, 0, size * 0.45); g.fill();
    g.restore();
    const s = 'Sunreef';
    g.font = font(size); g.textBaseline = 'middle'; g.textAlign = 'left';
    const ws = [...s].map(c => g.measureText(c).width), sp = size * 0.02;
    let x = cx - (ws.reduce((a, b) => a + b, 0) + sp * (s.length - 1)) / 2;
    [...s].forEach((c, i) => {
      const y = cy + Math.sin(t * 2.2 + i * 0.7) * size * 0.05;
      g.lineJoin = 'round';
      g.lineWidth = size * 0.26; g.strokeStyle = '#0B6E92'; g.strokeText(c, x, y + size * 0.04);
      g.lineWidth = size * 0.13; g.strokeStyle = '#FFFFFF'; g.strokeText(c, x, y);
      g.fillStyle = linGrad(g, 0, y - size * 0.42, 0, y + size * 0.36, ['#FFF7A8', '#FFCB3A', '#FF8A1F']);
      g.fillText(c, x, y);
      x += ws[i] + sp;
    });
  },
  drawTitle(g) {
    const W = View.W, H = View.H, u = View.u, t = G.t;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const portrait = H > W;
    const size = Math.min(92 * u, W * 0.17);
    const cy = portrait ? H * 0.3 : H * 0.3;
    this.drawLogo(g, W / 2, cy, size);
    txt(g, "Lolo's sunny undersea adventure", W / 2, cy + size * 0.72, 20 * u, '#FFFFFF', 'center', '#0B6E92', 600);
    // Lolo swimming happily around
    g.save();
    const lx = W / 2 + Math.cos(t * 0.6) * W * 0.28, ly = cy + size * 1.6 + Math.sin(t * 1.2) * 24 * u;
    g.translate(lx, ly); g.scale(-Math.sign(Math.sin(t * 0.6)) || 1, 1); g.scale(2.4 * u, 2.4 * u);
    drawLolo(g, { t, run: t * 7, runAmt: 0.5, rot: Math.cos(t * 1.2) * 0.2, swim: true, happy: Math.sin(t) > 0.6 });
    g.restore();
    if (!this.awake) {
      g.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4);
      txt(g, Input.usedTouch || isTouchDevice() ? 'Tap to start' : 'Press any key or click to start', W / 2, H * 0.8, 28 * u, '#FFF6B0', 'center', '#0B6E92');
      g.globalAlpha = 1;
    } else {
      const list = [{ label: 'Play', primary: true, act: () => this.toMap() }];
      if (this.canFullscreen()) list.push({ label: document.fullscreenElement ? 'Windowed' : 'Full screen', act: () => this.fullscreen() });
      this.buttons = this.layoutButtons(list, W / 2, H * 0.76, 170 * u, 52 * u, 16 * u);
      this.buttons.forEach((b, i) => this.button(g, b, i));
    }
    if (portrait && isTouchDevice()) txt(g, 'Turn your phone sideways for the widest view', W / 2, H * 0.93, 14 * u, '#FFFFFF', 'center', '#0B6E92', 600);
  },
  drawMap(g) {
    const W = View.W, H = View.H, u = View.u, t = G.t, S = Art.S;
    const cam = G.cam;
    Scene.drawBack(g, cam, t);
    g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
    FX.draw(g);
    Scene.drawFront(g, cam, t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    Scene.drawFore(g, cam);
    txt(g, 'The Sunreef Kingdom', W / 2, View.safe.t + 36 * u, 32 * u, '#FFF6B0', 'center', '#0A6A8E');
    const nodes = this.mapNodes();
    // path
    g.lineCap = 'round';
    for (const [col, wd, dash] of [['rgba(255,240,200,0.7)', 12 * u, []], ['rgba(255,255,255,0.95)', 3.5 * u, [2 * u, 12 * u]]]) {
      g.strokeStyle = col; g.lineWidth = wd; g.setLineDash(dash);
      g.beginPath(); g.moveTo(nodes[0].x, nodes[0].y);
      for (let i = 1; i < nodes.length; i++) { const a = nodes[i - 1], b = nodes[i]; g.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 30 * u, b.x, b.y); }
      g.stroke();
    }
    g.setLineDash([]);
    const unlocked = G.save.unlocked;
    nodes.forEach((n, i) => {
      const L = LEVELS[i], rec = G.save.levels[L.id];
      const open = i < unlocked, sel = i === this.mapSel;
      const r = (sel ? 27 : 23) * u * (sel ? 1 + Math.sin(t * 4) * 0.04 : 1);
      g.save();
      g.shadowColor = 'rgba(8,60,90,0.35)'; g.shadowBlur = 8 * u; g.shadowOffsetY = 3 * u;
      g.fillStyle = !open ? linGrad(g, 0, n.y - r, 0, n.y + r, ['#D7E4EA', '#9FB4BF']) : rec && rec.done ? linGrad(g, 0, n.y - r, 0, n.y + r, ['#FFF2A0', '#FFC93A', '#FF9A1F']) : linGrad(g, 0, n.y - r, 0, n.y + r, ['#C8FBFF', '#5ADBF0', '#1FA4D0']);
      g.beginPath(); circ(g, n.x, n.y, r); g.fill();
      g.restore();
      g.strokeStyle = sel ? '#FFFFFF' : '#0C6F93'; g.lineWidth = (sel ? 4 : 2.5) * u;
      g.beginPath(); circ(g, n.x, n.y, r); g.stroke();
      txt(g, open ? String(i + 1) : '?', n.x, n.y + 1 * u, r * 0.95, '#FFFFFF', 'center', open ? '#0A5F80' : '#6E8792');
      if (rec && rec.done) for (let k = 0; k < 3; k++) {
        g.globalAlpha = rec.stars[k] ? 1 : 0.3;
        this.icon(g, starSprite(), n.x + (k - 1) * 15 * u, n.y + r + 11 * u, 0.42 * u);
        g.globalAlpha = 1;
      }
    });
    // Lolo on the selected node
    const sn = nodes[this.mapSel];
    g.save(); g.translate(sn.x, sn.y - 48 * u + Math.sin(t * 3) * 4 * u); g.scale(1.7 * u, 1.7 * u);
    drawLolo(g, { t, run: t * 6, runAmt: 0.3, swim: true, happy: true }); g.restore();
    // info card
    const L = LEVELS[this.mapSel], rec = G.save.levels[L.id];
    const cw = Math.min(W - 32 * u, 520 * u), ch = 96 * u, cx = W / 2 - cw / 2, cy = H - View.safe.b - ch - 16 * u;
    panel(g, cx, cy, cw, ch, 18 * u);
    txt(g, L.name, cx + 22 * u, cy + 30 * u, 26 * u, '#0A6A8E', 'left', null);
    const stars = rec ? rec.stars.filter(Boolean).length : 0;
    txt(g, rec && rec.done ? `Starfish ${stars} of 3   Best gems ${rec.gems}` : 'A new Sun Pearl is waiting', cx + 22 * u, cy + 64 * u, 16 * u, '#2B7E99', 'left', null, 600);
    this.buttons = [{ label: 'Play', primary: true, act: () => this.play(this.mapSel), x: cx + cw - 150 * u, y: cy + ch / 2 - 26 * u, w: 130 * u, h: 52 * u }];
    this.focus = 0;
    this.button(g, this.buttons[0], -1);
    if (!Input.usedTouch && !isTouchDevice()) txt(g, 'Arrow keys to choose, Enter to play, Esc for the title', W / 2, cy - 16 * u, 13 * u, '#FFFFFF', 'center', '#0A6A8E', 600);
  },
  drawPause(g) {
    const W = View.W, H = View.H, u = View.u;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(10,90,120,0.45)'; g.fillRect(0, 0, W, H);
    txt(g, 'Paused', W / 2, H * 0.2, 44 * u, '#FFF6B0', 'center', '#0A6A8E');
    const list = [
      { label: 'Resume', primary: true, act: () => this.resume() },
      { label: 'Restart level', act: () => { Sound.play('confirm'); G.startLevel(G.levelIdx); } },
      { label: 'Kingdom map', act: () => this.toMap() },
      { label: 'Music: ' + (G.save.music ? 'On' : 'Off'), act: () => { G.save.music = !G.save.music; Sound.setMusicOn(G.save.music); persist(); } },
      { label: 'Sound: ' + (G.save.sfx ? 'On' : 'Off'), act: () => { G.save.sfx = !G.save.sfx; Sound.setSfxOn(G.save.sfx); persist(); Sound.play('select'); } },
    ];
    if (this.canFullscreen()) list.push({ label: document.fullscreenElement ? 'Leave full screen' : 'Full screen', act: () => this.fullscreen() });
    const narrow = W < H;
    const bw = (narrow ? 200 : 220) * u, bh = 50 * u, gap = 14 * u;
    this.buttons = this.layoutButtons(list, W / 2, H * 0.32, bw, bh, gap, narrow ? 1 : 2);
    this.buttons.forEach((b, i) => this.button(g, b, i));
  },
  drawOops(g) {
    const W = View.W, H = View.H, u = View.u;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const k = clamp(G.stateT / 0.5, 0, 1);
    g.fillStyle = `rgba(180,245,250,${0.55 * k})`; g.fillRect(0, 0, W, H);
    txt(g, 'Oops! Back to the last lantern', W / 2, H * 0.42, 30 * u * (0.8 + 0.2 * Ease.outBack(k)), '#FFFFFF', 'center', '#0A6A8E');
  },
  drawResults(g) {
    const W = View.W, H = View.H, u = View.u, R = G.results, t = G.stateT;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = 'rgba(10,90,120,0.35)'; g.fillRect(0, 0, W, H);
    const pw = Math.min(W - 32 * u, 520 * u), ph = Math.min(H - 32 * u, 330 * u);
    const k = Ease.outBack(clamp(t * 2.5, 0, 1));
    const px = W / 2 - pw / 2, py = H / 2 - ph / 2 + (1 - k) * 80 * u;
    g.globalAlpha = clamp(t * 3, 0, 1);
    panel(g, px, py, pw, ph, 22 * u);
    txt(g, 'Sun Pearl found!', W / 2, py + 40 * u, 36 * u, '#FFB21F', 'center', '#A04A00');
    txt(g, G.world.def.name, W / 2, py + 76 * u, 18 * u, '#2B7E99', 'center', null, 600);
    // starfish
    for (let i = 0; i < 3; i++) {
      const pop = clamp((t - 0.4 - i * 0.25) * 4, 0, 1);
      g.globalAlpha = R.stars[i] ? 1 : 0.25;
      this.icon(g, starSprite(), W / 2 + (i - 1) * 54 * u, py + 122 * u, 1.25 * u * (R.stars[i] ? Ease.outBack(pop) : 1));
      g.globalAlpha = 1;
    }
    const mm = Math.floor(R.time / 60), ss = Math.floor(R.time % 60);
    txt(g, `Gems ${R.gems} of ${R.total}     Time ${mm}:${String(ss).padStart(2, '0')}`, W / 2, py + 170 * u, 18 * u, '#0A6A8E', 'center', null, 600);
    const list = [];
    if (R.last) list.push({ label: 'Celebrate!', primary: true, act: () => this.toEnding() });
    else list.push({ label: 'Next level', primary: true, act: () => this.play(G.levelIdx + 1) });
    list.push({ label: 'Replay', act: () => this.play(G.levelIdx) }, { label: 'Map', act: () => this.toMap() });
    this.buttons = this.layoutButtons(list, W / 2, py + ph - 76 * u, Math.min(150 * u, (pw - 60 * u) / 3), 50 * u, 12 * u);
    this.buttons.forEach((b, i) => this.button(g, b, i));
    g.globalAlpha = 1;
  },
  toEnding() {
    G.state = 'ending'; this.endT = 0; G.fade = 1; this.focus = 0;
    Scene.setTheme(THEMES.palace);
    G.cam.y = camBase();
    Sound.music('title');
  },
  drawEnding(g) {
    const W = View.W, H = View.H, u = View.u, t = G.t, S = Art.S, cam = G.cam;
    Scene.drawBack(g, cam, t);
    g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
    FX.draw(g);
    Scene.drawFront(g, cam, t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    Scene.drawFishLayer(g, cam, 4, t);
    Scene.drawFore(g, cam);
    const cx = W / 2, cy = H * 0.5;
    // seven pearls circling Lolo
    for (let i = 0; i < 7; i++) {
      const a = t * 0.8 + i * TAU / 7, x = cx + Math.cos(a) * 110 * u, y = cy + Math.sin(a) * 50 * u;
      g.fillStyle = radGrad(g, x, y, 0, 26 * u, ['rgba(255,240,160,0.8)', 'rgba(255,240,160,0)']); g.beginPath(); circ(g, x, y, 26 * u); g.fill();
      g.fillStyle = radGrad(g, x - 3 * u, y - 3 * u, 1, 11 * u, ['#FFFFFF', '#FFF1A8', '#FFC93A']); g.beginPath(); circ(g, x, y, 10 * u); g.fill();
    }
    g.save(); g.translate(cx, cy + Math.sin(t * 2) * 6 * u); g.scale(3 * u, 3 * u);
    drawLolo(g, { t, run: t * 5, runAmt: 0.4, swim: true, happy: true, rot: Math.sin(t * 1.5) * 0.15 }); g.restore();
    txt(g, 'The Sunreef shines again!', W / 2, H * 0.16, Math.min(44 * u, W * 0.07), '#FFF6B0', 'center', '#0A6A8E');
    txt(g, 'Lolo brought all seven Sun Pearls home.', W / 2, H * 0.16 + 42 * u, 18 * u, '#FFFFFF', 'center', '#0A6A8E', 600);
    if (this.endT > 2) {
      g.globalAlpha = clamp((this.endT - 2) * 2, 0, 1);
      txt(g, 'Thanks for playing!', W / 2, H * 0.74, 24 * u, '#FFFFFF', 'center', '#0A6A8E');
      this.buttons = this.layoutButtons([{ label: 'Back to the map', primary: true, act: () => this.toMap() }], W / 2, H * 0.8, 230 * u, 52 * u, 0);
      this.buttons.forEach((b, i) => this.button(g, b, i));
      g.globalAlpha = 1;
    }
  },
};

// boot
{
  const start = data => Game.boot(data && typeof data === 'object' ? data : {});
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
}
