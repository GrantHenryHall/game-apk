'use strict';
// A playable level: tile grid, collision, auto-placed reef decor and the terrain painter.

const T_EMPTY = 0, T_SOLID = 1, T_LEDGE = 2, T_CLAM = 3, T_WALL = 4;

class World {
  constructor(def, index) {
    this.def = def;
    this.index = index;
    this.theme = THEMES[def.theme];
    const rows = assembleLevel(def);
    this.cols = rows[0].length;
    this.w = this.cols * TILE;
    this.tiles = new Uint8Array(this.cols * ROWS);
    this.wallsUp = false;
    this.items = [];
    this.ents = [];
    this.platforms = [];
    this.clams = new Map();
    this.spawn = { x: 64, y: 12 * TILE };
    this.arenaX = null; this.wallCols = [];
    this.decor = []; this.kelp = [];
    this.chunks = new Map();
    this.chunkCols = 16;
    this.frame = 0;
    this.totalGems = 0;
    const busy = new Set();

    for (let r = 0; r < ROWS; r++) for (let c = 0; c < this.cols; c++) {
      const ch = rows[r][c];
      const x = c * TILE, y = r * TILE, cx = x + TILE / 2, cy = y + TILE / 2, base = y + TILE;
      let t = T_EMPTY;
      switch (ch) {
        case '#': t = T_SOLID; break;
        case '=': t = T_LEDGE; break;
        case 'Q': t = T_CLAM; this.clams.set(r * this.cols + c, spawnEntity(this, 'Q', x, y, c, r)); this.totalGems += 5; break;
        case 'W': t = T_WALL; if (!this.wallCols.includes(c)) this.wallCols.push(c); break;
        case 'P': this.spawn = { x: cx, y: base }; break;
        case 'A': this.arenaX = x; break;
        case 'o': this.items.push(new Item('gem', cx, cy, c + r)); this.totalGems++; break;
        case '^': this.items.push(new Item('gem', cx, -46 - Math.sin(c * 1.3) * 8, c)); this.totalGems++; break;
        case '*': this.items.push(new Item('star', cx, cy)); break;
        case '!': this.items.push(new Item('star', cx, -84)); break;
        case 'h': this.items.push(new Item('heart', cx, cy)); break;
        case '.': break;
        default: {
          const e = spawnEntity(this, ch, cx, base, c, r);
          if (e) { this.ents.push(e); if (e.platform) this.platforms.push(e); }
          if ('KGBbS'.includes(ch)) { busy.add(c - 1); busy.add(c); busy.add(c + 1); if (ch === 'G') { busy.add(c - 2); busy.add(c + 2); } }
        }
      }
      this.tiles[r * this.cols + c] = t;
    }
    for (const cl of this.clams.values()) this.ents.push(cl);
    this.placeDecor(busy);
  }

  // ------------------------------------------------------------ tiles
  raw(c, r) {
    if (c < 0 || c >= this.cols) return T_SOLID;
    if (r < 0) return T_EMPTY;
    if (r >= ROWS) return this.tiles[(ROWS - 1) * this.cols + c] === T_SOLID ? T_SOLID : T_EMPTY;
    return this.tiles[r * this.cols + c];
  }
  tile(c, r) {
    const t = this.raw(c, r);
    return t === T_WALL ? (this.wallsUp ? T_SOLID : T_EMPTY) : t;
  }
  solid(c, r) { const t = this.tile(c, r); return t === T_SOLID || t === T_CLAM; }
  rock(c, r) { return this.raw(c, r) === T_SOLID; } // terrain painter: plain rock only

