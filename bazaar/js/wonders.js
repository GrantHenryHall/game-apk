// Things on the three streets that one can take part in, with nothing but walking. Nobody explains them. Each is a small world of its
// own that sleeps while you are far away; this is what wakes them, and what they share.
import { rng, clamp } from './util.js';
import { Swing } from './wonder-swing.js'; import { Pigeons } from './wonder-pigeons.js'; import { Wire } from './wonder-wire.js';

export class Wonders {
  constructor(ctx) { Object.assign(this, ctx); this.r = rng(1926); this.gap = 0; this.all = [new Pigeons(this), new Swing(this), this.wire = new Wire(this)]; this.body = null;
    const fx = this.fx, scarf = fx.moveScarf; fx.moveScarf = (p, dt, t) => { const b = this.body; scarf.call(fx, b ? { ...b, scale: ((b.y || 0) + .69 * b.scale) / 1.42 } : p, dt, t); }; } // when somebody else is drawn in his place, his shawl goes with that one
  // nobody else has the floor
  get free() { return !(this.chat && this.chat.cur) && !(this.trade && this.trade.haggling) && !this.L.roadblock; }
  speak(a, text, o = {}) { if (!a || a.hidden || !this.free || Math.hypot(a.x - this.P.x, a.z - this.P.z) > 11) return false; this.talk.say(o.key || 'wonder0', a, text, { prio: 1, tint: 1, ...o }); return true; }
  // a place to put a small sound, so far away. null when there is no sound at all
  out(x, z, g = 1) {
    const S = this.snd; if (!S || !S.on || S.c.state !== 'running') return null; const c = S.c, dx = x - this.P.x, D = Math.hypot(dx, z - this.P.z), v = clamp(1.05 - D / 22) ** 1.5 * g; if (v < .03) return null; const o = c.createGain(), w = c.createGain(); o.gain.value = v; w.gain.value = .25; let q = o; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(dx / 10, -.8, .8); q = o.connect(p); } q.connect(S.fx); q.connect(w); w.connect(S.rev); setTimeout(() => { q.disconnect(); o.disconnect(); w.disconnect(); }, 9000); return o;
  }
  update(dt, t) {
    if ((this.gap -= dt) < 0) { this.gap = .4; for (const a of this.all) { const p = a.place(); a.awake = !!p && Math.hypot(p.x - this.P.x, p.z - this.P.z) < (a.on ? 400 : a.reach || 40); } }
    for (const a of this.all) if (a.awake) a.update(dt, t);
  }
}
