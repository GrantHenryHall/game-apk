// Well Street: an old quarter of oiled teak and blue whitewash, a few minutes' walk from the noise and sixty years behind it. The plan of
// it is here; the joinery is in well-kit.js, the shops in well-shops.js, the square and the well in well-square.js, the way there in
// well-road.js, and whoever moves in well-life.js.
import { rng, TAU, PI, lerp, mixHex, HALF, LEAN, ROAD, STREETS } from './util.js';
import { K } from './shops.js';
import { house, plots, tiled, TILE, UPV, S3, mid, WASH, PAINT, RAGS, CLAY, matka, pot, tulsi, wood, col, strut, frieze, washing, flags, heads, door, board, charpai } from './well-kit.js';
import { road, gate, near } from './well-road.js';
import { SHOP } from './well-shops.js';
import { square, light, SPOTS, W as WELL, TREE } from './well-square.js';
import { life } from './well-life.js';
import { shade, coco, banana, supari, limb, pad } from './trees.js';
import { toran, lantern } from './raj.js';

const W = WASH, P = PAINT;
// from the near end to the far one, west side and then east. x tells what stands in the gap after a house
const PLAN = [
  { side: -1, w: 6.8, fl: 'G', roofk: 'T', wash: W.sky, paint: P.green, paint2: P.blue, vine: 'bougain', south: 1 },
  { side: -1, w: 7.2, id: 'midwife', south: 1, gap: 4.2 },
  { side: -1, w: 8.0, id: 'things', stair: 1 },
  { side: -1, w: 7.4, fl: 'VW', roofk: 'S', wash: W.haldi, paint: P.blue, paint2: P.sea, otla: 'swing', south: 1, mural: 'mural2' },
  { side: -1, w: 6.6, half: 3.95, fl: 'B', out: [2.75], bw: 3.4, bx: 0, roofk: 'T', wash: W.moss, paint: P.sea, paint2: P.ink, saw: 0, otla: 'pots', south: 1, gap: 3.6 },
  { side: -1, w: 7.6, id: 'clay', south: 1 },
  { side: 1, w: 7.0, fl: 'V', roofk: 'S', wash: W.lime, paint: P.blue, paint2: P.green, south: 1, gap: 3.4 },
  { side: 1, w: 8.0, id: 'quilts', south: 1 },
  { side: 1, w: 7.4, id: 'locks' },
  { side: 1, w: 7.2, fl: 'WG', roofk: 'T', wash: W.neel, paint: P.green, paint2: P.leaf, otla: 'loom', south: 1 },
  { side: 1, w: 6.6, half: 3.95, fl: 'B', out: [2.6], bw: 3.6, bx: 0, roofk: 'S', wash: W.chalk, paint: P.ink, paint2: P.sea, saw: 0 },
  { side: 1, w: 6.8, fl: 'V', roofk: 'T', wash: W.brick, paint: P.green, paint2: P.blue, otla: 'bed', vine: 'mango' },
  { side: 1, w: 7.8, id: 'khadi', south: 1 },
  // above the tram road
  { side: -1, z0: -94.3, w: 7.4, id: 'letters', south: 1 },
  { side: -1, w: 7.0, fl: 'VG', roofk: 'T', wash: W.neel, paint: P.leaf, paint2: P.sea, gap: 2.4 },
  { side: -1, z0: -112.8, w: 8.0, half: 12.4, fl: 'V', roofk: 'S', wash: W.haldi, paint: P.blue, paint2: P.green, south: 1, otla: 'swing', saw: 0 },
  { side: -1, w: 8.2, half: 12.4, fl: 'WG', roofk: 'T', wash: W.chalk, paint: P.sea, paint2: P.blue, saw: 0 },
  { side: -1, w: 7.8, half: 11.6, id: 'sweets', saw: 0 },
  { side: -1, w: 7.4, half: 12.4, fl: 'G', roofk: 'S', wash: W.sea, paint: P.green, paint2: P.blue, saw: 0, vine: 'leaf' },
  { side: -1, z0: -145.4, w: 7.2, id: 'gems', south: 1 },
  { side: -1, w: 7.0, fl: 'VW', roofk: 'T', wash: W.moss, paint: P.blue, paint2: P.sea, vine: 'leaf', gap: 2.6 },
  { side: -1, w: 6.8, fl: 'G', roofk: 'S', wash: W.sky, paint: P.green, paint2: P.ink, south: 1 },
  { side: -1, w: 6.6, fl: 'BV', roofk: 'T', wash: W.sea, paint: P.ink, paint2: P.blue, otla: 'grain' },
  { side: 1, z0: -94.3, w: 7.4, id: 'stars', south: 1 },
  { side: 1, w: 7.0, fl: 'GW', roofk: 'S', wash: W.sea, paint: P.ink, paint2: P.blue, gap: 12.2 },
  { side: 1, w: 13, half: 5.6, id: 'school', south: 1, saw: 0 },
  { side: 1, w: 7.0, half: 5.0, fl: 'V', roofk: 'T', wash: W.lime, paint: P.green, paint2: P.sea, gap: 3.4 },
  { side: 1, w: 7.6, id: 'inlay', south: 1 },
  { side: 1, w: 7.2, fl: 'BW', roofk: 'S', wash: W.neel, paint: P.leaf, paint2: P.green, otla: 'swing' },
  { side: 1, w: 6.6, fl: 'G', roofk: 'T', wash: W.haldi, paint: P.sea, paint2: P.blue, vine: 'bougain' },
  // these two are not houses
  { side: -1, z0: -120, w: 11, half: 3.1, id: 'well' }, { side: 1, z0: -110.4, w: 9, half: 6, id: 'tower' },
];
const PLOTS = plots(PLAN);
// a shop is a house with its front wall taken out. the street lays it, this builds it
const SHOPS = PLOTS.filter(s => s.id).map(s => { const o = Object.assign(s, { open: 1, a: '', emblem: null, wares() { } }, SHOP[s.id] || SPOTS[s.id], { gap: 0 }); if (!o.build) o.build = (k, p, q) => { q.px = q.x; q.rr = o.rr; house(k, q); if (q.a) k.board(q, k.pen(q.z, q.x)); if (q.after) q.after(k, p, q); }; return o; });

