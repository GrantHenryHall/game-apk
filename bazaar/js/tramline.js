// The electric tramway: four cars on two tracks, from the players' quarter to the wells and back, all day long.
// You get on by walking into one, and off by walking out of it. Nothing stops for that but the car, and it was going to.
import { rng, TAU, PI, clamp, lerp, smooth, damp, dampAngle, STREETS, ROAD, here, cx } from './util.js';
import { gait, V } from './people.js';
import { look } from './life.js';
import { tram, TRAM as T, Vehicle } from './vehicles.js';
import { RIDE, CALLS, ASIDE } from './natak-talk.js';

const Z = ROAD.z, K = ROAD.track, TOP = 7.6, F = T.floor, B = T.board, HALF = T.half, has = (a, k) => Math.floor((a.mask || 0) / Math.pow(2, V[k])) % 2, wear = (a, k, on) => { if (!!has(a, k) !== !!on) a.mask += (on ? 1 : -1) * Math.pow(2, V[k]); };
const M = STREETS.main.mid(Z), S2 = STREETS.second.mid(Z), S3 = STREETS.third.mid(Z);
// where they stand, in the order they come to it: right across each street. Whoever goes on walking walks through and out at the
// other side; whoever stands still in one is taken along
const STOPS = { '-1': [{ id: 'main', x: M }, { id: 'halt', x: -97 }, { id: 'second', x: S2, end: 1 }], '1': [{ id: 'halt', x: -91 }, { id: 'main', x: M }, { id: 'third', x: S3, end: 1 }] };
for (const d in STOPS) for (const s of STOPS[d]) { s.dir = +d; s.wait = []; s.left = 99; s.key = s.id + d; }
// each end is a stub with a crossover in front of it: a car arrives on one track, and goes away on the other
const X2 = [-165, -150], X3 = [38, 53], zAt = (dir, x) => dir > 0 ? Z + lerp(K, -K, smooth(X2[0], X2[1], x)) : Z + lerp(K, -K, smooth(X3[0], X3[1], x));
const high = v => { const a = Math.abs(v); return a < 1.0 ? F : a < 1.4 ? B : 0; }; // how high the floor is, so far from the middle
const BIG = { man: 1, woman: 1, sit: 1, bull: 1, horse: 1, elephant: 1, camel: 1, charger: 1 }; // for whom one stops. the others have wings, or sense
const SLOTS = [[-1.12, -.56], [1.12, .5], [1.12, -.56], [-1.12, .5], [0, -.66], [0, .62]];
const KINDS = ['clerk', 'clerk', 'plain', 'plain', 'merchant', 'marathi', 'muslim', 'parsi', 'goan', 'woman', 'woman', 'woman', 'woman', 'bohra', 'boy', 'british', 'marwari', 'girl'];

export class TramLine {
  constructor(ctx) {
    Object.assign(this, ctx); this.r = rng(39); this.cars = []; this.on = null; this.x = [-14, 9]; this.t = 0; this.dt = .016; this.tick = 0; this.quiet = 6; this.said = []; this.out = []; this.roll = 0;
    const w = this.w; this.first = [0, 1].map(n => tram(w.group, w.casters, n)); for (let i = 0; i < 4; i++) this.car(i); this.points(); w.changed = true;
    // the cars move after everybody has walked, and before anybody is looked at
    const L = this.L, up = L.update; L.update = (dt, ...a) => { if (!this.done) this.after(dt); this.done = false; up.call(L, dt, ...a); };
  }
  // how far the line is ready. Beyond that the cars still come and go, but nobody is taken there
  open(x) { this.x = x; }
  get wide() { const a = innerWidth / Math.max(1, innerHeight), f = clamp(44 * Math.pow(.47 / a, .35), 36, 50) * PI / 360; return 62 * Math.tan(f) * a * 1.22 + 7; } // further than this to the side, nobody can see it
  seen(x, m = 0) { return Math.abs(x - this.P.x) < this.wide + m && Math.abs(this.P.z - Z) < 68; }

  // ---- the rails where a car changes over, at either end
  points() {
    const cr = X => p => { const n = 14; let q; for (let i = 0; i <= n; i++) { const x = lerp(X[0], X[1], i / n), z = lerp(K, -K, smooth(X[0], X[1], x)), g = [-ROAD.gauge, ROAD.gauge].map(o => [x - (X[0] + X[1]) / 2, z + o]); if (q) g.forEach(([a, b], j) => p.rod([q[j][0], .012, q[j][1]], [a, .012, b], .03, { c: 0xe8e4e8, g: .9, l: 'brass' }, 4)); q = g; } };
    for (const X of [X2, X3]) { const v = new Vehicle(this.w.group, this.w.casters, cr(X), []); v.place((X[0] + X[1]) / 2, Z, 0); }
  }
  // ---- one car, and who works on it
  car(i) {
    const r = this.r, v = i < 2 ? this.first[i] : tram(this.w.group, this.w.casters, i % 2, this.first[i % 2]), dir = i % 2 ? 1 : -1, c = { i, v, dir, x: [30, -44, -120, 52][i], sp: TOP, acc: 0, st: 'run', t: 0, seats: [], who: [], pole: dir > 0 ? 0 : PI, bell: 0, stuck: 0, spark: r.f(3, 8), did: {} }; c.stop = this.next(c);
    for (const s of [-1, 1]) for (const b of T.bench) for (const w of T.seat) c.seats.push({ u: s * (b - .02), v: w, face: s > 0 ? -PI / 2 : PI / 2, by: null, row: s * b });
    c.driver = this.body(look(['sepoy', { c: [0xa8875a, 0xa8875a, 0x7a2420, 0xd2a07a], hat: i % 2 ? 'cap' : 'pheta', grey: i % 3 ? 0 : .6, front: 1 }], r), c); c.guard = this.body(look(['sepoy', { c: [0x24345e, 0x24345e, 0xf0c040, 0xe0b48e], hat: i === 2 ? 'cap' : 'turban', grey: i === 0 ? .5 : 0, front: 1 }], r), c); wear(c.guard, 'satchel', 1);
    c.driver.u = dir * 4.4; c.driver.v = .05; c.guard.u = -dir * 1.1; c.guard.v = .95; c.driver.crew = c.guard.crew = 1; c.guard.slot = null;
    for (let k = r.i(6, 9); k--;) { const a = this.person(); this.sit(c, a, this.seat(c)); } this.cars.push(c); return c;
  }
  body(a, c) { Object.assign(a, { x: 0, y: 0, z: 0, yaw: 0, u: 0, v: 0, h: F, walk: 0, talk: 0, busy: true, tram: 1, car: c, hidden: true, was: a.mask, pose0: a.pose === 1 ? 0 : a.pose || 0 }); if (a.rig === 'man') for (const k of ['bundle', 'basket', 'umbrella']) wear(a, k, 0); a.was = a.mask; a.pose = a.pose0 = a.pose === 1 ? 0 : a.pose || 0; this.L.list.push(a); return a; }
  person(c = null) { const k = this.r.pick(KINDS), a = this.body(look([k, /woman|girl/.test(k) ? {} : { cane: 0 }], this.r), c); a.kind = k; a.tint = this.r.i(0, 3); return a; }
  drop(a) { this.stand(a, 0); const i = this.L.list.indexOf(a); if (i >= 0) this.L.list.splice(i, 1); }
  stand(a, on) { const S = this.L.solid, i = S.indexOf(a); if (on && i < 0) S.push(a); if (!on && i >= 0) S.splice(i, 1); }
  // ---- seats
  seat(c, side = 0, u) { const free = c.seats.filter(s => !s.by && (!side || !c.seats.some(q => q.by && q.row === s.row && (side > 0 ? q.v > s.v : q.v < s.v)))); return free.length ? free.sort((a, b) => Math.abs(b.v) - Math.abs(a.v) + (u === undefined ? 0 : (Math.abs(a.u - u) - Math.abs(b.u - u)) * .5) + this.r.f(-.9, .9))[0] : null; }
  sit(c, a, s) { if (!s) { this.drop(a); return; } a.car = c; a.seat = s; s.by = a; a.st = 'sit'; a.yaw = s.face; a.u = s.u; a.v = s.v; a.face = s.face + this.r.f(-.25, .25); if (!c.who.includes(a)) c.who.push(a); this.seated(a, 1); a.h = this.sitH(a); a.pose = a.rig === 'woman' ? 2 : 0; a.walk = 0; }
  seated(a, on) { if (a.rig === 'woman') return; if (on && a.rig === 'man') { a.rig = 'sit'; a.scale0 = a.scale; a.scale *= .94; a.mask = a.was - a.was % 2; } else if (!on && a.rig === 'sit') { a.rig = 'man'; a.scale = a.scale0; a.mask = a.was; } }
  sitH(a) { return a.rig === 'woman' ? F + .56 - .93 * (a.scale || 1) : F + .49; }

