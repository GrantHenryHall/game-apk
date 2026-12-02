'use strict';
// GLOAMBOW room builder: turns a screen of the world grid into tiles + objects.
(function () {
  const G = window.G;
  const T = G.T;
  const RW = G.RW, RH = G.RH;
  const I = (x, y) => y * RW + x;
  G.I = I;

  const SPAN = (G.SPAN = {
    N: [[8, 0], [9, 0], [10, 0], [11, 0]],
    S: [[8, 12], [9, 12], [10, 12], [11, 12]],
    W: [[0, 5], [0, 6], [0, 7]],
    E: [[19, 5], [19, 6], [19, 7]],
  });
  const WALK = (G.WALK = new Uint8Array(18));
  [T.FLOOR, T.DECOR, T.DECOR2, T.SHALLOW, T.BRIDGE, T.ICE, T.SLICK, T.COOLED].forEach((t) => (WALK[t] = 1));

  const LCH = { '#': T.WALL, T: T.WALL2, '.': T.FLOOR, ',': T.DECOR, ';': T.DECOR2, '~': T.WATER, _: T.PIT, '%': T.LAVA, '*': T.BRAMBLE, x: T.CRACK, i: T.ILLUS, s: T.SHALLOW, '=': T.BRIDGE, f: T.FENCE, o: T.SLICK, '|': T.BARS };

  const reqMet = (G.reqMet = function (req) {
    if (!req || !G.save) return true;
    if (req === 'SIGILS') return G.save.sigils >= G.SIGILS_NEEDED;
    return G.has(req);
  });

  // -------------------------------------------------------------------------
  // builder context
  // -------------------------------------------------------------------------
  function Ctx(room, r) {
    this.room = room; this.r = r;
    this.gx = room.cx * RW; this.gy = room.cy * RH;
    this.th = room.th;
  }
  Ctx.prototype.free = function (x, y) {
    const i = I(x, y);
    return x >= 1 && y >= 1 && x <= 18 && y <= 11 && !this.room.res[i] && !this.room.lock[i];
  };
  Ctx.prototype.set = function (x, y, t) { if (this.free(x, y)) this.room.t[I(x, y)] = t; };
  Ctx.prototype.get = function (x, y) { return x < 0 || y < 0 || x >= RW || y >= RH ? T.WALL : this.room.t[I(x, y)]; };
  // world-continuous noise
  Ctx.prototype.nz = function (seed, scale) {
    const f = G.fbm(G.SEED + seed * 131);
    const gx = this.gx, gy = this.gy;
    return (x, y) => f((gx + x) / scale, (gy + y) / scale);
  };
  Ctx.prototype.each = function (fn) {
    for (let y = 1; y <= 11; y++) for (let x = 1; x <= 18; x++) if (this.free(x, y)) fn(x, y);
  };
  Ctx.prototype.decor = function (p) {
    const r = this.r;
    this.each((x, y) => { if (this.room.t[I(x, y)] === T.FLOOR && r() < p) this.room.t[I(x, y)] = r() < 0.5 ? T.DECOR : T.DECOR2; });
    // reserved paths get a little decor too, it is walkable
    for (let i = 0; i < RW * RH; i++) if (this.room.res[i] && !this.room.lock[i] && this.room.t[i] === T.FLOOR && r() < p * 0.5) this.room.t[i] = T.DECOR;
  };
  Ctx.prototype.thick = function (p, tile) {
    const n = this.nz(9, 2.2);
    this.each((x, y) => {
      const edge = x === 1 || x === 18 || y === 1 || y === 11;
      const edge2 = x === 2 || x === 17 || y === 2 || y === 10;
      if ((edge && n(x, y) < p) || (edge2 && n(x, y) < p * 0.45)) this.room.t[I(x, y)] = tile === undefined ? T.WALL : tile;
    });
  };
  Ctx.prototype.rect = function (x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) fn(x, y);
  };

  // -------------------------------------------------------------------------
  // STYLES
  // -------------------------------------------------------------------------
  const S = {};
  S.village = (c) => {
    const r = c.r;
    const n = G.irand(r, 2, 4);
    for (let k = 0; k < n; k++) {
      const w = G.irand(r, 3, 5), h = G.irand(r, 2, 3);
      const x0 = G.irand(r, 1, 18 - w), y0 = G.irand(r, 1, 11 - h);
      c.rect(x0, y0, w, h, (x, y) => { if (r() < 0.88) c.set(x, y, T.WALL); });
    }
    c.each((x, y) => { if (r() < 0.03) c.set(x, y, T.WALL2); });
    if (r() < 0.6) { const y = G.irand(r, 2, 10), x0 = G.irand(r, 2, 12); for (let x = x0; x < x0 + G.irand(r, 3, 6); x++) c.set(x, y, T.FENCE); }
    c.thick(0.35);
    c.decor(0.12);
  };
  S.forest = (c) => {
    const n = c.nz(1, 4.5), m = c.nz(2, 3);
    c.each((x, y) => {
      if (n(x, y) > 0.58) c.set(x, y, T.WALL);
      else if (c.r() < 0.025) c.set(x, y, T.WALL2);
      else if (m(x, y) > 0.62 && c.r() < 0.4) c.set(x, y, T.DECOR);
    });
    c.thick(0.6);
    c.decor(0.06);
  };
  S.graveyard = (c) => {
    const r = c.r, n = c.nz(3, 4);
    const off = G.irand(r, 0, 2);
    c.each((x, y) => {
      if (y % 2 === 0 && (x + off) % 3 === 1 && r() < 0.75) c.set(x, y, T.WALL2);
      else if (n(x, y) > 0.68) c.set(x, y, T.WALL);
    });
    if (r() < 0.7) { const y = G.pick(r, [3, 9]); const x0 = G.irand(r, 1, 6); for (let x = x0; x < x0 + G.irand(r, 4, 8); x++) c.set(x, y, T.FENCE); }
    c.thick(0.4);
    c.decor(0.1);
  };
  S.dungeon = (c) => {
    const r = c.r;
    c.thick(0.85);
    // pillars, symmetric
    const px = G.pick(r, [[4, 15], [5, 14], [3, 16]]), py = G.pick(r, [[3, 9], [4, 8]]);
    px.forEach((x) => py.forEach((y) => { if (r() < 0.85) c.set(x, y, T.WALL2); }));
    const k = G.irand(r, 1, 3);
    for (let i = 0; i < k; i++) {
      const w = G.irand(r, 2, 3), h = G.irand(r, 1, 2);
      const x0 = G.irand(r, 2, 16 - w), y0 = G.irand(r, 2, 10 - h);
      c.rect(x0, y0, w, h, (x, y) => c.set(x, y, T.WALL));
    }
    c.each((x, y) => { if (r() < 0.03) c.set(x, y, T.FENCE); });
    c.decor(0.1);
  };
  S.swamp = (c) => {
    const n = c.nz(4, 3.5), m = c.nz(5, 3);
    const room = c.room;
    c.each((x, y) => {
      const v = n(x, y);
      if (v > 0.6) c.set(x, y, T.WATER);
      else if (v > 0.52) c.set(x, y, T.SHALLOW);
      else if (m(x, y) > 0.72) c.set(x, y, T.WALL);
      else if (c.r() < 0.02) c.set(x, y, T.WALL2);
    });
    for (let i = 0; i < RW * RH; i++) {
      if (room.res[i] && !room.lock[i]) {
        const x = i % RW, y = (i / RW) | 0;
        if (n(x, y) > 0.55) room.t[i] = T.SHALLOW;
      }
    }
    c.thick(0.35);
    c.decor(0.1);
  };
  S.lake = (c) => {
    const n = c.nz(6, 3.2);
    const room = c.room;
    c.each((x, y) => {
      const v = n(x, y);
      if (v > 0.64) { if (c.r() < 0.14) c.set(x, y, T.WALL); }
      else if (v > 0.58) { /* shore */ }
      else c.set(x, y, T.WATER);
    });
    for (let i = 0; i < RW * RH; i++) {
      if (room.res[i] && !room.lock[i]) {
        const x = i % RW, y = (i / RW) | 0;
        if (n(x, y) < 0.42) room.t[i] = T.BRIDGE;
      }
    }
    c.thick(0.5);
    c.decor(0.06);
  };
  S.snow = (c) => {
    const n = c.nz(7, 4), m = c.nz(8, 3), s = c.nz(10, 3.5);
    const room = c.room;
    c.each((x, y) => {
      if (n(x, y) > 0.62) c.set(x, y, T.WALL);
      else if (m(x, y) > 0.7) c.set(x, y, T.WALL2);
      else if (s(x, y) > 0.6) c.set(x, y, T.SLICK);
    });
    for (let i = 0; i < RW * RH; i++) {
      if (room.res[i] && !room.lock[i]) {
        const x = i % RW, y = (i / RW) | 0;
        if (s(x, y) > 0.62) room.t[i] = T.SLICK;
      }
    }
    c.thick(0.55);
    c.decor(0.08);
  };
  S.castle = (c) => {
    const r = c.r;
    const k = G.irand(r, 1, 3);
    for (let i = 0; i < k; i++) {
      const w = G.irand(r, 4, 7), h = G.irand(r, 3, 5);
      const x0 = G.irand(r, 1, 18 - w), y0 = G.irand(r, 1, 11 - h);
      c.rect(x0, y0, w, h, (x, y) => {
        const edge = x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1;
        if (edge && r() < 0.72) c.set(x, y, T.WALL);
      });
    }
    c.each((x, y) => { if ((x === 3 || x === 16) && y % 3 === 0 && r() < 0.7) c.set(x, y, T.WALL2); });
    if (r() < 0.5) { const y = G.pick(r, [3, 9]); const x0 = G.irand(r, 4, 10); for (let x = x0; x < x0 + 4; x++) c.set(x, y, T.FENCE); }
    c.thick(0.55);
    c.decor(0.1);
  };
  S.desert = (c) => {
    const r = c.r, n = c.nz(11, 4);
    c.each((x, y) => { if (n(x, y) > 0.7 || r() < 0.02) c.set(x, y, T.WALL); });
    if (r() < 0.7) {
      // a giant ribcage
      const x0 = G.irand(r, 2, 12), y0 = G.irand(r, 2, 7);
      for (let i = 0; i < 4; i++) { c.set(x0 + i * 2, y0, T.WALL2); c.set(x0 + i * 2, y0 + 2, T.WALL2); }
    }
    c.thick(0.3);
    c.decor(0.16);
  };
  S.volcano = (c) => {
    const n = c.nz(12, 3.5), m = c.nz(13, 3), s = c.nz(14, 4);
    c.each((x, y) => {
      const v = n(x, y);
      if (Math.abs(v - 0.5) < 0.05 || s(x, y) > 0.72) c.set(x, y, T.LAVA);
      else if (m(x, y) > 0.68) c.set(x, y, T.WALL);
      else if (c.r() < 0.02) c.set(x, y, T.WALL2);
    });
    c.thick(0.6);
    c.decor(0.1);
  };
  S.cathedral = (c) => {
    const r = c.r;
    [5, 14].forEach((x) => [2, 4, 8, 10].forEach((y) => c.set(x, y, T.WALL2)));
    [3, 5, 7, 9].forEach((y) => { for (let x = 1; x <= 3; x++) c.set(x, y, T.FENCE); for (let x = 16; x <= 18; x++) c.set(x, y, T.FENCE); });
    for (let y = 1; y <= 11; y++) for (let x = 9; x <= 10; x++) if (!c.room.lock[I(x, y)] && c.room.t[I(x, y)] === T.FLOOR) c.room.t[I(x, y)] = T.DECOR2;
    c.thick(0.25);
    c.each((x, y) => { if (r() < 0.04 && c.room.t[I(x, y)] === T.FLOOR) c.room.t[I(x, y)] = T.DECOR; });
  };
  S.hagwood = (c) => {
    const n = c.nz(15, 4), m = c.nz(16, 3), s = c.nz(17, 3);
    c.each((x, y) => {
      if (n(x, y) > 0.62) c.set(x, y, T.WALL);
      else if (m(x, y) > 0.7 || c.r() < 0.02) c.set(x, y, T.WALL2);
      else if (s(x, y) > 0.72) c.set(x, y, T.WATER);
      else if (s(x, y) > 0.62) c.set(x, y, T.SHALLOW);
    });
    c.thick(0.55);
    c.decor(0.12);
  };
  function caveCA(c, p, iters) {
    const r = c.r, room = c.room;
    const wall = new Uint8Array(RW * RH);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const i = I(x, y);
      if (!c.free(x, y)) wall[i] = room.t[i] === T.WALL ? 1 : 0;
      else wall[i] = r() < p ? 1 : 0;
    }
    for (let k = 0; k < iters; k++) {
      const nw = wall.slice();
      for (let y = 1; y <= 11; y++) for (let x = 1; x <= 18; x++) {
        if (!c.free(x, y)) continue;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= RW || yy >= RH) cnt++;
          else cnt += wall[I(xx, yy)];
        }
        nw[I(x, y)] = cnt >= 5 ? 1 : cnt <= 2 ? 0 : wall[I(x, y)];
      }
      wall.set(nw);
    }
    c.each((x, y) => { if (wall[I(x, y)]) c.set(x, y, T.WALL); });
  }
  const nearWall = (c, x, y) => c.get(x + 1, y) === T.WALL || c.get(x - 1, y) === T.WALL || c.get(x, y + 1) === T.WALL || c.get(x, y - 1) === T.WALL;
  S.cave = (c) => {
    caveCA(c, 0.44, 4);
    c.each((x, y) => {
      if (c.room.t[I(x, y)] !== T.FLOOR) return;
      if (nearWall(c, x, y) && c.r() < 0.07) c.set(x, y, T.BRAMBLE);
      else if (c.r() < 0.02) c.set(x, y, T.WALL2);
    });
    c.decor(0.1);
  };
  S.mines = (c) => {
    caveCA(c, 0.4, 4);
    const n = c.nz(18, 3);
    c.each((x, y) => {
      if (c.room.t[I(x, y)] !== T.FLOOR) return;
      if (nearWall(c, x, y) && c.r() < 0.08) c.set(x, y, T.WALL2);
      else if (n(x, y) > 0.74) c.set(x, y, T.PIT);
      else if (c.r() < 0.015) c.set(x, y, T.FENCE);
    });
    c.decor(0.1);
  };
  S.city = (c) => {
    const r = c.r;
    const quads = [[1, 1, 7, 4], [12, 1, 18, 4], [1, 8, 7, 11], [12, 8, 18, 11]];
    quads.forEach(([x0, y0, x1, y1]) => {
      if (r() < 0.2) return;
      const w = G.irand(r, 3, x1 - x0 + 1), h = G.irand(r, 2, y1 - y0 + 1);
      const bx = G.irand(r, x0, x1 - w + 1), by = G.irand(r, y0, y1 - h + 1);
      c.rect(bx, by, w, h, (x, y) => c.set(x, y, T.WALL));
    });
    c.each((x, y) => {
      if (r() < 0.035) c.set(x, y, T.WALL2);
      else if (r() < 0.012) c.set(x, y, T.FENCE);
    });
    c.decor(0.2);
  };
  S.peaks = (c) => {
    const n = c.nz(19, 4), m = c.nz(20, 3);
    c.each((x, y) => {
      if (n(x, y) > 0.6) c.set(x, y, T.WALL);
      else if (m(x, y) > 0.7) c.set(x, y, T.PIT);
      else if (c.r() < 0.03) c.set(x, y, T.WALL2);
    });
    c.thick(0.65);
    c.decor(0.1);
  };
  S.library = (c) => {
    const r = c.r;
    [2, 4, 8, 10].forEach((y) => {
      for (let x = 2; x <= 7; x++) if (r() < 0.85) c.set(x, y, T.WALL);
      for (let x = 12; x <= 17; x++) if (r() < 0.85) c.set(x, y, T.WALL);
    });
    c.each((x, y) => { if (r() < 0.03) c.set(x, y, T.FENCE); else if (r() < 0.015) c.set(x, y, T.WALL2); });
    c.thick(0.4);
    c.decor(0.1);
  };
  S.garden = (c) => {
    const r = c.r, n = c.nz(21, 3);
    [3, 6, 13, 16].forEach((x) => { const y0 = G.irand(r, 1, 5); const len = G.irand(r, 3, 6); for (let y = y0; y < y0 + len; y++) c.set(x, y, T.WALL); });
    [3, 9].forEach((y) => { const x0 = G.irand(r, 1, 10); const len = G.irand(r, 3, 7); for (let x = x0; x < x0 + len; x++) c.set(x, y, T.WALL); });
    [[2, 2], [17, 2], [2, 10], [17, 10]].forEach(([x, y]) => { if (r() < 0.5) c.set(x, y, T.WALL2); });
    c.each((x, y) => { if (n(x, y) > 0.72) c.set(x, y, T.BRAMBLE); });
    if (r() < 0.35) { const x0 = G.pick(r, [5, 13]), y0 = G.pick(r, [2, 9]); c.rect(x0, y0, 2, 2, (x, y) => c.set(x, y, T.WATER)); }
    c.thick(0.45);
    c.decor(0.14);
  };
  S.battlefield = (c) => {
    const r = c.r, n = c.nz(22, 4);
    const k = G.irand(r, 2, 4);
    for (let i = 0; i < k; i++) {
      const w = G.irand(r, 2, 3), h = 2;
      const x0 = G.irand(r, 1, 18 - w), y0 = G.irand(r, 1, 11 - h);
      c.rect(x0, y0, w, h, (x, y) => c.set(x, y, T.PIT));
    }
    c.each((x, y) => {
      if (n(x, y) > 0.7) c.set(x, y, T.WALL);
      else if (r() < 0.045) c.set(x, y, T.WALL2);
    });
    c.thick(0.3);
    c.decor(0.18);
  };
  S.coast = (c) => {
    const room = c.room;
    const below = G.cells[G.kxy(room.cx, room.cy + 1)];
    const n = c.nz(23, 3), m = c.nz(24, 4);
    const seaY = below ? 10 : 8;
    c.each((x, y) => {
      const shore = seaY + Math.round((n(x, y) - 0.5) * 3);
      if (y > shore) c.set(x, y, T.WATER);
      else if (y === shore) c.set(x, y, T.SHALLOW);
      else if (m(x, y) > 0.68) c.set(x, y, T.WALL);
      else if (c.r() < 0.035) c.set(x, y, T.WALL2);
    });
    c.thick(0.3);
    c.decor(0.12);
  };
  S.void = (c) => {
    const n = c.nz(25, 3.2);
    c.each((x, y) => {
      if (n(x, y) < 0.52) c.set(x, y, T.PIT);
      else if (c.r() < 0.05) c.set(x, y, T.WALL2);
    });
    c.decor(0.08);
  };
  S.arena = (c) => {
    const r = c.r;
    [[4, 3], [15, 3], [4, 9], [15, 9]].forEach(([x, y]) => c.set(x, y, T.WALL2));
    c.thick(0.25);
    c.each((x, y) => { if (r() < 0.06 && c.room.t[I(x, y)] === T.FLOOR) c.room.t[I(x, y)] = T.DECOR; });
  };

  // -------------------------------------------------------------------------
  // helpers
  // -------------------------------------------------------------------------
  function reservePath(room, r, d) {
    const res = room.res;
    if (d === 'N' || d === 'S') {
      let x0 = 8;
      const ys = d === 'N' ? [1, 2, 3, 4, 5, 6] : [11, 10, 9, 8, 7, 6];
      ys.forEach((y, i) => {
        if (i >= 3) x0 = G.clamp(x0 + G.irand(r, -1, 1), 7, 9);
        for (let x = x0; x < x0 + 4; x++) res[I(x, y)] = 1;
      });
    } else {
      let y0 = 5;
      const xs = d === 'W' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [18, 17, 16, 15, 14, 13, 12, 11, 10];
      xs.forEach((x, i) => {
        if (i >= 5 && i % 2 === 0) y0 = G.clamp(y0 + G.irand(r, -1, 1), 4, 6);
        for (let y = y0; y < y0 + 3; y++) res[I(x, y)] = 1;
      });
    }
  }

  // flood fill over walkable tiles from a start; returns Uint8Array of reached
  function flood(room, sx, sy, extra) {
    const seen = new Uint8Array(RW * RH);
    const q = [I(sx, sy)];
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop();
      const x = i % RW, y = (i / RW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= RW || yy >= RH) continue;
        const j = I(xx, yy);
        if (seen[j]) continue;
        const t = room.t[j];
        if (WALK[t] || (extra && extra[t])) { seen[j] = 1; q.push(j); }
      }
    }
    return seen;
  }
  G.flood = flood;

  // carve the cheapest path from (tx,ty) to the reached area, never through locked tiles
  function carve(room, reach, tx, ty) {
    const N = RW * RH;
    const dist = new Float32Array(N).fill(1e9);
    const prev = new Int16Array(N).fill(-1);
    const start = I(tx, ty);
    dist[start] = 0;
    const open = [start];
    let goal = -1;
    while (open.length) {
      let bi = 0;
      for (let k = 1; k < open.length; k++) if (dist[open[k]] < dist[open[bi]]) bi = k;
      const i = open.splice(bi, 1)[0];
      if (reach[i]) { goal = i; break; }
      const x = i % RW, y = (i / RW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 1 || yy < 1 || xx > 18 || yy > 11) continue;
        const j = I(xx, yy);
        if (room.lock[j] && !reach[j] && j !== start) continue;
        const cost = WALK[room.t[j]] ? 1 : 4;
        if (dist[i] + cost < dist[j]) { dist[j] = dist[i] + cost; prev[j] = i; open.push(j); }
      }
    }
    if (goal < 0) return false;
    let i = prev[goal];
    while (i >= 0) {
      if (!WALK[room.t[i]] && !room.lock[i]) room.t[i] = T.FLOOR;
      i = prev[i];
    }
    if (!WALK[room.t[start]] && !room.lock[start]) room.t[start] = T.FLOOR;
    return true;
  }

  // slots in the four corners for caches
  function corner(name) {
    const sx = name[1] === 'L' ? -1 : 1, sy = name[0] === 'T' ? -1 : 1;
    const cx = sx < 0 ? 2 : 17, cy = sy < 0 ? 2 : 10;
    return { name, sx, sy, cx, cy };
  }
  const CORNERS = ['TL', 'TR', 'BL', 'BR'];
  const STRIP_BLOCKS = { E: ['TR', 'BR'], W: ['TL', 'BL'], N: ['TL', 'TR'], S: ['BL', 'BR'] };

  // eye positions along a switch strip (rows for E/W, cols for N/S)
  const EYE_ROWS = [3, 9, 1, 11];
  const EYE_COLS = [6, 13, 4, 15];

  // -------------------------------------------------------------------------
  // BUILD
  // -------------------------------------------------------------------------
  G.buildRoom = function (key) {
    const [cx, cy] = G.pxy(key);
    const zid = G.cells[key];
    const zone = G.ZONES[zid];
    const th = G.THEMES[zone.theme];
    const spec = G.ROOMS[key] || {};
    const r = G.rng(G.hash(cx, cy, G.SEED));
    const N = RW * RH;
    const room = {
      key, cx, cy, zone, th, spec,
      t: new Uint8Array(N), v: new Uint8Array(N), lock: new Uint8Array(N), res: new Uint8Array(N), hide: new Uint8Array(N),
      objs: [], exits: {}, targets: [], strips: {}, boss: spec.boss || null,
      dark: spec.dark !== undefined ? spec.dark : !!zone.dark,
      foes: [], foeCount: 0,
    };
    ['N', 'S', 'E', 'W'].forEach((d) => { room.exits[d] = G.exitInfo(cx, cy, d); });
    const c = new Ctx(room, r);
    const savedMods = (G.save && G.save.mods[key]) || null;
    const flag = (f) => !!(G.save && G.save.flags[f]);

    // ---- base layout
    if (spec.layout) {
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) room.t[I(x, y)] = LCH[spec.layout[y][x]] !== undefined ? LCH[spec.layout[y][x]] : T.FLOOR;
      for (let i = 0; i < N; i++) room.lock[i] = 1;
    } else {
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
        room.t[I(x, y)] = x === 0 || y === 0 || x === RW - 1 || y === RH - 1 ? T.WALL : T.FLOOR;
      }
      // reserve the walkable spine
      c.rect(8, 5, 4, 3, (x, y) => (room.res[I(x, y)] = 1));
      ['N', 'S', 'E', 'W'].forEach((d) => { if (room.exits[d]) reservePath(room, r, d); });
    }

    // ---- corner caches claim their space before the style fills the room
    const strips = [];
    ['N', 'S', 'E', 'W'].forEach((d) => { const e = room.exits[d]; if (e && e.gate && e.host) strips.push(d); });
    // boss-room entry gate hosted here (a leaf boss room next door with entryGate)
    const blocked = {};
    strips.forEach((d) => STRIP_BLOCKS[d].forEach((k) => (blocked[k] = 1)));
    const freeCorners = G.shuffle(r, CORNERS.filter((k) => !blocked[k]));
    const caches = [];
    (spec.chests || []).forEach((ch) => {
      const k = freeCorners.shift();
      if (!k) { console.warn('no corner for chest', key); return; }
      const cn = corner(k);
      caches.push({ ch, cn });
      // claim a 4x4 block
      const xs = cn.sx < 0 ? [1, 2, 3, 4] : [15, 16, 17, 18];
      const ys = cn.sy < 0 ? [1, 2, 3, 4] : [8, 9, 10, 11];
      ys.forEach((y) => xs.forEach((x) => { room.t[I(x, y)] = T.FLOOR; room.lock[I(x, y)] = 1; room.res[I(x, y)] = 0; }));
    });
    // boss arenas use a calm style
    if (!spec.layout) {
      const style = spec.boss ? 'arena' : spec.style || th.style;
      S[style](c);
    }

    // ---- openings
    ['N', 'S', 'E', 'W'].forEach((d) => {
      const open = !!room.exits[d];
      SPAN[d].forEach(([x, y]) => {
        room.t[I(x, y)] = open ? T.FLOOR : T.WALL;
        if (open) {
          const ix = x === 0 ? 1 : x === RW - 1 ? RW - 2 : x, iy = y === 0 ? 1 : y === RH - 1 ? RH - 2 : y;
          if (!room.lock[I(ix, iy)] || spec.layout) room.t[I(ix, iy)] = T.FLOOR;
        }
      });
    });

    // ---- gate strips
    strips.forEach((d) => {
      const e = room.exits[d];
      const gate = e.gate;
      const vert = d === 'E' || d === 'W';
      const lines = { E: [16, 17, 18], W: [3, 2, 1], N: [3, 2, 1], S: [9, 10, 11] }[d];
      const along = vert ? [1, 11] : [1, 18];
      const spanSet = {};
      (vert ? [5, 6, 7] : [8, 9, 10, 11]).forEach((v) => (spanSet[v] = 1));
      const at = (line, s) => (vert ? I(line, s) : I(s, line));
      const openKey = 'gate:' + key + ':' + d;
      const opened = flag(openKey);
      room.strips[d] = { gate, key: openKey };
      for (let s = along[0]; s <= along[1]; s++) {
        const i0 = at(lines[0], s), i1 = at(lines[1], s), i2 = at(lines[2], s);
        room.lock[i0] = room.lock[i1] = room.lock[i2] = 1;
        room.t[i2] = T.FLOOR;
        if (gate === 'dash') { room.t[i0] = room.t[i1] = T.PIT; }
        else if (gate === 'frost') { room.t[i0] = room.t[i1] = T.WATER; }
        else if (gate === 'lava') { room.t[i0] = room.t[i1] = T.LAVA; }
        else if (gate === 'fire') { room.t[i0] = room.t[i1] = T.BRAMBLE; }
        else if (gate === 'eye') { room.t[i0] = spanSet[s] ? T.ILLUS : T.WALL; room.t[i1] = T.FLOOR; }
        else if (gate === 'switch') { room.t[i0] = spanSet[s] ? (opened ? T.FLOOR : T.BARS) : T.WALL; room.t[i1] = T.FLOOR; }
      }
      if (gate === 'switch') {
        // eyes: from the boss room's spec when this strip guards one, else two
        const nbSpec = G.ROOMS[e.to] || {};
        const cfg = (nbSpec.entryGate === 'switch' && nbSpec.gateEyes) || { n: 2, timed: 0 };
        const pos = vert ? EYE_ROWS : EYE_COLS;
        for (let k = 0; k < cfg.n; k++) {
          const s = pos[k];
          const tx = vert ? lines[0] : s, ty = vert ? s : lines[0];
          room.t[I(tx, ty)] = T.WALL;
          room.objs.push({ type: 'eye', tx, ty, group: openKey, timed: cfg.timed, open: opened, wall: true });
        }
        room.groups = room.groups || {};
        room.groups[openKey] = { kind: 'strip', dir: d, timed: cfg.timed, solved: opened };
      }
      // target: the near side of the strip must be reachable
      const near = { E: [15, 6], W: [4, 6], N: [9, 4], S: [9, 8] }[d];
      room.targets.push(near);
      if (!spec.layout) for (let k = -1; k <= 1; k++) {
        const [nx, ny] = vert ? [near[0], near[1] + k] : [near[0] + k, near[1]];
        if (!room.lock[I(nx, ny)] && !WALK[room.t[I(nx, ny)]]) room.t[I(nx, ny)] = T.FLOOR;
      }
    });

    // ---- doors
    (G.doors[key] || []).forEach((dr) => {
      const { tx, ty } = dr;
      const ok = reqMet(dr.req);
      const facade = dr.style !== 'stairs' && dr.style !== 'well';
      if (facade) {
        [[-1, 0], [1, 0], [-1, -1], [0, -1], [1, -1]].forEach(([dx, dy]) => {
          const i = I(tx + dx, ty + dy);
          room.t[i] = T.WALL; room.hide[i] = 1; room.lock[i] = 1;
        });
      }
      const di = I(tx, ty);
      room.t[di] = ok ? T.FLOOR : T.WALL2;
      room.hide[di] = 1;
      room.lock[di] = 1;
      const fy = ty < 6 ? 1 : -1;
      // approach
      for (let dx = -1; dx <= 1; dx++) {
        const i = I(tx + dx, ty + fy);
        if (!WALK[room.t[i]]) room.t[i] = T.FLOOR;
        room.lock[i] = 1;
      }
      let approach = [tx, ty + fy];
      if (spec.doorGuard) {
        const gt = spec.doorGuard === 'fire' ? T.BRAMBLE : T.LAVA;
        for (let dy = 1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) { const i = I(tx + dx, ty + dy * fy); room.t[i] = gt; room.lock[i] = 1; }
        [[-2, 1], [2, 1], [-2, 2], [2, 2]].forEach(([dx, dy]) => { const i = I(tx + dx, ty + dy * fy); if (!room.lock[i]) { room.t[i] = T.WALL; room.lock[i] = 1; } });
        approach = [tx, ty + 3 * fy];
        const ai = I(approach[0], approach[1]);
        if (!WALK[room.t[ai]]) room.t[ai] = T.FLOOR;
      }
      room.targets.push(approach);
      room.objs.push({ type: 'door', tx, ty, style: dr.style, to: dr.to, ttx: dr.ttx, tty: dr.tty, req: dr.req, locked: !ok, fy });
    });

    // ---- shrine
    if (spec.shrine) {
      const [tx, ty] = spec.shrineAt || [9, 5];
      const i = I(tx, ty);
      room.t[i] = T.WALL2; room.hide[i] = 1; room.lock[i] = 1;
      room.objs.push({ type: 'shrine', tx, ty, name: spec.shrine, id: key });
      room.targets.push([tx, ty + 1]);
    }

    // ---- free item (the bow)
    if (spec.item && !(G.save && G.save.items[spec.item.item])) {
      const { tx, ty } = spec.item;
      room.t[I(tx, ty)] = T.FLOOR; room.lock[I(tx, ty)] = 1;
      room.objs.push({ type: 'item', item: spec.item.item, tx, ty });
    }

    // ---- NPCs and signs
    const spots = [[6, 3], [13, 3], [6, 9], [13, 9], [4, 6], [15, 6], [3, 3], [16, 9]];
    const place = (want) => {
      if (want && want[0] !== undefined) return want;
      for (const p of spots) {
        const i = I(p[0], p[1]);
        if (!room.lock[i] && !room.res[i]) return p;
      }
      return [5, 3];
    };
    const putSolid = (tx, ty) => {
      const i = I(tx, ty);
      room.t[i] = T.WALL2; room.hide[i] = 1; room.lock[i] = 1;
      // open the four sides so it can be approached
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const j = I(tx + dx, ty + dy);
        if (tx + dx >= 1 && tx + dx <= 18 && ty + dy >= 1 && ty + dy <= 11 && !room.lock[j] && !WALK[room.t[j]]) room.t[j] = T.FLOOR;
      });
      room.targets.push(WALK[room.t[I(tx, ty + 1)]] ? [tx, ty + 1] : [tx, ty - 1]);
    };
    (spec.npcs || []).forEach((n) => {
      const [tx, ty] = place([n.tx, n.ty]);
      putSolid(tx, ty);
      const def = G.NPCS[n.id];
      room.objs.push({ type: 'npc', id: n.id, tx, ty, spr: def ? def.spr : 'ghost' });
    });
    if (spec.sign) {
      const [tx, ty] = place([spec.sign.tx, spec.sign.ty]);
      putSolid(tx, ty);
      room.objs.push({ type: 'sign', tx, ty, text: spec.sign.text });
    }

    // ---- caches
    caches.forEach(({ ch, cn }) => {
      const { cx: kx, cy: ky, sx, sy } = cn;
      const ci = I(kx, ky);
      room.t[ci] = T.WALL2; room.hide[ci] = 1;
      const ring = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) ring.push(I(kx + dx, ky + dy));
      const doors = [I(kx - sx, ky), I(kx, ky - sy)];
      const moat = [];
      for (let y = Math.min(ky - 1, ky - 2 * sy); y <= Math.max(ky + 1, ky - 2 * sy); y++) moat.push(I(kx - 2 * sx, y));
      for (let x = kx - 1; x <= kx + 1; x++) moat.push(I(x, ky - 2 * sy));
      const swKey = (ch.cache === 'braziers' ? 'brz:' : 'sw:') + key;
      const opened = flag(swKey);
      switch (ch.cache) {
        case 'crack': ring.forEach((i) => (room.t[i] = T.WALL)); doors.forEach((i) => (room.t[i] = T.CRACK)); break;
        case 'eye': ring.forEach((i) => (room.t[i] = T.WALL)); doors.forEach((i) => (room.t[i] = T.ILLUS)); break;
        case 'fire': ring.forEach((i) => (room.t[i] = T.BRAMBLE)); break;
        case 'switch': case 'braziers': ring.forEach((i) => (room.t[i] = opened ? T.FLOOR : T.BARS)); break;
        case 'frost': moat.forEach((i) => (room.t[i] = T.WATER)); break;
        case 'lava': moat.forEach((i) => (room.t[i] = T.LAVA)); break;
        case 'dash': moat.forEach((i) => (room.t[i] = T.PIT)); break;
        default: break;
      }
      if (ch.cache === 'switch' || ch.cache === 'braziers') {
        room.groups = room.groups || {};
        room.groups[swKey] = { kind: 'cache', ring, timed: 0, solved: opened };
      }
      const moaty = ch.cache === 'frost' || ch.cache === 'lava' || ch.cache === 'dash';
      const ax = moaty ? kx - 3 * sx : kx - 2 * sx;
      const ai = I(ax, ky);
      if (!WALK[room.t[ai]]) room.t[ai] = T.FLOOR;
      room.lock[ai] = 1;
      room.targets.push([ax, ky]);
      room.objs.push({ type: 'chest', id: ch.id, item: ch.item, tx: kx, ty: ky, cache: ch.cache, opened: flag('chest:' + ch.id) });
    });

    // ---- eye totems / braziers inside the room
    const totemSpots = G.shuffle(r, [[6, 2], [13, 2], [6, 10], [13, 10], [3, 6], [16, 6], [9, 2], [9, 10], [5, 6], [14, 6], [7, 9], [12, 3]]);
    const putTotems = (n, type, gkey, timed) => {
      const solved = flag(gkey);
      let placed = 0;
      for (const [tx, ty] of totemSpots) {
        if (placed >= n) break;
        const i = I(tx, ty);
        if (room.lock[i] || room.res[i]) continue;
        if (room.objs.some((o) => Math.abs(o.tx - tx) + Math.abs(o.ty - ty) < 3)) continue;
        room.t[i] = T.WALL2; room.hide[i] = 1; room.lock[i] = 1;
        room.objs.push({ type, tx, ty, group: gkey, timed, open: solved, lit: solved });
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const j = I(tx + dx, ty + dy); if (!room.lock[j] && !WALK[room.t[j]] && tx + dx > 0 && tx + dx < 19 && ty + dy > 0 && ty + dy < 12) room.t[j] = T.FLOOR; });
        room.targets.push([tx, ty + 1]);
        placed++;
      }
      if (placed < n) console.warn('totems short', key, placed, n);
      room.groups = room.groups || {};
      room.groups[gkey] = room.groups[gkey] || { kind: 'cache', ring: [], timed, solved };
      room.groups[gkey].timed = timed;
      room.groups[gkey].count = placed;
    };
    if (spec.eyes) putTotems(spec.eyes.n, 'eye', 'sw:' + key, spec.eyes.timed || 0);
    if (spec.braziers) putTotems(spec.braziers.n, 'brazier', 'brz:' + key, 0);

    // ---- exits must be reachable
    ['N', 'S', 'E', 'W'].forEach((d) => {
      const e = room.exits[d];
      if (!e || (e.gate && e.host)) return;
      const t = { N: [9, 1], S: [9, 11], W: [1, 6], E: [18, 6] }[d];
      room.targets.push(t);
    });

    // ---- saved world changes (burnt thorns, broken walls)
    if (savedMods) Object.keys(savedMods).forEach((i) => { room.t[+i] = savedMods[i]; });

    // ---- connectivity repair
    let start = [[9, 6], [10, 6], [9, 7], [10, 7]].find(([x, y]) => WALK[room.t[I(x, y)]]);
    if (!start) { room.t[I(9, 6)] = T.FLOOR; start = [9, 6]; }
    room.start = start;
    let reach = flood(room, start[0], start[1]);
    room.targets.forEach(([tx, ty]) => {
      if (reach[I(tx, ty)]) return;
      if (carve(room, reach, tx, ty)) reach = flood(room, start[0], start[1]);
    });
    room.reach = reach;

    // ---- art variants
    for (let i = 0; i < N; i++) room.v[i] = G.hash(cx, cy, i) & 255;

    // ---- foes
    if (!spec.noFoes && !spec.boss && !spec.shrine) {
      const tier = zone.tier;
      room.foeCount = spec.foeCount !== undefined ? spec.foeCount : Math.min(6, G.irand(r, 1, 2) + Math.ceil(tier * 0.8));
      room.foeTypes = spec.foes || th.foes;
    }
    return room;
  };

  // where you stand after coming through a door into room `key` at door tile (tx,ty):
  // one step out, or past the thorns or lava that guard it
  G.doorArrival = function (key, tx, ty) {
    const fy = ty < 6 ? 1 : -1;
    const guard = (G.ROOMS[key] || {}).doorGuard;
    return [tx * 8 + 4, (ty + fy * (guard ? 3 : 1)) * 8 + 4];
  };

  G.tileAtRoom = function (room, tx, ty) {
    if (tx < 0 || ty < 0 || tx >= RW || ty >= RH) {
      // outside: open only through a real opening
      const d = tx < 0 ? 'W' : tx >= RW ? 'E' : ty < 0 ? 'N' : 'S';
      if (!room.exits[d]) return T.WALL;
      if ((d === 'W' || d === 'E') && ty >= 5 && ty <= 7) return T.FLOOR;
      if ((d === 'N' || d === 'S') && tx >= 8 && tx <= 11) return T.FLOOR;
      return T.WALL;
    }
    return room.t[I(tx, ty)];
  };

  // remember a permanent tile change
  G.modTile = function (room, tx, ty, tile, persist) {
    const i = I(tx, ty);
    room.t[i] = tile;
    room.hide[i] = 0;
    room.dirty = true;
    if (persist && G.save) {
      const m = (G.save.mods[room.key] = G.save.mods[room.key] || {});
      m[i] = tile;
    }
  };
})();
