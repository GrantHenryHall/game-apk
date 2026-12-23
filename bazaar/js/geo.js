// A tiny modeller. Everything static in the street is pushed through here into big merged
// buffers, with the baked light stored per vertex.
import * as THREE from '../vendor/three.module.min.js';
import { TAU, PI, hex, lerp, clamp, mixHex } from './util.js';
import { L } from './textures.js';

const REP = { plain: .5, plaster: .3, stone: .42, tiles: .62, planks: .55, carved: .8, cobble: .42, earth: .3, terrace: .33, stripe: .5, weave: 1.1, bandhani: .8, paisley: .9, ajrakh: 1, gunny: 1, fluff: 1.6, basket: 1.7, mound: 1.6, brass: 1, corr: .6, posters: .5, petals: .5, patina: .3, panel: .8, frieze: 1, plinth: 1, bark: .5 };

export class Buf {
  constructor() { this.n = 0; this.cap = 4096; this.pos = new Float32Array(this.cap * 3); this.nor = new Int8Array(this.cap * 4); this.uv = new Float32Array(this.cap * 2); this.col = new Uint8Array(this.cap * 4); this.mat = new Uint8Array(this.cap * 4); this.idx = []; this.flags = new Uint8Array(this.cap); }
  grow() { this.cap *= 2; for (const [k, m] of [['pos', 3], ['nor', 4], ['uv', 2], ['col', 4], ['mat', 4], ['flags', 1]]) { const a = new this[k].constructor(this.cap * m); a.set(this[k]); this[k] = a; } }
  geometry(lamp) {
    const g = new THREE.BufferGeometry(), n = this.n;
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.slice(0, n * 4), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.uv.slice(0, n * 2), 2));
    g.setAttribute('aCol', new THREE.BufferAttribute(this.col.slice(0, n * 4), 4, true));
    g.setAttribute('aMat', new THREE.BufferAttribute(this.mat.slice(0, n * 4), 4, false));
    g.setAttribute('aLamp', new THREE.BufferAttribute(lamp || new Uint8Array(n * 4), 4, true));
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.idx), 1) : new THREE.BufferAttribute(new Uint16Array(this.idx), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}