// ---- the ground: flags worn round, sunk in the same dust as everywhere, with a course of brick along each side and moss where the sun does not come
const DIRT = /* glsl */`{ if(q.x>${WELL.x0}&&q.x<${WELL.x1}&&q.y<${WELL.z0}&&q.y>${WELL.z1}) discard; float on=1.-smoothstep(3.7,4.6,abs(q.y-(${ROAD.z})));
  vec2 c=vec2(0.,q.y*1.72+n2*.30+.35*sin(u*1.3)+.2*sin(q.y*2.1)); float sq=smoothstep(-144.6,-143.4,q.y)*(1.-smoothstep(-113.4,-112.2,q.y))*(1.-smoothstep(4.2,4.6,u))*smoothstep(-11.4,-10.6,u); float row=floor(c.y), k=fract(sin(row*91.7)*437.5); c.x=u*mix(1.15,1.9,k)+k*7.+(n3-.5)*.34; vec2 id=vec2(floor(c.x),row), f=fract(c); float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5), e=min(min(f.x,1.-f.x)*.8,min(f.y,1.-f.y)*.6)+(n3-.5)*.07, side=max(sq,1.-smoothstep(2.12,2.36,au+(n2-.5)*.2));
  vec3 st=mix(vec3(.196,.190,.190),vec3(.300,.280,.250),h*h+n*.2)*(.78+n3*.44); st=mix(st,vec3(.150,.186,.124),smoothstep(.46,.74,n2*.6+n*.5+(h-.5)*.3)*.6);
  float sunk=smoothstep(.50,.70,n*.74+n3*.30+h*.12-.03); float flag=smoothstep(.015,.075,e)*side*(1.-sunk*.9)*(1.-on); alb=mix(alb,st,flag*.92); alb=mix(alb,vec3(.120,.112,.074),(1.-smoothstep(.0,.045,e))*.55*(1.-on)*(1.-sunk*.8)*side);
  vec2 wd=max(vec2(${WELL.x0}-q.x,${WELL.z1}-q.y),vec2(q.x-(${WELL.x1}),q.y-(${WELL.z0}))); float rd2=max(wd.x,wd.y), rt=length(q-vec2(${TREE.x},${TREE.z})), rb=max(smoothstep(.50,.56,rd2)*(1.-smoothstep(.98,1.04,rd2)),smoothstep(2.44,2.5,rt)*(1.-smoothstep(2.95,3.0,rt)));
  float bb=max(smoothstep(2.34,2.40,au)*(1.-smoothstep(2.76,2.82,au))*(1.-sq),rb); vec2 b=rb>.01?(rt<3.2?vec2(atan(q.y-(${TREE.z}),q.x-(${TREE.x}))*11.,(rt-2.46)*4.):(wd.x>wd.y?vec2(q.y*4.1,rd2*4.4):vec2(q.x*4.1,rd2*4.4))):vec2(q.y*4.1,(au-2.37)*4.6); b.x+=.5*mod(floor(b.y),2.); vec2 g=fract(b); float bh=fract(sin(dot(floor(b),vec2(41.3,17.7)))*9137.3), be=smoothstep(.04,.16,min(min(g.x,1.-g.x),min(g.y,1.-g.y))); alb=mix(alb,mix(vec3(.236,.118,.084),vec3(.330,.184,.126),bh)*(.8+n3*.4),bb*be*(1.-on)*(1.-smoothstep(.52,.68,n2))*.86);
  float moss=(1.-sq*.55)*smoothstep(2.6,3.9,au+(n2-.5)*1.6)*smoothstep(.40,.62,n)*(1.-on); alb=mix(alb,vec3(.168,.204,.110)*(.8+n3*.5),moss*.55);
  float tr=smoothstep(29.,33.,q.x)*on, rl=abs(abs(q.y-(${ROAD.z}))-1.5), sb=1.-smoothstep(1.02,1.12,rl+(n2-.5)*.2); vec2 a=vec2(q.x*3.4,q.y*5.2); a.x+=.5*mod(floor(a.y),2.); vec2 w=fract(a); float ah=fract(sin(dot(floor(a),vec2(27.1,61.7)))*5137.3), ae=smoothstep(.05,.2,min(min(w.x,1.-w.x),min(w.y,1.-w.y))); alb=mix(alb,mix(vec3(.130,.128,.134),vec3(.232,.220,.206),ah)*mix(.55,1.,ae)*(.8+n3*.4),sb*tr*(1.-smoothstep(.50,.72,n2*.7+n*.35))*.85); }`;