  // ---- the running of it ------------------------------------------------------------------------------------------------------
  next(c) { const L = STOPS[c.dir], f = (s) => (s.x - c.x) * c.dir; return L.find(s => f(s) > .6) || L[L.length - 1]; }
  wanted(c, s) { if (s.end) return true; if (this.on === c) return s.id !== 'halt' || c.ask; if (s.id === 'main') return true; return Math.abs(this.P.x - s.x) < 15 && Math.abs(this.P.z - Z) < 16 || s.wait.length > 0 && c.i % 2 === 0; }
  railOf(c) { return zAt(c.dir, c.x); }
  // how many metres are free ahead of the bumper, and whether what is there is somebody who may be rung at
  ahead(c) {
    const d = c.dir, z = zAt(d, c.x + d * HALF), n = c.x + d * (HALF + .1), P = this.P, L = this.L; let best = 99, who = 0; const see = (x, zz, R, w) => { const e = (x - n) * d - R; if (e > -1.2 && e < best && Math.abs(zz - zAt(d, x)) < 1.2) { best = Math.max(0, e); who = w; } };
    for (const q of this.cars) if (q !== c && !q.parked) { const e = (q.x - c.x) * d; if (e > 0 && e < 60 && (q.dir === d || Math.abs(zAt(q.dir, q.x) - zAt(d, q.x)) < 2.4)) { const f = e - 2 * HALF - 1.2; if (f < best) { best = Math.max(0, f); who = 0; } } }
    // the last stretch before an end is for one car at a time
    const E = STOPS[d][STOPS[d].length - 1], G = d < 0 ? X2[1] + 9 : X3[0] - 9; for (const q of this.cars) if (q !== c && !q.parked && (q.x - G) * d > -HALF && (q.x - E.x) * d < 2 && (G - n) * d > -1) { const e = (G - n) * d; if (e < best) { best = Math.max(0, e); who = 0; } }
    const rb = L.roadblock; if (rb) { const e = ((d > 0 ? rb[0] : rb[1]) - n) * d - 1; if (e > -2 && e < best) { best = Math.max(0, e); who = 0; } }
    if (!this.seen(c.x, 14)) return [best, who];
    c.mind = 0; if (this.on !== c) { const v = Math.abs(P.z - zAt(d, P.x)), e = (P.x - n) * d; if (v < .7) see(P.x, P.z, 1.5, P); else if (v < 1.6 && e > -1 && e < 14) c.mind = 1; } for (const a of this.porters) if (!a.car) see(a.x, a.z, 1.3, a);
    const x0 = Math.min(n - 1.5 * d, n + 16 * d), x1 = Math.max(n - 1.5 * d, n + 16 * d); for (const a of L.list) if (a.x > x0 && a.x < x1 && Math.abs(a.z - z) < 1.3 && !a.car && !a.hidden && BIG[a.rig || 'man'] && a !== P && (a.y || 0) < 1) see(a.x, a.z, a.rig === 'elephant' ? 2.4 : 1.3, a); for (const v of L.veh) if (Math.abs(v.x - n) < 16) for (let k = v.len[0]; k <= v.len[1]; k += 1) see(v.x + Math.sin(v.yaw) * k, v.z + Math.cos(v.yaw) * k, 1.7, v); return [best, who];
  }
  run(c, dt) {
    const P = this.P, d = c.dir; c.t += dt; c.spark -= dt * (c.sp > 2 ? 1 : .1);
    if (c.st === 'run') {
      const s = c.stop; if (!c.sure && Math.abs(s.x - c.x) < 32) { c.sure = 1; c.pass = !this.wanted(c, s); } if (c.pass && this.on === c && c.ask) c.pass = 0;
      let e = c.pass ? 99 : (s.x - c.x) * d; const [free, who] = this.ahead(c); let want = TOP, hard = 1.7; if (e < 40) want = Math.min(want, Math.sqrt(Math.max(0, 2 * .95 * (e - .02))) + (e > .03 ? .05 : 0)); if (free < 30) { const q = Math.sqrt(Math.max(0, 2 * 2.6 * (free - .5))); if (q < want) { want = q; hard = 6; } } if (c.mind && want > 2.6) { want = 2.6; hard = 3; }
      const g = clamp((want - c.sp) * 3, -hard, .95); c.acc = hard > 2 && g < c.acc ? g : damp(c.acc, g, 3.2, dt); c.sp = Math.max(0, c.sp + c.acc * dt); if (want < .02 && c.sp < .12) c.sp = 0; if (e < .06 && c.sp < .5) { c.sp = 0; c.acc = 0; this.arrive(c, s); return 0; }
      // somebody is in the way: the gong, and again, and then words
      if (who && free < 9) { c.stuck += dt; c.bell -= dt; if (c.bell <= 0) { c.bell = c.stuck < 1 ? 1.2 : 2.4; this.ring(c); } if (who === P && c.sp < .3 && c.stuck > 2.4 && !c.told) { c.told = 1; this.speak(c, c.driver, this.one(ASIDE), 2); } if (c.stuck > 1 && who.stop > 0) who.stop = 0; if (c.stuck > 3 && who !== P && !who.beasts && !this.porters.includes(who)) { this.aside(who, d, dt); if (c.stuck > 12) c.sp = Math.max(c.sp, .5); } } else { c.stuck = 0; c.told = 0; c.bell = Math.max(0, c.bell - dt); }
      const to = (M - c.x) * d; if (to > 0 && to < 21 && !c.did.gong) { c.did.gong = 1; this.ring(c); }
      if (c.pass && (c.x - s.x) * d > 4) this.on1(c); return c.sp * d * dt;
    }
    if (c.st === 'stop') { const s = c.stop; const near = this.on !== c && Math.abs(P.x - c.x) < 6.4 && Math.abs(P.z - zAt(d, c.x)) < 4.6 && P.walk > .3 && ((zAt(d, c.x) - P.z) * P.vz + (clamp(P.x, c.x - 2, c.x + 2) - P.x) * P.vx) > .3; if (near && c.t < 15) return 0;
      const mine = this.on === c, still = mine && c.rode > 1.6 && this.stood > (Math.abs(P.v) < 1.0 ? .9 : 1.7); if (mine && !still && c.rode < 12) return 0; // he may only be passing through, but whoever stands, inside or on the step, is a passenger
      if (c.t < (s.end ? 4.2 : still ? 3.6 : s.id === 'main' && !mine ? 5.5 : 7)) return 0; if (c.who.some(a => a.st === 'off' || a.st === 'up' && (a.leg || c.t < 9)) && c.t < 14) return 0; if (mine && this.porters.some(a => a.car !== c || Math.abs(a.v) > .9) && c.rode < 9) return 0;
      if (mine && !this.ready(c)) { if (!c.did.held && c.t > 11) { c.did.held = 1; this.speak(c, c.guard, this.one(CALLS.held), 1); } return 0; }
      if (s.end) { c.st = 'turn'; c.t = 0; c.did = {}; return 0; } if (this.ahead(c)[0] < 3) return 0; this.go(c); return 0;
    }
    // at an end: the pole goes over, the driver takes his handle and walks round to what is now the front
    if (c.t > 1) { const k = smooth(1.2, 4.4, c.t), a = c.dir > 0 ? 0 : PI, b = c.dir > 0 ? PI : 0; c.pole = lerp(a, b, k); c.dip = Math.sin(clamp(k) * PI) * .34 + (k > 0 && k < 1 ? .05 : 0); if (k >= 1 && !c.did.zap) { c.did.zap = 1; this.fx.sparks && this.seen(c.x) && this.fx.sparks(c.x + c.dir * 3.1, T.wire, zAt(d, c.x), 7, [1, 1, 1.4]); } }
    if (c.t > 4.8 && c.driver.st !== 'round') { c.dir = -c.dir; c.st = 'stop'; c.t = 4.6; c.dip = 0; c.pole = c.dir > 0 ? 0 : PI; c.stop = { ...c.stop, end: 0, x: c.x, wait: [] }; } return 0;
  }
  ready(c) { return c.dir < 0 ? this.x[0] < -20 || c.x > M + 2 || c.x < M - 2 : this.x[1] > 20 || c.x < M - 2 || c.x > M + 2; }
  on1(c) { c.stop = this.next(c); c.sure = 0; c.pass = 0; c.ask = 0; c.did = { gong: c.did.gong && Math.abs(c.x - M) < 24 ? 1 : 0 }; }
  arrive(c, s) { c.st = 'stop'; c.t = 0; c.home = s; c.ask = 0; c.did = {}; s.left = 0; this.call(c, s); this.people(c, s); if (s.end && !this.seen(c.x, 10)) { c.driver.u = -c.dir * 4.4; } }
  go(c) { for (const a of c.who.slice()) if (a.st === 'up' && !a.leg) { this.leave(a); a.st = 'wait'; a.spot = [a.x, a.z]; if (c.home) c.home.wait.push(a); } c.st = 'run'; c.t = 0; c.acc = 0; if (c.home) c.home.left = 0; this.ring(c); this.on1(c); c.did = {}; }
  // whoever stands on the rails and has other things to think of walks off them
  aside(a, d, dt) { const z = zAt(d, a.x), v = a.z - z, S = Math.sign(v) || 1; if (Math.abs(v) > 1.6) return; a.z += S * 1.1 * dt; if (a.gait === undefined && a.rig !== 'elephant') { a.yaw = dampAngle(a.yaw, S > 0 ? 0 : PI, 7, dt); gait(a, 1.1, dt, 7); } }
  ring(c) { if (this.seen(c.x)) this.L.sfx('tram', c.x + c.dir * 4, zAt(c.dir, c.x)); }

