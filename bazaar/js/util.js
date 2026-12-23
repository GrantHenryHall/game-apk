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
export const cx = z => 3.0 * Math.sin(z * 0.037 + 0.4) + 1.3 * Math.sin(z * 0.081 + 1.0) - 2.2;
export const slope = z => (cx(z + 0.1) - cx(z - 0.1)) / 0.2;

export const LEAN = 0.42;       // every facade leans back by this much per metre, so that from above you see its face
