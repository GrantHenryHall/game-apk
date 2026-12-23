// The boy's pigeons. If somebody stands quite still below the tower they come down, one after another, and in the end they make no
// difference between him and a wall. He has only to think of something else, and they are gone.
import { rng, TAU, PI, clamp, damp, dampAngle, lerp, STREETS } from './util.js';
import { Vehicle } from './vehicles.js';
const C = [[0x8a98b0, 0x2f7a6a, 0x4a5262, 0xe8c0a0, 0xffffff], [0xb0b8c4, 0x5a4a8a, 0x5a6272, 0, 0], [0x9aa4b4, 0x3a7a72, 0x5a6272, 0, 0], [0xb09484, 0x7a5a52, 0x6a5048, 0, 0], [0xf4f0e8, 0xf4f0e8, 0xe8e0d8, 0, 0]], WHITE = [0xfaf8f2, 0xfaf8f2, 0xf0ece4, 0xe8c0a0, 0xffffff];
const FIRST = ['Do not breathe so loudly. They are deciding.', 'Nobody move. Not even inside.', 'They come down for whoever is not waiting for them.', 'Stand like that. My uncle did it for an hour. He was asleep.'];
const SHOULDER = ['The white one is Lakshmi. She does not sit on people.', 'She thinks that you are part of a building.', 'Now you know what a roof hears all day.', 'She has never done that with me. I am not saying anything.'];
const GONE = ['You thought of something. They can tell.', 'It was not you. It is always as if it was you.', 'They will be back. They have not finished the corn.', 'Nineteen seconds longer than the policeman.'];
const N = 15;
export class Pigeons {
  constructor(W) { this.W = W; this.r = rng(50); this.b = null; this.still = 0; this.next = 0; this.up = 0; this.n = [0, 0, 0]; }
  place() { const k = this.W.w.streets.third; if (!k || !k.ready || !k.grain || !k.loft) return null; this.k = k; return this.G = { x: STREETS.third.mid(-120.4) + 1.1, z: -120.4 }; } // out in the open, beside the well, where one can see the sky
  hatch() {
    const { r, k } = this, F = k.loft; this.b = Array.from({ length: N }, (_, i) => { const a = PI / 2 + (i - (N - 1) / 2) * .21 + .5, b = { rig: 'bird', c: i === 5 ? WHITE : r.pick(C), scale: i === 5 ? 1.75 : r.f(1.45, 1.65), i, ph: r() * 6, walk: 0, yaw: r() * TAU, hx: F.x + Math.cos(a) * F.R * (i % 2 ? 1 : .94), hy: F.y0, hz: F.z + Math.sin(a) * F.R * (i % 2 ? 1 : .94), vx: 0, vy: 0, vz: 0, st: 'home', w: r.f(.5, 4), k: r() }; b.x = b.hx; b.y = b.hy; b.z = b.hz; return b; }); this.W.L.list.push(...this.b);
    const w = this.W.w, q = rng(8); new Vehicle(w.group, w.casters, p => { for (let i = 0; i < 110; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 1.5; p.disc(Math.cos(a) * d, .014, Math.sin(a) * d * .8, .04, { c: q.pick([0xf0d080, 0xe0b850, 0xf8e8b0]), noh: 1 }, 4); } }, []).place(this.G.x, this.G.z, 0); w.changed = true;
  }
  // through the air toward a point, wings and all. true when there
  fly(b, x, y, z, v, dt) {
    const dx = x - b.x, dy = y - b.y, dz = z - b.z, d = Math.hypot(dx, dy, dz); if (d < .07) { b.x = x; b.y = y; b.z = z; b.vx = b.vy = b.vz = 0; b.walk = 0; return true; } const s = Math.min(v, d * 2.6 + .35), k = d < 1.6 ? 9 : 2.6; b.vx = damp(b.vx, dx / d * s, k, dt); b.vy = damp(b.vy, dy / d * s, k, dt); b.vz = damp(b.vz, dz / d * s, k, dt); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (Math.hypot(b.vx, b.vz) > .3) b.yaw = dampAngle(b.yaw, Math.atan2(b.vx, b.vz), 7, dt); b.walk = damp(Math.max(.05, b.walk), b.vy < -.8 && d > 1.8 ? .30 : 1, 8, dt); b.ph += dt * (d < 1.8 ? 34 : 25 + b.k * 5); return false;
  }
  // where on him the first, the second and the third of them sit
  seat(i) { const P = this.W.P, s = P.scale || 1.36, [x, y, z] = [[-.17, 1.43, -.01], [.10, 1.14, .30], [.17, 1.43, -.01]][i], c = Math.cos(P.yaw), n = Math.sin(P.yaw); return [P.x + (x * c + z * n) * s, (P.y || 0) + y * s, P.z + (-x * n + z * c) * s]; }
  scatter() {
    const { W, r } = this, P = W.P, L = this.b.filter(b => b.st !== 'home' && b.st !== 'up'); if (!L.length) return; W.snd.at('wings', 0, 0); this.up = 4.6; this.a0 = r() * TAU; for (const b of L) { b.st = 'up'; b.seat = -1; b.vy = r.f(1.6, 3); b.vx = (b.x - P.x) * 1.4; b.vz = (b.z - P.z) * 1.4; b.wait = r.f(0, .22); for (let i = 0; i < 2; i++) W.fx.emit({ x: b.x, y: b.y + .3, z: b.z, vx: r.f(-.6, .6), vy: r.f(.2, .9), vz: r.f(-.6, .6), s: r.f(.03, .055), c: [.95, .95, .97], va: r.f(-2, 2), vf: r.f(3, 6), l: r.f(2, 3.6), gr: .5, dr: 1.3, sw: .9, fl: .02 }); }
    if (this.arm) { this.arm = 0; if (P.pose === 2) P.pose = 0; } if (this.count > 5) this.word = [1.5, GONE, 2]; this.count = 0;
  }
  coo(b) { const o = this.W.out(b.x, b.z, 1.6), S = this.W.snd; if (!o) return; const t = S.c.currentTime + .02, f = this.r.f(330, 420); S.tone(t, f, .16, .03, 'sine', o, .04, f * 1.1); for (let i = 0; i < 9; i++) S.tone(t + .2 + i * .038, f * (1.12 - i * .012), .045, .045 * (1 - i * .06), 'sine', o, .008); }
  update(dt) {
    const { W, r, k, G } = this, P = W.P; if (!this.b) this.hatch(); const d = Math.hypot(G.x - P.x, G.z - P.z), calm = d < 4.4 && P.walk < .12 && (P.y || 0) < .1;
    // he has moved, or has been taken somewhere else
    if (this.still > 0 && (!calm || Math.hypot(P.x - this.sx, P.z - this.sz) > .3)) { this.scatter(); this.still = 0; } if (calm) { if (!this.still) { this.sx = P.x; this.sz = P.z; this.next = 1.7; this.count = this.b.filter(b => b.st === 'ground' || b.st === 'down').length; if (this.count > 4) this.count = 4; } this.still += dt; }
    // a few are always at the corn, until somebody comes walking through
    if (!calm && this.up < 0) { if (P.walk > .2 && this.b.some(b => b.st === 'ground' && Math.hypot(b.x - P.x, b.z - P.z) < 2.3)) this.scatter(); else if (d > 5 && (this.few = (this.few || 0) - dt) < 0) { this.few = r.f(1, 3.5); const H = this.b.filter(b => b.st === 'home' && b.i !== 5); if (H.length > N - 6) { const b = r.pick(H), a = r() * TAU, R = r.f(.2, 1.3); b.st = 'down'; b.seat = -1; b.gx = G.x + Math.cos(a) * R; b.gz = G.z + Math.sin(a) * R; } } }
    if ((this.up -= dt) < 0 && this.still > 1.6 && (this.next -= dt) < 0) { // one more makes up its mind
      const H = this.b.filter(b => b.st === 'home'), seats = [5, 8, 12.5].findIndex((m, i) => this.count >= m && !this.b.some(b => b.seat === i)); this.next = r.f(.45, 1.1) * (this.count < 3 ? 1.5 : 1); if (H.length) { const b = seats >= 0 && (H.find(b => b.i === 5) || H[0]) || r.pick(H.filter(b => b.i !== 5 || H.length < 3)); b.st = 'down'; b.seat = seats; this.count++; if (seats < 0) { const n = this.count, a = n * 2.4 + .5, R = .85 + (n % 4) * .34 + r() * .2; b.gx = P.x + Math.cos(a) * R; b.gz = P.z + Math.sin(a) * R; } else { this.next = 2.2; if (seats === 1) { this.arm = 1; if (!P.pose) P.pose = 2; } } if (this.count === 2) this.word = [1.2, FIRST, 0]; if (seats === 0) this.word = [2.6, SHOULDER, 1]; }
      else { const g = seats >= 0 && this.b.find(b => b.st === 'down' || b.st === 'ground'); if (g && g.st === 'ground') { g.st = 'down'; g.seat = seats; if (seats === 1) { this.arm = 1; if (!P.pose) P.pose = 2; } } }
    }
    if (this.arm && this.still <= 0) { this.arm = 0; if (P.pose === 2) P.pose = 0; }
    if (this.word && (this.word[0] -= dt) < 0) { const [, L, j] = this.word; if (W.speak(W.L.keepers.tower, L[this.n[j] % L.length])) { this.n[j]++; this.word = null; } else if (this.word[0] < -14) this.word = null; }
    for (const b of this.b) {
      if (b.st === 'home') { b.walk = 0; b.w -= dt; if (b.w < 0) { b.w = r.f(1.5, 6); b.gy = r() * TAU; if (r() < .12) this.coo(b); } if (b.gy !== undefined) b.yaw = dampAngle(b.yaw, b.gy, 5, dt); }
      else if (b.st === 'down') { const q = b.seat >= 0 ? this.seat(b.seat) : [b.gx, 0, b.gz], far = Math.hypot(q[0] - b.x, q[2] - b.z); if (this.fly(b, q[0], q[1] + clamp((far - .5) * .55, 0, 2.6), q[2], 4.6, dt)) { b.st = b.seat >= 0 ? 'on' : 'ground'; b.w = r.f(.6, 2); } }
      else if (b.st === 'on') { const q = this.seat(b.seat); b.x = q[0]; b.y = q[1]; b.z = q[2]; b.walk = 0; b.w -= dt; if (b.w < 0) { b.w = r.f(1.6, 4.5); b.gy = P.yaw + r.f(-1.2, 1.2); if (r() < .5) this.coo(b); } if (b.gy !== undefined) b.yaw = dampAngle(b.yaw, b.gy, 5, dt); }
      else if (b.st === 'ground') { // small steps, each of them a hop, and between them they look for corn
        b.walk = 0; b.w -= dt; if (b.hop > 0) { b.hop = Math.max(0, b.hop - dt * 5.5); const u = 1 - b.hop; b.x = lerp(b.x0, b.x1, u); b.z = lerp(b.z0, b.z1, u); b.y = Math.sin(u * PI) * .06; } else if (b.w < 0) { b.w = b.left-- > 0 ? .05 : r.f(.8, 3.2); if (!(b.left > 0)) { b.left = r.i(1, 3); b.dir = r() * TAU; } const n = .11, D = Math.hypot(b.x - P.x, b.z - P.z); if (calm && D > 1.9) b.dir = Math.atan2(P.x - b.x, P.z - b.z) + r.f(-.4, .4); if (!calm && Math.hypot(b.x - G.x, b.z - G.z) > 1.7) b.dir = Math.atan2(G.x - b.x, G.z - b.z); if (D < .6) b.dir = Math.atan2(b.x - P.x, b.z - P.z); b.x0 = b.x; b.z0 = b.z; b.x1 = b.x + Math.sin(b.dir) * n; b.z1 = b.z + Math.cos(b.dir) * n; b.hop = 1; if (r() < .08) this.coo(b); } b.yaw = dampAngle(b.yaw, b.dir || 0, 9, dt);
      } else if (b.st === 'up') { if ((b.wait -= dt) > 0) continue; const T = (4.6 - this.up) * 1.05 + b.i * .13 + this.a0, R = 3.6 + b.k * 2.2, F = k.loft; if (this.up > 0) this.fly(b, F.x - 3 + Math.cos(T) * R, 7.2 + b.k * 2.6, F.z + Math.sin(T) * R, 8, dt); else if (this.fly(b, b.hx, b.hy, b.hz, 6, dt)) { b.st = 'home'; b.w = 1; } }
    }
  }
}
