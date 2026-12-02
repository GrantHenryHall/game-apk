'use strict';
// GLOAMBOW actors: the archer, arrows, foes, bosses, shots, pickups, particles,
// and the room mechanics arrows can trigger (eyes, braziers, thorns, ice, cracks).
(function () {
  const G = window.G;
  const T = G.T;
  const TS = 8;

  // ---------------------------------------------------------------------------
  // collision helpers
  const tileAtPx = (px, py) => G.tileAtRoom(G.S.room, Math.floor(px / TS), Math.floor(py / TS));
  G.tileAtPx = tileAtPx;
  function boxHits(x, y, hw, hh, solid) {
    const pts = [[x - hw, y - hh], [x + hw - 0.01, y - hh], [x - hw, y + hh - 0.01], [x + hw - 0.01, y + hh - 0.01]];
    for (const [px, py] of pts) {
      const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
      if (solid(G.tileAtRoom(G.S.room, tx, ty), tx, ty)) return true;
    }
    return false;
  }
  G.boxHits = boxHits;
  function moveBody(e, dx, dy, solid, nudge) {
    let hitX = false, hitY = false;
    if (dx) {
      if (!boxHits(e.x + dx, e.y, e.hw, e.hh, solid)) e.x += dx;
      else {
        hitX = true;
        if (nudge) for (const n of [1, -1, 2, -2, 3, -3]) {
          if (!boxHits(e.x + dx, e.y + n, e.hw, e.hh, solid) && !boxHits(e.x, e.y + Math.sign(n), e.hw, e.hh, solid)) { e.y += Math.sign(n) * 0.75; break; }
        }
      }
    }
    if (dy) {
      if (!boxHits(e.x, e.y + dy, e.hw, e.hh, solid)) e.y += dy;
      else {
        hitY = true;
        if (nudge) for (const n of [1, -1, 2, -2, 3, -3]) {
          if (!boxHits(e.x + n, e.y + dy, e.hw, e.hh, solid) && !boxHits(e.x + Math.sign(n), e.y, e.hw, e.hh, solid)) { e.x += Math.sign(n) * 0.75; break; }
        }
      }
    }
    return { hitX, hitY };
  }
  G.moveBody = moveBody;
  const groundSolid = (t) => G.SOLID[t] === 1;
  const flySolid = (t) => G.TALL[t] === 1;
  const noSolid = () => false;

  // ---------------------------------------------------------------------------
  // particles
  G.part = function (x, y, o) {
    o = o || {};
    G.S.parts.push({ x, y, vx: o.vx || 0, vy: o.vy || 0, life: o.life || 0.5, max: o.life || 0.5, col: o.col || G.pal(G.S.room.th).w, sz: o.sz || 1, grav: o.grav || 0, drag: o.drag || 0 });
  };
  G.burst = function (x, y, n, col, spd, life) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (spd || 40) * (0.3 + Math.random() * 0.7);
      G.part(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: (life || 0.45) * (0.5 + Math.random() * 0.6), col, drag: 3 });
    }
  };
  G.shake = function (amt, dur) { if (!G.opts.shake) return; G.S.shake = Math.max(G.S.shake, amt); G.S.shakeT = Math.max(G.S.shakeT, dur || 0.2); };
  G.vibrate = function (ms) { if (G.opts.haptic && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* not allowed */ } } };

  // ---------------------------------------------------------------------------
  // PLAYER
  G.Player = function (x, y) {
    this.x = x; this.y = y; this.hw = 3; this.hh = 3;
    this.vx = 0; this.vy = 0; this.fx = 0; this.fy = 1;
    this.dir = 'down'; this.flip = false; this.anim = 0;
    this.hp = G.save.maxhp; this.inv = 0; this.dash = 0; this.dashCd = 0;
    this.charge = 0; this.charging = false; this.cool = 0; this.chargedSfx = false;
    this.kb = 0; this.kbx = 0; this.kby = 0; this.fall = 0; this.slow = 0;
    this.arrow = 'n';
    this.entryX = x; this.entryY = y;
    this.dead = false;
  };
  const P = G.Player.prototype;
  P.solid = function (t) {
    if (t === T.ILLUS && G.has('EYE')) return false;
    if (t === T.PIT && this.dash > 0) return false;
    return G.SOLID[t] === 1;
  };
  P.chargeNeed = () => (G.has('SWIFT') ? 0.38 : 0.55);
  P.damage = function () { return 1 + (G.has('KEEN') ? 1 : 0) + (G.has('BARB') ? 1 : 0); };
  P.update = function (dt, inp) {
    const S = G.S;
    if (this.fall > 0) {
      this.fall -= dt;
      if (this.fall <= 0) {
        this.x = this.entryX; this.y = this.entryY; this.vx = this.vy = 0;
        this.hurt(1, this.x, this.y, true);
      }
      return;
    }
    this.inv = Math.max(0, this.inv - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.cool = Math.max(0, this.cool - dt);
    this.slow = Math.max(0, this.slow - dt);
    const here = tileAtPx(this.x, this.y + 1);
    // --- facing from stick
    const mag = Math.hypot(inp.mx, inp.my);
    if (mag > 0.25) {
      this.fx = inp.mx / mag; this.fy = inp.my / mag;
      if (Math.abs(this.fx) > Math.abs(this.fy) * 1.05) { this.dir = 'side'; this.flip = this.fx < 0; } else this.dir = this.fy < 0 ? 'up' : 'down';
    }
    // --- swap arrows
    if (inp.swap) {
      const kinds = ['n'].concat(G.has('FIRE') ? ['fire'] : [], G.has('FROST') ? ['frost'] : []);
      if (kinds.length > 1) { this.arrow = kinds[(kinds.indexOf(this.arrow) + 1) % kinds.length]; G.audio.sfx('menu'); }
    }
    // --- dash
    if (inp.dash && G.has('CLOAK') && this.dashCd <= 0 && this.dash <= 0) {
      this.dash = 0.18; this.dashCd = 0.5;
      const dx = mag > 0.25 ? inp.mx / mag : this.fx, dy = mag > 0.25 ? inp.my / mag : this.fy;
      this.dvx = dx * 170; this.dvy = dy * 170;
      this.inv = Math.max(this.inv, 0.22);
      G.audio.sfx('dash');
      for (let i = 0; i < 6; i++) G.part(this.x, this.y, { vx: -dx * 20 + (Math.random() - 0.5) * 20, vy: -dy * 20 + (Math.random() - 0.5) * 20, life: 0.3, col: G.pal(S.room.th).m, drag: 4 });
    }
    // --- bow
    if (G.has('BOW')) {
      if (inp.shootDown && !inp.talk) { this.charging = true; this.charge = 0; this.chargedSfx = false; }
      if (this.charging) {
        if (inp.shootHeld) {
          this.charge += dt;
          if (!this.chargedSfx && this.charge >= this.chargeNeed()) { this.chargedSfx = true; G.audio.sfx('charged'); }
        } else {
          const big = this.charge >= this.chargeNeed();
          if (big || this.cool <= 0) this.loose(big);
          this.charging = false; this.charge = 0;
        }
      }
    }
    // --- move
    let spd = 56;
    if (this.charging) spd *= 0.62;
    if (here === T.SHALLOW) spd *= 0.55;
    if (this.slow > 0) spd *= 0.5;
    let tvx = 0, tvy = 0;
    if (mag > 0.15) { const m = Math.min(1, mag); tvx = (inp.mx / mag) * spd * m; tvy = (inp.my / mag) * spd * m; }
    if (this.dash > 0) {
      this.dash -= dt;
      this.vx = this.dvx; this.vy = this.dvy;
      if (Math.random() < 0.6) G.part(this.x, this.y + 2, { life: 0.25, col: G.pal(S.room.th).d });
    } else if (this.kb > 0) {
      this.kb -= dt; this.vx = this.kbx; this.vy = this.kby;
    } else if (G.SLIPPERY[here]) {
      const k = Math.min(1, dt * 2.6);
      this.vx += (tvx - this.vx) * k; this.vy += (tvy - this.vy) * k;
    } else { this.vx = tvx; this.vy = tvy; }
    const moving = Math.hypot(this.vx, this.vy) > 4;
    if (moving) this.anim += dt * (this.dash > 0 ? 14 : 7);
    const hit = moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t), true);
    if (G.SLIPPERY[here]) { if (hit.hitX) this.vx = 0; if (hit.hitY) this.vy = 0; }
    // --- hazards under the feet
    if (this.dash <= 0) {
      const t = tileAtPx(this.x, this.y);
      if (t === T.PIT) { this.fall = 0.55; this.charging = false; G.audio.sfx('fall'); }
      else if (t === T.WATER || t === T.LAVA) {
        G.audio.sfx(t === T.WATER ? 'splash' : 'burn');
        G.burst(this.x, this.y, 10, t === T.WATER ? G.pal(S.room.th).m : G.COL.gold, 40);
        this.x = this.entryX; this.y = this.entryY; this.vx = this.vy = 0;
        this.hurt(1, this.x, this.y, true);
      }
    }
  };
  P.loose = function (big) {
    const S = G.S;
    let ax = this.fx, ay = this.fy;
    // gentle aim assist toward a foe near the line of fire
    if (G.opts.assist) {
      let best = null, bestScore = 0.42;
      const targets = S.foes.filter((f) => f.alive && f.targetable()).concat(S.boss && S.boss.alive && S.boss.state === 'fight' ? [S.boss] : []);
      // stone eyes and unlit braziers are worth aiming at too
      S.room.objs.forEach((o) => {
        const g = S.room.groups && S.room.groups[o.group];
        if (o.type === 'eye' && !o.open && g && !g.solved) targets.push({ x: o.tx * 8 + 4, y: o.ty * 8 + 4 });
        if (o.type === 'brazier' && !o.lit && this.arrow === 'fire') targets.push({ x: o.tx * 8 + 4, y: o.ty * 8 + 4 });
      });
      const a0 = Math.atan2(ay, ax);
      targets.forEach((f) => {
        const d = G.dist(this.x, this.y, f.x, f.y);
        if (d > 130 || d < 4) return;
        const da = Math.abs(G.angDiff(a0, G.ang(this.x, this.y, f.x, f.y)));
        const score = da + d / 900;
        if (da < 0.42 && score < bestScore) { best = f; bestScore = score; }
      });
      if (best) { const a = G.ang(this.x, this.y, best.x, best.y); ax = Math.cos(a); ay = Math.sin(a); }
    }
    const dmg = this.damage() * (big ? 3 : 1);
    const spd = big ? 235 : 185;
    const spreads = G.has('SPLIT') ? [-0.2, 0, 0.2] : [0];
    spreads.forEach((s) => {
      const a = Math.atan2(ay, ax) + s;
      S.arrows.push(new Arrow(this.x + Math.cos(a) * 4, this.y + Math.sin(a) * 4, Math.cos(a) * spd, Math.sin(a) * spd, this.arrow, big, s === 0 ? dmg : Math.max(1, Math.ceil(dmg / 2))));
    });
    this.cool = G.has('SWIFT') ? 0.2 : 0.3;
    G.audio.sfx(big ? 'shootbig' : 'shoot');
    if (big) G.shake(1.5, 0.1);
  };
  P.hurt = function (dmg, sx, sy, noKb) {
    if (this.inv > 0 || this.dead || G.S.godMode) return false;
    this.hp -= dmg;
    this.inv = 1.1;
    G.audio.sfx('hurt');
    G.shake(3, 0.25);
    G.vibrate(60);
    G.S.hurtFlash = 0.25;
    if (!noKb) {
      const a = G.ang(sx, sy, this.x, this.y);
      this.kb = 0.12; this.kbx = Math.cos(a) * 110; this.kby = Math.sin(a) * 110;
    }
    G.burst(this.x, this.y, 8, G.COL.red, 50);
    if (this.hp <= 0) { this.hp = 0; this.dead = true; G.onPlayerDeath('fall'); }
    return true;
  };
  P.draw = function (ctx, oy, pal) {
    const S = G.S;
    if (this.fall > 0) {
      const k = this.fall / 0.55;
      ctx.fillStyle = pal.w;
      const s = Math.max(1, Math.round(6 * k));
      ctx.fillRect(Math.round(this.x - s / 2), Math.round(this.y + oy - s / 2), s, s);
      return;
    }
    if (this.inv > 0 && this.dash <= 0 && ((S.time * 20) | 0) % 2 === 0) return;
    const fr = Math.floor(this.anim) % 2;
    const name = this.dir === 'up' ? 'p_up' : this.dir === 'side' ? 'p_side' : 'p_down';
    const x = this.x - 4, y = this.y - 5 + oy;
    ctx.fillStyle = pal.d; ctx.fillRect(Math.round(this.x - 3), Math.round(this.y + 3 + oy), 6, 1);
    // bow behind when facing up
    if (G.has('BOW') && this.dir === 'up') this.drawBow(ctx, oy, pal);
    G.drawSpr(ctx, name, fr, x, y, pal, this.dir === 'side' && this.flip, 0);
    if (G.has('BOW') && this.dir !== 'up') this.drawBow(ctx, oy, pal);
  };
  P.drawBow = function (ctx, oy, pal) {
    const a = Math.atan2(this.fy, this.fx);
    const cx = this.x + Math.cos(a) * 4, cy = this.y - 1 + oy + Math.sin(a) * 4;
    const px = -Math.sin(a), py = Math.cos(a);
    const k = this.charging ? Math.min(1, this.charge / this.chargeNeed()) : 0;
    ctx.fillStyle = pal.m;
    for (let i = -3; i <= 3; i++) {
      const bend = (1 - (i * i) / 9) * 1.6;
      ctx.fillRect(Math.round(cx + px * i + Math.cos(a) * bend), Math.round(cy + py * i + Math.sin(a) * bend), 1, 1);
    }
    // string
    const pull = k * 3;
    ctx.fillStyle = k >= 1 ? (((G.S.time * 16) | 0) % 2 ? G.COL.gold : pal.w) : pal.w;
    for (let i = -2; i <= 2; i++) {
      const back = pull * (1 - Math.abs(i) / 3);
      ctx.fillRect(Math.round(cx + px * i - Math.cos(a) * back), Math.round(cy + py * i - Math.sin(a) * back), 1, 1);
    }
    if (k > 0) {
      const col = this.arrow === 'fire' ? G.COL.gold : this.arrow === 'frost' ? G.COL.ice : pal.w;
      ctx.fillStyle = col;
      for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(cx - Math.cos(a) * pull + Math.cos(a) * i), Math.round(cy - Math.sin(a) * pull + Math.sin(a) * i), 1, 1);
    }
  };

  // ---------------------------------------------------------------------------
  // ARROWS
  function Arrow(x, y, vx, vy, kind, big, dmg) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.kind = kind; this.big = big; this.dmg = dmg;
    this.life = 0.95; this.alive = true; this.hits = new Set(); this.pierce = big ? 3 : 0; this.stuck = 0;
  }
  G.Arrow = Arrow;
  Arrow.prototype.update = function (dt) {
    const S = G.S;
    if (this.stuck > 0) { this.stuck -= dt; if (this.stuck <= 0) this.alive = false; return; }
    this.life -= dt;
    if (this.life <= 0) { this.alive = false; return; }
    const sp = Math.hypot(this.vx, this.vy);
    const steps = Math.ceil((sp * dt) / 2);
    for (let k = 0; k < steps; k++) {
      this.x += (this.vx * dt) / steps; this.y += (this.vy * dt) / steps;
      if (this.x < -4 || this.y < -4 || this.x > G.PW + 4 || this.y > G.PH + 4) { this.alive = false; return; }
      const tx = Math.floor(this.x / TS), ty = Math.floor(this.y / TS);
      const t = G.tileAtRoom(S.room, tx, ty);
      // frost freezes water it flies over, and cools lava
      if (this.kind === 'frost' && (t === T.WATER || t === T.LAVA)) G.freezeAround(tx, ty, this.vx, this.vy);
      if (G.BLOCKSHOT[t] && !(t === T.ILLUS && G.has('EYE'))) {
        if (G.hitTile(this, tx, ty, t)) { this.stuck = 0.35; this.vx = this.vy = 0; G.audio.sfx('thunk'); G.burst(this.x, this.y, 3, G.pal(S.room.th).m, 20); return; }
      }
      // foes and bosses
      const targets = S.foes.concat(S.boss && S.boss.alive ? [S.boss] : []);
      for (const f of targets) {
        if (!f.alive || this.hits.has(f) || !f.targetable()) continue;
        if (Math.abs(f.x - this.x) < f.r + 1.5 && Math.abs(f.y - this.y) < f.r + 1.5) {
          this.hits.add(f);
          const blocked = f.hitBy(this);
          if (blocked) { this.alive = false; return; }
          if (this.pierce > 0) this.pierce--; else { this.alive = false; return; }
        }
      }
    }
    if (this.kind === 'fire' && Math.random() < 0.7) G.part(this.x, this.y, { vy: -10, life: 0.25, col: Math.random() < 0.5 ? G.COL.gold : G.COL.red });
    if (this.kind === 'frost' && Math.random() < 0.5) G.part(this.x, this.y, { life: 0.3, col: G.COL.ice });
    if (this.big && Math.random() < 0.6) G.part(this.x, this.y, { life: 0.2, col: G.pal(S.room.th).w });
  };
  Arrow.prototype.draw = function (ctx, oy, pal) {
    const a = Math.atan2(this.vy, this.vx) || this.ang || 0;
    if (this.stuck <= 0) this.ang = a;
    const ang = this.stuck > 0 ? this.ang : a;
    const c = Math.cos(ang), s = Math.sin(ang);
    const len = this.big ? 7 : 5;
    ctx.fillStyle = this.kind === 'fire' ? G.COL.gold : this.kind === 'frost' ? G.COL.ice : pal.w;
    for (let i = 0; i < len; i++) ctx.fillRect(Math.round(this.x - c * i), Math.round(this.y - s * i + oy), 1, 1);
    ctx.fillStyle = this.kind === 'fire' ? G.COL.red : pal.m;
    ctx.fillRect(Math.round(this.x - c * (len - 1) - s), Math.round(this.y - s * (len - 1) + c + oy), 1, 1);
    ctx.fillRect(Math.round(this.x - c * (len - 1) + s), Math.round(this.y - s * (len - 1) - c + oy), 1, 1);
  };

  // ---------------------------------------------------------------------------
  // room mechanics
  const objAt = (tx, ty, type) => G.S.room.objs.find((o) => o.tx === tx && o.ty === ty && (!type || o.type === type));
  // returns true when the arrow stops here
  G.hitTile = function (arrow, tx, ty, t) {
    const S = G.S, room = S.room;
    const eye = objAt(tx, ty, 'eye');
    if (eye) { G.hitEye(eye); return true; }
    const brz = objAt(tx, ty, 'brazier');
    if (brz) { if (arrow.kind === 'fire' && !brz.lit) G.lightBrazier(brz); return true; }
    if (t === T.BRAMBLE && arrow.kind === 'fire') { G.ignite(tx, ty); return true; }
    if (t === T.CRACK && arrow.big) {
      G.modTile(room, tx, ty, T.FLOOR, true);
      G.audio.sfx('break'); G.shake(2.5, 0.2);
      G.burst(tx * TS + 4, ty * TS + 4, 14, G.pal(room.th).m, 50);
      G.writeSave();
      return true;
    }
    if (t === T.CRACK && !arrow.big && !S.crackHint) { S.crackHint = true; G.toast('THE STONE IS CRACKED. A FULL DRAW MIGHT BREAK IT.'); }
    return true;
  };
  G.hitEye = function (o) {
    const S = G.S, g = S.room.groups && S.room.groups[o.group];
    if (o.open || !g || g.solved) return;
    o.open = true; o.openT = S.time;
    G.audio.sfx('eye');
    G.burst(o.tx * TS + 4, o.ty * TS + 4, 6, G.COL.red, 25);
    G.checkGroup(o.group);
  };
  G.lightBrazier = function (o) {
    o.lit = true;
    G.audio.sfx('burn');
    G.burst(o.tx * TS + 4, o.ty * TS + 2, 10, G.COL.gold, 30);
    G.checkGroup(o.group);
  };
  G.checkGroup = function (key) {
    const S = G.S, room = S.room, g = room.groups[key];
    const members = room.objs.filter((o) => o.group === key && (o.type === 'eye' || o.type === 'brazier'));
    if (!members.length || g.solved) return;
    if (members.every((o) => o.open || o.lit)) {
      g.solved = true;
      G.setFlag(key);
      if (g.kind === 'strip') {
        for (let i = 0; i < room.t.length; i++) {
          if (room.t[i] !== T.BARS) continue;
          const x = i % G.RW, y = (i / G.RW) | 0;
          const inStrip = { E: x >= 16, W: x <= 3, N: y <= 3, S: y >= 9 }[g.dir];
          if (inStrip) G.modTile(room, x, y, T.FLOOR, false);
        }
      } else (g.ring || []).forEach((i) => { if (room.t[i] === T.BARS) G.modTile(room, i % G.RW, (i / G.RW) | 0, T.FLOOR, false); });
      room.dirty = true;
      G.audio.sfx('solve'); G.audio.sfx('unlock');
      G.shake(2, 0.3);
      G.toast('SOMETHING OPENS WITH A GRINDING SIGH.');
      G.writeSave();
    }
  };
  G.updateGroups = function () {
    const S = G.S, room = S.room;
    if (!room.groups) return;
    Object.keys(room.groups).forEach((k) => {
      const g = room.groups[k];
      if (g.solved || !g.timed) return;
      room.objs.forEach((o) => {
        if (o.group === k && o.type === 'eye' && o.open && S.time - o.openT > g.timed) { o.open = false; G.audio.sfx('deny'); }
      });
    });
  };
  G.ignite = function (tx, ty) {
    const S = G.S, room = S.room;
    const i = G.I(tx, ty);
    if (room.t[i] !== T.BRAMBLE || S.burning.some((b) => b.i === i)) return;
    S.burning.push({ i, t: 0.45, spread: false });
    G.audio.sfx('burn');
  };
  G.updateBurning = function (dt) {
    const S = G.S, room = S.room;
    for (let k = S.burning.length - 1; k >= 0; k--) {
      const b = S.burning[k];
      b.t -= dt;
      const x = b.i % G.RW, y = (b.i / G.RW) | 0;
      if (Math.random() < 0.6) G.part(x * TS + Math.random() * 8, y * TS + Math.random() * 8, { vy: -18, life: 0.4, col: Math.random() < 0.5 ? G.COL.gold : G.COL.red });
      if (!b.spread && b.t < 0.3) {
        b.spread = true;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (G.tileAtRoom(room, x + dx, y + dy) === T.BRAMBLE) G.ignite(x + dx, y + dy); });
      }
      if (b.t <= 0) {
        S.burning.splice(k, 1);
        G.modTile(room, x, y, T.FLOOR, true);
        G.burst(x * TS + 4, y * TS + 4, 4, G.pal(room.th).d, 15);
        if (!S.burning.length) G.writeSave();
      }
    }
  };
  G.freezeAround = function (tx, ty, vx, vy) {
    const S = G.S, room = S.room;
    room.thaw = room.thaw || {};
    let any = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 1) continue;
      const x = tx + dx, y = ty + dy;
      if (x < 0 || y < 0 || x >= G.RW || y >= G.RH) continue;
      const i = G.I(x, y), t = room.t[i];
      if (t === T.WATER) { room.t[i] = T.ICE; room.thaw[i] = 11; any = true; }
      else if (t === T.LAVA) { room.t[i] = T.COOLED; room.thaw[i] = 9; any = true; }
      else if (t === T.ICE || t === T.COOLED) room.thaw[i] = Math.max(room.thaw[i] || 0, t === T.ICE ? 11 : 9);
    }
    if (any) { room.dirty = true; G.audio.sfx('freeze'); G.part(tx * TS + 4, ty * TS + 4, { life: 0.4, col: G.COL.ice }); }
  };
  G.updateThaw = function (dt) {
    const S = G.S, room = S.room;
    if (!room.thaw) return;
    Object.keys(room.thaw).forEach((k) => {
      const i = +k;
      room.thaw[k] -= dt;
      if (room.thaw[k] <= 0) {
        delete room.thaw[k];
        room.t[i] = room.t[i] === T.ICE ? T.WATER : room.t[i] === T.COOLED ? T.LAVA : room.t[i];
        room.dirty = true;
      }
    });
  };

  // ---------------------------------------------------------------------------
  // SHOTS (from foes and bosses)
  const SHOT_COL = { orb: 'w', arrow: 'w', fire: 'g', shard: 'i', spit: 'm', spore: 'm', gas: 'm', bolt: 'i', petal: 'm', web: 'w', rock: 'm', feather: 'w', bone: 'w' };
  function Shot(x, y, a, spd, kind) {
    this.x = x; this.y = y; this.vx = Math.cos(a) * spd; this.vy = Math.sin(a) * spd;
    this.kind = kind || 'orb'; this.life = kind === 'gas' ? 3.2 : 4.5; this.r = kind === 'gas' ? 3 : 2; this.alive = true; this.t = 0;
    this.ghost = kind === 'bolt';
  }
  G.Shot = Shot;
  G.fire = function (x, y, a, spd, kind) { G.S.shots.push(new Shot(x, y, a, spd || 60, kind)); };
  G.fan = function (x, y, n, spread, spd, kind) {
    const a0 = G.ang(x, y, G.S.player.x, G.S.player.y);
    for (let i = 0; i < n; i++) G.fire(x, y, a0 + (i - (n - 1) / 2) * spread, spd, kind);
    G.audio.sfx('enemyshot');
  };
  G.ring = function (x, y, n, spd, kind, off) {
    const o = off === undefined ? Math.random() * Math.PI : off;
    for (let i = 0; i < n; i++) G.fire(x, y, o + (i / n) * Math.PI * 2, spd, kind);
    G.audio.sfx('enemyshot');
  };
  Shot.prototype.update = function (dt) {
    const S = G.S, p = S.player;
    this.t += dt; this.life -= dt;
    if (this.kind === 'gas') { this.vx *= 1 - dt * 1.2; this.vy *= 1 - dt * 1.2; this.r = Math.min(6, 3 + this.t * 1.5); }
    if (this.kind === 'spore') { this.vx += Math.sin(this.t * 6) * 20 * dt; }
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.life <= 0 || this.x < -6 || this.y < -6 || this.x > G.PW + 6 || this.y > G.PH + 6) { this.alive = false; return; }
    if (!this.ghost && this.kind !== 'gas' && G.BLOCKSHOT[tileAtPx(this.x, this.y)]) { this.alive = false; G.burst(this.x, this.y, 3, G.pal(S.room.th).m, 15, 0.25); return; }
    if (!p.dead && p.fall <= 0 && Math.abs(p.x - this.x) < this.r + 2.5 && Math.abs(p.y - this.y) < this.r + 2.5) {
      if (p.hurt(1, this.x, this.y)) { if (this.kind === 'web') p.slow = 1.6; }
      if (p.dash <= 0 && this.kind !== 'gas') this.alive = false;
    }
  };
  Shot.prototype.draw = function (ctx, oy, pal) {
    const col = this.kind === 'fire' ? (((this.t * 20) | 0) % 2 ? G.COL.gold : G.COL.red) : pal[SHOT_COL[this.kind] || 'w'];
    const x = Math.round(this.x), y = Math.round(this.y + oy);
    ctx.fillStyle = col;
    if (this.kind === 'gas') {
      ctx.globalAlpha = Math.min(0.7, this.life);
      const r = Math.round(this.r);
      ctx.fillRect(x - r + 1, y - r + 2, r * 2 - 2, r * 2 - 4); ctx.fillRect(x - r + 2, y - r + 1, r * 2 - 4, r * 2 - 2);
      ctx.globalAlpha = 1;
      return;
    }
    if (this.kind === 'arrow' || this.kind === 'feather' || this.kind === 'shard' || this.kind === 'bolt') {
      const a = Math.atan2(this.vy, this.vx), c = Math.cos(a), s = Math.sin(a);
      for (let i = 0; i < 4; i++) ctx.fillRect(Math.round(this.x - c * i), Math.round(this.y - s * i + oy), 1, 1);
      return;
    }
    const pulse = ((this.t * 10) | 0) % 2;
    ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.fillStyle = pulse ? pal.k : col;
    ctx.fillRect(x, y, 1, 1);
  };

  // ---------------------------------------------------------------------------
  // FOES
  const ICE = { m: G.COL.ice };
  G.FOES = {
    rat: { spr: 'rat', hp: 1, spd: 44, ai: 'skitter', souls: 1 },
    crow: { spr: 'crow', hp: 1, spd: 42, ai: 'bat', fly: 1, souls: 1 },
    bat: { spr: 'bat', hp: 1, spd: 46, ai: 'bat', fly: 1, souls: 1 },
    ghoul: { spr: 'ghoul', hp: 3, spd: 17, ai: 'chase', souls: 2 },
    wolf: { spr: 'wolf', hp: 2, spd: 26, ai: 'charger', souls: 2 },
    wraith: { spr: 'wraith', hp: 2, spd: 15, ai: 'ghost', ghost: 1, souls: 2 },
    icewraith: { spr: 'wraith', hp: 3, spd: 16, ai: 'ghost', ghost: 1, shot: 'shard', cd: 2.8, souls: 3, tint: ICE },
    skel: { spr: 'skel', hp: 2, spd: 22, ai: 'chase', souls: 2 },
    archer: { spr: 'skarch', hp: 2, spd: 18, ai: 'shooter', shot: 'arrow', cd: 2.3, souls: 2 },
    wisp: { spr: 'wisp', hp: 1, spd: 18, ai: 'floater', fly: 1, shot: 'orb', cd: 3, souls: 1, glow: 22 },
    leech: { spr: 'leech', hp: 2, spd: 34, ai: 'burrow', souls: 2 },
    toad: { spr: 'toad', hp: 2, spd: 0, ai: 'hopper', shot: 'spit', cd: 2.4, souls: 2 },
    drowned: { spr: 'drowned', hp: 3, spd: 15, ai: 'chase', souls: 2 },
    eel: { spr: 'eel', hp: 2, spd: 0, ai: 'lurker', shot: 'orb', cd: 2.4, souls: 2 },
    knight: { spr: 'knight', hp: 5, spd: 13, ai: 'chase', shield: 1, souls: 4 },
    gargoyle: { spr: 'gargoyle', hp: 4, spd: 0, ai: 'turret', shot: 'orb', pattern: 'ring4', cd: 3.2, souls: 3 },
    worm: { spr: 'worm', hp: 3, spd: 26, ai: 'burrow', souls: 3 },
    imp: { spr: 'imp', hp: 2, spd: 28, ai: 'shooter', shot: 'fire', cd: 2.3, souls: 2, glow: 20, fireproof: 1 },
    slime: { spr: 'slime', hp: 3, spd: 0, ai: 'hopper', split: 'slimelet', souls: 2 },
    slimelet: { spr: 'slimelet', hp: 1, spd: 34, ai: 'chase', souls: 0 },
    cultist: { spr: 'cultist', hp: 3, spd: 0, ai: 'caster', shot: 'orb', cd: 2.6, souls: 3 },
    shroom: { spr: 'shroom', hp: 2, spd: 0, ai: 'turret', shot: 'spore', pattern: 'aim1', cd: 2.6, souls: 2 },
    spider: { spr: 'spider', hp: 2, spd: 0, ai: 'jumper', souls: 2 },
    spiderling: { spr: 'spiderling', hp: 1, spd: 40, ai: 'chase', souls: 1, small: 1 },
    doctor: { spr: 'doctor', hp: 3, spd: 15, ai: 'shooter', shot: 'gas', cd: 3.2, souls: 3 },
    golem: { spr: 'golem', hp: 6, spd: 11, ai: 'chase', souls: 4 },
    harpy: { spr: 'harpy', hp: 2, spd: 40, ai: 'swooper', fly: 1, souls: 2 },
    stormling: { spr: 'stormling', hp: 3, spd: 0, ai: 'turret', shot: 'bolt', pattern: 'aim1', cd: 2.8, souls: 3, fly: 1 },
    tome: { spr: 'tome', hp: 2, spd: 36, ai: 'bat', fly: 1, souls: 2 },
    specter: { spr: 'specter', hp: 3, spd: 16, ai: 'ghost', ghost: 1, shot: 'orb', cd: 3.4, souls: 3 },
    thorn: { spr: 'thornb', hp: 3, spd: 30, ai: 'charger', souls: 3 },
    rose: { spr: 'rose', hp: 2, spd: 0, ai: 'turret', shot: 'petal', pattern: 'aim3', cd: 2.7, souls: 2 },
    wight: { spr: 'wight', hp: 4, spd: 19, ai: 'chase', souls: 3 },
    crab: { spr: 'crab', hp: 3, spd: 24, ai: 'sidestep', souls: 2 },
    shade: { spr: 'shade', hp: 3, spd: 20, ai: 'ghost', ghost: 1, souls: 3 },
    sentinel: { spr: 'sentinel', hp: 6, spd: 14, ai: 'chase', shield: 1, souls: 4 },
  };

  function Foe(type, x, y, tier) {
    const d = G.FOES[type];
    this.type = type; this.def = d;
    this.x = x; this.y = y; this.hw = 3; this.hh = 3; this.r = d.small ? 3 : 4;
    this.hp = d.hp + Math.floor(((tier || 1) - 1) / 2);
    this.alive = true; this.t = Math.random() * 2; this.state = 'idle'; this.st = 0.6 + Math.random();
    this.vx = 0; this.vy = 0; this.flip = false; this.anim = Math.random() * 4;
    this.flash = 0; this.stun = 0; this.burn = 0; this.burnTick = 0; this.kb = 0; this.cd = (d.cd || 2) * (0.5 + Math.random());
    this.visible = true; this.z = 0; this.wake = 0.7; this.face = 0;
    if (d.ai === 'burrow') { this.state = 'under'; this.st = 1 + Math.random(); }
    if (d.ai === 'lurker') { this.state = 'under'; this.st = 1 + Math.random() * 1.5; }
  }
  G.Foe = Foe;
  Foe.prototype.targetable = function () {
    if (!this.alive) return false;
    if (this.def.ai === 'burrow' || this.def.ai === 'lurker') return this.state === 'up';
    if (this.def.ghost && !this.visible && !G.has('EYE')) return false;
    return true;
  };
  Foe.prototype.solid = function (t) {
    if (this.def.ghost) return false;
    if (this.def.fly) return flySolid(t);
    return groundSolid(t);
  };
  Foe.prototype.hitBy = function (arrow) {
    const S = G.S;
    if (this.def.shield && !arrow.big) {
      const aIn = Math.atan2(-arrow.vy, -arrow.vx);
      if (Math.abs(G.angDiff(aIn, this.face)) < 0.95) {
        G.audio.sfx('thunk');
        G.burst(this.x, this.y, 4, G.pal(S.room.th).w, 30, 0.2);
        if (!S.shieldHint) { S.shieldHint = true; G.toast('THE SHIELD TURNS YOUR ARROW. HIT FROM THE SIDE, OR DRAW DEEP.'); }
        return true;
      }
    }
    let dmg = arrow.dmg;
    if (arrow.kind === 'fire') { if (this.def.fireproof) dmg = Math.max(1, dmg - 1); else this.burn = 1.6; }
    if (arrow.kind === 'frost') this.stun = 1.4;
    this.damage(dmg, arrow.vx, arrow.vy);
    return false;
  };
  Foe.prototype.damage = function (dmg, vx, vy) {
    const S = G.S;
    this.hp -= dmg;
    this.flash = 0.12;
    G.audio.sfx('hit');
    const a = Math.atan2(vy || 0, vx || 0);
    if (!this.def.small || this.hp > 0) { this.kb = 0.1; this.kbx = Math.cos(a) * 70; this.kby = Math.sin(a) * 70; }
    if (this.hp <= 0) this.die();
    else G.burst(this.x, this.y, 3, G.pal(S.room.th).w, 25, 0.2);
  };
  Foe.prototype.die = function () {
    const S = G.S;
    this.alive = false;
    G.audio.sfx('kill');
    S.hitstop = Math.max(S.hitstop, 0.04);
    G.burst(this.x, this.y, 12, G.pal(S.room.th).w, 45);
    G.burst(this.x, this.y, 4, G.COL.red, 30);
    G.save.kills++;
    const n = this.def.souls + (Math.random() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) G.dropSoul(this.x, this.y, 1);
    if (S.player.hp < G.save.maxhp && Math.random() < 0.11) G.dropHeart(this.x, this.y);
    if (this.def.split) for (let i = 0; i < 2; i++) { const f = new Foe(this.def.split, this.x + (i ? 3 : -3), this.y, 1); f.wake = 0.3; S.foes.push(f); }
  };
  Foe.prototype.update = function (dt) {
    const S = G.S, p = S.player, d = this.def;
    this.anim += dt * 6;
    this.flash = Math.max(0, this.flash - dt);
    if (this.wake > 0) { this.wake -= dt; return; }
    if (this.burn > 0) {
      this.burn -= dt; this.burnTick -= dt;
      if (Math.random() < 0.5) G.part(this.x, this.y - 2, { vy: -15, life: 0.3, col: G.COL.gold });
      if (this.burnTick <= 0) { this.burnTick = 0.5; this.hp -= 1; this.flash = 0.08; if (this.hp <= 0) { this.die(); return; } }
    }
    if (this.kb > 0) { this.kb -= dt; moveBody(this, this.kbx * dt, this.kby * dt, (t) => this.solid(t)); }
    if (this.stun > 0) { this.stun -= dt; if (Math.random() < 0.2) G.part(this.x, this.y, { life: 0.3, col: G.COL.ice }); return; }
    this.t += dt;
    this.st -= dt;
    const dx = p.x - this.x, dy = p.y - this.y, dist = Math.hypot(dx, dy) || 1;
    const toward = (spd) => { const r = moveBody(this, (dx / dist) * spd * dt, (dy / dist) * spd * dt, (t) => this.solid(t)); this.flip = dx < 0; return r; };
    const shoot = () => {
      this.cd -= dt;
      if (this.cd > 0) return;
      this.cd = d.cd * (0.8 + Math.random() * 0.4);
      const pat = d.pattern || 'aim1';
      if (pat === 'ring4') G.ring(this.x, this.y, 4, 52, d.shot, Math.random() < 0.5 ? 0 : Math.PI / 4);
      else if (pat === 'aim3') G.fan(this.x, this.y, 3, 0.35, 58, d.shot);
      else G.fan(this.x, this.y, 1, 0, d.shot === 'gas' ? 38 : d.shot === 'spore' ? 40 : 64, d.shot);
    };
    this.face += G.clamp(G.angDiff(this.face, Math.atan2(dy, dx)), -dt * 1.6, dt * 1.6);
    switch (d.ai) {
      case 'skitter':
        if (this.state === 'run') { const r = moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t)); if (r.hitX || r.hitY || this.st <= 0) { this.state = 'idle'; this.st = 0.3 + Math.random() * 0.6; } }
        else if (this.st <= 0) {
          this.state = 'run'; this.st = 0.35 + Math.random() * 0.3;
          const a = Math.random() < 0.45 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
          this.vx = Math.cos(a) * d.spd; this.vy = Math.sin(a) * d.spd; this.flip = this.vx < 0;
        }
        break;
      case 'chase':
        if (dist < 110) toward(d.spd);
        else { if (this.st <= 0) { const a = Math.random() * 6.28; this.vx = Math.cos(a) * d.spd * 0.4; this.vy = Math.sin(a) * d.spd * 0.4; this.st = 1 + Math.random(); } moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t)); }
        break;
      case 'bat': {
        const a = Math.atan2(dy, dx) + Math.sin(this.t * 3.1) * 0.9;
        const r = moveBody(this, Math.cos(a) * d.spd * dt, Math.sin(a) * d.spd * dt, (t) => this.solid(t));
        if (r.hitX || r.hitY) this.t += 1;
        this.flip = dx < 0;
        break;
      }
      case 'charger':
        if (this.state === 'idle') {
          if (this.st <= 0) { const a = Math.random() * 6.28; this.vx = Math.cos(a) * d.spd * 0.5; this.vy = Math.sin(a) * d.spd * 0.5; this.st = 0.8 + Math.random(); }
          moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t));
          if (dist < 80 && this.t > 1.2) { this.state = 'wind'; this.st = 0.5; this.flip = dx < 0; this.cvx = dx / dist; this.cvy = dy / dist; }
        } else if (this.state === 'wind') {
          if (((this.st * 20) | 0) % 2) this.flash = 0.03;
          if (this.st <= 0) { this.state = 'run'; this.st = 0.6; }
        } else {
          const r = moveBody(this, this.cvx * d.spd * 3.3 * dt, this.cvy * d.spd * 3.3 * dt, (t) => this.solid(t));
          if (Math.random() < 0.5) G.part(this.x, this.y + 3, { life: 0.25, col: G.pal(S.room.th).d });
          if (r.hitX || r.hitY || this.st <= 0) { this.state = 'idle'; this.st = 0.8; this.t = 0; }
        }
        break;
      case 'ghost': {
        const cyc = (this.t % 4);
        const wasVis = this.visible;
        this.visible = cyc < 2.4;
        if (this.visible && !wasVis) G.burst(this.x, this.y, 4, G.pal(S.room.th).m, 15, 0.3);
        if (dist < 130) toward(d.spd);
        if (d.shot && this.visible) shoot();
        break;
      }
      case 'shooter':
        if (dist < 44) moveBody(this, (-dx / dist) * d.spd * dt, (-dy / dist) * d.spd * dt, (t) => this.solid(t));
        else if (dist > 78) toward(d.spd);
        else moveBody(this, (-dy / dist) * d.spd * 0.6 * dt * Math.sign(Math.sin(this.t * 0.7)), (dx / dist) * d.spd * 0.6 * dt * Math.sign(Math.sin(this.t * 0.7)), (t) => this.solid(t));
        this.flip = dx < 0;
        if (dist < 120) shoot();
        break;
      case 'floater': {
        const a = this.t * 0.8;
        moveBody(this, Math.cos(a) * d.spd * dt + (dx / dist) * 6 * dt, Math.sin(a * 1.3) * d.spd * dt + (dy / dist) * 6 * dt, (t) => this.solid(t));
        if (dist < 110) shoot();
        break;
      }
      case 'burrow':
        if (this.state === 'under') {
          if (dist > 6) toward(d.spd);
          if (Math.random() < 0.3) G.part(this.x + (Math.random() - 0.5) * 6, this.y + 2, { life: 0.3, col: G.pal(S.room.th).d });
          if (this.st <= 0) { this.state = 'rise'; this.st = 0.45; }
        } else if (this.state === 'rise') {
          if (this.st <= 0) { this.state = 'up'; this.st = 1.3; G.burst(this.x, this.y, 8, G.pal(S.room.th).m, 35); if (this.type === 'worm') G.ring(this.x, this.y, 6, 50, 'rock'); }
        } else if (this.state === 'up') {
          this.flip = dx < 0;
          if (this.st <= 0) { this.state = 'under'; this.st = 1.4 + Math.random() * 1.2; }
        }
        break;
      case 'hopper':
        if (this.state === 'idle') {
          if (this.st <= 0) {
            this.state = 'hop'; this.st = 0.42; this.flip = dx < 0;
            const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.8;
            const s = this.type === 'slime' ? 46 : 62;
            this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s;
          }
        } else {
          this.z = Math.sin((1 - this.st / 0.42) * Math.PI) * 5;
          moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t));
          if (this.st <= 0) { this.state = 'idle'; this.z = 0; this.st = 0.7 + Math.random() * 0.8; if (d.shot && dist < 100 && Math.random() < 0.6) G.fan(this.x, this.y, 1, 0, 58, d.shot); }
        }
        break;
      case 'lurker': {
        const room = S.room;
        if (this.state === 'under') {
          if (this.st <= 0) {
            // surface at a water tile near the player
            const cands = [];
            for (let i = 0; i < room.t.length; i++) if (room.t[i] === T.WATER) { const x = (i % G.RW) * 8 + 4, y = ((i / G.RW) | 0) * 8 + 4; const dd = G.dist(x, y, p.x, p.y); if (dd > 24 && dd < 90) cands.push([x, y]); }
            if (cands.length) { const c = G.pick(Math.random, cands); this.x = c[0]; this.y = c[1]; }
            this.state = 'up'; this.st = 1.6; this.cd = 0.5;
            G.audio.sfx('splash'); G.burst(this.x, this.y, 6, G.pal(room.th).m, 25);
          }
        } else {
          this.flip = dx < 0;
          this.cd -= dt;
          if (this.cd <= 0) { this.cd = 99; G.fan(this.x, this.y, 2, 0.25, 56, d.shot); }
          if (this.st <= 0) { this.state = 'under'; this.st = 1.4 + Math.random() * 1.5; }
        }
        break;
      }
      case 'turret':
        this.flip = dx < 0;
        if (dist < 130) shoot();
        break;
      case 'caster':
        if (this.state === 'idle') {
          this.flip = dx < 0;
          if (dist < 120) shoot();
          if (this.st <= 0) { this.state = 'out'; this.st = 0.35; }
        } else if (this.state === 'out') {
          if (this.st <= 0) {
            const spot = G.randomFloor(S.room, (x, y) => { const dd = G.dist(x, y, p.x, p.y); return dd > 40 && dd < 90; });
            if (spot) { this.x = spot[0]; this.y = spot[1]; }
            this.state = 'in'; this.st = 0.35;
          }
        } else if (this.st <= 0) { this.state = 'idle'; this.st = 2.2 + Math.random(); }
        break;
      case 'jumper':
        if (this.state === 'idle') {
          if (this.st <= 0 && dist < 120) { this.state = 'jump'; this.st = 0.28; this.vx = (dx / dist) * 125; this.vy = (dy / dist) * 125; this.flip = dx < 0; }
        } else {
          moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t));
          if (this.st <= 0) { this.state = 'idle'; this.st = 0.6 + Math.random() * 0.7; }
        }
        break;
      case 'swooper':
        if (this.state === 'idle') {
          const a = Math.atan2(-dy, -dx) + dt * 1.2;
          const tx = p.x + Math.cos(a) * 52, ty = p.y + Math.sin(a) * 40;
          moveBody(this, G.clamp(tx - this.x, -1, 1) * d.spd * dt, G.clamp(ty - this.y, -1, 1) * d.spd * dt, (t) => this.solid(t));
          this.flip = dx < 0;
          if (this.st <= 0) { this.state = 'dive'; this.st = 0.55; this.vx = (dx / dist) * 115; this.vy = (dy / dist) * 115; }
        } else {
          moveBody(this, this.vx * dt, this.vy * dt, (t) => this.solid(t));
          if (this.st <= 0) { this.state = 'idle'; this.st = 1.8 + Math.random(); }
        }
        break;
      case 'sidestep': {
        const vx = Math.sign(dx) * d.spd, vy = Math.sign(dy) * d.spd * 0.35;
        moveBody(this, vx * dt * (Math.abs(dx) > 3 ? 1 : 0), vy * dt, (t) => this.solid(t));
        break;
      }
      default: break;
    }
    // contact damage
    if (this.targetable() || (d.ghost && this.visible)) {
      if (this.z < 2 && Math.abs(p.x - this.x) < this.r + 2 && Math.abs(p.y - this.y) < this.r + 2) p.hurt(1, this.x, this.y);
    }
  };
  Foe.prototype.draw = function (ctx, oy, pal) {
    const d = this.def, S = G.S;
    const P2 = d.tint ? G.tint(pal, d.tint) : pal;
    const x = this.x - 4, y = this.y - 5 + oy - this.z;
    if ((d.ai === 'burrow') && this.state !== 'up') {
      ctx.fillStyle = pal.d;
      const w = this.state === 'rise' ? 7 : 5;
      ctx.fillRect(Math.round(this.x - w / 2), Math.round(this.y + 1 + oy), w, 2);
      if (this.state === 'rise' && ((S.time * 20) | 0) % 2) { ctx.fillStyle = pal.m; ctx.fillRect(Math.round(this.x - 1), Math.round(this.y + oy), 2, 1); }
      return;
    }
    if (d.ai === 'lurker' && this.state !== 'up') return;
    if (d.ai === 'caster' && this.state !== 'idle') { if (((S.time * 24) | 0) % 2) return; }
    let alpha = 1;
    if (d.ghost && !this.visible) alpha = G.has('EYE') ? 0.55 : 0.18;
    if (!d.fly && !d.ghost && d.ai !== 'lurker') { ctx.fillStyle = pal.d; ctx.fillRect(Math.round(this.x - 3), Math.round(this.y + 3 + oy), 6, 1); }
    ctx.globalAlpha = alpha;
    const mode = this.flash > 0 ? 1 : 0;
    G.drawSpr(ctx, d.spr, Math.floor(this.anim) % 2, x, y, P2, this.flip, mode);
    ctx.globalAlpha = 1;
    if (this.stun > 0) { ctx.fillStyle = G.COL.ice; ctx.globalAlpha = 0.45; ctx.fillRect(Math.round(x), Math.round(y), 8, 8); ctx.globalAlpha = 1; }
  };
  Foe.prototype.drawEyes = function (ctx, oy, pal) {
    if (!this.alive) return;
    const d = this.def;
    if (d.ai === 'burrow' && this.state !== 'up') return;
    if (d.ai === 'lurker' && this.state !== 'up') return;
    G.drawSpr(ctx, d.spr, Math.floor(this.anim) % 2, this.x - 4, this.y - 5 + oy - this.z, pal, this.flip, 2);
  };

  G.randomFloor = function (room, ok) {
    for (let k = 0; k < 60; k++) {
      const tx = 1 + Math.floor(Math.random() * 18), ty = 1 + Math.floor(Math.random() * 11);
      const t = room.t[G.I(tx, ty)];
      if (!G.WALK[t] || room.lock[G.I(tx, ty)] && room.hide[G.I(tx, ty)]) continue;
      const x = tx * 8 + 4, y = ty * 8 + 4;
      if (!ok || ok(x, y)) return [x, y];
    }
    return null;
  };

  // spawn the room's foes, away from where the archer stands
  G.spawnFoes = function (room) {
    const S = G.S, p = S.player;
    if (!room.foeCount) return;
    for (let k = 0; k < room.foeCount; k++) {
      const type = G.pick(Math.random, room.foeTypes);
      const d = G.FOES[type];
      let spot = null;
      if (d.ai === 'lurker') {
        const water = [];
        for (let i = 0; i < room.t.length; i++) if (room.t[i] === T.WATER) water.push(i);
        if (!water.length) { k--; room.foeTypes = room.foeTypes.filter((f) => f !== type); if (!room.foeTypes.length) return; continue; }
        const i = G.pick(Math.random, water);
        spot = [(i % G.RW) * 8 + 4, ((i / G.RW) | 0) * 8 + 4];
      } else {
        spot = G.randomFloor(room, (x, y) => G.dist(x, y, p.x, p.y) > 46 && room.reach[G.I(Math.floor(x / 8), Math.floor(y / 8))]);
      }
      if (!spot) continue;
      S.foes.push(new Foe(type, spot[0], spot[1], room.zone.tier));
    }
  };

  // ---------------------------------------------------------------------------
  // PICKUPS
  G.dropSoul = function (x, y, amt) {
    const a = Math.random() * 6.28, s = 30 + Math.random() * 40;
    G.S.picks.push({ kind: 'soul', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, amt, t: 0, alive: true });
  };
  G.dropHeart = function (x, y) { G.S.picks.push({ kind: 'heart', x, y, vx: 0, vy: -20, t: 0, alive: true }); };
  G.updatePicks = function (dt) {
    const S = G.S, p = S.player;
    S.picks.forEach((k) => {
      k.t += dt;
      k.vx *= 1 - dt * 3; k.vy *= 1 - dt * 3;
      const d = G.dist(k.x, k.y, p.x, p.y);
      if (k.t > 0.4 && d < 34) { const a = G.ang(k.x, k.y, p.x, p.y); k.vx += Math.cos(a) * 400 * dt; k.vy += Math.sin(a) * 400 * dt; }
      k.x += k.vx * dt; k.y += k.vy * dt;
      if (k.t > 0.25 && d < 5) {
        k.alive = false;
        if (k.kind === 'soul') { G.save.souls += k.amt; G.audio.sfx('soul'); }
        else { p.hp = Math.min(G.save.maxhp, p.hp + 1); G.audio.sfx('heart'); }
      }
      if (k.t > 12) k.alive = false;
    });
    S.picks = S.picks.filter((k) => k.alive);
  };
  G.drawPicks = function (ctx, oy, pal) {
    G.S.picks.forEach((k) => {
      if (k.t > 9 && ((k.t * 10) | 0) % 2) return;
      if (k.kind === 'soul') G.drawSpr(ctx, 'soul', ((k.t * 6) | 0) % 2, k.x - 1, k.y - 1 + oy - Math.sin(k.t * 5), pal);
      else G.drawSpr(ctx, 'heartsm', 0, k.x - 2, k.y - 2 + oy, pal);
    });
  };

  // ---------------------------------------------------------------------------
  // BOSSES
  G.BOSSES = {
    abbot: { name: 'THE BONE ABBOT', title: 'KEEPER OF THE OSSUARY', spr: 'b_abbot', hp: 40, move: 'float', spd: 16, atk: ['summon:skel:2', 'ring:10', 'aimed:3:0.35:bone', 'ring:12'], p2: ['spiral:2.5:bone', 'teleport', 'summon:archer:2', 'aimed:5:0.3:bone'], gives: 'CLOAK' },
    pyre: { name: 'THE PYRE WITCH', title: 'SISTER OF ASH', spr: 'b_pyre', hp: 44, move: 'teleport', atk: ['aimed:5:0.25:fire', 'rain:6:fire', 'ring:10:fire'], p2: ['spiral:3:fire', 'rain:9:fire', 'aimed:7:0.22:fire'], gives: 'FIRE', glow: 40 },
    brood: { name: 'THE BROODMOTHER', title: 'QUEEN OF SILKHOLLOW', spr: 'b_brood', hp: 50, move: 'chase', spd: 13, atk: ['summon:spiderling:3', 'aimed:3:0.3:web', 'slam'], p2: ['slam', 'ring:12:web', 'summon:spider:2'] },
    mire: { name: 'THE MIRE MOTHER', title: 'SHE WHO SWALLOWS', spr: 'b_mire', hp: 44, move: 'burrow', atk: ['ring:12:spit', 'aimed:3:0.3:spit', 'summon:leech:2'], p2: ['ring:16:spit', 'spiral:2:spit', 'aimed:5:0.25:spit'] },
    wyrm: { name: 'THE RIME WYRM', title: 'BREATH OF THE LONG WINTER', spr: 'b_wyrm', hp: 56, move: 'still', atk: ['charge', 'ring:10:shard', 'rain:7:shard'], p2: ['charge', 'spiral:2.5:shard', 'rain:10:shard'], gives: 'FROST' },
    colossus: { name: 'THE CINDER COLOSSUS', title: 'FORGE-HEARTED', spr: 'b_colossus', hp: 70, move: 'chase', spd: 10, atk: ['slam', 'rain:8:fire', 'aimed:5:0.3:fire'], p2: ['slam', 'spiral:3:fire', 'ring:16:fire'], glow: 40 },
    marshal: { name: 'THE HEADLESS MARSHAL', title: 'WHO RIDES THE NORTH WALL', spr: 'b_marshal', hp: 56, move: 'still', atk: ['charge', 'aimed:5:0.2:arrow', 'summon:knight:1'], p2: ['charge', 'charge', 'wave:arrow'] },
    tome: { name: 'THE TOME WRAITH', title: 'THE UNREAD', spr: 'b_tome', hp: 52, move: 'teleport', atk: ['spiral:2.5', 'summon:tome:3', 'aimed:5:0.3'], p2: ['spiral:3.5', 'wave', 'ring:14'], gives: 'EYE' },
    saint: { name: 'THE RED SAINT', title: 'WHO BLEEDS FOR NO ONE', spr: 'b_saint', hp: 72, move: 'float', spd: 10, atk: ['cross', 'rain:8', 'ring:14'], p2: ['spiral:3', 'cross', 'summon:cultist:2', 'rain:12'], glow: 40 },
    captain: { name: 'THE DROWNED CAPTAIN', title: 'MASTER OF THE GALLOWS GALLEON', spr: 'b_captain', hp: 52, move: 'chase', spd: 15, atk: ['charge', 'ring:10', 'summon:drowned:2'], p2: ['charge', 'wave', 'aimed:5:0.25'] },
    ratking: { name: 'THE RAT KING', title: 'TWELVE RATS IN A CROWN', spr: 'b_ratking', hp: 46, move: 'chase', spd: 20, atk: ['summon:rat:4', 'aimed:3:0.4:gas', 'charge'], p2: ['summon:rat:5', 'ring:10:gas', 'charge'] },
    roc: { name: 'THE STORM ROC', title: 'QUEEN OF THE CRAGS', spr: 'b_roc', hp: 56, move: 'fly', spd: 26, atk: ['swoop', 'rain:8:bolt', 'aimed:5:0.3:feather'], p2: ['swoop', 'rain:12:bolt', 'ring:12:feather'] },
    thorn: { name: 'THE THORN QUEEN', title: 'ONCE A ROSE', spr: 'b_thorn', hp: 60, move: 'still', atk: ['spiral:2.5:petal', 'wave:petal', 'summon:thorn:2'], p2: ['spiral:3.5:petal', 'ring:16:petal', 'summon:rose:2'] },
    wight: { name: 'THE BANNER WIGHT', title: "LAST OF THE KING'S HOST", spr: 'b_wight', hp: 36, move: 'chase', spd: 15, atk: ['aimed:3:0.3:arrow', 'summon:skel:2', 'charge'], p2: ['aimed:5:0.25:arrow', 'charge', 'ring:10'] },
    delver: { name: 'THE DELVER BELOW', title: 'IT DIGS BACK', spr: 'b_delver', hp: 60, move: 'burrow', atk: ['ring:12:rock', 'rain:8:rock', 'summon:rat:3'], p2: ['ring:16:rock', 'rain:12:rock', 'spiral:2:rock'] },
    king: { name: 'THE LIGHTLESS KING', title: 'HUNGER WEARING A CROWN', spr: 'b_king', size: 24, hp: 130, move: 'float', spd: 12, atk: ['ring:14', 'aimed:5:0.25', 'summon:shade:2', 'rain:8'], p2: ['teleport', 'spiral:3.5', 'wave', 'ring:18', 'summon:sentinel:1'], p3: ['spiral:4', 'rain:14', 'ring:20', 'charge', 'wave'], music: 'king', glow: 50 },
  };

  function Boss(id, x, y) {
    const d = G.BOSSES[id];
    this.id = id; this.def = d;
    this.x = x; this.y = y; this.size = d.size || 16; this.r = this.size === 24 ? 9 : 6; this.hw = this.hh = this.r;
    this.hp = d.hp; this.maxhp = d.hp; this.alive = true;
    this.state = 'intro'; this.st = 2.2; this.t = 0; this.phase = 1;
    this.atk = null; this.gap = 1.2; this.k = 0; this.flash = 0; this.alpha = 1; this.z = 0; this.under = false;
    this.vx = 0; this.vy = 0; this.flip = false;
  }
  G.Boss = Boss;
  Boss.prototype.targetable = function () { return this.alive && this.state === 'fight' && !this.under && this.alpha > 0.5 && this.z < 4; };
  Boss.prototype.hitBy = function (arrow) {
    let dmg = arrow.dmg;
    if (arrow.kind === 'fire' && (this.id === 'pyre' || this.id === 'colossus')) dmg = Math.max(1, dmg - 1);
    if (arrow.kind === 'fire' && (this.id === 'brood' || this.id === 'thorn' || this.id === 'wyrm')) dmg += 1;
    if (arrow.kind === 'frost' && (this.id === 'colossus' || this.id === 'pyre')) dmg += 1;
    this.hp -= dmg; this.flash = 0.1;
    G.audio.sfx('hit');
    G.burst(arrow.x, arrow.y, 4, G.pal(G.S.room.th).w, 30, 0.25);
    if (this.hp <= 0) this.die();
    else {
      const f = this.hp / this.maxhp;
      if (this.phase === 1 && f <= 0.5) { this.phase = 2; G.audio.sfx('roar'); G.shake(3, 0.4); this.gap = 0.4; }
      if (this.phase === 2 && this.def.p3 && f <= 0.25) { this.phase = 3; G.audio.sfx('roar'); G.shake(4, 0.5); G.S.room.dark = true; }
    }
    return false;
  };
  Boss.prototype.die = function () {
    this.hp = 0; this.state = 'dying'; this.st = 2.4; this.atk = null; this.alpha = 1; this.z = 0; this.under = false;
    G.S.shots.length = 0;
    G.S.foes.forEach((f) => { if (f.alive) f.die(); });
    G.audio.sfx('bossdie'); G.shake(4, 2.2);
  };
  Boss.prototype.list = function () { return this.phase >= 3 && this.def.p3 ? this.def.p3 : this.phase >= 2 ? this.def.p2 : this.def.atk; };
  Boss.prototype.clampIn = function () { this.x = G.clamp(this.x, 16, G.PW - 16); this.y = G.clamp(this.y, 16, G.PH - 16); };
  Boss.prototype.update = function (dt) {
    const S = G.S, p = S.player, d = this.def;
    this.t += dt; this.flash = Math.max(0, this.flash - dt);
    if (this.state === 'intro') { this.st -= dt; this.alpha = Math.min(1, 1 - this.st / 2.2 + 0.2); if (this.st <= 0) this.state = 'fight'; return; }
    if (this.state === 'dying') {
      this.st -= dt;
      if (Math.random() < 0.5) { G.burst(this.x + (Math.random() - 0.5) * this.size, this.y + (Math.random() - 0.5) * this.size, 6, Math.random() < 0.5 ? G.COL.gold : G.pal(S.room.th).w, 50); G.audio.sfx('boom'); }
      if (this.st <= 0) { this.alive = false; G.onBossDefeated(this); }
      return;
    }
    const dx = p.x - this.x, dy = p.y - this.y, dist = Math.hypot(dx, dy) || 1;
    this.flip = dx < 0;
    const busy = this.atk && this.atk.lock;
    // movement
    if (!busy) {
      const spd = (d.spd || 12) * (this.phase > 1 ? 1.3 : 1);
      if (d.move === 'float') {
        const a = this.t * 0.45;
        const tx = G.PW / 2 + Math.cos(a) * 44, ty = G.PH / 2 - 10 + Math.sin(a * 1.7) * 22;
        this.x += G.clamp(tx - this.x, -1, 1) * spd * dt; this.y += G.clamp(ty - this.y, -1, 1) * spd * dt;
      } else if (d.move === 'chase') {
        if (dist > 14) { this.x += (dx / dist) * spd * dt; this.y += (dy / dist) * spd * dt; }
      } else if (d.move === 'fly') {
        const a = this.t * 0.9;
        const tx = p.x + Math.cos(a) * 46, ty = p.y - 24 + Math.sin(a * 1.4) * 14;
        this.x += G.clamp(tx - this.x, -1, 1) * spd * dt; this.y += G.clamp(ty - this.y, -1, 1) * spd * dt;
      } else if (d.move === 'burrow') {
        this.bt = (this.bt || 0) + dt;
        const cyc = this.bt % 7;
        const wasUnder = this.under;
        this.under = cyc > 4.6;
        if (this.under) { this.x += (dx / dist) * 34 * dt; this.y += (dy / dist) * 34 * dt; if (Math.random() < 0.5) G.part(this.x + (Math.random() - 0.5) * 10, this.y + 4, { life: 0.4, col: G.pal(S.room.th).m }); }
        if (wasUnder && !this.under) { G.ring(this.x, this.y, 10, 56, d.atk[0].split(':')[2] || 'orb'); G.shake(3, 0.3); G.audio.sfx('boom'); }
      }
      this.clampIn();
    }
    // contact
    if (this.targetable() || (this.atk && this.atk.type === 'charge' && this.atk.stage === 1)) {
      if (Math.abs(p.x - this.x) < this.r + 2 && Math.abs(p.y - this.y) < this.r + 2) p.hurt(1, this.x, this.y);
    }
    // attacks
    if (this.under) return;
    if (!this.atk) {
      this.gap -= dt;
      if (this.gap <= 0) {
        const list = this.list();
        this.startAtk(list[this.k % list.length]);
        this.k++;
      }
      return;
    }
    this.runAtk(dt);
  };
  Boss.prototype.startAtk = function (spec) {
    const parts = spec.split(':');
    this.atk = { type: parts[0], a: parts.slice(1), t: 0, n: 0, stage: 0, lock: false };
    const A = this.atk;
    if (A.type === 'charge' || A.type === 'slam' || A.type === 'teleport' || A.type === 'swoop') A.lock = true;
  };
  Boss.prototype.endAtk = function () {
    this.atk = null;
    this.gap = (this.phase === 1 ? 1.3 : this.phase === 2 ? 0.85 : 0.6) + Math.random() * 0.4;
  };
  Boss.prototype.runAtk = function (dt) {
    const S = G.S, p = S.player, A = this.atk;
    A.t += dt;
    const ph = this.phase;
    const kind = (i) => A.a[i] || 'orb';
    switch (A.type) {
      case 'ring': {
        const vol = ph > 1 ? 2 : 1;
        if (A.n < vol && A.t >= A.n * 0.45) { G.ring(this.x, this.y, +A.a[0], 46 + ph * 6, kind(1), A.n * 0.3); A.n++; }
        if (A.n >= vol) this.endAtk();
        break;
      }
      case 'aimed': {
        const vol = ph > 1 ? 3 : 2;
        if (A.n < vol && A.t >= A.n * 0.35) { G.fan(this.x, this.y, +A.a[0], +A.a[1], 64 + ph * 6, kind(2)); A.n++; }
        if (A.n >= vol) this.endAtk();
        break;
      }
      case 'spiral': {
        const dur = +A.a[0];
        A.acc = (A.acc || 0) + dt;
        while (A.acc > 0.1) {
          A.acc -= 0.1;
          A.ang = (A.ang || 0) + 0.38;
          G.fire(this.x, this.y, A.ang, 50, kind(1)); G.fire(this.x, this.y, A.ang + Math.PI, 50, kind(1));
          if (ph > 1) G.fire(this.x, this.y, A.ang + Math.PI / 2, 44, kind(1));
        }
        if (A.t >= dur) this.endAtk();
        break;
      }
      case 'summon': {
        if (A.n === 0) {
          const alive = S.foes.filter((f) => f.alive).length;
          const n = Math.min(+A.a[1], 7 - alive);
          for (let i = 0; i < n; i++) {
            const a = (i / Math.max(1, n)) * 6.28 + Math.random();
            let x = this.x + Math.cos(a) * 18, y = this.y + Math.sin(a) * 14;
            x = G.clamp(x, 12, G.PW - 12); y = G.clamp(y, 12, G.PH - 12);
            const f = new Foe(A.a[0], x, y, 1); f.wake = 0.5;
            if (!f.solid(G.tileAtPx(x, y)) || f.def.fly || f.def.ghost) { S.foes.push(f); G.burst(x, y, 8, G.pal(S.room.th).m, 30); }
          }
          A.n = 1;
        }
        if (A.t > 0.6) this.endAtk();
        break;
      }
      case 'rain': {
        if (A.n === 0) {
          A.marks = [];
          const n = +A.a[0];
          for (let i = 0; i < n; i++) {
            const near = i < 2;
            const x = near ? p.x + (Math.random() - 0.5) * 16 : 12 + Math.random() * (G.PW - 24);
            const y = near ? p.y + (Math.random() - 0.5) * 16 : 12 + Math.random() * (G.PH - 24);
            A.marks.push({ x, y, d: 0.85 + i * 0.07, done: false });
          }
          S.marks = S.marks.concat(A.marks);
          A.n = 1;
        }
        A.marks.forEach((m) => {
          if (!m.done && A.t >= m.d) {
            m.done = true; m.boom = 0.25;
            G.burst(m.x, m.y, 8, kind(1) === 'fire' ? G.COL.gold : kind(1) === 'shard' || kind(1) === 'bolt' ? G.COL.ice : G.pal(S.room.th).w, 40);
            G.audio.sfx(kind(1) === 'bolt' ? 'shootbig' : 'boom');
            if (G.dist(m.x, m.y, p.x, p.y) < 7) p.hurt(1, m.x, m.y);
          }
        });
        if (A.marks.every((m) => m.done) && A.t > 1.6) this.endAtk();
        break;
      }
      case 'charge': {
        if (A.stage === 0) {
          if (A.t < 0.6) { this.flash = ((A.t * 20) | 0) % 2 ? 0.05 : 0; if (A.t < dt * 2) G.audio.sfx('roar'); }
          else { A.stage = 1; const a = G.ang(this.x, this.y, p.x, p.y); A.vx = Math.cos(a) * 150; A.vy = Math.sin(a) * 150; A.t = 0; }
        } else if (A.stage === 1) {
          this.x += A.vx * dt; this.y += A.vy * dt;
          if (Math.random() < 0.6) G.part(this.x, this.y + 4, { life: 0.3, col: G.pal(S.room.th).m });
          if (this.x < 16 || this.x > G.PW - 16 || this.y < 16 || this.y > G.PH - 16 || A.t > 1.1) {
            this.clampIn();
            G.shake(3, 0.25); G.audio.sfx('boom');
            G.ring(this.x, this.y, 8, 48, 'orb');
            A.stage = 2; A.t = 0;
          }
        } else if (A.t > 0.5) this.endAtk();
        break;
      }
      case 'slam': {
        if (A.stage === 0) { A.tx = p.x; A.ty = p.y; A.sx = this.x; A.sy = this.y; A.stage = 1; }
        if (A.stage === 1) {
          const k = Math.min(1, A.t / 0.8);
          this.x = G.lerp(A.sx, A.tx, k); this.y = G.lerp(A.sy, A.ty, k);
          this.z = Math.sin(k * Math.PI) * 26;
          if (k >= 1) { this.z = 0; A.stage = 2; A.t = 0; G.shake(4, 0.3); G.audio.sfx('boom'); G.ring(this.x, this.y, 12, 52, 'rock'); if (G.dist(this.x, this.y, p.x, p.y) < 12) p.hurt(1, this.x, this.y); this.clampIn(); }
        } else if (A.t > 0.5) this.endAtk();
        break;
      }
      case 'teleport': {
        if (A.stage === 0) { this.alpha = Math.max(0, 1 - A.t / 0.35); if (A.t >= 0.35) { const s = G.randomFloor(S.room, (x, y) => G.dist(x, y, p.x, p.y) > 50 && x > 20 && x < G.PW - 20 && y > 20 && y < G.PH - 20); if (s) { this.x = s[0]; this.y = s[1]; } A.stage = 1; A.t = 0; } }
        else { this.alpha = Math.min(1, A.t / 0.35); if (A.t >= 0.35) { this.alpha = 1; G.fan(this.x, this.y, 3, 0.3, 66, this.def.atk[0].split(':')[3] || 'orb'); this.endAtk(); } }
        break;
      }
      case 'swoop': {
        if (A.stage === 0) { this.z = Math.min(30, A.t * 60); if (A.t > 0.6) { A.stage = 1; A.t = 0; A.tx = p.x; A.ty = p.y; } }
        else if (A.stage === 1) {
          const a = G.ang(this.x, this.y, A.tx, A.ty), dd = G.dist(this.x, this.y, A.tx, A.ty);
          this.x += Math.cos(a) * Math.min(dd, 140 * dt); this.y += Math.sin(a) * Math.min(dd, 140 * dt);
          this.z = Math.max(0, 30 - A.t * 60);
          if (this.z <= 0 && dd < 2) { A.stage = 2; A.t = 0; G.ring(this.x, this.y, 8, 50, 'feather'); G.shake(2, 0.2); }
          if (A.t > 1.4) { this.z = 0; A.stage = 2; A.t = 0; }
        } else if (A.t > 0.45) this.endAtk();
        break;
      }
      case 'cross': {
        A.acc = (A.acc || 0) + dt;
        const off = ph > 1 ? Math.PI / 4 * ((A.t * 0.7) | 0) : 0;
        while (A.acc > 0.13) { A.acc -= 0.13; for (let i = 0; i < 4; i++) G.fire(this.x, this.y, off + (i * Math.PI) / 2, 70, 'orb'); }
        if (A.t >= 1.5) this.endAtk();
        break;
      }
      case 'wave': {
        if (A.n === 0) {
          const side = Math.random() < 0.5 ? 'L' : 'R';
          const gap = p.y + (Math.random() - 0.5) * 20;
          for (let y = 10; y < G.PH - 6; y += 7) {
            if (Math.abs(y - gap) < 11) continue;
            S.shots.push(new Shot(side === 'L' ? 6 : G.PW - 6, y, side === 'L' ? 0 : Math.PI, 40, A.a[0] || 'orb'));
          }
          G.audio.sfx('enemyshot');
          A.n = 1;
        }
        if (A.t > 1.0) this.endAtk();
        break;
      }
      default: this.endAtk();
    }
  };
  Boss.prototype.draw = function (ctx, oy, pal) {
    const S = G.S, d = this.def;
    if (this.state === 'dying' && ((S.time * 16) | 0) % 2) return;
    const sz = this.size;
    const bob = d.move === 'float' || d.move === 'fly' || d.move === 'teleport' ? Math.sin(this.t * 2.2) * 1.5 : 0;
    if (this.under) {
      ctx.fillStyle = pal.m;
      ctx.fillRect(Math.round(this.x - 6), Math.round(this.y + 3 + oy), 12, 2);
      ctx.fillStyle = pal.d; ctx.fillRect(Math.round(this.x - 4), Math.round(this.y + 1 + oy), 8, 2);
      return;
    }
    ctx.fillStyle = pal.d;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(Math.round(this.x - sz / 3), Math.round(this.y + sz / 2 - 2 + oy), Math.round((sz * 2) / 3), 2);
    ctx.globalAlpha = this.alpha;
    G.drawSpr(ctx, d.spr, 0, this.x - sz / 2, this.y - sz / 2 + oy - this.z + bob, pal, this.flip, this.flash > 0 ? 1 : 0);
    ctx.globalAlpha = 1;
  };
  Boss.prototype.drawEyes = function (ctx, oy, pal) {
    if (this.under || !this.alive) return;
    const sz = this.size;
    G.drawSpr(ctx, this.def.spr, 0, this.x - sz / 2, this.y - sz / 2 + oy - this.z, pal, this.flip, 2);
  };
})();
