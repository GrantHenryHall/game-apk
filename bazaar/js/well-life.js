// What goes on in Well Street while you are thinking of something else: water is drawn and carried home, a pot grows on a wheel, sugar is
// stirred, and once a year men stand on the steps of the well and hand the mud up, with everything in it that anybody ever dropped.
import * as THREE from '../vendor/three.module.min.js';
import { TAU, PI, lerp, clamp } from './util.js';
import { Buf, Pen } from './geo.js';
import { worldMaterial } from './shaders.js';
import { Folk } from './natak-folk.js';
import { mask, V } from './people.js';
import { K } from './shops.js';
import { GD, hoop } from './kit.js';
import { mid, wood, matka, swing, CLAY } from './well-kit.js';
import { W as WELL, WHEEL } from './well-square.js';

const BR = { l: 'brass', g: .92 }, MUD = { c: 0x5a4a3a, g: .35, noh: 1 };
// name: [how many at once, build, is it only stretched lengthwise]
const PARTS = {
  rope: [2, p => p.rod([0, 0, 0], [0, 1, 0], .016, { c: 0xe0c494, noh: 1 }, 4), 1],
  bucket: [1, p => { p.lathe(0, -.46, 0, [[.01, 0], [.11, .0], [.16, .04], [.18, .27], [.165, .27], [.13, .05]], BR, 12); p.push().move(0, -.2, 0).rx(PI / 2); hoop(p, 0, 0, 0, .17, .012, { c: 0x3a3634, g: .6, noh: 1 }, 12, 4); p.pop(); }],
  pulley: [1, p => { p.push().rx(PI / 2); p.lathe(0, -.05, 0, [[.02, 0], [.21, 0], [.17, .03], [.17, .07], [.21, .1], [.02, .1]], wood(0x94684a), 14); p.pop(); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; p.rod([0, 0, .055], [Math.cos(a) * .2, Math.sin(a) * .2, .055], .018, { c: 0xe0b060, noh: 1 }, 4); } }],
  jar: [2, p => p.lathe(0, 0, 0, [[.02, 0], [.10, .01], [.17, .10], [.165, .18], [.08, .25], [.075, .29], [.11, .32]], { ...BR, c: 0xf0c080 }, 12)],
  hinchko: [5, p => swing(p, 0, -2.6, 0, 2.6, 0x9a6a4a, 1.5)],
  thrown: [1, p => p.lathe(0, 0, 0, [[.10, 0], [.17, .06], [.19, .16], [.12, .27], [.10, .31], [.13, .35], [.11, .34], [.08, .28]], { c: 0x9a7a68, g: .5, noh: 1 }, 14)],
  mark: [1, p => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; p.ball(Math.cos(a) * .47, 0, Math.sin(a) * .47, .04, { c: 0x8a6a58, noh: 1 }, .02, .04, 5); } }],
  ladle: [1, p => { p.rod([0, 0, 0], [0, .95, -.42], .018, { c: 0x4a4644, g: .7, noh: 1 }, 5); p.disc(0, .02, 0, .1, { c: 0x5a5654, g: .7, noh: 1, two: 1 }, 9); }],
  spinner: [1, p => { const w = wood(0x9a6a4a, { noh: 1 }); p.push().rz(PI / 2); hoop(p, 0, -.06, 0, .34, .018, w, 18, 4); hoop(p, 0, .06, 0, .34, .018, w, 18, 4); p.pop(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.rod([i % 2 ? .06 : -.06, 0, 0], [i % 2 ? .06 : -.06, Math.cos(a) * .34, Math.sin(a) * .34], .016, w, 4); } p.rod([-.12, 0, 0], [.12, 0, 0], .03, w, 5); }],
  stand: [1, p => { const w = wood(0x7a5140, { noh: 1 }); p.box(0, 0, .28, .34, .06, 1.1, w); for (const x of [-.11, .11]) p.box(x, .06, 0, .05, .42, .07, w); p.box(0, .06, .74, .05, .24, .1, w); p.rod([-.1, .28, .74], [.1, .28, .74], .012, { c: 0x4a4644, g: .7, noh: 1 }, 4); p.ball(0, .28, .74, .05, { l: 'fluff', c: 0xffffff, noh: 1 }, .05, .05, 5); }],
  mud: [7, p => { p.lathe(0, 0, 0, [[.16, 0], [.25, .14], [.24, .15], [.2, .1]], { l: 'basket', c: 0xd8b078 }, 10); p.ball(0, .12, 0, .21, MUD, .1, .21, 8); }],
  heap: [1, p => { p.lathe(0, 0, 0, [[1.05, 0], [.86, .1], [.62, .24], [.4, .3], [.2, .44], [.01, .47]], { l: 'earth', c: 0xa08870, noh: 1 }, 9, 1, .8); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = .25 + .75 * ((i * 7) % 26) / 26; p.at(Math.cos(a) * q, .42 * (1 - q) - .02, Math.sin(a) * q * .8, a * 3, u => u.box(0, 0, 0, .2 - q * .06, .12, .15, { l: 'earth', c: i % 3 ? 0x8c7660 : 0xa89078, noh: 1 })); }
    // what came up with it: four pots, a bell, a lamp, one shoe, coins
    matka(p, 1.25, 0, .35, .7, 0x9a6048); p.push().move(1.05, .1, .75).rz(1.3); matka(p, 0, 0, 0, .6, 0xb8785c); p.pop(); K.lota(p, .75, .95, .9, 0); K.lota(p, .4, 1.05, .7, 0); p.lathe(.05, 0, 1.05, [[.16, 0], [.13, .05], [.10, .18], [.03, .25], [.035, .3]], { ...GD, c: 0xb89850 }, 10); p.lathe(-.35, 0, 1.0, [[.09, 0], [.03, .04], [.03, .2], [.11, .25], [.1, .27]], GD, 9); p.box(-.72, 0, .85, .11, .06, .3, { c: 0x4a2c20, noh: 1 }); p.box(-.72, .06, .76, .11, .08, .12, { c: 0x4a2c20, noh: 1 }); for (let i = 0; i < 12; i++) p.disc(.3 + Math.cos(i * 2.4) * .06 * Math.sqrt(i), .012 + i * .001, 1.35 + Math.sin(i * 2.4) * .06 * Math.sqrt(i), .032, { ...GD, c: i % 3 ? 0xe8c070 : 0xd8d8d0 }, 7); }],
};
// all that moves here is one mesh, and each thing has a bone in it. what is not asked for is not drawn
class Things {
  constructor(w) {
    const b = new Buf(), p = new Pen(b), bone = []; this.of = {}; let k = 0; for (const name in PARTS) { const [n, fn, long] = PARTS[name]; this.of[name] = { at: k, n, used: 0 }; for (let i = 0; i < n; i++, k++) { const n0 = b.n; fn(p); for (let q = n0; q < b.n; q++) bone[q] = k + (long ? .5 : 0); } }
    const g = b.geometry(); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(bone), 1)); this.A = Array.from({ length: k }, () => new THREE.Vector4()); this.Q = Array.from({ length: k }, () => new THREE.Vector4(0, 0, 0, 1));
    const old = 'vec4 w=modelMatrix*vec4(p,1.); mat3 nm=mat3(modelMatrix);', mk = o => { const m = worldMaterial(o); Object.assign(m.uniforms, { uBP: { value: this.A }, uBQ: { value: this.Q } }); if (!m.vertexShader.includes(old)) console.warn('well-life: the world shader has changed'); m.vertexShader = `in float aB; uniform vec4 uBP[${k}],uBQ[${k}]; mat3 qm(vec4 q){ vec3 a=q.xyz*2.,x=q.x*a,y=q.yyy*a,z=q.zzz*a,w=q.w*a; return mat3(1.-y.y-z.z,x.y+w.z,x.z-w.y,x.y-w.z,1.-x.x-z.z,y.z+w.x,x.z+w.y,y.z-w.x,1.-x.x-y.y); }\n` + m.vertexShader.replace(old, 'int bi=int(aB+.1); vec4 bp=uBP[bi]; mat3 nm=qm(uBQ[bi]); if(bp.w<=0.){ gl_Position=vec4(2.,2.,2.,1.); return; } vec4 w=vec4(bp.xyz+nm*(p*(fract(aB+.1)>.4?vec3(1.,bp.w,1.):vec3(bp.w))),1.);'); return m; };
    this.mat = mk({}); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.userData = { main: this.mat, depth: mk({ depth: true }) }; w.group.add(this.mesh); w.casters.push(this.mesh); w.changed = true;
  }
  begin() { for (const a of this.A) a.w = 0; for (const k in this.of) this.of[k].used = 0; this.any = 0; }
  put(name, x, y, z, yaw = 0, rx = 0, rz = 0, s = 1) { const o = this.of[name]; if (o.used >= o.n || s <= 0) return; const i = o.at + o.used++; this.any++; this.A[i].set(x, y, z, s); const a = Math.cos(rx / 2), b = Math.cos(yaw / 2), c = Math.cos(rz / 2), d = Math.sin(rx / 2), e = Math.sin(yaw / 2), f = Math.sin(rz / 2); this.Q[i].set(d * b * c + a * e * f, a * e * c - d * b * f, a * b * f - d * e * c, a * b * c + d * e * f); }
  rope(a, b) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z); if (l > .02) this.put('rope', a[0], a[1], a[2], Math.atan2(x, z), Math.acos(y / l), 0, l); }
  end() { this.mesh.visible = this.any > 0; }
}
const SKIN = [0xd6a47e, 0xdfb08c, 0xcf9c76], bit = (a, n, on) => { const b = 2 ** n, h = Math.floor(a.mask / b) % 2; if (on && !h) a.mask += b; if (!on && h) a.mask -= b; };

