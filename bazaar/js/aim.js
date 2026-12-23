// A tap: what is it that was meant? Somebody, a tram that is standing, a house, or only a place on the ground. And then the walk there.
import { clamp, confine, STREETS } from './util.js';
export class Aim {
  constructor(o) { Object.assign(this, o); this.goal = null; } // P, w, L, trade, wonders, line(), open()
  clear() { this.goal = null; }
  // o where the eye is, d which way it looks through the finger
  tap(o, d) {
    if (d.y > -.05) return; const { P, trade, L } = this, door = z => { set(z.x, z.z); if (this.goal) this.goal.z0 = 1; }, at = y => { const t = (y - o.y) / d.y; return { x: o.x + d.x * t, y, z: o.z + d.z * t }; }, g = at(0), set = (x, z, r = .22, a = null) => { this.goal = Math.hypot(x - P.x, z - P.z) < Math.max(.5, r) && !a ? null : { x, z, r, a, t: 0, best: 1e9, idle: 0 }; };
    if (Math.hypot(g.x - P.x, g.z - P.z) > 110) return; const line = this.line(), on = line && line.on;
    // on the tram: a place in the car, or off it
    if (on) { const q = at(.36 + .5); this.goal = { x: q.x, z: q.z, r: .2, t: 0, best: 1e9, idle: 0 }; return; }
    // somebody. the one who stands before you with an offer comes first
    let best = null, bd = 1; const see = (a, R, f) => { if (!a || a.hidden || a === P) return; const s = a.scale || 1, y = a.y || 0, h = a.rig === 'sit' ? .5 : .85, q = at(y + h * s), e = Math.hypot(q.x - a.x, (q.z - a.z) * .8) / R; if (e < bd) { bd = e; best = f; } };
    if (trade.haggling && trade.home.who) { const a = trade.home.who; see(a, 1.2, () => set(a.x, a.z, .68, a)); if (best) return best(); }
    for (const z of trade.Z) { if (z.k !== 'shut' && z.k !== 'cat' && z.who) see(z.who, 1.1, () => door(z)); const e = Math.hypot(g.x - z.x, g.z - z.z) / (z.k === 'shut' ? .8 : Math.min(1.25, z.R + .1)); if (z.k !== 'cat' && e < bd) { bd = e; best = () => door(z); } }
    for (const id in L.keepers) { const a = L.keepers[id]; if (Math.abs(a.x - g.x) < 6 && Math.abs(a.z - g.z) < 6) see(a, 1.05, () => { const z = this.near(a.x, a.z, 2.8, id); z ? door(z) : set(a.x, a.z, 1.15, a); }); }
    if (best) return best();
    for (const s of this.wonders.all) { const p = s.sit && s.place(); if (p) { const q = at(.5); if (Math.hypot(q.x - p.x, q.z - p.z) < 1.2) return set(p.x, p.z); } }
    // whatever the eye meets first on its way down: a tram that stands, or a house. a house means its door
    const H = [this.w, ...Object.values(this.w.streets)].filter(k => k && k.shops); for (let y = 6; y > .3; y -= .3) {
      const q = at(y); if (line && y < 3.1) for (const c of line.cars) if (!c.parked && c.sp < .4 && c.st !== 'run' && Math.abs(q.x - c.x) < 4.7 && Math.abs(q.z - line.railOf(c)) < 1.15) return set(clamp(q.x, c.x - 2.6, c.x + 2.6), line.railOf(c));
      for (const k of H) for (const id in k.shops) { const s = k.shops[id]; if (!s.front || Math.abs(s.x - q.x) > 11 || Math.abs(s.z - q.z) > 11) continue; const c = Math.cos(s.yaw), n = Math.sin(s.yaw), X = q.x - s.x, Z = q.z - s.z, lx = X * c - Z * n, lz = X * n + Z * c; if (Math.abs(lx) < (s.w || 6) / 2 && lz < .3 && lz > -(s.D || 6)) { const z = this.near(s.front.x, s.front.z, 3.4, id); return z ? door(z) : set(s.front.x, s.front.z); } }
    }
    const q = { x: g.x, z: g.z }; confine(q, this.open()); set(q.x, q.z);
  }
  // the circle that belongs to a door
  near(x, z, R, id) { let b = null, bd = R; for (const q of this.trade.Z) { if (q.k === 'shut' || q.k === 'cat') continue; const e = Math.hypot(q.x - x, q.z - z) - ((q.id || q.b) === id ? 1.5 : 0); if (e < bd) { bd = e; b = q; } } return b; }
  // which way now, and how fast. null when he is there, or cannot get there
  step(dt, blocked) {
    const G = this.goal; if (!G) return null; const { P } = this, line = this.line(), c = line && line.on;
    if (c) { const tz = P.z - P.v; if (G.car !== c) { G.car = c; G.u = G.x - c.x; G.v = G.z - tz; } if (c.sp > .4) { G.u = clamp(G.u, -4.2, 4.2); G.v = clamp(G.v, -1.15, 1.15); } G.x = c.x + G.u; G.z = tz + G.v; } else G.car = null;
    if (G.a) { if (G.a.hidden) return this.goal = null; G.x = G.a.x; G.z = G.a.z; }
    let dx = G.x - P.x, dz = G.z - P.z; const d = Math.hypot(dx, dz); G.t += dt; if (d < G.r || G.idle > 5 || G.t > 70 || blocked && d < (G.z0 ? .55 : 1.1)) return this.goal = null;
    let left = d; if (!c && d > .5) { // the way round people, carts and corners, looked at afresh now and then, because they do not stand still
      G.again = (G.again || 0) - dt; if (!G.way || G.again < 0 || blocked && G.again < 1.1) { G.way = this.way(G); G.again = 1.4; } const W = G.way; while (W.length > 1 && Math.hypot(W[0][0] - P.x, W[0][1] - P.z) < .32) W.shift(); if (W.length) { dx = W[0][0] - P.x; dz = W[0][1] - P.z; left = Math.hypot(dx, dz); for (let i = 1; i < W.length; i++) left += Math.hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); if (W.length === 1 && left < .3) { if (W.whole || !G.z0 && d < 1.6 || (G.fail = (G.fail || 0) + 1) > 6) return this.goal = null; G.again = Math.min(G.again, .4); W.length = 0; dx = G.x - P.x; dz = G.z - P.z; } }
    }
    if (left < G.best - .15) { G.best = left; G.idle = 0; } else { G.idle += dt; if (G.idle > 1.5) G.best = Math.max(G.best, left); } const e = Math.hypot(dx, dz) || 1; return { x: dx / e, y: dz / e, m: clamp((d - G.r * .5) / .8, .35, 1) };
  }
  // from here to there over a net of small squares. ends at the nearest place that can be reached
  way(G) {
    const { P, w, L } = this, C = .4, mx = 7, x0 = Math.min(P.x, G.x) - mx, z0 = Math.min(P.z, G.z) - mx, nx = Math.ceil((Math.abs(P.x - G.x) + 2 * mx) / C), nz = Math.ceil((Math.abs(P.z - G.z) + 2 * mx) / C), N = nx * nz, no = new Uint8Array(N), open = this.open(), q = { x: 0, z: 0 }, line = this.line();
    const ix = x => clamp(Math.round((x - x0) / C), 0, nx - 1), iz = z => clamp(Math.round((z - z0) / C), 0, nz - 1), X = i => x0 + (i % nx) * C, Z = i => z0 + Math.floor(i / nx) * C, s = iz(P.z) * nx + ix(P.x), g = iz(G.z) * nx + ix(G.x);
    const put = (x, z, r) => { const R = Math.min(r + .36, Math.hypot(x - P.x, z - P.z) - .15); if (R <= 0) return; if (x < x0 - R || z < z0 - R || x > x0 + nx * C + R || z > z0 + nz * C + R || Math.hypot(x - G.x, z - G.z) < R && G.a) return; for (let b = iz(z - R); b <= iz(z + R); b++) for (let a = ix(x - R); a <= ix(x + R); a++) if (Math.hypot(x0 + a * C - x, z0 + b * C - z) < R) no[b * nx + a] = 2; };
    for (const o of w.obst) put(o[0], o[1], o[2]); for (const a of L.solid) if (!a.hidden) put(a.x, a.z, .3); if (P.z > -210 && Math.abs(P.x) < 20) { for (const v of L.veh) for (let k = v.len[0]; k <= v.len[1]; k += .7) put(v.x + Math.sin(v.yaw) * k, v.z + Math.cos(v.yaw) * k, .72); put(L.cow.x, L.cow.z, .55); }
    if (line) for (const c of line.cars) if (!c.parked) { const z = line.railOf(c); if (Math.abs(G.x - c.x) < 4.7 && Math.abs(G.z - z) < 1.2) continue; for (let k = -4.4; k < 4.5; k += .8) put(c.x + k, z, 1.05); }
    const free = i => { if (no[i]) return no[i] === 1; q.x = X(i); q.z = Z(i); const a = q.x, b = q.z; confine(q, open); const ok = Math.abs(q.x - a) + Math.abs(q.z - b) < .12; no[i] = ok ? 1 : 2; return ok; }; no[s] = 1;
    const cost = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), hq = [], hk = [], gx = g % nx, gz = Math.floor(g / nx), H = i => { const a = Math.abs(i % nx - gx), b = Math.abs(Math.floor(i / nx) - gz); return Math.max(a, b) + .414 * Math.min(a, b); };
    const add = (i, k) => { let n = hq.length; hq.push(i); hk.push(k); while (n) { const p = (n - 1) >> 1; if (hk[p] <= k) break; hq[n] = hq[p]; hk[n] = hk[p]; n = p; } hq[n] = i; hk[n] = k; }, take = () => { const r = hq[0], i = hq.pop(), k = hk.pop(), m = hq.length; if (m) { let n = 0; for (;;) { let c = 2 * n + 1; if (c >= m) break; if (c + 1 < m && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hq[n] = hq[c]; hk[n] = hk[c]; n = c; } hq[n] = i; hk[n] = k; } return r; };
    cost[s] = 0; add(s, H(s)); let end = s, eh = H(s), done = new Uint8Array(N), n = 0; while (hq.length && n++ < 26000) { const i = take(); if (done[i]) continue; done[i] = 1; const h = H(i); if (h < eh) { eh = h; end = i; } if (i === g) break; const a = i % nx, b = Math.floor(i / nx); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if (!u && !v || a + u < 0 || b + v < 0 || a + u >= nx || b + v >= nz) continue; const j = i + v * nx + u; if (done[j] || !free(j) || u && v && (!free(i + u) || !free(i + v * nx))) continue; const k = cost[i] + (u && v ? 1.414 : 1); if (k < cost[j]) { cost[j] = k; from[j] = i; add(j, k + H(j)); } } }
    // and then only the corners of it
    const A = []; for (let i = end; i >= 0; i = from[i]) A.push(i); A.reverse(); const see = (i, j) => { const a = X(i), b = Z(i), c = X(j) - a, d = Z(j) - b, m = Math.ceil(Math.hypot(c, d) / .2); for (let k = 1; k < m; k++) if (!free(iz(b + d * k / m) * nx + ix(a + c * k / m))) return false; return true; };
    const W = []; let k = 0; while (k < A.length - 1) { let j = Math.min(A.length - 1, k + 90); while (j > k + 1 && !see(A[k], A[j])) j = j - k > 12 ? j - 4 : j - 1; W.push([X(A[j]), Z(A[j])]); k = j; } if (end === g) { if (W.length) W[W.length - 1] = [G.x, G.z]; else W.push([G.x, G.z]); W.whole = 1; } return W;
  }
}
