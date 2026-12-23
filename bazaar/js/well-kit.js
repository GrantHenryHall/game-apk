// The joiner of the old quarter: teak black with eighty years of oil, brackets like birds, doors in blue and green, whitewash with
// a pinch of blue in it, tiles gone to moss. Everything the houses on Well Street are put together from.
import { rng, TAU, PI, lerp, clamp, mixHex, HALF, LEAN, STREETS } from './util.js';
import { GD } from './kit.js';
import { K } from './shops.js';
export const UPV = [0, 1, 1, 0], S3 = STREETS.third, mid = S3.mid;
export const WASH = { chalk: 0xeef6fa, sky: 0xc2dcf0, neel: 0x9cbcec, moss: 0xccd8ac, haldi: 0xf8d684, lime: 0xfaf6e4, brick: 0xe4b49c, sea: 0xa8d8d0 };
export const OIL = [0x8a5c42, 0x7a5140, 0x94684a, 0x6e4c40], PAINT = { blue: 0x3a70b8, green: 0x3a8a62, sea: 0x2f8c94, ink: 0x44589a, leaf: 0x6a9a50 };
export const RAGS = [0x3f5fa8, 0xe0a838, 0x7f9c58, 0xc8503c, 0xf0e6d0, 0x4a9690, 0xd87a9c, 0x8a5a8c, 0xe8b860, 0x5a86b8];
export const TILE = [0xc4ccc8, 0xaeccc4, 0xccd0bc, 0xb8c8d0, 0xd4c8b4], CLAY = 0xc8744a, STONE = { l: 'stone', c: 0xe2dccc }, LIME = { l: 'plaster', c: 0xeef0ea };
export const wood = (c, o) => ({ l: 'planks', c, g: .3, noh: 1, ...o });

// ---- plots: down each side of the lane from the near end to the far one. what has an id is a shop, the rest is where people live
export function plots(list) {
  const at = { '-1': S3.z0 - 1, '1': S3.z0 - 1 }; let n = 0; return list.map(q => {
    const s = { half: HALF, D: 7, up: 1, ...q }, z0 = s.z0 !== undefined ? s.z0 : at[s.side], zc = z0 - s.w / 2, m = S3.slope(zc), a = Math.atan(m), i = n++, r = rng(9100 + i * 37), saw = s.saw !== undefined ? s.saw : .05 + r() * .07;
    at[s.side] = z0 - s.w - (s.gap || 0) - .05; return Object.assign(s, { z0, n: i, zc, rr: r, px: mid(zc) + s.side * (s.half * Math.hypot(1, m) + .05), yaw: s.side < 0 ? PI / 2 + a - saw : -PI / 2 + a + saw });
  });
}