  // Move an AABB body horizontally; returns true on a wall hit.
  moveX(b, dx) {
    b.x += dx;
    const top = Math.floor(b.y / TILE), bot = Math.floor((b.y + b.h - 0.01) / TILE);
    if (dx > 0) {
      const c = Math.floor((b.x + b.w) / TILE);
      for (let r = top; r <= bot; r++) if (this.solid(c, r)) { b.x = c * TILE - b.w - 0.001; return true; }
    } else if (dx < 0) {
      const c = Math.floor(b.x / TILE);
      for (let r = top; r <= bot; r++) if (this.solid(c, r)) { b.x = (c + 1) * TILE + 0.001; return true; }
    }
    return false;
  }
  // Move vertically; returns 1 for landing, -1 for a ceiling bump (with b.bumpC/b.bumpR set), 0 otherwise.
  moveY(b, dy, drop = false) {
    const prevBottom = b.y + b.h;
    b.y += dy;
    const left = Math.floor(b.x / TILE), right = Math.floor((b.x + b.w - 0.01) / TILE);
    if (dy > 0) {
      const r = Math.floor((b.y + b.h) / TILE);
      for (let c = left; c <= right; c++) {
        const t = this.tile(c, r);
        if (t === T_SOLID || t === T_CLAM || (t === T_LEDGE && !drop && prevBottom <= r * TILE + 0.5)) {
          b.y = r * TILE - b.h; return 1;
        }
      }
    } else if (dy < 0) {
      const r = Math.floor(b.y / TILE);
      for (let c = left; c <= right; c++) {
        if (this.solid(c, r)) { b.y = (r + 1) * TILE + 0.001; b.bumpC = c; b.bumpR = r; return -1; }
      }
    }
    return 0;
  }
  groundBelow(b) {
    const r = Math.floor((b.y + b.h + 1) / TILE);
    if (Math.abs(b.y + b.h - r * TILE) > 1.5) return false;
    const left = Math.floor(b.x / TILE), right = Math.floor((b.x + b.w - 0.01) / TILE);
    for (let c = left; c <= right; c++) { const t = this.tile(c, r); if (t === T_SOLID || t === T_CLAM || t === T_LEDGE) return true; }
    return false;
  }
  // is there walkable floor under world point (x, y)?
  floorAt(x, y) {
    const c = Math.floor(x / TILE), r = Math.floor(y / TILE);
    const t = this.tile(c, r);
    return t === T_SOLID || t === T_CLAM || t === T_LEDGE;
  }

  // ------------------------------------------------------------ decor
  placeDecor(busy) {
    const th = this.theme;
    const rand = mulberry32(hashStr(this.def.id + 'decor'));
    const kinds = Object.keys(th.decor), weights = kinds.map(k => th.decor[k]);
    const total = weights.reduce((a, b) => a + b, 0);
    const choose = () => { let v = rand() * total; for (let i = 0; i < kinds.length; i++) { v -= weights[i]; if (v <= 0) return kinds[i]; } return kinds[0]; };
    for (let c = 0; c < this.cols; c++) {
      for (let r = 1; r < ROWS; r++) {
        if (!this.rock(c, r) || this.raw(c, r - 1) !== T_EMPTY) continue;
        const y = r * TILE + 1;
        if (rand() < th.kelp && !busy.has(c)) {
          this.kelp.push({ x: c * TILE + rr(rand, 6, 26), y, h: Math.max(60, y - rr(rand, 30, 150)), ph: rand() * TAU });
        }
        if (busy.has(c)) { if (rand() < 0.5) this.decor.push({ kind: 'grass', v: (rand() * 4) | 0, x: c * TILE + rr(rand, 2, 30), y, sc: rr(rand, 0.6, 0.9), ph: rand() * TAU, front: false }); continue; }
        const n = rand() < th.density ? (rand() < 0.35 ? 2 : 1) : 0;
        for (let i = 0; i < n; i++) {
          const kind = choose();
          const big = kind === 'fan' || kind === 'column' || kind === 'pillar' || kind === 'branch';
          this.decor.push({
            kind, v: (rand() * 6) | 0, x: c * TILE + rr(rand, 3, 29), y, sc: rr(rand, big ? 0.75 : 0.8, big ? 1.1 : 1.3),
            ph: rand() * TAU, front: kind === 'grass' && rand() < 0.3,
          });
        }
      }
    }
    // tall things at the back, grass in front of them
    const order = { pillar: 0, column: 0, fan: 1, branch: 2, tubes: 3, brain: 4, anemone: 4, rock: 5, amphora: 5, chest: 5, grass: 6, shell: 7, star: 7 };
    this.decor.sort((a, b) => (order[a.kind] ?? 5) - (order[b.kind] ?? 5));
  }

  drawDecor(g, cam, t, front) {
    const th = this.theme;
    const x0 = cam.x - 80, x1 = cam.x + cam.w + 80;
    if (!front) for (const k of this.kelp) {
      if (k.x < x0 - 40 || k.x > x1 + 40) continue;
      drawKelp(g, k.x, k.y, k.h, t, k.ph, th.grass[0], th.grass[1]);
    }
    for (const d of this.decor) {
      if (d.front !== front || d.x < x0 || d.x > x1) continue;
      const s = decorSprite(d.kind, d.v, th);
      if (!s) continue;
      const sway = d.kind === 'grass' || d.kind === 'anemone' || d.kind === 'fan' ? Math.sin(t * 1.6 + d.ph + d.x * 0.01) * (d.kind === 'fan' ? 0.07 : 0.2) : 0;
      g.save();
      g.translate(d.x, d.y);
      if (sway) g.transform(1, 0, sway, 1, 0, 0);
      g.scale(d.sc, d.sc);
      Art.draw(g, s, 0, 0);
      g.restore();
    }
  }

