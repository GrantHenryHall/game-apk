// The day, as colour. Every hour has its own light, haze, shadow hue and grade.
import * as THREE from '../vendor/three.module.min.js';
import { U } from './shaders.js';
import { hexLin, lerp, clamp, smooth, PI } from './util.js';

// t = hour. sun/sky/gnd/fog colours are display hex; k-values are intensities.
const KEYS = [ // clear air, clean light. The hour changes the mood; it never fogs the glass.
  { t: 4.8, sun: 0xa8c4f0, sk: .62, sky: 0x5a7cc8, ak: .74, gnd: 0x5a4a78, fog: 0x6a78b4, fs: 0x8a88c0, fd: .006, rim: 0xa0b8ff, bloom: .45, soft: .08, exp: 1.14, sh: 0x040814, hi: 0xf8f4ff, sat: 1.12, con: .30, blk: .004, lamp: 1, leak: [0, 0, 0, 0] },
  { t: 5.8, sun: 0xffd2b4, sk: 1.45, sky: 0xa4b8e6, ak: .92, gnd: 0xa88890, fog: 0xe8d4d8, fs: 0xffe0cc, fd: .0125, rim: 0xffe0d8, bloom: .28, soft: .05, exp: 1.06, sh: 0x02040c, hi: 0xfffaf4, sat: 1.12, con: .30, blk: .006, lamp: .35, leak: [0, 0, 0, 0] },
  { t: 7.0, sun: 0xffe8c4, sk: 1.95, sky: 0x9cc6ec, ak: 1.0, gnd: 0xc0a48c, fog: 0xdcecf4, fs: 0xfff2dc, fd: .0105, rim: 0xfff4e0, bloom: .20, soft: .03, exp: 1.0, sh: 0x000308, hi: 0xfffdf8, sat: 1.14, con: .34, blk: .010, lamp: 0, leak: [0, 0, 0, 0] },
  { t: 9.5, sun: 0xfff2da, sk: 2.10, sky: 0x9cccf0, ak: 1.02, gnd: 0xc8ac90, fog: 0xdceff6, fs: 0xfff8e8, fd: .0055, rim: 0xffffff, bloom: .18, soft: .02, exp: .98, sh: 0x000308, hi: 0xffffff, sat: 1.15, con: .36, blk: .012, lamp: 0, leak: [0, 0, 0, 0] },
  { t: 12.5, sun: 0xfff9ec, sk: 2.10, sky: 0xa4d2f2, ak: 1.04, gnd: 0xccb094, fog: 0xe0f2f8, fs: 0xffffff, fd: .004, rim: 0xffffff, bloom: .18, soft: .02, exp: .96, sh: 0x000308, hi: 0xffffff, sat: 1.14, con: .36, blk: .012, lamp: 0, leak: [0, 0, 0, 0] },
  { t: 15.5, sun: 0xffeccc, sk: 2.05, sky: 0x9cc8ec, ak: 1.0, gnd: 0xc6a688, fog: 0xe2ecf0, fs: 0xfff4dc, fd: .004, rim: 0xfff6e8, bloom: .20, soft: .03, exp: .98, sh: 0x000308, hi: 0xfffdf6, sat: 1.15, con: .36, blk: .012, lamp: 0, leak: [0, 0, 0, 0] },
  { t: 17.4, sun: 0xffd6a0, sk: 1.85, sky: 0xa0b8e6, ak: .98, gnd: 0xb8907c, fog: 0xf2dcc8, fs: 0xffe6c0, fd: .005, rim: 0xffe4c4, bloom: .26, soft: .05, exp: 1.0, sh: 0x02040c, hi: 0xfffaf0, sat: 1.15, con: .34, blk: .010, lamp: .10, leak: [0, 0, 0, 0] },
  { t: 18.6, sun: 0xffb08c, sk: 1.10, sky: 0x9498d6, ak: .92, gnd: 0x946a88, fog: 0xd8a8b8, fs: 0xffc4a4, fd: .006, rim: 0xffc0b8, bloom: .40, soft: .08, exp: 1.08, sh: 0x040614, hi: 0xfff6ec, sat: 1.14, con: .30, blk: .006, lamp: .75, leak: [0, 0, 0, 0] },
  { t: 19.6, sun: 0x9cb0f0, sk: .66, sky: 0x5c74c8, ak: .82, gnd: 0x584a80, fog: 0x5a64a8, fs: 0x8478b8, fd: .006, rim: 0xa0b0ff, bloom: .50, soft: .08, exp: 1.16, sh: 0x040814, hi: 0xfff8ec, sat: 1.12, con: .28, blk: .004, lamp: 1, leak: [0, 0, 0, 0] },
  { t: 22, sun: 0x9cc0f4, sk: .72, sky: 0x4468b4, ak: .78, gnd: 0x3a3c70, fog: 0x3c5890, fs: 0x5a7cb4, fd: .006, rim: 0x98c4ff, bloom: .52, soft: .08, exp: 1.18, sh: 0x040814, hi: 0xfff8ec, sat: 1.12, con: .30, blk: .004, lamp: 1, leak: [0, 0, 0, 0] },
  { t: 28.8 },
];
KEYS[KEYS.length - 1] = { ...KEYS[0], t: 28.8 };
const C = (out, a, b, t, k = 1) => { const A = hexLin(a), B = hexLin(b); out.setRGB(lerp(A[0], B[0], t) * k, lerp(A[1], B[1], t) * k, lerp(A[2], B[2], t) * k); };
export const now = { lamp: 0, night: 0, hour: 7 };

