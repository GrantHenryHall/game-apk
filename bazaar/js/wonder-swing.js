// A hinchko, the family swing of Gujarat: a broad carved seat on four brass chains, in its own frame, put out under the peepal. Whoever
// walks up to it is sitting on it. It remembers for a while that somebody was there.
import { rng, clamp, STREETS } from './util.js';
import { Vehicle } from './vehicles.js';
const L = 2.5, TOP = 3.05, SEAT = TOP - L; // the length of the chains, the height of the beam, and of the seat when it hangs still
const OLD = ['Higher. I am not looking.', 'It used to creak in another key.', 'Everybody in this lane has been quiet on that seat, one time or another.', 'My husband made up his mind on it. It took him four monsoons.'];
export class Swing {
  constructor(W) { this.W = W; this.a = .10; this.v = 0; this.on = false; this.off = 9; this.r = rng(77); this.nw = 0; }
  place() { const k = this.W.w.streets.third; if (!k || !k.ready) return null; this.k = k; return this.G || (this.G = k.swing ? { x: k.swing.x + .85, z: k.swing.z + .7 } : { x: STREETS.third.mid(-136.6) - 4.4, z: -136.6 }); }
  build() {
    const w = this.W.w, wood = { l: 'planks', c: 0x9a5c34, g: .35 }, carve = { l: 'carved', c: 0xc87c48, s: 1.4 }, gd = { l: 'brass', g: .93 };
    this.f = new Vehicle(w.group, w.casters, p => {
      for (const s of [-1, 1]) { const x = s * 1.42; for (const z of [-.5, .5]) { p.rod([x, 0, z * 1.5], [x, TOP, z * .12], .075, wood, 7); p.box(x, 0, z * 1.5, .3, .1, .34, { l: 'stone', c: 0xe4dccc }); } p.box(x, 1.0, 0, .07, .12, 1.0, carve); p.ball(x, TOP + .16, 0, .15, gd, .18, .15, 9); p.lathe(x, TOP + .3, 0, [[.05, 0], [.08, .08], [.01, .3]], gd, 7); }
      p.box(0, TOP - .08, 0, 3.3, .17, .2, carve); p.box(0, TOP + .09, 0, 3.4, .05, .26, wood); for (let i = 0; i < 9; i++) p.ball((i - 4) * .3, TOP - .13, .09, .05, { c: i % 2 ? 0xf0a018 : 0xe8702c }, .055, .05, 5); for (const x of [-.8, .8]) p.lathe(x, TOP - .16, 0, [[.03, 0], [.07, .04], [.03, .09]], gd, 7);
    }, []);
    this.f.place(this.G.x, this.G.z, 0); for (const x of [-1.42, 1.42]) for (const z of [-.7, .7]) this.k.obst.push([this.G.x + x, this.G.z + z, .14]);
    this.s = new Vehicle(w.group, w.casters, p => { // hangs from the beam; the pivot is at the top
      p.box(0, -L - .09, 0, 1.75, .09, .78, wood); p.box(0, -L, 0, 1.66, .07, .70, { l: 'weave', c: 0xb8283c }); p.box(0, -L + .07, 0, 1.2, .012, .5, { l: 'bandhani', c: 0xf0b83c }); p.box(0, -L, -.36, 1.7, .44, .05, carve); for (const s of [-1, 1]) { p.box(s * .85, -L, 0, .05, .22, .74, carve); p.lathe(s * .66, -L + .08, -.22, [[.10, 0], [.15, .07], [.10, .14]], { l: 'weave', c: 0x2a7a70 }, 9, 1.3); for (const z of [-.33, .33]) { for (let i = 0; i < 17; i++) { const t = i / 17, y = -L + .06 + t * (L - .12), Z = z * (1 - t * .8), big = i === 6 || i === 11; p.box(s * .84, y, Z, big ? .1 : .045, big ? .15 : .115, big ? .1 : .045, gd); } } }
    }, []);
    this.s.g.rotation.order = 'YXZ'; w.changed = true; this.pose();
  }
  pose() { this.s.place(this.G.x, this.G.z, 0, 0, TOP); this.s.g.rotation.x = -this.a; }
  // give him back to the street, where the seat is just now
  leave() { const P = this.W.P; this.down(); P.z = this.G.z + 1.15; P.x = this.G.x + clamp(this.dx || 0, -.4, .4); }
  // the one who sits there is drawn by himself, so that the street need not swing as far as he does
  sit() { const { W } = this, P = W.P, D = this.D = { ...P, rig: 'sit', busy: true, pose: 0, walk: 0, hidden: false }; D.mask -= D.mask % 2; W.L.list.push(D); P.hidden = true; W.body = D; this.on = true; }
  down() { const { W } = this, L2 = W.L.list, i = L2.indexOf(this.D); if (i >= 0) L2.splice(i, 1); W.P.hidden = false; W.body = null; this.on = false; this.off = 0; }
  creak() { const o = this.W.out(this.G.x, this.G.z, clamp(Math.abs(this.a) * 1.5, .15, .9)), S = this.W.snd; if (!o) return; const t = S.c.currentTime + .02, f = this.a > 0 ? 250 : 310; S.tone(t, f, .42, .007, 'sawtooth', o, .14, f * 1.08); S.hiss(t, .42, f * 5, 5, .010, 'bandpass', o); }
  // somebody used to sing here; or it is the chains
  hum() { const o = this.W.out(this.G.x, this.G.z, 1), S = this.W.snd; if (!o) return; let t = S.c.currentTime + .05; for (const [n, d] of [[7, .9], [5, .5], [4, .5], [5, .9], [2, .6], [4, .5], [0, 1.6]]) { const f = 277.18 * 2 ** (n / 12); S.tone(t, f, d + .25, .020, 'sine', o, .10); S.tone(t, f * 2, d + .1, .003, 'triangle', o, .12); t += d; } }
  update(dt) {
    if (!this.s) this.build(); const { W, G } = this, P = W.P, V = Math.hypot(P.vx || 0, P.vz || 0), d = Math.hypot(P.x - G.x, P.z - G.z);
    if (this.on && Math.hypot(P.x - this.px, P.z - this.pz) > 1.5) this.down(); // the day has ended, and he has been taken home
    this.off += dt; let push = 0;
    if (!this.on) { if (d > 1.7) this.free = 1; if (this.free && this.off > 1 && d < .95 && !P.hidden && !(P.y > .1)) { this.sit(); this.free = 0; this.t = 0; this.side = 0; this.one = 0; this.px = P.x; this.pz = P.z; this.v += clamp((P.vz || 0) * .25, -.5, .5); W.snd.at('buy', 0, 0); } }
    else {
      this.t += dt; const x = P.vx || 0, z = P.vz || 0; push = clamp(z / 2.7, -1, 1); this.dx = x; // a push sideways, or always the same way, and he gets down
      if (Math.abs(x) > .9 && Math.abs(x) > Math.abs(z) * 1.3) this.side += dt; else this.side = 0; const sg = Math.abs(z) > .8 ? Math.sign(z) : 0; if (sg && sg === this.sg) this.one += dt; else this.one = 0; this.sg = sg;
      if (this.t > .7 && this.side > .28 || this.one > 1.9) { this.leave(); }
    }
    // with the swing it adds, against it it takes away only a little
    const w0 = this.v; let f = push * 1.9; if (f * this.v < 0) f *= .3; this.v += (-9.8 / L * Math.sin(this.a) - this.v * (this.on ? .10 : .055) + f) * dt; this.a += this.v * dt; if (Math.abs(this.a) > .78) { this.a = Math.sign(this.a) * .78; this.v *= .2; } if (W.L.sky && W.L.sky.gust && !this.on && Math.abs(this.a) < .12) this.v += Math.cos(W.L.t * 2) * .12 * dt;
    if (w0 * this.v < 0 && Math.abs(this.a) > .12 && d < 16) this.creak(); this.pose();
    if (this.on) { // the seat goes the whole way. what he sees of the street goes a third of it
      const sn = Math.sin(this.a), cs = Math.cos(this.a), D = this.D; D.x = G.x; D.z = G.z + sn * L; D.y = TOP - cs * L + .10; D.yaw = 0; D.say = P.say; P.x = G.x; P.z = G.z + sn * L * .21; P.yaw = 0; P.walk = 0; this.px = P.x; this.pz = P.z; if (this.t > 11 && !this.said && Math.abs(this.a) > .3 && W.speak(W.L.keepers.well, OLD[this.nw % OLD.length])) { this.said = 1; this.nw++; }
      if (Math.abs(this.a) > .55 && this.r() < dt * 3) W.fx.emit({ x: G.x + this.r.f(-2, 2), y: 5, z: G.z + this.r.f(-1.5, 1), vy: -.2, s: .08, va: 2, vf: 4, c: this.r.pick([0xd8c850, 0x9cb050, 0xe8d890]), l: 4, gr: .8, dr: 1.4, sw: .9, fl: .02 });
    } else { this.said = 0; if (this.off > 3 && this.off < 3 + dt * 1.5 && Math.abs(this.a) > .06 && d < 14 && !(W.chat && W.chat.cur)) this.hum(); }
  }
}
