// Well Street: an old quarter of oiled teak and blue whitewash, a few minutes' walk from the noise and sixty years behind it. The plan of
// it is here; the joinery is in well-kit.js, the shops in well-shops.js, the square and the well in well-square.js, the way there in
// well-road.js, and whoever moves in well-life.js.
import { rng, TAU, PI, lerp, mixHex, HALF, LEAN, ROAD, STREETS } from './util.js';
import { house, plots, tiled, TILE, FLOOR, S3, mid, WASH, PAINT, RAGS, matka, pot, tulsi, wood, washing, flags, heads, door, win, board, charpai } from './well-kit.js';
import { road, gate, near, horse } from './well-road.js';
import { SHOP } from './well-shops.js';
import { shade, coco, banana, supari } from './trees.js';
import { toran, lantern } from './raj.js';

const W = WASH, P = PAINT;
// from the near end to the far one, west side and then east. x tells what stands in the gap after a house
const PLAN = [
  { side: -1, w: 7.2, fl: 'GV', roofk: 'T', wash: W.sky, paint: P.green, paint2: P.blue, vine: 'bougain', south: 1 },
  { side: -1, w: 7.2, id: 'midwife', gap: 4.6 },
  { side: -1, w: 7.4, fl: 'VW', roofk: 'S', wash: W.haldi, paint: P.blue, paint2: P.sea, otla: 'swing', south: 1, mural: 'mural2' },
  { side: -1, w: 8.0, id: 'things' },
  { side: -1, w: 6.8, fl: 'GB', roofk: 'T', wash: W.moss, paint: P.sea, paint2: P.ink, gap: 3.4 },
  { side: -1, w: 7.6, id: 'clay', south: 1 },
  { side: 1, w: 7.0, fl: 'BG', roofk: 'T', wash: W.lime, paint: P.blue, paint2: P.green, south: 1, gap: 3.4 },
  { side: 1, w: 8.0, id: 'quilts', south: 1 },
  { side: 1, w: 7.2, fl: 'W', roofk: 'T', wash: W.neel, paint: P.green, paint2: P.leaf, otla: 'loom' },
  { side: 1, w: 7.4, id: 'locks' },
  { side: 1, w: 6.6, fl: 'BV', roofk: 'T', wash: W.chalk, paint: P.ink, paint2: P.sea },
  { side: 1, w: 6.8, fl: 'G', roofk: 'F', wash: W.brick, paint: P.green, paint2: P.blue, otla: 'bed', vine: 'mango' },
  { side: 1, w: 7.8, id: 'khadi', south: 0 },
  // above the tram road
  { side: -1, z0: -94.3, w: 7.4, id: 'letters', south: 1 },
  { side: -1, w: 7.0, fl: 'VG', roofk: 'T', wash: W.neel, paint: P.leaf, paint2: P.sea, gap: 2.4 },
  { side: -1, z0: -112.6, w: 8.4, half: 12.2, fl: 'WV', roofk: 'S', wash: W.haldi, paint: P.blue, paint2: P.green, south: 1, otla: 'swing', saw: 0 },
  { side: -1, w: 8.2, half: 12.2, fl: 'GG', roofk: 'T', wash: W.chalk, paint: P.sea, paint2: P.blue, saw: 0 },
  { side: -1, w: 7.6, half: 12.2, id: 'sweets' },
  { side: -1, z0: -145.4, w: 7.2, id: 'gems', south: 1 },
  { side: -1, w: 7.0, fl: 'VW', roofk: 'T', wash: W.moss, paint: P.blue, paint2: P.sea, vine: 'leaf' },
  { side: -1, w: 7.6, id: 'inlay' },
  { side: -1, w: 7.0, fl: 'GV', roofk: 'T', wash: W.sky, paint: P.green, paint2: P.ink },
  { side: 1, z0: -94.3, w: 7.4, id: 'stars', south: 1 },
  { side: 1, w: 7.2, fl: 'GW', roofk: 'S', wash: W.sea, paint: P.ink, paint2: P.blue, gap: 11.2 },
  { side: 1, w: 13, half: 6.2, id: 'school', south: 1, saw: 0 },
  { side: 1, w: 7.0, half: 5.2, fl: 'VG', roofk: 'T', wash: W.lime, paint: P.green, paint2: P.sea, gap: 3.2 },
  { side: 1, w: 7.2, fl: 'BW', roofk: 'S', wash: W.neel, paint: P.leaf, paint2: P.green, south: 1, otla: 'grain' },
  { side: 1, w: 7.0, fl: 'V', roofk: 'T', wash: W.haldi, paint: P.sea, paint2: P.blue, vine: 'bougain' },
  { side: 1, w: 7.4, fl: 'WG', roofk: 'T', wash: W.chalk, paint: P.blue, paint2: P.leaf, otla: 'swing' },
];
const PLOTS = plots(PLAN);
// a shop is a house with its front wall taken out. the street lays it, this builds it
const SHOPS = PLOTS.filter(s => s.id).map(s => { const o = Object.assign(s, { open: 1, a: '', emblem: null, wares() { } }, SHOP[s.id], { gap: 0 }); if (!o.build) o.build = (k, p, q) => { q.px = q.x; q.rr = o.rr; house(k, q); if (q.a) k.board(q, k.pen(q.z, q.x)); if (q.after) q.after(k, p, q); }; return o; });