  // ---- getting on and off -----------------------------------------------------------------------------------------------------
  side(c) { return c.dir < 0 ? 1 : -1; } // they keep to the left here, so the platform side is the outer one
  // it has come to a stand: who gets down, and who was waiting
  people(c, s) {
    const r = this.r, sd = this.side(c), real = STOPS[c.dir].find(q => q.id === s.id) || s; const near = this.seen(c.x, 6); let n = s.end ? 99 : s.id === 'halt' ? 1 : r.i(1, 3); for (const a of r.shuffle(c.who.filter(a => a.st === 'sit'))) { if (n-- <= 0) break; if (near) { a.st = 'off'; a.side = s.end && r.chance(.35) ? -sd : sd; a.late = r.f(0, s.end ? 2.6 : 1.4); a.goal = s; } else { this.leave(a); this.drop(a); } }
    if (!near) { for (let k = r.i(1, s.end ? 7 : 3); k-- && c.who.length < 13;) this.sit(c, this.person(), this.seat(c)); return; }
    real.wait.slice().forEach((a, i) => { const q = c.who.length < 14 ? this.seat(c, sd, a.x - c.x) : null; if (!q) return; real.wait.splice(real.wait.indexOf(a), 1); this.stand(a, 0); q.by = a; a.seat = q; a.car = c; a.st = 'up'; a.side = sd; a.late = .7 + i * .5 + (s.end ? 2 : 0); a.leg = 0; this.local(c, a); a.h = 0; c.who.push(a); });
  }
  leave(a) { const c = a.car; if (a.seat) { a.seat.by = null; a.seat = null; } const i = c ? c.who.indexOf(a) : -1; if (i >= 0) c.who.splice(i, 1); a.car = null; }
  local(c, a) { a.u = a.x - c.x; a.v = a.z - zAt(c.dir, c.x); }
  // walk to a place in the car's own measure. true when there
  walk(a, u, v, sp, dt, face) { const dx = u - a.u, dz = v - a.v, d = Math.hypot(dx, dz), s = d > .04 ? Math.min(sp, d * 5) : 0; if (s) { a.u += dx / d * s * dt; a.v += dz / d * s * dt; } gait(a, s, dt, 8); if (s > .15) a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 8, dt); else if (face !== undefined) a.yaw = dampAngle(a.yaw, face, 5, dt); a.h = damp(a.h, high(a.v), 11, dt); return d < .09; }
  rider(c, a, dt) {
    if (a.st === 'sit') { a.h = damp(a.h, this.sitH(a), 9, dt); a.yaw = dampAngle(a.yaw, a.face + (a.look ? a.look : 0), 3, dt); if (this.r() < dt * .12) a.look = this.r.chance(.5) ? 0 : this.r.f(-.8, .8); a.talk = damp(a.talk || 0, a.say > 0 ? 1 : 0, 7, dt); return; }
    if (a.st === 'off') { if ((a.late -= dt) > 0) return; if (a.rig === 'sit' || a.seat) { this.seated(a, 0); a.seat.by = null; a.seat = null; a.h = F + .1; a.pose = 0; } const bu = a.u; if (Math.abs(a.v) < 1.12 && this.walk(a, bu, a.side * 1.16, .9, dt)) { } else if (Math.abs(a.v) >= 1.05 && this.walk(a, bu, a.side * 1.95, .95, dt)) { this.leave(a); this.away(a, c); } return; }
    if (a.st === 'up') { if ((a.late -= dt) > 0) { gait(a, 0, dt); a.yaw = dampAngle(a.yaw, a.side > 0 ? PI : 0, 4, dt); return; } const s = a.seat; if (a.leg === 0) { if (this.walk(a, s.u, a.side * 1.85, 1.55, dt)) a.leg = 1; } else if (a.leg === 1) { if (this.walk(a, s.u, a.side * 1.18, .8, dt)) a.leg = 2; } else if (this.walk(a, s.u, s.v, .8, dt)) { const h = a.h; this.sit(c, a, s); a.h = h + (a.rig === 'woman' ? -.1 : .2); } }
  }
  // down in the road again: off toward the street if there is one, or along the edge of the road until nobody is looking
  away(a, c) { a.st = 'gone'; a.y = 0; a.t = 0; const s = a.goal; a.goal = null; const st = s && { main: 'main', second: 'second', third: 'third' }[s.id], dn = Math.sign(a.z - Z) || 1; if (st) { const lane = this.r.f(.5, 2.0) * (this.r.chance(.5) ? 1 : -1); a.to = [STREETS[st].mid(Z + dn * 5.2) + lane, Z + dn * 5.2]; a.st2 = st; a.dn = dn; a.lane = lane; } else { a.to = [a.x + (this.r.chance(.5) ? 1 : -1) * 60, Z + dn * 3.3]; a.st2 = 0; } a.via = 1; a.sp = this.r.f(.85, 1.2); this.out.push(a); }
  gone(a, dt) {
    a.t += dt; const e = Math.sign(a.z - Z) * 3.25 + Z; let [x, z] = a.to; if (a.st2 && Math.abs(a.x - x) > 1.6) z = e; else if (!a.st2) z = e; const done = this.stroll(a, x, z, a.sp, dt); const far = !this.seen(a.x, 2);
    if (a.st2 && done && here === a.st2 && a.t < 60) { this.out.splice(this.out.indexOf(a), 1); a.tram = a.busy = 0; a.dir = -a.dn; a.speed = a.sp * .7; a.stop = 0; a.vx = 0; a.kind = a.kind || 'plain'; this.L.walkers.push(a); return; } if (far || a.t > 70 && done || a.t > 120) { this.out.splice(this.out.indexOf(a), 1); this.drop(a); }
  }
  // along the road, going round whatever stands there
  stroll(a, x, z, sp, dt) { let dx = x - a.x, dz = z - a.z; const d = Math.hypot(dx, dz); if (d < .25) { gait(a, 0, dt); return true; } dx /= d; dz /= d; const push = (ox, oz, R) => { const X = a.x - ox, Y = a.z - oz, q = Math.hypot(X, Y) || 1; if (q < R + .9 && X * dx + Y * dz < .2) { const k = (R + .9 - q) * 1.6, s = Math.sign(X * -dz + Y * dx) || 1; dx += -dz * s * k + X / q * k * .5; dz += dx * s * k + Y / q * k * .5; } }; for (const o of this.w.obst) if (Math.abs(o[0] - a.x) < 3 && Math.abs(o[1] - a.z) < 3) push(...o); push(this.P.x, this.P.z, .35); for (const c of this.cars) if (!c.parked && Math.abs(c.x - a.x) < 24) { const v = a.z - zAt(c.dir, a.x), e = (a.x - c.x) * c.dir; if (Math.abs(v) < 1.75 && e > -HALF - .5 && e < HALF + (c.st === 'run' ? 14 : .5)) dz += (Math.sign(v) || 1) * 1.9; } const q = Math.hypot(dx, dz) || 1; a.x += dx / q * sp * dt; a.z += dz / q * sp * dt; a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 5, dt); gait(a, sp, dt); a.h = a.y = damp(a.y, 0, 9, dt); return false; }
  // who stands at a stop. They come while nobody looks, or along the road from where nobody looks
  stopsTick(dt) {
    const r = this.r; for (const d in STOPS) for (const s of STOPS[d]) { s.left += dt; const vis = this.seen(s.x, 5), sd = s.dir < 0 ? 1 : -1, zz = Z + sd * 3.35, live = s.x > this.x[0] - 6 && s.x < this.x[1] + 4; s.next = (s.next || 0) - dt; const n = s.id === 'halt' ? 1 : 3;
      if (live && s.wait.length < n && s.next < 0 && Math.abs(this.P.x - s.x) < 90) { const a = this.person(), i = s.wait.length; a.hidden = false; a.spot = [s.x + (i - 1) * 1.15 + r.f(-.3, .3), zz + r.f(-.12, .2) * sd]; const c = this.w.obst.find(o => Math.hypot(o[0] - a.spot[0], o[1] - a.spot[1]) < o[2] + .45); if (c) a.spot[0] = c[0] + (a.spot[0] < c[0] ? -1 : 1) * (c[2] + .5); a.y = a.h = 0; a.st = 'wait'; if (vis) { a.x = this.P.x + (s.x > this.P.x ? 1 : -1) * (this.wide + 3); if (a.x < this.x[0] - 6 || a.x > this.x[1] + 6) a.x = 2 * this.P.x - a.x; a.z = zz; s.next = r.f(6, 12); } else { [a.x, a.z] = a.spot; s.next = .5; } a.yaw = sd > 0 ? PI : 0; a.sp = r.f(.95, 1.25); s.wait.push(a); }
      for (const a of s.wait) { const D = Math.hypot(a.spot[0] - a.x, a.spot[1] - a.z); if (D > .3) { this.stand(a, 0); this.stroll(a, ...a.spot, a.sp, dt); } else { this.stand(a, 1); gait(a, 0, dt, 6); const c = this.cars.find(c => c.dir === s.dir && !c.parked && (s.x - c.x) * s.dir > 0 && Math.abs(s.x - c.x) < 26); a.w = (a.w || r.f(0, 5)) - dt; if (a.w < 0) { a.w = r.f(3, 8); a.g = r.chance(.45) ? -s.dir * PI / 2 : (sd > 0 ? PI : 0) + r.f(-.5, .5); if (a.rig === 'man' && !a.child) a.pose = r.chance(.3) ? 8 : r.chance(.3) ? 2 : a.pose0; } a.yaw = dampAngle(a.yaw, c ? Math.atan2(c.x - a.x, zAt(c.dir, c.x) - a.z) : a.g === undefined ? (sd > 0 ? PI : 0) : a.g, 2.4, dt); } a.y = 0; }
      if (s.wait.length && Math.abs(this.P.x - s.x) > 100) { for (const a of s.wait) this.drop(a); s.wait.length = 0; }
    }
    for (const a of this.out.slice()) this.gone(a, dt);
  }

  // ---- him --------------------------------------------------------------------------------------------------------------------
  // called right after his own step. true while he is aboard
  update(dt, t, locked) {
    const P = this.P; this.dt = dt; this.locked = locked; let c = this.on;
    if (c) {
      const x0 = P.u, v0 = P.v; let u = P.x - c.x, v = P.z - zAt(c.dir, c.x); const k = Math.abs(v0) < 1.3 && c.sp > .4 ? .62 : 1; u = x0 + (u - x0) * k; v = v0 + (v - v0) * k; const slow = c.sp < 2.3, push = Math.hypot(P.vx, P.vz) > 1.2;
      const well = Math.abs(u) < T.bay - .2; if (Math.abs(v) > 1.27 && !slow) { if (push) this.lean = (this.lean || 0) + dt; v = clamp(v, -1.27, 1.27); } else this.lean = Math.max(0, (this.lean || 0) - dt * .5);
      if (!well) { if (Math.abs(v0) < .98) u = clamp(u, -(T.bay - .2), T.bay - .2); else if (Math.abs(v) < .98) { v = Math.sign(v0) * .98; if (push && Math.sign(v0) * P.vz < -.8) u -= Math.sign(u) * Math.min(1.7 * dt, Math.abs(u)); } } // along the running board to where one can go in
      if (Math.abs(v) < 1.36) u = clamp(u, -4.5, 4.5); for (const q of c.who.concat(c.guard)) if (q.st !== 'sit' && Math.abs(q.v) < 1.3) { const a = u - q.u, b = v - q.v, d = Math.hypot(a, b); if (d < .42 && d > .01) { u += a / d * (.42 - d) * .3; if (Math.abs(v0) < .9) v += b / d * (.42 - d) * .3; } }
      P.u = u; P.v = v; P.x = c.x + u; P.z = zAt(c.dir, c.x) + v; if (Math.abs(v) > 1.5 && slow) this.down(c); else if (this.lean > .9 && c.st === 'run' && c.stop.id === 'halt' && !c.ask && (c.stop.x - c.x) * c.dir > 16) { c.ask = 1; this.lean = 0; c.pass = 0; this.ring(c); this.speak(c, c.guard, this.one(CALLS.ask), 1); } else if (this.lean > .5 && !c.did.arm) { c.did.arm = 1; if (!c.ask) this.speak(c, c.guard, this.one(CALLS.arm), 1); }
      return !!this.on;
    }
    this.lean = 0; for (c of this.cars) { if (c.parked) continue; const cz = zAt(c.dir, c.x), u = P.x - c.x, v = P.z - cz, a = Math.abs(v), f = u * c.dir - HALF; if (c.st === 'run' && f > 0 && f < 1.5 + c.sp * 1.6 && a >= .7 && a < 1.74) P.z += Math.sign(v) * Math.min(1.5 * dt, 1.74 - a); if (Math.abs(u) > HALF + .4 || a > 1.75) continue; if (c.sp < 2.3 && Math.abs(u) < 4.7 && (c.st !== 'run' || c.stop.id === 'main' || (c.dir < 0 ? this.x[0] < -20 : this.x[1] > 20))) { if (a < 1.42 && !locked) { this.up(c, u, v); return true; } continue; }
      if (Math.abs(u) > 4.7 && a < 1.42) { P.x = c.x + Math.sign(u) * Math.max(Math.abs(u), HALF + .4); if (c.sp < 1 && Math.sign(u) * P.vx < -.5) P.z += (Math.sign(v) || 1) * 1.5 * dt; } // round the end of it
      else if (a < 1.72) P.z = cz + (Math.sign(v) || 1) * 1.72; }
    return false;
  }
  up(c, u, v) { const P = this.P; this.on = c; this.stood = 0; P.u = u; P.v = v; c.rode = 0; c.did.ticket = 0; for (const a of this.porters) { a.car = c; this.local(c, a); a.h = a.y || 0; a.slot = null; a.off = 0; a.leg = 0; a.side = Math.sign(v) || 1; a.wait = .2 + this.porters.indexOf(a) * .5; } }
  down(c) { const P = this.P; this.on = null; this.lean = 0; P.y0 = P.y; for (const a of this.porters) { a.slot = null; a.off = 1; a.wait = .2 + this.porters.indexOf(a) * .45; } this.held(0); }
  held(on) { const P = this.P; if (on && !P.pose) { P.pose = 1; P.strap = 1; } else if (!on && P.strap) { P.pose = 0; P.strap = 0; } }
  // the day is over: everybody off, wherever it was
  reset() { this.on = null; this.P.y = 0; this.held(0); for (const a of this.porters) { a.car = null; a.off = 0; a.y = 0; a.slot = null; } this.L.tram.on = false; }

  // ---- everything that moves by itself ----------------------------------------------------------------------------------------
  after(dt) {
    this.done = true; this.t += dt; const { P, L } = this, wet = L.sky ? (L.sky.rain || 0) > .3 || L.sky.name === 'heat' : false; if ((this.tick -= dt) < 0) { this.tick = .4; this.traffic(); }
    // the men who carry keep off the rails when one is coming, even if he does not
    for (const a of this.porters) { let to = 0; if (!a.car && !a.off) for (const c of this.cars) if (!c.parked && c.st === 'run') { const e = (a.x - c.x) * c.dir, z = zAt(c.dir, a.x); if (e > -HALF - .4 && e < HALF + 3 + c.sp * 2 && Math.abs(a.z - z) < 1.7) to = z - c.dir * 1.72; } if (to && a.pz !== undefined) { const m = to - a.pz, v = Math.min(3.2, Math.abs(m) * 6); a.z = a.pz + clamp(m, -v * dt, v * dt); if (v > .3) { a.yaw = dampAngle(a.yaw, m > 0 ? 0 : PI, 8, dt); gait(a, v, dt, 9); } } a.pz = a.z; }
    for (const c of this.cars) {
      if (c.parked) continue; const x0 = c.x; c.x += this.run(c, dt); const dx = c.x - x0, z = zAt(c.dir, c.x), th = Math.atan2(zAt(c.dir, c.x + 1.2) - zAt(c.dir, c.x - 1.2), 2.4), vis = this.seen(c.x, HALF + 3); c.th = th; c.v.g.visible = vis; if (this.on === c) { P.x = c.x + P.u; P.z = z + P.v; } if (!vis) { if (c.shown) { c.shown = 0; for (const a of [...c.who, c.driver, c.guard]) a.hidden = true; } if (c.st !== 'run') { for (const a of c.who.slice()) if (a.st === 'off') { this.leave(a); this.drop(a); } else if (a.st === 'up') this.sit(c, a, a.seat); if (c.driver.st === 'round') { c.driver.st = 0; c.driver.u = (c.st === 'turn' ? -c.dir : c.dir) * 4.4; } } continue; }
      if (!c.shown) { c.shown = 1; for (const a of [...c.who, c.driver, c.guard]) { a.hidden = false; a._lx = undefined; } } const k = c.sp / TOP; if (L.night > .02) c.lp = Math.sqrt(clamp(this.w.lampAt(c.x, 1.2, z))); c.v.place(c.x, z, PI / 2 - th, L.night > .02 ? c.lp : 0, Math.sin(this.t * 7.1) * .006 * k); c.v.g.rotation.z = Math.sin(this.t * 1.9 + c.i) * .010 * k; c.v.roll(dx); c.v.pole.rotation.order = 'YXZ'; c.v.pole.rotation.y = c.pole; c.v.pole.rotation.x = -(c.dip || 0) + Math.sin(this.t * 5) * .004 * k; c.v.canvas.visible = wet;
      if (c.spark < 0) { c.spark = this.r.f(4, 13); if (this.fx.sparks) this.fx.sparks(c.x - c.dir * 3.17, T.wire, z, 5, [1.0, 1.05, 1.5]); }
      this.crew(c, dt); for (const a of c.who.slice()) this.rider(c, a, dt); for (const a of [...c.who, c.driver, c.guard]) if (a.car === c) { a.x = c.x + a.u; a.z = z + a.v + a.u * Math.tan(th); a.y = a.h; if (a.say > 0) a.say -= dt; }
    }
    this.P.lead = damp(this.P.lead || 0, this.on ? this.on.sp * this.on.dir * .8 : 0, 1.1, dt); // how far the eye may run ahead of him
    this.me(dt); this.stopsTick(dt); this.clang(dt); this.words(dt); this.crossing(); this.ends();
  }
  crew(c, dt) {
    const D = c.driver, G = c.guard, d = c.dir, P = this.P, r = this.r, on = this.on === c; if (c.st === 'turn' && c.t > .6 && !D.st && D.u * d > 0) { D.st = 'round'; D.leg = 0; D.side = this.side(c); }
    if (D.st === 'round') { const e = -d * 4.4, S = D.side; if (D.leg === 0) { if (this.walk(D, d * 3.9, S * 1.18, 1.1, dt)) D.leg = 1; } else if (D.leg === 1) { if (this.walk(D, d * 3.7, S * 1.8, 1.1, dt)) D.leg = 2; } else if (D.leg === 2) { if (this.walk(D, -d * 3.7, S * 1.8, 1.7, dt)) D.leg = 3; } else if (D.leg === 3) { if (this.walk(D, -d * 3.9, S * 1.18, 1.1, dt)) D.leg = 4; } else if (this.walk(D, e, .05, 1, dt)) D.st = 0; }
    else { const f = d * PI / 2; D.v = damp(D.v, .05, 4, dt); D.u = damp(D.u, d * 4.4, 3, dt); D.h = damp(D.h, F, 9, dt); gait(D, 0, dt); D.yaw = dampAngle(D.yaw, f + (c.st === 'stop' ? Math.sin(this.t * .4 + c.i) * .5 : 0), 5, dt); D.pose = c.st === 'run' && (c.t < 5 || c.acc < -.4) ? 4 : c.st === 'run' ? 2 : 0; } D.talk = damp(D.talk || 0, D.say > 0 ? 1 : 0, 7, dt);
    // the conductor: on the step at a stop, among them when it runs; an arm across the opening if you would rather get out
    const S = this.side(c), arm = on && c.sp > 2.3 && this.lean > .12; let u, v, face; if (arm) { u = clamp(P.u + .55 * (P.u > 0 ? -1 : 1), -1.1, 1.1); v = Math.sign(P.v) * .86; face = P.v > 0 ? 0 : PI; G.pose = 5; } else if (c.st === 'stop' && c.stop && c.t < 6.2) { u = S * d * -1.32; v = S * 1.16; face = S > 0 ? 0 : PI; G.pose = c.t > 5 ? 5 : 0; } else { const busy = [...this.porters.filter(a => a.car === c).map(a => a.slot), null]; G.w = (G.w || 0) - dt; if (G.w < 0 || !G.sp || busy.includes(G.sp) || on && Math.hypot(G.sp[0] - P.u, G.sp[1] - P.v) < .5) { G.w = r.f(6, 14); const q = SLOTS.filter(s => !busy.includes(s) && !(on && Math.hypot(s[0] - P.u, s[1] - P.v) < .7)); G.sp = q.length ? r.pick(q) : [S * d * -1.3, S * 1.16]; G.f = r.f(0, TAU); } [u, v] = G.sp; face = G.look && G.look.car === c ? Math.atan2(G.look.u - G.u, G.look.v - G.v) : Math.abs(v) > .4 ? (v > 0 ? PI : 0) : G.f; G.pose = c.sp > 1 ? (G.sp[1] ? 4 : 0) : 0; }
    this.walk(G, u, v, .8, dt, face); G.talk = damp(G.talk || 0, G.say > 0 ? 1 : 0, 7, dt);
  }
  // his height above the street, and the men who carry for him
  me(dt) {
    const P = this.P, c = this.on, L = this.porters; if (c) { P.y = damp(P.y || 0, high(P.v), 13, dt); c.rode += dt; this.stood = P.walk < .2 ? (this.stood || 0) + dt : 0; this.held(c.sp > 2 && P.walk < .15 && Math.abs(P.v) < 1.3); } else if (P.y) { P.y = damp(P.y, 0, 13, dt); if (P.y < .004) P.y = 0; }
    L.forEach((a, i) => {
      if (!a.car) { if (a.y) a.y = damp(a.y, 0, 10, dt); return; } const q = a.car; a.x = q.x + a.u; a.z = zAt(q.dir, q.x) + a.v; if (a.ph1 !== undefined) { a.ph = a.ph1; a.walk = a.w1; a.yaw = a.y1; }
      if (a.wait > 0) { a.wait -= dt; gait(a, 0, dt, 9); }
      else if (a.off) { const u = P.x - q.x, v = P.z - zAt(q.dir, q.x), S = Math.sign(v) || 1, fast = q.sp > 2.3; if (Math.abs(a.v) < 1.5 && !fast) { if (Math.abs(a.u) > 1.25 && Math.abs(a.v) < 1) this.walk(a, Math.sign(a.u) * 1.2, a.v, 1.4, dt); else this.walk(a, clamp(a.u, -1.2, 1.2), S * 1.8, 1.5, dt); } else if (Math.abs(a.v) >= 1.5) { a.x = q.x + a.u; a.z = zAt(q.dir, q.x) + a.v; a.y = a.h; a.car = null; a.off = 0; a.ph1 = undefined; return; } }
      else { if (!a.slot || Math.hypot(a.slot[0] - P.u, a.slot[1] - P.v) < .42 && Math.abs(P.v) < 1) { const used = L.filter(b => b !== a).map(b => b.slot), f = SLOTS.filter(s => !used.includes(s) && s !== a.slot && Math.hypot(s[0] - P.u, s[1] - P.v) > .6); a.slot = f.sort((s, t) => Math.hypot(s[0] - a.u, s[1] - a.v) - Math.hypot(t[0] - a.u, t[1] - a.v))[0] || a.slot || SLOTS[i]; }
        const [u, v] = a.slot, fast = q.sp > 2.3; if (a.leg < 2 && fast) { a.leg = 2; a.u = clamp(a.u, -1.2, 1.2); a.v = a.side * 1.16; } // up beside the car, onto the board, and in
        if (a.leg === 0) { if (Math.abs(a.v) < 1.35 && Math.abs(a.u) < 1.35 || this.walk(a, clamp(a.u, -1.2, 1.2), a.side * 1.8, 2.3, dt)) a.leg = 1; } else if (a.leg === 1) { if (this.walk(a, a.u, a.side * 1.16, 1.5, dt)) a.leg = 2; } else this.walk(a, u, v, 1.4, dt, Math.atan2(P.u - a.u, P.v - a.v)); }
      a.x = q.x + a.u; a.z = zAt(q.dir, q.x) + a.v; a.y = a.h; a.ph1 = a.ph; a.w1 = a.walk; a.y1 = a.yaw;
    });
  }
  // a car's tail is solid, and so is its nose: people and carts go round. There is one pair of these in each street's list of things that stand about
  ends() { const O = this.w.obst; if (this.obst !== O) { if (this.obst) for (const o of this.solid) { const i = this.obst.indexOf(o); if (i >= 0) this.obst.splice(i, 1); } this.obst = O; this.solid = this.solid || Array.from({ length: 4 }, () => [1e4, Z, .5]); O.push(...this.solid); } let n = 0; for (const c of this.cars) if (!c.parked && c.sp < 1 && this.seen(c.x, 6)) for (const e of [-1, 1]) if (n < 4) { const o = this.solid[n++]; o[0] = c.x + e * 4.6; o[1] = zAt(c.dir, c.x); } for (; n < 4; n++) this.solid[n][0] = 1e4; }
  // whatever comes to the crossing of this street next. Others look at this, and wait
  crossing() { const X = cx(Z); let b = null, bd = 1e9; for (const c of this.cars) { if (c.parked) continue; const e = (X - c.x) * c.dir; if (e > -HALF - 2.4 && e < (c.sp > .4 ? 34 : HALF + 3)) { const q = Math.abs(e); if (q < bd) { bd = q; b = c; } } } const Q = this.L.tram; if (b) { Q.on = true; Q.dir = b.dir; Q.x = Math.abs(b.x - X) < 10 ? b.x : X - b.dir * 10; } else Q.on = false;
    // whoever is between the rails when the bell goes does not dawdle there
    for (const a of this.L.walkers) { const on = Q.on && Math.abs(a.z - Z) < 3.4; if (on && !a.sp0) { a.sp0 = a.speed; a.speed = Math.max(1.35, a.speed * 1.5); a.stop = 0; } else if (on) a.stop = 0; else if (a.sp0) { a.speed = a.sp0; a.sp0 = 0; } } }
  // ---- what nobody can see may be put where it is needed
  traffic() {
    const P = this.P, W = this.wide, by = Math.abs(P.z - Z) < 15, lim = [Math.min(this.x[0], -52), Math.max(this.x[1], 46)];
    for (const c of this.cars) if (this.on !== c) { // over ground that is not there yet, they are simply elsewhere
      if (!c.parked && !this.seen(c.x, 8) && (c.dir < 0 ? this.x[0] > -20 && c.x < lim[0] + 8 : this.x[1] < 20 && c.x > lim[1] - 8)) { c.parked = 1; c.v.g.visible = false; for (const a of [...c.who, c.driver, c.guard]) a.hidden = true; c.shown = 0; } }
    for (const c of this.cars) if (c.parked && this.x[0] < -20 | this.x[1] > 20) { const [x, d] = this.x[0] < -20 ? [-120, 1] : [44, -1]; if (!this.seen(x, 12) && !this.cars.some(q => q !== c && !q.parked && Math.abs(q.x - x) < 26)) { this.put(c, x, d); break; } }
    if (!by || this.L.roadblock) return; for (const d of [-1, 1]) for (const s of STOPS[d]) {
      const near = Math.abs(P.x - s.x) < (s.id === 'halt' ? 13 : 16); if (!near) { s.near = 0; continue; } const fresh = !s.near; s.near = (s.near || 0) + .4; if (s.end && this.x[d < 0 ? 0 : 1] === (d < 0 ? -14 : 9)) continue;
      let eta = 99; for (const c of this.cars) if (!c.parked && c.dir === d) { const e = (s.x - c.x) * d; if (e > -.7 && e < 200) eta = Math.min(eta, e / 6.2 + (c.st === 'stop' && e > 1 ? 5 : 0)); } if (s.end) for (const c of this.cars) if (!c.parked && c.st !== 'run' && Math.abs(c.x - s.x) < 3) eta = 0;
      const want = fresh || s.left > 90 ? 6.5 : Math.max(6.5, (s.id === 'halt' ? 28 : 22) - s.left); if (eta <= want) continue; const x = s.x - d * Math.max(W + 9, 36); if (x < lim[0] - 30 || x > lim[1] + 14) { if (s.id !== 'main') continue; }
      const free = this.cars.filter(c => c !== this.on && (c.parked || !this.seen(c.x, 9) && !(c.dir === d && (s.x - c.x) * d > 0 && (s.x - c.x) * d < 90))); if (!free.length) continue; if (this.cars.some(c => !c.parked && !free.includes(c) && Math.abs(c.x - x) < 15 && Math.abs(zAt(c.dir, c.x) - zAt(d, x)) < 2)) continue; if (this.cars.some(c => !c.parked && c.dir === d && Math.abs(c.x - x) < 13)) continue; if (d < 0 && x < X2[1] + 6 && !s.end) continue;
      const c = free.sort((a, b) => (b.parked || 0) - (a.parked || 0) || Math.abs(b.x - P.x) - Math.abs(a.x - P.x))[0]; this.put(c, x, d);
    }
  }
  put(c, x, d) { for (const a of c.who.slice()) if (a.st !== 'sit') { this.leave(a); this.drop(a); } Object.assign(c, { x, dir: d, sp: TOP, acc: 0, st: 'run', t: 9, parked: 0, sure: 0, pass: 0, ask: 0, did: {}, pole: d > 0 ? 0 : PI, dip: 0, stuck: 0 }); c.stop = this.next(c); c.driver.st = 0; c.driver.u = d * 4.4; c.driver.v = .05; while (c.who.length < 6) this.sit(c, this.person(), this.seat(c)); }

  // ---- what is said, and the noise of it --------------------------------------------------------------------------------------
  one(A) { const i = this.r.i(0, A.length - 1); if (A.length > 1 && A[i] === this.last) return A[(i + 1) % A.length]; return this.last = A[i]; }
  speak(c, a, text, prio = 1) { const { talk, P, dir } = this; if (a.hidden || Math.hypot(a.x - P.x, a.z - P.z) > 13 || prio < 2 && talk.busy(2)) return 0; const o = talk.say('tram' + (a.crew ? 'c' : 'p'), a, text, { prio, tint: a.tint || 0 }), t = talk.time(text) + .3; a.say = t; if (dir) dir.bark = Math.max(dir.bark || 0, t + 1.5); this.quiet = Math.max(this.quiet, t + 1.4); return o ? t : 0; }
  call(c, s) { if (!this.seen(c.x)) return; const A = CALLS[s.id]; if (A && this.r.chance(this.on === c ? 1 : .6)) this.speak(c, c.guard, this.one(A), 1); }
  // two or three of them, about nothing much, and you happen to be standing there
  words(dt) {
    const P = this.P, r = this.r; this.quiet -= dt; const q = this.cur; if (q) { if ((q.t -= dt) > 0) return; const l = q.L[q.i++]; if (!l || q.c.parked) { this.cur = null; this.quiet = r.f(5, 11); q.c.guard.look = null; return; } const a = q.who[l[0]]; if (!a || a.car !== q.c || a.st === 'off') { this.cur = null; return; } if (l[0] !== 'c') q.c.guard.look = a; q.t = this.speak(q.c, a, l[1]) || 99; if (q.t > 90) this.cur = null; return; }
    if (this.quiet > 0 || this.locked || this.talk.busy(1) || this.dir && this.dir.audible) return; const c = this.on || this.cars.find(c => !c.parked && c.st === 'stop' && c.t < 3 && Math.hypot(c.x - P.x, zAt(c.dir, c.x) - P.z) < 6.5); if (!c || this.on && c.rode < 1.6 || c.st === 'stop' && this.on && c.t > 2) { this.quiet = 1; return; }
    const men = c.who.filter(a => a.st === 'sit' && a.rig === 'sit' && !a.child), wo = c.who.filter(a => a.st === 'sit' && a.rig === 'woman' && !a.child), N = RIDE.length; let best = null, s0 = 1e9; for (let i = 0; i < N; i++) { const e = RIDE[i]; if (e.at && !(c.x > e.at[0] && c.x < e.at[1]) || e.on && this.on !== c || e.dir && e.dir !== c.dir) continue; const need = new Set(e.say.map(l => l[0])); if (need.has('w') && !wo.length || need.has('x') && wo.length < 2 || need.has('p') && !men.length || need.has('q') && men.length < 2) continue; const s = (this.said.indexOf(i) + 1) * 10 + r() * 6 - (e.at ? 5 : 0); if (s < s0) { s0 = s; best = i; } } if (best === null) { this.quiet = 4; return; }
    const e = RIDE[best]; this.said = this.said.filter(i => i !== best); this.said.push(best); if (this.said.length > N - 3) this.said.shift(); const m = r.shuffle(men), w = r.shuffle(wo); this.cur = { c, L: e.say, i: 0, t: 0, who: { c: c.guard, d: c.driver, p: m[0], q: m[1], w: w[0], x: w[1] } };
  }
  clang(dt) { // iron on iron: a low rolling, and the joints
    const s = this.snd; if (!s || !s.on || !s.c || s.c.state !== 'running' || !s.hiss) return; if ((this.roll -= dt) > 0) return; this.roll = .26; let g = 0, v = 0; for (const c of this.cars) if (!c.parked && c.sp > .3) { const d = this.on === c ? 0 : Math.hypot(c.x - this.P.x, Z - this.P.z), k = clamp(1 - d / 26) ** 2 * Math.min(1, c.sp / 5); if (k > g) { g = k; v = c.sp; } c.jt = (c.jt || 0) + c.sp * .26; if (c.jt > 11) { c.jt = 0; if (k > .05) for (const q of [0, .16]) s.tone(s.c.currentTime + .02 + q, 150, .07, .035 * k, 'triangle', s.fx, .003, 90); } } if (g < .03) return; const t = s.c.currentTime + .02; s.hiss(t, .5, 150 + v * 26, .7, .05 * g, 'lowpass', s.fx); s.tone(t, 52 + v * 9, .42, .012 * g, 'sawtooth', s.fx, .08);
  }
}