// ---- parts ---------------------------------------------------------------------------------------------------------------
export function matka(p, x, y, z, k, c = CLAY, band) { p.lathe(x, y, z, [[.07 * k, 0, .5], [.2 * k, .08 * k, .8], [.26 * k, .2 * k], [.22 * k, .33 * k], [.1 * k, .4 * k], [.14 * k, .47 * k], [.1 * k, .465 * k, .4]], { c, g: .18, l: 'plaster' }, 9); if (band) p.lathe(x, y, z, [[.258 * k, .23 * k], [.238 * k, .3 * k]], { c: band, noh: 1 }, 9); }
export function pot(p, x, y, z, k, r, l, c = CLAY) { p.lathe(x, y, z, [[.12 * k, 0, .6], [.17 * k, .2 * k], [.2 * k, .24 * k], [.15 * k, .235 * k, .5]], { c, g: .15, l: 'plaster', noh: 1 }, 7); p.bush(x, y + .42 * k, z, .3 * k, { l: l || 'leaf' }, 7, r); }
// the holy basil on its pedestal, in the middle of whatever is the middle of the house
export function tulsi(p, x, y, z, k, r, c = 0xf0e8d8) { p.at(x, y, z, 0, q => { q.scale(k); q.box(0, 0, 0, .78, .14, .78, { l: 'stone', c: 0xd8d0c0 }); q.box(0, .14, 0, .54, .62, .54, { l: 'plaster', c }); q.quad([-.13, .24, .275], [.13, .24, .275], [.13, .56, .275], [-.13, .56, .275], { l: 'niche', c: 0xffffff, noh: 1 }, UPV); q.box(0, .76, 0, .72, .08, .72, { l: 'plaster', c: 0xc85a40 }); for (const a of [-.3, .3]) for (const b of [-.3, .3]) q.lathe(a, .84, b, [[.05, 0], [.06, .08], [.004, .2]], { l: 'plaster', c: 0xf4ecd8, noh: 1 }, 5); q.box(0, .84, 0, .4, .08, .4, { l: 'earth', c: 0x9a7a5a, noh: 1 }); q.bush(0, 1.22, 0, .42, { l: 'leaf', c: 0xe0f0c0, w: .2 }, 13, r); q.lathe(0, .24, .3, [[.02, 0], [.05, .03], [.045, .03]], { c: CLAY, noh: 1 }, 6); q.ball(0, .3, .3, .02, { c: 0xffd070, e: 1, noh: 1 }, .04, .02, 4); }); }
export const board = (p, x, y, z, w, h, l, c, uv, o) => p.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], { l, c, noh: 1, ...o }, uv || UPV);
export function col(p, x, y, z, h, k, c, paint, seg = 6) { // a turned post on a stone foot, with a painted ring halfway
  p.box(x, y, z, .3 * k, .14, .3 * k, { l: 'stone', c: 0xd8d4c8, noh: 1, skip: 'kb' }); p.lathe(x, y + .14, z, [[.12 * k, 0], [.14 * k, .05], [.085 * k, .13], [.08 * k, h * .34], [.11 * k, h * .4], [.07 * k, h * .46], [.075 * k, h - .42], [.13 * k, h - .3], [.08 * k, h - .24], [.14 * k, h - .14]], wood(c), seg); p.lathe(x, y + h * .4 + .06, z, [[.112 * k, 0], [.112 * k, .1]], { c: paint, noh: 1, g: .3 }, seg); p.box(x, y + h - .12, z, .3 * k, .12, .28 * k, wood(mixHex(c, 0xffffff, .12), { skip: 'k' }));
}
export function strut(p, x, y, z, d, h, c = 0xc8a08a) { p.push().move(x, y, z).ry(-PI / 2); for (const q of [-.05, .05]) p.quad([0, 0, q], [d, 0, q], [d, h, q], [0, h, q], { l: 'strut', cut: 1, two: 1, c, g: .2 }, UPV); p.pop(); }
export const cusp = (p, a, b, y, h, z, c = 0xc8a08a) => p.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z], { l: 'cusp', cut: 1, two: 1, c, g: .2 }, UPV);
export function frieze(p, y, h, z, d, w, c, paint) { p.box(0, y, z - d / 2, w, h, d, wood(c, { skip: 'f' })); board(p, 0, y, z + .005, w, h, 'frieze', paint, [0, 1, Math.max(1, Math.round(w / (h * 2.1))), 0], { g: .25, sh: .82 }); }
// old country tiles: no two courses the same color, and moss where the water stays
export function tiled(p, a, b, c, d, tint, sub = 1.1, o = {}) {
  const L = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), w = L(a, b), h = L(a, d), nx = Math.max(1, Math.round(w / sub)), ny = Math.max(1, Math.round(h / sub)), O = { l: 'tiles', noh: 1, ...o }, U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], G = [];
  for (let j = 0; j <= ny; j++) { const g = []; for (let i = 0; i <= nx; i++) { const s = i / nx, t = j / ny, q = [0, 1, 2].map(k => lerp(lerp(a[k], b[k], s), lerp(d[k], c[k], s), t)), W = p.world(...q), n = Math.sin(W[0] * 1.9 + Math.sin(W[2] * 1.3) * 2) * Math.sin(W[2] * 1.7 + W[0] * .6) * .5 + .5, m = Math.sin(W[0] * 7.7 + W[2] * 5.1) * .5 + .5; g.push(p.v(...q, ...N, s * w * .66, t * h * .66, O, .84 + m * .16, mixHex(mixHex(tint, 0xf4dcc0, m * .35), 0x8cc484, clamp(n * 1.6 - .5) * .9))); } G.push(g); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) p.face(G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i], O);
}
export function eave(p, y, z0, z1, drop, w, tile, c, fr = 1) { // country tiles, and a wooden fringe below them
  tiled(p, [-w / 2 - .14, y - drop, z1], [w / 2 + .14, y - drop, z1], [w / 2, y, z0], [-w / 2, y, z0], tile); p.quad([w / 2 + .14, y - drop - .03, z1], [-w / 2 - .14, y - drop - .03, z1], [-w / 2, y - .05, z0], [w / 2, y - .05, z0], wood(c, { sh: .5 }));
  if (fr) p.quad([-w / 2 - .14, y - drop - .3, z1 + .01], [w / 2 + .14, y - drop - .3, z1 + .01], [w / 2 + .14, y - drop + .02, z1 + .01], [-w / 2 - .14, y - drop + .02, z1 + .01], { l: 'fringe', c: mixHex(c, 0xffffff, .3), cut: 1, two: 1 }, [0, 1, Math.round(w / 1.1), 0]); for (const k of [-1, 1]) p.quad([k * w / 2, y - drop, z1 - .05], [k * w / 2, y - drop + .05, z1 - .05], [k * w / 2, y, z0], [k * w / 2, y - .14, z0], wood(c, { two: 1 }));
}
export function shutters(p, x, y, z, w, h, c, a) { // two leaves; a: how far they stand open
  if (!a) { board(p, x, y, z + .02, w, h, 'shutter', c, [0, 0, 1, 1], { g: .2 }); return; } for (const k of [-1, 1]) { p.push().move(x + k * w / 2, y, z + .04).ry(k * -a); const e = k > 0 ? 0 : -w / 2; p.quad([e, 0, 0], [e + w / 2, 0, 0], [e + w / 2, h, 0], [e, h, 0], { l: 'shutter', c, g: .2, two: 1, noh: 1 }, [k > 0 ? 0 : .5, 0, k > 0 ? .5 : 1, 1]); p.pop(); }
}
export function win(p, x, y, z, w, h, c, paint, r, o = {}) { // a window in a plain wall: frame, leaves, a little roof, something on the sill
  const op = o.open !== undefined ? o.open : r.chance(.6); board(p, x, y, z + .02, w, h, 'plain', 0x3a2c2c, undefined, { e: r.chance(.5) ? .5 : 0 }); if (op) for (let i = 1; i < 5; i++) p.box(x - w / 2 + i * w / 5, y, z + .05, .03, h, .03, wood(c, { skip: 'kbt' })); shutters(p, x, y, z + .05, w, h, paint, op ? r.f(1.9, 2.6) : 0);
  for (const k of [-1, 1]) p.box(x + k * (w / 2 + .06), y - .08, z + .06, .13, h + .16, .13, wood(c, { skip: 'kb' })); p.box(x, y - .16, z + .12, w + .5, .1, .28, wood(c, { skip: 'k' })); p.box(x, y + h, z + .09, w + .42, .22, .2, { l: 'carved', c: mixHex(c, 0xffffff, .2), s: 1.6, noh: 1, skip: 'k' });
  if (o.hood) { const Y = y + h + .5; p.quad([x - w / 2 - .4, Y - .2, z + .62], [x + w / 2 + .4, Y - .2, z + .62], [x + w / 2 + .3, Y + .16, z], [x - w / 2 - .3, Y + .16, z], { l: 'tiles', c: o.hood, noh: 1 }); for (const k of [-1, 1]) p.rod([x + k * (w / 2 + .2), Y - .5, z + .03], [x + k * (w / 2 + .2), Y - .16, z + .5], .03, wood(c), 4); }
  if (r.chance(.45)) for (let i = 0; i < 2; i++) pot(p, x + (i - .5) * w * .7, y - .06, z + .17, .62, r, r.pick(['leaf', 'mogra', 'bougain', 'leaf']));
}
export function door(p, x, y, z, w, h, c, paint, r, o = {}) { // a carved door between two niches for lamps, mango leaves over it
  board(p, x, y, z + .03, w, h, 'teakdoor', o.dc || mixHex(paint, 0xffffff, .35), undefined, { g: .2 }); for (const k of [-1, 1]) p.box(x + k * (w / 2 + .12), y, z + .07, .24, h + .1, .16, { l: 'carved', c, s: 2, noh: 1, skip: 'kb' }); p.box(x, y + h, z + .1, w + .7, .42, .24, wood(c, { skip: 'k' })); board(p, x, y + h + .04, z + .225, w + .6, .34, 'frieze', o.lint || 0xe0b040, [0, 1, 2, 0], { g: .25 });
  p.box(x, y - .02, z + .2, w + .5, .1, .34, { l: 'stone', c: 0xe0d8c8, noh: 1, skip: 'kb' }); p.quad([x - w / 2 - .2, y + h - .32, z + .24], [x + w / 2 + .2, y + h - .32, z + .24], [x + w / 2 + .2, y + h + .06, z + .24], [x - w / 2 - .2, y + h + .06, z + .24], { l: 'toran', cut: 1, two: 1, w: .06 }, [0, 1, 2, 0]);
  if (o.niche !== 0) for (const k of [-1, 1]) board(p, x + k * (w / 2 + .5), y + .95, z + .02, .36, .56, 'niche', 0xffffff);
}
export function rail(p, a, b, y, z, c, h = .8, kind = 'baluster') { p.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z], { l: kind, cut: 1, two: 1, c }, [0, 1, Math.max(1, Math.round((b - a) / .9)), 0]); p.box((a + b) / 2, y + h, z, b - a + .06, .07, .11, wood(mixHex(c, 0xffffff, .1), { skip: 'k' })); }
// the seat every house has: a plank on four iron chains (these hang still. the one that goes is in well-life.js)
export function swing(p, x, y, z, H, c, w = 1.3) { for (const a of [-1, 1]) for (const b of [-.2, .2]) p.rod([x + a * w * .46, y + .46, z + b], [x + a * w * .46, y + H, z], .016, { c: 0x3a3634, g: .7, noh: 1 }, 3); p.box(x, y + .42, z, w, .07, .5, wood(c, { skip: '' })); p.box(x, y + .49, z, w - .1, .06, .46, { l: 'bandhani', c: 0xc84a3c, noh: 1 }); }
export function washing(p, x0, x1, y, z, r, n, long = 1, tints = RAGS) { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { if (r.chance(.12)) continue; const a = x0 + i * w + .03, b = a + w * r.f(.7, .95), h = r.f(.5, 1.0) * long; p.cloth([a, y - h, z + .06], [b, y - h, z + .06], [b, y, z], [a, y, z], { l: r.pick(['weave', 'weave', 'bandhani', 'leher', 'paisley']), c: r.pick(tints), w: .5, two: 1, rip: 2, amp: .05, s: .7 }, 0, 3, 3, 'top'); } }
export const flags = (p, a, b, sag, n, C, k = 1) => { p.wire(a, b, sag, .01, 0x3a2418, 8); for (let i = 1; i < n; i++) { const t = i / n, X = lerp(a[0], b[0], t), Y = lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), Z = lerp(a[2], b[2], t); p.quad([X - .17 * k, Y - .3 * k, Z + .04], [X + .17 * k, Y - .3 * k, Z + .04], [X + .17 * k, Y, Z], [X - .17 * k, Y, Z], { l: 'weave', c: C[i % C.length], w: .5, noh: 1, two: 1 }); } };
export const heads = (p, a, b, sag, n = 14, l = 'marigold') => p.string(a, b, sag, { l, w: .25 }, n, .07);
export function charpai(p, x, y, z, a, c = 0xc84a3c) { p.at(x, y, z, a, q => { for (const i of [-.42, .42]) for (const j of [-.86, .86]) q.lathe(i, 0, j, [[.035, 0], [.05, .2], [.035, .44]], { l: 'planks', c: 0xb06a40 }, 5); q.box(0, .32, 0, .86, .06, 1.72, { l: 'basket', c: 0xf0dcb0 }); q.box(0, .38, .1, .8, .05, 1.3, { l: 'applique', c, noh: 1 }); q.box(0, .38, -.68, .56, .12, .26, { l: 'weave', c: 0xf0e8d8, noh: 1 }); }); }
export function holes(p, x, y, z, nx, ny, face) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const X = x + (i - (nx - 1) / 2) * .42, Y = y + j * .42; p.box(X, Y - .03, z + .06, .36, .05, .14, { ...LIME, c: face, noh: 1, skip: 'kb' }); board(p, X, Y + .02, z + .02, .24, .27, 'niche', 0xffffff, UPV, { sh: .8 }); } } // for pigeons
export function gable(p, x, y0, h, z0, z1, d, o) { const A = p.v(x, y0, z0, d, 0, 0, 0, 0, o), B = p.v(x, y0, z1, d, 0, 0, 2, 0, o), C = p.v(x, y0 + h, (z0 + z1) / 2, d, 0, 0, 1, .7, o); d > 0 ? p.tri(A, B, C, o) : p.tri(B, A, C, o); }