// ---- the ground: flags worn round, sunk in the same dust as everywhere, with a course of brick along each side and moss where the sun does not come
const DIRT = /* glsl */`{ float on=1.-smoothstep(3.7,4.6,abs(q.y-(${ROAD.z})));
  vec2 c=vec2(0.,q.y*1.72+n2*.30+.35*sin(u*1.3)+.2*sin(q.y*2.1)); float row=floor(c.y), k=fract(sin(row*91.7)*437.5); c.x=u*mix(1.15,1.9,k)+k*7.+(n3-.5)*.34; vec2 id=vec2(floor(c.x),row), f=fract(c); float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5), e=min(min(f.x,1.-f.x)*.8,min(f.y,1.-f.y)*.6)+(n3-.5)*.07, side=1.-smoothstep(2.12,2.36,au+(n2-.5)*.2);
  vec3 st=mix(vec3(.196,.190,.190),vec3(.300,.280,.250),h*h+n*.2)*(.78+n3*.44); st=mix(st,vec3(.150,.186,.124),smoothstep(.46,.74,n2*.6+n*.5+(h-.5)*.3)*.6);
  float sunk=smoothstep(.42,.60,n*.74+n3*.30+h*.12-.03); float flag=smoothstep(.015,.075,e)*side*(1.-sunk*.9)*(1.-on); alb=mix(alb,st,flag*.92); alb=mix(alb,vec3(.120,.112,.074),(1.-smoothstep(.0,.045,e))*.55*(1.-on)*(1.-sunk*.8)*side);
  float bb=smoothstep(2.34,2.40,au)*(1.-smoothstep(2.76,2.82,au)); vec2 b=vec2(q.y*4.1,(au-2.37)*4.6); b.x+=.5*mod(floor(b.y),2.); vec2 g=fract(b); float bh=fract(sin(dot(floor(b),vec2(41.3,17.7)))*9137.3), be=smoothstep(.04,.16,min(min(g.x,1.-g.x),min(g.y,1.-g.y))); alb=mix(alb,mix(vec3(.236,.118,.084),vec3(.330,.184,.126),bh)*(.8+n3*.4),bb*be*(1.-on)*(1.-smoothstep(.52,.68,n2))*.86);
  float moss=smoothstep(2.6,3.9,au+(n2-.5)*1.6)*smoothstep(.40,.62,n)*(1.-on); alb=mix(alb,vec3(.168,.204,.110)*(.8+n3*.5),moss*.55);
  float tr=smoothstep(29.,33.,q.x)*on, rl=abs(abs(q.y-(${ROAD.z}))-1.5), sb=1.-smoothstep(1.02,1.12,rl+(n2-.5)*.2); vec2 a=vec2(q.x*3.4,q.y*5.2); a.x+=.5*mod(floor(a.y),2.); vec2 w=fract(a); float ah=fract(sin(dot(floor(a),vec2(27.1,61.7)))*5137.3), ae=smoothstep(.05,.2,min(min(w.x,1.-w.x),min(w.y,1.-w.y))); alb=mix(alb,mix(vec3(.130,.128,.134),vec3(.232,.220,.206),ah)*mix(.55,1.,ae)*(.8+n3*.4),sb*tr*(1.-smoothstep(.50,.72,n2*.7+n*.35))*.85); }`;

