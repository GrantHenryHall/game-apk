// The day, as colour. Every hour has its own light, haze, shadow hue and grade.
import * as THREE from '../vendor/three.module.min.js';
import { U } from './shaders.js';
import { hexLin, lerp, clamp, smooth, PI } from './util.js';

// t = hour. sun/sky/gnd/fog colours are display hex; k-values are intensities.
const KEYS = [ // clear air, clean light. The hour changes the mood; it never fogs the glass.
  { t: 4.8, sun: 0xa8c4f0, sk: .62, sky: 0x5a7cc8, ak: .74, gnd: 0x5a4a78, fog: 0x6a78b4, fs: 0x8a88c0, fd: .006, rim: 0xa0b8ff, bloom: .45, soft: .08, exp: 1.14, sh: 0x040814, hi: 0xf8f4ff, sat: 1.12, con: .30, blk: .004, lamp: 1, leak: [0, 0, 0, 0], mi: 0.3 },
  { t: 5.8, sun: 0xfff4e4, sk: 2.85, sky: 0x9cb4e0, ak: .56, gnd: 0xc4b098, fog: 0xe2eaf2, fs: 0xfffaf0, fd: .0200, rim: 0xf4f8ff, exp: 0.92, bloom: .22, soft: .0, sh: 0x060b18, hi: 0xffffff, sat: 1.24, con: .92, blk: .030, lamp: 0, leak: [0, 0, 0, 0], mi: .62 },
  { t: 7.0, sun: 0xfff6e8, sk: 3.00, sky: 0x9cb6e2, ak: .56, gnd: 0xc6b49c, fog: 0xe4ecf4, fs: 0xfffcf4, fd: .0180, rim: 0xffffff, exp: 0.88, bloom: .22, soft: .0, sh: 0x060b18, hi: 0xffffff, sat: 1.24, con: .92, blk: .030, lamp: 0, leak: [0, 0, 0, 0], mi: .58 },
  { t: 9.5, sun: 0xfffaf2, sk: 3.10, sky: 0xa2bae2, ak: .56, gnd: 0xc8b8a0, fog: 0xe8eff4, fs: 0xfffefa, fd: .0110, rim: 0xffffff, exp: 0.7, bloom: .22, soft: .0, sh: 0x060b18, hi: 0xffffff, sat: 1.24, con: .92, blk: .030, lamp: 0, leak: [0, 0, 0, 0], mi: .28 },
  { t: 12.5, sun: 0xffffff, sk: 3.15, sky: 0xa6bee2, ak: .58, gnd: 0xc8baa4, fog: 0xe8f0f4, fs: 0xffffff, fd: .0075, rim: 0xffffff, exp: 0.66, bloom: .22, soft: .0, sh: 0x060b18, hi: 0xffffff, sat: 1.24, con: .92, blk: .030, lamp: 0, leak: [0, 0, 0, 0], mi: .06 },
  { t: 15.5, sun: 0xfffaf0, sk: 3.10, sky: 0xa0b8e0, ak: .56, gnd: 0xc6b6a0, fog: 0xe6eef4, fs: 0xfffdf6, fd: .0080, rim: 0xffffff, exp: 0.68, bloom: .22, soft: .0, sh: 0x060b18, hi: 0xffffff, sat: 1.24, con: .92, blk: .030, lamp: 0, leak: [0, 0, 0, 0], mi: .08 },
  { t: 17.4, sun: 0xfffaf0, sk: 3.10, sky: 0xa0b8e0, ak: .56, gnd: 0xc6b6a0, fog: 0xe6eef4, fs: 0xfffdf6, fd: .0080, rim: 0xffffff, exp: 0.68, bloom: .22, soft: .0, sh: 0x060b18, hi: 0xffffff, sat: 1.24, con: .92, blk: .030, lamp: 0, leak: [0, 0, 0, 0], mi: .08 },
  { t: 18.6, sun: 0xff9c6c, sk: 1.10, sky: 0x9498d6, ak: .92, gnd: 0x946a88, fog: 0xd8a8b8, fs: 0xffc4a4, fd: 0.012, rim: 0xffc0b8, bloom: .40, soft: .08, exp: 1.08, sh: 0x040614, hi: 0xfff6ec, sat: 1.14, con: .30, blk: .006, lamp: .75, leak: [0, 0, 0, 0], mi: 0.25 },
  { t: 19.6, sun: 0x9cb0f0, sk: .66, sky: 0x5c74c8, ak: .82, gnd: 0x584a80, fog: 0x5a64a8, fs: 0x8478b8, fd: 0.012, rim: 0xa0b0ff, bloom: .50, soft: .08, exp: 1.16, sh: 0x040814, hi: 0xfff8ec, sat: 1.12, con: .28, blk: .004, lamp: 1, leak: [0, 0, 0, 0], mi: 0.25 },
  { t: 22, sun: 0x9cc0f4, sk: .72, sky: 0x4468b4, ak: .78, gnd: 0x3a3c70, fog: 0x3c5890, fs: 0x5a7cb4, fd: 0.012, rim: 0x98c4ff, bloom: .52, soft: .08, exp: 1.18, sh: 0x040814, hi: 0xfff8ec, sat: 1.12, con: .30, blk: .004, lamp: 1, leak: [0, 0, 0, 0], mi: 0.25 },
  { t: 28.8 },
];
KEYS[KEYS.length - 1] = { ...KEYS[0], t: 28.8 };
const C = (out, a, b, t, k = 1) => { const A = hexLin(a), B = hexLin(b); out.setRGB(lerp(A[0], B[0], t) * k, lerp(A[1], B[1], t) * k, lerp(A[2], B[2], t) * k); };
export const now = { lamp: 0, night: 0, hour: 7, flash: 0 };
let S = {}; export function setSky(sky) { S = sky; U.uWind.value = sky.wind === undefined ? 1 : sky.wind; U.uCloud.value = sky.cloud || .10; }
// what this day does to a value: leaves it, or sets it, or runs it from one to another
const over = (o, n, u, v) => { const x = o[n]; return x === undefined ? v : Array.isArray(x) ? lerp(x[0], x[1], u) : x; };
const pair = x => Array.isArray(x) ? x : [x, x];

