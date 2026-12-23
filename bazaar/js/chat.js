// Standing beside someone who has a good deal to say. If you walk off, it rests; when you come back it goes on from there, today or next week.
// Now and then they ask you something, and wait. Coming closer is yes. Stepping away is no. Standing where you are is an answer too.
import { TALKS, AGAIN } from './talks.js'; import { LONG } from './long.js'; import { CIRCLE, DOCK } from './circles.js'; import { theArc, BY, IDLE, RESUME } from './arc.js'; import { look } from './life.js';
import { rng, clamp, dampAngle } from './util.js';
const ALL = { ...DOCK }; for (const id in TALKS) ALL[id] = [TALKS[id][0], ...(CIRCLE[id] || []), LONG[id], ...TALKS[id].slice(1)].filter(Boolean); // a few words first, then the long ones
for (const id in IDLE) if (!ALL[id]) ALL[id] = IDLE[id];
const IDS = [...new Set([...Object.keys(BY), ...Object.keys(ALL)])];
const old = l => l[0] === '>' ? { s: 'me', t: l.slice(1) } : { s: '', t: l };
// long thoughts are said a breath at a time
const breathe = t => { const S = t.match(/[^.?!]+[.?!]+\s*|[^.?!]+$/g) || [t], out = []; let b = ''; for (const s of S) { if (b && (b + s).length > 96) { out.push(b.trim()); b = ''; } b += s; } if (b.trim()) out.push(b.trim()); return out; };
export class Chat {
  constructor(o) { Object.assign(this, o); this.r = rng(Date.now() & 0xffff); this.cur = null; this.t = 0; this.gap = 2; this.rest = {}; this.li = 0; this.n = 0; this.now = 0; this.hailed = {}; this.hailT = 4; this.arc = theArc(this.s, { w: this.L.w, L: this.L, look }); }
  who() { const A = []; for (const id of IDS) { const a = this.arc.actor(id); if (a && !a.hidden && !a.busy) A.push([id, a]); } return A; }
  // the next thing that this person would say: something that has happened, or else what they always talk about
  pick(id) { const v = this.arc.next(id); if (v) return v; const T = ALL[id]; if (!T) return null; const k = ((this.s.talk || {})[id] || 0) % T.length; return { id: 'old.' + id, who: id, l: T[k].map(old), old: 1 }; }
  spot(v) { return v.old ? this.s.told[v.who] : this.arc.a.at[v.id]; }
  keep(c) { const p = [c.i, c.b, c.j]; if (c.v.old) this.s.told[c.id] = p; else this.arc.mark(c.v, p); }
  // the next breath of it, or null when it is over
  step(c) {
    if (c.parts.length) return c.parts.shift();
    for (; ;) {
      let n; if (c.b) { const B = c.v.l[c.i][c.b]; if (++c.j < B.length) n = B[c.j]; else { c.b = ''; c.j = -1; continue; } } else { if (++c.i >= c.v.l.length) return null; n = c.v.l[c.i]; }
      if (!this.arc.ok(n.c)) continue; const L = breathe(this.arc.text(n.t)); c.parts = L.map((t, k) => ({ s: n.s, t, q: n.q && k === L.length - 1 ? n.q : '' })); this.keep(c); return c.parts.shift();
    }
  }
  speaker(c, s) { if (s === 'me') return this.P; if (!s) return c.a; const a = this.arc.actor(s); return a && !a.hidden && Math.hypot(a.x - c.a.x, a.z - c.a.z) < 9 ? a : this.arc.enter(s, c.a, this.P) || c.a; }
  // who is going to speak next, without yet letting them
  ahead(c) { let i = c.i, j = c.j; for (let k = 0; k < 40; k++) { let n; if (c.b) { const B = c.v.l[i][c.b]; if (++j < B.length) n = B[j]; else return null; } else { if (++i >= c.v.l.length) return null; n = c.v.l[i]; } if (this.arc.ok(n.c)) return n; } return null; }
  quiet() { for (const k of ['chat0', 'chat1', 'chat2']) this.T.hush(k); if (this.on) this.on.say = 0; this.on = null; this.P.say = 0; }
  drop() { const c = this.cur; if (c) { c.a.say = 0; if (c.pose !== undefined) c.a.pose = c.pose; this.quiet(); } this.cur = null; }
  update(dt, still, blocked) { // blocked: a bargain is being struck, or somebody else has the floor
    this.now += dt; this.gap -= dt; const P = this.P, c = this.cur, s = this.s; if (!s.talk || s.tv !== 3) { if (s.tv !== 2) { const o = s.talk || {}; for (const k in o) o[k] = Math.min(1, o[k]); s.talk = o; } s.told = {}; s.tv = 3; } s.told = s.told || {};
    for (const id in this.arc.here) { const h = this.arc.here[id]; if (h.a && h.a.to) this.arc.come(h.a, dt); }
    if ((this.wt = (this.wt || 0) - dt) < 0) { this.wt = .5; this.arc.walk(P); }
    // you have stopped in front of somebody who has something to tell you: the two who were talking behind your back can wait
    this.stood = still ? (this.stood || 0) + dt : 0; if ((this.ft = (this.ft || 0) - dt) < 0) { this.ft = .25; this.want = c ? !c.v.old && Math.hypot(c.a.x - P.x, c.a.z - P.z) < 8 : this.stood > .5 && this.who().some(([id, a]) => (this.rest[id] || 0) < this.now && Math.hypot(a.x - P.x, a.z - P.z) < 5.4 && this.arc.next(id)); }
    if (c) {
      const d = Math.hypot(c.a.x - P.x, c.a.z - P.z); if (d > 9.5 || c.a.hidden || (c.a.guest && !this.L.list.includes(c.a))) { this.rest[c.id] = this.now + 6; this.gap = 1.6; this.drop(); return false; }
      if (blocked) { if (this.said) { if (c.last) c.parts.unshift(c.last); c.last = null; c.w = null; this.quiet(); this.said = false; } this.t = .5; return true; }
      // the day goes more slowly while somebody is telling you something
      if (this.said && s.hour > 6.85 && s.hour < 16) s.hour -= dt * (s.hour < 11.5 ? 4.7 / 300 : 4.7 / 225) * .6;
      { const f = this.on === P || !this.on ? c.a : this.on, o = this.on === P || this.on === c.a || !this.on ? P : c.a; if (f !== P) { const y = Math.atan2(o.x - f.x, o.z - f.z), h = f.home === undefined ? f.yaw : f.home, lim = f.rig === 'sit' ? .7 : 1.5; let df = (y - h) % (Math.PI * 2); if (df > Math.PI) df -= Math.PI * 2; if (df < -Math.PI) df += Math.PI * 2; f.yaw = dampAngle(f.yaw, h + clamp(df, -lim, lim), 4, dt); } }
      if (c.w) return this.await(c, dt);
      this.t -= dt; if (this.on && this.on !== P) { const on = this.t > .5; this.on.say = on ? 1 : 0; this.on.talk = on ? 1 : (this.on.talk || 0) * .9; } c.a.talk = this.on === c.a ? c.a.talk : (c.a.talk || 0) * .92;
      if (this.t <= 0) {
        if (c.last && c.last.q && !c.w) { c.w = { t: 0, go: 0 }; return true; }
        // a question is only put to somebody who has stopped to hear it
        const n = c.parts[0]; if (n && n.q && P.walk > .4 && (c.held = (c.held || 0) + dt) < 3.5) return true; c.held = 0;
        const f = c.parts[0] || this.ahead(c); if (f && f.s && f.s !== 'me') { const a = this.speaker(c, f.s); if (a.to && a.to.x !== undefined && Math.hypot(a.to.x - a.x, a.to.z - a.z) > 4.5 && (c.wait = (c.wait || 0) + dt) < 6) return true; } c.wait = 0;
        const b = this.step(c); if (!b) { this.finish(c); return false; }
        this.tell(c, b);
      } return true;
    }
    if (blocked) return false; this.beckon(dt, P); if (this.gap > 0 || this.T.busy(2)) return false;
    const R = still ? 6.4 : 5.4, L = []; for (const [id, a] of this.who()) { if ((this.rest[id] || 0) > this.now) continue; const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < R) L.push([d, id, a]); } if (!L.length) return false; L.sort((x, y) => x[0] - y[0]);
    // whoever has news goes before whoever is only passing the time
    let q = null; for (const [d, id, a] of L) { const v = this.pick(id); if (!v) continue; if (!v.old && !(still || d < 3.6 || P.walk < .45)) continue; if (v.old && !still && this.walkGap > this.now) continue; if (!q || (q.v.old && !v.old && (still || d < 3.6))) q = { id, a, v }; } if (!q) return false;
    const at = this.spot(q.v), g = Array.isArray(at) && (at[0] > 0 || at[1]); const k = this.cur = { ...q, i: g ? at[0] : -1, b: g ? at[1] || '' : '', j: g ? at[2] : -1, parts: [], last: null, w: null }; if (g) { if (k.b) k.j--; else k.i--; const own = RESUME[q.id] || AGAIN; k.parts.push({ s: '', t: own[this.li++ % own.length] }); }
    if (!q.v.old) this.arc.begin(q.v); this.t = .05; this.walkGap = this.now + 9; this.said = false; this.T.hush('hail'); return true;
  }
  tell(c, b) { const a = this.speaker(c, b.s), me = a === this.P; this.on = a; c.last = b; this.said = true; if (me) c.a.say = 0; const len = this.T.time(b.t); this.T.say(me ? 'chat1' : a === c.a ? 'chat0' : 'chat2', a, b.t, { prio: 2, tint: me ? 2 : a === c.a ? 0 : 1, dur: b.q ? len + 9 : 0 }); this.t = len + (b.q ? -.5 : me ? .1 : .3); }
  // they have asked, and now they look at you
  await(c, dt) {
    const w = c.w, P = this.P, a = c.a, dx = a.x - P.x, dz = a.z - P.z, d = Math.hypot(dx, dz) || 1, v = ((P.vx || 0) * dx + (P.vz || 0) * dz) / d; w.t += dt; a.say = 0; a.talk = (a.talk || 0) * .9; if (w.t > .35) w.go += v * dt; if (c.pose === undefined && a.rig !== 'sit' && !a.pose) { c.pose = a.pose || 0; a.pose = 2; }
    const r = w.go > .7 ? 'yes' : w.go < -1.1 ? 'no' : w.t > 8.5 && Math.abs(v) < .3 ? 'quiet' : ''; if (!r) return true;
    const q = c.last.q; this.arc.choose(q, r); if (c.pose !== undefined) { a.pose = c.pose; delete c.pose; } this.T.hush('chat0'); c.w = null; c.last = null; c.b = r; c.j = -1; this.keep(c); this.t = r === 'quiet' ? .7 : .25; this.done && this.done(); return true;
  }
  finish(c) {
    const s = this.s; if (c.v.old) { s.talk[c.id] = (s.talk[c.id] || 0) + 1; delete s.told[c.id]; this.rest[c.id] = this.now + (s.talk[c.id] % ALL[c.id].length ? 1.4 : 60); this.gap = 1.8; } else { this.arc.end(c.v); this.rest[c.id] = this.now + 16; this.gap = 3; }
    c.a.say = 0; if (this.on) this.on.say = 0; this.on = null; this.cur = null; this.n++; this.done && this.done();
  }
  // somebody with news looks up as you come along, and turns, and says a word. One at a time.
  beckon(dt, P) {
    this.hailT -= dt; if (this.look1) { const a = this.look1.a, d = Math.hypot(a.x - P.x, a.z - P.z); this.look1.t -= dt; if (d > 14 || d < 2.4 || this.look1.t < 0 || a.hidden) { a.home = this.look1.home; if (this.look1.pose !== undefined) a.pose = this.look1.pose; this.look1 = null; } else { const y = Math.atan2(P.x - a.x, P.z - a.z), h = this.look1.home; let df = (y - h) % (Math.PI * 2); if (df > Math.PI) df -= Math.PI * 2; if (df < -Math.PI) df += Math.PI * 2; a.home = h + clamp(df, a.rig === 'sit' ? -.6 : -1.3, a.rig === 'sit' ? .6 : 1.3); a.yaw = dampAngle(a.yaw, a.home, 5, dt); if (this.look1.t < 5.4 && this.look1.pose !== undefined) { a.pose = this.look1.pose; delete this.look1.pose; } if (a.guest && this.look1.go > 0 && d > 3.5) { const q = Math.min(this.look1.go, dt * .7); this.look1.go -= q; a.x += (P.x - a.x) / d * q; a.z += (P.z - a.z) / d * q; a.walk = .5; a.ph += q * 3.5; } else if (a.guest) a.walk = (a.walk || 0) * .9; } }
    if (this.hailT > 0 || this.look1 || this.T.busy(2) || this.T.has('bark') || this.T.has('hail')) return; this.hailT = .6; let q = null, bd = 12.5; for (const [id, a] of this.who()) { if ((this.hailed[id] || 0) > this.now || (this.rest[id] || 0) > this.now) continue; const d = Math.hypot(a.x - P.x, a.z - P.z); if (d > bd || d < 4.4) continue; const v = this.arc.next(id); if (v) { bd = d; q = { id, a, v }; } }
    if (!q) return; this.hailed[q.id] = this.now + 45; this.hailT = 11; const a = q.a, up = a.rig !== 'sit' && !a.pose; this.look1 = { a, home: a.home === undefined ? a.yaw : a.home, t: 7, go: .6 }; if (up) { this.look1.pose = a.pose || 0; a.pose = 5; } this.T.say('hail', a, this.arc.hail(q.v), { prio: 1 });
  }
}