// ---- what stands between the houses, and over the lane -----------------------------------------------------------------------
const plot = q => PLOTS.find(s => s === q || s.id === q), after = s => s.z0 - s.w - (s.gap || 0) / 2; // the middle of the open ground after a house
// the temple flower: gray elbows, a few leaves, and white stars that fall all day
function champa(k, x, z, H, R, r) {
  const p = k.pen(z, x), bk = { l: 'bark', c: 0xe4dcd0, noh: 1 }; p.move(x, 0, z); limb(p, [[0, 0, 0], [.1, H * .2, .05], [-.05, H * .36, 0]], .24, .19, bk, 8, 4); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r.f(-.2, .2), c = Math.cos(a), n = Math.sin(a), L = R * r.f(.62, 1), h = H * r.f(.72, .95), m = [c * L * .5, H * .56, n * L * .5]; limb(p, [[0, H * .32, 0], [c * L * .3, H * .42, n * L * .3], m], .15, .1, bk, 6, 3); for (const d of [-.55, .1, .6]) { const e = [Math.cos(a + d) * L, h + r.f(-.2, .3), Math.sin(a + d) * L]; limb(p, [m, [lerp(m[0], e[0], .6), lerp(m[1], e[1], .45), lerp(m[2], e[2], .6)], e], .09, .05, bk, 5, 3); pad(p, 'mango', [e[0], e[1] + .05, e[2]], .62, .24, .6, 5, r, [0xd8e8b0, 0xc4d8a0, 0xe8f0c0], { under: .2, size: .66 }); for (let j = 0; j < 4; j++) p.bush(e[0] + r.f(-.3, .3), e[1] + .3, e[2] + r.f(-.2, .3), .3, { l: 'mogra', w: .1 }, 1, r, .4); } }
  for (let i = 0; i < 16; i++) p.at(r.f(-R, R) * .9, .02, r.f(-R, R) * .8, r() * 6, q => q.quad([-.1, 0, .1], [.1, 0, .1], [.1, 0, -.1], [-.1, 0, -.1], { l: 'mogra', cut: 1, noh: 1 }, UPV)); k.perches.push({ x, y: H + .4, z }); k.obst.push([x, z, .45]);
}
// steps up the outside of a house to a door, with a pot of something on every other one
function stair(k, s, r) {
  const p = k.pen(s.zc, s.px); p.move(s.px, 0, s.zc).ry(s.yaw); const S = s.side, X = S * (s.w / 2 + .56), n = 12, h = .262, d = .36, z0 = .2, st = { l: 'stone', c: 0xe4dfd2 }; for (let i = 0; i < n; i++) { p.box(X, 0, z0 - i * d, 1.06, (i + 1) * h, d + .01, { ...st, skip: i ? 'bk' : 'b' }); if (i % 2 === 1 && i < n - 1) pot(p, X + S * .38, (i + 1) * h, z0 - i * d, .85, r, ['leaf', 'bougain', 'mogra'][(i >> 1) % 3], [CLAY, 0x3a70b8][(i >> 1) % 2]); } const Z = z0 - n * d - .55, H = n * h; p.box(X, 0, Z, 1.06, H, 1.4, st); p.push().move(S * (s.w / 2 + .02), H, Z).ry(S * PI / 2); door(p, 0, 0, 0, .95, 1.85, s.oil, s.paint2, r, { niche: 0 }); p.pop(); const e = X + S * .52; for (let i = 0; i <= 4; i++) { const t = i / 4, z = lerp(z0, Z + .5, t), y = lerp(h, H, t); p.rod([e, y, z], [e, y + .85, z], .035, wood(0x7a5140), 5); } p.rod([e, h + .85, z0], [e, H + .85, Z + .5], .045, wood(0x94684a), 5); p.rod([e, H + .85, Z + .5], [e, H + .85, Z - .6], .045, wood(0x94684a), 5); K.lota(p, X, Z + .3, .8, H); k.goat = { ...k.perch(p, X - .05, h * 5, z0 - 4 * d), yaw: s.yaw }; // where it should not be
}
// a small court seen through its gate
function court(k, z, side, w, r) {
  const m = mid(z), x = m + side * (HALF + .1), p = k.pen(z, x); p.move(x, 0, z).ry((side < 0 ? PI / 2 : -PI / 2) + Math.atan(S3.slope(z)) * 1); const c = 0x7a5140; p.quad([-w / 2, .03, 1.2], [w / 2, .03, 1.2], [w / 2, .03, -7], [-w / 2, .03, -7], { l: 'stone', c: 0xd8dcd8, noh: 1, s: .5, sub: 1.6 }); for (const e of [-1, 1]) { const a = e * (w / 2 + .62) / 2 - e * .0, l = w / 2 - .62; p.box(a, 0, 1.0, l, 1.35, .3, { l: 'patina', c: WASH.sky, sub: 1 }); p.box(a, 1.35, 1.0, l + .04, .1, .42, { l: 'plaster', c: 0xf4f0e6 }); col(p, e * .66, 0, 1.0, 2.3, 1.2, c, PAINT.blue, 7); strut(p, e * .66, 1.4, 1.1, .55, .8); } frieze(p, 2.3, .34, 1.16, .32, 1.9, c, PAINT.blue); for (const e of [1, -1]) tiled(p, e > 0 ? [-1.25, 2.58, 1.75] : [1.25, 2.58, .25], e > 0 ? [1.25, 2.58, 1.75] : [-1.25, 2.58, .25], e > 0 ? [1.1, 3.05, 1.0] : [-1.1, 3.05, 1.0], e > 0 ? [-1.1, 3.05, 1.0] : [1.1, 3.05, 1.0], 0xaeccc4, .8); for (const e of [-1, 1]) { p.push().move(e * .54, .05, .9).ry(e * 1.25); board(p, -e * .27, 0, 0, .54, 2.1, 'teakdoor', 0xa8c8e8, e > 0 ? [0, 1, .5, 0] : [.5, 1, 1, 0], { two: 1 }); p.pop(); } p.box(0, 0, 1.4, 1.5, .16, .5, { l: 'stone', c: 0xe4dfd2 }); heads(p, [-.62, 2.28, 1.2], [.62, 2.28, 1.2], .14, 7);
  tulsi(p, -.35, .03, -1.9, 1.15, r); p.quad([-1.0, .04, -1.2], [.3, .04, -1.2], [.3, .04, -2.6], [-1.0, .04, -2.6], { l: 'rangoli', noh: 1 }, [0, 0, 1, 1]); matka(p, -w / 2 + .5, .03, .2, 1.3); matka(p, -w / 2 + .5, .03, -.4, 1.1, 0xb8603c, 0xf0e8d4); p.box(0, 0, -7.1, w, 3.4, .3, { l: 'patina', c: WASH.neel, sub: 1.6 }); door(p, -.3, .1, -6.93, 1.0, 1.9, c, PAINT.green, r); k.obst.push([k.perch(p, -w / 2 + .6, 0, 1).x, k.perch(p, -w / 2 + .6, 0, 1).z, .5], [k.perch(p, w / 2 - .5, 0, 1).x, k.perch(p, w / 2 - .5, 0, 1).z, .5]); k.court = k.perch(p, 0, .03, -1.2);
}
// a room over the lane. you walk under somebody's kitchen
function arch(k, z, r) {
  const m = mid(z), p = k.pen(z, m), D = 1.7, X = HALF + .5, y = 4.9, h = 2.35, c = 0x7a5140, o = { cut: 1, noh: 1 }; p.move(m, 0, z).ry(Math.atan(S3.slope(z))); for (const s of [-1, 1]) { p.box(s * (X - .55), 0, 0, 1.5, 4.2, D, { l: 'stone', c: 0xd8dce0, sub: 1.4 }); board(p, s * (X - .55), 1.0, D / 2 + .01, .8, 1.3, 'niche', 0xffffff); board(p, s * (X - .55), .1, D / 2 + .01, 1.46, .7, 'plinth', 0xe8e2d2, [0, 1, 1.6, 0]); for (const zz of [-D / 2 + .1, D / 2 - .1]) { p.quad([s * (X - 1.3), 2.6, zz], [s * (X - 1.3) - s * 2.0, 2.6 + 1.95, zz], [s * (X - 1.3) - s * 2.0, 4.6, zz], [s * (X - 1.3), 4.6, zz], { l: 'carved', c: 0x94684a, two: 1, ...o }); } p.box(s * (X - .55), 4.2, 0, 1.7, .3, D + .2, { l: 'plaster', c: 0xeef0ea }); for (const zz of [-.5, .5]) k.obst.push([m + s * (X - .72), z + zz, .72]); }
  const w = X * 2 + .3; p.box(0, y - .42, 0, w, .3, D + .1, { l: 'planks', c, ...o, skip: '' }); for (let i = 0; i < 15; i++) p.box((i - 7) * (w - .4) / 14, y - .16, 0, .15, .16, D + .7, { l: 'planks', c: 0x94684a, ...o, skip: '' }); p.box(0, y, 0, w, h, D, { l: 'plaster', c: WASH.neel, ...o, sub: 1.4 }); const n = 7, b = (w - .6) / n; for (let i = 0; i < n; i++) { const x = -w / 2 + .3 + (i + .5) * b, F = D / 2; p.quad([x - .48, y + .55, F + .02], [x + .48, y + .55, F + .02], [x + .48, y + 1.95, F + .02], [x - .48, y + 1.95, F + .02], { l: 'shutter', c: [P.blue, P.green, P.sea][i % 3], ...o, g: .2 }, [0, 0, 1, 1]); if (i % 3 === 1) p.quad([x - .4, y + .9, F + .05], [x + .4, y + .9, F + .05], [x + .4, y + 1.9, F + .05], [x - .4, y + 1.9, F + .05], { l: 'jali', c: 0xe8dcc8, ...o }, [0, 0, 2, 2]); for (const e of [-.55, .55]) p.box(x + e, y + .4, F + .07, .1, 1.65, .1, { l: 'planks', c, ...o }); p.box(x, y + .4, F + .12, b, .1, .24, { l: 'planks', c: 0x94684a, ...o, skip: '' }); p.box(x, y + 2.02, F + .08, b, .22, .16, { l: 'carved', c: 0xa87858, s: 1.5, ...o, skip: '' }); if (i % 2) p.bush(x, y + .72, F + .3, .3, { l: i % 4 === 1 ? 'bougain' : 'leaf', w: .2 }, 5, r); }
  for (const s of [1, -1]) p.quad([-s * (w / 2 + .3), y + h - .08, s * (D / 2 + .55)], [s * (w / 2 + .3), y + h - .08, s * (D / 2 + .55)], [s * (w / 2 + .3), y + h + .8, 0], [-s * (w / 2 + .3), y + h + .8, 0], { l: 'tiles', c: 0xaeccc4, ...o, sub: 1.4 }); lantern(k, p, 0, y - 1.35, 0, 1.2, 0xffb84a, 1); k.perches.push(k.perch(p, -1.5, y + h + .84, 0), k.perch(p, 1.9, y + h + .84, 0)); k.people.push({ ...k.perch(p, 1.55, y + .02, .3), yaw: Math.atan(S3.slope(z)), kind: 'woman' });
}
function* between(k) {
  const r = rng(1919), W3 = PLOTS.filter(s => s.side < 0), E3 = PLOTS.filter(s => s.side > 0), side = (z, s, d) => mid(z) + s * (HALF + d);
  { const m = plot('midwife'), t = plot('things'); court(k, after(m), -1, 4.2, r); yield; stair(k, t, r); yield; }
  { const z = after(E3[0]); champa(k, side(z, 1, .7), z, 4.8, 2.5, r); const p = k.pen(z, 67); p.box(side(z, 1, .5), 0, z + 1.25, .5, .44, 1.0, { l: 'stone', c: 0xe0dccf }); } yield;
  { const s = W3[4], z = after(s), x = side(z, -1, 1.6); shade(near(k, x), x, z, 'neem', { H: 7.4, R: 3.0, side: -1, r: rng(71) }); const p = k.pen(z, x); p.lathe(x, 0, z, [[1.05, 0], [1.05, .4], [1.12, .44], [1.0, .5], [.4, .5]], { l: 'plinth', c: 0xe4e0d2, s: .8 }, 14); k.obst.push([x, z, 1.1]); matka(p, x + 1.3, 0, z + .9, 1.2); } yield;
  { const s = E3.find(s => s.id === 'school'), h = E3[E3.indexOf(s) + 1], z = after(h), x = mid(z) + 6.6; shade(near(k, x), x, z, 'neem', { H: 7.6, R: 3.1, side: 1, r: rng(72) }); } yield;
  { const g = W3[W3.findIndex(s => s.id === 'gems') + 1], z = after(g); banana(near(k, side(z, -1, .8)), side(z, -1, .9), z, 1.15, r); supari(near(k, side(z, -1, 3)), side(z, -1, 3), z, r, 4); k.obst.push([side(z, -1, .8), z, .8]); } yield;
  arch(k, -110.4, r); yield;
  // strings across: leaves, marigolds, small flags in the dyer's blue
  const C = [[0x4a7cd0, 0xfaf6ea, 0x9cbcf0], [0xf0bc48, 0xfaf6ea, 0x9cc070], [0x4aa87c, 0xf0bc48, 0xfaf6ea]]; let n = 0; for (let z = -27; z > -174; z -= r.f(5.6, 7.6)) { if ((z < -79 && z > -98) || (z < -107 && z > -147)) continue; const y = r.f(5.3, 6.1), y2 = r.f(5.3, 6.1), d = r.f(-.8, .8), e = HALF + y * LEAN - .35, m = mid(z), p = k.pen(z, m), a = [m - e, y, z + d], b = [m + e, y2, z - d], t = n++ % 4; if (t === 0) flags(p, a, b, .3, 15, C[n % 3], 1.5); else if (t === 1) toran(p, a, b, .34, .5, 12); else if (t === 2) { heads(p, a, b, .4, 18); heads(p, [a[0], y - .1, z + d], [b[0], y2 - .1, z - d], .8, 18, 'thread'); } else { p.wire(a, b, .35, .012, 0x3a2418, 10); for (const q of [.18, .5, .82]) lantern(k, p, lerp(a[0], b[0], q), lerp(y, y2, q) - .35 * 4 * q * (1 - q) - .95, lerp(a[2], b[2], q), .95, [0x5a8cff, 0x2ac8b0, 0xffc040][(n + (q * 5 | 0)) % 3], q === .5); } yield; }
  // creepers that have crossed over from one house to the other, twice
  for (const [z0, l, m2] of [[-70.6, 'bougain', 34], [-157.5, 'leaf', 40]]) { const m = mid(z0), p = k.pen(z0, m), e = HALF + 1.6; for (let j = 0; j < 4; j++) { const z = z0 - j * .95, y = 4.85 + (j % 2) * .12; p.wire([m - e, y, z], [m + e, y, z], .14, .012, 0x4a3a28, 7); for (let i = 0; i < m2 / 2; i++) { const t = r(), w = Math.min(t, 1 - t); if (w > .24 && r() < .55) continue; p.bush(lerp(m - e, m + e, t), y + .05 - .14 * 4 * t * (1 - t), z + r.f(-.4, .4), .5, { l: r.chance(.62) ? l : 'leaf', w: .2 }, 2, r, .5); } for (let i = 0; i < 5; i++) { const t = r.f(.05, .95), x = lerp(m - e, m + e, t); for (let q = 0; q < 3; q++) p.bush(x, y - .3 - q * .32, z, .26, { l, w: .5 }, 1, r); } } yield; }
  // the dyer's lengths: indigo, put up to dry from a pole out of a window
  for (const [z, s, c] of [[-46.5, 1, 0x2f4a94], [-52.2, -1, 0x3a5cb0], [-160.8, 1, 0x4a6cb4]]) { const m = mid(z), p = k.pen(z, m), x0 = m + s * (HALF + 1.4), x1 = m + s * (HALF - 1.15); p.rod([x0 + s * .8, 6.1, z], [x1, 6.45, z], .04, { c: 0xcfa968, noh: 1 }, 5); for (let i = 0; i < 2; i++) { const a = lerp(x0, x1, i * .5 + .04), b = lerp(x0, x1, i * .5 + .46); p.cloth([Math.min(a, b), 3.5 + i * .4, z + .08], [Math.max(a, b), 3.5 + i * .4, z + .08], [Math.max(a, b), 6.3, z], [Math.min(a, b), 6.3, z], { l: i ? 'leher' : 'weave', c: i ? mixHex(c, 0xffffff, .3) : c, w: .55, two: 1, rip: 2, amp: .07 }, 0, 4, 6, 'top'); } } yield;
  // both ends of it
  { const z = -19.6, m = mid(z), p = k.pen(z, m); for (const [x, w] of [[-5.2, 7.2], [5.4, 7.6]]) { p.box(m + x, 0, z, w, 1.25, .34, { l: 'patina', c: WASH.sky, sub: 1.4 }); p.box(m + x, 1.25, z, w + .06, .1, .46, { l: 'plaster', c: 0xf4f0e6 }); } for (const s of [-1, 1]) { p.box(m + s * 1.35, 0, z, .55, 1.9, .55, { l: 'plaster', c: 0xeef0ea }); p.lathe(m + s * 1.35, 1.9, z, [[.3, 0], [.38, .08], [.2, .2], [.3, .42], [.2, .66], [.01, .8]], { l: 'plaster', c: 0xf4f0e6 }, 10); k.obst.push([m + s * 1.35, z, .5]); } for (let i = 0; i < 22; i++) p.bush(m - 8.6 + i * .8 + (i > 8 ? 1.2 : 0), 1.35, z, .5, { l: i % 5 ? 'bougain' : 'leaf', w: .25 }, 2, r); p.quad([m - 7, .015, -4], [m + 7, .015, -4], [m + 7, .015, -19.4], [m - 7, .015, -19.4].map(v => v), { l: 'earth', c: 0x84a078, noh: 1, sub: 3 }); }
  yield; for (let i = 0; i < 5; i++) banana(near(k, 60), mid(-15) - 6 + i * 3.1, -14.6 + (i % 2) * 2.2, r.f(.85, 1.1), r); { const p = k.pen(-9, 62); for (let j = 0; j < 5; j++) for (let i = 0; i < 11; i++) p.bush(mid(-10) - 6 + i * 1.2, .2, -5.6 - j * 1.2, .34, { l: 'leaf', w: .15 }, 2, r); } yield;
  house(k, { side: -1, w: 10.4, D: 7, zc: -179.6, px: mid(-179) + .2, yaw: Math.atan(S3.slope(-178)) * .5, rr: rng(977), fl: 'VG', roofk: 'T', wash: W.neel, paint: P.green, paint2: P.blue, otla: 'swing', dx: 0, vine: 'bougain' }); yield;
  { const p = k.pen(-178, 72); for (const [x, w, c] of [[70.4, 7.4, WASH.haldi], [51.4, 5.6, WASH.moss]]) { p.box(x, 0, -178.4, w, 1.7, .34, { l: 'patina', c, sub: 1.4 }); p.box(x, 1.7, -178.4, w + .06, .1, .46, { l: 'plaster', c: 0xf4f0e6 }); for (let i = 0; i < 12; i++) p.bush(x - w / 2 + r() * w, 1.8, -178.4, .5, { l: r.pick(['bougain', 'leaf']), w: .25 }, 2, r); } } banana(near(k, 70), 69.6, -181.4, 1.15, r); banana(near(k, 73), 73, -183, 1.0, r); coco(near(k, 71), 71.4, -185, 10.5, r, true); shade(near(k, 51), 51, -183, 'mango', { H: 8, R: 3.2, side: -1, r: rng(73) }); yield;
}
// the quarter goes on behind: other people's roofs
function* behind(k) {
  const r = rng(515), pal = Object.values(WASH);
  const block = (x, z, w, h, d, yaw) => {
    const p = k.pen(z, x), c = r.pick(pal), tile = r.pick(TILE); p.push().move(x, 0, z).ry(yaw); p.box(0, 0, 0, w, h, d, { l: r.chance(.5) ? 'patina' : 'plaster', c, sub: 2.8, top: { l: 'terrace', c: 0xe8dcc8, sub: 2.6 } });
    for (const [q, L] of [[0, w], [PI / 2, d], [-PI / 2, d]]) { p.push().ry(q).move(0, 0, (q ? w : d) / 2); for (let y = 1.0; y < h - 1.7; y += 2.8) for (let i = 0; i < Math.round(L / 2.4); i++) { const X = ((i + .5) / Math.round(L / 2.4) - .5) * L; p.quad([X - .42, y, .03], [X + .42, y, .03], [X + .42, y + 1.4, .03], [X - .42, y + 1.4, .03], { l: r.chance(.6) ? 'shutter' : 'window', c: r.pick([P.blue, P.green, P.sea, P.ink]), fit: 1, noh: 1, e: r.chance(.3) ? .4 : 0 }); p.box(X, y + 1.42, .08, 1.1, .1, .3, wood(0x8a5c42, { skip: 'kb' })); } p.pop(); }
    if (r.chance(.62)) { const H = r.f(1.2, 1.9), A = w / 2 + .3; tiled(p, [-A, h - .1, d / 2 + .5], [A, h - .1, d / 2 + .5], [A, h + H, 0], [-A, h + H, 0], tile, 1.5, { noh: 0 }); tiled(p, [A, h - .1, -d / 2 - .5], [-A, h - .1, -d / 2 - .5], [-A, h + H, 0], [A, h + H, 0], tile, 2, { noh: 0 }); for (const e of [-1, 1]) { const o2 = { l: 'plaster', c }, a = p.v(e * w / 2, h, d / 2, e, 0, 0, 0, 0, o2), b = p.v(e * w / 2, h, -d / 2, e, 0, 0, 2, 0, o2), t = p.v(e * w / 2, h + H - .05, 0, e, 0, 0, 1, .6, o2); e > 0 ? p.tri(a, b, t, o2) : p.tri(b, a, t, o2); } if (r.chance(.4)) for (let i = 0; i < 10; i++) { const t = r(); p.bush(r.f(-w / 3, w / 3), h + H * (1 - t) + .15, d / 2 * t, .6, { l: 'leaf', w: .1 }, 2, r, .4); } }
    else { for (const [X, Z, a, b] of [[-w / 2 + .1, 0, .2, d], [w / 2 - .1, 0, .2, d], [0, d / 2 - .1, w, .2], [0, -d / 2 + .1, w, .2]]) p.box(X, h, Z, a, .5, b, { l: 'plaster', c: 0xf0ece0 }); const t = r.i(0, 3); p.push().move(0, h + .01, 0); if (t === 0) { for (const e of [-1.6, 1.6]) p.rod([e, 0, 0], [e, 1.9, 0], .04, { c: 0xb8905c, noh: 1 }, 4); washing(p, -1.5, 1.5, 1.85, 0, r, 4, 1.4); } else if (t === 1) charpai(p, r.f(-1, 1), 0, 0, r() * 3, r.pick(RAGS)); else if (t === 2) p.box(r.f(-1, 1), 0, 0, 2.2, .05, 1.6, { l: 'mound', c: r.pick([0xc83020, 0xe0a030]), noh: 1 }); else for (let i = 0; i < 5; i++) pot(p, r.f(-w / 3, w / 3), 0, r.f(-d / 4, d / 4), r.f(1.2, 1.8), r, r.pick(['leaf', 'bougain', 'mango'])); p.pop(); }
    p.pop();
  };
  const taken = (s, x, z, w) => (z - w / 2 < ROAD.z + 6 + (s < 0 ? 14.6 : 3) && z + w / 2 > ROAD.z - (s < 0 ? 17 : 17) && (s < 0 ? x > 26 : x > 70));
  for (const s of [-1, 1]) for (let row = 0; row < (s < 0 ? 3 : 2); row++) for (let z = -18; z > -226;) { const w = r.f(5.8, 8.6), zc = z - w / 2, sq = s < 0 && zc < -109 && zc > -147 ? 8 : 0, x = mid(zc) + s * (HALF + 11.4 + row * 8.2 + sq); z -= w + r.f(.2, 1.4); if (x < 27 || taken(s, x, zc, w)) continue; block(x, zc, 6.6, r.f(3.4, 7.4), w, 0); if (r.chance(.22)) coco(near(k, x + 4), x + s * 4.0, zc - w / 2, r.f(9, 12), r, true); yield; }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { block(mid(-190) - 12 + i * 8 + r.f(-.4, .4), -192 - j * 9.4 + r.f(-.6, .6), 6.8, r.f(3.4, 7.8), 7.4, r.f(-.08, .08)); yield; }
}
export default {
  id: 'third', shops: SHOPS, box: [4, 92, -2, -232], ground: { dirt: DIRT, half: 9 },
  life,
  *build(k) { light(k); yield* road(k); gate(k, -95.6); yield; for (const s of PLOTS) if (!s.id) { house(k, s); yield; } yield* square(k); yield* between(k); yield* behind(k); },
};
