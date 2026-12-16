'use strict';
// The world around the level: sky, sun, the shimmering surface, god rays, parallax reef and
// kingdom silhouettes, schools of tropical fish, plankton, foreground silhouettes, caustics.

const Scene = {
  theme: null, strips: null, fish: [], schools: [], motes: [], bigs: [], rays: [],
  waterCv: null, scratch: null, causticPats: null, quality: 1,

  setTheme(th) {
    this.theme = th;
    this.strips = null;
    this.waterCv = null;
    this.initLife();
  },
  invalidate() { this.strips = null; this.waterCv = null; },

  // ------------------------------------------------------------ fish & critters
  initLife() {
    const th = this.theme;
    const keys = Object.keys(th.fish).filter(k => th.fish[k] > 0), w = keys.map(k => th.fish[k]);
    const tot = w.reduce((a, b) => a + b, 0);
    const pickSp = () => { let v = Math.random() * tot; for (let i = 0; i < keys.length; i++) { v -= w[i]; if (v <= 0) return keys[i]; } return keys[0]; };
    const LAYERS = this.LAYERS;
    this.fish = [];
    LAYERS.forEach((L, li) => {
      for (let i = 0; i < L.n; i++) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.fish.push({ sp: pickSp(), li, x: rnd(0, 1400), y: rnd(L.y0, L.y1), by: 0, dir, v: rnd(18, 42) * (0.6 + L.f * 0.5), ph: Math.random() * TAU, sc: rnd(0.85, 1.15), flee: 0, vy: 0 });
      }
    });
    this.fish.forEach(f => (f.by = f.y));
    this.schools = [];
    for (let s = 0; s < 3; s++) {
      const li = s === 0 ? 1 : s === 1 ? 3 : 2;
      const sp = s === 2 ? rpick(['tang', 'bluetang', 'butterfly']) : 'chromis';
      const n = sp === 'chromis' ? 16 : 7;
      const m = [];
      for (let i = 0; i < n; i++) m.push({ ox: rnd(-50, 50), oy: rnd(-22, 22), ph: Math.random() * TAU, sc: rnd(0.85, 1.15) });
      this.schools.push({ sp, li, x: rnd(0, 1200), y: rnd(120, 330), by: 0, dir: Math.random() < 0.5 ? -1 : 1, v: rnd(30, 50), ph: Math.random() * TAU, m, scatter: 0 });
    }
    this.schools.forEach(s => (s.by = s.y));
    this.motes = [];
    for (let i = 0; i < 46; i++) this.motes.push({ x: rnd(0, 1200), y: rnd(10, 460), ph: Math.random() * TAU, s: rnd(0.8, 2) });
    this.bigs = [
      { kind: 'turtle', li: 1, x: rnd(0, 900), y: rnd(150, 260), dir: 1, v: 22, wait: 0 },
      { kind: 'manta', li: 0, x: rnd(0, 900), y: rnd(90, 200), dir: -1, v: 26, wait: 0 },
    ];
    const rand = mulberry32(hashStr(th.key + 'rays'));
    this.rays = [];
    for (let x = 0; x < 2400; x += rr(rand, 120, 220)) this.rays.push({ x, w: rr(rand, 0.5, 1.5), ph: rand() * TAU, a: rr(rand, 0.6, 1) });
  },
  LAYERS: [
    { f: 0.22, n: 14, sc: 0.42, fog: 0.62, y0: 70, y1: 400 },
    { f: 0.45, n: 12, sc: 0.6, fog: 0.4, y0: 80, y1: 410 },
    { f: 0.7, n: 8, sc: 0.8, fog: 0.18, y0: 90, y1: 420 },
    { f: 1.0, n: 8, sc: 1.0, fog: 0, y0: 50, y1: 390 },
    { f: 1.35, n: 2, sc: 1.55, fog: 0, y0: 140, y1: 380 },
  ],

  updateLife(dt, cam, player) {
    const t = performance.now() / 1000;
    const M = 140;
    const wrap = (o, f) => {
      const left = cam.x * f - M, span = cam.w + 2 * M;
      if (o.x < left) o.x += span * Math.ceil((left - o.x) / span);
      else if (o.x > left + span) o.x -= span * Math.ceil((o.x - left - span) / span);
    };
    for (const fi of this.fish) {
      const L = this.LAYERS[fi.li];
      let sp = fi.v * (1 + fi.flee * 3);
      fi.x += fi.dir * sp * dt;
      if (player && fi.li === 3) {
        const dx = fi.x - player.cx, dy = fi.y - player.cy;
        if (dx * dx + dy * dy < 90 * 90) { fi.flee = 1; fi.dir = dx > 0 ? 1 : -1; fi.vy = dy > 0 ? 60 : -60; }
      }
      fi.flee = Math.max(0, fi.flee - dt * 0.8);
      fi.vy *= Math.exp(-dt * 2);
      fi.by = clamp(fi.by + fi.vy * dt, L.y0, L.y1);
      fi.y = fi.by + Math.sin(t * 0.8 + fi.ph) * 7;
      if (Math.random() < dt * 0.04) fi.dir *= -1;
      wrap(fi, L.f);
    }
    for (const s of this.schools) {
      const L = this.LAYERS[s.li];
      s.x += s.dir * s.v * (1 + s.scatter * 2) * dt;
      s.y = s.by + Math.sin(t * 0.5 + s.ph) * 20;
      if (player && s.li === 3) {
        const dx = s.x - player.cx, dy = s.y - player.cy;
        if (dx * dx + dy * dy < 110 * 110) { s.scatter = 1; s.dir = dx > 0 ? 1 : -1; }
      }
      s.scatter = Math.max(0, s.scatter - dt * 0.6);
      wrap(s, L.f);
    }
    for (const b of this.bigs) {
      const L = this.LAYERS[b.li];
      b.x += b.dir * b.v * dt;
      const left = cam.x * L.f - 300, right = cam.x * L.f + cam.w + 300;
      if (b.x < left || b.x > right) { b.dir = Math.random() < 0.5 ? -1 : 1; b.x = b.dir > 0 ? left + 10 : right - 10; b.y = rnd(100, 250); }
    }
    for (const m of this.motes) {
      m.x += Math.sin(t * 0.3 + m.ph) * 4 * dt; m.y += Math.cos(t * 0.4 + m.ph) * 3 * dt - 2 * dt;
      if (m.y < 6) m.y = 460;
      wrap(m, 1);
    }
  },

  drawFishLayer(g, cam, li, t) {
    const L = this.LAYERS[li], S = Art.S, th = this.theme;
    const ox = cam.x * L.f;
    g.save();
    g.setTransform(S, 0, 0, S, -ox * S, -cam.y * S);
    for (const b of this.bigs) if (b.li === li) this.drawBig(g, b, L, t);
    for (const fi of this.fish) {
      if (fi.li !== li) continue;
      const sp = 8 + fi.flee * 10;
      drawFish(g, fi.sp, th.fog, L.fog, fi.x, fi.y, fi.dir, L.sc * fi.sc, Math.sin(t * sp + fi.ph) * 0.32, fi.vy * 0.002 * fi.dir);
    }
    for (const s of this.schools) {
      if (s.li !== li) continue;
      for (const m of s.m) {
        const k = 1 + s.scatter * 1.6;
        const x = s.x + (m.ox + Math.sin(t * 0.9 + m.ph) * 6) * k, y = s.y + (m.oy + Math.cos(t * 1.1 + m.ph) * 4) * k;
        drawFish(g, s.sp, th.fog, L.fog, x, y, s.dir, L.sc * m.sc * (s.sp === 'chromis' ? 1 : 0.8), Math.sin(t * 10 + m.ph) * 0.35);
      }
    }
    g.restore();
  },
  drawBig(g, b, L, t) {
    g.save();
    g.translate(b.x, b.y);
    g.globalAlpha = 1 - L.fog * 0.85;
    if (b.kind === 'turtle') {
      g.scale(L.sc * 0.75, L.sc * 0.75);
      g.rotate(Math.sin(t * 0.7) * 0.06);
      drawTurtle(g, { t, dir: b.dir, w: 96 });
    } else {
      g.scale(b.dir * L.sc * 1.6, L.sc * 1.6);
      const fl = Math.sin(t * 1.6) * 14;
      g.fillStyle = mixHex('#2E5C8A', this.theme.fog, 0.45);
      g.beginPath();
      g.moveTo(34, 0);
      g.quadraticCurveTo(14, -8, 4, -10);
      g.quadraticCurveTo(-18, -34 + fl, -36, -30 + fl * 1.2);
      g.quadraticCurveTo(-20, -10, -16, -2);
      g.lineTo(-58, 2);
      g.lineTo(-16, 4);
      g.quadraticCurveTo(-20, 12, -30, 22 - fl * 0.5);
      g.quadraticCurveTo(-8, 14, 4, 9);
      g.quadraticCurveTo(14, 8, 34, 0);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); ell(g, 10, 2, 14, 3); g.fill();
    }
    g.restore();
  },

  // ------------------------------------------------------------ cached layers
  buildWater() {
    const th = this.theme;
    const c = makeCanvas(4, 512), g = c.getContext('2d');
    g.fillStyle = linGrad(g, 0, 0, 0, 512, [[0, th.water[0]], [0.22, th.water[1]], [0.62, th.water[2]], [1, th.water[3]]]);
    g.fillRect(0, 0, 4, 512);
    this.waterCv = c;
  },
  buildStrips() {
    const th = this.theme;
    const fogPal = (amt, toward) => {
      const m = c => mixHex(c, toward, amt);
      return { ...th, key: th.key + 'fog' + amt, coral: th.coral.map(m), fan: th.fan.map(m), tube: th.tube.map(m), anem: th.anem.map(m), grass: th.grass.map(m), rock: m(th.rock), stone: m(th.stone) };
    };
    const mk = (W, y0, res, paint) => {
      const S = Art.S * res, h = LEVEL_H + 20 - y0;
      const c = makeCanvas(W * S, h * S), g = c.getContext('2d');
      g.setTransform(S, 0, 0, S, 0, -y0 * S);
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); paint(g, mulberry32(hashStr(th.key + W))); g.restore(); }
      return { c, w: W, y0, h };
    };
    const mound = (g, rand, W, base, amp, col, n = 4) => {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, LEVEL_H + 30);
      const ks = []; for (let i = 0; i < n; i++) ks.push([rr(rand, 0.6, 2.2), rand() * TAU, rr(rand, 0.3, 1)]);
      for (let x = 0; x <= W; x += 10) {
        let y = base;
        for (const [k, p, a] of ks) y -= Math.sin((x / W) * TAU * Math.round(k) + p) * amp * a / n;
        g.lineTo(x, y);
      }
      g.lineTo(W, LEVEL_H + 30); g.closePath(); g.fill();
    };
    const spire = (g, x, base, w, h, col, light) => {
      g.fillStyle = col;
      g.beginPath(); rrect(g, x - w / 2, base - h, w, h + 40, [w * 0.2, w * 0.2, 0, 0]); g.fill();
      const top = base - h;
      g.beginPath();
      if (h % 2 > 1) { g.moveTo(x - w * 0.62, top + 2); g.quadraticCurveTo(x - w * 0.7, top - w * 0.8, x, top - w * 1.4); g.quadraticCurveTo(x + w * 0.7, top - w * 0.8, x + w * 0.62, top + 2); }
      else { g.moveTo(x - w * 0.6, top + 2); g.lineTo(x, top - w * 1.6); g.lineTo(x + w * 0.6, top + 2); }
      g.closePath(); g.fill();
      g.fillStyle = light;
      for (let y = top + 12; y < base - 10; y += 22) { g.beginPath(); rrect(g, x - 3, y, 6, 9, 3); g.fill(); }
      g.beginPath(); circ(g, x, top - w * 1.45, 3); g.fill();
    };
    const farCol = th.far, midCol = th.mid, nearCol = th.near;
    const far = mk(1800, 60, 0.5, (g, rand) => {
      const W = 1800;
      // the distant Sunreef Kingdom
      const nSp = Math.round(th.spires * 9);
      for (let i = 0; i < nSp; i++) {
        const cx = rr(rand, 0, W), cnt = 2 + ((rand() * 4) | 0);
        for (let k = 0; k < cnt; k++) spire(g, cx + (k - cnt / 2) * rr(rand, 18, 30), rr(rand, 330, 360), rr(rand, 16, 30), rr(rand, 90, 230), mixHex(farCol, '#ffffff', 0.08), mixHex(farCol, '#fffbe0', 0.45));
      }
      if (th.bg === 'kelp') for (let i = 0; i < 26; i++) { const x = rr(rand, 0, W); g.strokeStyle = mixHex(farCol, '#1f8f7a', 0.12); g.lineWidth = rr(rand, 4, 8); g.beginPath(); g.moveTo(x, 420); g.bezierCurveTo(x + 20, 300, x - 20, 200, x + rr(rand, -10, 10), rr(rand, 40, 140)); g.stroke(); }
      if (th.bg === 'ruins') for (let i = 0; i < 5; i++) {
        const x = rr(rand, 0, W);
        g.fillStyle = mixHex(farCol, '#7a6a50', 0.1);
        g.beginPath(); g.moveTo(x - 90, 380); g.quadraticCurveTo(x, 410, x + 90, 380); g.lineTo(x + 70, 330); g.lineTo(x - 80, 340); g.closePath(); g.fill();
        g.fillRect(x - 4, 220, 6, 120); g.fillRect(x - 40, 260, 80, 4);
      }
      mound(g, rand, W, 380, 70, mixHex(farCol, '#ffffff', 0.04), 5);
    });
    const mid = mk(1500, 150, 0.6, (g, rand) => {
      const W = 1500;
      if (th.bg === 'palace') for (let i = 0; i < 8; i++) spire(g, rr(rand, 0, W), 400, rr(rand, 24, 40), rr(rand, 120, 220), mixHex(midCol, '#ffffff', 0.12), mixHex(midCol, '#fff4c0', 0.6));
      if (th.bg === 'kelp') for (let i = 0; i < 18; i++) { const x = rr(rand, 0, W); g.strokeStyle = mixHex(midCol, '#1f8f5a', 0.2); g.lineWidth = rr(rand, 6, 10); g.beginPath(); g.moveTo(x, 440); g.bezierCurveTo(x + 24, 330, x - 24, 240, x + rr(rand, -10, 10), rr(rand, 30, 120)); g.stroke(); }
      // coral silhouettes
      for (let i = 0; i < 26; i++) {
        const x = rr(rand, 0, W), base = rr(rand, 400, 425);
        g.strokeStyle = mixHex(midCol, pick(rand, th.coral), 0.18); g.lineWidth = rr(rand, 4, 7);
        const br = (x1, y1, a, L, d) => { const x2 = x1 + Math.cos(a) * L, y2 = y1 + Math.sin(a) * L; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); if (d) { br(x2, y2, a - 0.45, L * 0.75, d - 1); br(x2, y2, a + 0.45, L * 0.75, d - 1); } };
        br(x, base, -Math.PI / 2 + rr(rand, -0.2, 0.2), rr(rand, 16, 26), 3);
      }
      mound(g, rand, W, 425, 50, midCol, 4);
      g.fillStyle = mixHex(midCol, '#ffffff', 0.1);
      for (let i = 0; i < 30; i++) { g.beginPath(); ell(g, rr(rand, 0, W), rr(rand, 430, 470), rr(rand, 6, 16), rr(rand, 3, 6)); g.fill(); }
    });
    const pal = fogPal(0.42, nearCol);
    const kinds = ['branch', 'fan', 'brain', 'tubes', 'anemone', 'branch', 'fan', 'grass', 'grass'];
    if (th.bg === 'ruins') kinds.push('column', 'column', 'amphora');
    if (th.bg === 'palace') kinds.push('pillar', 'pillar');
    const near = mk(1300, 250, 0.75, (g, rand) => {
      const W = 1300;
      mound(g, rand, W, 450, 36, nearCol, 3);
      const items = [];
      for (let i = 0; i < 40; i++) items.push([rr(rand, 0, W), pick(rand, kinds), (rand() * 6) | 0, rr(rand, 0.8, 1.3)]);
      items.sort((a, b) => (a[1] === 'grass') - (b[1] === 'grass'));
      for (const [x, k, v, sc] of items) {
        const s = decorSprite(k, v, pal);
        if (!s) continue;
        const y = 452 - Math.sin(x * 0.01) * 6;
        g.save(); g.translate(x, y); g.scale(sc, sc); g.drawImage(s.c, s.x, s.y, s.w, s.h); g.restore();
      }
    });
    const fgCol = shade(mixHex(th.near, th.grass[2], 0.35), -0.35);
    const fore = mk(1400, LEVEL_H - 60, 0.75, (g, rand) => {
      const W = 1400;
      g.fillStyle = fgCol; g.strokeStyle = fgCol;
      for (let i = 0; i < 22; i++) {
        const x = rr(rand, 0, W);
        if (rand() < 0.5) {
          for (let k = 0; k < 6; k++) { g.lineWidth = rr(rand, 3, 5); const hx = x + rr(rand, -12, 12), h = rr(rand, 22, 50); g.beginPath(); g.moveTo(hx, LEVEL_H + 20); g.quadraticCurveTo(hx + rr(rand, -8, 8), LEVEL_H - h * 0.4, hx + rr(rand, -12, 12), LEVEL_H + 10 - h); g.stroke(); }
        } else {
          g.beginPath(); ell(g, x, LEVEL_H + 14, rr(rand, 20, 40), rr(rand, 14, 26)); g.fill();
        }
      }
    });
    this.strips = { far, mid, near, fore };
  },
  drawStrip(g, cam, s, f, alpha = 1) {
    const S = Art.S;
    let off = (cam.x * f) % s.w; if (off < 0) off += s.w;
    g.globalAlpha = alpha;
    for (let x = -off; x < cam.w; x += s.w) g.drawImage(s.c, Math.round(x * S), Math.round((s.y0 - cam.y) * S), Math.ceil(s.w * S) + 1, s.h * S);
    g.globalAlpha = 1;
  },

  // ------------------------------------------------------------ main background pass
  drawBack(g, cam, t) {
    const th = this.theme, S = Art.S;
    if (!this.waterCv) this.buildWater();
    if (!this.strips) this.buildStrips();
    g.setTransform(1, 0, 0, 1, 0, 0);
    const W = cam.w * S, H = cam.h * S;
    const sy = y => (y - cam.y) * S;
    // sky
    if (cam.y < 6) this.drawSky(g, cam, t);
    // water
    const wy0 = Math.max(0, sy(0));
    g.drawImage(this.waterCv, 0, sy(0), W, LEVEL_H * S * 1.05);
    if (sy(LEVEL_H * 1.05) < H) { g.fillStyle = th.water[3]; g.fillRect(0, sy(LEVEL_H * 1.05) - 1, W, H); }
    // sun glow seen from below
    const sunX = W * 0.66 - ((cam.x * 0.05) % (W * 0.3));
    g.fillStyle = radGrad(g, sunX, wy0 - 20 * S, 0, 380 * S, [[0, 'rgba(255,255,235,0.55)'], [0.35, 'rgba(255,255,220,0.18)'], [1, 'rgba(255,255,220,0)']]);
    g.fillRect(0, wy0, W, Math.min(H, 420 * S));
    this.drawStrip(g, cam, this.strips.far, 0.22);
    this.drawFishLayer(g, cam, 0, t);
    this.drawStrip(g, cam, this.strips.mid, 0.45);
    this.drawRays(g, cam, t);
    this.drawFishLayer(g, cam, 1, t);
    this.drawStrip(g, cam, this.strips.near, 0.7);
    this.drawFishLayer(g, cam, 2, t);
  },
  drawSky(g, cam, t) {
    const th = this.theme, S = Art.S, W = cam.w * S;
    const top = 0, hz = (0 - cam.y) * S;
    if (hz <= 0) return;
    g.fillStyle = linGrad(g, 0, (-520 - cam.y) * S, 0, hz, [th.sky[0], th.sky[1], th.sky[2]]);
    g.fillRect(0, top, W, hz + 2);
    // sun
    const sx = W * 0.78, syy = (-300 - cam.y) * S;
    g.fillStyle = radGrad(g, sx, syy, 0, 170 * S, [[0, 'rgba(255,255,240,0.95)'], [0.18, 'rgba(255,246,200,0.7)'], [1, 'rgba(255,240,200,0)']]);
    g.fillRect(sx - 170 * S, syy - 170 * S, 340 * S, 340 * S);
    g.fillStyle = '#FFFBE6'; g.beginPath(); circ(g, sx, syy, 30 * S); g.fill();
    g.save();
    g.setTransform(S, 0, 0, S, 0, -cam.y * S);
    // islands on the horizon
    const iw = 1500;
    let off = (cam.x * 0.08) % iw;
    for (let x = -off; x < cam.w + 200; x += iw) { Art.draw(g, islandSprite(0), x + 260, 2, 0.8); Art.draw(g, islandSprite(1), x + 1020, 2, 1.1); }
    // clouds
    const cw = 1300;
    off = (cam.x * 0.14 + t * 6) % cw;
    for (let x = -off; x < cam.w + 300; x += cw) {
      Art.draw(g, cloudSprite(0), x + 120, -330, 1.1); Art.draw(g, cloudSprite(1), x + 560, -230, 0.8);
      Art.draw(g, cloudSprite(2), x + 930, -380, 1.3); Art.draw(g, cloudSprite(3), x + 1200, -170, 0.7);
    }
    // gulls
    g.strokeStyle = 'rgba(40,70,110,0.7)'; g.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const gx = ((i * 380 + t * 30) % (cam.w + 200)) - 100 + 0, gy = -200 - i * 40 + Math.sin(t + i) * 10, fl = Math.sin(t * 6 + i) * 4;
      g.beginPath(); g.moveTo(gx - 8, gy + fl); g.quadraticCurveTo(gx - 4, gy - 3, gx, gy); g.quadraticCurveTo(gx + 4, gy - 3, gx + 8, gy + fl); g.stroke();
    }
    g.restore();
  },
  drawRays(g, cam, t) {
    const S = Art.S, ray = raySprite();
    const f = 0.35, ox = cam.x * f;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const span = 2400;
    for (const r of this.rays) {
      let x = r.x - (ox % span);
      if (x < -200) x += span;
      if (x > cam.w + 200) continue;
      const a = (0.1 + 0.07 * Math.sin(t * 0.6 + r.ph)) * r.a * this.quality;
      g.globalAlpha = a;
      g.setTransform(S, 0, 0, S, x * S, (0 - cam.y) * S);
      g.rotate(0.32 + Math.sin(t * 0.25 + r.ph) * 0.04);
      g.scale(r.w, 1.15);
      g.drawImage(ray.c, ray.x, ray.y, ray.w, ray.h);
    }
    g.restore();
  },

  // in world coordinates, after the terrain
  drawFront(g, cam, t) {
    const S = Art.S;
    // play-layer fish swim in front of the reef
    this.drawFishLayer(g, cam, 3, t);
    // plankton motes
    g.save();
    g.setTransform(S, 0, 0, S, -cam.x * S, -cam.y * S);
    g.fillStyle = '#FFFFFF';
    for (const m of this.motes) {
      g.globalAlpha = 0.25 + 0.35 * Math.max(0, Math.sin(t * 2 + m.ph));
      g.fillRect(m.x, m.y, m.s, m.s);
    }
    g.globalAlpha = 1;
    // the water surface
    this.drawSurface(g, cam, t);
    g.restore();
  },
  drawSurface(g, cam, t) {
    if (cam.y > 40) return;
    const x0 = cam.x - 10, x1 = cam.x + cam.w + 10;
    const wave = x => Math.sin(x * 0.021 + t * 1.7) * 2.6 + Math.sin(x * 0.047 - t * 2.4) * 1.6;
    g.beginPath();
    g.moveTo(x0, 40);
    for (let x = x0; x <= x1; x += 8) g.lineTo(x, wave(x));
    g.lineTo(x1, 40);
    g.closePath();
    g.fillStyle = linGrad(g, 0, -4, 0, 40, [[0, 'rgba(255,255,255,0.55)'], [0.25, 'rgba(230,255,252,0.25)'], [1, 'rgba(200,255,250,0)']]);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2.2;
    g.beginPath();
    for (let x = x0; x <= x1; x += 8) x === x0 ? g.moveTo(x, wave(x)) : g.lineTo(x, wave(x));
    g.stroke();
    // glints
    g.fillStyle = '#FFFFFF';
    for (let i = 0; i < 14; i++) {
      const gx = x0 + ((i * 97 + t * 40) % (x1 - x0));
      const a = Math.max(0, Math.sin(t * 3 + i * 1.7));
      if (a < 0.4) continue;
      g.globalAlpha = a; g.fillRect(gx, wave(gx) + 3 + (i % 3) * 3, 7 * a, 1.6);
    }
    g.globalAlpha = 1;
  },
  drawFore(g, cam) {
    if (!this.strips) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    this.drawStrip(g, cam, this.strips.fore, 1.35, 0.92);
  },

  // light network rippling over the reef
  drawCaustics(g, cam, t, world) {
    if (!Caustics.ready || this.quality < 0.75) return;
    const S = Art.S, k = 0.5;
    const pw = Math.ceil(cam.w * S * k), ph = Math.ceil(cam.h * S * k);
    if (!this.scratch || this.scratch.width !== pw || this.scratch.height !== ph) this.scratch = makeCanvas(pw, ph);
    const sc = this.scratch, sg = sc.getContext('2d');
    if (!this.causticPats) this.causticPats = Caustics.frames.map(f => sg.createPattern(f, 'repeat'));
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.globalCompositeOperation = 'source-over';
    sg.clearRect(0, 0, pw, ph);
    const n = Caustics.frames.length, fi = (t * 6) % n, f0 = Math.floor(fi), f1 = (f0 + 1) % n, a = fi - f0;
    const tile = 190 * S * k, scl = tile / Caustics.N;
    const offX = -((cam.x * S * k) % tile), offY = -((cam.y * S * k) % tile);
    sg.setTransform(scl, 0, 0, scl, offX, offY);
    const cover = [-Caustics.N, -Caustics.N, (pw + tile * 2) / scl, (ph + tile * 2) / scl];
    sg.globalAlpha = 1 - a; sg.fillStyle = this.causticPats[f0]; sg.fillRect(...cover);
    sg.globalAlpha = a; sg.fillStyle = this.causticPats[f1]; sg.fillRect(...cover);
    sg.globalAlpha = 1;
    sg.globalCompositeOperation = 'destination-in';
    sg.setTransform(S * k, 0, 0, S * k, -cam.x * S * k, -cam.y * S * k);
    const cw = world.chunkCols * TILE;
    const i0 = Math.max(0, Math.floor(cam.x / cw)), i1 = Math.floor((cam.x + cam.w) / cw);
    for (let i = i0; i <= i1; i++) { const c = world.chunks.get(i); if (c) sg.drawImage(c.c, i * cw, 0, c.c.width / S, c.c.height / S); }
    sg.globalCompositeOperation = 'source-over';
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.5;
    g.drawImage(sc, 0, 0, cam.w * S, cam.h * S);
    g.restore();
  },
};