// ---- what stands between the houses, and over the lane -----------------------------------------------------------------------
function* between(k) {
  const r = rng(1919), at = z => mid(z), edge = (z, s, d = 0) => at(z) + s * (HALF + d);
  yield;
}
// the quarter goes on behind: other people's roofs
function* behind(k) {
  const r = rng(515), pal = Object.values(WASH);
  const block = (x, z, w, h, d, yaw) => {
    const p = k.pen(z, x), c = r.pick(pal), tile = r.pick(TILE); p.push().move(x, 0, z).ry(yaw); p.box(0, 0, 0, w, h, d, { l: 'patina', c, sub: 2.8, top: { l: 'terrace', c: 0xe8dcc8, sub: 2.6 } });
    for (const [q, L] of [[0, w], [PI / 2, d], [-PI / 2, d]]) { p.push().ry(q).move(0, 0, (q ? w : d) / 2); for (let y = 1.0; y < h - 1.7; y += 2.8) for (let i = 0; i < Math.round(L / 2.4); i++) { const X = ((i + .5) / Math.round(L / 2.4) - .5) * L; p.quad([X - .42, y, .03], [X + .42, y, .03], [X + .42, y + 1.4, .03], [X - .42, y + 1.4, .03], { l: r.chance(.6) ? 'shutter' : 'window', c: r.pick([P.blue, P.green, P.sea, P.ink]), fit: 1, noh: 1, e: r.chance(.3) ? .4 : 0 }); p.box(X, y + 1.42, .08, 1.1, .1, .3, wood(0x8a5c42, { skip: 'kb' })); } p.pop(); }
    if (r.chance(.62)) { const H = r.f(1.2, 1.9), A = w / 2 + .3; tiled(p, [-A, h - .1, d / 2 + .5], [A, h - .1, d / 2 + .5], [A, h + H, 0], [-A, h + H, 0], tile, 1.5, { noh: 0 }); tiled(p, [A, h - .1, -d / 2 - .5], [-A, h - .1, -d / 2 - .5], [-A, h + H, 0], [A, h + H, 0], tile, 2, { noh: 0 }); for (const e of [-1, 1]) { const o2 = { l: 'patina', c }, a = p.v(e * w / 2, h, d / 2, e, 0, 0, 0, 0, o2), b = p.v(e * w / 2, h, -d / 2, e, 0, 0, 2, 0, o2), t = p.v(e * w / 2, h + H - .05, 0, e, 0, 0, 1, .6, o2); e > 0 ? p.tri(a, b, t, o2) : p.tri(b, a, t, o2); } if (r.chance(.4)) for (let i = 0; i < 10; i++) { const t = r(); p.bush(r.f(-w / 3, w / 3), h + H * (1 - t) + .15, d / 2 * t, .6, { l: 'leaf', w: .1 }, 2, r, .4); } }
    else { for (const [X, Z, a, b] of [[-w / 2 + .1, 0, .2, d], [w / 2 - .1, 0, .2, d], [0, d / 2 - .1, w, .2], [0, -d / 2 + .1, w, .2]]) p.box(X, h, Z, a, .5, b, { l: 'plaster', c: 0xf0ece0 }); const t = r.i(0, 3); p.push().move(0, h + .01, 0); if (t === 0) { for (const e of [-1.6, 1.6]) p.rod([e, 0, 0], [e, 1.9, 0], .04, { c: 0xb8905c, noh: 1 }, 4); washing(p, -1.5, 1.5, 1.85, 0, r, 4, 1.4); } else if (t === 1) charpai(p, r.f(-1, 1), 0, 0, r() * 3, r.pick(RAGS)); else if (t === 2) p.box(r.f(-1, 1), 0, 0, 2.2, .05, 1.6, { l: 'mound', c: r.pick([0xc83020, 0xe0a030]), noh: 1 }); else for (let i = 0; i < 5; i++) pot(p, r.f(-w / 3, w / 3), 0, r.f(-d / 4, d / 4), r.f(1.2, 1.8), r, r.pick(['leaf', 'bougain', 'mango'])); p.pop(); }
    p.pop();
  };
  const taken = (s, x, z, w) => (z - w / 2 < ROAD.z + 6 + (s < 0 ? 14.6 : 3) && z + w / 2 > ROAD.z - (s < 0 ? 17 : 17) && (s < 0 ? x > 26 : x > 70));
  for (const s of [-1, 1]) for (let row = 0; row < (s < 0 ? 3 : 2); row++) for (let z = -18; z > -206;) { const w = r.f(5.8, 8.6), zc = z - w / 2, sq = s < 0 && zc < -109 && zc > -147 ? 8 : 0, x = mid(zc) + s * (HALF + 11.4 + row * 8.2 + sq); z -= w + r.f(.2, 1.4); if (x < 27 || taken(s, x, zc, w)) continue; block(x, zc, 6.6, r.f(3.4, 7.4), w, 0); if (r.chance(.22)) coco(near(k, x + 4), x + s * 4.0, zc - w / 2, r.f(9, 12), r, true); yield; }
}
export default {
  id: 'third', shops: SHOPS, box: [4, 92, -2, -232], ground: { dirt: DIRT, half: 9 },
  *build(k) { yield* road(k); gate(k, -95.6); yield; for (const s of PLOTS) if (!s.id) { house(k, s); yield; } yield* between(k); yield* behind(k); },
};
