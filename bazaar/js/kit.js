// Shapes the sign-makers of the lane share: bent tubes, rings, an elephant, a parrot, pigeons.
import { TAU, PI, LEAN, clamp, mixHex } from './util.js';
export const GD = { l: 'brass', g: .94, noh: 1 }, WOOD = { l: 'planks', c: 0xb07040, g: .25, noh: 1 };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// a tube along a path; rad is a number or a function of 0..1
export function tube(p, pts, rad, o = {}, seg = 6, rep = 1) {
  const n = pts.length, R = typeof rad === 'function' ? rad : () => rad; let N = null, pr = null, len = 0;
  for (let i = 0; i < n; i++) {
    const closed = Math.hypot(...sub(pts[0], pts[n - 1])) < 1e-4, a = i ? pts[i - 1] : closed ? pts[n - 2] : pts[0], b = i < n - 1 ? pts[i + 1] : closed ? pts[1] : pts[n - 1], T = nz(sub(b, a)); if (!N) N = nz(cr(T, Math.abs(T[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); else { const d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = nz([N[0] - T[0] * d, N[1] - T[1] * d, N[2] - T[2] * d]); } const B = cr(T, N), q = pts[i], r = R(i / (n - 1)), row = []; if (i) len += Math.hypot(...sub(q, pts[i - 1]));
    for (let k = 0; k <= seg; k++) { const t = k / seg * TAU, c = Math.cos(t), s = Math.sin(t), v = [N[0] * c + B[0] * s, N[1] * c + B[1] * s, N[2] * c + B[2] * s]; row.push(p.v(q[0] + v[0] * r, q[1] + v[1] * r, q[2] + v[2] * r, ...v, k / seg, len * rep, o)); }
    if (pr) for (let k = 0; k < seg; k++) p.face(pr[k], pr[k + 1], row[k + 1], row[k], o); pr = row;
  } return p;
}
export const ring = (p, x, y, z, R, r, o, n = 20, seg = 6, a0 = 0, a1 = TAU) => tube(p, Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * R, y + Math.sin(a) * R, z]; }), r, o, seg);
export const hoop = (p, x, y, z, R, r, o, n = 16, seg = 5) => tube(p, Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * R, y, z + Math.sin(a) * R]; }), r, o, seg);
// a flat shape, seen from both sides
export function plate(p, pts, o, z = 0, uv) { for (const f of [1, -1]) { const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]), V = q => p.v(q[0], q[1], q[2] === undefined ? z : q[2], 0, 0, f, uv ? uv(q)[0] : q[0], uv ? uv(q)[1] : q[1], o), m = V(c), v = pts.map(V); for (let i = 0; i < v.length; i++) { const j = (i + 1) % v.length; f > 0 ? p.tri(m, v[i], v[j], o) : p.tri(m, v[j], v[i], o); } } return p; }
// stand upright again on a leaning wall, turned south toward whoever is coming, tipped back to be seen
export function up(p, x, y, z, fn, a = 0, t = 0, k = 1) { p.push().move(x, y, z).lean(-LEAN); if (a) p.ry(-a); if (t) p.rx(-t); if (k !== 1) p.scale(k); fn(p); p.pop(); return p; }
export function elephant(p, o, o2, seg = 9, tusk = 0xfff4dc) { // one metre at the shoulder, walking toward +z
  const O = { noh: 1, ...o }, C = o2 && { noh: 1, ...o2 };
  p.ball(0, .66, -.04, .3, O, .31, .46, seg); p.ball(0, .92, .46, .2, O, .24, .2, seg); p.ball(0, 1.08, .43, .15, O, .1, .13, 7);
  for (const s of [-1, 1]) { p.push().move(s * .2, .92, .36).ry(s * .5).rz(s * .16); p.ball(s * .07, -.03, 0, .16, O, .24, .035, 8); p.pop(); for (const z of [-.3, .22]) p.lathe(s * .16, 0, z, [[.12, 0], [.1, .06], [.09, .3], [.12, .5]], O, 7); tube(p, [[s * .09, .82, .6], [s * .12, .7, .72], [s * .1, .7, .84]], t => .028 * (1 - t * .7), { c: tusk, g: .5, noh: 1 }, 4); }
  tube(p, [[0, .9, .6], [0, .72, .74], [0, .46, .78], [0, .24, .76], [0, .12, .84], [0, .2, .92]], t => .1 - t * .06, O, 7); tube(p, [[0, .8, -.48], [0, .6, -.56], [0, .34, -.52]], t => .03 - t * .012, O, 4);
  if (C) { p.lathe(0, .5, -.06, [[.335, 0], [.33, .26], [.22, .44], [.02, .5]], C, 10, 1, 1.05); p.box(0, .98, -.06, .34, .06, .4, { ...GD }); }
}
export function parrot(p, x, y, z, k = 1, a = 0, c = 0x2f9c3c) { p.at(x, y, z, a, q => { q.scale(k); q.push().rx(.35); q.ball(0, .2, 0, .1, { c, g: .3, noh: 1 }, .19, .1, 7); q.pop(); q.ball(0, .42, .08, .085, { c: mixHex(c, 0xffffff, .12), g: .3, noh: 1 }, .085, .085, 7); q.lathe(0, .32, .06, [[.09, 0], [.092, .03]], { c: 0xd83a50, noh: 1 }, 7); q.ball(0, .41, .165, .04, { c: 0xe0342a, g: .5, noh: 1 }, .05, .04, 5); q.rod([0, .12, -.06], [0, -.34, -.24], .05, { c: 0x2a6a9c, r1: .015, noh: 1 }, 4); }); }
export function pigeon(p, x, y, z, a = 0, c = 0x8a94a4) { p.at(x, y, z, a, q => { q.ball(0, .1, 0, .075, { c, noh: 1 }, .08, .13, 6); q.ball(0, .2, .1, .045, { c: 0x4a6a6a, g: .5, noh: 1 }, .05, .045, 5); q.box(0, .09, -.17, .07, .02, .12, { c: mixHex(c, 0x202830, .4), noh: 1 }); }); }
export const smooth01 = t => { t = clamp(t); return t * t * (3 - 2 * t); };