export function setHour(h, post, rain = 0) {
  const o = S.o || {}, u = clamp((h - 6.95) / 2.95); if (S.at) h = lerp(S.at[0], S.at[1], u); now.hour = h; let H = h; if (H < 4.8) H += 24;
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= H) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth(a.t, b.t, H), k = n => over(o, n, u, lerp(a[n], b[n], t)), g = post.g, cc = (out, n, t, k) => { if (o[n] !== undefined) { const [p, q] = pair(o[n]); C(out, p, q, u, k); } else C(out, a[n], b[n], t, k); };
  const dim = 1 - rain * .72;
  cc(U.uSunCol.value, 'sun', t, k('sk') * dim); cc(U.uSky.value, 'sky', t, k('ak') * (1 + rain * .25)); cc(U.uGnd.value, 'gnd', t, k('ak') * .72);
  cc(U.uFog.value, 'fog', t, .92); cc(U.uFogSun.value, 'fs', t, 1.12); C(U.uRim.value, a.rim, b.rim, t, k('ak') * .9);
  if (rain) { const f = U.uFog.value, l = (f.r + f.g + f.b) / 3; f.setRGB(lerp(f.r, l * .50, rain * .8), lerp(f.g, l * .72, rain * .8), lerp(f.b, l * .84, rain * .8)); U.uFogSun.value.lerp(f, rain * .8); }
  U.uFogDen.value = k('fd') * (1 + rain * .5); U.uMist.value = Math.max(k('mi'), rain * .5);
  now.lamp = Math.max(k('lamp'), rain * .45); now.night = S.at ? 1 : 0; U.uLampK.value = now.lamp; U.uNight.value = now.lamp; U.uFall.value = rain; U.uWet.value = Math.max(rain, S.ground ? S.ground * Math.min(1, u * .4 + .75) : 0);
  g.uBloom.value = k('bloom'); g.uSoft.value = k('soft'); g.uExposure.value = k('exp') * (1 + rain * .12); g.uSat.value = k('sat'); g.uContrast.value = k('con'); g.uBlack.value = k('blk');
  cc(g.uShadowTint.value, 'sh', t, 1.4); const hi = o.hi !== undefined ? hexSrgb(o.hi, o.hi, 0) : hexSrgb(a.hi, b.hi, t); g.uHiTint.value.setRGB(...hi);
  const lk = o.leak || a.leak.map((v, n) => lerp(v, b.leak[n], t)); g.uLeak.value.set(lk[0], lk[1], lk[2], lk[3] * (1 - rain * .7));
  // the sun crosses from the north-east, overhead, to the north-west; at night the moon takes the same road
  const day = H > 5.2 && H < 19.1, d = day ? clamp((H - 5.2) / 13.9) : ((H < 5.2 ? H + 24 : H) - 19.1) / 10.1;
  const az = lerp(1.02, -1.02, d), el = o.el ? lerp(o.el[0], o.el[1], u) : day ? .50 + Math.sin(d * PI) * .78 : .72 + Math.sin(d * PI) * .35, z = Math.sin(d * PI);
  const x = Math.sin(az) * Math.cos(el), y = Math.sin(el), zz = -Math.cos(az) * Math.cos(el) + z * (day ? .62 : 0);
  U.uSun.value.set(x, y, zz).normalize(); g.uLeakPos.value.set(clamp(.5 + x * 1.2, 0, 1), 1.02);
  g.uHeat.value = S.heat || 0; const V = S.veil; if (V) g.uVeil.value.set(V[0], V[1], V[2], V[3]); else g.uVeil.value.w = 0; g.uVeilV.value = S.veilV || 0;
  // lightning: for an instant the whole street belongs to it, and the shadows fall the other way
  const f = now.flash; if (f > .01) { U.uSun.value.set(now.fx, .8, now.fz).normalize(); U.uSunCol.value.setRGB(3.4 * f + .3, 3.9 * f + .3, 5.2 * f + .4); U.uSky.value.r += f * .5; U.uSky.value.g += f * .62; U.uSky.value.b += f * .95; U.uFog.value.lerp(WHITE, f * .5); U.uFogSun.value.lerp(WHITE, f * .5); }
}
const WHITE = new THREE.Color(.82, .90, 1.1);
const hexSrgb = (a, b, t) => [16, 8, 0].map(s => lerp((a >> s & 255) / 255, (b >> s & 255) / 255, t));