  // ------------------------------------------------------------ terrain chunks (cached)
  drawTerrain(g, cam) {
    this.frame++;
    const cw = this.chunkCols * TILE;
    const i0 = Math.max(0, Math.floor(cam.x / cw)), i1 = Math.min(Math.ceil(this.w / cw) - 1, Math.floor((cam.x + cam.w) / cw));
    for (let i = i0; i <= i1; i++) {
      const c = this.chunk(i);
      g.drawImage(c.c, i * cw, 0, c.c.width / Art.S, c.c.height / Art.S);
    }
    // pre-build the next chunk ahead of the camera, one per frame at most
    const ahead = i1 + 1;
    if (ahead * cw < this.w && !this.chunks.has(ahead)) this.chunk(ahead);
    if (this.chunks.size > 9) {
      let oldK = -1, oldF = Infinity;
      for (const [k, v] of this.chunks) if (v.used < oldF && (k < i0 - 1 || k > i1 + 1)) { oldF = v.used; oldK = k; }
      if (oldK >= 0) this.chunks.delete(oldK);
    }
  }
  chunk(i) {
    let e = this.chunks.get(i);
    if (e && e.S === Art.S) { e.used = this.frame; return e; }
    const S = Art.S, cw = this.chunkCols * TILE;
    const c = makeCanvas(cw * S, (LEVEL_H + 40) * S);
    const g = c.getContext('2d');
    g.setTransform(S, 0, 0, S, -i * cw * S, 0);
    g.lineJoin = 'round'; g.lineCap = 'round';
    this.paint(g, i * this.chunkCols - 2, (i + 1) * this.chunkCols + 2);
    e = { c, S, used: this.frame };
    this.chunks.set(i, e);
    return e;
  }
  invalidate() { this.chunks.clear(); }

