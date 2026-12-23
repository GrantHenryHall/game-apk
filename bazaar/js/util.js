// Small shared helpers.
export const PI = Math.PI, TAU = PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export function dampAngle(a, b, k, dt) {
  let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU;
  return a + d * (1 - Math.exp(-k * dt));
}
export function rng(seed) {
  let s = seed >>> 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.f = (a, b) => a + (b - a) * r();
  r.i = (a, b) => Math.floor(a + (b - a + 1) * r());
  r.pick = a => a[Math.floor(r() * a.length)];
  r.chance = p => r() < p;
  r.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
export const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
export const hexLin = h => hex(h).map(lin);
export const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return (Math.round(lerp(A[0], B[0], t) * 255) << 16) | (Math.round(lerp(A[1], B[1], t) * 255) << 8) | Math.round(lerp(A[2], B[2], t) * 255); };
export const css = (h, a = 1) => `rgba(${h >> 16 & 255},${h >> 8 & 255},${h & 255},${a})`;

// The street is one long lane. South is the harbour (z = 0), north is the gate (z = -LEN).
// It wanders, the way old streets do.
export const LEN = 198;
export const HALF = 4.25;    // facade line
export const WALK = 2.7;    // where a person can walk
export const wide = z => WALK + 1.8 * smooth(-8.2, -5.2, z); // and further to either side, down at the water
export const CROSS = [-84, -93.5]; // the tram crossing
// Three streets, and the tram road that runs through all of them. `mid` is where the middle of a street is, `lim` how far to
// either side of it a person can go, z0 and z1 its near and far ends, `rows` the same line once more for the shader of the ground.
export const STREETS = {
  main: { id: 'main', mid: z => 3.0 * Math.sin(z * 0.037 + 0.4) + 1.3 * Math.sin(z * 0.081 + 1.0) - 2.2, lim: wide, z0: 3.1, z1: -LEN + 3.2, vista: 1 },
  third: { id: 'third', mid: z => 62 + 2.2 * Math.sin(z * 0.043 + 1.9) + 0.9 * Math.sin(z * 0.097 + 0.3), lim: () => WALK, z0: -22, z1: -176, glsl: '62.+2.2*sin(q.y*.043+1.9)+.9*sin(q.y*.097+.3)' },
  second: { id: 'second', mid: z => -170 + 2.6 * Math.sin(z * 0.034 + 0.8) + 1.0 * Math.sin(z * 0.075 + 2.0), lim: () => WALK, z0: -20, z1: -172, glsl: '-170.+2.6*sin(q.y*.034+.8)+1.*sin(q.y*.075+2.)' },
};
export const ROAD = { z: (CROSS[0] + CROSS[1]) / 2, w: 3.7, x0: -178, x1: 70, track: 1.5, gauge: .72 }; // z of its middle, half its width, its two ends; trams going left run on z + track, to the right on z - track
// the street somebody is on just now. cx and slope always speak of that one
export let here = 'main', cx = STREETS.main.mid; const slopeOf = m => z => (m(z + 0.1) - m(z - 0.1)) / 0.2; for (const k in STREETS) STREETS[k].slope = slopeOf(STREETS[k].mid);
export let slope = STREETS.main.slope;
export function setStreet(id) { here = id; cx = STREETS[id].mid; slope = STREETS[id].slope; return id; }
export const within = (id, fn) => { const k = here; setStreet(id); try { return fn(); } finally { setStreet(k); } }; // speak of another street for the length of one call
export const nearest = (x, z) => { let b = 'main', d = 1e9; for (const k in STREETS) { const q = Math.abs(x - STREETS[k].mid(z)); if (q < d) { d = q; b = k; } } return b; };
export const onRoad = (x, z) => Math.abs(z - ROAD.z) <= ROAD.w + .01;
// keep somebody to the streets and the road. `open` says how far the road goes for now: [x0, x1]
export function confine(P, open = [ROAD.x0, ROAD.x1]) {
  let bx = P.x, bz = P.z, bd = 1e9; const tryIt = (x, z) => { const d = Math.hypot(x - P.x, z - P.z); if (d < bd) { bd = d; bx = x; bz = z; } };
  for (const k in STREETS) { const S = STREETS[k]; if (Math.abs(P.x - S.mid(P.z)) > 26) continue; const z = clamp(P.z, S.z1, S.z0), m = S.mid(z), l = S.lim(z, P.x) * Math.hypot(1, S.slope(z)); tryIt(clamp(P.x, m - l, m + l), z); }
  tryIt(clamp(P.x, open[0], open[1]), clamp(P.z, ROAD.z - ROAD.w, ROAD.z + ROAD.w)); P.x = bx; P.z = bz;
}

export const LEAN = 0.42;       // every facade leans back by this much per metre, so that from above you see its face
