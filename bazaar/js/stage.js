// The days on which something happens to everybody at once. Nothing here waits for you, or asks anything of you: you may come by
// while it is going on, or hear of it afterward. Which day it is, and what has happened so far, is the business of arc.js.
import { rng, TAU, PI, lerp, clamp, smooth, damp, dampAngle, STREETS, ROAD, here } from './util.js';
import { look } from './life.js'; import { gait } from './people.js'; import { K } from './shops.js'; import { Vehicle } from './vehicles.js'; import { CAST2 } from './cast.js';

export function dhow(q, c, sail, r) { // seven metres, a lateen sail, and sacks
  const S = 12, prof = t => .95 * Math.sin(Math.min(1, t * 1.7) * PI / 2) * Math.sin(Math.min(1, (1 - t) * 2.6) * PI / 2) + .05; let pr; for (let i = 0; i <= S; i++) { const t = i / S, w = prof(t), zz = (t - .5) * 7, up = 1 + Math.pow(Math.abs(t - .45) * 2, 3) * .9, o = { l: 'planks', c, g: .3, noh: 1 }, o2 = { l: 'planks', c: 0xf0c890, noh: 1 }; const v = [q.v(-w, up, zz, -1, .1, 0, zz * .4, 0, o), q.v(-w * .5, 0, zz, -.8, -.6, 0, zz * .4, .6, o, .6), q.v(w * .5, 0, zz, .8, -.6, 0, zz * .4, .6, o, .6), q.v(w, up, zz, 1, .1, 0, zz * .4, 0, o), q.v(-w * .9, up, zz, .9, .5, 0, zz * .4, 0, o2), q.v(-w * .5, .5, zz, 0, 1, 0, zz * .4, .5, o2, .6), q.v(w * .5, .5, zz, 0, 1, 0, zz * .4, 1, o2, .6), q.v(w * .9, up, zz, -.9, .5, 0, zz * .4, 0, o2)]; if (pr) { q.face(pr[1], v[1], v[0], pr[0], o); q.face(v[2], pr[2], pr[3], v[3], o); q.face(v[5], pr[5], pr[4], v[4], o2); q.face(v[6], pr[6], pr[5], v[5], o2); q.face(v[7], pr[7], pr[6], v[6], o2); } pr = v; } for (const z2 of [-1.6, 0, 1.6]) q.box(0, .75, z2, 1.6, .06, .3, { l: 'planks', c: 0xd89a64, noh: 1 }); q.rod([0, .4, .4], [0, 6.2, .9], .08, { l: 'planks', c: 0xb07a4c, r1: .04, noh: 1 }, 7); if (sail) { q.rod([-.1, 2, 3.4], [.1, 7.4, -1.6], .05, { l: 'planks', c: 0xb07a4c, noh: 1 }, 6); const o = { l: 'weave', c: sail, w: .4, two: 1, noh: 1 }; q.cloth([.05, 2, 3.4], [.05, 1.6, -1.4], [.05, 7.3, -1.6], [.05, 4.6, .9].map(v => v), o, -.2, 6, 6); } for (let i = 0; i < 3; i++) K.sack(q, 0, -1 + i, r.pick([0xf0cc6c, 0xe8d8b0]), .5, .5); 
}
const WHITE = [0xf8f2e6, 0xf4ecdc, 0xece0c8, 0xf6eee0], CAPS = ['cap', 'cap', 'pagdi', 'hair', 'turban', 'skull'];
const mid = (z = ROAD.z) => STREETS.main.mid(z), T3 = (a, x, z) => Math.hypot(a.x - x, a.z - z);

