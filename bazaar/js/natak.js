// Natak Road: the players' quarter. Everybody here is somebody else after six. The plan of it is here, the fourteen places in natak-shops.js,
// the brushwork in natak-kit.js, the tram road in natak-road.js and whoever moves on it in natak-ride.js.
import { rng, PI, HALF, LEAN, ROAD, STREETS } from './util.js';
import { GD, tube } from './kit.js';
import { WARES } from './shops.js';
import { road, roofs, DIRT } from './natak-road.js';
import { ride } from './natak-ride.js';
import { SHOP, theater, circus } from './natak-shops.js';
import { big, face, frame, bills, RED, TURQ, GOLD, CREAM, ROSE } from './natak-kit.js';
import { near } from './well-road.js';
import { gulmohar, shade, coco } from './trees.js';

const S2 = STREETS.second, mid = S2.mid, BLUE = 0x5878a8, LEAF = 0x7a9c68, SAF = 0xe89848;
// from the near end to the far one, each side by itself. what has an id is a shop; in the rest live those who are not on tonight
const PLAN = [
  { side: 1, w: 8.2, id: 'edward' }, { side: 1, w: 6.8, wall: LEAF, sh: RED, roof: 'T', roofc: 0xc8583c, up: 1, k: ['J'], ware: 'flower', top: 'face', c1: ROSE, c2: GOLD }, { side: 1, w: 7.6, id: 'tache', gap: 3.4 },
  { side: 1, w: 7.6, id: 'costume' }, { side: 1, w: 7.0, wall: CREAM, sh: TURQ, roof: 'F', up: 2, k: ['P', 'G'], ware: 'tailor', top: 'masks' }, { side: 1, w: 7.8, id: 'rockets' }, { side: 1, w: 6.6, wall: SAF, sh: BLUE, roof: 'T', roofc: 0x3f8f88, up: 1, k: ['G'], ware: 'soda', top: 'wash' },
  { side: 1, z0: -94.4, w: 7.8, id: 'bakery', gap: 3.2 }, { side: 1, w: 7.2, wall: ROSE, sh: TURQ, roof: 'F', up: 2, k: ['J', 'P'], ware: 'gramo', top: 'face', c1: TURQ, c2: RED }, { side: 1, w: 7.6, id: 'drums' }, { side: 1, w: 6.8, wall: 0xf0d080, sh: RED, roof: 'T', roofc: 0xb8502c, up: 1, k: ['M'], ware: 'umbrella', top: 'wash' },
  { side: 1, w: 7.6, id: 'teeth', gap: 3.2 }, { side: 1, w: 7.8, id: 'peep' }, { side: 1, w: 7.2, wall: TURQ, sh: RED, roof: 'F', up: 1, k: ['G'], ware: 'toys', top: 'masks' }, { side: 1, w: 7.0, wall: 0xd8684c, sh: 0x3a5a88, roof: 'T', roofc: 0xd07048, up: 1, k: ['J'], ware: 'parrot', top: 'wash' },
  { side: -1, w: 7.2, wall: ROSE, sh: 0x3a7a78, roof: 'T', roofc: 0xc8583c, up: 1, k: ['G'], ware: 'chai', top: 'wash' }, { side: -1, w: 9.6, id: 'hoarding', gap: 3.2 }, { side: -1, w: 7.8, id: 'magic' }, { side: -1, w: 7.0, wall: GOLD, sh: RED, roof: 'F', up: 1, k: ['D'], ware: 'books', top: 'masks' }, { side: -1, w: 7.6, id: 'harmonium' }, { side: -1, w: 7.0, wall: LEAF, sh: 0x7a2038, roof: 'F', up: 2, k: ['P', 'J'], ware: 'tailor', top: 'face', c1: GOLD, c2: BLUE }, { side: -1, w: 6.8, wall: CREAM, sh: RED, roof: 'T', roofc: 0x3f8f88, up: 1, k: ['M'], ware: 'flower', top: 'wash' },
  { side: -1, z0: -111.4, w: 7.4, id: 'circus' },
  { side: -1, z0: -132.4, w: 8.8, id: 'akhara', gap: 3.2 }, { side: -1, w: 7.2, wall: TURQ, sh: GOLD, roof: 'F', up: 2, k: ['J', 'G'], ware: 'umbrella', top: 'face', c1: RED, c2: TURQ }, { side: -1, w: 7.0, wall: SAF, sh: 0x3a5a88, roof: 'T', roofc: 0xb8502c, up: 1, k: ['G'], ware: 'soda', top: 'wash' }, { side: -1, w: 7.0, wall: ROSE, sh: RED, roof: 'F', up: 1, k: ['P'], ware: 'chai', top: 'masks' },
  { side: -1, z0: -166, w: 7, id: 'natak' },
];
const GAPS = []; { const at = { '-1': S2.z0 - 1, '1': S2.z0 - 1 }; for (const s of PLAN) { if (s.z0 === undefined) s.z0 = at[s.side]; if (s.z0 > ROAD.z - 5.4 && s.z0 - s.w < ROAD.z + 5.4) s.z0 = ROAD.z - 5.6; at[s.side] = s.z0 - s.w - (s.gap || 0) - .05; if (s.gap) GAPS.push([s.side, s.z0 - s.w - s.gap / 2]); } }
const TENT = { x: -186, z: -115 };
SHOP.natak = { a: 'Victoria Natak Mandali', c: 'TONIGHT AT NINE', p: [0x7a1420, 0xffe2a0, 0x2c0408], build(k, p, s) { theater(k, s, mid(-175) - .4, -175.2); } };
SHOP.circus = { a: 'Great Damoo Circus', c: 'TONIGHT, GOD WILLING', p: [0xb82c24, 0xffeab0, 0x3a0804], build(k, p, s) { // a gate of two painted posts, and the tent behind it
  circus(k, TENT.x, TENT.z); const r = rng(77); for (const e of [-1, 1]) { for (let i = 0; i < 6; i++) p.lathe(e * 3.4, i * .8, 0, [[.24, 0], [.24, .8]], { c: i % 2 ? RED : CREAM, noh: 1, g: .3 }, 10); p.ball(e * 3.4, 5.05, 0, .36, GD, .36, .36, 10); const w = p.world(e * 3.4, 0, 0); k.obst.push([w[0], w[2], .4]); p.push().move(e * 2.35, 1.6, .05); face(p, 1.5, { w: 1.2, h: 1.7, back: e > 0 ? TURQ : GOLD, sari: e > 0 ? RED : TURQ, rays: 0 }); frame(p, 1.8, 2.55); p.pop(); }
  k.board(s, k.pen(s.z, s.x)); } };
