// What each shop sounds like when you come near its door. One at a time, seldom, and never louder than somebody talking.
import { rng, clamp } from './util.js';
const r = rng(61), P = Math.pow, C = 277.18;
// small tools: S is the Sound, o where the sound goes, t when
const wood = (S, o, t, f, g = .1) => { S.tone(t, f, .07, g, 'triangle', o, .002, f * .7); S.hiss(t, .025, f * 4, 1.2, g * .6, 'bandpass', o); };
const metal = (S, o, t, f, d, g) => { for (const [k, a] of [[1, 1], [2.32, .5], [3.85, .3], [5.9, .14]]) if (f * k < 13000) S.tone(t, f * k, d / Math.sqrt(k), g * a, 'sine', o, .002); };
const reed = (S, o, t, s, d, g, off = 0) => { const f = C * P(2, s / 12); for (const [k, a, w] of [[1, 1, off], [2, .45, -off * .6], [.5, .35, .4]]) { const q = S.tone(t, f * k + w, d + .12, g * a, 'sawtooth', o, .06); q.detune && q.detune.setValueAtTime(3, t); } };
const tap = (S, o, t, n, v = .1, rt = 1) => { const b = S.band && S.band.k.tb[n]; b && S.play(b, t, rt, v, o); };
const string = (S, o, t, s, g) => { const N = S.band && S.band.k.sitar; if (!N) return; let b = N[0]; for (const q of N) if (Math.abs(q[0] - s) < Math.abs(b[0] - s)) b = q; S.play(b[1], t, P(2, (s - b[0]) / 12), g, o); };
const scale = S => S.band && S.band.sc || [0, 2, 5, 7, 9];
const phrase = (S, n) => { const q = scale(S); let i = r.i(2, q.length); return Array.from({ length: n }, (_, k) => { i = clamp(i + r.pick([-1, -1, 1, 1, 2, -2]), 0, q.length + 2); return k === n - 1 ? 0 : q[i % q.length] + 12 * Math.floor(i / q.length); }); };
const creak = (S, o, t, f, f2, d, g) => { S.tone(t, f, d, g, 'sawtooth', o, d * .3, f2); S.hiss(t, d, f * 5, 5, g * 1.4, 'bandpass', o); };
const coo = (S, o, t, f, g) => { S.tone(t, f, .16, g * .7, 'sine', o, .04, f * 1.1); for (let i = 0; i < 9; i++) S.tone(t + .2 + i * .038, f * (1.12 - i * .012), .045, g * (1 - i * .06), 'sine', o, .008); };
const flute = (S, o, t, s, d, g) => { const f = C * 2 * P(2, s / 12), q = S.tone(t, f, d, g, 'sine', o, .07); S.tone(t, f * 2, d, g * .12, 'triangle', o, .07); S.hiss(t, d, f * 2, 6, g * .2, 'bandpass', o); return q; };