// one scene. t: seconds since it began. people are walked, never moved
export class Scene {
  constructor(S, name) { this.S = S; this.name = name; this.a = []; this.t = 0; this.i = 0; this.wait = 0; this.key = 'stage' + name; }
  add(k, x, z, yaw = 0, o = {}) { const a = look(k, this.S.r); Object.assign(a, { x, z, y: 0, yaw, walk: 0, ph: this.S.r() * 6, busy: true }, o); this.a.push(a); this.S.L.list.push(a); return a; }
  solid(a) { if (!a.st) { a.st = 1; this.S.L.solid.push(a); } } loose(a) { if (a.st) { a.st = 0; const S = this.S.L.solid, i = S.indexOf(a); if (i >= 0) S.splice(i, 1); } }
  drop(a) { this.loose(a); let i = this.a.indexOf(a); if (i >= 0) this.a.splice(i, 1); i = this.S.L.list.indexOf(a); if (i >= 0) this.S.L.list.splice(i, 1); }
  end() { for (const a of this.a.slice()) this.drop(a); this.S.talk.hush(this.key); this.S.L.roadblock = null; this.S.scene = null; if (this.over) this.over(); }
  // walk toward a place; true when there. somebody in the way is waited for
  go(a, x, z, v, dt) { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), P = this.S.P; let s = Math.min(v, d / .35); if (d > .1 && Math.hypot(P.x - a.x - dx / d * .7, P.z - a.z - dz / d * .7) < .6) s = 0; if (d > .06 && s > 0) { a.x += dx / d * s * dt; a.z += dz / d * s * dt; if (d > .2) a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 5, dt); } else s = 0; gait(a, s, dt, 6); return d < .15; }
  turn(a, yaw, dt, k = 3) { a.yaw = dampAngle(a.yaw, yaw, k, dt); gait(a, 0, dt, 6); }
  // the words of the scene, one after another, for whoever is near enough. at(n) is the actor who says it
  say(dt, lines, at, near = 13) { if (!lines || this.i >= lines.length) return true; if ((this.wait -= dt) > 0) return false; const T = this.S.talk, [n, text] = lines[this.i], a = at(n); if (!a) { this.i++; return false; } if (T.busy(2) || Math.hypot(a.x - this.S.P.x, a.z - this.S.P.z) > near) return false; T.say(this.key, a, text, { prio: 1 }); this.wait = T.time(text) + .5; this.i++; return false; }
}