// o: { l:'layer', c:colour, g:gloss 0..1 (>.8 = metal), e:emissive, w:sway, cut:bool, s:uv repeat, sh:shade, sub:tessellation, noh:not in height field }
export class Pen {
  constructor(opaque, cut) { this.o = opaque; this.t = cut || opaque; this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.st = []; }
  to(opaque, cut) { this.o = opaque; this.t = cut || opaque; return this; }
  push() { this.st.push(this.m.slice()); return this; }
  pop() { this.m = this.st.pop(); return this; }
  mul(b) { const a = this.m, r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); this.m = r; return this; }
  move(x, y, z) { return this.mul([1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z]); }
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]); }
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]); }
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return this.mul([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]); }
  scale(x, y = x, z = x) { return this.mul([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0]); }
  lean(k) { return this.mul([1, 0, 0, 0, 0, 1, 0, 0, 0, -k, 1, 0]); } // walls open outward, like a book
  at(x, y, z, a, fn) { this.push().move(x, y, z); if (a) this.ry(a); fn(this); this.pop(); return this; }
  world(x, y, z) { const m = this.m; return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]]; }
  v(x, y, z, nx, ny, nz, u, v, o, sh = 1, col, sway) {
    const b = o.cut ? this.t : this.o; if (b.n >= b.cap) b.grow();
    const m = this.m, i = b.n++; if (this.nmOf !== m) { this.nmOf = m; const [A, B, C, , D, E, F, , G, H, I] = m, d = A * (E * I - F * H) - B * (D * I - F * G) + C * (D * H - E * G) < 0 ? -1 : 1; this.nm = [E * I - F * H, F * G - D * I, D * H - E * G, C * H - B * I, A * I - C * G, B * G - A * H, B * F - C * E, C * D - A * F, A * E - B * D].map(v => v * d); } const q9 = this.nm; let X = q9[0] * nx + q9[1] * ny + q9[2] * nz, Y = q9[3] * nx + q9[4] * ny + q9[5] * nz, Z = q9[6] * nx + q9[7] * ny + q9[8] * nz; const q = 127 / (Math.hypot(X, Y, Z) || 1);
    b.pos[i * 3] = m[0] * x + m[1] * y + m[2] * z + m[3]; b.pos[i * 3 + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; b.pos[i * 3 + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
    b.nor[i * 4] = X * q; b.nor[i * 4 + 1] = Y * q; b.nor[i * 4 + 2] = Z * q;
    b.uv[i * 2] = u; b.uv[i * 2 + 1] = v;
    const c = col !== undefined ? col : (o.c === undefined ? 0xffffff : o.c);
    b.col[i * 4] = c >> 16 & 255; b.col[i * 4 + 1] = c >> 8 & 255; b.col[i * 4 + 2] = c & 255; b.col[i * 4 + 3] = clamp(sh * (o.sh || 1)) * 255;
    b.mat[i * 4] = o.L !== undefined ? o.L : L[o.l || 'plain']; b.mat[i * 4 + 1] = (o.g || 0) * 255; b.mat[i * 4 + 2] = (sway !== undefined ? sway : (o.w || 0)) * 255; b.mat[i * 4 + 3] = (o.e || 0) * 255;
    b.flags[i] = o.noh || o.cut || o.w ? 1 : 0;
    return i;
  }
  mirror() { this.flip = !this.flip; return this.mul([-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]); } // turn left into right, and keep the faces facing out
  tri(a, b, c, o) { const I = (o.cut ? this.t : this.o).idx; this.flip ? I.push(a, c, b) : I.push(a, b, c); }
  face(a, b, c, d, o) { const I = (o.cut ? this.t : this.o).idx; this.flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); }
  // flat quad, corners counter-clockwise seen from the front. uv in 0..1 unless o.s / auto
  quad(p0, p1, p2, p3, o = {}, uv) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, W = Math.hypot(ux, uy, uz), H = Math.hypot(vx, vy, vz);
    const s = o.s || REP[o.l || 'plain'] || 1, U = uv || (o.fit ? [0, 0, 1, 1] : [o.u0 || 0, 0, (o.u0 || 0) + W * s, H * s]);
    const a = o.sub ? Math.max(1, Math.round(W / o.sub)) : 1, b = o.sub ? Math.max(1, Math.round(H / o.sub)) : 1, rows = [];
    for (let j = 0; j <= b; j++) { const r = []; for (let i = 0; i <= a; i++) { const s0 = i / a, t = j / b, k0 = (1 - s0) * (1 - t), k1 = s0 * (1 - t), k2 = s0 * t, k3 = (1 - s0) * t; r.push(this.v(p0[0] * k0 + p1[0] * k1 + p2[0] * k2 + p3[0] * k3, p0[1] * k0 + p1[1] * k1 + p2[1] * k2 + p3[1] * k3, p0[2] * k0 + p1[2] * k1 + p2[2] * k2 + p3[2] * k3, nx, ny, nz, lerp(U[0], U[2], s0), lerp(U[1], U[3], t), o, o.ao ? lerp(o.ao[0], o.ao[1], t) : 1)); } rows.push(r); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) this.face(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i], o);
    if (o.two) this.quad(p1, p0, p3, p2, { ...o, two: 0 }, [U[2], U[1], U[0], U[3]]);
    return this;
  }
  // box: centre x/z, base y. skip: string of faces to leave out  (f)ront +z (k)back -z (l)eft (r)ight (t)op (b)ottom
  box(x, y, z, w, h, d, o = {}) {
    const a = w / 2, e = d / 2, k = o.skip || 'b', Y = y + h, x0 = x - a, x1 = x + a, z0 = z - e, z1 = z + e, T = o.top ? { ...o, ...o.top, top: 0 } : o;
    if (!k.includes('f')) this.quad([x0, y, z1], [x1, y, z1], [x1, Y, z1], [x0, Y, z1], o);
    if (!k.includes('k')) this.quad([x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], o);
    if (!k.includes('r')) this.quad([x1, y, z1], [x1, y, z0], [x1, Y, z0], [x1, Y, z1], o);
    if (!k.includes('l')) this.quad([x0, y, z0], [x0, y, z1], [x0, Y, z1], [x0, Y, z0], o);
    if (!k.includes('t')) this.quad([x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], { ...T, ao: null });
    if (!k.includes('b')) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { ...o, ao: null, sh: (o.sh || 1) * .6 });
    return this;
  }
  // surface of revolution. prof: [[r, y, shade?], ...] bottom to top
  lathe(x, y, z, prof, o = {}, seg = 10, sx = 1, sz = 1) {
    const rows = [], s = o.s || REP[o.l || 'plain'] || 1; let len = 0; const pl = o.pleat || 0, pn = o.pn || 9;
    for (let j = 0; j < prof.length; j++) {
      const p = prof[j], a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1]; if (j) len += Math.hypot(p[0] - a[0], p[1] - a[1]);
      const r = []; for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, c = Math.cos(t), q = Math.sin(t), R = p[0] * (1 + pl * Math.cos(t * pn)); r.push(this.v(x + c * R * sx, y + p[1], z + q * R * sz, c * dy / sx, -dr, q * dy / sz, o.fit ? i / seg : i / seg * Math.max(1, Math.round(TAU * .5 * s)), o.fit ? j / (prof.length - 1) : len * s, o, (p[2] === undefined ? 1 : p[2]) * (pl ? .82 + .18 * Math.cos(t * pn) : 1))); } rows.push(r);
    }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) this.face(rows[j][i + 1], rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], o);
    return this;
  }
  cyl(x, y, z, r0, r1, h, o = {}, seg = 8, cap = true) { this.lathe(x, y, z, [[r0, 0], [r1, h]], o, seg); if (cap) this.disc(x, y + h, z, r1, o, seg); return this; }
  disc(x, y, z, r, o = {}, seg = 10, dome = 0) { const s = o.s || REP[o.l || 'plain'] || 1, u = i => i / seg * TAU, c = this.v(x, y + dome, z, 0, 1, 0, .5, .5, o), e = []; for (let i = 0; i <= seg; i++) { const a = u(i); e.push(this.v(x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a) * dome, 1, Math.sin(a) * dome, o.fit ? .5 + Math.cos(a) * .5 : .5 + Math.cos(a) * r * s, o.fit ? .5 + Math.sin(a) * .5 : .5 + Math.sin(a) * r * s, o, o.rim || 1)); } for (let i = 0; i < seg; i++) this.tri(c, e[i + 1], e[i], o); return this; }
  ball(x, y, z, rx, o = {}, ry = rx, rz = rx, seg = 7) { const n = Math.max(3, Math.round(seg * .6)), p = []; for (let j = 0; j <= n; j++) { const a = -PI / 2 + j / n * PI; p.push([Math.max(.0001, Math.cos(a)), Math.sin(a) * ry, .72 + .28 * (j / n)]); } this.lathe(x, y, z, p.map(q => [q[0] * rx, q[1], q[2]]), o, seg, 1, rz / rx); return this; }
  rod(a, b, r, o = {}, seg = 5) { // cylinder between two points
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); this.push().move(...a); this.ry(Math.atan2(d[0], d[2])).rx(Math.acos(clamp(d[1] / l, -1, 1))); this.lathe(0, 0, 0, [[r, 0], [o.r1 || r, l]], o, seg); if (o.cap) { this.disc(0, l, 0, o.r1 || r, o.capo || o, seg); } this.pop(); return this;
  }
  // hanging / stretched cloth between four corners, sagging, swaying
  cloth(p0, p1, p2, p3, o = {}, sag = .15, nu = 6, nv = 5, pin = 'all') {
    const g = [], s = o.s || REP[o.l || 'plain'] || 1, W = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), H = Math.hypot(p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]);
    const P = (i, j) => { const a = i / nu, t = j / nv, k = [(1 - a) * (1 - t), a * (1 - t), a * t, (1 - a) * t], q = [0, 1, 2].map(n => p0[n] * k[0] + p1[n] * k[1] + p2[n] * k[2] + p3[n] * k[3]); const e = Math.sin(a * PI) * (pin === 'top' ? 0 : Math.sin(t * PI)); q[1] -= sag * e; if (o.rip) { const f = Math.sin(a * o.rip * PI) * (o.amp || .06); q[2] += f * (pin === 'top' ? (1 - t) : 1); } return [q, e]; };
    for (let j = 0; j <= nv; j++) { const r = []; for (let i = 0; i <= nu; i++) { const [q, e] = P(i, j), [a] = P(Math.min(nu, i + 1), j), [b] = P(Math.max(0, i - 1), j), [c] = P(i, Math.min(nv, j + 1)), [d] = P(i, Math.max(0, j - 1)); const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const sw = pin === 'top' ? (1 - j / nv) : e; r.push(this.v(q[0], q[1], q[2], ...n, o.fit ? i / nu : i / nu * W * s, o.fit ? j / nv : j / nv * H * s, { noh: 1, ...o }, 1, undefined, o.raw ? o.w : sw * (o.w === undefined ? .5 : o.w))); } g.push(r); }
    const oo = { ...o }; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { this.face(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i], oo); }
    if (o.two) { const g2 = g.map((r, j) => r.map((_, i) => { const b = o.cut ? this.t : this.o, k = g[j][i]; const m = this.m; this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; const id = this.v(b.pos[k * 3], b.pos[k * 3 + 1], b.pos[k * 3 + 2], -b.nor[k * 4], -b.nor[k * 4 + 1], -b.nor[k * 4 + 2], b.uv[k * 2], b.uv[k * 2 + 1], { noh: 1, ...o }, 1, undefined, b.mat[k * 4 + 2] / 255); this.m = m; return id; })); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) this.face(g2[j][i + 1], g2[j][i], g2[j + 1][i], g2[j + 1][i + 1], oo); }
    return this;
  }
  // crossed leafy cards in a blob
  bush(x, y, z, r, o, n, rnd, flat = .7) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, e = rnd.f(-.3, 1) * PI / 2, d = r * rnd.f(.35, .85), s = r * rnd.f(.5, .85); this.push().move(x + Math.cos(a) * Math.cos(e) * d, y + Math.sin(e) * d * flat, z + Math.sin(a) * Math.cos(e) * d).ry(rnd() * TAU).rx(-PI / 2 + rnd.f(-.75, .75)); const sh = .55 + .45 * clamp(Math.sin(e) * .6 + .6); const oo = { w: .25, ...o, cut: 1, sh }; const k = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b], q) => this.v(a, b, 0, a * .5, b * .5, s * .9, q === 1 || q === 2 ? 1 : 0, q > 1 ? 1 : 0, oo)); this.face(...k, oo); this.face(k[1], k[0], k[3], k[2], oo); this.pop(); } return this; }
  // catenary strip (garland, bunting)
  string(a, b, sag, o, n = 10, h = .16) { let pr; const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]); } const D = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), nx = -(b[2] - a[2]) / D, nz = (b[0] - a[0]) / D; for (const [ux, uy, uz] of o.flat ? [[nx * .7, .7, nz * .7]] : [[0, 1, 0], [nx, 0, nz]]) { pr = null; for (let i = 0; i <= n; i++) { const p = pts[i], t = i / n, w = 4 * t * (1 - t) * (o.w === undefined ? .3 : o.w), oo = { ...o, cut: 1 }; const v0 = this.v(p[0] - ux * h, p[1] - uy * h, p[2] - uz * h, nx, .6, nz, 0, t * D * 1.5, oo, .9, undefined, w), v1 = this.v(p[0] + ux * h, p[1] + uy * h, p[2] + uz * h, nx, .6, nz, 1, t * D * 1.5, oo, 1, undefined, w); if (pr) { this.face(pr[0], v0, v1, pr[1], oo); this.face(v0, pr[0], pr[1], v1, oo); } pr = [v0, v1]; } } return this; }
  wire(a, b, sag, r = .012, c = 0x1a1210, n = 8) { let p; for (let i = 0; i <= n; i++) { const t = i / n, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]; if (p) this.rod(p, q, r, { c, noh: 1 }, 3); p = q; } return this; }
}