export function life(ctx) {
  const F = new Folk(ctx, 1911), { r, P, L, k, fx, talk } = F, T = new Things(ctx.w), arc = ctx.chat && ctx.chat.arc, day = () => arc ? arc.day() : 1, wet = () => (L.sky && L.sky.rain || 0) > .3, S = k.shops;
  // the women who sit in this street sit like women, and nobody has put a hat on them
  for (const id of ['well', 'khadi', 'quilts', 'midwife']) { const a = L.keepers[id]; if (a && a.rig === 'sit') { a.mask = mask('hair', ...(id === 'khadi' ? [] : ['shawl'])); a.face = 2; a.front = 7; } }
  const sitting = (c, x, z, yaw, o) => F.add(c, x, z, yaw, { rig: 'sit', ...o }), at = (id, x, z, y = .45) => ({ ...k.loc(S[id], x, z), y });
  const out = (d, zs) => zs.map(([z, y]) => [d.x + Math.sin(d.yaw) * z, d.z + Math.cos(d.yaw) * z, y]), lane = (z0, z1, off) => { const n = Math.max(1, Math.round(Math.abs(z1 - z0) / 4)), o = []; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n); o.push([mid(z) + off, z, 0]); } return o; };

  // --- water. one draws, one waits, one is on her way home with it, and it takes as long as it takes
  const HOLD = [60.96, WHEEL.z], DOORS = (k.doors || []).filter(d => d.z < -99 && d.z > -109 || d.side > 0 && d.z < -133 && d.z > -160);
  const carry = (a, on) => { bit(a, V.pot, on); a.pose = on ? 1 : 0; }, WO = [[0x34486e, 0x3a706a, 0xd8b060], [0xd09a3c, 0x7a3050, 0xd8b050], [0x58754c, 0x34486e, 0xd8b060]].map((c, i) => F.add(['woman', { c: [...c, SKIN[i]], veil: 1 }], 0, 0, 0, { hidden: true, st: 'home', t: i * 9 + .5 })); let busy = null, slot = [null, null];
  const come = a => { const d = DOORS[r.i(0, DOORS.length - 1)]; if (!d) return; const near = F.seen(d.x, d.z), z0 = d.z, s = slot.indexOf(null); if (s < 0) return; slot[s] = a; a.slot = s; Object.assign(a, { x: d.x, z: d.z, y: .45, yaw: d.yaw, hidden: false, st: 'come', n: 0 }); const w = [62.0 + s * .75, WHEEL.z - .9 - s * 1.1, 0]; a.path = [...out(d, [[.9, .45], [1.45, .45], [2.0, .2], [2.7, 0]]), ...lane(z0 + (WHEEL.z > z0 ? 2 : -2), WHEEL.z + (WHEEL.z > z0 ? -3 : 3), .5), w]; if (!near) { a.n = 4; a.x = a.path[4][0]; a.z = a.path[4][1]; a.y = 0; } carry(a, 1); };
  F.set(52, 68, -148, -99, dt => {
    const day2 = day() === 2; for (const a of WO) {
      if (a.st === 'home') { a.t -= dt; if (a.t < 0 && !day2 && !(wet() && a !== WO[0])) come(a); }
      else if (a.st === 'come') { if (F.along(a, a.path, .95, dt)) { a.st = 'wait'; } }
      else if (a.st === 'wait') { F.turn(a, -PI / 2 - .3, dt); if (!busy) { busy = a; slot[a.slot] = null; a.st = 'step'; } }
      else if (a.st === 'step') { if (F.go(a, HOLD[0], HOLD[1], .8, dt)) { a.st = 'draw'; a.t = 0; a.wet = 0; carry(a, 0); a.pose = 4; F.solid(a); } }
      else if (a.st === 'draw') { a.t += dt; F.turn(a, -PI / 2, dt); a.pose = a.t < 17.4 ? 4 : 2; if (a.t > 7 && !a.wet) { a.wet = 1; F.sound('splash', WHEEL.x, WHEEL.z); for (let i = 0; i < 6; i++) fx.puff(WHEEL.x + r.f(-.3, .3), WELL.y + .1, WHEEL.z + r.f(-.3, .3), { s: .14, gs: .5, vy: .05, al: .2, l: 1.1, c: [.8, .95, .85] }); } if (a.t > 18.6) { F.loose(a); busy = null; carry(a, 1); a.st = 'go'; a.n = 0; const d = DOORS[r.i(0, DOORS.length - 1)]; a.path = [[62.2, WHEEL.z + .2, 0], ...lane(WHEEL.z + (d.z > WHEEL.z ? 3 : -3), d.z + (d.z > WHEEL.z ? -2 : 2), 1.1), ...out(d, [[2.7, 0], [2.0, .2], [1.45, .45], [.45, .45]])]; } }
      else if (a.st === 'go') { if (F.along(a, a.path, .78, dt)) { a.hidden = true; a.st = 'home'; a.t = r.f(5, 16); } }
    }
    // the bucket, the wheel, the rope from hand to wheel to water
    const a = busy && busy.st === 'draw' ? busy : null, t = a ? a.t : 0, top = 1.75, low = WELL.y + .3, y = !a ? top : t < 1 ? top : t < 7 ? lerp(top, low, (t - 1) / 6) : t < 8.6 ? low - .12 * Math.sin((t - 7) / 1.6 * PI) : t < 16 ? lerp(low, top, (t - 8.6) / 7.4) : top; let bx = WHEEL.x; if (a && t > 16) bx = lerp(WHEEL.x, 60.3, Math.sin(clamp((t - 16) / 1.6) * PI)); T.put('pulley', WHEEL.x, WHEEL.y, WHEEL.z, 0, 0, (top - y) / .17); T.put('bucket', bx, y, WHEEL.z); T.rope([bx, y, WHEEL.z], [WHEEL.x - .17, WHEEL.y, WHEEL.z]); const h = a && t < 17 ? [a.x - .42, 1.18 + .1 * Math.sin(t * 3.2), a.z] : [60.42, .5, WHEEL.z]; T.rope(h, [WHEEL.x + .17, WHEEL.y + .06, WHEEL.z]); if (a) T.put('jar', 60.34, .46, WHEEL.z - 1.0);
  });

  // --- swings on the verandas, and whoever has nothing better to do
  { const G = ['woman', 'merchant', 'woman', 'plain'], A = (k.swings || []).slice(0, 5).map((s, i) => ({ ...s, a: sitting([G[i % 4], {}], s.x, s.z, s.yaw, { hidden: !(i < 3) }), i })); for (const s of A) { if (s.a.c && G[s.i % 4] === 'woman') { s.a.mask = mask('hair', 'shawl'); s.a.face = 2; s.a.front = 7; } F.set(s.x - 1, s.x + 1, s.z - 1, s.z + 1, (dt, t) => { const q = (s.a.hidden ? .02 : .13 + .06 * Math.sin(t * .11 + s.i)) * Math.sin(t * 1.75 + s.i * 2); T.put('hinchko', s.x, s.y, s.z, s.yaw, q); const n = -Math.sin(q) * 2.05; s.a.x = s.x + Math.sin(s.yaw) * n; s.a.z = s.z + Math.cos(s.yaw) * n; s.a.y = s.y - Math.cos(q) * 2.05; s.a.yaw = s.yaw; }); } }

  // --- the potter's boy, at the wheel in the yard: a pot comes up out of nothing, and is taken off, and there is nothing again
  if (k.wheel) { const { x, z } = k.wheel, a = sitting(['plain', { c: [0xd2a07a, 0xe4d8c0, 0xb8432c, 0xd2a07a], hat: 'hair' }], x - .05, z - .82, 0, { pose: 4, y: .02 }); let u = 0; F.set(x - 2, x + 2, z - 2, z + 2, (dt, t) => { u = (u + dt / 21) % 1; const on = u < .84, q = t * (on ? 7 : 1.2); a.pose = on ? 4 : 2; T.put('mark', x, .31, z, q); if (on) { const s = lerp(.45, 1.25, clamp(u / .7)); T.put('thrown', x + .008 * Math.sin(q), .3, z + .008 * Math.cos(q), q, 0, 0, s); } }); }
  // --- Vasudha's wheel. from the third day it goes round. while she is away it does not
  { const q = S.khadi.keeper, K0 = L.keepers.khadi, y = S.khadi.yaw, x = q.x + Math.sin(y) * .1 + Math.cos(y) * .72, z = q.z + Math.cos(y) * .1 - Math.sin(y) * .72; let g = 0; F.set(x - 2, x + 2, z - 2, z + 2, dt => { const on = day() >= 3 && K0 && !K0.hidden && !(day() >= 5 && day() <= 8); if (on) g += dt * (2.6 + .8 * Math.sin(F.t * .7)); T.put('stand', x, .47, z, y); T.put('spinner', x, .47 + .42, z, y, g); }); }
  // --- sugar, which must not be left; quilts, at which two sew better than one; a box; a lock
  { const p = at('sweets', 1.75, .06), c = at('sweets', 1.75, .8), a = F.add(['plain', { c: [0xf4ecdc, 0xf0e4cc, 0xc84a34, 0xd6a47e], hat: 'cap' }], p.x, p.z, S.sweets.yaw, { y: .46, pose: 4 }); let s = 0; F.set(p.x - 2, p.x + 2, p.z - 2, p.z + 2, (dt, t) => { const g = t * 1.5; T.put('ladle', c.x + Math.cos(g) * .2, .45 + .64, c.z + Math.sin(g) * .2, S.sweets.yaw, 0, Math.cos(g) * .12); s -= dt; if (s < 0) { s = .7; fx.puff(c.x + r.f(-.2, .2), 1.2, c.z + r.f(-.2, .2), { s: .13, gs: .35, vy: .5, al: .13, l: 1.6 }); } a.yaw = S.sweets.yaw + .08 * Math.sin(t * .4); }); }
  { const p = at('quilts', 2.4, .1), a = sitting(['girl', {}], p.x, p.z, S.quilts.yaw, { y: .5, pose: 4 }); a.mask = mask('hair'); a.face = 3; const q = at('inlay', 2.35, .15), b = sitting(['plain', { c: [0xe4d8c0, 0xf0e4cc, 0x3a706a, 0xdfb08c], hat: 'skull', specs: 1 }], q.x, q.z, S.inlay.yaw, { y: .5, pose: 4 }); void b; }
  { const p = at('locks', .15, 1.25), a = F.beast('cat', [0xa8a49c, 0, 0, 0], p.x, p.z, S.locks.yaw, { scale: .78, y: .5 }); let w = 2, tk = 9; F.set(p.x - 2, p.x + 2, p.z - 2, p.z + 2, (dt, t) => { w -= dt; if (w < 0) { w = a.up ? r.f(4, 9) : r.f(3, 7); a.up = !a.up; } a.y += ((a.up ? .56 : .36) - a.y) * (1 - Math.exp(-7 * dt)); a.yaw = S.locks.yaw + .7 * Math.sin(t * .5); tk -= dt; if (tk < 0) { tk = r.f(14, 26); if (F.dist(a) < 9 && !talk.busy(1)) F.sound('hammer', p.x, p.z); } }); }

  // --- the second day: the well is cleaned out, as it is once a year
  { const mx = 56.95, d = .2375, HX = 62.1, HZ = -129.5, st = i => [mx + (i % 2 ? .4 : -.4), -d * (st.at[i] + 1), WELL.z1 + (st.at[i] + .5) * d]; st.at = [0, 3, 6, 9, 12, 16];
    const C = r2 => ['plain', { c: [r2 % 3 ? 0xd2a07a : 0xe4d8c0, [0xe4d8c0, 0xd0bc98, 0x34486e][r2 % 3], [0xb8432c, 0xd09a3c, 0x3a706a][r2 % 3], SKIN[r2 % 3]], hat: r2 % 2 ? 'turban' : 'hair', shawl: 0 }]; let M = null, B = [], ob = [HX, HZ, .95], t = 0, i = 0, wait = 1.5;
    const open = () => { M = { men: st.at.map((q, n) => { const p = st(n); return F.add(C(n), p[0], p[2], n % 2 ? -PI / 2 : PI / 2, { y: p[1], pose: 2 }); }), top: [0, 1].map(n => F.add(C(n + 6), 58.6 + n, -132.3, 0, { st: 0, n: 0 })), show: F.add(['plain', { c: [0xf4ecdc, 0xf0e4cc, 0xc84a34, 0xdfb08c], hat: 'cap' }], HX + .2, HZ - 1.45, 0, { pose: 2 }), kids: [F.add(['boy', {}], HX + 1.5, HZ - .6, -2), F.add(['girl', {}], HX + 1.35, HZ + .5, -1.6)] }; F.solid(M.show); k.obst.push(ob); B = [0, 1, 2].map(n => ({ u: n * 1.9 })); };
    const close = () => { for (const a of [...M.men, ...M.top, M.show, ...M.kids]) { F.loose(a); const q = L.list.indexOf(a); if (q >= 0) L.list.splice(q, 1); } const q = k.obst.indexOf(ob); if (q >= 0) k.obst.splice(q, 1); M = null; };
    F.set(53, 66, -137, -119, dt => { if (day() !== 2) { if (M) close(); return; } if (!M) open(); t += dt; const N = M.men.length, J = L.keepers.well;
      for (const m of M.men) m.near = 0; for (const b of B) { const j = Math.floor(b.u), f = b.u - j; if (j >= N - 1) { const c = M.top.find(c => c.st === 1); if (c) { c.st = 2; c.n = 0; c.pose = 1; b.u = 0; } else { const p = st(0); T.put('mud', p[0] + .3, p[1] + 1.0, p[2]); M.men[0].near = 1; } continue; } b.u += dt * .62; const A0 = st(N - 1 - j), A1 = st(N - 2 - j), e = clamp((f - .3) / .7), s = e * e * (3 - 2 * e); M.men[N - 1 - j].near = M.men[N - 2 - j].near = 1; const h = q => [q[0] + (mx - q[0]) * .85, q[1] + 1.02, q[2]], a = h(A0), c = h(A1); T.put('mud', lerp(a[0], c[0], s), lerp(a[1], c[1], s) + .12 * Math.sin(s * PI), lerp(a[2], c[2], s)); }
      M.men.forEach((m, n) => { m.pose = m.near ? 4 : 2; F.turn(m, (n % 2 ? -PI / 2 : PI / 2) + (m.near ? .35 * Math.sin(t * 1.9 + n) : 0), dt); });
      M.top.forEach((c, n) => { if (c.st === 0) { if (F.go(c, mx + .55 + n * .8, -131.95, .9, dt)) { F.turn(c, .3 - PI / 2, dt); if (!M.top.some(q => q !== c && q.st === 1)) c.st = 1; } } else if (c.st === 1) { if (F.go(c, mx + .3, -131.7, .8, dt)) F.turn(c, 0, dt); } else if (c.st === 2) { T.put('mud', c.x, 1.78 * c.scale / 1.12, c.z); if (F.along(c, [[58.6, -132.3], [61.2, -131.6], [HX - .3, HZ - 1.25]], .85, dt)) { c.st = 3; c.n = 0; c.pose = 0; for (let q = 0; q < 5; q++) fx.puff(HX + r.f(-.3, .3), .5, HZ + r.f(-.3, .3), { s: .16, gs: .4, al: .16, l: 1, c: [.5, .42, .34] }); } } else if (F.along(c, [[61.0, -132.4], [58.9, -132.7]], .95, dt)) c.st = 0; });
      M.show.pose = Math.sin(t * .5) > .2 ? 5 : 2; if (J) F.turn(M.show, Math.atan2(J.x - M.show.x, J.z - M.show.z), dt); for (const [n, a] of M.kids.entries()) { a.w = (a.w || 3 + n * 4) - dt; if (a.w < 0 && !a.run) { a.run = 1; a.n = 0; } if (a.run) { if (F.along(a, [[HX + 2.0, HZ - 3 - n], [HX + 1.4 + n, HZ - 7.5], [HX + 2.2, HZ - 4], [HX + 1.5, HZ - .6 + n * 1.1]], 2.1, dt)) { a.run = 0; a.w = r.f(7, 15); } } else F.turn(a, Math.atan2(HX - a.x, HZ - a.z), dt); }
      T.put('heap', HX, 0, HZ, .2);
      // the words are the writer's. Jamna says whose each thing is
      const q = arc && arc.scenes(2).find(q => q.at === 'well'), Ls = q && q.lines; if (Ls && i < Ls.length && (wait -= dt) < 0) { const [n, text] = Ls[i], a = [J, M.show, M.men[0], ...M.kids][n] || M.show; if (a && !a.hidden && F.dist(a) < 12 && !talk.busy(1)) { talk.say('wellday', a, text, { prio: 1 }); wait = talk.time(text) + .5; i++; } } });
  }
  const up = F.update.bind(F); return { F, T, update(dt, t) { T.begin(); if (P.x > 14) up(dt); T.end(); } };
}