export const EARS = {
  // ---- the street of the merchants
  clock: (S, o, t) => { for (let i = 0; i < 9; i++) wood(S, o, t + i * .5, i % 2 ? 1500 : 1900, .03); for (let i = 0; i < 6; i++) wood(S, o, t + .13 + i * .61, 2300, .02); }, // two clocks that do not agree
  shroff: (S, o, t) => { for (let i = 0; i < 9; i++) metal(S, o, t + i * .17 + r() * .03, r.f(2500, 2700), .16, .018); metal(S, o, t + 1.9, 1700, .1, .02); }, // eight good ones, and one that is not
  hakim: (S, o, t) => { for (let i = 0; i < 6; i++) { metal(S, o, t + i * .42, 820, .3, .03); S.hiss(t + i * .42 + .14, .2, 1400, 1.5, .03, 'bandpass', o); } },
  press: (S, o, t) => { for (let i = 0; i < 4; i++) { wood(S, o, t + i * .9, 210, .16); S.hiss(t + i * .9 + .3, .22, 2600, .8, .03, 'bandpass', o); wood(S, o, t + i * .9 + .56, 330, .1); } },
  tailor: (S, o, t) => { for (let b = 0; b < 2; b++) for (let i = 0; i < 16; i++) wood(S, o, t + b * 1.7 + i * .075, 900, .028); },
  music: (S, o, t) => { [0, 0, 7, 7].forEach((s, i) => string(S, o, t + i * .62, s + (i % 2 ? 0 : -.35), .1)); string(S, o, t + 2.6, 12, .12); }, // flat, and then right
  bangle: (S, o, t) => { for (let i = 0; i < 12; i++) metal(S, o, t + i * i * .012 + r() * .05, r.f(3200, 4400), .12, .010); },
  pots: (S, o, t) => { for (let i = 0; i < 3; i++) S.tone(t + i * .5, [420, 440, 395][i], .22, .06, 'sine', o, .002); S.hiss(t + 1.7, 1.2, 380, 3, .05, 'bandpass', o); },
  brass: (S, o, t) => { for (let i = 0; i < 5; i++) metal(S, o, t + i * .3, i % 2 ? 1180 : 1260, .35, .035); },
  soda: (S, o, t) => { wood(S, o, t, 1300, .06); S.hiss(t + .04, .9, 5200, .7, .06, 'highpass', o); for (let i = 0; i < 8; i++) S.tone(t + .5 + i * .07, r.f(900, 1700), .05, .012, 'sine', o, .005, 2100); },
  shoes: (S, o, t) => { for (let i = 0; i < 5; i++) wood(S, o, t + i * .27, 520, .08); }, sandal: (S, o, t) => { for (let i = 0; i < 4; i++) { S.hiss(t + i * .5, .3, 1900, 2, .05, 'bandpass', o); } wood(S, o, t + 2.1, 700, .07); },
  grain: (S, o, t) => S.hiss(t, 1.5, 3600, .8, .045, 'bandpass', o), dye: (S, o, t) => { for (let i = 0; i < 3; i++) S.hiss(t + i * .8, .5, 800, 1, .07, 'bandpass', o); }, lamps: (S, o, t) => { for (let i = 0; i < 8; i++) metal(S, o, t + i * .11 + r() * .09, r.f(2600, 5200), .5, .006); },
  toys: (S, o, t) => { for (let i = 0; i < 10; i++) S.tone(t + i * .14, 700 + (i % 3) * 130, .05, .02, 'square', o, .003); }, books: (S, o, t) => { for (let i = 0; i < 3; i++) S.hiss(t + i * .7, .3, 3200, .7, .035, 'bandpass', o); },
  // ---- the street of the players
  natak: (S, o, t) => { let x = t; for (const s of phrase(S, 9)) { const d = r.pick([.26, .26, .5]); reed(S, o, x, s, d, .016, .7); tap(S, o, x, r.pick(['na', 'ge', 'na']), .07); x += d; } for (let i = 0; i < 14; i++) metal(S, o, t + i * .19 + r() * .03, r.f(3300, 3700), .08, .006); }, // the singer practices, and somebody's anklets with her
  edward: (S, o, t) => { for (let i = 0; i < 46; i++) S.hiss(t + i * .058, .03, i % 4 ? 1700 : 1100, 2, .035, 'bandpass', o); },
  hoarding: (S, o, t) => { for (let i = 0; i < 5; i++) S.hiss(t + i * .55, .42, i % 2 ? 1500 : 2100, 1.4, .045, 'bandpass', o); },
  costume: (S, o, t) => { for (let b = 0; b < 3; b++) for (let i = 0; i < 12; i++) wood(S, o, t + b * 1.15 + i * .07, 700, .026); for (let i = 0; i < 9; i++) metal(S, o, t + 3.4 + i * .05, r.f(3600, 5200), .1, .007); },
  tache: (S, o, t) => { for (let i = 0; i < 8; i++) { const x = t + (i + Math.floor(i / 3)) * .19; S.hiss(x, .05, 5600, 3, .05, 'bandpass', o); metal(S, o, x + .03, 4100, .05, .008); } },
  magic: (S, o, t) => { [0, 4, 7, 11, 14, 16].forEach((s, i) => S.tone(t + i * .07, C * 4 * P(2, s / 12), .9, .012, 'sine', o, .003)); for (let i = 0; i < 12; i++) S.hiss(t + .7 + i * .05, .06, r.f(700, 1500), 1.2, .06, 'bandpass', o); },
  rockets: (S, o, t) => { const b = S.hiss(t, 1.3, 1600, 1.4, .05, 'bandpass', o); b.frequency.linearRampToValueAtTime(5200, t + 1.1); S.hiss(t + 1.5, .12, 900, .7, .22, 'bandpass', o); for (let i = 0; i < 9; i++) S.hiss(t + 1.62 + r() * .6, .04, r.f(3000, 6000), 2, .035, 'bandpass', o); },
  drums: (S, o, t) => ['na', 'na', '', 'na', 'ge', '', 'ge', 'na', 'ge', 'na', 'na', 'ge', 'na', 'na', '', 'ge'].forEach((b, i) => b && tap(S, o, t + i * .13, b, i > 9 ? .2 : .13, 1 + (i < 4 ? .03 : 0))),
  circus: (S, o, t) => { for (let i = 0; i < 26; i++) tap(S, o, t + i * .055, 'na', .02 + i * .004, .6); S.hiss(t + 1.5, 1.4, 6200, .5, .10, 'highpass', o); S.tone(t + 1.5, 82, .3, .16, 'sine', o, .003, 50); },
  akhara: (S, o, t) => { for (let i = 0; i < 4; i++) { S.hiss(t + i * .95, .4, 420, 1.2, .07, 'bandpass', o); S.tone(t + i * .95 + .42, 74, .22, .2, 'sine', o, .003, 46); } },
  bakery: (S, o, t) => { for (let i = 0; i < 4; i++) { S.tone(t + i * .5, 130, .12, .13, 'sine', o, .002, 70); S.hiss(t + i * .5, .08, 700, .8, .09, 'bandpass', o); } metal(S, o, t + 2.4, 240, .7, .05); },
  harmonium: (S, o, t) => { for (let i = 0; i < 3; i++) reed(S, o, t + i * 1.05, 7, .8, .022, [5.2, 3.1, 1.4][i]); reed(S, o, t + 3.4, 7, 1.5, .022, 0); }, // the one that he cannot bear, a little less wrong each time
  teeth: (S, o, t) => { for (let i = 0; i < 2; i++) { const q = S.tone(t + i * 1.3, 1500, 1, .009, 'sawtooth', o, .2, 2300); S.hiss(t + i * 1.3, 1, 4300, 6, .03, 'bandpass', o); } metal(S, o, t + 2.9, 2900, .4, .03); },
  peep: (S, o, t) => { for (let i = 0; i < 5; i++) metal(S, o, t + i * .2, 1750, .5, .022); for (let i = 0; i < 12; i++) wood(S, o, t + 1.2 + i * .13, 1200, .025); },
  // ---- the street of the well
  well: (S, o, t) => { for (let i = 0; i < 5; i++) creak(S, o, t + i * .55, 560 + i * 26, 690 + i * 26, .34, .008); S.hiss(t + 3.1, .5, 1500, .7, .09, 'bandpass', o); for (let i = 0; i < 6; i++) S.tone(t + 3.4 + i * i * .06, r.f(900, 1500), .12, .02, 'sine', o, .004, 700); },
  locks: (S, o, t) => { for (let i = 0; i < 4; i++) S.hiss(t + i * .33, .22, 4200, 3, .05, 'bandpass', o); for (const [d, f] of [[1.7, 1900], [2.0, 1700], [2.5, 900]]) { metal(S, o, t + d, f, .08, .03); wood(S, o, t + d, f * .4, .06); } },
  quilts: (S, o, t) => { for (let i = 0; i < 3; i++) S.hiss(t + i * .24, .12, 3900, 2, .045, 'bandpass', o); S.hiss(t + 1.1, .7, 1300, .8, .05, 'bandpass', o); },
  inlay: (S, o, t) => { for (let i = 0; i < 9; i++) wood(S, o, t + i * .21 + (i > 4 ? .4 : 0), 1500 + (i % 2) * 120, .035); wood(S, o, t + 2.9, 340, .09); },
  gems: (S, o, t) => { S.hiss(t, 1.9, 6100, 3, .03, 'bandpass', o); S.tone(t, 2650, 1.9, .004, 'sawtooth', o, .3, 2900); S.tone(t + 2.3, C * 8, 1.6, .02, 'sine', o, .002); }, // he grinds, and then he taps it and listens
  stars: (S, o, t) => { metal(S, o, t, C * 2, 3.6, .035); metal(S, o, t + 1.8, C * 3, 3, .02); },
  letters: (S, o, t) => { let x = t; for (let i = 0; i < 13; i++) { const d = r.f(.06, .2); S.hiss(x, d, r.f(3400, 4600), 2.4, .035, 'bandpass', o); x += d + (i % 5 === 4 ? .45 : .05); } },
  school: (S, o, t) => { for (let i = 0; i < 7; i++) metal(S, o, t + i * .23, i % 2 ? 1420 : 1500, .5, .024); },
  things: (S, o, t) => { [[0, 5], [.7, 4], [1.0, 6]].forEach(([d, n], k) => { for (let i = 0; i < n; i++) metal(S, o, t + d + i * (.62 + k * .07), [640, 910, 505][k], 1.1, .013); }); },
  clay: (S, o, t) => { for (let i = 0; i < 5; i++) { S.hiss(t + i * .36, .1, 620, .9, .12, 'bandpass', o); S.tone(t + i * .36, 160, .09, .08, 'sine', o, .002, 90); } },
  sweets: (S, o, t) => { S.hiss(t, 2.6, 5200, .8, .03, 'bandpass', o); for (let i = 0; i < 5; i++) metal(S, o, t + .3 + i * .45, 1050, .2, .02); },
  tower: (S, o, t) => { for (let i = 0; i < 4; i++) coo(S, o, t + i * .75 + r() * .2, r.f(330, 420), .05); if (r() < .4) for (let i = 0; i < 14; i++) S.hiss(t + 3 + i * .05, .06, r.f(700, 1500), 1.2, .08, 'bandpass', o); },
  midwife: (S, o, t) => { for (let i = 0; i < 4; i++) creak(S, o, t + i * 1.1, i % 2 ? 250 : 310, i % 2 ? 230 : 330, .5, .006); let x = t + .2; for (const s of phrase(S, 6)) { flute(S, o, x, s - 12, .62, .022); x += .66; } }, // she hums to nobody in particular
  khadi: (S, o, t) => { for (let i = 0; i < 3; i++) { S.tone(t + i * 1.15, 96, 1.1, .035, 'triangle', o, .3, 128); S.hiss(t + i * 1.15, 1.1, 520, 3, .045, 'bandpass', o); wood(S, o, t + i * 1.15 + 1.0, 800, .03); } },
};
// brought to about the same loudness, as measured
const GAIN = { clock: 1.0, shroff: 3.1, hakim: 2.3, press: 1.1, tailor: 1.6, music: 1.8, bangle: 3.2, pots: 1.6, brass: 2.0, soda: 1.8, shoes: 1.4, sandal: 2.8, grain: 3.1, dye: 3.2, lamps: 3.2, toys: 3.2, books: 3.2, natak: 1.5, edward: 3.2, hoarding: 3.2, costume: 2.8, tache: 2.5, magic: 3.2, rockets: 2.8, drums: 0.6, circus: 1.2, akhara: 0.7, bakery: 1.1, harmonium: 3.1, teeth: 3.1, peep: 2.8, well: 3.1, locks: 2.0, quilts: 3.2, inlay: 2.2, gems: 3.2, stars: 2.3, letters: 3.2, school: 2.5, things: 3.2, clay: 1.2, sweets: 3.1, tower: 2.2, midwife: 3.1, khadi: 2.5 };
const NIGHT = new Set(['natak', 'edward', 'drums', 'circus', 'peep', 'rockets', 'harmonium', 'magic', 'midwife', 'stars', 'clock', 'well', 'things', 'bakery', 'sweets', 'press', 'music']);
export class Ears {
  constructor(o) { Object.assign(this, o); this.last = {}; this.gap = 4; this.t = 0; this.log = null; }
  // quiet: somebody is telling you something
  update(dt, S, quiet, sky) {
    this.t += dt; if ((this.gap -= dt) > 0 || quiet) return; this.gap = .7; const P = this.P, A = []; if (sky.bolt) return;
    for (const id in S.shops) { if (!EARS[id] || (sky.name === 'night' || sky.name === 'lamps') && !NIGHT.has(id)) continue; const s = S.shops[id], K = this.L.keepers[id]; if (K && (K.hidden || K.busy)) continue; const f = s.front || s, d = Math.hypot(f.x - P.x, f.z - P.z); if (d > 8.5 || this.t - (this.last[id] === undefined ? -99 : this.last[id]) < 26) continue; A.push([d, id, s]); }
    if (!A.length) return; A.sort((a, b) => a[0] - b[0]); const [d, id, s] = A[0]; this.last[id] = this.t; this.gap = r.f(5, 10); this.log && this.log.push(id); this.play(id, s.x - P.x, s.z - P.z);
  }
  play(id, dx, dz) {
    const S = this.S; if (!S.on || S.c.state !== 'running') return; const c = S.c, t = c.currentTime + .03, D = Math.hypot(dx, dz), v = clamp(1.05 - D / 22) ** 1.5; if (v < .03) return;
    const o = c.createGain(), w = c.createGain(); o.gain.value = v * .8 * (GAIN[id] || 1); w.gain.value = .2 + D * .02; let q = o; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(dx / 10, -.8, .8); q = o.connect(p); } q.connect(S.fx); q.connect(w); w.connect(S.rev); EARS[id](S, o, t); setTimeout(() => { q.disconnect(); o.disconnect(); w.disconnect(); }, 9000);
  }
}