const SHOPS = PLAN.filter(s => s.id).map(s => ({ skin: 'plaster', wares() { }, ...s, ...SHOP[s.id], gap: 0 }));

// ---- the roofs of those who are not on tonight
const wash = (q, r) => { const C = [RED, TURQ, GOLD, 0xf8f0e0, ROSE, BLUE]; for (const e of [-2.6, 2.6]) q.rod([e, 0, 0], [e, 2.3, 0], .05, { l: 'planks', c: 0xb88454 }, 5); q.rod([-2.6, 2.2, 0], [2.6, 2.2, 0], .02, { c: 0xe8d8b0, noh: 1 }, 3); for (let i = 0; i < 6; i++) { const x = -2.3 + i * .8, h = r.f(1.1, 1.8); q.cloth([x, 2.2 - h, .1], [x + .7, 2.2 - h, .14], [x + .68, 2.2, 0], [x, 2.2, 0], { l: r.pick(['bandhani', 'weave', 'ajrakh']), c: C[i], noh: 1, two: 1, w: .15 }, .1, 2, 3); } };
const masks = q => { for (const [x, c, e] of [[-1.15, CREAM, 1], [1.15, RED, -1]]) { q.rod([x, 0, -.2], [x, 1.4, -.2], .07, GD, 5); q.push().move(x, 1.9, 0); q.push().rx(PI / 2); q.lathe(0, 0, 0, [[.95, 0], [.95, .1], [.6, .32], [.01, .38]], { c, g: .5, noh: 1 }, 18, 1, 1.25); q.pop(); for (const d of [-1, 1]) q.ball(d * .34, .28, .3, .2, { c: 0x2a1418, noh: 1 }, .16, .06, 8); tube(q, Array.from({ length: 7 }, (_, i) => { const t = i / 3 - 1; return [t * .46, -.45 + e * (t * t * .26 - .06), .3 - t * t * .06]; }), t => .03 + .08 * Math.sin(t * PI), { c: e > 0 ? 0xb01828 : GOLD, noh: 1 }, 5); q.pop(); } };
const top = (k, p, s, y) => big(p, s, y, 0, -1.7, q => { if (s.top === 'face') { for (const x of [-1.6, 1.6]) q.rod([x, 0, -.1], [x, 1, -.1], .08, { l: 'planks', c: 0xb07040 }, 5); q.push().move(0, 2.7, 0); face(q, 3, { w: 1.4, h: 1.35, back: s.c1, sari: s.c2 }); frame(q, 4.2, 4.05); q.pop(); } else if (s.top === 'masks') masks(q); else wash(q, s.r); });
function* fillers(k) {
  const f = Object.create(k); f.board = () => { }; let i = 0; for (const o of PLAN) if (!o.id) {
    const zc = o.z0 - o.w / 2, m = S2.slope(zc), a = Math.atan(m), r = rng(5200 + i * 41), saw = .06 + r() * .08, s = { bal: 'A', rail: 'jali', trim: 0xfff0d0, front: ['cusp', 'post', 'iron'][i % 3], back: ['shelfcloth', 'posters', 'shelfbottle', 'carved'][i % 4], paint: o.sh, paint2: GOLD, skin: 'plaster', D: 7, a: '', id: 'x' + i, i, r, zc, z: zc, x: mid(zc) + o.side * (HALF * Math.hypot(1, m) + .05), yaw: o.side < 0 ? PI / 2 + a - saw : -PI / 2 + a + saw, wares: (p, q, w, y) => WARES[o.ware](p, q, w, y), emblem: top, ...o }; i++; FILL[PLAN.indexOf(o)] = s; f.house(s); yield;
  }
}
// ---- strings of paper over the road, one tune of three colors
function strings(k) {
  const r = rng(404), C = [RED, GOLD, TURQ, 0xfff4e0, ROSE]; for (const z of [-27, -38, -49, -60, -71, -82, -98, -109, -121, -133, -144, -155, -165]) { const m = mid(z), p = k.pen(z, m), a = [m - 5, r.f(6.2, 7), z + r.f(-1.5, 1.5)], b = [m + 5, r.f(6.2, 7), z + r.f(-1.5, 1.5)], at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 1.0 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], n = 20; tube(p, Array.from({ length: 9 }, (_, i) => at(i / 8)), .02, { c: 0xe8dcc0, noh: 1 }, 3); for (let i = 0; i < n; i++) { const q = at((i + .5) / n), w = .19; p.quad([q[0] - w, q[1] - .02, q[2]], [q[0] + w, q[1] - .02, q[2]], [q[0] + .02, q[1] - .5, q[2] + .12], [q[0] - .02, q[1] - .5, q[2] + .12], { c: C[i % C.length], noh: 1, two: 1, w: .2 }); } }
}
// ---- the wire: from a mast by the road to the room at the top of the Victoria
function wire(k) {
  const t = k.tower; if (!t) return; const z = -150, x = mid(z) + 4.9, p = k.pen(z, x), y = t.y + .3; p.lathe(x, 0, z, [[.16, 0], [.1, y]], { l: 'planks', c: 0xc08450 }, 8); p.box(x, y - .4, z, 1.1, .1, 1.1, { l: 'planks', c: 0xb07040 }); for (let i = 1; i < 26; i++) p.rod([x - .24, i * .42, z + .12], [x + .24, i * .42, z + .12], .022, { c: 0xd8b070, noh: 1 }, 3); const P = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [x + (t.x - x) * u, y - .5 * 4 * u * (1 - u), z + (t.z + 1.4 - z) * u]; }); tube(p, P, .03, { c: 0xf0e4c8, noh: 1 }, 4); k.rope = { a: P[0], b: P[12], sag: .5 }; k.obst.push([x, z, .3]);
}
const GROUND = DIRT + /* glsl */`{ float st=(1.-smoothstep(5.2,6.6,abs(u)))*smoothstep(4.0,5.2,abs(q.y-(${ROAD.z}))); alb=mix(alb,alb*vec3(1.04,.80,.62),st*(.62+.38*smoothstep(1.2,3.6,abs(u)+(n2-.5)*1.4)));
  float ring=length((q-vec2(${TENT.x.toFixed(1)},${TENT.z.toFixed(1)}))); alb=mix(alb,vec3(.46,.30,.17)*(.85+n3*.3),(1.-smoothstep(12.,17.,ring))*.55);
  float aud=smoothstep(-177.,-175.5,q.x)*(1.-smoothstep(-158.,-156.5,q.x))*smoothstep(-21.,-19.5,q.y)*(1.-smoothstep(-9.5,-8.,q.y)); vec2 mt=vec2(q.x*.42,q.y*.62); vec2 mf=fract(mt); float mh=fract(sin(dot(floor(mt),vec2(12.98,78.2)))*43758.5), me=smoothstep(.05,.09,min(min(mf.x,1.-mf.x),min(mf.y,1.-mf.y))); vec3 mc=mix(vec3(.50,.36,.18),mh>.6?vec3(.46,.12,.08):vec3(.14,.32,.31),step(.35,mh)*.75)*(.9+.2*step(.5,fract(q.x*3.))); alb=mix(alb,mc,aud*me*.7*(1.-smoothstep(.6,.75,n)));
  vec2 pc=q*4.6; vec2 pi=floor(pc); float ph=fract(sin(dot(pi,vec2(41.3,17.7)))*9137.3); vec2 pf=fract(pc)-.5; float bit=step(.90,ph)*(1.-smoothstep(.20,.27,max(abs(pf.x+pf.y*.5),abs(pf.y)))); float hh=fract(ph*97.); vec3 cc=hh<.33?vec3(.62,.10,.05):hh<.66?vec3(.08,.38,.36):vec3(.78,.52,.10); alb=mix(alb,cc,bit*st*.85); }`;
