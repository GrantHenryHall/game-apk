// The long story: what day of it this is, what has happened, who has told you what, and who has walked over to which street today.
// It never waits for you, and it never asks you to do anything. What you hear only changes its color.
import * as U from './util.js'; import { CAST2 } from './cast.js';
import { MAIN } from './saga-main.js'; import { MAIN2 } from './saga-main2.js'; import { SECOND } from './saga-second.js'; import { SECOND2 } from './saga-second2.js'; import { THIRD } from './saga-third.js'; import { THIRD2 } from './saga-third2.js'; import { LEELA } from './saga-leela.js'; import { LEELA2 } from './saga-leela2.js'; import { GUESTS } from './saga-guests.js'; import { GUESTS2 } from './saga-guests2.js';
import { WHERE, SCENES, NEWS, DAWNS2, HAIL, RESUME, IDLE } from './saga-days.js';
export const SAGA = [...MAIN, ...MAIN2, ...SECOND, ...SECOND2, ...THIRD, ...THIRD2, ...LEELA, ...LEELA2, ...GUESTS, ...GUESTS2]; export { IDLE, RESUME };
const BY = {}; for (const v of SAGA) (BY[v.who] = BY[v.who] || []).push(v); export { BY };
const N = 'nobody one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen'.split(' ');
export class Arc {
  constructor(s, o = {}) { this.s = s; Object.assign(this, o); this.here = {}; this.t = 0; this.seen = 0; }
  // kept with everything else. A street that was already open when the story came to it begins at the beginning.
  get a() { const s = this.s; let a = s.arc2; if (!a || !a.done) a = s.arc2 = { d0: s.day > 1 ? s.day : 1, done: {}, facts: {}, at: {}, pick: {} }; return a; }
  day() { return Math.max(1, this.s.day - this.a.d0 + 1); }
  // how many people have told you, by now, that it was they who sank her
  sank() { let n = 0; for (const f in this.a.facts) if (f.startsWith('sank.')) n++; return n; }
  has(f) { if (f[0] === '!') return !this.has(f.slice(1)); const d = f.match(/^d(\d+)$/); if (d) return this.day() >= +d[1]; const k = f.match(/^sank(\d+)$/); if (k) return this.sank() >= +k[1]; return this.a.facts[f] !== undefined || this.a.done[f] !== undefined; }
  ok(c) { return !c || c.every(f => this.has(f)); }
  set(f) { for (const k of [].concat(f || [])) if (this.a.facts[k] === undefined) this.a.facts[k] = this.day(); }
  text(t) { return t.indexOf('{') < 0 ? t : t.replace(/\{sank\}/g, N[Math.min(15, this.sank())]).replace(/\{Sank\}/g, () => { const w = N[Math.min(15, this.sank())]; return w[0].toUpperCase() + w.slice(1); }); }
  // ---- who has something to say
  open(v) { const a = this.a, d = this.day(); if (a.done[v.id] !== undefined || d < v.day || (v.to && d > v.to && !a.at[v.id]) || !this.ok(v.after) || (v.not && v.not.some(f => this.has(f)))) return false; const h = this.here[v.who]; return v.at ? !!h && v.at.split(',').some(x => x.trim() === h.at) : !h || !!h.own; }
  // the thing that will not keep comes first; otherwise in the order that they would tell it
  next(id) { let q = null; for (const v of BY[id] || []) if (this.open(v)) { if (this.a.at[v.id]) return v; if (!q || (v.to && !q.to)) q = v; } return q; }
  begin(v) { this.a.at[v.id] = this.a.at[v.id] || [-1, '', -1]; }
  mark(v, c) { this.a.at[v.id] = c; }
  end(v) { const a = this.a; delete a.at[v.id]; a.done[v.id] = this.day(); this.set(v.sets); this.seen++; }
  choose(q, w) { this.a.pick[q] = w; this.set([q + '.' + w, q]); if (q === 'loan' && w === 'yes') this.s.purse = Math.max(0, this.s.purse - 5); }
  hail(v) { const L = HAIL[v.who]; return v.call || (L ? L[(this.day() + v.id.length) % L.length] : 'Shahbhai.'); }
  // ---- who is where today
  shop(id) { const w = this.w; if (!w) return null; if (w.shops[id]) return w.shops[id]; const S = w.streets || {}; for (const k in S) if (S[k] && S[k].shops && S[k].shops[id] && S[k].ready !== false) return S[k].shops[id]; return null; }
  where(id) { for (const e of WHERE) { if (e.id !== id) continue; const d = this.day(); if (d < e.day || (e.to && d > e.to) || (e.off && e.off.includes(d % 7)) || !this.ok(e.after) || (e.not && e.not.some(f => this.has(f)))) continue; if (!e.at) return e; for (const at of [].concat(e.at)) if (at === 'dock' || !this.w || this.shop(at)) return { ...e, at }; } return null; }
  spot(e) { const mid = z => U.STREETS && U.STREETS.main ? U.STREETS.main.mid(z) : U.cx(z); if (e.at === 'dock') return { x: mid(e.dz) + e.dx, z: e.dz, yaw: e.yaw === undefined ? Math.PI : e.yaw }; const s = this.shop(e.at); if (!s) return null; const p = this.w.loc(s, e.dx === undefined ? 1.35 : e.dx, e.dz === undefined ? 2.25 : e.dz); return { x: p.x, z: p.z, yaw: s.yaw + (e.turn || 0) }; }
  // people cross the city while you are looking somewhere else
  walk(P) {
    for (const f in TIDE) if (this.day() >= TIDE[f] && !this.has(f)) this.set(f); // what everybody has heard by then, whether they stood there or not
    if (this.day() > 16 && !this.has('signed')) this.set(['signed', 'sign.late']); // it was settled without you
    const L = this.L, d = this.day(), fresh = this.last !== d || this.t++ < 4, far = p => fresh || Math.hypot(p.x - P.x, p.z - P.z) > 27; this.last = d;
    for (const id of MOVERS) {
      const e = this.where(id), h = this.here[id], key = e ? [].concat(e.at) + ':' + e.day : ''; if (h && L.keepers[id] && L.keepers[id] !== h.a && !h.a.clone) { h.a.clone = L.keepers[id]; L.keepers[id].hidden = true; }
      if (h && h.key !== key) { if (h.gone) { if (h.a) h.a.hidden = false; delete this.here[id]; } else if (far(h.a) && !h.a.say) { L.remove(h.a); delete this.here[id]; } continue; }
      if (h || !e) continue; if (!e.at) { const a = L.keepers[id]; if (a && far(a)) { a.hidden = true; this.here[id] = { key, gone: 1, a, at: '' }; } continue; }
      const p = this.spot(e); if (!p || !far(p)) continue; const a = L.keepers[id] ? L.actor(id) : this.look(CAST2[id].look, U.rng([...id].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7))); a.guest = id; a.walk = 0; a.ph = 0; L.place(a, p.x, p.z, p.yaw); this.here[id] = { key, a, at: e.at, own: !HOME[id] };
    }
  }
  // somebody else has to come into it: he comes round the corner, and walks up
  enter(id, by, P) {
    const L = this.L, h = this.here[id]; if (h && h.gone) return null; let a = h && h.a; if (h && h.key === 'visit') return a;
    if (!a || Math.hypot(a.x - P.x, a.z - P.z) > 16) { if (a) { L.remove(a); delete this.here[id]; } else if (!L.keepers[id] && !CAST2[id]) return null; a = L.keepers[id] ? L.actor(id) : this.look(CAST2[id].look, U.rng(id.length * 77)); a.guest = id; a.walk = 0; a.ph = 0; const dx = P.x - by.x, dz = P.z - by.z, d = Math.hypot(dx, dz) || 1; L.place(a, P.x + dx / d * 3 + (dz > 0 ? 0 : 0), P.z + (dz < -1 ? -9 : 9), 0); }
    this.here[id] = { key: 'visit', a, at: 'visit' }; const n = Object.values(this.here).filter(q => q.key === 'visit').length, c = Math.cos(by.yaw || 0), s = Math.sin(by.yaw || 0), ox = n % 2 ? 1.5 : -1.6, oz = 1.9 + n * .1; a.to = { x: by.x + ox * c + oz * s, z: by.z - ox * s + oz * c }; a.by = by; return a;
  }
  // a step along the way; true when they have got there
  come(a, dt) { const t = a.to; if (!t) return true; const dx = t.x - a.x, dz = t.z - a.z, d = Math.hypot(dx, dz); if (d < .15) { a.to = null; a.walk = 0; a.home = Math.atan2(a.by.x - a.x, a.by.z - a.z); a.yaw = a.home; return true; } const v = Math.min(d, dt * 3.1); a.x += dx / d * v; a.z += dz / d * v; a.yaw = a.home = Math.atan2(dx, dz); a.walk = 1; a.ph += v * 2.2; return d < 4.5; }
  actor(id) { const h = this.here[id], L = this.L; if (h) return h.gone ? null : h.a; return id === 'tram' ? (L.tramman ? L.tramman() : L.keepers.tram) : L.buyers[id] || L.keepers[id]; }
  // ---- for whoever sets the stage
  // what happens today, in the street, with a body: { day, place, at, who, what, lines }
  scenes(day = this.day()) { return SCENES.filter(q => q.day === day && this.ok(q.after) && !(q.not && q.not.some(f => this.has(f)))); }
  // what people are saying as they go by
  news(place = 'main') { const d = this.day(); return NEWS.filter(n => d >= n.day && d <= (n.to || n.day) && (!n.place || n.place === place) && this.ok(n.after)).flatMap(n => n.l); }
  dawn() { const L = DAWNS2[Math.min(this.day(), DAWNS2.length) - 1]; return typeof L === 'function' ? L(this) : L; }
}
const TIDE = { mangoes: 3, sitara: 5 };
// one story, whoever asks for it
let ONE = null; export const theArc = (s, o) => ONE && ONE.s === s ? Object.assign(ONE, o) : (ONE = new Arc(s, o));
const HOME = {}; for (const id in CAST2) if (!CAST2[id].guest) HOME[id] = 1; for (const id of ['you', 'shroff', 'broker', 'bangle', 'shoes', 'clock', 'press', 'ship']) HOME[id] = 1;
const MOVERS = [...new Set(WHERE.map(e => e.id))];
