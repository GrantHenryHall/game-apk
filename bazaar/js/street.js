// The streets beyond the first one. Each is laid out in its own module and built by the same hands as the main street, a little at
// a time, while you are walking somewhere else. Nothing of it is in the way: what is out of sight is not drawn.
import * as THREE from '../vendor/three.module.min.js';
import { rng, TAU, PI, lerp, clamp, HALF, STREETS, ROAD, within } from './util.js';
import { L, paintBoards } from './textures.js';
import { Buf, Pen } from './geo.js';
import { signMaterial, groundMaterial } from './shaders.js';

const CZ = 16, CX = 28, C = .3;
// two pairs of rails, and the wire over each, from x0 to x1
export function rails(w, x0, x1) {
  for (let a = x0; a < x1 - .01; a += 15) { const b = Math.min(a + 15, x1), p = w.pen(ROAD.z, (a + b) / 2); for (const s of [-1, 1]) { const z = ROAD.z + s * ROAD.track; for (const g of [-ROAD.gauge, ROAD.gauge]) p.box((a + b) / 2, 0, z + g, b - a, .026, .085, { c: 0xe8e4e8, g: .9, noh: 1, l: 'brass' }); p.rod([a, 5.5, z], [b, 5.5, z], .016, { c: 0x18141a, noh: 1 }, 3); } }
}
// posts for the wire, on the far side of the road, with an arm out over both tracks
export function posts(w, xs) {
  const z = ROAD.z - ROAD.w - .35; for (const x of xs) { const p = w.pen(ROAD.z, x); p.push().move(x, 0, z); p.lathe(0, 0, 0, [[.17, 0], [.17, .2], [.1, .32], [.07, 2.6], [.1, 2.68], [.06, 2.76], [.05, 6.1]], { c: 0x1f4a44, g: .6 }, 8); p.rod([0, 5.62, 0], [0, 5.62, 6], .03, { c: 0x1f4a44, g: .6, noh: 1 }, 4); p.rod([0, 6.05, 0], [0, 5.66, 2.6], .014, { c: 0x18141a, noh: 1 }, 3); p.lathe(0, 6.1, 0, [[.07, 0], [.12, .1], [.02, .3]], { l: 'brass', g: .9, noh: 1 }, 7); p.pop(); w.obst.push([x, z, .2]); }
}