  paint(g, c0, c1) {
    const th = this.theme, gr = th.ground;
    const R = 11, FR = 9;
    const solid = (c, r) => this.rock(c, r);
    // ---- trench shading: columns that fall away into the deep
    for (let c = c0; c <= c1; c++) {
      if (c < 0 || c >= this.cols || this.raw(c, ROWS - 1) === T_SOLID) continue;
      g.fillStyle = linGrad(g, 0, LEVEL_H - 150, 0, LEVEL_H + 40, [[0, rgba(th.water[3], 0)], [1, rgba(shade(th.water[3], -0.35), 0.85)]]);
      g.fillRect(c * TILE - 0.5, LEVEL_H - 150, TILE + 1, 190);
    }
    // ---- one path: rounded tiles + concave fillets
    const path = new Path2D();
    for (let r = 0; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
      if (!solid(c, r)) continue;
      const up = !solid(c, r - 1), dn = !solid(c, r + 1), lf = !solid(c - 1, r), rt = !solid(c + 1, r);
      rrect(path, c * TILE, r * TILE, TILE, r === ROWS - 1 ? TILE + 40 : TILE, [up && lf ? R : 0, up && rt ? R : 0, dn && rt ? R : 0, dn && lf ? R : 0]);
    }
    for (let r = 0; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
      if (solid(c, r)) continue;
      const x0 = c * TILE, y0 = r * TILE, x1 = x0 + TILE, y1 = y0 + TILE;
      if (solid(c - 1, r) && solid(c, r + 1) && solid(c - 1, r + 1)) fillet(path, x0, y1, 1, -1, FR);
      if (solid(c + 1, r) && solid(c, r + 1) && solid(c + 1, r + 1)) fillet(path, x1, y1, -1, -1, FR);
      if (solid(c - 1, r) && solid(c, r - 1) && solid(c - 1, r - 1)) fillet(path, x0, y0, 1, 1, FR);
      if (solid(c + 1, r) && solid(c, r - 1) && solid(c + 1, r - 1)) fillet(path, x1, y0, -1, 1, FR);
    }
    // outline, then body
    g.strokeStyle = gr.line; g.lineWidth = 5; g.stroke(path);
    g.fillStyle = gr.body; g.fill(path);
    g.save();
    g.clip(path);
    const rand = (c, r, k) => hash2(c, r, k);
    for (let c = c0; c <= c1; c++) {
      let depth = 0;
      for (let r = 0; r < ROWS; r++) {
        if (!solid(c, r)) { depth = 0; continue; }
        const x = c * TILE, y = r * TILE;
        const d0 = Math.min(1, depth / 3), d1 = Math.min(1, (depth + 1) / 3);
        g.fillStyle = linGrad(g, 0, y, 0, y + TILE, [mixHex(gr.body, gr.deep, d0), mixHex(gr.body, gr.deep, d1)]);
        g.fillRect(x - 0.5, y - 0.5, TILE + 1, r === ROWS - 1 ? TILE + 41 : TILE + 1);
        if (gr.bricks) {
          g.strokeStyle = rgba(gr.line, 0.28); g.lineWidth = 1.2;
          const a = r % 2 ? 8 : 24, b = r % 2 ? 24 : 8;
          g.beginPath(); g.moveTo(x, y + 16); g.lineTo(x + TILE, y + 16);
          g.moveTo(x + a, y); g.lineTo(x + a, y + 16); g.moveTo(x + b, y + 16); g.lineTo(x + b, y + TILE);
          g.stroke();
        }
        // specks and pebbles
        const n = 3 + ((rand(c, r, 1) * 4) | 0);
        for (let i = 0; i < n; i++) {
          const px = x + rand(c, r, 10 + i) * TILE, py = y + rand(c, r, 30 + i) * TILE;
          g.fillStyle = gr.speck[(rand(c, r, 50 + i) * gr.speck.length) | 0];
          g.beginPath(); ell(g, px, py, 1 + rand(c, r, 70 + i) * 2.8, 0.8 + rand(c, r, 90 + i) * 1.8); g.fill();
        }
        if (rand(c, r, 5) < 0.18) {
          g.fillStyle = rgba(shade(gr.deep, -0.15), 0.35);
          g.beginPath(); ell(g, x + rand(c, r, 6) * TILE, y + rand(c, r, 7) * TILE, 5 + rand(c, r, 8) * 4, 3 + rand(c, r, 9) * 2); g.fill();
        }
        depth++;
      }
    }
    // caps on every exposed top surface
    for (let r = 0; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
      if (!solid(c, r) || solid(c, r - 1)) continue;
      const x = c * TILE, y = r * TILE;
      g.fillStyle = gr.cap;
      g.beginPath();
      g.moveTo(x - 1, y - 2);
      g.lineTo(x + TILE + 1, y - 2);
      const capH = gr.moss ? 8 : 7;
      for (let k = 4; k >= 0; k--) {
        const px = x + (k / 4) * TILE;
        const dip = gr.moss ? (k % 2 ? 4 + rand(c, r, 200 + k) * 6 : 1) : Math.sin((c * 4 + k) * 1.7) * 1.6;
        g.lineTo(px, y + capH + dip);
      }
      g.closePath(); g.fill();
      g.fillStyle = gr.cap2; g.fillRect(x - 1, y - 1, TILE + 2, 2.4);
    }
    g.restore();
    // ledges
    for (let r = 0; r < ROWS; r++) {
      let c = c0;
      while (c <= c1) {
        if (this.raw(c, r) !== T_LEDGE) { c++; continue; }
        let e = c; while (this.raw(e + 1, r) === T_LEDGE) e++;
        let s = c; while (this.raw(s - 1, r) === T_LEDGE) s--;
        this.paintLedge(g, s, e, r);
        c = e + 1;
      }
    }
  }