// ---- whoever has a bare wall to the south has let it: a face three metres high, and bills up to where a boy can reach
function* walls(k) {
  const r = rng(888); let n = 0; for (const [i, s] of PLAN.entries()) {
    const q = PLAN[i - 1], open = !q || q.side !== s.side || q.gap || s.z0 < ROAD.z - 5 && q.z0 > ROAD.z; if (!open || s.id === 'edward' || s.id === 'natak' || s.id === 'circus') continue; const zc = s.z0 - s.w / 2, a = Math.atan(S2.slope(zc)), h = k.shops[s.id] || FILL[i], p = k.pen(s.z0, h.x); if (!h) continue;
    p.move(h.x, 0, h.z).ry(h.yaw).lean(LEAN).move(s.side * (s.w / 2 + .05), 0, -3.4).ry(s.side * PI / 2); bills(p, -2.9, 2.9, .5, 2.5, .02, r); p.push().move(0, 4.6, .02); const [b, c] = [[TURQ, RED], [GOLD, TURQ], [ROSE, GOLD], [RED, TURQ]][n++ % 4]; face(p, 2.7, { w: 1.9, h: 1.42, back: b, sari: c, rays: b === GOLD ? CREAM : GOLD, e: .16 }); frame(p, 5.1, 3.85); p.pop(); yield;
  }
}
const FILL = [];
function* build(k) {
  const r = rng(1931), side = (z, s, d) => mid(z) + s * (HALF + d); yield* road(k); yield* fillers(k); yield* walls(k); strings(k); yield; wire(k); yield;
  for (const [i, [s, z]] of GAPS.entries()) { const x = side(z, s, 1.5); if (i % 2) shade(near(k, x), x, z, 'neem', { H: 7.6, R: 2.9, side: s, r: rng(60 + i) }); else gulmohar(near(k, x), x, z, { H: 7, R: 3.2, side: s, r: rng(80 + i) }); yield; const p = k.pen(z - 1, x); p.move(side(z, s, 4), 0, z - 1.4); bills(p, -3, 3, .1, 2.4, 0, r); yield; }
  for (const [x, z, kind] of [[-180, -100, 1], [-190, -101, 0], [-192, -130, 0], [-179, -17.5, 2], [-181, -10, 2], [-153, -16, 2]]) { if (kind === 1) gulmohar(near(k, x), x, z, { H: 7, R: 3.4, side: -1, r: rng(x * -3) }); else if (kind === 0) shade(near(k, x), x, z, 'mango', { H: 7.5, R: 3, side: -1, r: rng(x * -5) }); else coco(near(k, x), x, z, 8.5, rng(x * -7)); yield; }
  for (const [a, b, z, h] of [[-195, -181, -168, [5, 8]], [-195, -181, -178, [6, 9]], [-161, -146, -176, [6, 9]], [-195, -146, -188, [8, 12]], [-195, -182, -154, [4, 7]], [-195, -182, -141, [4, 7]], [-195, -181, -66, [4, 7]], [-195, -181, -50, [5, 8]], [-195, -181, -34, [4, 7]], [-157, -146, -36, [4, 7]], [-157, -146, -52, [5, 8]]]) { roofs(k, a, b, z, r, h); yield; }
  k.wire = { x: -181, z: -127.4, yaw: 0 }; k.damoo = { x: side(-124, -1, 1.2), z: -124, yaw: PI / 2 };
}
export default { id: 'second', shops: SHOPS, box: [-196, -10, 8, -194], ground: { dirt: GROUND }, build, life(ctx) { return ride(ctx); } };