// def: { id, shops: [...], box: [x0, x1, z0, z1] (everything that is ever built lies inside), build(k): more building, may be a
// generator, ground: { dirt: glsl, half }, life(ctx): what moves there }. k is a World with its own pens, lamps and obstacles.
export class Street {
  constructor(w, def, aniso) {
    const S = STREETS[def.id], k = this.k = Object.create(w), cells = new Map(); this.w = w; this.def = def; this.S = S; this.id = def.id; this.done = 0; this.aniso = aniso; this.ready = false;
    Object.assign(k, { id: def.id, S, main: w, casters: w.casters, lamps: [], glows: [], obst: [], people: [], perches: [], spots: [], shops: {}, signBuf: new Buf(), cells, alleys: [] });
    k.pen = (z, x = S.mid(z)) => { const q = Math.floor(x / CX) + ',' + Math.floor(z / CZ); let c = cells.get(q); if (!c) cells.set(q, c = { o: new Buf(), t: new Buf() }); return new Pen(c.o, c.t); };
    k.road = (z, side, off) => { const m = S.slope(z), a = Math.atan(m); return { x: S.mid(z) + side * off * Math.hypot(1, m), z, yaw: (side < 0 ? PI / 2 : -PI / 2) + a }; }; // a place beside the street, looking at it
    this.lay(); this.gen = this.run();
  }
  // both sides from the near end to the far one, leaving the tram road free. `gap` is open ground after a house, `z` a place to begin anew
  lay() {
    const { S, k, def } = this, at = { '-1': S.z0 - 1, '1': S.z0 - 1 }; let i = 0; for (const s of def.shops) {
      Object.assign(s, { up: 1, roof: 'F', bal: 'A', rail: 'jali', wall: 0xf0dcb4, trim: 0xf6e4c0, sh: 0x2a6a62, ...s }); const q = String(s.side); let z = s.z0 !== undefined ? s.z0 : at[q]; if (z > ROAD.z - 5.4 && z - s.w < ROAD.z + 5.4) z = ROAD.z - 5.4;
      const zc = z - s.w / 2, m = S.slope(zc), a = Math.atan(m), r = rng(3100 + i * 7 + def.id.length * 131), saw = .10 + r() * .08; Object.assign(s, { i, r, zc, x: S.mid(zc) + s.side * ((s.half || HALF) * Math.hypot(1, m) + .05), z: zc, yaw: s.side < 0 ? PI / 2 + a - saw : -PI / 2 + a + saw, D: s.D || 7 });
      s.keeper = k.loc(s, s.kx || 0, s.kz || 1.02); s.front = k.loc(s, 0, 2.55); s.left = k.loc(s, -s.w / 2 + .8, 2.3); s.right = k.loc(s, s.w / 2 - .8, 2.3); k.shops[s.id] = s; at[q] = z - s.w - (s.gap || 0) - .05; if (s.gap) k.alleys.push({ side: s.side, z: z - s.w - s.gap / 2, w: s.gap }); i++;
    }
  }
  // work for about so many milliseconds. true when there is nothing left to do
  work(ms) { if (this.ready) return true; const t = performance.now(); do { const q = within(this.id, () => this.gen.next()); if (q.done) { this.ready = true; return true; } } while (performance.now() - t < ms); return false; }
  *run() {
    const { k, def } = this; for (const s of def.shops) { if (s.build) { const p = k.pen(s.z, s.x); p.move(s.x, 0, s.z).ry(s.yaw); s.build(k, p, s); } else k.house(s); yield; }
    if (def.build) { const g = def.build(k); if (g && g.next) yield* g; } yield; const G = this.ground(); yield; yield* this.raster();
    for (const c of k.cells.values()) for (const n of ['o', 't']) if (c[n].n) { const lamp = yield* this.bake(c[n]); this.mesh(c[n].geometry(lamp), k.mats[n], k.mats[n + 'd']); c[n] = null; yield; this.show(); }
    if (k.signBuf.n) { const t = paintBoards(def.shops.map(s => ({ a: s.a || '', b: s.b, c: s.c, pal: s.p || [0x0c6a68, 0xffe9b8, 0x03262a], font: s.f })), this.aniso); yield; k.boards = t; const lamp = yield* this.bake(k.signBuf); this.mesh(k.signBuf.geometry(lamp), signMaterial(t), k.mats.od); yield; this.show(); }
    yield* this.earth(G); this.show(); if (k.glows.length) { k.halo(); k.haloMat.uniforms.uPx = this.w.haloMat.uniforms.uPx; } k.cells = k.hf = k.signBuf = null;
  }
  mesh(g, m, d) { const q = this.fresh = new THREE.Mesh(g, m); q.matrixAutoUpdate = false; g.boundingSphere.radius += .5; if (d) { q.userData.depth = d; q.userData.main = m; this.w.casters.push(q); } q.frustumCulled = false; this.w.group.add(q); this.w.changed = true; return q; } // drawn once wherever it is, so that it reaches the card before it is needed
  show() { const q = this.fresh; if (q) setTimeout(() => { q.frustumCulled = true; }, 400); this.fresh = null; }
  *raster() {
    const { k, def } = this, [X0, X1, z0, z1] = def.box, NX = Math.ceil((X1 - X0) / C), Z0 = z0, NZ = Math.ceil((z0 - z1) / C), H = new Float32Array(NX * NZ); k.hf = { c: C, X0, NX, Z0, NZ, H }; let w = 0;
    for (const ch of k.cells.values()) { const b = ch.o, P = b.pos, I = b.idx; for (let i = 0; i < I.length; i += 3) { if (++w % 2500 === 0) yield; const a = I[i], d = I[i + 1], e = I[i + 2]; if (b.flags[a]) continue; const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], bx = P[d * 3], by = P[d * 3 + 1], bz = P[d * 3 + 2], ex = P[e * 3], ey = P[e * 3 + 1], ez = P[e * 3 + 2]; if (Math.max(ay, by, ey) < .3) continue; const s = Math.max(Math.abs(ax - bx), Math.abs(ax - ex), Math.abs(az - bz), Math.abs(az - ez), Math.abs(bx - ex), Math.abs(bz - ez)), n = Math.min(24, Math.ceil(s / C) + 1); w += n * n >> 3; for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const q = n - u - v, x = (ax * u + bx * v + ex * q) / n, y = (ay * u + by * v + ey * q) / n, z = (az * u + bz * v + ez * q) / n, gx = Math.floor((x - X0) / C), gz = Math.floor((Z0 - z) / C); if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue; const m = gz * NX + gx; if (y > H[m]) H[m] = y; } } }
  }
  *bake(b) { // as world.bake, in small portions
    const { k } = this, n = b.n, lamp = new Uint8Array(n * 4), P = b.pos, N = b.nor, bb = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2]; if (z < bb[0]) bb[0] = z; if (z > bb[1]) bb[1] = z; if (x < bb[2]) bb[2] = x; if (x > bb[3]) bb[3] = x; } const all = k.lamps, near = all.filter(l => l[2] > bb[0] - 7 && l[2] < bb[1] + 7 && l[0] > bb[2] - 7 && l[0] < bb[3] + 7);
    for (let i = 0; i < n; i++) { if (i % 900 === 899) { k.lamps = all; yield; } k.lamps = near; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 4] / 127, c = N[i * 4 + 1] / 127, d = N[i * 4 + 2] / 127, v = Math.sqrt(k.sky(x + a * .1, y, z + d * .1, a, c, d)); b.col[i * 4 + 3] = b.col[i * 4 + 3] * clamp(.22 + v * .82); lamp[i * 4] = lamp[i * 4 + 1] = lamp[i * 4 + 2] = Math.sqrt(clamp(k.lampAt(x, y, z, a, c, d))) * 255; } k.lamps = all; return lamp;
  }
  // the street's own ribbon of ground, the road's, and a coarser cloth under everything else
  ground() {
    const { S, def } = this, [X0, X1, z0, z1] = def.box, pos = [], col = [], idx = [], n2 = (x, z) => Math.sin(x * .9 + Math.sin(z * .37) * 2) * .5 + Math.sin(z * .61 + x * .33) * .5, half = (def.ground && def.ground.half) || 7.5; // half the width of the ribbon
    const v = (x, y, z) => { const n = n2(x, z), pal = Math.sin(z * .16 + 1) * .5 + .5; pos.push(x, y, z); col.push((1 + n * .08) * lerp(1.02, .94, pal), (.94 + n * .07) * lerp(.95, .92, pal), (.86 + n * .05) * lerp(.9, 1.02, pal)); return pos.length / 3 - 1; };
    const grid = (nx, nz, at) => { const b = pos.length / 3; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) v(...at(i / nx, j / nz)); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } };
    const Z = S.z0 + 6, Q = S.z1 - 8; grid(Math.round(half * 4), Math.round((Z - Q) * 2), (a, b) => { const z = lerp(Z, Q, b); return [S.mid(z) + (a - .5) * 2 * half, 0, z]; }); const [rx0, rx1] = def.road || [X0, X1]; grid(Math.round((rx1 - rx0) * 1.4), 20, (a, b) => [lerp(rx0, rx1, a), .004, ROAD.z + lerp(5.6, -5.6, b)]); grid(Math.round((X1 - X0) / 2), Math.round((z0 - z1) / 2), (a, b) => [lerp(X0, X1, a), -.02, lerp(z0, z1, b)]); return { pos, col, idx };
  }
  *earth({ pos, col, idx }) {
    const { k, S, def } = this, n = pos.length / 3, A = new Uint8Array(n * 4), Lm = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { if (i % 1500 === 1499) yield; const x = pos[i * 3], z = pos[i * 3 + 2]; for (let j = 0; j < 3; j++) A[i * 4 + j] = clamp(col[i * 3 + j]) * 255; A[i * 4 + 3] = clamp(.12 + Math.sqrt(k.sky(x, .02, z, 0, 1, 0)) * .92) * 255; Lm[i * 4] = Lm[i * 4 + 1] = Lm[i * 4 + 2] = Math.sqrt(clamp(k.lampAt(x, 0, z))) * 255; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(n * 4).map((_, i) => i % 4 === 1 ? 127 : 0), 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('aLamp', new THREE.BufferAttribute(Lm, 4, true)); g.setAttribute('aMix', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); g.setIndex(idx); g.computeBoundingSphere();
    // the same dust as on the main street, but the wheels have gone where this street goes, and across it along the tram road
    const m = groundMaterial(L), G = def.ground || {}; m.fragmentShader = m.fragmentShader.replace('cxz=3.*sin(q.y*.037+.4)+1.3*sin(q.y*.081+1.)-2.2, u=q.x-cxz', `cxz=${S.glsl}, rd=step(abs(q.y-(${ROAD.z})),5.)*step(4.6,abs(q.x-cxz)), u=mix(q.x-cxz,q.y-(${ROAD.z}),rd)`).replace('// where the wheels go', '\n' + (G.dirt || '') + '\n').replace('sin(q.y*.21+float(i))', 'sin(mix(q.y,q.x,rd)*.21+float(i))'); if (!m.fragmentShader.includes('rd=step')) console.error('the ground of ' + S.id + ' was not laid'); this.mesh(g, m);
  }
}
