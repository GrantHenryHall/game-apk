'use strict';
// Everything that moves: Lolo, reef critters, rides, props, collectibles and particles.

const PHYS = {
  gWater: 760, gAir: 1650, jumpV: 390, strokeV: 290, holdT: 0.26, holdK: 0.42, cutK: 1.7,
  runMax: 185, accG: 1400, accW: 950, decG: 1700, decW: 420, fallW: 240, fallAir: 700,
};
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function circleHitsBox(cx, cy, r, b) {
  const nx = clamp(cx, b.x, b.x + b.w), ny = clamp(cy, b.y, b.y + b.h);
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}

// ======================================================================= particles
const FX = {
  list: [],
  add(p) { if (this.list.length < 600) { p.t = 0; this.list.push(p); } },
  bubbles(x, y, n = 3, spread = 6, up = 60) {
    for (let i = 0; i < n; i++) this.add({ k: 'b', x: x + rnd(-spread, spread), y: y + rnd(-spread, spread), vx: rnd(-20, 20), vy: -rnd(up * 0.5, up), s: rnd(1.6, 4.2), life: rnd(1.2, 2.6), seed: Math.random() * 9 });
  },
  sparkle(x, y, n = 6, spd = 70, col = '#FFFFFF') {
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(spd * 0.4, spd); this.add({ k: 'sp', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rnd(0.5, 1.1), life: rnd(0.35, 0.7), c: col }); }
  },
  dust(x, y, n = 6, col = '#FFF3D0') {
    for (let i = 0; i < n; i++) this.add({ k: 'd', x: x + rnd(-8, 8), y: y - rnd(0, 4), vx: rnd(-60, 60), vy: -rnd(5, 40), s: rnd(2.5, 5), life: rnd(0.35, 0.7), c: col });
  },
  drops(x, y, n = 10) {
    for (let i = 0; i < n; i++) this.add({ k: 'dr', x: x + rnd(-10, 10), y: y - 2, vx: rnd(-90, 90), vy: -rnd(120, 330), s: rnd(1.5, 3), life: 2 });
  },
  stars(x, y, n = 6) {
    const cols = ['#FFE45C', '#FF8AC8', '#7DF0FF', '#B6FF7A'];
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(60, 160); this.add({ k: 'st', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, s: rnd(2.5, 4.5), life: rnd(0.6, 1), c: rpick(cols), rot: Math.random() * TAU, vr: rnd(-8, 8) }); }
  },
  text(x, y, str, col = '#FFFFFF', size = 14) { this.add({ k: 'tx', x, y, vx: 0, vy: -38, life: 1.1, str, c: col, s: size }); },
  ring(x, y, col = '#FFFFFF', r = 20) { this.add({ k: 'rg', x, y, vx: 0, vy: 0, s: r, life: 0.45, c: col }); },
  update(dt) {
    const L = this.list;
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i];
      p.t += dt;
      if (p.t >= p.life) { L[i] = L[L.length - 1]; L.pop(); continue; }
      switch (p.k) {
        case 'b':
          p.vy = Math.max(p.vy - 60 * dt, -110); p.vx *= Math.exp(-2 * dt);
          p.x += (p.vx + Math.sin(p.t * 7 + p.seed) * 14) * dt; p.y += p.vy * dt;
          if (p.y < 1) { p.t = p.life; }
          break;
        case 'dr': p.vy += 1650 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 2 && p.vy > 0) { p.t = p.life; } break;
        case 'st': p.vy += 120 * dt; p.vx *= Math.exp(-2 * dt); p.vy *= Math.exp(-1.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; break;
        default: p.vx *= Math.exp(-4 * dt); p.vy *= Math.exp(-3 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
      }
    }
  },
  draw(g) {
    const bub = bubbleSprite(), spk = sparkleSprite();
    for (const p of this.list) {
      const k = p.t / p.life;
      switch (p.k) {
        case 'b': g.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 0.9; Art.draw(g, bub, p.x, p.y, p.s / 7.5); break;
        case 'sp': g.globalAlpha = 1; Art.draw(g, spk, p.x, p.y, p.s * Math.sin(Math.PI * k) * 1.2 + 0.1); break;
        case 'd': g.globalAlpha = 0.7 * (1 - k); g.fillStyle = p.c; g.beginPath(); circ(g, p.x, p.y, p.s * (1 + k)); g.fill(); break;
        case 'dr': g.globalAlpha = 0.9; g.fillStyle = '#E8FFFF'; g.beginPath(); ell(g, p.x, p.y, p.s * 0.8, p.s * 1.2); g.fill(); break;
        case 'st': g.globalAlpha = 1 - k * k; g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); starPath(g, 0, 0, 5, p.s, p.s * 0.45); g.fill(); g.restore(); break;
        case 'rg': g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = p.c; g.lineWidth = 2.5 * (1 - k) + 0.5; g.beginPath(); circ(g, p.x, p.y, p.s * (0.3 + k)); g.stroke(); break;
        case 'tx': {
          g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
          g.font = `700 ${p.s}px Fredoka, "Trebuchet MS", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineWidth = 3.5; g.strokeStyle = 'rgba(10,80,110,0.85)'; g.strokeText(p.str, p.x, p.y);
          g.fillStyle = p.c; g.fillText(p.str, p.x, p.y);
          break;
        }
      }
    }
    g.globalAlpha = 1;
  },
};

// ======================================================================= Lolo
class Player {
  constructor(x, feetY) {
    this.w = 22; this.h = 18;
    this.reset(x, feetY);
    this.hearts = 3;
    this.t = 0;
  }
  reset(x, feetY) {
    this.x = x - this.w / 2; this.y = feetY - this.h;
    this.vx = 0; this.vy = 0; this.face = 1;
    this.onGround = false; this.plat = null; this.coyote = 0; this.jumpBuf = 0; this.holdT = 0;
    this.strokes = 2; this.spinT = 0; this.spinCD = 0; this.spun = false;
    this.inv = 0; this.hurtT = 0; this.kick = 0; this.runPh = 0; this.sx = 1; this.sy = 1;
    this.above = false; this.safe = { x: x, y: feetY }; this.safeT = 0; this.blink = 0; this.nextBlink = 2;
    this.inVent = null; this.prevBottom = this.y + this.h; this.frozen = false; this.happy = 0;
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }

  startSpin() {
    if (this.spinCD > 0) return;
    this.spinT = 0.42; this.spinCD = 0.55;
    if (!this.onGround) { this.spun = true; if (!this.above) this.vy = Math.min(this.vy, -95); }
    Sound.play('spin');
    FX.bubbles(this.cx, this.cy, 5, 10, 50);
  }
  hurt(fromX) {
    if (this.inv > 0 || this.frozen || G.state !== 'play') return;
    this.hearts--;
    this.inv = 1.7; this.hurtT = 0.45;
    this.vx = (this.cx < fromX ? -1 : 1) * 230; this.vy = -230;
    this.onGround = false; this.plat = null;
    Sound.play('hurt');
    FX.stars(this.cx, this.cy, 5);
    G.shake(5);
    if (this.hearts <= 0) G.outOfHearts();
  }
  bounce(v, refill = true) {
    this.vy = -(v + (Input.state.jumpHeld ? 80 : 0));
    this.holdT = 0; this.onGround = false; this.plat = null;
    if (refill) { this.strokes = 2; this.spun = false; }
    this.sx = 0.75; this.sy = 1.3;
  }

  update(dt) {
    const W = G.world;
    this.t += dt;
    this.prevBottom = this.y + this.h;
    if (this.frozen) { this.vx = approach(this.vx, 0, 600 * dt); }
    const inp = this.frozen || this.hurtT > 0 ? { x: 0, jumpPressed: false, jumpHeld: false, spinPressed: false } : Input.state;
    this.hurtT -= dt; this.inv -= dt; this.spinCD -= dt; this.kick = Math.max(0, this.kick - dt * 3);
    const wasAbove = this.above;
    this.above = this.cy < 0;

    // ---- horizontal
    const ax = inp.x;
    const acc = this.above ? 380 : this.onGround ? PHYS.accG : PHYS.accW;
    const dec = this.above ? 60 : this.onGround ? PHYS.decG : PHYS.decW;
    if (ax) {
      this.vx += ax * acc * dt;
      if (Math.abs(this.vx) > PHYS.runMax) this.vx = approach(this.vx, ax * PHYS.runMax, 1400 * dt);
      this.face = ax;
    } else this.vx = approach(this.vx, 0, dec * dt);

    // ---- jumping, strokes, spins
    if (inp.jumpPressed) this.jumpBuf = 0.13;
    this.jumpBuf -= dt; this.coyote -= dt;
    if (this.jumpBuf > 0) {
      if (this.onGround || this.coyote > 0) {
        this.vy = -PHYS.jumpV; this.holdT = PHYS.holdT; this.jumpBuf = 0; this.coyote = 0;
        if (this.plat) this.vx += this.plat.dx / dt * 0.5;
        this.onGround = false; this.plat = null;
        this.sx = 0.8; this.sy = 1.25;
        Sound.play('jump');
        FX.bubbles(this.cx, this.y + this.h, 4, 8, 40);
        FX.dust(this.cx, this.y + this.h, 4, W.theme.ground.cap);
      } else if (!this.above && this.strokes > 0) {
        this.vy = Math.min(this.vy, -PHYS.strokeV); this.holdT = 0.12; this.jumpBuf = 0;
        this.strokes--; this.kick = 1;
        this.sx = 0.85; this.sy = 1.15;
        Sound.play('stroke');
        FX.bubbles(this.cx - this.face * 10, this.y + this.h, 5, 6, 70);
      } else if (!this.above && !this.spun) { this.jumpBuf = 0; this.startSpin(); }
    }
    if (inp.spinPressed) this.startSpin();

    // ---- gravity
    let grav = this.above ? PHYS.gAir : PHYS.gWater;
    if (this.vy < 0 && !this.above) {
      if (inp.jumpHeld && this.holdT > 0) grav *= PHYS.holdK;
      else if (!inp.jumpHeld && !this.inVent) grav *= PHYS.cutK;
    }
    this.holdT -= dt;
    if (this.spinT > 0) { this.spinT -= dt; if (!this.above && this.vy > 45) this.vy = approach(this.vy, 45, 2400 * dt); }
    this.vy += grav * dt;
    const maxFall = this.above ? PHYS.fallAir : PHYS.fallW;
    if (this.vy > maxFall) this.vy = approach(this.vy, maxFall, 2200 * dt);

    // ---- ride a turtle
    if (this.plat) {
      const p = this.plat;
      if (this.x + this.w < p.x || this.x > p.x + p.w) { this.plat = null; this.coyote = 0.1; }
      else { W.moveX(this, p.dx); this.y = p.y - this.h; this.vy = Math.max(this.vy, 0); }
    }

    // ---- move & collide
    const wasGround = this.onGround;
    W.moveX(this, this.vx * dt) && (this.vx = 0);
    const hit = W.moveY(this, this.vy * dt, inp.down);
    let landed = false;
    if (hit === 1) { landed = true; }
    else if (hit === -1) {
      if (this.vy < 0) this.vy = 30;
      const clam = W.clams.get(this.bumpR * W.cols + this.bumpC);
      if (clam) clam.hit(); else Sound.play('bump');
    }
    // turtles and other moving platforms
    if (!landed && this.vy >= 0) {
      for (const p of W.platforms) {
        if (this.x + this.w > p.x + 4 && this.x < p.x + p.w - 4 && this.prevBottom <= p.y + 2 + Math.max(0, p.dy) && this.y + this.h >= p.y) {
          this.y = p.y - this.h; landed = true; this.plat = p; break;
        }
      }
    }
    if (landed) {
      if (!wasGround && this.vy > 140) { Sound.play('land'); FX.dust(this.cx, this.y + this.h, 5, W.theme.ground.cap); this.sx = 1.25; this.sy = 0.8; }
      this.vy = 0; this.onGround = true; this.strokes = 2; this.spun = false;
    } else if (this.plat) {
      this.onGround = true;
    } else {
      const g2 = W.groundBelow(this);
      if (!g2 && wasGround) this.coyote = 0.1;
      this.onGround = g2 && this.vy >= 0;
      if (this.onGround) { this.strokes = 2; this.spun = false; }
    }

    // ---- the surface
    this.above = this.cy < 0;
    if (this.above && !wasAbove) { Sound.play('surface'); FX.drops(this.cx, 0, 12); }
    if (!this.above && wasAbove) { Sound.play('splash'); FX.bubbles(this.cx, 8, 12, 12, 60); FX.drops(this.cx, 0, 8); this.vy *= 0.45; }

    // ---- safe spot for when Lolo tumbles into a trench
    this.safeT -= dt;
    if (this.onGround && !this.plat && this.safeT <= 0) {
      const c = Math.floor(this.cx / TILE), r = Math.floor((this.y + this.h + 2) / TILE);
      if (W.rock(c, r) && W.rock(c - 1, r) && W.rock(c + 1, r)) { this.safe = { x: this.cx, y: this.y + this.h }; this.safeT = 0.3; }
    }
    if (this.y > LEVEL_H + 60) G.fellIn();

    // ---- animation
    this.sx = smooth(this.sx, 1, 10, dt); this.sy = smooth(this.sy, 1, 10, dt);
    if (this.onGround) this.runPh += Math.abs(this.vx) * dt * 0.1;
    else this.runPh += dt * 7;
    this.nextBlink -= dt;
    if (this.nextBlink < 0) { this.blink = 0.13; this.nextBlink = rnd(2, 4.5); }
    this.blink -= dt; this.happy -= dt;
    if (!this.onGround && !this.above && Math.random() < dt * 2) FX.bubbles(this.x + this.w / 2 + this.face * 12, this.y + 2, 1, 2, 40);
  }

  draw(g) {
    if (this.inv > 0 && this.hurtT <= 0 && Math.floor(this.inv * 12) % 2) return;
    let rot = 0;
    if (this.above) rot = Math.atan2(this.vy, Math.abs(this.vx) + 80) * 0.8;
    else if (!this.onGround) rot = clamp(this.vy / 900, -0.32, 0.4);
    if (this.spinT > 0) rot += (1 - this.spinT / 0.42) * TAU;
    g.save();
    g.translate(this.cx, this.y + this.h - 11);
    g.scale(this.face, 1);
    drawLolo(g, {
      t: this.t, run: this.runPh, runAmt: this.onGround ? Math.min(1, Math.abs(this.vx) / 110) : 0.45,
      kick: this.kick, rot, sx: this.sx, sy: this.sy, blink: this.blink > 0, hurt: this.hurtT > 0,
      swim: !this.onGround, happy: this.happy > 0, wave: this.onGround && Math.abs(this.vx) < 10 ? 0.5 : 1.2,
    });
    g.restore();
  }
}

// ======================================================================= collectibles
class Item {
  constructor(kind, x, y, v = 0) {
    this.kind = kind; this.x = x; this.y = y; this.v = v;
    this.ph = Math.random() * TAU; this.alive = true; this.vx = 0; this.vy = 0; this.delay = 0;
  }
  update(dt, p) {
    if (this.vx || this.vy) {
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.vx *= Math.exp(-4 * dt); this.vy *= Math.exp(-4 * dt);
      if (Math.abs(this.vx) + Math.abs(this.vy) < 3) this.vx = this.vy = 0;
    }
    if (this.delay > 0) { this.delay -= dt; return; }
    const r = this.kind === 'star' ? 26 : 20;
    const dx = p.cx - this.x, dy = p.cy - this.y;
    if (dx * dx + dy * dy < r * r) this.collect();
  }
  collect() {
    this.alive = false;
    if (this.kind === 'gem') G.gotGem(this.x, this.y, GEM_COLORS[this.v % 4][0]);
    else if (this.kind === 'star') G.gotStar(this);
    else if (this.kind === 'heart') G.gotHeart(this.x, this.y);
  }
  draw(g, t) {
    const bob = Math.sin(t * 2.6 + this.ph) * 3;
    if (this.kind === 'gem') {
      const s = gemSprite(this.v % 4);
      g.save(); g.translate(this.x, this.y + bob);
      g.scale(0.55 + 0.45 * Math.abs(Math.cos(t * 2 + this.ph)), 1);
      Art.draw(g, s, 0, 0);
      g.restore();
      if (Math.sin(t * 3 + this.ph * 3) > 0.97) Art.draw(g, sparkleSprite(), this.x + 4, this.y + bob - 6, 0.7);
    } else if (this.kind === 'star') {
      Art.draw(g, glowSprite('#FFE680'), this.x, this.y + bob, 1 + Math.sin(t * 4) * 0.1);
      g.save(); g.translate(this.x, this.y + bob); g.rotate(Math.sin(t * 1.5 + this.ph) * 0.25);
      Art.draw(g, starSprite(), 0, 0); g.restore();
    } else {
      Art.draw(g, glowSprite('#FF9ACB'), this.x, this.y + bob, 0.7);
      Art.draw(g, heartSprite(false), this.x, this.y + bob, 1 + Math.sin(t * 6) * 0.06);
      Art.draw(g, bubbleSprite(), this.x, this.y + bob, 1.9);
    }
  }
}

// ======================================================================= enemies
class Crab {
  constructor(x, base) { this.w = 26; this.h = 20; this.x = x - 13; this.y = base - this.h; this.vx = -38; this.vy = 0; this.alive = true; this.t = Math.random() * 5; this.dead = 0; this.layer = 1; }
  update(dt) {
    const W = G.world, p = G.player;
    this.t += dt;
    if (this.dead) { this.dead += dt; if (this.dead > 0.35) this.alive = false; return; }
    this.vy = Math.min(this.vy + PHYS.gWater * dt, 300);
    if (W.moveX(this, this.vx * dt)) this.vx = -this.vx;
    if (W.moveY(this, this.vy * dt) === 1) {
      this.vy = 0;
      const ahead = this.vx > 0 ? this.x + this.w + 2 : this.x - 2;
      if (!W.floorAt(ahead, this.y + this.h + 4)) this.vx = -this.vx;
    }
    if (this.y > LEVEL_H + 40) this.alive = false;
    if (overlap(p, this) && G.state === 'play') {
      if (p.spinT > 0) this.defeat(p);
      else if (p.vy > 20 && p.prevBottom <= this.y + 10) { this.defeat(p); p.bounce(360); }
      else p.hurt(this.x + this.w / 2);
    }
  }
  defeat(p) {
    if (this.dead) return;
    this.dead = 0.001;
    Sound.play('stomp');
    FX.stars(this.x + this.w / 2, this.y + 6, 6); FX.bubbles(this.x + this.w / 2, this.y + 8, 6, 8, 70);
    G.bonusGem(this.x + this.w / 2, this.y);
  }
  draw(g) {
    const p = G.player;
    g.save(); g.translate(this.x + this.w / 2, this.y + this.h);
    if (this.dead) { g.globalAlpha = 1 - this.dead / 0.35; }
    drawCrab(g, { t: this.t, walk: this.t * 7, look: sign(p.cx - (this.x + this.w / 2)), sc: 0.85, angry: true, flat: this.dead ? 0.35 : 1 });
    g.restore();
  }
}

class Urchin {
  constructor(x, y, moving) { this.x0 = x; this.cx = x; this.cy = y; this.moving = moving; this.t = Math.random() * 6; this.alive = true; this.rot = 0; this.layer = 1; }
  update(dt) {
    this.t += dt;
    if (this.moving) {
      const nx = this.x0 + Math.sin(this.t * 0.7) * 2 * TILE;
      this.rot += (nx - this.cx) / 15;
      this.cx = nx;
    }
    const p = G.player;
    if (G.state === 'play' && circleHitsBox(this.cx, this.cy, 14, p)) {
      if (p.spinT > 0) { p.vx = (p.cx < this.cx ? -1 : 1) * 260; p.vy = -200; Sound.play('bump'); FX.sparkle(this.cx, this.cy, 4); }
      else p.hurt(this.cx);
    }
  }
  draw(g) {
    g.save(); g.translate(this.cx, this.cy + Math.sin(this.t * 2) * 0.8);
    g.rotate(this.rot + Math.sin(this.t * 0.8) * 0.08);
    const s = 1 + Math.sin(this.t * 3) * 0.03;
    Art.draw(g, urchinSprite(), 0, 0, s * 0.78);
    g.restore();
  }
}

class Puffer {
  constructor(x, y) { this.x0 = x; this.y0 = y; this.cx = x; this.cy = y; this.t = Math.random() * 10; this.alive = true; this.k = 0; this.dead = 0; this.dir = -1; this.layer = 1; this.cyc = Math.random() * 3.4; }
  update(dt) {
    this.t += dt; this.cyc = (this.cyc + dt) % 3.4;
    if (this.dead) { this.dead += dt; this.cy -= 30 * dt; if (this.dead > 0.4) this.alive = false; return; }
    const c = this.cyc;
    const target = c < 1.9 ? 0 : c < 2.15 ? (c - 1.9) / 0.25 : c < 3.15 ? 1 : 1 - (c - 3.15) / 0.25;
    if (target > this.k && this.k < 0.1 && target > 0.05) Sound.play('vent');
    this.k = target;
    this.cy = this.y0 + Math.sin(this.t * 1.6) * 9;
    this.cx = this.x0 + Math.sin(this.t * 0.5) * 12;
    const p = G.player;
    this.dir = p.cx > this.cx ? 1 : -1;
    const rx = lerp(13, 22, this.k), ry = lerp(9, 21, this.k);
    const box = { x: this.cx - rx, y: this.cy - ry, w: rx * 2, h: ry * 2 };
    if (G.state === 'play' && overlap(p, box)) {
      const fromTop = p.vy > 0 && p.prevBottom <= box.y + 10;
      if (this.k > 0.5) {
        if (fromTop) { p.bounce(470); Sound.play('bounce'); FX.bubbles(this.cx, box.y, 5, 10, 60); }
        else p.hurt(this.cx);
      } else if (fromTop || p.spinT > 0) {
        this.dead = 0.001; Sound.play('stomp'); FX.stars(this.cx, this.cy, 6); FX.bubbles(this.cx, this.cy, 8, 10, 70);
        if (fromTop) p.bounce(360);
        G.bonusGem(this.cx, this.cy);
      } else p.hurt(this.cx);
    }
  }
  draw(g) {
    g.save(); g.translate(this.cx, this.cy);
    if (this.dead) { g.globalAlpha = 1 - this.dead / 0.4; g.scale(1.2, 0.5); }
    drawPuffer(g, { t: this.t, k: this.k, dir: this.dir, look: 0.6 });
    g.restore();
  }
}

class Jelly {
  constructor(x, y) { this.x0 = x; this.y0 = y; this.cx = x; this.cy = y; this.t = Math.random() * 10; this.alive = true; this.sq = 0; this.layer = 1; this.color = rpick(['#FF8AD8', '#C99BFF', '#FFA0C0']); }
  update(dt) {
    this.t += dt;
    this.sq = Math.max(0, this.sq - dt * 3);
    this.cy = this.y0 + Math.sin(this.t * 1.1) * 20;
    this.cx = this.x0 + Math.sin(this.t * 0.6) * 6;
    const p = G.player;
    if (G.state !== 'play') return;
    const top = this.cy - 12;
    if (p.vy >= 0 && p.x + p.w > this.cx - 18 && p.x < this.cx + 18 && p.prevBottom <= top + 8 && p.y + p.h >= top) {
      p.y = top - p.h; p.bounce(560); this.sq = 1;
      Sound.play('bounce'); FX.bubbles(this.cx, top, 6, 12, 80); FX.ring(this.cx, top + 4, '#FFFFFF', 24);
      return;
    }
    const sting = { x: this.cx - 11, y: this.cy + 2, w: 22, h: 32 };
    if (overlap(p, sting) && p.spinT <= 0 && p.vy < 200) p.hurt(this.cx);
  }
  draw(g) { g.save(); g.translate(this.cx, this.cy); drawJelly(g, { t: this.t, sq: this.sq, color: this.color }); g.restore(); }
}

// ======================================================================= rides and props
class Turtle {
  constructor(x, top, mode, amp) {
    this.mode = mode; this.amp = amp * TILE; this.x0 = x; this.y0 = top;
    this.w = 96; this.h = 10; this.platform = true; this.alive = true; this.layer = 0;
    this.t = Math.random() * 10; this.ph = Math.random() * TAU;
    this.speed = mode === 'v' ? TAU / 5.5 : TAU / (amp > 4 ? 9 : 6.5);
    this.x = x - this.w / 2; this.y = top; this.dx = 0; this.dy = 0; this.dir = 1;
  }
  update(dt) {
    this.t += dt;
    const ox = this.x, oy = this.y;
    const s = Math.sin(this.t * this.speed + this.ph);
    if (this.mode === 'v') { this.y = this.y0 + s * this.amp; this.x = this.x0 - this.w / 2; }
    else { this.x = this.x0 - this.w / 2 + s * this.amp; this.y = this.y0 + Math.sin(this.t * 2) * 2; }
    this.dx = this.x - ox; this.dy = this.y - oy;
    if (this.mode !== 'v' && Math.abs(this.dx) > 0.01) this.dir = sign(this.dx);
  }
  draw(g) { g.save(); g.translate(this.x + this.w / 2, this.y); drawTurtle(g, { t: this.t, dir: this.mode === 'v' ? 1 : this.dir, w: this.w }); g.restore(); }
}

class Vent {
  constructor(x, base, big) {
    this.x = x; this.base = base; this.big = big; this.alive = true; this.layer = 0; this.acc = 0; this.inside = false;
    this.top = big ? -200 : base - 6.5 * TILE;
  }
  update(dt) {
    const p = G.player;
    this.acc += dt * (this.big ? 38 : 16);
    while (this.acc > 1) {
      this.acc--;
      FX.add({ k: 'b', x: this.x + rnd(-10, 10), y: this.base - 14, vx: rnd(-15, 15), vy: -rnd(this.big ? 160 : 90, this.big ? 260 : 150), s: rnd(1.5, this.big ? 4.5 : 3.2), life: this.big ? 3 : 1.4, seed: Math.random() * 9 });
    }
    const inCol = Math.abs(p.cx - this.x) < 20 && p.y + p.h > this.top && p.y < this.base;
    if (inCol && G.state === 'play') {
      if (!this.inside) Sound.play('vent');
      this.inside = true; p.inVent = this;
      const cap = this.big ? -540 : -360;
      if (p.cy > 0 || !this.big) { p.vy = Math.max(cap, p.vy - (this.big ? 2600 : 2200) * dt); }
      p.strokes = 2; p.spun = false;
      if (Math.random() < dt * 20) FX.bubbles(p.cx, p.cy, 1, 8, 90);
    } else if (this.inside) { this.inside = false; if (p.inVent === this) p.inVent = null; }
  }
  drawBack(g, t) {
    const h = this.base - Math.max(this.top, -10);
    g.save();
    g.globalAlpha = 0.16 + Math.sin(t * 5) * 0.03;
    g.fillStyle = linGrad(g, this.x - 22, 0, this.x + 22, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]);
    g.fillRect(this.x - 22, this.base - h, 44, h);
    g.restore();
  }
  draw(g) { Art.draw(g, ventSprite(G.world.theme.rock), this.x, this.base + 1); }
}

class Sponge {
  constructor(x, base) { this.x = x; this.base = base; this.alive = true; this.layer = 0; this.sq = 0; }
  update(dt) {
    this.sq = Math.max(0, this.sq - dt * 4);
    const p = G.player, top = this.base - 17;
    if (G.state === 'play' && p.vy >= 0 && p.x + p.w > this.x - 20 && p.x < this.x + 20 && p.prevBottom <= top + 8 && p.y + p.h >= top) {
      p.y = top - p.h; p.bounce(600); this.sq = 1;
      Sound.play('bounce'); FX.bubbles(this.x, top, 6, 14, 60); FX.ring(this.x, top, '#FFE9C8', 26);
    }
  }
  draw(g) {
    const k = Math.sin(this.sq * Math.PI) * this.sq;
    g.save(); g.translate(this.x, this.base + 1); g.scale(1 + k * 0.25, 1 - k * 0.35);
    Art.draw(g, spongeSprite(), 0, 0); g.restore();
  }
}

class Lantern {
  constructor(x, base) { this.x = x; this.base = base; this.lit = false; this.alive = true; this.layer = 0; this.t = 0; }
  update(dt) {
    this.t += dt;
    const p = G.player;
    if (!this.lit && Math.abs(p.cx - this.x) < 24 && p.y + p.h > this.base - 80 && G.state === 'play') {
      this.lit = true;
      G.setCheckpoint(this.x, this.base);
      Sound.play('check');
      FX.sparkle(this.x, this.base - 50, 14, 120, '#FFE45C'); FX.ring(this.x, this.base - 50, '#FFE45C', 40);
      FX.text(this.x, this.base - 80, 'Checkpoint!', '#FFF6B0', 15);
    }
  }
  draw(g, t) {
    if (this.lit) Art.draw(g, glowSprite('#FFE680'), this.x, this.base - 50, 1.6 + Math.sin(t * 3) * 0.12);
    Art.draw(g, lanternSprite(this.lit), this.x, this.base + 1);
  }
}

class Shrine {
  constructor(x, base) { this.x = x; this.base = base; this.alive = true; this.layer = 0; this.taken = false; this.rise = 0; }
  update(dt) {
    const p = G.player;
    if (this.taken) { this.rise += dt; return; }
    if (G.state === 'play' && Math.abs(p.cx - this.x) < 44 && p.y + p.h > this.base - 170 && p.y < this.base) {
      this.taken = true;
      G.levelClear(this);
    }
  }
  pearlPos(t) {
    const r = Math.min(1, this.rise / 1.6);
    return [this.x, this.base - 52 - Math.sin(t * 2) * 2 - Ease.outCubic(r) * 70];
  }
  draw(g, t) {
    // beams
    g.save();
    g.globalCompositeOperation = 'lighter';
    const [px, py] = this.pearlPos(t);
    for (let i = 0; i < 6; i++) {
      g.save(); g.translate(px, py); g.rotate(t * 0.3 + i * TAU / 6);
      g.fillStyle = linGrad(g, 0, 0, 0, -90, [[0, 'rgba(255,240,170,0.35)'], [1, 'rgba(255,240,170,0)']]);
      g.beginPath(); g.moveTo(-4, 0); g.lineTo(-14, -90); g.lineTo(14, -90); g.lineTo(4, 0); g.closePath(); g.fill();
      g.restore();
    }
    g.restore();
    Art.draw(g, shrineSprite(), this.x, this.base + 1);
    Art.draw(g, glowSprite('#FFE680'), px, py, 1.6 + Math.sin(t * 4) * 0.15);
    g.fillStyle = radGrad(g, px - 4, py - 4, 1, 15, ['#FFFFFF', '#FFF1A8', '#FFC93A']);
    g.beginPath(); circ(g, px, py, 12); g.fill();
    g.strokeStyle = '#D99A10'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); ell(g, px - 4, py - 4.5, 3.6, 2.2, -0.6); g.fill();
  }
}

class Clam {
  constructor(c, r) { this.c = c; this.r = r; this.x = c * TILE; this.y = r * TILE; this.used = false; this.bump = 0; this.alive = true; this.layer = 0; }
  hit() {
    this.bump = 1;
    if (this.used) { Sound.play('bump'); return; }
    this.used = true;
    Sound.play('clam');
    FX.sparkle(this.x + 16, this.y, 8, 90, '#FFE45C');
    for (let i = 0; i < 5; i++) {
      const it = new Item('gem', this.x + 16, this.y - 6, i);
      const a = -Math.PI / 2 + (i - 2) * 0.42;
      it.vx = Math.cos(a) * 190; it.vy = Math.sin(a) * 190; it.delay = 0.25;
      G.world.items.push(it);
    }
  }
  update(dt) {
    this.bump = Math.max(0, this.bump - dt * 5);
    const p = G.player;
    if (!this.used && p.spinT > 0 && Math.abs(p.cx - (this.x + 16)) < 36 && Math.abs(p.cy - (this.y + 16)) < 36) this.hit();
  }
  draw(g) { Art.draw(g, clamSprite(this.used), this.x, this.y - Math.sin(this.bump * Math.PI) * 8); }
}

// ======================================================================= the boss
class Boss {
  constructor(x, base) {
    this.w = 100; this.h = 70; this.x = x - 50; this.y = base - this.h; this.vx = 0; this.vy = 0;
    this.alive = true; this.layer = 1; this.t = 0; this.state = 'idle'; this.st = 0; this.hits = 0; this.dir = -1;
    this.flash = 0; this.slams = 0; this.say = null; this.sayT = 0;
  }
  setState(s) { this.state = s; this.st = 0; }
  speak(txt, time = 2.6) { this.say = txt; this.sayT = time; }
  update(dt) {
    const W = G.world, p = G.player;
    this.t += dt; this.st += dt; this.flash -= dt; this.sayT -= dt;
    if (this.state === 'idle') return;
    const onFloor = () => W.groundBelow(this);
    this.vy = Math.min(this.vy + 1300 * dt, 600);
    switch (this.state) {
      case 'intro':
        if (this.st > 2.4) this.setState('walk');
        break;
      case 'walk': {
        const spd = 70 + this.hits * 30;
        this.dir = p.cx < this.x + this.w / 2 ? -1 : 1;
        this.vx = approach(this.vx, this.dir * spd, 300 * dt);
        if (this.st > 2.2 - this.hits * 0.4 && onFloor()) {
          this.vy = -560; this.vx = clamp((p.cx - (this.x + this.w / 2)) * 1.1, -260, 260);
          this.setState('leap'); Sound.play('boss');
        }
        break;
      }
      case 'leap':
        if (this.st > 0.15 && onFloor()) {
          this.vx = 0; G.shake(10); Sound.play('slam');
          FX.dust(this.x + this.w / 2, this.y + this.h, 16, G.world.theme.ground.cap);
          for (const d of [-1, 1]) G.world.ents.push(new Shockwave(this.x + this.w / 2 + d * 50, this.y + this.h, d));
          this.slams++;
          this.setState('dizzy');
        }
        break;
      case 'dizzy':
        this.vx = approach(this.vx, 0, 600 * dt);
        if (this.st > 2.4 - this.hits * 0.3) this.setState('walk');
        break;
      case 'hurt':
        this.vx = approach(this.vx, 0, 300 * dt);
        if (this.st > 1.1) { if (this.hits >= 3) this.defeat(); else this.setState('walk'); }
        break;
      case 'done':
        this.vx = approach(this.vx, 0, 300 * dt);
        break;
    }
    if (W.moveX(this, this.vx * dt)) this.vx = 0;
    if (W.moveY(this, this.vy * dt) === 1) this.vy = 0;
    // player interaction
    if (G.state !== 'play' || this.state === 'done' || this.state === 'intro') return;
    const body = { x: this.x + 8, y: this.y + 10, w: this.w - 16, h: this.h - 10 };
    if (overlap(p, body)) {
      const fromTop = p.vy > 0 && p.prevBottom <= body.y + 16;
      if (fromTop && this.state === 'dizzy') {
        this.hits++; this.flash = 0.8; p.bounce(480);
        Sound.play('bosshit'); G.shake(8); FX.stars(this.x + this.w / 2, this.y + 10, 10);
        this.speak(['Ouch! My shell!', 'Hey! That tickles!', 'Oof... alright, alright!'][this.hits - 1], 1.8);
        this.setState('hurt');
      } else if (fromTop) { p.bounce(420); Sound.play('bounce'); }
      else if (this.state !== 'hurt') p.hurt(this.x + this.w / 2);
    }
  }
  defeat() {
    this.setState('done');
    this.speak('Sorry, little one! I only wanted the warm glow. The pearl is yours!', 4.5);
    G.bossDefeated();
  }
  draw(g) {
    if (this.flash > 0 && Math.floor(this.flash * 14) % 2) g.globalAlpha = 0.5;
    g.save(); g.translate(this.x + this.w / 2, this.y + this.h);
    drawBoss(g, { t: this.t, walk: this.state === 'walk' ? this.t * 6 : 0, dir: -this.dir, look: 0, dizzy: this.state === 'dizzy' || this.state === 'done', bob: Math.sin(this.t * 3) * 1.5 });
    g.restore();
    g.globalAlpha = 1;
  }
}
function speech(g, x, y, txt) {
  g.save();
  g.font = '600 13px Fredoka, "Trebuchet MS", sans-serif';
  const words = txt.split(' '), lines = [];
  let line = '';
  for (const w of words) { const tl = line ? line + ' ' + w : w; if (g.measureText(tl).width > 190) { lines.push(line); line = w; } else line = tl; }
  lines.push(line);
  const w = Math.max(...lines.map(l => g.measureText(l).width)) + 22, h = lines.length * 16 + 14;
  const tipX = x;
  x = clamp(x, G.cam.x + w / 2 + 8, G.cam.x + G.cam.w - w / 2 - 8);
  y = Math.max(y, G.cam.y + h + 8);
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.strokeStyle = '#2a7a9a'; g.lineWidth = 2;
  const tx = clamp(tipX, x - w / 2 + 16, x + w / 2 - 16);
  g.beginPath(); rrect(g, x - w / 2, y - h, w, h, 10); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(tx - 8, y - 1); g.lineTo(tx, y + 10); g.lineTo(tx + 8, y - 1); g.fill(); g.stroke();
  g.fillRect(tx - 7, y - 3, 14, 3);
  g.fillStyle = '#16506a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, x, y - h + 15 + i * 16));
  g.restore();
}
class Shockwave {
  constructor(x, floor, dir) { this.x = x; this.floor = floor; this.dir = dir; this.t = 0; this.alive = true; this.layer = 1; }
  update(dt) {
    this.t += dt; this.x += this.dir * 230 * dt;
    if (this.t > 2.2 || G.world.solid(Math.floor(this.x / TILE), Math.floor((this.floor - 8) / TILE))) this.alive = false;
    const p = G.player;
    if (G.state === 'play' && Math.abs(p.cx - this.x) < 14 && p.y + p.h > this.floor - 18) p.hurt(this.x - this.dir * 10);
  }
  draw(g) {
    g.save(); g.globalAlpha = 0.85 * (1 - this.t / 2.2);
    g.fillStyle = linGrad(g, 0, this.floor - 24, 0, this.floor, ['rgba(255,255,255,0)', 'rgba(255,255,255,0.9)']);
    g.beginPath(); g.moveTo(this.x - 14, this.floor); g.quadraticCurveTo(this.x, this.floor - 34, this.x + 14, this.floor); g.closePath(); g.fill();
    g.restore();
    if (Math.random() < 0.5) FX.bubbles(this.x, this.floor - 6, 1, 6, 50);
  }
}

function spawnEntity(world, ch, x, y, c, r) {
  switch (ch) {
    case 'c': return new Crab(x, y);
    case 'u': return new Urchin(x, y - 14, false);
    case 'U': return new Urchin(x, y - 14, true);
    case 'p': return new Puffer(x, y - 16);
    case 'j': return new Jelly(x, y - 16);
    case 't': return new Turtle(x, y - 24, 'h', 3);
    case 'T': return new Turtle(x, y - 24, 'h', 5);
    case 'v': return new Turtle(x, y - 24, 'v', 3);
    case 'B': return new Vent(x, y, true);
    case 'b': return new Vent(x, y, false);
    case 'S': return new Sponge(x, y);
    case 'K': return new Lantern(x, y);
    case 'G': { const s = new Shrine(x, y); world.shrine = s; return s; }
    case 'X': { const b = new Boss(x, y); world.boss = b; return b; }
    case 'Q': return new Clam(c, r);
  }
  return null;
}