export function setHour(h, post, rain = 0) {
  now.hour = h; let H = h; if (H < 4.8) H += 24;
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= H) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth(a.t, b.t, H), k = n => lerp(a[n], b[n], t), g = post.g;
  const dim = 1 - rain * .72;
  C(U.uSunCol.value, a.sun, b.sun, t, k('sk') * dim); C(U.uSky.value, a.sky, b.sky, t, k('ak') * (1 + rain * .25)); C(U.uGnd.value, a.gnd, b.gnd, t, k('ak') * .72);
  C(U.uFog.value, a.fog, b.fog, t, .92); C(U.uFogSun.value, a.fs, b.fs, t, 1.12); C(U.uRim.value, a.rim, b.rim, t, k('ak') * .9);
  if (rain) { const f = U.uFog.value, l = (f.r + f.g + f.b) / 3; f.setRGB(lerp(f.r, l * .50, rain * .8), lerp(f.g, l * .72, rain * .8), lerp(f.b, l * .84, rain * .8)); U.uFogSun.value.lerp(f, rain * .8); }
  U.uFogDen.value = k('fd') * (1 + rain * .5);
  now.lamp = Math.max(k('lamp'), rain * .45); now.night = now.lamp; U.uLampK.value = now.lamp; U.uNight.value = now.lamp; U.uWet.value = rain;
  g.uBloom.value = k('bloom'); g.uSoft.value = k('soft'); g.uExposure.value = k('exp') * (1 + rain * .12); g.uSat.value = k('sat'); g.uContrast.value = k('con'); g.uBlack.value = k('blk');
  C(g.uShadowTint.value, a.sh, b.sh, t, 1.4); const hi = hexSrgb(a.hi, b.hi, t); g.uHiTint.value.setRGB(...hi);
  const lk = a.leak.map((v, n) => lerp(v, b.leak[n], t)); g.uLeak.value.set(lk[0], lk[1], lk[2], lk[3] * (1 - rain * .7));
  // the sun crosses from the north-east, overhead, to the north-west; at night the moon takes the same road
  const day = H > 5.2 && H < 19.1, d = day ? clamp((H - 5.2) / 13.9) : ((H < 5.2 ? H + 24 : H) - 19.1) / 10.1;
  const az = lerp(1.02, -1.02, d), el = day ? .50 + Math.sin(d * PI) * .78 : .72 + Math.sin(d * PI) * .35, z = Math.sin(d * PI);
  const x = Math.sin(az) * Math.cos(el), y = Math.sin(el), zz = -Math.cos(az) * Math.cos(el) + z * (day ? .62 : 0);
  U.uSun.value.set(x, y, zz).normalize(); g.uLeakPos.value.set(clamp(.5 + x * 1.2, 0, 1), 1.02);
}
const hexSrgb = (a, b, t) => [16, 8, 0].map(s => lerp((a >> s & 255) / 255, (b >> s & 255) / 255, t));
