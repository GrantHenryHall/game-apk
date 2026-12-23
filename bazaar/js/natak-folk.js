// People and animals who have something to do. Everybody walks there; nobody is ever moved. A company sleeps while you are far away.
import * as THREE from '../vendor/three.module.min.js';
import { rng, TAU, PI, lerp, clamp, dampAngle } from './util.js';
import { look } from './life.js'; import { gait } from './people.js'; import { STRIDE } from './beasts.js'; import { Vehicle } from './vehicles.js';

const CATCH = { bull: 1, goat: 1, dog: 1, hen: 1 };
export class Folk {
  constructor(ctx, seed) { Object.assign(this, { ctx, L: ctx.L, P: ctx.P, fx: ctx.fx, talk: ctx.talk, k: ctx.k, r: rng(seed), t: 0, sets: [], props: [] }); }
  sound(n, x, z) { this.L.sfx(n, x, z); }
  dist(a) { return Math.hypot(a.x - this.P.x, a.z - this.P.z); }
  // could anybody see it if something appeared there just now?
  seen(x, z, m = 0) { const P = this.P; return Math.abs(x - P.x) < 23 + m && z < P.z + 23 + m && z > P.z - 60 - m; }
  // a company between x0..x1 and z0..z1, and what it does: fn(dt, T)
  set(x0, x1, z0, z1, fn, far = 0) { const s = { x0, x1, z0, z1, fn, t: 0, far, props: [], on: false }; this.sets.push(s); this.cur = s; return s; }
  add(k, x, z, yaw = 0, o = {}) { const a = look(typeof k === 'string' ? [k, {}] : k, this.r); Object.assign(a, { x, y: 0, z, yaw, walk: 0, ph: this.r() * 6, busy: true }, o); if (a.rig === 'sit') a.mask -= a.mask % 2; this.L.list.push(a); return a; }
  beast(rig, c, x, z, yaw = 0, o = {}) { const a = { rig, c, x, y: 0, z, yaw, scale: 1, ph: this.r() * 6, walk: 0, busy: true, ...o }; this.L.list.push(a); return a; }
  solid(a) { if (!a.st) { a.st = 1; this.L.solid.push(a); } } loose(a) { if (a.st) { a.st = 0; const S = this.L.solid, i = S.indexOf(a); if (i >= 0) S.splice(i, 1); } }
  prop(build, more, like) { const w = this.ctx.w, v = new Vehicle(w.group, w.casters, build, [], more, like); w.changed = true; v.g.visible = false; if (this.cur) this.cur.props.push(v); return v; }
  step(a, s, dt) { if (a.rig === 'elephant') { a.walk += (clamp(s) - a.walk) * (1 - Math.exp(-4 * dt)); a.ph += s * dt * STRIDE.elephant / (a.scale || 1) / Math.max(.45, a.walk); } else gait(a, s, dt, CATCH[a.rig] ? 9 : 6); }
  // walk toward a place; true when there. whoever is in the way is waited for
  go(a, x, z, v, dt, { stop = .1, turn = 6, rude = 0 } = {}) {
    const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), P = this.P; let s = Math.min(v, d / .3); if (!rude && d > .1 && Math.hypot(P.x - a.x - dx / d * .7, P.z - a.z - dz / d * .7) < .62) s = 0;
    if (d > .04 && s > 0) { const want = Math.atan2(dx, dz); a.yaw = dampAngle(a.yaw, want, turn, dt); a.x += dx / d * s * dt; a.z += dz / d * s * dt; } else s = 0; this.step(a, s, dt); return d < stop;
  }
  // along points [x, z, y], one after another; true at the last
  along(a, path, v, dt, o) { if (a.n === undefined) a.n = 0; if (a.n >= path.length) { this.step(a, 0, dt); return true; } const q = path[a.n], b = path[a.n - 1] || [a.x, a.z, a.y]; if (this.go(a, q[0], q[1], v, dt, { stop: a.n < path.length - 1 ? .35 : .1, ...o })) a.n++; if (q[2] !== undefined) { const D = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1, e = clamp(1 - Math.hypot(q[0] - a.x, q[1] - a.z) / D); a.y = lerp(b[2] || 0, q[2], e); } return false; }
  turn(a, yaw, dt, k = 4) { a.yaw = dampAngle(a.yaw, yaw, k, dt); this.step(a, 0, dt); }
  face(a, b, dt, k = 4) { this.turn(a, Math.atan2(b.x - a.x, b.z - a.z), dt, k); }
  say(key, a, text, near = 13, prio = 0) { const T = this.talk; if (this.dist(a) > near || T.busy(1) || T.has(key)) return false; T.say(key, a, text, { prio }); return true; }
  update(dt) {
    this.t += dt; const P = this.P; for (const s of this.sets) { const m = 26 + s.far, on = P.x > s.x0 - m && P.x < s.x1 + m && P.z > s.z0 - 24 && P.z < s.z1 + 62; if (on !== s.on) { s.on = on; for (const v of s.props) v.g.visible = on; } if (on) { s.t += dt; s.fn(dt, s.t); } }
  }
}
// a thing on a string, up in the wind
export function kite(F, c) {
  const v = F.prop(p => { for (const f of [1, -1]) { const T = (A, B, C, c) => { const o = { c, noh: 1, w: .1 }, n = [A, B, C].map(q => p.v(...q, 0, f, 0, 0, 0, o)); f > 0 ? p.tri(n[0], n[1], n[2], o) : p.tri(n[2], n[1], n[0], o); }; T([0, 0, 0], [0, 0, -.7], [-.6, 0, 0], c[0]); T([0, 0, 0], [.6, 0, 0], [0, 0, -.7], c[1]); T([0, 0, 0], [-.6, 0, 0], [0, 0, .75], c[1]); T([0, 0, 0], [0, 0, .75], [.6, 0, 0], c[0]); } for (let i = 0; i < 6; i++) p.quad([-.06, 0, .8 + i * .2], [.06, 0, .8 + i * .2], [.06, 0, .7 + i * .2], [-.06, 0, .7 + i * .2], { c: c[i % 2], two: 1, noh: 1, w: .1 }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(33), 3)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xfff4e0, transparent: true, opacity: .55 })); l.frustumCulled = false; v.g.parent.add(l); v.g.rotation.order = 'YXZ';
  F.cur.props.push({ g: l }); v.fly = (a, x, y, z, t, i) => { v.g.position.set(x, y, z); v.g.rotation.set(.35 + Math.sin(t * 1.7 + i) * .15, Math.sin(t * .9 + i) * .4, Math.cos(t * 1.3 + i) * .25); const P = g.attributes.position, s = a.scale || 1; for (let j = 0; j < 11; j++) { const u = j / 10; P.setXYZ(j, lerp(a.x, x, u), lerp((a.y || 0) + 1.25 * s, y, u) - Math.sin(u * PI) * 1.1, lerp(a.z, z, u)); } P.needsUpdate = true; }; return v;
}
