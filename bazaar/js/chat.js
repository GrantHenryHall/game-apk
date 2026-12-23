// Standing beside someone who has a good deal to say. They begin as you come near; if you stop, they go on.
// Where each of them had got to is remembered, from one day to the next.
import { TALKS, AGAIN } from './talks.js'; import { LONG } from './long.js'; import { CIRCLE, DOCK, LANETALK } from './circles.js';
const ALL = { ...DOCK, ...LANETALK }; for (const id in TALKS) ALL[id] = [TALKS[id][0], ...(CIRCLE[id] || []), LONG[id], ...TALKS[id].slice(1)].filter(Boolean); // a few words first, then the long ones
import { rng } from './util.js';
// long thoughts are said a breath at a time
const breathe = t => { const S = t.match(/[^.?!]+[.?!]+\s*/g) || [t], out = []; let b = ''; for (const s of S) { if (b && (b + s).length > 96) { out.push(b.trim()); b = ''; } b += s; } if (b.trim()) out.push(b.trim()); return out; };
export class Chat {
  constructor(o) { Object.assign(this, o); this.r = rng(Date.now() & 0xffff); this.cur = null; this.t = 0; this.gap = 2; this.rest = {}; this.li = 0; this.n = 0; }
  who() { const L = this.L, A = []; for (const id in ALL) { const a = id === 'tram' ? L.tramman() : L.buyers[id] || L.keepers[id]; if (a && !a.hidden && !a.busy) A.push([id, a]); } return A; }
  lines(id) { const T = ALL[id], c = T[((this.s.talk || {})[id] || 0) % T.length], out = []; for (const l of c) { const me = l[0] === '>'; for (const b of breathe(me ? l.slice(1) : l)) out.push([me ? 1 : 0, b]); } return out; }
  drop() { const c = this.cur; if (c) { c.a.say = 0; this.T.hush('chat0'); this.T.hush('chat1'); this.P.say = 0; } this.cur = null; }
  update(dt, still, blocked) { // blocked: a bargain is being struck, or somebody else has the floor
    this.now = (this.now || 0) + dt; this.gap -= dt; const P = this.P, c = this.cur, s = this.s; if (!s.talk || s.tv !== 2) { const o = s.talk || {}; for (const k in o) o[k] = Math.min(1, o[k]); s.talk = o; s.told = {}; s.tv = 2; } s.told = s.told || {};
    if (c) {
      const d = Math.hypot(c.a.x - P.x, c.a.z - P.z); if (d > 9.5 || c.a.hidden) { s.told[c.id] = Math.max(0, c.i); this.rest[c.id] = this.now + 6; this.gap = 1.6; this.drop(); return false; }
      if (blocked) { if (c.i >= 0 && this.said) { c.i--; this.T.hush('chat0'); this.T.hush('chat1'); this.said = false; c.a.say = 0; } this.t = .5; return true; }
      this.t -= dt; const L = c.L[c.i]; if (L) { const on = this.t > .5; c.a.say = !L[0] && on ? 1 : 0; c.a.talk = c.a.say ? 1 : (c.a.talk || 0) * .9; }
      if (this.t <= 0) {
        if (++c.i >= c.L.length) { s.talk[c.id] = (s.talk[c.id] || 0) + 1; delete s.told[c.id]; c.a.say = 0; this.rest[c.id] = this.now + (s.talk[c.id] % ALL[c.id].length ? 1.4 : 60); this.gap = 1.8; this.cur = null; this.n++; this.done && this.done(); return false; }
        const [me, t] = c.L[c.i]; this.said = true; this.T.say('chat' + me, me ? P : c.a, t, { prio: 2, tint: me ? 2 : 0 }); this.t = this.T.time(t) + (me ? .1 : .3);
      } return true;
    }
    if (blocked || this.gap > 0 || this.T.busy(2)) return false; const R = still ? 6.4 : 5.4; let q = null, bd = R; for (const [id, a] of this.who()) { if ((this.rest[id] || 0) > this.now) continue; const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < bd) { bd = d; q = [id, a]; } } if (!q || (!still && this.walkGap > this.now)) return false;
    const [id, a] = q, L = this.lines(id), at = s.told[id] || 0; this.cur = { id, a, L, i: at - 1 }; this.t = .05; this.walkGap = this.now + 9; this.said = false; if (at > 0 && at < L.length) { L.splice(at, 0, [0, AGAIN[this.li++ % AGAIN.length]]); } else if (at >= L.length) this.cur.i = -1; return true;
  }
}
