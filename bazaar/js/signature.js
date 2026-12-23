// The small motions that belong to one shop each: steam, a drip, a glint. Places are left in world.sigs by emblems.js.
// Only what is near the player moves, and never more than a handful of particles a second: the pool is shared by the whole street.
import { rng, TAU } from './util.js';
const r = rng(8806), rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255].map(v => v * v), NEAR = 16;
// k: [seconds between, how it is made]. n night, w wet, d daylight
const KIND = {
  steam: [.16, (f, s, n) => { const c = 1 - n * .6; f.puff(s.x + r.f(-.05, .05), s.y, s.z, { vx: r.f(-.05, .12), vy: r.f(.5, .8), s: .1, gs: .4, c: [c * .9, c * .87, c * .82], al: .14, l: 2.0 }); }],
  smoke: [.3, (f, s, n) => { const c = .34 - n * .2; f.puff(s.x + r.f(-.2, .2), s.y, s.z + r.f(-.2, .2), { vx: r.f(.1, .3), vy: r.f(.6, .9), s: .42, gs: .55, c: [c, c, c * 1.05], al: .3, l: 3.4 }); }],
  drip: [.7, (f, s) => f.emit({ k: 0, x: s.x + r.f(-.35, .35), y: s.y, z: s.z, vy: -.2, s: .05, c: rgb(s.c || 0x9cd8f0), al: .9, l: 1.1, gr: 6 })],
  glint: [.55, (f, s, n, w) => { if (r() > (1 - n * .5) * (1 - w)) return; f.emit({ k: 2, x: s.x + r.f(-2.6, 2.6) * s.ux, y: s.y + r.f(-.7, 1.3), z: s.z + r.f(-2.6, 2.6) * s.uz, s: r.f(.12, .22), gs: -.1, c: [2.4, 1.8, .8], l: .45 }); }],
  flash: [9, (f, s) => { for (let i = 0; i < 5; i++) f.emit({ k: 2, x: s.x + r.f(-.2, .2), y: s.y + r.f(-.2, .2), z: s.z, s: r.f(.3, .7), gs: .4, c: [2.6, 2.5, 2.2], l: .28 }); f.puff(s.x, s.y + .2, s.z, { s: .3, gs: .7, al: .35, l: 2.4 }); }],
  petal: [.6, (f, s, n, w) => { if (w > .5) return; const a = r() * TAU; f.emit({ k: 0, x: s.x + Math.cos(a) * 1.2, y: s.y + Math.sin(a) * 1.2, z: s.z, vx: r.f(.05, .35), vy: -.25, vz: r.f(-.1, .2), s: .09, va: 1.5, c: rgb(r.pick([0xff8a10, 0xffc41e, 0xd81e3c])), l: 4.5, gr: .22, dr: .5, sw: .7 }); }],
  fluff: [.7, (f, s, n, w) => { if (w > .3) return; const c = 1 - n * .6; f.emit({ k: 1, x: s.x + r.f(-.5, .5), y: s.y + r.f(-.3, .5), z: s.z + r.f(-.4, .4), vx: r.f(.05, .3), vy: r.f(-.05, .15), s: r.f(.07, .12), c: [c, c, c * .96], al: .8, l: 5, gr: .06, sw: .6 }); }],
  mist: [.4, (f, s, n) => { const c = 1 - n * .55; f.puff(s.x + r.f(-1.3, 1.3), s.y, s.z + r.f(-.4, .4), { vx: r.f(-.1, .1), vy: -.22, s: .3, gs: .35, c: [c * .88, c * .97, c], al: .16, l: 2.2 }); }],
  scent: [.8, (f, s, n) => { const c = 1 - n * .5; f.puff(s.x, s.y, s.z, { vx: r.f(-.1, .1), vy: .32, s: .1, gs: .3, c: [c * .85, c * .62, c * .9], al: .2, l: 2.8, sw: .4 }); }],
  moth: [.5, (f, s, n) => { if (r() > n) return; const a = r() * TAU, R = r.f(.6, 1.9); f.emit({ k: 2, x: s.x + Math.cos(a) * R, y: s.y + r.f(-1, 1.4), z: s.z + Math.sin(a) * R, vx: -Math.sin(a) * .8, vz: Math.cos(a) * .8, vy: r.f(-.2, .3), s: .07, c: [1.8, 1.3, .7], l: 1.4, sw: 1.5 }); }],
};
export class Signatures {
  constructor(world, fx, life) {
    this.fx = fx; this.life = life; this.S = (world.sigs || []).filter(s => KIND[s.k]).map((s, i) => ({ ux: 0, uz: 1, ...s, t: (i * .37) % 1 })); this.last = 0;
  }
  update(dt, P, t, night = 0, wet = 0) {
    for (const s of this.S) {
      if (Math.abs(s.z - P.z) > NEAR) continue;
      s.t -= dt; if (s.t > 0) continue;
      const [every, make] = KIND[s.k]; s.t = every * r.f(.7, 1.4) * (s.k === 'drip' ? 1 - wet * .6 : 1); make(this.fx, s, night, wet);
    }
  }
}