// ---- a house -----------------------------------------------------------------------------------------------------------------
// s: { w, D, side, up, fl: what each upper floor is, roofk: the roof, wash, oil, paint, tile, open: 1 (a shop), south: 1 (its near wall is seen) }
export const H1 = 3.15, H2 = 2.85;
export function house(k, s) {
  const r = s.rr, W = s.w, D = s.D, p = k.pen(s.zc, s.px); p.move(s.px, 0, s.zc).ry(s.yaw).lean(LEAN);
  const wash = s.wash || r.pick(Object.values(WASH)), lit = q => s.side > 0 ? mixHex(q, 0xffffff, .2) : q, c = lit(s.oil || r.pick(OIL)), paint = lit(s.paint || r.pick(Object.values(PAINT))), paint2 = lit(s.paint2 || r.pick(Object.values(PAINT))), tile = s.tile || r.pick(TILE), n = s.fl !== undefined ? s.fl.length : s.up, y1 = H1 + (n ? n * H2 : .75); Object.assign(s, { wash, oil: c, paint, paint2, tile, top: y1 });
  const wall = { l: 'patina', c: wash, sub: 1.3 }, side = { l: 'plaster', c: mixHex(wash, 0xffffff, .2), sub: 1.8 };
  // the body: two side walls, the back, the plain front behind whatever is hung on it
  p.quad([W / 2, 0, 0], [W / 2, 0, -D], [W / 2, y1, -D], [W / 2, y1, 0], side); p.quad([-W / 2, 0, -D], [-W / 2, 0, 0], [-W / 2, y1, 0], [-W / 2, y1, -D], side); p.quad([W / 2, 0, -D], [-W / 2, 0, -D], [-W / 2, y1, -D], [W / 2, y1, -D], { l: 'plaster', c: 0xc8c4b8, sub: 3 }); p.quad([-W / 2, H1, 0], [W / 2, H1, 0], [W / 2, y1, 0], [-W / 2, y1, 0], wall);
  (s.ground || ground)(k, p, s, r, W, c, paint, paint2); if (!n || (s.fl && 'WBN'.includes(s.fl[0]))) eave(p, H1 + (n && s.fl[0] === 'B' ? .34 : .56), .02, n ? 1.72 : 1.35, .5, W, tile, c); let y = H1; for (let f = 0; f < n; f++, y += H2) FLOOR[s.fl ? s.fl[f] : r.pick('GVWB')](k, p, s, r, y, W, f, n);
  for (const q of [-1, 1]) p.box(q * (W / 2 - .07), .4, .03, .16, y1 - .4, .12, wood(c, { skip: 'kbt' })); // the frame shows at the corners
  if (s.south) southwall(p, s, r, D, y1); ROOF[s.roofk || (s.roofk = r.pick('TFS'))](k, p, s, r, y1, W, D);
  if (s.vine) { const x = -s.side * (W / 2 - .4), m = Math.round(y1 * 5); for (let i = 0; i < m; i++) { const t = i / m; p.bush(x + r.f(-.55, .55) * (.5 + t), .4 + t * (y1 - .2), .25 + r() * .7 * (1 - Math.abs(t - .5)), .42, { l: s.vine, w: .25 }, 2, r); } }
  return p;
}
// the platform before the door, its posts, and what is done there all day
function ground(k, p, s, r, W, c, paint, paint2) {
  const Y0 = .45, ft = 1.5; p.box(0, 0, .3, W - .04, Y0, 2.4, { l: 'stone', c: mixHex(0xe6dfd0, s.wash, .12), sub: 1.2, top: { l: s.open ? 'planks' : 'stone', c: s.open ? 0xb08058 : 0xf0e8d8 } }); board(p, 0, .02, ft + .005, W - .1, Y0 - .04, 'plinth', 0xe8e2d2, [0, 1, Math.round(W / .9), 0]); p.box(0, Y0 - .03, ft, W, .07, .12, wood(c, { skip: 'kb' }));
  const m = s.bays || Math.max(3, Math.round(W / 2.1)), X = i => -W / 2 + .2 + i * (W - .4) / m, st = { l: 'strut', cut: 1, two: 1, c: 0xc8a08a };
  for (let i = 0; i <= m; i++) { col(p, X(i), Y0, 1.18, H1 - Y0 - .32, 1.1, c, paint2, 7); strut(p, X(i), 2.0, .1, 1.05, .86); if (i < m) { const a = X(i), b = X(i + 1); p.quad([a, 2.1, 1.18], [a + .62, 2.1, 1.18], [a + .62, 2.8, 1.18], [a, 2.8, 1.18], st, UPV); p.quad([b - .62, 2.1, 1.18], [b, 2.1, 1.18], [b, 2.8, 1.18], [b - .62, 2.8, 1.18], st, [1, 1, 0, 0]); } }
  frieze(p, H1 - .36, .36, 1.32, .26, W - .02, c, paint); for (let i = 0; i < W / .42; i++) p.box(-W / 2 + .2 + i * .42, H1 - .02, .75, .13, .12, 1.36, wood(mixHex(c, 0xffffff, .1), { skip: 'kb' }));
  const step = x => p.box(x, 0, 1.78, 1.5, .24, .5, { l: 'stone', c: 0xe4dccc });
  if (s.open) { // a shop: the wall is gone, there is a room full of things
    const in_ = { l: 'planks', c: 0x906850, sh: .5, noh: 1 }, a = W / 2 - .03; p.quad([-W / 2, Y0, -1.5], [W / 2, Y0, -1.5], [W / 2, H1, -1.5], [-W / 2, H1, -1.5], { l: s.back || 'planks', c: s.backc || 0xffffff, s: .42, sh: .62, e: .32, noh: 1, sub: 1.6 }); p.quad([-a, Y0, .1], [-a, Y0, -1.5], [-a, H1, -1.5], [-a, H1, .1], in_); p.quad([a, Y0, -1.5], [a, Y0, .1], [a, H1, .1], [a, H1, -1.5], in_); p.quad([-W / 2, Y0 + .01, .1], [W / 2, Y0 + .01, .1], [W / 2, Y0 + .01, -1.5], [-W / 2, Y0 + .01, -1.5], { ...in_, c: 0xa07850, sh: .8 });
    step(s.stepx || 0); p.push(); s.wares(p, r, W, Y0, k, s); p.pop(); k.lantern(p, (s.lampx || 0) + r.f(-.3, .3), 2.2, .7, .9, s); if (s.side > 0) for (const q of [-1, 1]) k.lantern(p, q * W * .33, 2.25, .95, .8, s); return;
  }
  p.quad([-W / 2, Y0, 0], [W / 2, Y0, 0], [W / 2, H1, 0], [-W / 2, H1, 0], { l: 'patina', c: mixHex(s.wash, 0xffffff, .15), sub: 1.4, sh: .92 }); board(p, 0, Y0, .012, W - .1, .5, 'plain', mixHex(s.paint, s.wash, .45)); // a dado, against damp
  const dx = s.dx !== undefined ? s.dx : r.pick([-1, 1]) * W * .16; door(p, dx, Y0, 0, 1.15, 2.0, c, paint, r); step(dx); (k.doors = k.doors || []).push({ ...k.perch(p, dx, Y0, 0), yaw: s.yaw, side: s.side, id: s.id }); for (const q of [-1, 1]) { const x = dx + q * (W * .16 + 1.35); if (Math.abs(x) < W / 2 - .7) win(p, x, 1.25, 0, .85, 1.1, c, paint2, r); }
  // water by the door, somebody's bed
  const e = -Math.sign(dx || 1), what = s.otla || r.pick(['swing', 'bed', 'grain', 'loom', 'pots']), X0 = e * W * .25, tk = wood(0x9a6a4a);
  if (what === 'swing') (k.swings = k.swings || []).push({ ...k.perch(p, X0, H1 - .1, .72), yaw: s.yaw }); /* it goes: well-life.js */ else if (what === 'bed') charpai(p, X0, Y0, .72, PI / 2 + r.f(-.06, .06), r.pick(RAGS)); else if (what === 'grain') { p.lathe(X0, Y0, .75, [[.3, 0, .6], [.34, .12], [.34, .2]], { l: 'stone', c: 0xc8c0b4 }, 12); p.disc(X0, Y0 + .2, .75, .34, { l: 'stone', c: 0xd8d0c4 }, 12); p.rod([X0 + .22, Y0 + .2, .75], [X0 + .22, Y0 + .42, .75], .03, wood(c), 5); K.basket(p, X0 + .75, .8, .26, .16, Y0); K.sack(p, X0 - .7, .5, 0xe8c070, .5, Y0); }
  else if (what === 'loom') { for (const q of [-.6, .6]) p.box(X0 + q, Y0, .6, .08, 1.0, .08, tk); p.box(X0, Y0 + .9, .6, 1.3, .07, .07, tk); p.quad([X0 - .5, Y0 + .3, 1.0], [X0 + .5, Y0 + .3, 1.0], [X0 + .5, Y0 + .9, .6], [X0 - .5, Y0 + .9, .6], { l: 'stripe', c: r.pick(RAGS), two: 1, noh: 1 }); }
  else if (what === 'pots') for (let i = 0; i < 4; i++) matka(p, e * (W * .16 + i * .5), Y0, .3 + (i % 2) * .3, r.f(.8, 1.15), r.pick([CLAY, 0xb8603c, 0xd8986c, 0x5a4a44]), i % 2 ? 0xf0e8d4 : 0);
  if (r.chance(.7)) pot(p, e * (W / 2 - .45), 0, 1.85, 1.2, r, r.pick(['leaf', 'mogra', 'bougain'])); if (r.chance(.6)) matka(p, dx - e * .95, Y0, .35, .9); K.lota(p, dx + e * .85, .4, .9, Y0); if (r.chance(.35)) k.lantern(p, dx, 2.4, .9, .8, s);
}
// a floor hung out over the lane: its boards, the brackets under it, the carved edge
function slab(p, y, d, w, c, X, m, f, top) { p.box(0, y - .06, d / 2, w, .14, d, { ...wood(c, { skip: 'k' }), top }); if (f) for (let i = 0; i <= m; i++) strut(p, X(i), y - .85, .02, d - .05, .8); board(p, 0, y - .13, d + .012, w, .25, 'carved', mixHex(c, 0xffffff, .25), [0, 0, Math.round(w * 1.4), 1]); }
export const FLOOR = {
  // G: a gallery shut in with wood from end to end
  G(k, p, s, r, y, W, f, n) {
    const d = s.out ? s.out[f] : 1.05, w = W - .06, m = Math.max(4, Math.round(W / 1.35)), c = s.oil, b = (w - .16) / m, X = i => -w / 2 + .08 + i * b; slab(p, y, d, w, c, i => X(i * m / 3), 3, f, 0); p.box(0, y + .08, d / 2 - .05, w - .06, 2.3, d - .12, { c: 0x34262a, noh: 1, skip: 'kb', e: .1 });
    for (let i = 0; i < m; i++) { const x = X(i) + b / 2, t = r(), A = X(i) + .05, B = X(i + 1) - .05; board(p, x, y + .12, d, b - .1, .72, 'panel', i % 2 ? s.paint : s.paint2, [0, .82, 1, .18], { g: .25, sh: .9 }); if (t < .4) shutters(p, x, y + .92, d - .02, b - .14, 1.2, i % 2 ? s.paint2 : s.paint, r.f(1.2, 2.2)); else if (t < .72) shutters(p, x, y + .92, d - .03, b - .14, 1.2, r.chance(.5) ? s.paint : s.paint2, 0); else if (t < .88) p.quad([A, y + .92, d], [B, y + .92, d], [B, y + 2.12, d], [A, y + 2.12, d], { l: 'jali', cut: 1, two: 1, c: mixHex(c, 0xffffff, .3) }, [0, 0, 2, 2.4]); else p.quad([A, y + 1.35, d + .03], [B, y + 1.35, d + .03], [B, y + 2.14, d + .03], [A, y + 2.14, d + .03], { l: 'chik', two: 1, noh: 1 }, UPV); cusp(p, A - .02, B + .02, y + 1.62, .64, d + .05); }
    for (let i = 0; i <= m; i++) { p.box(X(i), y + .06, d + .03, .11, .84, .11, wood(c, { skip: 'kb' })); p.lathe(X(i), y + .9, d + .03, [[.075, 0], [.04, .1], [.045, .7], [.065, .82], [.04, .9], [.075, 1.36]], wood(mixHex(c, 0xffffff, .1)), 5); } p.box(0, y + .85, d + .04, w, .07, .15, wood(mixHex(c, 0xffffff, .15), { skip: 'k' }));
    for (const q of [-1, 1]) p.quad([q * w / 2, y + .08, q > 0 ? d : 0], [q * w / 2, y + .08, q > 0 ? 0 : d], [q * w / 2, y + 2.3, q > 0 ? 0 : d], [q * w / 2, y + 2.3, q > 0 ? d : 0], { l: 'carved', c, noh: 1, s: .9 }); frieze(p, y + 2.24, .3, d + .05, .3, w, c, s.paint2); eave(p, y + 2.82, -.02, d + .2, .36, w + .06, s.tile, c, f === n - 1 || r.chance(.5));
    if (r.chance(.6)) { const x = X(r.i(1, m - 1)); p.cloth([x - .42, y - .15, d + .2], [x + .42, y - .15, d + .2], [x + .44, y + .95, d + .12], [x - .44, y + .95, d + .12], { l: r.pick(['applique', 'patch', 'bandhani', 'paisley']), c: r.pick(RAGS), w: .3, two: 1, rip: 3, amp: .04, s: .6 }, 0, 4, 4, 'top'); }
  },
  // V: an open veranda. whitewash and a blue door behind, a swing, plants, somebody's cloth on the rail
  V(k, p, s, r, y, W, f) {
    const d = s.out ? s.out[f] : 1.15, w = W - .06, m = Math.max(3, Math.round(W / 1.9)), c = s.oil, X = i => -w / 2 + .1 + i * (w - .2) / m, bal = { l: 'baluster', cut: 1, two: 1, c }; slab(p, y, d, w, c, X, m, f, { l: 'planks', c: 0xb89070 });
    const dx = r.pick([-1, 1]) * W * .14; board(p, dx, y + .08, .03, .95, 1.95, 'teakdoor', mixHex(s.paint, 0xffffff, .35), undefined, { g: .2 }); for (const q of [-1, 1]) p.box(dx + q * .54, y + .08, .06, .12, 2.0, .1, wood(c, { skip: 'kb' })); p.box(dx, y + 2.05, .07, 1.4, .18, .16, { l: 'carved', c, noh: 1, s: 1.6 }); for (const q of [-1, 1]) { const x = dx + q * W * .29; if (Math.abs(x) < W / 2 - .55) win(p, x, y + .7, 0, .72, 1.05, c, s.paint2, r); }
    for (let i = 0; i <= m; i++) { col(p, X(i), y + .08, d - .1, 2.18, .82, c, s.paint2, 6); if (i < m) cusp(p, X(i) + .05, X(i + 1) - .05, y + 1.56, .68, d - .08); } rail(p, -w / 2 + .1, w / 2 - .1, y + .1, d - .08, mixHex(c, s.paint, s.mixr === undefined ? .35 : s.mixr), .78, s.railk || 'baluster'); for (const q of [-1, 1]) p.quad([q * w / 2, y + .1, q > 0 ? d - .08 : 0], [q * w / 2, y + .1, q > 0 ? 0 : d - .08], [q * w / 2, y + .88, q > 0 ? 0 : d - .08], [q * w / 2, y + .88, q > 0 ? d - .08 : 0], bal, [0, 1, 1, 0]);
    frieze(p, y + 2.24, .28, d + .02, .26, w, c, s.paint); eave(p, y + 2.82, -.02, d + .2, .36, w + .06, s.tile, c); const t = r(); if (t < .4) swing(p, -dx * 1.2, y + .08, d * .5, 2.1, 0x9a6a4a, 1.15); else if (t < .75) washing(p, -w / 2 + .5, w / 2 - .4, y + 2.0, d - .3, r, 5, .8);
    for (let i = 0; i < 3; i++) pot(p, r.f(-w / 2 + .3, w / 2 - .3), y + .08, d - .3, .9, r, r.pick(['leaf', 'mogra', 'bougain', 'mango'])); for (let i = 0; i < 2; i++) { const x = r.f(-w / 2 + .6, w / 2 - .6); p.cloth([x - .36, y + .1, d + .06], [x + .36, y + .1, d + .06], [x + .36, y + .92, d - .02], [x - .36, y + .92, d - .02], { l: r.pick(['weave', 'bandhani', 'leher']), c: r.pick(RAGS), w: .35, two: 1, rip: 3, amp: .04, s: .7 }, 0, 4, 3, 'top'); }
    if (r.chance(.62)) k.people.push({ ...k.perch(p, r.f(-w / 2 + .6, w / 2 - .6), y + .08, d - .42), yaw: s.yaw + r.f(-.5, .5), kind: r.pick(['woman', 'woman', 'child', 'man']) });
  },
  // W: a washed wall with its windows, a painted beast, a row of holes for the pigeons
  W(k, p, s, r, y, W, f, n) {
    const c = s.oil, m = W > 7.4 ? 3 : 2, at = i => ((i + .5) / m - .5) * (W - .5); p.box(0, y - .04, .07, W, .12, .2, wood(c, { skip: 'kb' })); for (let i = 0; i < m; i++) win(p, at(i), y + .62, 0, .92, 1.25, c, i % 2 ? s.paint2 : s.paint, r, { hood: s.tile });
    for (let i = 0; i < m - 1; i++) { const x = at(i + .5), q = Math.min(1.5, W / m - 1.6); if (q > .7) r.chance(.5) ? board(p, x, y + .45, .02, q, q * 1.15, r.pick(['mural', 'mural2']), mixHex(0xffffff, s.wash, .4), undefined, { sh: .95 }) : holes(p, x, y + .7, 0, Math.floor(q / .42), 3, s.wash); } if (n - 1 === f) board(p, 0, y + 2.5, .025, W - .3, .26, 'frieze', s.paint, [0, 1, Math.round(W / .55), 0], { sh: .85 }); if (f) for (let i = 0; i < 3; i++) p.box(((i + .5) / 3 - .5) * (W - 1), y - .12, .14, .12, .12, .34, wood(c, { skip: 'k' }));
  },
  // B: one deep window on brackets, far out over the lane
  B(k, p, s, r, y, W, f) {
    const c = s.oil, w = s.bw || Math.min(3.4, W * .46), d = s.out ? s.out[f] : 1.7, bx = s.bx || 0; for (const q of [-1, 1]) { const x = bx + q * (w / 2 + (W - w) / 4); if (Math.abs(x) < W / 2 - .5) win(p, x, y + .62, 0, .8, 1.2, c, q > 0 ? s.paint : s.paint2, r, { hood: s.tile }); }
    p.push().move(bx, 0, 0); for (const q of [-w / 2 + .1, 0, w / 2 - .1]) strut(p, q, y - 1.15, .02, d - .08, 1.12); for (const [q, h, z] of [[.6, .16, .4], [.82, .16, .7]]) p.box(0, y - .5 + (q - .6) * .7, d * z / 2, w * q, h, d * z, wood(c, { skip: 'kb' })); p.box(0, y - .06, d / 2, w, .14, d, wood(c, { skip: 'k' })); p.box(0, y + .08, d / 2 - .06, w - .12, 2.1, d - .14, { c: 0x34262a, noh: 1, skip: 'kb', e: .12 });
    const m = Math.max(2, Math.round(w / 1.1)), b = (w - .1) / m, X = i => -w / 2 + .05 + i * b; for (let i = 0; i < m; i++) { const x = X(i) + b / 2; board(p, x, y + .1, d, b - .08, .72, 'panel', s.paint, [0, .82, 1, .18], { g: .25 }); shutters(p, x, y + .9, d - .02, b - .12, 1.1, s.paint2, r.chance(.7) ? r.f(1.1, 2) : 0); cusp(p, X(i) + .03, X(i + 1) - .03, y + 1.52, .6, d + .05); } for (let i = 0; i <= m; i++) p.lathe(X(i), y + .06, d + .02, [[.07, 0], [.06, .8], [.045, .9], [.05, 1.4], [.075, 1.6], [.05, 1.7], [.08, 2.1]], wood(mixHex(c, 0xffffff, .08)), 5);
    for (const q of [-1, 1]) { const a = q > 0 ? d : 0, e = d - a, x = q * w / 2; p.quad([x, y + .08, a], [x, y + .08, e], [x, y + .84, e], [x, y + .84, a], { l: 'panel', c: s.paint, noh: 1 }, [0, .82, Math.round(d / .9), .18]); p.quad([x, y + .84, a], [x, y + .84, e], [x, y + 2.14, e], [x, y + 2.14, a], { l: 'jali', cut: 1, two: 1, c: mixHex(c, 0xffffff, .25) }, [0, 0, 2.4, 2.4]); } p.box(0, y + .82, d / 2, w + .08, .07, d + .1, wood(mixHex(c, 0xffffff, .15), { skip: 'kb' }));
    frieze(p, y + 2.14, .26, d + .04, .3, w + .04, c, s.paint2); eave(p, y + 2.78, .0, d + .2, .36, w + .1, s.tile, c); p.pop();
  },
  N() { },
};
// the wall you see as you come up the lane: small windows, sometimes a painting
function southwall(p, s, r, D, y1) {
  const S = s.side; p.push().move(S * s.w / 2, 0, -D / 2).ry(S * PI / 2); const n = Math.floor((y1 - .6) / H2); for (let f = 0; f < n; f++) for (const x of s.mural && !f ? [] : [-D * .27, D * .22]) { const y = .75 + f * H2 + (f ? .35 : .5); if (y + 1.6 < y1) win(p, x, y, 0, .8, 1.1, s.oil, f % 2 ? s.paint2 : s.paint, r, { hood: s.tile }); } if (s.mural) board(p, 0, .5, .03, 3.6, 2.9, s.mural, mixHex(0xffffff, s.wash, .3)); p.box(0, H1 - .06, .04, D, .12, .1, wood(s.oil, { skip: 'kb' })); p.pop();
}
const fringe = (p, y, z, a, c) => p.quad([-a, y - .34, z], [a, y - .34, z], [a, y, z], [-a, y, z], { l: 'fringe', c: mixHex(c, 0xffffff, .3), cut: 1, two: 1 }, [0, 1, Math.round(a * 1.8), 0]);
export const ROOF = {
  // T: a long roof of country tiles, its ridge along the lane
  T(k, p, s, r, y, W, D) {
    const e = .45, h = s.pitch || 1.7, m = -D * .42, a = W / 2 + .16; tiled(p, [-a, y - .12, e], [a, y - .12, e], [a, y + h, m], [-a, y + h, m], s.tile, 1.1, { noh: 0 }); tiled(p, [a, y - .12, -D - .5], [-a, y - .12, -D - .5], [-a, y + h, m], [a, y + h, m], s.tile, 1.8, { noh: 0 }); p.quad([a, y - .16, e], [-a, y - .16, e], [-a, y + .1, .1], [a, y + .1, .1], wood(s.oil, { sh: .6 }));
    for (const q of [-1, 1]) { gable(p, q * W / 2, y, h - .06, 0, -D, q, { l: 'plaster', c: mixHex(s.wash, 0xffffff, .2) }); p.rod([q * a, y - .08, e], [q * a, y + h, m], .06, wood(s.oil), 4); } p.push().move(-a, y + h, m).rz(-PI / 2); p.lathe(0, 0, 0, [[.13, 0], [.13, a * 2]], { l: 'tiles', c: mixHex(s.tile, 0xffffff, .3), noh: 1 }, 6); p.pop(); fringe(p, y - .1, e + .01, a, s.oil);
    const on = (x, t) => [x, lerp(y - .1, y + h, t), lerp(e, m, t)]; if (s.gourd !== 0 && r.chance(.6)) { const x0 = r.f(-W / 3, W / 3); for (let i = 0; i < 16; i++) { const q = on(x0 + r.f(-1.3, 1.3), r.f(.1, .9)); p.bush(q[0], q[1] + .12, q[2], .5, { l: i % 5 ? 'leaf' : 'mango', w: .12 }, 2, r, .4); } for (let i = 0; i < 4; i++) { const q = on(x0 + r.f(-1.1, 1.1), r.f(.2, .8)); p.ball(q[0], q[1] + .16, q[2], .2, { c: r.pick([0xe0a040, 0xc8c070, 0xe8b860]), g: .3, noh: 1 }, .16, .2, 7); } }
    if (r.chance(.5)) { const [X, Y, Z] = on(r.f(-W / 4, W / 4), .45); p.box(X, Y - .2, Z, 1.1, .8, .9, { ...LIME, c: s.wash, noh: 1 }); holes(p, X, Y - .02, Z + .45, 2, 1, s.wash); p.quad([X - .7, Y + .5, Z + .7], [X + .7, Y + .5, Z + .7], [X + .7, Y + .95, Z - .6], [X - .7, Y + .95, Z - .6], { l: 'tiles', c: s.tile, noh: 1 }); k.perches.push(k.perch(p, X, Y + .72, Z + .2)); }
    k.perches.push(k.perch(p, r.f(-W / 3, W / 3), y + h + .12, m)); if (s.emblem) s.emblem(k, p, s, y + h * .3, r);
  },
  // F: a flat roof, where the women have their half of the day
  F(k, p, s, r, y, W, D) {
    p.quad([-W / 2, y, 0], [W / 2, y, 0], [W / 2, y, -D], [-W / 2, y, -D], { l: 'terrace', c: mixHex(0xf4ecdc, s.wash, .25), sub: 1.4 }); const par = (x, z, w, d) => p.box(x, y, z, w, .6, d, { l: 'plaster', c: mixHex(s.wash, 0xffffff, .35), sub: 1.6, top: { l: 'plaster', c: 0xf8f4e8 } }); par(-W / 2 + .1, -D / 2, .2, D); par(W / 2 - .1, -D / 2, .2, D); par(0, -D + .1, W, .2); p.box(0, y - .1, .16, W + .1, .14, .5, wood(s.oil, { skip: 'kb' })); rail(p, -W / 2 + .1, W / 2 - .1, y + .04, .1, mixHex(s.oil, s.paint, .5), .7, s.railk || 'jali');
    for (const q of [-1, 1]) { p.box(q * (W / 2 - .12), y, .08, .26, .9, .26, { l: 'plaster', c: 0xf4f0e4, noh: 1 }); p.lathe(q * (W / 2 - .12), y + .9, .08, [[.1, 0], [.15, .08], [.05, .18], [.004, .34]], GD, 6); } fringe(p, y - .08, .42, W / 2, s.oil); terrace(k, p, s, r, y, W, D, -1.6); if (s.emblem) s.emblem(k, p, s, y, r); k.perches.push(k.perch(p, r.f(-2, 2), y + .8, .1));
  },
  // S: half a roof and half a terrace: a room at the back with tiles on it
  S(k, p, s, r, y, W, D) {
    const d = D * .5 - .3, z0 = -D + d, h = 2.2, o = { l: 'patina', c: mixHex(s.wash, 0xffffff, .2), sub: 1.6 }, q = r.pick([-1, 1]), a = W / 2, zr = z0 - d / 2; ROOF.F(k, p, s, r, y, W, D); p.push().move(0, y, 0); p.box(0, 0, zr, W - .3, h, d, { ...o, skip: 'bt' }); door(p, q * W * .18, 0, z0, .9, 1.7, s.oil, s.paint2, r, { niche: 0 }); win(p, -q * W * .2, .7, z0, .7, .9, s.oil, s.paint, r);
    tiled(p, [-a, h - .2, z0 + .5], [a, h - .2, z0 + .5], [a, h + 1.1, zr], [-a, h + 1.1, zr], s.tile, 1.1, { noh: 0 }); tiled(p, [a, h - .2, z0 - d - .4], [-a, h - .2, z0 - d - .4], [-a, h + 1.1, zr], [a, h + 1.1, zr], s.tile, 1.8, { noh: 0 }); for (const e of [-1, 1]) gable(p, e * (a - .15), h, 1.0, z0, z0 - d, e, o); k.perches.push(k.perch(p, r.f(-2, 2), h + 1.15, zr)); p.pop();
  },
  N(k, p, s, r, y) { if (s.emblem) s.emblem(k, p, s, y, r); },
};
// what is put out in the sun
function terrace(k, p, s, r, y, W, D, z0) {
  const t = r.shuffle(['papad', 'chili', 'line', 'bed', 'pots', 'line']), back = s.roofk === 'S' ? D * .5 - .3 : 0, spots = s.emblem ? [[s.side * -W * .28, z0 - 2.6]] : [[-W * .24, z0], [W * .24, z0 - .4], [0, z0 - 2.4]]; p.push().move(0, y + .01, 0); spots.forEach(([x, z], i) => { if (-z > D - back - .8) return; const w = t[i];
    if (w === 'papad') { p.box(x, 0, z, 2.0, .03, 1.5, { l: 'weave', c: 0xf4ecd8, noh: 1 }); for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) p.disc(x - .74 + a * .37, .045, z - .5 + b * .34, .14, { c: 0xf0d088, noh: 1 }, 7); } else if (w === 'chili') { p.box(x, 0, z, 1.9, .03, 1.4, { l: 'gunny', noh: 1 }); p.box(x, .03, z, 1.7, .05, 1.2, { l: 'mound', c: r.pick([0xc83020, 0xe0a030, 0x9a9c50]), noh: 1 }); }
    else if (w === 'line') { for (const q of [-1.3, 1.3]) p.rod([x + q, 0, z], [x + q, 1.8, z], .035, { c: 0xb8905c, noh: 1 }, 4); p.wire([x - 1.3, 1.75, z], [x + 1.3, 1.75, z], .05, .01); washing(p, x - 1.2, x + 1.2, 1.72, z, r, 4, 1.25); } else if (w === 'bed') charpai(p, x, 0, z, r.f(-.4, .4) + PI / 2, r.pick(RAGS)); else for (let i = 0; i < 4; i++) pot(p, x + r.f(-.8, .8), 0, z + r.f(-.5, .5), r.f(1, 1.6), r, r.pick(['leaf', 'bougain', 'mogra', 'mango'])); });
  if (!s.emblem && r.chance(.6)) k.people.push({ ...k.perch(p, r.f(-W / 3, W / 3), 0, -.7), yaw: s.yaw + r.f(-.7, .7), kind: r.pick(['woman', 'child', 'child', 'man']) }); p.pop();
}
