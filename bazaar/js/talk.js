// Words in the air, and who is saying what to whom today.
import * as THREE from '../vendor/three.module.min.js';
import { rng, clamp, damp, dampAngle, TAU } from './util.js';
import { ARCS, HINTS, PAIRS, PASSING, VOICES, ABOUT_YOU, THOUGHT, CAST, BUYERS } from './stories.js';
import { SKYTALK } from './weather.js'; import { theArc } from './arc.js'; import { CAST2 } from './cast.js'; import { OVER } from './saga-over.js'; import { STREET } from './long.js'; import { SHOPS } from './shops.js'; import { buzz } from './haptics.js';

for (const id in CAST2) if (!CAST[id]) CAST[id] = CAST2[id].look;
const TINT = ['#fffaf0', '#fff0d6', '#effaf4', '#fff0ee'];
// when each word of a line is spoken, in seconds: an even pace, a breath at a comma, a longer one at a stop
const pace = (w, k = 1) => { let t = 0; return w.map((x, i) => { const at = t; t += (.115 + Math.min(9, x.length) * .006 + (/[,;:]$/.test(x) ? .09 : /[.?]$/.test(x) ? .22 : 0)) * k; return at; }); };
export class Talk {
  constructor(layer) { this.layer = layer; this.b = []; this.v = new THREE.Vector3(); const f = document.fonts; if (f && f.load) Promise.all([f.load('500 14px Alegreya'), f.load('italic 500 14px Alegreya')]).then(() => { for (const o of this.b) o.w = 0; }).catch(() => { }); }
  // how long a line needs: to be said, and then to be looked at once more
  time(s, k = 1) { const w = s.split(' '), at = pace(w, k); return at[at.length - 1] + 1.3 + s.length * .014; }
  // key replaces whatever that key was saying
  say(key, who, text, { tint = 0, dur, prio = 1, cls = '', up = 0, now = 0 } = {}) {
    this.hush(key, true); const k = prio > 2 ? .88 : 1, quick = prio > 2, w = text.split(' '), at = quick ? w.map((_, i) => i < now ? 0 : .06 + (i - now) * .022) : pace(w, k), el = document.createElement('p'); el.className = 'say ' + (quick ? 'quick ' : '') + cls; el.style.color = TINT[tint]; w.forEach((t, i) => { const s = document.createElement('span'); s.textContent = t; if (i < now) s.style.animation = 'none'; else s.style.animationDelay = at[i].toFixed(2) + 's'; el.append(s, ' '); }); this.layer.append(el); if (prio > 1 && cls !== 'mind') buzz('word');
    const o = { key, who, el, t: 0, dur: Math.max(dur || 0, this.time(text, k) + .8), prio, up, w: 0, h: 0, a: 0, x: 0, y: 0, n: this.n = (this.n || 0) + 1 }; this.b.push(o); return o;
  }
  hush(key, quick) { for (const o of this.b) if (o.key === key && !o.out) { o.out = true; o.dur = Math.min(o.dur, o.t + (quick ? .22 : .6)); } }
  has(key) { return this.b.some(o => o.key === key && !o.out); }
  busy(p) { return this.b.some(o => !o.out && o.prio >= p); }
  update(dt, cam, W, H, P) {
    const nigh = a => a === P ? 1 : clamp((13.5 - Math.hypot(a.x - P.x, a.z - P.z)) / 2.5), top = Math.max(0, ...this.b.filter(o => !o.out && nigh(o.who) > .05).map(o => o.prio)), live = []; // only somebody who can be heard may silence the others
    for (let i = this.b.length - 1; i >= 0; i--) {
      const o = this.b[i]; o.t += dt; if (o.t > o.dur) { o.el.remove(); this.b.splice(i, 1); continue; } if (!o.w || o.W !== W) { o.W = W; o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
      const a = o.who, s = a.scale || 1; this.v.set(a.x, (a.y || 0) + (a.rig === 'sit' ? 1.22 : a.rig === 'cat' ? .6 : 2.0) * s + (a.pose === 1 || a.pose === 6 ? .45 : 0) + o.up, a.z).applyMatrix4(cam); const x = (this.v.x * .5 + .5) * W, y = (-.5 * this.v.y + .5) * H, near = nigh(a);
      o.f = Math.min(1, (o.dur - o.t) / .5, o.prio > 2 ? 1 : o.t / .1) * near * (o.prio < top ? 0 : 1); o.tx = clamp(x, o.w / 2 + 12, W - o.w / 2 - 12); o.ty = clamp(y, o.h + 16, H - 24); live.push(o);
    }
    // the newest line keeps its place above the speaker; whatever was said before it drifts up out of the way
    live.sort((a, b) => b.n - a.n); const put = []; for (const o of live) { if (o.out || o.f <= 0) continue; for (let g = 0; g < 4; g++) { const c = put.find(p => Math.abs(p.tx - o.tx) < (p.w + o.w) / 2 + 6 && o.ty > p.ty - p.h - 5 && o.ty - o.h < p.ty + 5); if (!c) break; o.ty = c.ty - c.h - 6; } if (o.ty - o.h < 8) o.f = 0; else put.push(o); }
    for (const o of live) { o.a = o.prio > 2 && !o.out ? damp(o.a, o.f, 40, dt) : damp(o.a, o.f, 9, dt); if (!o.x) { o.x = o.tx; o.y = o.ty; } o.x = damp(o.x, o.tx, 14, dt); o.y = damp(o.y, o.ty, 9, dt); o.el.style.transform = `translate3d(${(o.x - o.w / 2).toFixed(1)}px,${(o.y - o.h).toFixed(1)}px,0)`; o.el.style.opacity = o.a.toFixed(3); }
  }
}

export class Director {
  constructor(life, world, talk, st) { this.L = life; this.w = world; this.T = talk; this.s = st; this.it = []; this.r = rng(Date.now() & 0xfffff); this.bark = 2.5; this.heard = 0; this.arc = theArc(st, { w: world, L: life }); }
  clear() { for (const i of this.it) this.strike(i); this.it = []; }
  day(market) {
    this.clear(); this.did = {}; const s = this.s, r = this.r, d = s.day, used = new Set(['you']); s.arc = s.arc || {}; let wed = false;
    for (const id in BUYERS) used.add(BUYERS[id].at); const sellers = ['tea', 'brass', 'attar', 'sandal', 'cotton', 'spice', 'silk', 'pearl'], front = new Set();
    const L = r.shuffle(ARCS).sort((a, b) => (a.id === 'the wedding' ? -1 : 0) - (b.id === 'the wedding' ? -1 : 0) || ((s.arc[a.id] || {}).n || a.start) - ((s.arc[b.id] || {}).n || b.start)); let n = 0;
    for (const a of L) { const q = s.arc[a.id] || (s.arc[a.id] = { i: 0, n: a.start }); if (d < q.n || n >= 8 || q.i >= a.beats.length) continue; const b = a.beats[q.i]; if (front.has(b.at)) continue; const vis = new Set(this.it.flatMap(x => x.who)); if (b.who.some(w => w !== 'YOU' && vis.has(w))) continue; if (a.id === 'the wedding' && q.i === 2) wed = true; front.add(b.at); n++; this.it.push({ arc: a.id, ...b, st: 0, i: -1, t: 0 }); q.i++; q.n = a.id === 'the wedding' ? d + 1 : d + (r.chance(.6) ? 1 : 2); if (q.i >= a.beats.length) q.n = 999; }
    const free = r.shuffle(SHOPS.map(x => x.id).filter(x => !front.has(x) && !used.has(x) && !sellers.includes(x))), who = () => r.pick(['merchant', 'plain', 'clerk', 'muslim', 'marwari', 'parsi', 'woman']), cast = (l, b) => [0, 1].map(j => { let k = j && b ? b : who(); while (k === 'woman' && l.some((t, i) => i % 2 === j && /my (own )?wife/i.test(t))) k = who(); return k; });
    // hints: most are honest, some are not, and none is labelled
    const G = r.shuffle(Object.keys(market).filter(g => HINTS[g])).sort((a, b) => Math.abs(market[b].f - 1) - Math.abs(market[a].f - 1)).slice(0, 6); G.slice(0, 5).forEach((g, k) => { const up = market[g].f > 1, tell = r.chance(.70) ? up : !up, at = free.pop(); if (!at) return; const l = r.pick(HINTS[g][tell ? 'up' : 'down']), h0 = k < 4 ? 5.5 : 9; this.it.push({ at, h: [h0, 15.5], hint: g, kinds: cast(l), who: [], say: l.map((t, j) => [j % 2, t]), st: 0, i: -1, t: 0 }); });
    // and the long talks, which are not about anything. Different ones each day, until they have all been had
    if (!s.street || s.street.length < 6) s.street = r.shuffle(STREET.map((_, i) => i)).concat(s.street || []); for (let k = 0; k < 6; k++) { const at = free.pop(), q = STREET[s.street.pop()]; if (!at || !q) break; this.it.push({ at, h: [5.5, 16], kinds: q.k, who: [], say: q.l.map((t, j) => [j % 2, t]), st: 0, i: -1, t: 0 }); }
    r.shuffle(PAIRS).slice(0, 5).forEach((l, k) => { const at = free.pop(); if (!at) return; this.it.push({ at, h: k < 3 ? [5.5, 12] : k < 5 ? [11, 17] : [16, 22], kinds: cast(l, r.chance(.2) && 'british'), who: [], say: l.map((t, j) => [j % 2, t]), st: 0, i: -1, t: 0 }); }); for (const i of this.it) if (i.h[0] > 14) i.h = [12.6 + Math.min(1.8, (i.h[0] - 14) * .3), 17]; this.boot = true; return wed;
  }
  far(p, P, d = 19) { return Math.hypot(p.x - P.x, p.z - P.z) > d || this.boot; }
  // the other two streets are built a little later than the first, and their talk is put into them when they are ready
  street(id) {
    const s = this.s, S = this.w.streets[id].shops, day = this.arc.day(), O = OVER.filter(o => o.street === id && day >= (o.day || 1) && day <= (o.to || 999) && this.arc.ok(o.after) && !(o.not && o.not.some(f => this.arc.has(f)))); this.did[id] = 1; s.over = s.over || {};
    const L = this.r.shuffle(O).sort((a, b) => (b.to ? 1 : 0) - (a.to ? 1 : 0) || (s.over[a.id] || 0) - (s.over[b.id] || 0)).slice(0, 7), used = new Set(), ids = this.r.shuffle(Object.keys(S));
    for (const o of L) { const at = o.at && S[o.at] && !used.has(o.at) ? o.at : ids.find(q => !used.has(q)); if (!at) break; used.add(at); this.it.push({ at, h: [5.5, 17], kinds: o.k, who: [], over: o.id, say: o.l.map((t, j) => /^\d:/.test(t) ? [+t[0], t.slice(2).trim()] : [j % 2, t]), st: 0, i: -1, t: 0, side: this.r.chance(.5) ? 1 : -1 }); }
  }
  stage(it, P) { // bring the actors on
    const s = this.arc.shop(it.at), own = it.who.filter(w => w === it.at || (w === 'broker2' && it.at === 'broker')); it.act = []; const list = it.kinds || it.who, out = list.filter(w => !own.includes(w) && w !== 'YOU'), k = this.L.keepers[it.at]; if (own.some(w => this.L.keepers[w].hidden)) { it.act = null; it.st = 4; return; } let j = 0;
    for (const w of list) { if (w === 'YOU') { it.act.push(P); continue; } if (own.includes(w)) { const a = this.L.keepers[w]; a.busy = true; it.act.push(a); continue; } const a = it.kinds ? this.L.actor(null) : this.L.actor(w); if (it.kinds) { const b = this.L.actor('_'); Object.assign(a, b, this.dress(w)); } const solo = own.length && out.length === 1, x = solo ? clamp((k ? this.local(s, k) : 0) + .45, -s.w / 2 + 1, s.w / 2 - 1) : (out.length === 1 ? .3 : (j - .5) * 1.15) + (it.kinds ? this.r.f(-1.2, 1.2) * (j ? 0 : 1) + (j ? it.ox || 0 : 0) : 0) + (it.side ? it.side * 1.5 : 0); if (it.kinds && !j) it.ox = x + .57 - (it.side ? it.side * 1.5 : 0); const p = this.w.loc(s, x, 2.3 + (j % 2) * .12); this.L.place(a, p.x, p.z, s.yaw + Math.PI); it.act.push(a); a.busy = true; j++; }
    const C = it.act.filter(a => a !== P); it.x = C.reduce((q, a) => q + a.x, 0) / C.length; it.z = C.reduce((q, a) => q + a.z, 0) / C.length; if (it.act[1] === P) { it.x = C[0].x; it.z = C[0].z; } for (const a of C) { const o = C.length > 1 ? C[C[0] === a ? 1 : 0] : P; if (a.keeper) continue; a.home = Math.atan2(o.x - a.x, o.z - a.z); a.yaw = a.home; } it.st = 1;
  }
  dress(k) { return this.L.dressAs(k); }
  local(s, a) { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); return (a.x - s.x) * c - (a.z - s.z) * n; }
  strike(it) { if (!it.act) return; for (const a of it.act) { if (a.isPlayer) continue; a.say = 0; a.busy = false; if (!a.keeper) this.L.remove(a); } it.act = null; }
  update(dt, P, hour, locked, night) {
    let audible = false; this.place = P.x < -110 ? 'second' : P.x > 32 ? 'third' : 'main'; this.rested = Math.max(0, (this.rested || 0) - dt); const run = this.it.find(i => i.st === 2 && !i.far); this.did = this.did || {}; for (const id of ['second', 'third']) if (!this.did[id] && this.w.streets && this.w.streets[id] && this.w.streets[id].shops && this.w.streets[id].ready) this.street(id);
    for (const it of this.it) {
      const s = this.arc.shop(it.at), D = it.act ? Math.hypot(it.x - P.x, it.z - P.z) : 99;
      if (it.st < 2 && this.rested > 0) { if (it.st === 1) for (const a of it.act) if (!a.isPlayer) a.talk = damp(a.talk || 0, .2, 2, dt); if (it.st === 1) continue; } if (it.st === 0 && hour > it.h[0] - .5) { const vis = it.visit !== undefined ? this.w.shops[it.who[it.visit]] : null; if (this.far(s, P) && (!vis || this.far(vis, P, 16))) this.stage(it, P); else if (hour > it.h[1]) it.st = 4; }
      else if (it.st === 1) { for (const a of it.act) if (!a.isPlayer) a.talk = damp(a.talk || 0, .35 + .35 * Math.sin(this.L.t * .8 + a.x * 3), 2, dt); const need = it.who.includes('YOU') ? 2.8 : 8.4; if (hour >= it.h[0] && D < need && !locked && !run && !this.hold && !this.give) { it.st = 2; it.i = -1; it.t = .25; } else if (hour > it.h[1]) { it.st = 3; it.t = 6; } }
      else if (it.st === 2) {
        const was = it.far; it.far = D > 11 || !!this.give || !!(run && run !== it); // walk off, and they wait for you; come back, and that line is said again
        if (it.far) { for (const a of it.act) if (!a.isPlayer) { a.say = 0; a.talk = damp(a.talk || 0, .2, 2, dt); } if (!was) for (const k of [0, 1, 2]) if (!run || run === it) this.T.hush('scene' + k); if (D > 36) { it.st = 3; it.t = 1; } continue; } if (was) { it.i = Math.max(-1, it.i - 1); it.t = .3; }
        it.t -= dt; const cur = it.i >= 0 ? it.say[it.i] : null; if (!it.far) audible = true;
        for (const [k, a] of it.act.entries()) { const on = cur && cur[0] === k && it.t > .4; a.say = on ? 1 : 0; if (a.isPlayer) continue; a.talk = damp(a.talk || 0, on ? 1 : .05, 6, dt); const o = cur && cur[0] !== k ? it.act[cur[0]] : it.act[(k + 1) % it.act.length]; if (o && o !== a) { const y = Math.atan2(o.x - a.x, o.z - a.z); if (a.rig === 'sit') { let df = (y - a.home) % TAU; if (df > Math.PI) df -= TAU; if (df < -Math.PI) df += TAU; a.yaw = dampAngle(a.yaw, a.home + clamp(df, -.8, .8), 4, dt); } else a.yaw = dampAngle(a.yaw, y, 4, dt); } }
        if (it.t <= 0) { it.i++; if (it.i >= it.say.length) { it.st = 3; it.t = 12; for (const a of it.act) a.say = 0; this.bark = Math.max(this.bark, 3.5); this.rested = it.far ? 2 : 6; if (it.over && !it.far) this.s.over[it.over] = (this.s.over[it.over] || 0) + 1; if (!it.far) { this.heard++; if (it.hint && this.r.chance(.45)) this.T.say('you', P, this.r.pick(THOUGHT.listen), { cls: 'mind', prio: 2 }); } } else { const [k, t] = it.say[it.i]; it.t = this.T.time(t) + .25; if (!it.far) this.T.say('scene' + k, it.act[k], t, { tint: k, prio: 2 }); } }
      }
      else if (it.st === 3) { it.t -= dt; for (const a of it.act || []) if (!a.isPlayer) { a.say = 0; a.talk = damp(a.talk || 0, .1, 3, dt); if (a.keeper) a.busy = false; } if (it.t < 0 && D > 18 && it.act) { this.strike(it); it.st = 4; } }
    }
    this.boot = false; this.bark -= dt; this.now = (this.now || 0) + dt; this.still = P.walk < .12 ? (this.still || 0) + dt : 0; const open = !audible && !locked && !this.T.busy(2) && !this.T.has('bark');
    this.quiet = this.T.b.length ? 0 : (this.quiet || 0) + dt; const beside = this.still > .7 && this.quiet > 1.1;
    if (open && (this.bark < 0 || beside)) {
      const A = this.L.list.filter(a => !a.isPlayer && !a.hidden && !a.busy && !a.guest && (a.rig === 'man' || a.rig === 'woman' || a.rig === 'sit') && (a.kind || (a.scale || 1) > .95) && Math.abs(a.z - P.z) < 11 && a.z < P.z + 4), D = a => Math.hypot(a.x - P.x, a.z - P.z), rest = a => this.now - (a.spoke || -99) > 14;
      let a = null; if (beside) a = A.filter(q => D(q) < 4.2 && rest(q)).sort((p, q) => D(p) - D(q))[0]; if (!a && this.bark < 0) { const C = A.filter(q => D(q) < 6.8 && rest(q)); a = C.length ? this.r.pick(C) : this.quiet > 6 ? A.filter(q => D(q) < 10.5).sort((p, q) => D(p) - D(q))[0] : null; }
      if (a) { a.spoke = this.now; this.bark = this.r.f(2.2, 5); const me = this.r.chance(.22) && !/boy|girl|british|memsahib|sailor/.test(a.kind || ''), t = me ? this.r.pick(ABOUT_YOU[Math.min(4, this.s.stage)]) : this.pass(a.kind || ''); a.say = 1; const o = this.T.say('bark', a, t, { prio: 1, tint: this.r.i(0, 3) }); setTimeout(() => { a.say = 0; }, o.dur * 1000); } else if (this.bark < 0) this.bark = .5;
    }
    this.audible = audible; return audible;
  }
  pass(kind) {
    // about half of what is said in passing is about today
    const N = this.arc.news(this.place || 'main'); if (N.length && this.r.chance(.45)) { const k = this.arc.day() + (this.place || ''), B = this.nb && this.nb.k === k ? this.nb : (this.nb = { k, l: this.r.shuffle(N) }); if (B.l.length) return B.l.pop(); }
    const W = SKYTALK[this.sky]; if (W && this.r.chance(.3)) { const B = this.bags = this.bags || {}, k = 'w' + this.sky; if (!B[k] || !B[k].length) B[k] = this.r.shuffle(W.slice()); return B[k].pop(); } const own = VOICES[kind], k = own && (/boy|girl/.test(kind) || this.r.chance(.6)) ? kind : '', B = this.bags = this.bags || {}; if (!B[k] || !B[k].length) B[k] = this.r.shuffle((k ? own : PASSING).slice()); return B[k].pop(); }
}
