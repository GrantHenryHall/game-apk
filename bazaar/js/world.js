// Builds the street once: houses, wares, ground, harbour, gate. Then bakes sky-light and lamplight into it.
import { stalls } from './stalls.js';
import * as THREE from '../vendor/three.module.min.js';
import { rng, TAU, PI, lerp, clamp, mixHex, cx, slope, LEN, HALF, WALK, CROSS, LEAN } from './util.js';
import { L, buildTextureArray } from './textures.js';
import { Buf, Pen } from './geo.js';
import { SHOPS, WARES, K, RICH, Y0 } from './shops.js';
import { U, signMaterial, worldMaterial, groundMaterial } from './shaders.js';
import { facade } from './carving.js';

const CH = 14, NCH = Math.ceil((LEN + 60) / CH), Z1 = 40;
const chunkOf = z => clamp(Math.floor((Z1 - z) / CH), 0, NCH - 1);

export class World {
  constructor(renderer) {
    this.group = new THREE.Group(); this.casters = []; this.lamps = []; this.glows = []; this.obst = []; this.people = []; this.shops = {}; this.perches = [];
    this.chunks = Array.from({ length: NCH }, () => ({ o: new Buf(), t: new Buf() }));
    const signs = SHOPS.map(s => ({ a: s.a, b: s.b, c: s.c, pal: s.p, font: s.f }));
    const { tex, boards } = buildTextureArray(signs, renderer.capabilities.getMaxAnisotropy()); U.uTex.value = tex; this.boards = boards; this.signBuf = new Buf();
    this.mats = { o: worldMaterial(), t: worldMaterial({ cut: true }), od: worldMaterial({ depth: true }), td: worldMaterial({ cut: true, depth: true }) };
    this.lay();
  }
  pen(z) { const c = this.chunks[chunkOf(z)]; return new Pen(c.o, c.t); }
  // local (x along the front, z outward) to world
  lay() {
    const z0 = { '-1': -7, '1': -7 }; let crossed = { '-1': false, '1': false };
    this.alleys = [];
    SHOPS.forEach((s, i) => {
      const k = String(s.side); let z = z0[k];
      if (!crossed[k] && z - s.w < CROSS[0] - .6) { z = CROSS[1] - .6; crossed[k] = true; }
      const zc = z - s.w / 2, side = s.side, r = rng(100 + i * 7), th = Math.atan(slope(zc)) , saw = .10 + r() * .08;
      s.i = i; s.r = r; s.zc = zc; const m = slope(zc), n = Math.hypot(1, m);
      const ox = cx(zc) + side * (HALF * n + .05), a = Math.atan(m); // street heading
      s.x = ox; s.z = zc; s.yaw = side < 0 ? PI / 2 + a - saw : -PI / 2 + a + saw; s.D = 7;
      s.keeper = this.loc(s, s.kx || 0, 1.02); s.front = this.loc(s, 0, 2.55); s.left = this.loc(s, -s.w / 2 + .8, 2.3); s.right = this.loc(s, s.w / 2 - .8, 2.3);
      this.shops[s.id] = s; z0[k] = z - s.w - (s.gap || 0) - .05; if (s.gap) this.alleys.push({ side, z: z - s.w - s.gap / 2, w: s.gap });
    });
  }
  loc(s, x, z) { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); return { x: s.x + x * c + z * n, z: s.z - x * n + z * c, yaw: s.yaw }; }
  *build() {
    for (const s of SHOPS) { this.house(s); if (s.i % 6 === 5) yield .1 + .4 * s.i / 38; }
    this.alleys.forEach((a, i) => this.alley(a, i)); yield .55;
    this.behind(); this.furniture(); stalls(this); this.crossing(); this.harbour(); this.gate(); this.overhead(); yield .65;
    this.ground(); yield .7;
    this.raster(); yield .78;
    let i = 0; for (const c of this.chunks) { for (const k of ['o', 't']) if (c[k].n) this.finish(c[k], k); if (++i % 3 === 0) yield .78 + .16 * i / NCH; }
    this.mats.s = signMaterial(this.boards); this.mats.sd = this.mats.od; this.finish(this.signBuf, 's'); this.stages(); yield .96;
    this.sea(); this.hands(); this.skydome(); this.halo(); yield 1;
  }
  finish(b, k, parent = this.group) {
    const lamp = this.bake(b), g = b.geometry(lamp), m = new THREE.Mesh(g, this.mats[k]); m.matrixAutoUpdate = false; m.userData.depth = this.mats[k + 'd']; m.userData.main = this.mats[k]; g.boundingSphere.radius += .5; parent.add(m); this.casters.push(m); return m;
  }
  // ---- one house ---------------------------------------------------------------------------------
  house(s) {
    const p = this.pen(s.z), r = s.r, W = s.w, D = s.D, H1 = 3.3, H2 = 2.95, you = s.id === 'you'; p.move(s.x, 0, s.z).ry(s.yaw).lean(LEAN);
    const wall = { l: 'patina', c: s.wall, sub: 1.1 }, trim = { l: 'plaster', c: s.trim, s: .5 }, wood = { l: 'carved', c: mixHex(s.trim, 0xc88a58, .55) }, teak = { l: 'planks', c: 0xb07448 };
    // plinth
    p.quad([-W / 2 + .03, 0, 1.51], [W / 2 - .03, 0, 1.51], [W / 2 - .03, Y0, 1.51], [-W / 2 + .03, Y0, 1.51], { l: 'plinth', c: 0xfff4e4, noh: 1 }, [0, 1, Math.round(W / .9), 0]);
    p.box(0, 0, -.25, W - .06, Y0, 3.5, { l: 'stone', c: mixHex(0xf4e4c8, s.wall, .18), sub: .9, top: r.chance(.4) ? { l: 'terrace', c: r.pick([0xe8a878, 0xe8c494, 0xd89a78]), sub: .7 } : { l: 'planks', c: r.pick([0xc08450, 0xb87848, 0xcc9460]), sub: .7 } });
    p.box(r.f(-.8, .8), 0, 1.72, 1.7, .22, .42, { l: 'stone', c: 0xf6e8d0 });
    // interior
    const back = { ship: 'shelfbook', tea: 'shelfjar', chai: 'shelfjar', brass: 'shelfbrass', saris: 'shelfcloth', gramo: 'shelfbook', attar: 'shelfbottle', you: 'planks', umbrella: 'shelfcloth', photo: 'photos', sandal: 'carved', kites: 'bandhani', carpet: 'rug', parrot: 'ajrakh', bangle: 'shelfbottle', music: 'carved', toys: 'shelfjar', grain: 'gunny', dye: 'shelfcloth', rope: 'planks', cotton: 'gunny', basket: 'basket', spice: 'shelfjar', shroff: 'shelfbook', books: 'shelfbook', clock: 'shelfclock', broker: 'shelfbook', press: 'posters', bank: 'planks', silk: 'shelfcloth', pearl: 'carved', tailor: 'shelfcloth', flower: 'bandhani', hakim: 'shelfjar', pots: 'planks', lamps: 'shelfbrass', shoes: 'shelfcloth', soda: 'shelfbottle' }[s.id];
    p.quad([-W / 2, Y0, -1.5], [W / 2, Y0, -1.5], [W / 2, H1, -1.5], [-W / 2, H1, -1.5], { l: back, s: .42, sh: .62, e: .32, noh: 1, sub: 1.5 });
    p.quad([-W / 2 + .03, Y0, .1], [-W / 2 + .03, Y0, -1.5], [-W / 2 + .03, H1, -1.5], [-W / 2 + .03, H1, .1].map(v => v), { l: 'planks', c: 0xa87850, sh: .5, noh: 1 });
    p.quad([W / 2 - .03, Y0, -1.5], [W / 2 - .03, Y0, .1], [W / 2 - .03, H1, .1], [W / 2 - .03, H1, -1.5], { l: 'planks', c: 0xa87850, sh: .5, noh: 1 });
    // wares
    if (!you) { p.push(); WARES[s.id](p, r, W); p.pop(); }
    // upper storeys
    const n = s.up, top = H1 + .24 + n * H2; s.top = top;
    p.quad([-W / 2, H1, 0], [W / 2, H1, 0], [W / 2, top, 0], [-W / 2, top, 0], wall);
    p.quad([W / 2, 0, .1], [W / 2, 0, -D], [W / 2, top, -D], [W / 2, top, .1], { ...wall, c: mixHex(s.wall, 0xe8d8c0, .25) }); p.quad([-W / 2, 0, -D], [-W / 2, 0, .1], [-W / 2, top, .1], [-W / 2, top, -D], { ...wall, c: mixHex(s.wall, 0xe8d8c0, .25) });
    p.quad([W / 2, 0, -D], [-W / 2, 0, -D], [-W / 2, top, -D], [W / 2, top, -D], { l: 'plaster', c: 0xd8c4a4, sub: 2.4 });
    facade(this, p, s);
    p.box(0, top - .22, .1, W + .1, .1, .42, { ...trim, noh: 1 }); p.box(0, top - .12, .16, W + .16, .14, .56, { ...trim, noh: 1 });
    for (let i = 0; i < W / .42; i++) p.box(-W / 2 + .2 + i * .42, top - .36, .13, .14, .15, .2, { c: s.trim, noh: 1 });
    this.roof(p, s, top);
    // awning
    if (s.id !== 'bank' && !you && r.chance(.0)) {
      const c = r.pick([0xe07a10, 0xc81e2c, 0x0f8a7c, 0x2850b0, 0xd8307a, 0xe8a010, 0x2a8a48]), a = W / 2 - .5, d = r.f(.45, .7), st = r.chance(.72) ? 'stripe' : 'weave';
      p.cloth([-a, H1 - .5, .28], [a, H1 - .5, .28], [a + .1, H1 - 1.0, .3 + d], [-a - .1, H1 - 1.0, .3 + d].map(v => v), { l: st, c, w: .12, g: .22, s: .62, two: 1 }, .07, 8, 3);
      const v = [[-a - .1, H1 - 1.28, .33 + d], [a + .1, H1 - 1.28, .33 + d], [a + .1, H1 - .98, .3 + d], [-a - .1, H1 - .98, .3 + d]]; p.quad(...v, { l: 'scallop', c: st === 'stripe' ? c : mixHex(c, 0xffffff, .2), cut: 1, two: 1, w: .16, noh: 1 }, [0, .82, W / 1.7, 0]);
      for (const x of [-a, a]) p.rod([x, H1 - .98, .3 + d], [x, H1 - .6, .2], .015, { c: 0x3a2418, noh: 1 }, 4);
    } else if (!you && s.id !== 'bank') p.string([-W / 2 + .3, H1 - .45, .34], [0, H1 - .45, .36], .16, { l: 'marigold', w: .2 }, 10, .07).string([0, H1 - .45, .36], [W / 2 - .3, H1 - .45, .34], .16, { l: 'marigold', w: .2 }, 10, .07);
    // hanging board, turned to face whoever is walking up the street
    this.board(s, p);
    // shop lamp
    this.lantern(p, r.f(-.6, .6), 2.35, .5, .9, s);
    // small things at the foot of the wall
    if (r.chance(.65)) { const x = r.pick([-1, 1]) * (W / 2 - .5); p.lathe(x, 0, 1.85, [[.16, 0, .6], [.24, .28], [.27, .34], [.2, .33, .5]], { l: 'stone', c: 0xc86a3c }, 9); p.bush(x, .55, 1.85, .38, { l: r.chance(.4) ? 'bougain' : 'leaf' }, 9, r); }
  }
  board(s, p) {
    const o = { L: s.i, g: .1, noh: 1, e: .3 }, h = 1.24, w = 2.72, at = this.loc(s, s.side < 0 ? s.w / 2 - .45 : -s.w / 2 + .45, -1.0); // the near (south) edge
    const put = q => { q.move(at.x, 2.95, at.z).ry(s.side < 0 ? .06 : -.06); q.push().move(-s.side * (w / 2 + .62), 0, .12).rx(-.62); return q; }, b = put(new Pen(this.signBuf, this.signBuf)), q = put(this.pen(at.z));
    b.quad([-w / 2, 0, .05], [w / 2, 0, .05], [w / 2, h, .05], [-w / 2, h, .05], o, [0, 1, 1, 0]); b.quad([w / 2, 0, -.05], [-w / 2, 0, -.05], [-w / 2, h, -.05], [w / 2, h, -.05], o, [0, 1, 1, 0]);
    q.box(0, -.05, 0, w + .1, .05, .16, { l: 'planks', c: 0x8a4a2a, noh: 1 }); q.box(0, h, 0, w + .1, .06, .16, { l: 'planks', c: 0x8a4a2a, noh: 1 }); for (const x of [-w / 2 - .025, w / 2 + .025]) q.box(x, -.05, 0, .05, h + .11, .16, { l: 'planks', c: 0x8a4a2a, noh: 1 }); q.pop();
    const y9 = h * .82 + .22, z9 = -.86; q.rod([s.side * (w * .5 + .6), y9, z9], [-s.side * w * .5, y9, z9], .035, { c: 0x1c1618, g: .6, noh: 1 }); for (const x of [-.9, .9]) q.rod([x, h * .8, -.7], [x, y9, z9], .014, { c: 0x1c1618, noh: 1 }, 3);
  }
  lantern(p, x, y, z, k = 1, s) {
    p.rod([x, y + .42 * k, z], [x, y + .8, z], .012, { c: 0x2a1a12, noh: 1 }, 3); p.lathe(x, y, z, [[.02 * k, -.05], [.1 * k, 0], [.1 * k, .04]], { l: 'brass', g: .9, noh: 1 }, 6); p.lathe(x, y + .04 * k, z, [[.09 * k, 0], [.13 * k, .2 * k], [.11 * k, .26 * k]], { c: 0xffcf70, e: 1, g: .7, noh: 1 }, 6); p.lathe(x, y + .3 * k, z, [[.15 * k, 0], [.06 * k, .1 * k], [.02, .16 * k]], { l: 'brass', g: .9, noh: 1 }, 6);
    const w = p.world(x, y + .15, z); this.lamps.push([w[0], w[1] - .2, w[2] , 1, s ? .9 : 1.1]); this.glows.push([w[0], w[1], w[2], .8 * k]);
  }
  arch(p, x, y, z, r, o, seg = 10) { const c = p.v(x, y, z, 0, 0, 1, .5, .98, o); let q; for (let i = 0; i <= seg; i++) { const a = i / seg * PI, v = p.v(x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, 1, .5 + Math.cos(a) * .47, .98 - Math.sin(a) * .94, o); if (q !== undefined) p.tri(c, q, v, o); q = v; } }
  archTrim(p, x, y, z, r, t, d, o, seg = 10) { let q; for (let i = 0; i <= seg; i++) { const a = i / seg * PI, c = Math.cos(a), s = Math.sin(a), v = [p.v(x + c * r, y + s * r, z + d, 0, 0, 1, 0, a, o), p.v(x + c * (r + t), y + s * (r + t), z + d, c * .4, s * .4, 1, .2, a, o), p.v(x + c * (r + t), y + s * (r + t), z, c, s, 0, .3, a, o), p.v(x + c * r, y + s * r, z + d, -c, -s, 0, 0, a, o), p.v(x + c * r, y + s * r, z, -c, -s, 0, .1, a, o)]; if (q) { p.face(q[0], q[1], v[1], v[0], o); p.face(q[1], q[2], v[2], v[1], o); p.face(q[4], q[3], v[3], v[4], o); } q = v; } }
  opening(p, s, x, y, w, h, z = .02, open = null) {
    const r = s.r, t = { l: 'plaster', c: s.trim, noh: 1 }; if (open === null) open = r.chance(.55);
    p.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], open ? { l: 'window', fit: 1, c: 0xffffff, g: .45, e: r.chance(.7) ? .55 : .05, noh: 1, sh: .7 } : { l: 'shutter', fit: 1, c: s.sh, g: .2, noh: 1 });
    this.arch(p, x, y + h, z, w / 2, { l: 'fanlight', g: .6, e: .85, noh: 1 }); this.archTrim(p, x, y + h, z, w / 2, .11, .09, t);
    for (const k of [-1, 1]) p.box(x + k * (w / 2 + .055), y, z + .04, .11, h, .1, t); p.box(x, y - .1, z + .1, w + .4, .1, .26, t); p.box(x, y + h + w / 2 + .09, z + .05, .2, .2, .16, t);
    if (open) for (const k of [-1, 1]) { p.push().move(x + k * (w / 2 + .05), y, z + .1).ry(k * -r.f(.5, 1.1)); const a = k > 0 ? 0 : -w / 2; p.quad([a, 0, 0], [a + w / 2, 0, 0], [a + w / 2, h, 0], [a, h, 0], { l: 'shutter', c: s.sh, g: .2, two: 1, noh: 1 }, [k > 0 ? 0 : .5, 0, k > 0 ? .5 : 1, 1]); p.pop(); }
  }
  rail(p, x, y, z, w, d, kind, o) { const H = .85, q = (a, b) => p.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + H, b[1]], [a[0], y + H, a[1]], { l: kind, cut: 1, two: 1, noh: 1, ...o }, [0, 1, Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (kind === 'iron' ? 1 : .9))), 0]); q([x - w / 2, z + d], [x + w / 2, z + d]); q([x - w / 2, z], [x - w / 2, z + d]); q([x + w / 2, z + d], [x + w / 2, z]); p.box(x, y + H, z + d, w + .08, .06, .1, { l: 'planks', c: 0xa86a44, g: .3, noh: 1 }); for (const k of [-1, 1]) p.box(x + k * w / 2, y + H, z + d / 2, .08, .06, d, { l: 'planks', c: 0xa86a44, g: .3, noh: 1 }); }
  storey(p, s, y, H, f) {
    const r = s.r, W = s.w, kind = s.id === 'you' ? '' : f && s.bal === 'A' ? r.pick(['C', 'A']) : s.bal, railc = s.rail === 'iron' ? r.pick([0x2f7f78, 0xf2e6cc, 0x2a3f6a, 0xb8453a]) : mixHex(s.trim, 0xd09060, .35);
    const teak = { l: 'planks', c: mixHex(0xb8744a, s.trim, .2), noh: 1 };
    const n = W > 7.2 ? 3 : r.pick([2, 3]);
    if (kind === 'B') {
      const w = 2.5, d = .8; for (const x of [-W / 2 + 1.15, W / 2 - 1.15]) this.opening(p, s, x, y + .55, .82, 1.45);
      p.box(0, y + .2, d / 2, w, .12, d, teak); for (const x of [-w / 2 + .15, -.4, .4, w / 2 - .15]) { p.push().move(x, y - .38, .05); p.quad([0, 0, 0], [0, .55, 0], [0, .55, d - .1], [0, .45, d - .1], { l: 'carved', c: s.trim, two: 1, noh: 1 }); p.pop(); }
      p.box(0, y + .32, d / 2, w - .06, .62, d - .06, { l: 'carved', c: mixHex(0xe0a070, s.trim, .3), noh: 1, s: .9 }); p.box(0, y + .94, d / 2 - .04, w - .22, 1.15, d - .16, { c: 0x2a1a14, noh: 1, e: 0 });
      p.quad([-w / 2 + .05, y + .94, d - .03], [w / 2 - .05, y + .94, d - .03], [w / 2 - .05, y + 2.1, d - .03], [-w / 2 + .05, y + 2.1, d - .03], { l: 'jali', cut: 1, c: s.trim, noh: 1 }, [0, 0, 4, 2]); for (const k of [-1, 1]) p.quad([k * (w / 2 - .03), y + .94, k > 0 ? d : 0], [k * (w / 2 - .03), y + .94, k > 0 ? 0 : d], [k * (w / 2 - .03), y + 2.1, k > 0 ? 0 : d], [k * (w / 2 - .03), y + 2.1, k > 0 ? d : 0], { l: 'jali', cut: 1, c: s.trim, noh: 1 }, [0, 0, 1.3, 2]);
      for (let i = 0; i < 5; i++) p.lathe(-w / 2 + .06 + i * (w - .12) / 4, y + .94, d - .04, [[.05, 0], [.035, .1], [.04, .9], [.06, 1.16]], { l: 'planks', c: 0xc07a4c, g: .3, noh: 1 }, 6);
      p.box(0, y + 2.1, d / 2, w + .1, .1, d + .1, { l: 'carved', c: s.trim, noh: 1 }); p.quad([-w / 2 - .2, y + 2.14, d + .22], [w / 2 + .2, y + 2.14, d + .22], [w / 2 - .1, y + 2.62, 0], [-w / 2 + .1, y + 2.62, 0], { l: 'tiles', noh: 1, s: .9 }); p.quad([-w / 2 - .2, y + 2.14, 0], [-w / 2 - .2, y + 2.14, d + .22], [-w / 2 + .1, y + 2.62, 0], [-w / 2 + .1, y + 2.62, 0], { l: 'tiles', noh: 1 }); p.quad([w / 2 + .2, y + 2.14, d + .22], [w / 2 + .2, y + 2.14, 0], [w / 2 - .1, y + 2.62, 0], [w / 2 - .1, y + 2.62, 0], { l: 'tiles', noh: 1 });
      return;
    }
    const xs = Array.from({ length: n }, (_, i) => (i + .5) / n * (W - .7) - (W - .7) / 2);
    if (kind === 'A') {
      const d = .95, w = W - .3, floor = y + .04; for (const x of xs) this.opening(p, s, x, floor + .08, .92, 1.75);
      p.box(0, floor - .1, d / 2, w, .12, d, { ...teak, skip: '' }); p.box(0, floor - .14, d - .02, w + .06, .16, .07, { l: 'carved', c: s.trim, noh: 1, s: 1.6 });
      for (let i = 0; i <= n + 1; i++) { p.push().move(-w / 2 + .12 + i * (w - .24) / (n + 1), floor - .72, .05); p.quad([-.035, 0, 0], [-.035, .62, 0], [-.035, .62, d - .1], [-.035, .5, d - .1], { l: 'carved', c: 0xe0a878, two: 1, noh: 1 }); p.quad([-.05, .0, .0], [.05, 0, 0], [.05, .5, d - .1], [-.05, .5, d - .1].map(v => v), { c: 0xb87a50, noh: 1, two: 1 }); p.pop(); }
      this.rail(p, 0, floor + .02, 0, w - .04, d - .04, s.rail, { c: railc });
      for (let i = 0; i <= n; i++) { const x = -w / 2 + .06 + i * (w - .12) / n; p.lathe(x, floor + .02, d - .06, [[.06, 0], [.04, .12], [.05, .9], [.035, 1.0], [.045, 1.9], [.08, 2.1], [.08, 2.35]], { l: 'planks', c: 0xc88452, g: .32, noh: 1 }, 6); if (i < n) this.archTrim(p, x + (w - .12) / n / 2, floor + 1.72, d - .1, (w - .12) / n / 2 - .12, .12, .05, { l: 'carved', c: s.trim, noh: 1, s: 1.5 }, 8); }
      const e = Math.min(H - .02, 2.62); p.quad([-w / 2 - .15, floor + e - .32, d + .28], [w / 2 + .15, floor + e - .32, d + .28], [w / 2 + .05, floor + e + .1, -.02], [-w / 2 - .05, floor + e + .1, -.02], { l: r.chance(.7) ? 'tiles' : 'corr', c: 0xffffff, noh: 1, s: .8, sub: 1.6 }); p.quad([w / 2 + .15, floor + e - .33, d + .28], [-w / 2 - .15, floor + e - .33, d + .28], [-w / 2 - .05, floor + e + .07, 0], [w / 2 + .05, floor + e + .07, 0], { l: 'planks', c: 0x8a5a3a, noh: 1, sh: .5 });
      // life on the balcony
      const k = r(); if (k < .5) for (let i = 0; i < r.i(2, 3); i++) { const x = r.f(-w / 2 + .5, w / 2 - .5), ww = r.f(.5, .9), hh = r.f(.7, 1.3); p.cloth([x - ww / 2, floor + .95, d + .0], [x + ww / 2, floor + .95, d], [x + ww / 2, floor + .95 - hh, d + .06], [x - ww / 2, floor + .95 - hh, d + .06], { l: r.pick(['bandhani', 'paisley', 'weave', 'weave']), c: r.pick(RICH), w: .3, two: 1, rip: 3, amp: .04, g: .25 }, 0, 5, 5, 'bottom'); }
      for (let i = 0; i < r.i(1, 3); i++) { const x = r.f(-w / 2 + .4, w / 2 - .4); p.lathe(x, floor + .02, d - .28, [[.1, 0], [.15, .2], [.13, .22]], { c: r.pick([0xc8602c, 0x2f7f9c, 0xe8d8b8]), g: .3, noh: 1 }, 7); p.bush(x, floor + .42, d - .28, .3, { l: r.pick(['leaf', 'leaf', 'bougain']) }, 7, r); }
      if (r.chance(.4)) { const x = r.pick([-1, 1]) * (w / 2 - .5); for (let i = 0; i < 15; i++) p.bush(x + r.f(-.8, .8), floor + .85 - r() * r() * 1.9, d + .02, .34, { l: 'bougain', w: .4 }, 2, r); }
      if (r.chance(.55)) this.people.push({ ...this.perch(p, r.f(-w / 2 + .8, w / 2 - .8), floor + .02, d - .32), yaw: s.yaw + r.f(-.5, .5), kind: r.pick(['woman', 'woman', 'man', 'child']) });
      if (f === 0 && r.chance(.6)) this.lantern(p, r.pick(xs) + .5, floor + 1.55, d - .4, .8);
      return;
    }
    if (kind === 'D') { for (const x of xs) this.opening(p, s, x, y + .4, 1.0, 1.6, .02, true); p.box(0, y - .02, .16, W, .1, .4, { l: 'plaster', c: s.trim, noh: 1 }); return; }
    for (const x of xs) { this.opening(p, s, x, y + (kind === 'C' ? .3 : .55), .9, kind === 'C' ? 1.65 : 1.35); if (kind === 'C') { p.box(x, y + .14, .3, 1.35, .1, .6, { l: 'plaster', c: s.trim, noh: 1 }); this.rail(p, x, y + .24, .02, 1.3, .56, s.rail === 'baluster' ? 'baluster' : s.rail || 'iron', { c: railc }); if (r.chance(.6)) { p.bush(x + r.f(-.3, .3), y + .5, .4, .3, { l: r.chance(.45) ? 'bougain' : 'leaf' }, 8, r); } } }
    if (kind === 'C') for (let i = 0; i < xs.length - 1; i++) { const x = (xs[i] + xs[i + 1]) / 2; p.box(x, y + .9, .05, .3, .7, .08, { l: 'carved', c: s.trim, noh: 1 }); }
  }
  perch(p, x, y, z) { const w = p.world(x, y, z); return { x: w[0], y: w[1], z: w[2] }; }
  roof(p, s, y) {
    const W = s.w, D = s.D, r = s.r, tr = { l: 'plaster', c: s.trim, noh: 1 };
    if (s.roof === 'T') {
      const e = .75, h = r.f(1.5, 2.0), m = -D * .42, col = r.pick([0xffffff, 0xffe8d8, 0xf6d8c8]); const o = { l: 'tiles', c: col, sub: 1.3, g: .1, noh: 1 };
      p.quad([-W / 2 - .2, y - .1, e], [W / 2 + .2, y - .1, e], [W / 2 + .2, y + h, m], [-W / 2 - .2, y + h, m], o); p.quad([W / 2 + .2, y - .1, -D - .5], [-W / 2 - .2, y - .1, -D - .5], [-W / 2 - .2, y + h, m], [W / 2 + .2, y + h, m], o); p.quad([W / 2 + .2, y - .14, e], [-W / 2 - .2, y - .14, e], [-W / 2 - .2, y + .1, .1], [W / 2 + .2, y + .1, .1], { l: 'planks', c: 0x7a4a2c, noh: 1, sh: .6 });
      for (const k of [-1, 1]) { const x = k * W / 2, o2 = { l: 'plaster', c: mixHex(s.wall, 0xe8d8c0, .2) }; const a = p.v(x, y - .1, .1, k, 0, 0, 0, 0, o2), b = p.v(x, y - .1, -D, k, 0, 0, 2, 0, o2), c = p.v(x, y + h - .1, m, k, 0, 0, 1, .7, o2); k > 0 ? p.tri(a, b, c, o2) : p.tri(b, a, c, o2); }
      p.push().move(-W / 2 - .2, y + h, m).rz(-PI / 2); p.lathe(0, 0, 0, [[.13, 0], [.13, W + .4]], { l: 'tiles', c: 0xffd8c0, noh: 1 }, 6); p.pop();
      for (let i = 0; i < W / .24; i++) p.box(-W / 2 - .1 + i * .24, y - .22, e - .02, .16, .14, .02, { c: mixHex(s.trim, 0xffffff, .3), noh: 1, skip: 'bkt' });
      if (r.chance(.6)) this.perches.push(this.perch(p, r.f(-2, 2), y + h + .13, m)); if (r.chance(.35)) { p.box(r.f(-2, 2), y + h * .5, m - 1, .6, 1.4, .6, { l: 'stone', c: 0xe8d0b0 }); }
      if (r.chance(.35)) { p.bush(r.f(-2, 2), y + .3, .5, .5, { l: 'bougain' }, 14, r); }
      return;
    }
    const fl = { l: 'terrace', c: mixHex(0xffeed0, s.wall, .12), sub: 1.2 }; p.quad([-W / 2, y, .1], [W / 2, y, .1], [W / 2, y, -D], [-W / 2, y, -D], fl);
    const ph = .62, par = (x, z, w, d) => p.box(x, y, z, w, ph, d, { l: 'plaster', c: s.trim, sub: 1.3, top: { l: 'plaster', c: 0xfff4de } });
    par(-W / 2 + .1, -D / 2, .2, D); par(W / 2 - .1, -D / 2, .2, D); par(0, -D + .1, W, .2);
    p.box(0, y, .05, W, .14, .2, tr); p.quad([-W / 2, y + .14, .1], [W / 2, y + .14, .1], [W / 2, y + .66, .1], [-W / 2, y + .66, .1], { l: 'baluster', cut: 1, two: 1, c: s.trim, noh: 1 }, [0, 1, Math.round(W / .7), 0]); for (let i = 0; i <= 3; i++) { const x = -W / 2 + .12 + i * (W - .24) / 3; p.box(x, y, .05, .26, .8, .28, tr); p.ball(x, y + .92, .05, .13, tr); }
    if (s.roof === 'H') { // corner chhatri
      const x = s.side < 0 ? W / 2 - 1.2 : -W / 2 + 1.2, z = -1.15, R = .85; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.lathe(x + Math.cos(a) * R, y, z + Math.sin(a) * R, [[.1, 0], [.07, .1], [.065, 1.3], [.12, 1.5]], tr, 6); } p.lathe(x, y + 1.5, z, [[1.0, 0, .6], [1.25, .05], [1.2, .14], [.9, .18]], tr, 14); const dome = r.pick([0x2f7a70, 0xe0a840, 0xf0dcb0, 0xc8643a, 0xe8c890]); p.lathe(x, y + 1.66, z, [[.86, 0], [1.02, .24], [.96, .54], [.66, .86], [.26, 1.08], [.06, 1.2]], { l: 'plaster', c: dome, g: .2, pleat: .05, pn: 14 }, 28); p.lathe(x, y + 2.74, z, [[.05, 0], [.1, .08], [.03, .16], [.07, .26], [.01, .5]], { l: 'brass', g: .95 }, 8); this.perches.push(this.perch(p, x, y + 1.7, z + 1.1));
      p.bush(-x, y + .5, -1.2, .7, { l: 'leaf' }, 16, r); p.lathe(-x, y, -1.2, [[.3, 0], [.4, .35], [.35, .36]], { c: 0xc8602c }, 9);
    }
    if (s.roof === 'B') { const dome = r.pick([0xe8d4a8, 0xd8965c, 0x2f7a70, 0xe0a840, 0xb4553a]); for (const q of [-1, 0, 1]) { const x = q * (W / 2 - .8), z = -.65, k = q ? .8 : 1.12, R = .62 * k; for (let i = 0; i < 4; i++) { const a = PI / 4 + i / 4 * TAU; p.lathe(x + Math.cos(a) * R, y, z + Math.sin(a) * R, [[.1 * k, 0], [.065 * k, .1], [.06 * k, 1.15 * k], [.11 * k, 1.3 * k]], tr, 6); } p.lathe(x, y + 1.3 * k, z, [[.74 * k, 0, .6], [1.0 * k, .03], [.96 * k, .11], [.7 * k, .16]], tr, 12); p.lathe(x, y + 1.44 * k, z, [[.62 * k, 0], [.74 * k, .2 * k], [.68 * k, .42 * k], [.44 * k, .68 * k], [.16 * k, .86 * k], [.04, .98 * k]], { l: 'plaster', c: dome, g: .2, pleat: .05, pn: 12 }, 14); p.lathe(x, y + 2.4 * k, z, [[.04, 0], [.09, .07], [.03, .14], [.06, .22], [.01, .44]], { l: 'brass', g: .95 }, 7); } this.perches.push(this.perch(p, 0, y + 2.5, -.65)); }
    // terrace life
    const spots = r.shuffle([[-W / 4, -1.7], [W / 4, -2.4], [-W / 4, -4.4], [W / 4, -5.0], [0, -3.4]]), things = r.shuffle(['line', 'line', 'chilli', 'charpai', 'pots', 'plants', 'dye', 'tank', 'papad', 'shed']);
    spots.forEach(([x, z], i) => { const t = things[i]; p.push().move(x, y + .01, z);
      if (t === 'line') { const w = W / 2 - .5; for (const k of [-1, 1]) p.rod([k * w / 1.2, 0, 0], [k * w / 1.2, 1.7, 0], .04, { c: 0x8a5a38 }); p.wire([-w / 1.2, 1.65, 0], [w / 1.2, 1.65, 0], .05, .01); let q = -w / 1.2 + .15; while (q < w / 1.2 - .5) { const ww = r.f(.4, 1.0), hh = r.f(.7, 1.45); p.cloth([q, 1.62, 0], [q + ww, 1.62, 0], [q + ww, 1.62 - hh, .1], [q, 1.62 - hh, .1], { l: r.pick(['weave', 'bandhani', 'weave', 'paisley']), c: r.pick([...RICH, 0xffffff, 0xfff0d8]), w: .7, two: 1, rip: 2, amp: .05, g: .2 }, 0, 5, 5, 'bottom'); q += ww + .06; } }
      if (t === 'chilli') { p.box(0, 0, 0, 1.9, .03, 1.5, { l: 'gunny' }); p.box(0, .03, 0, 1.7, .04, 1.3, { l: 'mound', c: 0xe01c10, g: .3 }); }
      if (t === 'papad') { p.box(0, 0, 0, 1.8, .03, 1.5, { l: 'weave', c: 0xfff4e0 }); for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) p.disc(-.68 + a * .34, .05, -.5 + b * .34, .13, { c: 0xf6d890 }, 8); }
      if (t === 'charpai') { for (const a of [-.45, .45]) for (const b of [-.85, .85]) p.lathe(a, 0, b, [[.04, 0], [.05, .2], [.035, .45]], { l: 'planks', c: 0xb04a2c, g: .4 }, 6); p.box(0, .34, 0, .9, .06, 1.7, { l: 'gunny', c: 0xf6e2b8 }); p.box(0, .4, -.6, .6, .1, .3, { l: 'bandhani', c: 0xd8246a }); }
      if (t === 'pots') for (let k = 0; k < 5; k++) K.vase(p, r.f(-.6, .6), r.f(-.5, .5), r.f(1, 1.6), { l: k % 2 ? 'brass' : 'plain', c: k % 2 ? 0xffffff : 0xc8602c, g: k % 2 ? .9 : .2 }, 0);
      if (t === 'plants') for (let k = 0; k < 4; k++) { const a = r.f(-.8, .8), b = r.f(-.5, .5); p.lathe(a, 0, b, [[.16, 0], [.23, .25], [.2, .27]], { c: r.pick([0xc8602c, 0x2f7f9c]), g: .2 }, 8); p.bush(a, .55, b, .42, { l: r.chance(.35) ? 'bougain' : 'leaf' }, 9, r); }
      if (t === 'dye') p.cloth([-1, .05, .7], [1, .05, .7], [1, .05, -.7], [-1, .05, -.7].map(v => v), { l: r.pick(['weave', 'bandhani']), c: r.pick([0x2438b0, 0xd8246a, 0xf0a818, 0x12a08c]), w: 0, g: .3 }, -.05, 5, 4);
      if (t === 'tank') { p.lathe(0, 0, 0, [[.55, 0], [.6, .4], [.55, .9], [.3, 1.05], [.02, 1.1]], { l: 'corr', c: 0xf2e8d0 }, 12); }
      if (t === 'shed') { p.box(0, 0, 0, 1.5, 1.3, 1.1, { l: 'plaster', c: mixHex(s.wall, 0xffffff, .25) }); p.quad([-.9, 1.25, .75], [.9, 1.25, .75], [.9, 1.6, -.7], [-.9, 1.6, -.7], { l: 'tiles' }); p.quad([-.3, 0, .56], [.3, 0, .56], [.3, 1.05, .56], [-.3, 1.05, .56], { l: 'door', fit: 1, c: s.sh }); }
      p.pop(); });
    if (r.chance(.6)) this.people.push({ ...this.perch(p, r.f(-W / 2 + .8, W / 2 - .8), y, -.4), yaw: s.yaw + r.f(-.6, .6), kind: r.pick(['woman', 'child', 'man']) });
    this.perches.push(this.perch(p, r.f(-2, 2), y + .8, .05));
  }
  alley(a, i) {
    { const q = rng(1700 + i), kind = ['banyan', 'gulmohar', 'mango', 'banyan', 'palm', 'mango'][(i * 5 + (a.side > 0 ? 2 : 0)) % 6], X = cx(a.z) + a.side * (HALF + 3.3), Z = a.z; if (kind === 'palm') { for (let k = 0; k < 3; k++) this.palm(X + a.side * k * .7 + q.f(-.3, .3), Z + q.f(-1.2, 1.2), q.f(8, 11.5), q); this.banana(cx(Z) + a.side * (HALF + .5), Z - .6, 1.1, q); } else this.tree(X, Z, kind === 'banyan' ? q.f(7, 7.8) : q.f(6, 7), kind === 'banyan' ? q.f(3.5, 4.1) : q.f(2.8, 3.3), q, kind === 'banyan' ? 230 : 170, kind); if (kind !== 'palm' && q.chance(.6)) this.banana(cx(Z) + a.side * (HALF + .2), Z + (q.chance(.5) ? 1.1 : -1.1), .85, q);
      const P2 = this.pen(Z); P2.move(X, 0, Z); if (kind === 'banyan') { P2.lathe(0, 0, 0, [[1.7, 0], [1.7, .42], [1.6, .5], [.5, .5]], { l: 'plinth', c: 0xffe8cc, s: 1.1 }, 16); for (let k = 0; k < 5; k++) P2.string([Math.cos(k * 1.25) * .8, 1.2 + k * .1, Math.sin(k * 1.25) * .8], [Math.cos(k * 1.25 + 1.4) * .8, 1.2 + k * .1, Math.sin(k * 1.25 + 1.4) * .8], .08, { l: 'marigold', w: .05 }, 5, .06); } this.obst.push([X - a.side * .3, Z, kind === 'banyan' ? 1.7 : .9]); }
    const r = rng(900 + i), m = slope(a.z), x = cx(a.z) + a.side * (HALF + .2), p = this.pen(a.z); p.move(x, 0, a.z).ry((a.side < 0 ? PI / 2 : -PI / 2) + Math.atan(m)); const w = a.w + .5;
    p.box(0, 0, -7.4, w, 6.2, .4, { l: 'plaster', c: r.pick([0xe08a5a, 0x4fa89c, 0xe8c070]), sub: 1.2 }); p.quad([-.55, 0, -7.15], [.55, 0, -7.15], [.55, 2.2, -7.15], [-.55, 2.2, -7.15], { l: 'door', fit: 1, c: 0x2a6a80, e: .1 }); this.arch(p, 0, 2.2, -7.15, .55, { l: 'fanlight', e: .9, g: .5 }); this.lantern(p, 0, 2.6, -5.4, 1);
    for (let k = 0; k < 6; k++) p.box(-w / 2 + .6, 0, -6.6 + k * .32, .9, 1.4 - k * .24, .32, { l: 'stone', c: 0xf0dcb8 });
    for (let k = 0; k < 3; k++) { const y = 4 + k * .9, z = -1.6 - k * 1.7; p.wire([-w / 2, y, z], [w / 2, y, z], .08, .01); for (let j = 0; j < 3; j++) { const q = -w / 2 + .3 + j * (w - .5) / 3, hh = r.f(.6, 1.2); p.cloth([q, y - .05, z], [q + .6, y - .05, z], [q + .6, y - hh, z + .05], [q, y - hh, z + .05], { l: r.pick(['weave', 'bandhani']), c: r.pick(RICH), w: .7, two: 1, rip: 2, amp: .05 }, 0, 4, 4, 'bottom'); } }
    for (let k = 0; k < 3; k++) K.vase(p, w / 2 - .4 - k * .1, -.6 - k * .6, r.f(1.2, 1.7), { c: r.pick([0xc8602c, 0xe08a50]), g: .2 }, 0); K.crate(p, -w / 2 + .5, -.7, .6, .5, .5, 0, .2); p.bush(w / 2 - .5, 5.4, -3, 1.3, { l: i % 2 ? 'bougain' : 'leaf' }, 24, r);
    // sun shafts love an alley
    this.shafts = this.shafts || []; this.shafts.push({ x: x, z: a.z, side: a.side });
  }
  tree(x, z, h, R, r, n = 90, lay = 'banyan') { // a tree older than the street: many trunks, hanging roots, a roof of leaves
    const p = this.pen(z), bk = { l: 'bark', c: lay === 'banyan' ? 0xe8d8c8 : 0xd8b898, noh: 1 }; p.move(x, 0, z); const m = lay === 'banyan' ? 5 : 1; p.lathe(0, 0, 0, [[.95, 0, .6], [.62, .4], [.48, 1.3], [.40, h * .55], [.24, h * .85]], { ...bk, pleat: .16, pn: 7 }, 14); for (let i = 1; i < m; i++) { const a = i / m * TAU + r(), d = r.f(.45, .8); p.rod([Math.cos(a) * d, 0, Math.sin(a) * d], [Math.cos(a) * d * 1.9, h * .72, Math.sin(a) * d * 1.9], .26, { ...bk, r1: .13 }, 7); }
    const N = Math.round(9 + R * 1.4), C = [[0, h * 1.06, 0, R * .5]]; for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt((i + .6) / N), d = R * q * .86, y = h * (1.04 - q * q * .30) + r.f(-.25, .25); C.push([Math.cos(a) * d, y, Math.sin(a) * d, R * r.f(.30, .40)]); if (i % 2 === 0) p.rod([Math.cos(a) * d * .2, h * .62, Math.sin(a) * d * .2], [Math.cos(a) * d, y - .3, Math.sin(a) * d], .15, { ...bk, r1: .04 }, 5); }
    for (const [X, Y, Z, q] of C) { p.bush(X, Y, Z, q * 1.25, { l: lay, w: .22 }, Math.round(n / N), r, .62); } if (lay === 'banyan') for (let i = 0; i < 13; i++) { const a = r() * TAU, d = R * r.f(.3, .85), Y = h * .85; p.rod([Math.cos(a) * d, r.chance(.5) ? 0 : r.f(1, 3.4), Math.sin(a) * d], [Math.cos(a) * d * .97, Y, Math.sin(a) * d * .97], r.f(.02, .06), { ...bk, r1: .03 }, 4); }
    this.perches.push({ x: x + R * .3, y: h * 1.12 + .2, z }, { x: x - R * .35, y: h * 1.05 + .2, z: z + R * .3 });
  }
  banana(x, z, k, r) { const p = this.pen(z); p.move(x, 0, z).scale(k); for (let j = 0; j < 3; j++) { const X = r.f(-.5, .5), Z = r.f(-.4, .4), h = r.f(1.5, 2.6); p.rod([X, 0, Z], [X * 1.1, h, Z * 1.1], .14, { c: 0x8aa848, r1: .09, noh: 1 }, 7); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + j, L = r.f(1.5, 2.1), dr = r.f(.2, .9); p.push().move(X * 1.1, h - .05, Z * 1.1).ry(a); let q; const o = { l: 'banana', cut: 1, noh: 1 }; for (let k2 = 0; k2 <= 5; k2++) { const t = k2 / 5, y = Math.sin(t * 1.9) * .9 * (1 - dr * .4) - dr * t * t * 1.1, zz = L * t, v = [p.v(-.32, y, zz, -.3, 1, 0, 0, t, o, .8, undefined, t * .6), p.v(.32, y, zz, .3, 1, 0, 1, t, o, 1, undefined, t * .6)]; if (q) { p.face(q[0], v[0], v[1], q[1], o); p.face(v[0], q[0], q[1], v[1], o); } q = v; } p.pop(); } } }
  palm(x, z, h, r) { const p = this.pen(z); p.move(x, 0, z); const lx = r.f(-1, 1), lz = r.f(-.6, .8); let q = [0, 0, 0]; for (let i = 1; i <= 6; i++) { const t = i / 6, e = [lx * t * t, h * t, lz * t * t]; p.rod(q, e, .2 - t * .08, { l: 'planks', c: 0xc0a07c, r1: .2 - (t + .16) * .08, s: .8 }, 7); q = e; } for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + r() * .4, dr = r.f(.1, 1.1); p.push().move(...q).ry(a); const f = 2.7, seg = 5; let pr; for (let k = 0; k <= seg; k++) { const t = k / seg, y = .5 * Math.sin(t * 2) * (1.1 - dr) - dr * t * t * 1.5, z = f * t, o = { l: 'palm', cut: 1, sh: .7 + .3 * t, noh: 1 }, v = [p.v(-.62, y - .18, z, -.4, 1, 0, 0, t, o, 1, undefined, t * .7), p.v(0, y, z, 0, 1, 0, .5, t, o, 1, undefined, t * .7), p.v(.62, y - .18, z, .4, 1, 0, 1, t, o, 1, undefined, t * .7)]; if (pr) for (const [A, B] of [[0, 1], [1, 2]]) { p.face(pr[A], v[A], v[B], pr[B], o); p.face(v[A], pr[A], pr[B], v[B], o); } pr = v; } p.pop(); } for (let i = 0; i < 6; i++) p.ball(q[0] + Math.cos(i) * .2, q[1] - .2, q[2] + Math.sin(i) * .2, .15, { c: i % 2 ? 0x8a9a3c : 0xc88a3c, g: .3, noh: 1 }); }
  behind() { // the city goes on, in rougher strokes
    const r = rng(31337), pal = [0xe8cc98, 0xc87850, 0xdca860, 0xe4b04c, 0xb8583c, 0x7c98b4, 0xf0deb4, 0xd8906c, 0x8c9c68];
    for (const side of [-1, 1]) for (let row = 0; row < 2; row++) for (let z = 2; z > -LEN - 24;) {
      const w = r.f(5.5, 9), zc = z - w / 2; z -= w + r.f(0, .8); if (zc < CROSS[0] + 1.5 && zc > CROSS[1] - 1.5) continue; if (zc < -LEN + 2 && row === 0) { }
      const x = cx(zc) + side * (HALF + 7.6 + row * 7.6 + 3.2), h = r.f(4.5, 9.5) - row * .3, c = r.pick(pal), p = this.pen(zc); p.move(x, 0, zc).ry(side < 0 ? PI / 2 : -PI / 2); const D = 6.4;
      p.box(0, 0, -1, w, h, D, { l: 'patina', c, sub: 2.6, top: { l: 'terrace', c: 0xe8cca0, sub: 2 } });
      for (let y = 1.2; y < h - 1.6; y += 2.7) for (let i = 0; i < 3; i++) { const X = -w / 2 + w * (i + .5) / 3; p.quad([X - .42, y, 2.23], [X + .42, y, 2.23], [X + .42, y + 1.6, 2.23], [X - .42, y + 1.6, 2.23], { l: r.chance(.5) ? 'shutter' : 'window', fit: 1, c: r.pick([0x2f6a5c, 0x8a3a28, 0x3a5a88, 0xb8804c]), e: r.chance(.4) ? .5 : 0 }); const k = -side; p.quad([k * w / 2 + k * .02, y, -1.2 - k * .42], [k * w / 2 + k * .02, y, -1.2 + k * -.42 + k * .84 * -1 + k * .84], [k * w / 2 + k * .02, y + 1.5, -1.2], [k * w / 2 + k * .02, y + 1.5, -1.2 - k * .42], { l: 'shutter', fit: 1, c: 0x2a7a70 }); }
      // south wall windows, which the camera sees
      if (r.chance(.24)) { const H = r.f(1.2, 1.9), o = { l: 'tiles', sub: 2.2, noh: 1 }; p.quad([-w / 2 - .3, h, D / 2 - .5], [w / 2 + .3, h, D / 2 - .5], [w / 2 + .3, h + H, -1], [-w / 2 - .3, h + H, -1], o); p.quad([w / 2 + .3, h, -D / 2 - 1.5], [-w / 2 - .3, h, -D / 2 - 1.5], [-w / 2 - .3, h + H, -1], [w / 2 + .3, h + H, -1], o); for (const k of [-1, 1]) { const o2 = { l: 'plaster', c }, a = p.v(k * w / 2, h, 2.2, k, 0, 0, 0, 0, o2), b = p.v(k * w / 2, h, -4.2, k, 0, 0, 2, 0, o2), q = p.v(k * w / 2, h + H - .05, -1, k, 0, 0, 1, .6, o2); k > 0 ? p.tri(a, b, q, o2) : p.tri(b, a, q, o2); } }
      else { if (row === 0 && r.chance(.45)) { const X = r.f(-1, 1), R = r.f(1.2, 1.7), dc = r.pick([0xf0dcb0, 0xd8965c, 0x3f8074, 0xe4c48c]); p.lathe(X, h, -1.2, [[R, 0], [R, .5], [R * 1.12, .62], [R * 1.05, R * .8], [R * .7, R * 1.35], [R * .24, R * 1.7], [.06, R * 1.9]], { l: 'plaster', c: dc, g: .15, pleat: .04, pn: 14 }, 20); p.lathe(X, h + R * 1.86, -1.2, [[.06, 0], [.14, .1], [.04, .22], [.08, .34], [.01, .7]], { l: 'brass', g: .95 }, 7); } for (const [X, Z, ww, dd] of [[-w / 2 + .1, -1, .2, D], [w / 2 - .1, -1, .2, D], [0, 2.1, w, .2], [0, -4.1, w, .2]]) p.box(X, h, Z, ww, .6, dd, { l: 'plaster', c: 0xfff0d8 }); if (row < 2) { const q = r.f(-1, 1); if (r.chance(.6)) { p.wire([-w / 2 + .3, h + 1.6, q], [w / 2 - .3, h + 1.6, q], .06, .012); let a = -w / 2 + .5; while (a < w / 2 - 1) { const ww = r.f(.6, 1.2), hh = r.f(.8, 1.5); p.cloth([a, h + 1.56, q], [a + ww, h + 1.56, q], [a + ww, h + 1.56 - hh, q + .1], [a, h + 1.56 - hh, q + .1], { l: 'weave', c: r.pick(RICH), w: .7, two: 1, rip: 2 }, 0, 3, 3, 'bottom'); a += ww + .1; } } else p.box(q, h + .02, -1, 2, .04, 1.6, { l: 'mound', c: r.pick([0xe01c10, 0xf0a818, 0x2438b0]) }); if (r.chance(.4)) p.bush(-q, h + .7, -2, .9, { l: 'leaf' }, 14, r); } }
      if (row < 3 && r.chance(.34)) this.palm(cx(zc) + side * (HALF + 7.7 + row * 7.6 + r.f(-.5, .5)), zc - w / 2, r.f(9, 13), r);
    }
  }
  furniture() {
    const r = rng(77);
    // gas lamps, alternating
    let i = 0; for (let z = -4; z > -LEN + 4; z -= 11.3, i++) { if (z < CROSS[0] + 1 && z > CROSS[1] - 1) z = CROSS[1] - 1.4; const side = i % 2 ? 1 : -1, x = cx(z) + side * (WALK + .05) * Math.hypot(1, slope(z)), p = this.pen(z); p.move(x, 0, z); const ir = { c: 0x1f4a44, g: .62 };
      p.lathe(0, 0, 0, [[.2, 0], [.2, .1], [.12, .2], [.14, .5], [.08, .62], [.055, 1.2], [.05, 2.7], [.09, 2.76], [.05, 2.82], [.05, 3.1]], ir, 8); p.rod([-.28, 2.78, 0], [.28, 2.78, 0], .02, ir); p.lathe(0, 3.1, 0, [[.05, 0], [.12, .06]], { l: 'brass', g: .9 }, 6); p.lathe(0, 3.16, 0, [[.11, 0], [.2, .38]], { c: 0xffdf98, e: 1, g: .75 }, 6); p.lathe(0, 3.54, 0, [[.25, 0], [.12, .13], [.05, .16], [.05, .24], [.0, .3]], ir, 6); this.lamps.push([x, 3.2, z, 1.25, 1.5]); this.glows.push([x, 3.35, z, 1.35]); this.obst.push([x, z, .3]); (this.posts = this.posts || []).push({ x, z, side }); }
    const handcart = (z, off, yaw, fill) => { const x = cx(z) + off, p = this.pen(z); p.move(x, 0, z).ry(yaw); p.box(0, .62, 0, 1.7, .1, 1.0, { l: 'planks', c: 0x2f8f9c }); for (const [X, Z, w, d] of [[0, .5, 1.75, .05], [0, -.5, 1.75, .05], [-.86, 0, .05, 1], [.86, 0, .05, 1]]) p.box(X, .68, Z, w, .16, d, { l: 'planks', c: 0xf0b030 }); for (const Z of [-.56, .56]) { p.push().move(0, .42, Z).rx(PI / 2); p.lathe(0, -.03, 0, [[.36, 0], [.42, .01], [.42, .05], [.36, .06]], { l: 'planks', c: 0xb03a2c }, 14); for (let k = 0; k < 8; k++) p.rod([0, 0, 0], [Math.cos(k / 8 * TAU) * .38, 0, Math.sin(k / 8 * TAU) * .38], .018, { c: 0xf0b030 }, 3); p.pop(); } p.rod([-.85, .66, .35], [-1.6, .8, .35], .03, { c: 0x8a5a38 }); p.rod([-.85, .66, -.35], [-1.6, .8, -.35], .03, { c: 0x8a5a38 }); fill(p); this.obst.push([x, z, .95]); };
    const fr = (c, n, b, g) => p => { K.pile(p, -.42, .72, 0, .42, b, c, n, r, g); K.pile(p, .42, .72, 0, .42, b, mixHex(c, 0xffd040, .5), n, r, g); };
    handcart(-26, 2.0, 1.4, fr(0xff9a1c, 44, .085, .4)); handcart(-52, -2.05, 1.75, p => { for (let k = 0; k < 9; k++) p.ball(-.6 + (k % 5) * .3, .85 + (k > 4 ? .22 : 0), k > 4 ? 0 : (k % 2) * .4 - .2, .19, { c: k === 3 ? 0xe8302c : 0x2f7a34, g: .5 }, .17, .24, 9); }); handcart(-112, 2.05, 1.5, fr(0xe8f070, 40, .08, .4)); handcart(-140, -2.0, 1.6, p => { for (let k = 0; k < 6; k++) { K.basket(p, -.55 + (k % 3) * .55, (k > 2 ? .22 : -.22), .22, .14, .7); K.pile(p, -.55 + (k % 3) * .55, .8, (k > 2 ? .22 : -.22), .2, .05, [0xffa010, 0xe81f4a, 0xffffff, 0xff6ab0, 0xffd21e, 0xc05ae0][k], 22, r, .1); } }); handcart(-155, 1.95, 1.3, fr(0xf0402c, 44, .08, .6));
    // red pillar box, water pump, bicycle, benches, a cannon used as a bollard
    { const z = -70.5, x = cx(z) + 2.55, p = this.pen(z); p.move(x, 0, z); p.lathe(0, 0, 0, [[.27, 0], [.27, .1], [.23, .12], [.23, 1.15], [.28, 1.2], [.28, 1.27], [.2, 1.38], [.02, 1.44]], { c: 0xd81a14, g: .7 }, 14); p.box(-.0, .95, .225, .2, .04, .02, { c: 0x160808 }); this.obst.push([x, z, .35]); }
    { const z = -99.5, x = cx(z) - 2.5, p = this.pen(z); p.move(x, 0, z); p.lathe(0, 0, 0, [[.16, 0], [.12, .1], [.1, .9], [.14, .95], [.05, 1.15]], { c: 0x1f6a5a, g: .6 }, 10); p.rod([0, .7, 0], [.3, .66, 0], .04, { l: 'brass', g: .9 }); p.rod([0, 1, 0], [-.4, 1.3, 0], .025, { c: 0x1f6a5a }); p.disc(.35, .02, 0, .4, { c: 0x5a4a3a, g: .75 }, 12); K.vase(p, .36, 0, .9, { l: 'brass', g: .92 }, 0); this.obst.push([x, z, .35]); }
    const bike = (z, off, yaw, c) => { const x = cx(z) + off, p = this.pen(z); p.move(x, 0, z).ry(yaw).rz(.16); for (const X of [-.5, .5]) { p.push().move(X, .34, 0).rx(PI / 2); p.lathe(0, -.015, 0, [[.31, 0], [.34, .015], [.31, .03]], { c: 0x181416, g: .5 }, 16); p.lathe(0, .015, 0, [[.31, 0], [.34, -.015], [.31, -.03]].reverse(), { c: 0x181416 }, 16); for (let k = 0; k < 6; k++) p.rod([-Math.cos(k / 6 * PI) * .3, 0, -Math.sin(k / 6 * PI) * .3], [Math.cos(k / 6 * PI) * .3, 0, Math.sin(k / 6 * PI) * .3], .006, { c: 0xd8d0c0, g: .8 }, 3); p.pop(); } const o = { c, g: .7 }; p.rod([-.5, .34, 0], [-.12, .3, 0], .018, o); p.rod([-.12, .3, 0], [-.22, .82, 0], .018, o); p.rod([-.5, .34, 0], [-.2, .74, 0], .014, o); p.rod([-.2, .74, 0], [.38, .76, 0], .018, o); p.rod([-.12, .3, 0], [.38, .7, 0], .018, o); p.rod([.36, .86, 0], [.5, .34, 0], .018, o); p.rod([.36, .88, -.24], [.36, .88, .24], .015, { l: 'brass', g: .9 }); p.ball(-.24, .86, 0, .07, { c: 0x5a2a14, g: .5 }, .04, .06); }; bike(-37.5, -2.6, 1.5, 0x1a5a4a); bike(-104, 2.55, 1.62, 0x8c1a1a); bike(-61.5, 2.6, 1.7, 0x23305a);
    for (let k = 0; k < 40; k++) { const z = -3 - r() * (LEN - 8), sd = r.pick([-1, 1]), x = cx(z) + sd * r.f(2.65, 2.95), p = this.pen(z); p.move(x, 0, z); const t = r(); if (z < CROSS[0] + 1 && z > CROSS[1] - 1) continue; if (t < .4) p.quad([-.3, 0, 0], [.3, 0, 0], [.3, .4, 0], [-.3, .4, 0], { l: 'grass', cut: 1, two: 1, w: .2 }, [0, 1, 1, 0]); else if (t < .7) K.sack(p, 0, 0, r.pick([0xf0cc6c, 0xd42a16, 0xe8d8b0, 0x6a8c2c]), .5, 0); else K.crate(p, 0, 0, .5, .4, .4, 0, r() * 2); }
    this.tree(cx(-79.6) + 7.4, -96.8, 7.4, 4.4, r, 220); // the banyan at the crossing
    { const z = -96.8, x = cx(-79.6) + 7.2, p = this.pen(z); p.move(x, 0, z); }
    this.tree(cx(-101) - 7.4, -92.2 - 1.6, 7.4, 4.2, rng(5), 200, 'gulmohar'); this.tree(cx(-2) + 8, -3.2, 7, 4, rng(8), 200, 'mango'); this.tree(cx(-4) - 8.4, -3.4, 7.4, 4.2, rng(9), 190);
  }
  crossing() {
    const zc = (CROSS[0] + CROSS[1]) / 2, p = this.pen(zc), r = rng(55); this.tramZ = zc;
    for (const dz of [-.72, .72]) p.box(cx(zc), .0, zc + dz, 120, .03, .09, { c: 0xe8e4e8, g: .9, noh: 1, l: 'brass' });
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { // the cross street, fading off to either side
      const x = cx(zc) + side * (17 + i * 7), z = zc + k * 8.2, h = r.f(6, 10), q = this.pen(z), c = r.pick([0xe0ac68, 0xb8603c, 0xf0dcb0, 0xd8906c, 0x7c98b4]); q.move(x, 0, z).ry(k > 0 ? PI : 0); q.box(0, 0, -1, 6.8, h, 5, { l: 'plaster', c, sub: 2.4, top: { l: 'terrace' } }); q.quad([-3.7, h, 2.2], [3.7, h, 2.2], [3.7, h + 1.6, -1], [-3.7, h + 1.6, -1], { l: 'tiles', sub: 2, noh: 1 }); q.quad([3.7, h, -4], [-3.7, h, -4], [-3.7, h + 1.6, -1], [3.7, h + 1.6, -1], { l: 'tiles', sub: 2, noh: 1 }); q.cloth([-3, 2.8, 1.6], [3, 2.8, 1.6], [3, 2.3, 2.8], [-3, 2.3, 2.8], { l: 'stripe', c: r.pick(RICH), two: 1, w: .1 }, .06, 6, 3); q.quad([-3, 0, 1.52], [3, 0, 1.52], [3, 2.7, 1.52], [-3, 2.7, 1.52], { l: r.pick(['shelfcloth', 'shelfjar', 'shelfbrass']), s: .4, sh: .7, e: .4 }); for (let y = 3.6; y < h - 1.6; y += 2.7) for (let j = -1; j < 2; j++) q.quad([j * 2 - .45, y, 1.53], [j * 2 + .45, y, 1.53], [j * 2 + .45, y + 1.7, 1.53], [j * 2 - .45, y + 1.7, 1.53], { l: 'shutter', fit: 1, c: r.pick([0x2f6a5c, 0x8a3a28, 0x3a5a88]) }); }
    for (const s of [-1, 1]) { const x = cx(zc) + s * 5.2, z = CROSS[1] - .2; p.push().move(x, 0, z); p.lathe(0, 0, 0, [[.12, 0], [.08, .3], [.06, 5.4]], { c: 0x1f4a44, g: .6 }, 7); p.pop(); this.obst.push([x, z, .2]); } p.wire([cx(zc) - 60, 5.5, zc], [cx(zc) + 60, 5.5, zc], .1, .016, 0x18141a, 12);
  }
  harbour() {
    const r = rng(12), p = this.pen(6); for (let x = -26; x < 26; x += 4) { p.box(x + 2, -1.6, 4.4, 4, 1.62, 1.2, { l: 'stone', c: 0xf0dcb8, sub: 1.2 }); }
    for (let i = 0; i < 5; i++) p.box(cx(0), -1.5, 5.2 + i * .42, 5, 1.32 - i * .3, .42, { l: 'stone', c: 0xf6e6c8 });
    for (const x of [-6, -3.4, 3.2, 6.5, 10]) { p.lathe(cx(0) + x, 0, 4.5, [[.22, 0], [.16, .1], [.16, .5], [.26, .55], [.2, .72], [.02, .74]], { c: 0x1c1a1e, g: .6 }, 10); this.obst.push([cx(0) + x, 4.5, .4]); }
    const pile = (x, z, a) => { for (let i = 0; i < a; i++) K.crate(p, x + r.f(-.9, .9), z + r.f(-.7, .7), r.f(.6, .9), r.f(.5, .7), r.f(.5, .8), i > a * .6 ? .62 : 0, r.f(-.5, .5), r.pick([0xe0b37c, 0xc88a54, 0xf0c890])); for (let i = 0; i < 4; i++) { const X = x + r.f(-1.6, 1.6), Z = z + r.f(-1, 1); p.lathe(X, 0, Z, [[.24, 0, .7], [.32, .2], [.34, .42], [.32, .64], [.24, .84]], { l: 'planks', c: 0xb06a3c }, 10); p.disc(X, .82, Z, .24, { l: 'planks', c: 0xd8a070 }, 10); } this.obst.push([x, z, 1.5]); };
    pile(cx(0) - 6.2, 1.2, 9); pile(cx(0) + 6.2, 1, 8); pile(cx(0) + 10, -.5, 10); pile(cx(0) - 10.5, 0, 10); this.palm(cx(0) - 8.6, 2.4, 9.5, r); this.palm(cx(0) + 9.3, 2.2, 11, r); this.palm(cx(0) - 13, 1, 10, r);
    const boat = (x, z, yaw, k, c, sail) => { const q = this.pen(z); q.move(x, -1.35, z).ry(yaw).scale(k); const S = 12, prof = t => .95 * Math.sin(Math.min(1, t * 1.7) * PI / 2) * Math.sin(Math.min(1, (1 - t) * 2.6) * PI / 2) + .05; let pr; for (let i = 0; i <= S; i++) { const t = i / S, w = prof(t), zz = (t - .5) * 7, up = 1 + Math.pow(Math.abs(t - .45) * 2, 3) * .9, o = { l: 'planks', c, g: .3, noh: 1 }, o2 = { l: 'planks', c: 0xf0c890, noh: 1 }; const v = [q.v(-w, up, zz, -1, .1, 0, zz * .4, 0, o), q.v(-w * .5, 0, zz, -.8, -.6, 0, zz * .4, .6, o, .6), q.v(w * .5, 0, zz, .8, -.6, 0, zz * .4, .6, o, .6), q.v(w, up, zz, 1, .1, 0, zz * .4, 0, o), q.v(-w * .9, up, zz, .9, .5, 0, zz * .4, 0, o2), q.v(-w * .5, .5, zz, 0, 1, 0, zz * .4, .5, o2, .6), q.v(w * .5, .5, zz, 0, 1, 0, zz * .4, 1, o2, .6), q.v(w * .9, up, zz, -.9, .5, 0, zz * .4, 0, o2)]; if (pr) { q.face(pr[1], v[1], v[0], pr[0], o); q.face(v[2], pr[2], pr[3], v[3], o); q.face(v[5], pr[5], pr[4], v[4], o2); q.face(v[6], pr[6], pr[5], v[5], o2); q.face(v[7], pr[7], pr[6], v[6], o2); } pr = v; } for (const z2 of [-1.6, 0, 1.6]) q.box(0, .75, z2, 1.6, .06, .3, { l: 'planks', c: 0xd89a64, noh: 1 }); q.rod([0, .4, .4], [0, 6.2, .9], .08, { l: 'planks', c: 0xb07a4c, r1: .04, noh: 1 }, 7); if (sail) { q.rod([-.1, 2, 3.4], [.1, 7.4, -1.6], .05, { l: 'planks', c: 0xb07a4c, noh: 1 }, 6); const o = { l: 'weave', c: sail, w: .4, two: 1, noh: 1 }; q.cloth([.05, 2, 3.4], [.05, 1.6, -1.4], [.05, 7.3, -1.6], [.05, 4.6, .9].map(v => v), o, -.2, 6, 6); } for (let i = 0; i < 3; i++) K.sack(q, 0, -1 + i, r.pick([0xf0cc6c, 0xe8d8b0]), .5, .5); };
    boat(cx(0) - 5.4, 9.3, 1.3, 1, 0x1f6a78, 0xfff0d2); boat(cx(0) + 5.6, 9.8, -1.2, 1.1, 0xa8301f, 0xf4a848); boat(cx(0) + 1, 14, 1.7, 1, 0xd89a2c, 0xf6ead0); boat(cx(0) - 11, 13, .8, 1.2, 0x2f4f8c, 0xe8d8b8); boat(cx(0) + 12, 15, -.6, 1.2, 0x1c5a4c, 0xfff0d2);
  }
  gate() {
    const z = -LEN + .5, x = cx(z), p = this.pen(z), st = { l: 'stone', c: 0xf6e0b8, sub: 1.4 }, tr = { l: 'plaster', c: 0xfff4dc, noh: 1 }; this.gateX = x; p.move(x, 0, z);
    for (const k of [-1, 1]) { p.box(k * 5.1, 0, 0, 4.2, 9.2, 3.2, st); p.box(k * 5.1, 9.2, 0, 4.6, .3, 3.6, tr); p.box(k * 5.1, 3.4, .02, 4.4, .24, 3.5, tr); for (const y of [.9, 4.6]) { this.archTrim(p, k * 5.1, y + 2, 1.6, .8, .2, .15, tr); p.quad([k * 5.1 - .8, y, 1.62], [k * 5.1 + .8, y, 1.62], [k * 5.1 + .8, y + 2, 1.62], [k * 5.1 - .8, y + 2, 1.62], { l: y < 2 ? 'door' : 'window', fit: 1, c: y < 2 ? 0x2a6a58 : 0xffffff, e: .4 }); this.arch(p, k * 5.1, y + 2, 1.62, .8, { l: 'fanlight', e: .8, g: .5 }); } p.lathe(k * 5.1, 9.5, 0, [[1.5, 0], [1.75, .5], [1.6, 1.1], [1, 1.7], [.3, 2.1], [.06, 2.3]], { l: 'plaster', c: k < 0 ? 0x2f9a90 : 0x2f9a90, g: .5 }, 18); p.lathe(k * 5.1, 11.75, 0, [[.08, 0], [.18, .15], [.05, .3], [.1, .5], [.01, 1]], { l: 'brass', g: .95 }, 8); }
    // arch over the street
    let q; const R = 3.05, Y = 4.2; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI, c = Math.cos(a), s = Math.sin(a), o = { l: 'stone', c: 0xf6e0b8 }, f = 1.4, v = [p.v(c * R, Y + s * R, f, 0, 0, 1, c * R * .4, s * R * .4, o), p.v(c * R, 8.2, f, 0, 0, 1, c * R * .4, 1.7, o), p.v(c * R, Y + s * R, f, -c, -s, 0, 0, a, o, .7), p.v(c * R, Y + s * R, -f, -c, -s, 0, 1.2, a, o, .7)]; if (q) { p.face(v[0], q[0], q[1], v[1], o); p.face(q[2], v[2], v[3], q[3], o); } q = v; } this.archTrim(p, 0, Y, 1.4, R, .35, .2, { l: 'carved', c: 0xffe6c0, noh: 1 }, 14); p.box(0, 8.2, 0, 6.3, .4, 3.4, tr); for (const k of [-1, 1]) p.box(k * 3.02, 0, 0, .12, Y, 2.8, st);
    // clock tower
    p.box(0, 8.6, -.2, 4.2, 6.4, 3, st); p.box(0, 14.9, -.2, 4.8, .4, 3.6, tr); for (const k of [-1, 1]) p.box(k * 1.9, 8.6, 1.36, .4, 6.3, .2, tr); p.quad([-1.35, 11, 1.36], [1.35, 11, 1.36], [1.35, 13.7, 1.36], [-1.35, 13.7, 1.36], { l: 'clockface', fit: 1, e: .7 }); this.clockAt = { x, y: 12.35, z: z + 1.42 }; for (let i = 0; i < 3; i++) this.opening(p, { r: rng(3), trim: 0xfff4dc, sh: 0x2a6a58 }, -1.1 + i * 1.1, 9.0, .6, .9, 1.33, true);
    for (const a of [-1.7, 1.7]) for (const b of [-1.3, .9]) p.lathe(a, 15.3, b, [[.16, 0], [.12, .2], [.12, 1.7], [.2, 1.9]], tr, 8); p.box(0, 17.2, -.2, 4.4, .3, 3.2, tr); p.lathe(0, 17.5, -.2, [[1.5, 0], [1.8, .6], [1.6, 1.4], [.9, 2.2], [.2, 2.7], [.05, 2.9]], { l: 'plaster', c: 0xe8a830, g: .6 }, 20); p.lathe(0, 20.3, -.2, [[.08, 0], [.2, .2], [.05, .4], [.12, .7], [.01, 1.5]], { l: 'brass', g: .95 }, 8);
    this.lantern(p, 0, 5.4, 1.5, 1.8); this.obst.push([x - 4, z + 1, 1.2], [x + 4, z + 1, 1.2]); for (const k of [-1, 1]) this.palm(x + k * 10.5, z + 3, 12, rng(60 + k));
    // beyond the gate: domes and palms in haze
    const far = rng(9); for (let i = 0; i < 9; i++) { const X = x + (i % 2 ? 1 : -1) * (7 + i * 2.6), Z = z - far.f(5, 9) - (i > 5 ? 4 : 0); i % 3 === 2 ? this.palm(X, Z, far.f(12, 16), far) : this.tree(X, Z, far.f(9, 12), far.f(5, 6.2), far, 170, i % 3 ? 'mango' : 'banyan'); } for (let i = 0; i < 7; i++) { const X = x + (i - 3) * 9 + far.f(-2, 2), Z = z - far.f(26, 40), h = far.f(7, 12), Q = this.pen(Z), c = far.pick([0xf0c890, 0xe8a070, 0xf4dcb0]); Q.move(X, 0, Z); Q.box(0, 0, 0, 7, h, 5, { l: 'patina', c, sub: 2 }); for (const k of [-1, 1]) Q.lathe(k * 3.2, 0, 2.4, [[.5, 0], [.45, h + 2], [.75, h + 2.3], [.6, h + 3], [.05, h + 4]], { l: 'patina', c }, 9); Q.lathe(0, h, 0, [[2.4, 0], [2.9, .9], [2.5, 2.2], [1.3, 3.5], [.1, 4.6]], { l: 'plaster', c: far.pick([0x3fa098, 0xf4e4c4, 0xe8b040]), g: .4 }, 16); }
  }
  overhead() { // strings across the lane, seen from above as they pass
    const r = rng(404), H = z => [cx(z) - HALF - 5.6 * LEAN + .1, cx(z) + HALF + 5.6 * LEAN - .1]; let k = 0;
    for (let z = -11; z > -LEN + 8; z -= r.f(5.5, 8)) { if (z < CROSS[0] + 2 && z > CROSS[1] - 2) continue; const p = this.pen(z), [a, b] = H(z), y = r.f(5.2, 6.2), y2 = r.f(5.2, 6.2), z2 = z + r.f(-2.2, 2.2), t = k++ % 4;
      if (t === 0) p.string([a, y, z], [b, y2, z2], .5, { l: 'marigold', w: .25 }, 16, .06);
      else if (t === 1 || t === 3) { p.wire([a, y, z], [b, y2, z2], .4, .01, 0x3a2418, 12); const n = 19; for (let i = 1; i < n; i++) { const q = i / n, X = lerp(a, b, q), Y = lerp(y, y2, q) - .4 * 4 * q * (1 - q), Z = lerp(z, z2, q), c = RICH[(i + k) % 10], o = { c, w: .5, noh: 1 }; for (const f of [1, -1]) { const v = [p.v(X - .14, Y, Z, 0, .5, f, 0, 0, o, 1, undefined, .05), p.v(X + .14, Y, Z, 0, .5, f, 0, 0, o, 1, undefined, .05), p.v(X, Y - .32, Z + .06, 0, .5, f, 0, 0, o)]; f > 0 ? p.tri(v[2], v[1], v[0], o) : p.tri(v[0], v[1], v[2], o); } } }
      else { p.wire([a, y, z], [b, y2, z2], .3, .01, 0x3a2418, 12); for (const q of [.28, .5, .72]) { const X = lerp(a, b, q), Y = lerp(y, y2, q) - .3 * 4 * q * (1 - q) - .75, Z = lerp(z, z2, q), c = [0xff6a3a, 0xffc040, 0x3ad0b0, 0xff70a8][(k + Math.round(q * 9)) % 4]; p.lathe(X, Y, Z, [[.06, 0], [.17, .1], [.2, .26], [.15, .42], [.06, .5]], { c, e: .9, g: .3, noh: 1 }, 8); this.glows.push([X, Y + .25, Z, .6, c]); if (q === .5) this.lamps.push([X, Y, Z, .7, 1]); } }
    }
  }
  // ---- ground --------------------------------------------------------------------------------------------
  ground() {
    const r = rng(2), step = .5, pos = [], col = [], mix = [], idx = [], nx = 30, zs = []; for (let z = 4.2; z > -LEN - 30; z -= step) zs.push(z);
    const n2 = (x, z) => Math.sin(x * .9 + Math.sin(z * .37) * 2) * .5 + Math.sin(z * .61 + x * .33) * .5; this.gr = { pos, col, mix, idx };
    zs.forEach((z, j) => { for (let i = 0; i <= nx; i++) { const u = (i / nx - .5) * 2, x = cx(z) + u * 7.5, e = Math.abs(u) * 7.5, n = n2(x, z), tone = [1.0 + n * .08, .94 + n * .07, .86 + n * .05]; pos.push(x, 0, z); const pal = Math.sin(z * .16 + 1) * .5 + .5; col.push(tone[0] * lerp(1.02, .94, pal), tone[1] * lerp(.95, .92, pal), tone[2] * lerp(.90, 1.02, pal)); mix.push(clamp(.22 + smoothE(e) * .6 + n * .22 + (z > CROSS[1] && z < CROSS[0] ? -.35 : 0))); if (i < nx && j < zs.length - 1) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } } });
    function smoothE(e) { return clamp((e - 1.6) / 2.6); }
    // wide apron: quay and the cross street and everything behind
    const add = (x0, x1, zA, zB, m) => { const s = 2; for (let z = zA; z > zB; z -= s) for (let x = x0; x < x1; x += s) { const b = pos.length / 3; for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { pos.push(x + a * s, -.015, z - c * s); col.push(.96, .9, .82); mix.push(m); } idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }; add(-50, 50, 4, -LEN - 60, .55);
  }
  // ---- light baking ------------------------------------------------------------------------------------------
  raster() {
    const c = .3, X0 = -20, NX = 134, Z0 = 14, NZ = Math.ceil((LEN + 40) / c), H = new Float32Array(NX * NZ); this.hf = { c, X0, NX, Z0, NZ, H };
    for (const ch of this.chunks) { const b = ch.o, P = b.pos, I = b.idx; for (let i = 0; i < I.length; i += 3) { const a = I[i], d = I[i + 1], e = I[i + 2]; if (b.flags[a]) continue; const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], bx = P[d * 3], by = P[d * 3 + 1], bz = P[d * 3 + 2], ex = P[e * 3], ey = P[e * 3 + 1], ez = P[e * 3 + 2]; const m = Math.max(ay, by, ey); if (m < .3) continue; const s = Math.max(Math.abs(ax - bx), Math.abs(ax - ex), Math.abs(az - bz), Math.abs(az - ez), Math.abs(bx - ex), Math.abs(bz - ez)), n = Math.min(24, Math.ceil(s / c) + 1); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const w = n - u - v, x = (ax * u + bx * v + ex * w) / n, y = (ay * u + by * v + ey * w) / n, z = (az * u + bz * v + ez * w) / n, gx = Math.floor((x - X0) / c), gz = Math.floor((Z0 - z) / c); if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue; const k = gz * NX + gx; if (y > H[k]) H[k] = y; } } }
  }
  sky(x, y, z, nx, ny, nz) { // fraction of sky a point can see, from the height field
    const { c, X0, NX, Z0, NZ, H } = this.hf; let s = 0, w = 0; for (let d = 0; d < 10; d++) { const a = d / 10 * TAU, dx = Math.cos(a), dz = Math.sin(a), f = nx * dx + nz * dz + ny * .6; if (f < .02) continue; let m = 0; for (const q of [.5, 1, 1.9, 3.3, 5.6]) { const gx = Math.floor((x + dx * q - X0) / c), gz = Math.floor((Z0 - z - dz * q) / c); if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) break; const h = (H[gz * NX + gx] - y - .05) / q; if (h > m) m = h; } const si = m / Math.sqrt(1 + m * m); s += (1 - si * si * .95) * f; w += f; } return w ? s / w : .5;
  }
  lampAt(x, y, z, nx = 0, ny = 1, nz = 0) { let s = 0; for (const l of this.lamps) { const dx = l[0] - x, dz = l[2] - z, dq = dx * dx + dz * dz; if (dq > 42) continue; const dy = l[1] - y, d2 = dq + dy * dy, d = Math.sqrt(d2) || 1, n = Math.max(0, (dx * nx + dy * ny + dz * nz) / d) * .75 + .25; s += l[3] * l[4] * n / (1 + d2 * .55); } return s; }
  bake(b) {
    const n = b.n, lamp = new Uint8Array(n * 4), P = b.pos, N = b.nor, near = []; const bb = [1e9, -1e9]; for (let i = 0; i < n; i++) { const z = P[i * 3 + 2]; if (z < bb[0]) bb[0] = z; if (z > bb[1]) bb[1] = z; } const all = this.lamps; this.lamps = all.filter(l => l[2] > bb[0] - 7 && l[2] < bb[1] + 7);
    for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 4] / 127, c = N[i * 4 + 1] / 127, d = N[i * 4 + 2] / 127; const v = Math.sqrt(this.sky(x + a * .1, y, z + d * .1, a, c, d)); b.col[i * 4 + 3] = b.col[i * 4 + 3] * clamp(.22 + v * .82); const l = Math.sqrt(clamp(this.lampAt(x, y, z, a, c, d))) * 255; lamp[i * 4] = lamp[i * 4 + 1] = lamp[i * 4 + 2] = l; }
    this.lamps = all; return lamp;
  }
  finishGround() {
    const { pos, col, mix, idx } = this.gr, n = pos.length / 3, A = new Uint8Array(n * 4), Lm = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = pos[i * 3], z = pos[i * 3 + 2], v = this.sky(x, .02, z, 0, 1, 0); A[i * 4] = clamp(col[i * 3]) * 255; A[i * 4 + 1] = clamp(col[i * 3 + 1]) * 255; A[i * 4 + 2] = clamp(col[i * 3 + 2]) * 255; A[i * 4 + 3] = clamp(.12 + Math.sqrt(v) * .92) * 255; Lm[i * 4] = Lm[i * 4 + 1] = Lm[i * 4 + 2] = Math.sqrt(clamp(this.lampAt(x, 0, z))) * 255; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(n * 4).map((_, i) => i % 4 === 1 ? 127 : 0), 4, true)); g.setAttribute('aCol', new THREE.BufferAttribute(A, 4, true)); g.setAttribute('aLamp', new THREE.BufferAttribute(Lm, 4, true)); g.setAttribute('aMix', new THREE.Float32BufferAttribute(mix, 1)); g.setIndex(idx); const m = new THREE.Mesh(g, groundMaterial(L)); m.frustumCulled = false; m.matrixAutoUpdate = false; this.group.add(m); this.gr = null;
  }
  // ---- your own shop, which grows ---------------------------------------------------------------------------------
  stages() {
    this.finishGround(); const s = this.shops.you, W = s.w, r = rng(2024), H1 = 3.3; this.stage = [];
    const mk = fn => { const b = { o: new Buf(), t: new Buf() }, p = new Pen(b.o, b.t), L0 = this.lamps.length, G0 = this.glows.length; p.move(s.x, 0, s.z).ry(s.yaw).lean(LEAN); fn(p); const g = new THREE.Group(); for (const k of ['o', 't']) if (b[k].n) this.finish(b[k], k, g); this.group.add(g); this.stage.push({ g, glows: this.glows.slice(G0) }); };
    mk(p => { p.box(.2, Y0, 1.0, 1.7, .05, 1, { l: 'gunny', c: 0xf0dcb0 }); p.box(1.6, Y0, .9, .45, .3, .32, { c: 0x4a6a5c, g: .6 }); K.table(p, -.9, 1.1, .6, .24, .36); p.box(-.9, Y0 + .25, 1.1, .42, .03, .28, { l: 'ledger', fit: 1 }); K.crate(p, 2.7, .6, .6, .45, .5); K.crate(p, -2.9, .5, .7, .5, .5); });
    mk(p => { K.mat(p, .5, .75, 2.6, 1.15); for (let i = 0; i < 7; i++) p.box(-2.2 + (i % 2) * .05, Y0 + i * .085, .5, .42, .08, .3, { c: i % 2 ? 0xb8241c : 0x8c1a16, g: .25 }); const a = W / 2 - .5; p.cloth([-a, H1 - .5, .28], [a, H1 - .5, .28], [a + .1, H1 - 1, 1.2], [-a - .1, H1 - 1, 1.2], { l: 'stripe', c: 0xf08a10, w: .12, g: .25, s: .62, two: 1 }, .07, 8, 3); p.quad([-a - .1, H1 - 1.28, 1.23], [a + .1, H1 - 1.28, 1.23], [a + .1, H1 - .98, 1.2], [-a - .1, H1 - .98, 1.2], { l: 'scallop', c: 0xf08a10, cut: 1, two: 1, w: .16 }, [0, .82, W / 1.7, 0]); K.vase(p, 2.4, 1.2, 1.3, { l: 'brass', g: .93 }); p.quad([-.65, .025, 3.05], [.65, .025, 3.05], [.65, .025, 1.75], [-.65, .025, 1.75], { l: 'rangoli', cut: 1, fit: 1 }); });
    mk(p => { const y = H1 + .28, d = .95, w = W - .3, c = 0x1b8f86; p.quad([-W / 2, H1 + .02, .03], [W / 2, H1 + .02, .03], [W / 2, s.top - .3, .03], [-W / 2, s.top - .3, .03], { l: 'plaster', c, sub: 1.2 }); const q = { ...s, trim: 0xfff0cc, sh: 0xc8342c, r }; for (const x of [-2.4, 0, 2.4]) this.opening(p, q, x, y + .08, .95, 1.75, .06, x === 0); p.box(0, y - .1, d / 2, w, .12, d, { l: 'planks', c: 0xc07a48, skip: '' }); this.rail(p, 0, y + .02, 0, w - .04, d - .04, 'jali', { c: 0xffe4b0 }); for (let i = 0; i <= 4; i++) p.lathe(-w / 2 + .06 + i * (w - .12) / 4, y + .02, d - .06, [[.07, 0], [.05, .12], [.06, .9], [.04, 1], [.05, 1.9], [.1, 2.1], [.1, 2.3]], { l: 'planks', c: 0xe0a060, g: .4 }, 8); for (let i = 0; i < 26; i++) p.bush(-w / 2 + .4 + r() * 2, y + .9 - r() * r() * 1.8, d + .02, .36, { l: 'bougain', w: .4 }, 2, r); for (const x of [-3.4, 3.4]) { p.box(x, Y0, .3, .5, 2.4, .5, { l: 'carved', c: 0xffd0a0 }); } });
    mk(p => { const y = s.top + 1.2; for (const x of [-2.6, 2.6]) { p.box(x, s.top - .2, -.9, 1.9, 1.5, 1.9, { l: 'plaster', c: 0xfff0cc, sub: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.lathe(x + Math.cos(a) * .75, y, -.9 + Math.sin(a) * .75, [[.09, 0], [.06, .1], [.06, 1.1], [.12, 1.3]], { l: 'plaster', c: 0xfff0cc }, 6); } p.lathe(x, y + 1.3, -.9, [[.9, 0], [1.15, .06], [.85, .16]], { l: 'plaster', c: 0xfff0cc }, 14); p.lathe(x, y + 1.44, -.9, [[.8, 0], [.94, .22], [.85, .5], [.55, .8], [.2, 1], [.05, 1.1]], { l: 'brass', g: .93 }, 16); p.lathe(x, y + 2.5, -.9, [[.05, 0], [.1, .08], [.03, .16], [.01, .5]], { l: 'brass', g: .95 }, 8); } for (let i = 0; i < 9; i++) this.lantern(p, -W / 2 + .6 + i * (W - 1.2) / 8, 1.95 + (i % 2) * .15, 1.35, .75); p.quad([-1.1, .03, 3.2], [1.1, .03, 3.2], [1.1, Y0 + .03, 1.5], [-1.1, Y0 + .03, 1.5], { l: 'rug', c: 0xc81a30, fit: 1 }); });
    mk(p => { for (let i = 0; i < 22; i++) { const x = -W / 2 + .3 + i * (W - .6) / 21; p.string([x, H1 - .3, .42], [x + .02, H1 - .3 - .5 - .5 * Math.abs(Math.cos(i * .3)), .45], 0, { l: 'marigold', w: .4 }, 4, .075); } for (const x of [-3.6, -1.2, 1.2, 3.6]) { p.rod([x, s.top + .3, .4], [x, s.top + 3.4, .7], .03, { l: 'brass', g: .9 }); p.cloth([x, s.top + 3.3, .7], [x + 1, s.top + 3.1, .7], [x + .9, s.top + 2.5, .7], [x, s.top + 2.3, .7], { l: 'paisley', c: 0xd81a40, w: 1, two: 1 }, 0, 5, 3); } p.string([-W / 2, 4.3, 1.1], [W / 2, 4.3, 1.1], .3, { l: 'marigold', w: .2 }, 18, .1); });
    this.setStage(0);
  }
  setStage(n) { this.stage.forEach((s, i) => { s.g.visible = i <= n; }); this.stageN = n; }
  // ---- sea, sky, haloes --------------------------------------------------------------------------------------------------
  sea() {
    const g = new THREE.PlaneGeometry(160, 60, 1, 1); g.rotateX(-PI / 2); g.translate(0, -1.0, 35); const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: 'out vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: LIGHTsrc + `in vec3 vP; out vec4 o; void main(){ vec2 q=vP.xz; float t=uTime; vec2 n=vec2(cos(q.x*1.3+t*1.1+sin(q.y*.9+t*.6))+.6*cos(q.x*3.1-q.y*1.7+t*1.9),cos(q.y*1.6-t*1.2+sin(q.x*.7))+.6*cos(q.y*3.7+q.x*2.1-t*1.6))*.075; vec3 N=normalize(vec3(n.x,1.,n.y)); vec3 V=normalize(uCam-vP); float sh=sunShadow(vP,vec3(0.,1.,0.)); float fr=.06+.94*pow(1.-max(dot(N,V),0.),4.); vec3 deep=mix(vec3(.0,.16,.20),vec3(.02,.42,.40),.5+.5*sin(q.x*.4+q.y*.3+n.x*9.)); vec3 c=deep*(uSky*1.1+uSunCol*.28*sh)+fakeEnv(reflect(-V,N))*(fr*1.1+.07); float sp=pow(max(dot(reflect(-V,N),uSun),0.),90.); c+=uSunCol*sp*3.*sh; float foam=smoothstep(.75,1.,sin(q.x*2.+n.y*16.)*.5+.5)*smoothstep(7.4,5.4,q.y+n.x*6.); c=mix(c,vec3(.9)*(uSky+uSunCol*.3*sh),foam*.55); vec3 lp=vec3(1.,.5,.18)*uLampK*pow(max(0.,sin(q.x*1.1+n.x*20.)),6.)*smoothstep(18.,5.,q.y)*.5; o=vec4(fogged(c+lp,vP),1.); }` }); const w = new THREE.Mesh(g, m); this.group.add(w); }
  hands() { // the gate clock keeps the street's time
    const C = this.clockAt; this.hand = [[.62, .13], [.98, .08]].map(([l, w], i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-w, -.16, 0, w, -.16, 0, w * .9, l * .7, 0, 0, l, 0, -w * .9, l * .7, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 4, 4, 2, 3]); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x140a08, side: THREE.DoubleSide })); m.position.set(C.x, C.y, C.z + .03 + i * .03); this.group.add(m); return m; });
  }
  tell(h) { this.hand[0].rotation.z = -(h % 12) / 12 * TAU; this.hand[1].rotation.z = -(h % 1) * TAU; }
  skydome() {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, side: THREE.BackSide, depthWrite: false, vertexShader: 'out vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position*100.+cameraPosition,1.); gl_Position=p.xyww; }', fragmentShader: `uniform vec3 uSun,uSunCol,uSky,uFog,uFogSun; uniform float uTime,uNight; in vec3 d; out vec4 o; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);} void main(){ vec3 v=normalize(d); float y=max(v.y,0.); float s=max(dot(v,uSun),0.); vec3 c=mix(mix(uFog,uFogSun,pow(s,3.)),uSky*1.25,smoothstep(0.,.55,y)); vec2 p=v.xz/(y+.12)*1.4+uTime*.01; float k=n(p)*.5+n(p*2.1)*.3+n(p*4.3)*.2; c=mix(c,uFog*1.05+uSunCol*.10,smoothstep(.45,.8,k)*smoothstep(.02,.3,y)*.7); c+=uSunCol*(pow(s,300.)*3.+pow(s,12.)*.12); vec2 g=floor(v.xz/(y+.3)*90.); c+=step(.9965,h(g))*uNight*.9*smoothstep(.1,.4,y)*(.6+.4*sin(uTime*2.+h(g+3.)*40.)); o=vec4(c,1.); }` });
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); s.frustumCulled = false; s.renderOrder = 5; this.group.add(s);
  }
  halo() { // soft glow round every flame at night
    const n = this.glows.length, P = new Float32Array(n * 3), C = new Float32Array(n * 4); this.glows.forEach((g, i) => { P.set(g.slice(0, 3), i * 3); const c = g[4] || 0xffa040; C.set([(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, g[3]], i * 4); }); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aC', new THREE.BufferAttribute(C, 4));
    this.haloMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, uPx: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'in vec4 aC; out vec3 c; uniform float uPx,uNight,uTime; void main(){ vec4 v=viewMatrix*vec4(position,1.); v.z+=.4; gl_Position=projectionMatrix*v; float f=.86+.14*sin(uTime*7.+position.x*9.)*sin(uTime*11.3+position.z*5.); c=aC.rgb*aC.rgb*uNight*f; gl_PointSize=uNight<.03?0.:aC.w*3.2*uPx/-v.z; }', fragmentShader: 'in vec3 c; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=max(1.-r,0.); o=vec4(c*(a*a*a*.55+smoothstep(.3,0.,r)*.9),1.); }' });
    const m = new THREE.Points(geo, this.haloMat); m.frustumCulled = false; m.renderOrder = 9; this.group.add(m);
  }
}
import { LIGHT as LIGHTsrc } from './shaders.js';
