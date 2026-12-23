// The wire over Natak Road, and Tara on it. Some mornings she goes over to the Victoria and back, because she likes it up there. On the eighth
// day she goes because there is a boy sitting at the other end.
import { clamp, lerp, damp, dampAngle, rng, here } from './util.js'; import { look } from './life.js'; import { gait } from './people.js';
const PI = Math.PI;
export class Wire {
  constructor(W) { this.W = W; this.r = rng(88); this.on = false; this.reach = 90; this.u = 0; this.gap = 0; this.rest = 0; this.dir = 1; this.v = 0; this.t = 0; this.last = 0; }
  get k() { return this.W.w.streets && this.W.w.streets.second; }
  place() { const k = this.k; return k && k.rope ? { x: k.rope.a[0], z: k.rope.a[2] } : null; }
  day() { const A = this.W.chat && this.W.chat.arc; return A ? A.day() : this.W.s.day; }
  at(u) { const { a, b, sag } = this.k.rope; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]; }
  // the hours at which she is up there. on the day of the boy she is there before you are
  hours() { const h = this.W.s.hour, d = this.day(); return d === 8 ? h < 9.6 : (d % 3 !== 2) && (h > 9.8 && h < 11.4 || h > 16 && h < 17.2) && !/storm|rain/.test(this.W.L.sky && this.W.L.sky.name || ''); }
  begin() {
    const L = this.W.L, c = L.keepers.circus; if (!c || c.hidden || c.say || this.W.chat && this.W.chat.cur) return; this.on = true; this.c = c; c.hidden = true; this.d8 = this.day() === 8; this.u = this.d8 ? .3 : 0; this.dir = 1; this.rest = this.d8 ? 0 : 3;
    this.a = { ...c, hidden: false, keeper: null, home: undefined, busy: true, pose: 5, walk: 0, ph: 0, clone: null, talk: 0 }; L.list.push(this.a);
    if (this.d8) { const q = this.at(1); this.b = Object.assign(look(['boy', { c: [0xf0e4cc, 0xf4f0e8, 0xd02838, 0xd6a47e], hat: 'topi' }], this.r), { x: q[0] - .5, y: q[1] - .1, z: q[2] - .35, yaw: 0, walk: 0, ph: 0, busy: true, rig: 'sit' }); this.b.legs = this.b.mask % 2; this.b.mask -= this.b.legs; L.list.push(this.b); }
  }
  end() { if (!this.on) return; this.on = false; const L = this.W.L; for (const a of [this.a, this.b]) { const i = a ? L.list.indexOf(a) : -1; if (i >= 0) L.list.splice(i, 1); } this.a = this.b = null; this.c.hidden = false; }
  update(dt) {
    const P = this.W.P, p = this.place(); if (!p) return; const far = Math.hypot(P.x - p.x, P.z - p.z), can = here === 'second' && this.hours();
    if (!this.on) { if ((this.gap -= dt) < 0) { this.gap = .5; if (can && (far > 30 || this.day() === 8)) this.begin(); } return; }
    if (here !== 'second' || !can && (far > 46 || this.u < .02)) { this.end(); return; } this.c.hidden = true;
    this.t += dt; const a = this.a, end = this.d8 ? .955 : .97; let want = 0; if (this.rest > 0) this.rest -= dt; else want = .52 + .16 * Math.sin(this.t * .7); if (!can && this.dir > 0) { this.dir = -1; this.rest = Math.min(this.rest, 1); a.pose = 5; }
    const len = Math.hypot(this.k.rope.b[0] - this.k.rope.a[0], this.k.rope.b[2] - this.k.rope.a[2]); this.v = damp(this.v, want, 2.5, dt); this.u = clamp(this.u + this.dir * this.v * dt / len, 0, end);
    if (this.u >= end && this.dir > 0) { if (this.d8) { this.rest = .5; a.pose = 2; } else { this.dir = -1; this.rest = 5; } } if (this.u <= 0 && this.dir < 0) { this.dir = 1; this.rest = 6; }
    const q = this.at(this.u), sway = Math.sin(this.t * 1.3) * .05 + Math.sin(this.t * 2.9) * .02; a.x = q[0] + sway; a.y = q[1] + .02; a.z = q[2]; const B = this.k.rope, f = Math.atan2((B.b[0] - B.a[0]) * this.dir, (B.b[2] - B.a[2]) * this.dir); a.yaw = dampAngle(a.yaw, f + sway * 2, 4, dt); gait(a, this.v < .06 ? 0 : this.v, dt, 6);
    const b = this.b; if (b && this.dir < 0) { if (b.rig === 'sit') { b.rig = 'man'; b.mask += b.legs; } const e = this.at(Math.min(1, this.u + .028)); b.x = e[0] + sway; b.y = e[1] + .02; b.z = e[2]; b.yaw = a.yaw; b.pose = 2; gait(b, this.v < .06 ? 0 : this.v, dt, 6); } // he comes back behind her, holding on to her plait
  }
}