  paintLedge(g, s, e, r) {
    const th = this.theme, [c1, c2] = th.ledgeCol;
    const x0 = s * TILE + 1, x1 = (e + 1) * TILE - 1, y = r * TILE, w = x1 - x0, mid = (x0 + x1) / 2;
    const rand = mulberry32(s * 31 + r * 7);
    if (th.ledge === 'table') {
      // a stout coral stem down to the reef, then a scalloped table top
      let bottom = y + 70;
      for (let rr2 = r + 1; rr2 < ROWS + 1; rr2++) if (this.rock(Math.floor(mid / TILE), rr2)) { bottom = rr2 * TILE + 4; break; }
      bottom = Math.min(bottom, y + 150);
      g.fillStyle = shade(c2, -0.15); g.strokeStyle = shade(c2, -0.5); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(mid - 7, y + 8); g.quadraticCurveTo(mid - 3, (y + bottom) / 2, mid - 9, bottom); g.lineTo(mid + 9, bottom); g.quadraticCurveTo(mid + 3, (y + bottom) / 2, mid + 7, y + 8); g.closePath(); g.fill(); g.stroke();
      g.beginPath();
      g.moveTo(x0 + 4, y);
      g.lineTo(x1 - 4, y);
      g.quadraticCurveTo(x1 + 2, y + 2, x1, y + 8);
      const n = Math.max(3, Math.round(w / 12));
      for (let i = 0; i < n; i++) { const xa = x1 - (i + 1) * (w / n); g.quadraticCurveTo(xa + w / n / 2, y + 15, xa, y + 9); }
      g.quadraticCurveTo(x0 - 2, y + 2, x0 + 4, y);
      g.closePath();
      g.fillStyle = linGrad(g, 0, y, 0, y + 14, [shade(c1, 0.3), c1, c2]); g.fill();
      g.strokeStyle = shade(c2, -0.45); g.lineWidth = 1.6; g.stroke();
      g.fillStyle = rgba('#ffffff', 0.45);
      for (let x = x0 + 6; x < x1 - 4; x += 7) { g.beginPath(); circ(g, x + rand() * 3, y + 3 + rand() * 2, 1); g.fill(); }
    } else if (th.ledge === 'leaf') {
      g.strokeStyle = shade(c2, -0.2); g.lineWidth = 3;
      let bottom = y + 120;
      for (let rr2 = r + 1; rr2 < ROWS + 1; rr2++) if (this.rock(Math.floor(mid / TILE), rr2)) { bottom = rr2 * TILE + 2; break; }
      g.beginPath(); g.moveTo(mid, y + 6); g.quadraticCurveTo(mid + 10, (y + bottom) / 2, mid - 2, bottom); g.stroke();
      g.beginPath();
      g.moveTo(x0 - 6, y + 4);
      g.quadraticCurveTo(mid, y - 6, x1 + 6, y + 4);
      g.quadraticCurveTo(mid, y + 16, x0 - 6, y + 4);
      g.closePath();
      g.fillStyle = linGrad(g, 0, y - 4, 0, y + 12, [shade(c1, 0.35), c1, c2]); g.fill();
      g.strokeStyle = shade(c2, -0.4); g.lineWidth = 1.4; g.stroke();
      g.strokeStyle = rgba('#ffffff', 0.45); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x0, y + 4); g.quadraticCurveTo(mid, y + 1, x1, y + 4); g.stroke();
    } else if (th.ledge === 'plank') {
      g.fillStyle = linGrad(g, 0, y, 0, y + 12, [shade(c1, 0.2), c1, c2]);
      g.strokeStyle = shade(c2, -0.4); g.lineWidth = 1.4;
      g.beginPath(); rrect(g, x0, y, w, 11, 2.5); g.fill(); g.stroke();
      g.strokeStyle = rgba(shade(c2, -0.4), 0.6); g.lineWidth = 1;
      for (let x = x0 + 22; x < x1 - 4; x += 22 + rand() * 10) { g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x, y + 10); g.stroke(); }
      g.fillStyle = '#d9d2c0';
      for (let x = x0 + 5; x < x1; x += 22) { g.beginPath(); circ(g, x, y + 5.5, 1.2); g.fill(); }
      g.fillStyle = rgba('#7BE36B', 0.8); g.beginPath(); ell(g, x0 + w * 0.3, y + 1, 6, 1.6); g.fill();
    } else { // marble
      g.fillStyle = linGrad(g, 0, y, 0, y + 12, ['#FFFFFF', c1, c2]);
      g.strokeStyle = '#8C7DB8'; g.lineWidth = 1.4;
      g.beginPath(); rrect(g, x0, y, w, 11, 3); g.fill(); g.stroke();
      g.fillStyle = '#FFD23F'; g.fillRect(x0 + 3, y + 8, w - 6, 2);
      g.fillStyle = '#FF7FB8';
      for (let x = x0 + 12; x < x1 - 6; x += 24) { g.beginPath(); circ(g, x, y + 5, 1.6); g.fill(); }
    }
  }
}

function fillet(p, cx, cy, sx, sy, R) {
  const ox = cx + sx * R, oy = cy + sy * R;
  const A = [cx, cy + sy * R], B = [cx + sx * R, cy];
  const aA = Math.atan2(A[1] - oy, A[0] - ox), aB = Math.atan2(B[1] - oy, B[0] - ox);
  let d = aB - aA; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
  const cross = (B[0] - A[0]) * (cy - A[1]) - (B[1] - A[1]) * (cx - A[0]);
  if (cross > 0) { p.moveTo(A[0], A[1]); p.arc(ox, oy, R, aA, aB, d < 0); p.lineTo(cx, cy); p.closePath(); }
  else { p.moveTo(B[0], B[1]); p.arc(ox, oy, R, aB, aA, d > 0); p.lineTo(cx, cy); p.closePath(); }
}