const PLAY = {
  // the fifth day: out of the dust, along the tram road, as far as the crossing
  march(S) {
    const q = new Scene(S, 'march'), r = S.r, X = mid(), Z = ROAD.z, stop = X + 1.6, ph = { p: 0, t: 0 }, L = S.lines('march'); let beat = 0;
    const rows = 5, M = []; for (let i = 0; i < rows; i++) for (let j = 0; j < 4; j++) { const wo = (i * 4 + j) % 5 === 3, c = r.pick(WHITE); const a = q.add(wo ? ['woman', { c: [r.pick(WHITE), r.pick([0xc83a2c, 0x2c5c70, 0x58754c]), c, 0xd6a47e], veil: 1 }] : [i === 3 && j === 1 ? 'boy' : 'plain', { c: [c, r.pick(WHITE), r.pick(WHITE), r.pick([0xdfb08c, 0xd6a47e, 0xe5bb98, 0xcf9c76])], hat: r.pick(CAPS), basket: 0 }], X - 37 - i * 1.5 - r.f(0, .3), Z - 2.55 + j * 1.7 + r.f(-.2, .2), PI / 2, { row: i, v: r.f(-.03, .03) }); M.push(a); }
    const B = q.add(['plain', { c: [0xf4ecdc, 0xf0e4cc, 0xc84a34, 0xd2a07a], hat: 'turban' }], X - 35, Z, PI / 2); const C = [-2.7, -.9, .9, 2.7].map(z => q.add(['sepoy', { cane: 1 }], X + 6.4 + r.f(-.1, .1), Z + z, -PI / 2)); for (const c of C) q.solid(c); const who = n => [M[3], B, M[1], M[5], M[7], M[2], C[1], C[2], C[0], C[3]][n % 10];
    S.L.roadblock = [X - 46, X + 8];
    q.tick = dt => { ph.t += dt; const lead = [B, ...M];
      if (ph.p === 0) { let there = true; for (const a of M) if (!q.go(a, stop - a.row * 1.5, Z - 2.55 + (M.indexOf(a) % 4) * 1.7, .92 + a.v, dt)) there = there && a.row > 0; q.go(B, stop + 1.3, Z, .95, dt); if (T3(B, stop + 1.3, Z) < .2) { ph.p = 1; ph.t = 0; for (const a of lead) q.solid(a); } }
      else if (ph.p === 1) { for (const a of lead) q.turn(a, PI / 2, dt); if (ph.t > 13) { ph.p = 2; ph.t = 0; } } // nobody runs
      else if (ph.p === 2) { for (const c of C) q.go(c, X + 4.7, c.z, .5, dt); for (const a of lead) q.turn(a, PI / 2, dt); if (ph.t > 5) { ph.p = 3; ph.t = 0; B.pose = 0; S.sfx('low', B.x, B.z); B.hurt = 1; } }
      else if (ph.p === 3) { for (const a of lead) { if (a.rig === 'man' && !a.child && a.row < 4 && ph.t > 1 + a.row * .6 && !a.sat) { a.sat = 1; a.was = a.mask; a.rig = 'sit'; a.mask -= a.mask % 2; } q.turn(a, PI / 2, dt); } if (ph.t > 38 && q.i >= (L ? L.length : 0) || ph.t > 75) { ph.p = 4; ph.t = 0; for (const a of lead) { q.loose(a); if (a.sat) { a.rig = 'man'; a.mask = a.was; } } } }
      else { let left = 0; for (const a of lead) if (a.x > X - 36) { left++; q.go(a, X - 40, a.z, .85 + (a.v || 0), dt); } if (ph.t > 7) for (const c of C) q.go(c, X + 6.4, c.z, .5, dt); if (!left || ph.t > 70) return q.end(); }
      if (ph.p < 3) { const w = .62; beat += dt; if (beat > w) { beat -= w; S.sfx('drum', B.x, B.z); B.hit = .16; } } B.hit = Math.max(0, (B.hit || 0) - dt); if (ph.p < 3) { const c = Math.cos(B.yaw), n = Math.sin(B.yaw); S.fx.good('drum', B.x + n * .42, 1.02 + B.hit * .25, B.z + c * .42, B.yaw, 1.15); }
      q.say(dt, L, who, 15);
    }; return q;
  },
  // the seventh day: they stand about in the fog, one by one, and call the same name
  search(S) {
    const q = new Scene(S, 'search'), r = S.r, st = STREETS[here], P = S.P, id = here; for (let i = 0; i < 11; i++) { const z = clamp(P.z + 22 - i * 6.5 + r.f(-1.5, 1.5), st.z1 + 3, st.z0 - 3), side = i % 2 ? 1 : -1, k = r.pick(['plain', 'woman', 'merchant', 'muslim', 'boy', 'clerk', 'woman', 'marathi']); const a = q.add([k, {}], st.mid(z) + side * r.f(1.1, 2.1), z, r() * TAU, { gz: z, g: r() * TAU, w: r.f(1, 6), c0: r.f(2, 20) }); if (T3(a, P.x, P.z) < 9) a.hidden = true; }
    q.tick = dt => { if (here !== id) return q.end(); for (const a of q.a) { if (a.hidden && T3(a, P.x, P.z) > 24) a.hidden = false; a.w -= dt; if (a.w < 0) { a.w = r.f(3, 9); a.g = r() * TAU; if (r.chance(.5)) { a.tz = clamp(a.z + r.f(-3, 3), st.z1 + 3, st.z0 - 3); a.tx = st.mid(a.tz) + r.f(-2.1, 2.1); } } if (a.tz !== undefined) { if (q.go(a, a.tx, a.tz, .7, dt)) a.tz = undefined; } else q.turn(a, a.g, dt, 1.4);
        a.c0 -= dt; if (a.c0 < 0) { a.c0 = r.f(16, 34); if (!a.hidden && T3(a, P.x, P.z) < 15 && !S.talk.busy(1)) S.talk.say(q.key, a, r.pick(S.lines('search', ['Bhola!', 'Bhola! It is all right! Nobody is angry!', 'Bho-la!', 'Has anybody looked in the boats?', 'Bhola. Come and eat.'], 1)), { prio: 0 }); } } }; return q;
  },
  // the tenth day: the queue before the bank, in the rain
  queue(S) {
    const q = new Scene(S, 'queue'), r = S.r, b = S.w.shops.bank, L = S.lines('queue'), out = b.side < 0 ? 1 : -1, at = i => { const z = b.front.z + 1.2 + i * 1.02; return [STREETS.main.mid(z) - out * (1.95 - (i % 2) * .28), z]; }; for (let i = 0; i < 14; i++) { const [x, z] = at(i), k = ['clerk', 'merchant', 'plain', 'woman', 'parsi', 'merchant', 'muslim', 'marwari', 'plain', 'woman', 'goan', 'clerk', 'plain', 'merchant'][i], a = q.add([k, k === 'woman' ? {} : { umbrella: 1, pose: 3, cane: 0 }], x, z, PI, { n: i, w: r.f(2, 9) }); q.solid(a); }
    const sh = S.w.shops.shroff; let H = null, M = null, st = 0, n0 = 0, tt = 0; q.tick = dt => { q.t += dt; for (const a of q.a) if (a.n !== undefined) { const [x, z] = at(a.n - n0); if (T3(a, x, z) > .2) q.go(a, x, z, .5, dt); else { a.w -= dt; if (a.w < 0) { a.w = r.f(3, 10); a.lk = r.chance(.5) ? PI : -out * PI / 2 + r.f(-.7, .7); } q.turn(a, a.lk === undefined ? PI : a.lk, dt, 2); } }
      // an old man comes up the road in the rain with a man behind him who carries a sack, and goes past them all to the front
      if (st === 0 && Math.abs(S.P.z - b.front.z) < 16 && q.t > 8) { st = 1; const z = Math.min(S.P.z + 24, sh.front.z), x = STREETS.main.mid(z) + out * 1.2; H = S.L.actor('shroff'); Object.assign(H, { x, z, y: 0, walk: 0, ph: 0, busy: true, yaw: PI }); q.a.push(H); S.L.list.push(H); M = q.add(['hamal', { c: [0xe4d8c0, 0xe4d8c0, 0xc84a34, 0xd2a07a] }], x + .2, z + 1.5, PI, { load: 1 }); }
      if (st === 1) { const z = b.front.z, x = STREETS.main.mid(z) - out * .7, near = H.z < z + 1.4; const done = q.go(H, near ? x : STREETS.main.mid(H.z - 2) + out * .55, near ? z : H.z - 2, .82, dt); q.go(M, H.x + .25, H.z + 1.35, .95, dt); if (near && done) { st = 2; tt = 0; } } else if (st === 2) { tt += dt; q.turn(H, -out * PI / 2, dt); q.turn(M, -out * PI / 2, dt); if (tt > 24 && q.i >= (L ? L.length : 0) || tt > 60) { st = 3; } } else if (st === 3) { const d = b.front.x - out * 1.6; if (q.go(H, d, b.front.z, .6, dt) && !H.hidden) { H.hidden = true; } if (q.go(M, d, b.front.z + .1, .6, dt) || H.hidden) { M.hidden = true; st = 4; n0 = 0; tt = 0; } }
      else if (st === 4) { tt += dt; if (tt > 9) { tt = 0; n0 = Math.min(n0 + 1, 13); const g = q.a.find(a => a.n === n0 - 1); if (g) q.drop(g); } } // the queue begins to go home
      if (st >= 1) q.say(dt, L, n => n === 0 ? H : M, 14); };
    q.over = () => { if (H && H.clone) H.clone.hidden = false; }; return q;
  },
  // the eleventh day: four men, a green cloth, marigolds. they come from the players' quarter, and go through, and nobody sells anything
  bier(S) {
    const q = new Scene(S, 'bier'), r = S.r, X = mid(), Z = ROAD.z - .4, A = []; let x0 = X - 34; const B = [[.85, .42], [.85, -.42], [-.85, .42], [-.85, -.42]].map(([x, z], i) => q.add(['muslim', { c: [r.pick(WHITE), 0xf0e4cc, 0xf4ecdc, [0xdfb08c, 0xe9c2a2, 0xd6a47e, 0xdfb08c][i]], hat: 'skull', beard: i % 2, cane: 0 }], x0 + x, Z + z, PI / 2, { pose: 1, ox: x, oz: z, scale: 1.18 })); for (let i = 0; i < 12; i++) A.push(q.add([r.pick(['muslim', 'plain', 'plain', 'parsi', 'goan', 'boy', 'clerk']), i % 3 ? { c: [r.pick(WHITE), r.pick(WHITE), r.pick(WHITE), 0xdfb08c], cane: 0 } : {}], x0 - 2.6 - Math.floor(i / 3) * 1.25, Z - 1.3 + (i % 3) * 1.3 + r.f(-.2, .2), PI / 2, { bx: -2.6 - Math.floor(i / 3) * 1.25 - r.f(0, .3), bz: -1.3 + (i % 3) * 1.3 + r.f(-.2, .2) }));
    S.L.roadblock = [X - 44, X + 34]; const v = .78; q.tick = dt => { const P = S.P, wait = Math.abs(P.z - Z) < 1.6 && P.x > x0 + .5 && P.x < x0 + 3.4; if (!wait) x0 += v * dt; for (const a of B) { q.go(a, x0 + a.ox, Z + a.oz, v * 1.3, dt); a.yaw = dampAngle(a.yaw, PI / 2, 5, dt); } for (const a of A) { q.go(a, x0 + a.bx, Z + a.bz, v * 1.25, dt); } S.bier(x0, Z, B[0]); for (const w of S.L.walkers) if (Math.abs(w.x - x0) < 9 && Math.abs(w.z - Z) < 13 && !(w.stop > 0)) { w.stop = r.f(6, 9); w.gaze = Math.atan2(x0 - w.x, Z - w.z); } if (x0 > X + 34) q.end(); }; q.over = () => S.bier(); return q;
  },
  // the fourteenth: a boat at the steps, one lamp, and people who do not come close
  boat(S) {
    const q = new Scene(S, 'boat'), r = S.r, x = mid(0), D = S.boat(); for (let i = 0; i < 9; i++) { const u = r.f(-3.6, 3.6), z = -3.4 - r.f(0, 3.4); q.add([r.pick(['plain', 'woman', 'merchant', 'clerk', 'muslim', 'parsi']), { cane: 0 }], x + u, z, r.f(-.35, .35), { w: 1 }); } for (const a of q.a) q.solid(a); q.z = 26; q.tick = dt => { q.t += dt; q.z = damp(q.z, 8.4, .32, dt); D.place(x + .2, q.z, PI / 2 + .12, .6, -1.35 + Math.sin(q.t * .8) * .05); S.fx.emit({ k: 2, x: x + 1.6, y: 1.15, z: q.z - .1, s: .55 + Math.sin(q.t * 9) * .04, c: [1.6, .9, .35], l: .05, al: .6 }); for (const a of q.a) q.turn(a, Math.atan2(x - a.x, 8 - a.z), dt, 1); if (S.P.z < -46) q.end(); }; q.over = () => { D.g.visible = false; }; return q;
  },
};
// everything smaller: a few people before somebody's door, and a few more who have stopped to look
const OWN = { 2: 'well', 5: 'crossing', 7: 'clock', 8: 'circus', 10: '*', 11: 'peep', 13: 'natak' }; // these are staged by themselves
function tableau(S, sc) {
  const q = new Scene(S, 'tab' + sc.day + sc.at), r = S.r, s = S.shop(sc.at), A = S.arc, C = [], p = (x, z) => S.w.loc(s, x, z); let k = 0; for (const id of sc.who) {
    if (id === sc.at) { C.push(S.L.keepers[id]); continue; } if (CAST2[id] || S.L.keepers[id]) { const e = A.where && A.where(id); if (e) { C.push(id); continue; } } const x = [-1.5, 1.5, -2.35, 2.35, -.9, .9][k % 6], z = [2.5, 2.6, 3.3, 3.3, 4.6, 4.7][k % 6], at = p(x, z); k++; let a;
    if (S.L.keepers[id] && !S.L.keepers[id].hidden) { a = S.L.actor(id); Object.assign(a, { x: at.x, z: at.z, y: 0, walk: 0, ph: 0, busy: true }); q.a.push(a); S.L.list.push(a); } else a = q.add(CAST2[id] ? CAST2[id].look : [id, {}], at.x, at.z); const f = p(0, x < 0 ? 2.9 : 3.0); a.yaw = a.f = Math.atan2(f.x - a.x + (s.x - f.x) * .35, f.z - a.z + (s.z - f.z) * .35); if (id === 'baban' && sc.day === 6) { a.rig = 'sit'; a.mask -= a.mask % 2; a.y = .1; } q.solid(a); C.push(a);
  }
  for (let n = Math.min(sc.n || 0, 16) - sc.who.length, i = 0; i < n; i++) { const g = lerp(-1.15, 1.15, n > 1 ? i / (n - 1) : .5) + r.f(-.06, .06), R = 3.0 + (i % 2) * .75, at = p(Math.sin(g) * R, 2.4 + Math.cos(g) * R * .62), a = q.add([r.pick(['plain', 'woman', 'clerk', 'muslim', 'merchant', 'boy', 'girl', 'parsi', 'marathi']), {}], at.x, at.z); a.yaw = a.f = Math.atan2(s.x - a.x, s.z - a.z); if (i % 3 === 0) q.solid(a); }
  const who = n => { const c = C[n % Math.max(1, C.length)]; return typeof c === 'string' ? A.actor(c) : c; }; let seen = 0; q.tick = dt => { q.t += dt; const d = Math.hypot(s.front.x - S.P.x, s.front.z - S.P.z); for (const a of q.a) if (a.rig !== 'sit') q.turn(a, a.f + Math.sin(q.t * .5 + a.ph) * .12, dt, 2); if (q.say(dt, sc.lines, who, 9) && !seen) seen = q.t; if (d > 46 || (seen && q.t > seen + 20 && d > 25)) { S.did[q.name] = seen ? 1 : 0; q.end(); } }; q.over = () => { for (const a of C) if (a && a.clone) a.clone.hidden = false; }; return q;
}
// on which day of the story, where you have to be for it to begin, and from what hour
const WHEN = [
  { d: 5, n: 'march', h: 8.2, near: P => here === 'main' && Math.hypot(P.x - mid(), P.z - ROAD.z) < 24 },
  { d: 7, n: 'search', h: 6.8, near: P => Math.abs(P.x - STREETS[here].mid(P.z)) < 4, again: 1 },
  { d: 10, n: 'queue', h: 7.0, near: P => here === 'main' && Math.abs(P.z + 113) < 44, again: 1 },
  { d: 11, n: 'bier', h: 7.4, near: P => here === 'main' && Math.hypot(P.x - mid(), P.z - ROAD.z) < 20 },
  { d: 14, n: 'boat', h: 6.8, near: P => here === 'main' && P.z > -44, again: 1 },
];
export class Stage {
  constructor(ctx) { Object.assign(this, ctx); this.r = rng(1911); this.scene = null; this.done = {}; this.did = {}; this.gap = 0; }
  shop(id) { return this.w.shops[id] || Object.values(this.w.streets).reduce((q, k) => q || k.shops[id], null); }
  get arc() { return this.chat.arc; }
  sfx(n, x, z) { this.snd.at(n, x - this.P.x, z - this.P.z); }
  lines(name, other, flat) { const A = this.arc, n = { march: 'crossing', search: 'clock', queue: 'shroff', boat: 'steps' }[name], S = A && A.scenes && n ? A.scenes({ march: 5, search: 7, queue: 10, boat: 14 }[name]).find(q => q.at === n) : null, L = S && S.lines && S.lines.length ? S.lines : other; return flat && L ? L.map(l => Array.isArray(l) ? l[1] : l) : L; }
  clear() { if (this.scene) this.scene.end(); this.done = {}; this.did = {}; }
  update(dt) {
    if (this.scene) { const q = this.scene, X = mid(); this.L.rbNear = !!this.L.roadblock && here === 'main' && q.a.some(a => Math.abs(a.x - X) < 6 && Math.abs(a.z - ROAD.z) < 4); q.tick(dt); return; } if ((this.gap -= dt) > 0 || !this.arc) return; this.gap = .5; const d = this.arc.day(), s = this.s, D = s.staged && s.staged.d === d ? s.staged : (s.staged = { d });
    for (const w of WHEN) if (w.d === d && s.hour >= w.h && !D[w.n] && w.near(this.P)) { if (!w.again) D[w.n] = 1; this.scene = PLAY[w.n](this); return; }
    if (this.arc.scenes) for (const q of this.arc.scenes()) { const n = 'tab' + q.day + q.at; if (OWN[q.day] === q.at || OWN[q.day] === '*' || this.did[n] || q.place !== here || !q.lines.length) continue; const o = this.shop(q.at); if (!o) continue; const e = Math.hypot(o.front.x - this.P.x, o.front.z - this.P.z); if (e > 21 && e < 44) { this.scene = tableau(this, q); return; } }
  }
  play(name) { this.clear(); this.scene = PLAY[name](this); return this.scene; }
  // things that exist only on their day
  bier(x, z, a) { if (x === undefined) { if (this.B) this.B.g.visible = false; return; } if (!this.B) this.B = new Vehicle(this.w.group, this.w.casters, p => { const w = { l: 'planks', c: 0xa86c3c }; for (const s of [-.42, .42]) p.box(s, 0, 0, .07, .07, 2.9, w); for (let i = 0; i < 6; i++) p.box(0, .02, -1.1 + i * .44, .84, .04, .09, w); p.lathe(0, .06, 0, [[.5, 0], [.46, .16], [.3, .3], [.02, .36]], { l: 'weave', c: 0x2c7a4c, g: .15 }, 14, .74, 2.35); for (let i = 0; i < 7; i++) { const z = -.95 + i * .32, w2 = .4 - Math.abs(i - 3) * .03; p.string([-w2, .14, z], [w2, .14, z], -.26, { l: 'marigold' }, 7, .06); } for (const s of [-1, 1]) p.string([s * .4, .12, -1.1], [s * .4, .12, 1.1], .04, { l: 'marigold' }, 12, .055); }, []); this.w.changed = true; this.B.g.visible = true; this.B.place(x, z, PI / 2, 0, 1.92 * (a.scale || 1.18) * .93 + Math.abs(Math.sin(a.ph)) * .02); }
  boat() { if (!this.D) this.D = new Vehicle(this.w.group, this.w.casters, p => dhow(p, 0x3a2c24, 0xe8dcc0, rng(5)), []); this.w.changed = true; this.D.g.visible = true; return this.D; }
}
