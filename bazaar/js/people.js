// Everyone. One rigged body per kind, drawn instanced; hats, shawls, moustaches and loads are
// variants inside the same mesh, switched on per person.
import { BEASTS, MOVES, elephant } from './beasts.js';
import * as THREE from '../vendor/three.module.min.js';
import { Buf, Pen } from './geo.js';
import { U, LIGHT } from './shaders.js';
import { TAU, PI, rng, clamp, hex } from './util.js';

// colour slots: 0 coat  1 lower  2 trim/hat  3 skin  4 hair  5 white  6 leather  7 gold  8 wood  9 khaki  10 black  11 red  12 glass 13 second trim
const S = (slot, part = 0, v = 0, sh = 1) => ({ L: part, g: slot / 255, w: v / 255, sh, l: 'plain', raw: 1 });
export const V = { pagdi: 1, turban: 2, fez: 3, topi: 4, cap: 5, hair: 6, skull: 7, parsi: 8, boater: 9, tache: 10, beard: 11, specs: 12, shawl: 13, coat: 14, suit: 15, basket: 16, bundle: 17, belly: 18, satchel: 19, cane: 20, umbrella: 21, sash: 22, dhoti: 23, trousers: 24,
  // women share numbers on their own mesh
  veil: 1, bun: 2, pot: 3, wbasket: 4, hat: 5, parasol: 6, flowers: 7, wshawl: 8 };
export const mask = (...n) => n.reduce((m, k) => m + Math.pow(2, V[k]), 0);

const blob = (p, x, y, z, rx, ry, rz, o, seg = 8) => p.ball(x, y, z, rx, o, ry, rz, seg);
function face(p, y, dz = 0) {
  const h = 1; blob(p, 0, y, dz, .142, .168, .150, S(3, h), 10); p.rod([0, y - .22, dz - .01], [0, y - .1, dz], .062, S(3, h, 0, .75), 7);
  blob(p, 0, y - .01, dz + .15, .026, .036, .034, S(3, h), 5); for (const k of [-1, 1]) { blob(p, k * .055, y + .03, dz + .134, .024, .017, .014, S(5, h), 5); blob(p, k * .055, y + .029, dz + .144, .013, .015, .01, S(10, h), 5); p.rod([k * .028, y + .066, dz + .142], [k * .088, y + .07, dz + .126], .011, S(4, h), 4); blob(p, k * .143, y, dz - .01, .02, .04, .028, S(3, h, 0, .85), 5); }
  blob(p, 0, y - .078, dz + .134, .036, .01, .012, S(11, h, 0, .55), 5);
}
// hair, veils: a shell open at the front. rows: [radius, height, half-angle left open for the face]
function hood(p, y, dz, rows, o, rim) {
  const n = 14, R = rows.map(([r, h, f, sh = 1]) => { const v = []; for (let i = 0; i <= n; i++) { const t = PI / 2 + f + i / n * (TAU - 2 * f), c = Math.cos(t), q = Math.sin(t); v.push([c * r, y + h, dz + q * r * 1.05, c, .35, q, sh]); } return v; });
  for (const d of [1, -1]) { const V = R.map(r => r.map(([a, b, c, nx, ny, nz, sh]) => p.v(a, b, c, nx * d, ny, nz * d, 0, 0, d > 0 ? o : { ...o, sh: .6 }, sh))); for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < n; i++) d > 0 ? p.face(V[j][i + 1], V[j][i], V[j + 1][i], V[j + 1][i + 1], o) : p.face(V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i], o); }
  if (rim) for (const e of [0, n]) for (let j = 0; j < R.length - 1; j++) if (rows[j][2] > 0) p.rod(R[j][e].slice(0, 3), R[j + 1][e].slice(0, 3), .013, rim, 4);
}
const HAIR = [[.150, -.115, 1.32, .8], [.158, -.03, 1.18], [.163, .045, .95], [.160, .095, .55], [.143, .138, 0], [.092, .178, 0], [.012, .192, 0]];
function hats(p, y) {
  const h = 1, T = (o, r0, y0, n, r, k, tw) => { for (let i = 0; i < n; i++) { const R = r0 * (1 - i * k); p.push().move(0, y0 + i * r * 1.15, 0).rz((i % 2 ? 1 : -1) * tw).rx((i % 2 ? .5 : -.5) * tw); p.lathe(0, 0, 0, [[R - r, -r * .6, .55], [R, -r * .8, .7], [R + r * .5, 0], [R, r * .8], [R - r, r * .7, .8]], o, 14); p.pop(); } };
  T(S(2, h, V.pagdi), .172, y + .085, 4, .04, .1, .16); p.disc(0, y + .24, 0, .12, S(2, h, V.pagdi), 10, .05); p.lathe(0, y + .055, 0, [[.17, 0], [.182, .012], [.17, .026]], S(7, h, V.pagdi), 14); blob(p, .05, y + .17, .165, .045, .055, .03, S(7, h, V.pagdi), 6);
  T(S(2, h, V.turban), .205, y + .09, 5, .05, .08, .30); blob(p, 0, y + .3, 0, .13, .1, .13, S(2, h, V.turban), 10); p.cloth([-.07, y + .08, -.17], [.07, y + .08, -.17], [.1, y - .42, -.24], [-.1, y - .42, -.24], { ...S(2, h, V.turban), two: 1 }, 0, 3, 4);
  p.lathe(0, y + .07, 0, [[.142, 0], [.135, .1], [.118, .2]], S(11, h, V.fez, .9), 12); p.disc(0, y + .27, 0, .118, S(11, h, V.fez), 12); p.rod([0, y + .28, 0], [.1, y + .27, -.08], .008, S(10, h, V.fez), 3); p.rod([.1, y + .27, -.08], [.14, y + .12, -.1], .014, S(10, h, V.fez), 4);
  p.lathe(0, y + .06, 0, [[.30, -.03, .7], [.27, .0], [.165, .03], [.16, .09], [.14, .17], [.08, .22], [.02, .235]], S(9, h, V.topi), 14, 1, 1.14); p.lathe(0, y + .06, 0, [[.05, -.02], [.27, -.01], [.30, -.03]].reverse(), S(9, h, V.topi, .5), 14, 1, 1.14); p.lathe(0, y + .085, 0, [[.168, 0], [.168, .045]], S(8, h, V.topi), 14, 1, 1.05);
  p.lathe(0, y + .06, 0, [[.148, 0], [.150, .1], [.135, .13]], S(10, h, V.cap), 12, 1, 1.12); p.disc(0, y + .19, 0, .137, S(10, h, V.cap), 12);
  hood(p, y, -.008, HAIR.slice(1).map((r, i) => i ? r : [.154, -.062, 1.42, .8]), S(4, h, V.hair)); p.lathe(0, y - .02, -.012, [[.151, -.03], [.153, .02]], S(4, h, V.skull), 10); 
  p.lathe(0, y + .06, 0, [[.148, 0], [.15, .05], [.12, .1], [.03, .125]], S(5, h, V.skull), 12); p.lathe(0, y + .075, 0, [[.152, 0], [.152, .02]], S(7, h, V.skull), 12);
  p.push().move(0, y + .07, 0).rx(-.14); p.lathe(0, 0, 0, [[.15, 0], [.158, .1], [.148, .22], [.12, .27], [.02, .28]], S(10, h, V.parsi), 12, .95, 1.1); p.lathe(0, .02, 0, [[.155, 0], [.158, .02]], S(7, h, V.parsi), 12, .95, 1.1); p.pop();
  p.lathe(0, y + .08, 0, [[.29, 0], [.3, .012], [.16, .02], [.155, .11]], S(13, h, V.boater), 14); p.disc(0, y + .19, 0, .155, S(13, h, V.boater), 12); p.lathe(0, y + .1, 0, [[.163, 0], [.16, .05]], S(2, h, V.boater), 14);
  for (const k of [-1, 1]) { p.rod([k * .008, y - .042, .152], [k * .085, y - .055, .128], .017, { ...S(4, h, V.tache), r1: .009 }, 5); p.rod([k * .085, y - .055, .128], [k * .115, y - .03, .11], .009, { ...S(4, h, V.tache), r1: .003 }, 4); }
  blob(p, 0, y - .155, .085, .085, .13, .07, S(4, h, V.beard), 8); blob(p, 0, y - .09, .08, .125, .07, .09, S(4, h, V.beard), 8); for (const k of [-1, 1]) p.lathe(k * .055, y + .028, .158, [[.036, -.004], [.04, 0], [.036, .004]], S(7, h, V.specs), 8);
}
function upper(p, dy) { // torso, arms, head, and everything worn above the waist
  p.push().move(0, dy, 0); const c = S(0);
  p.lathe(0, .82, 0, [[.155, 0, .7], [.165, .1, .85], [.17, .22], [.19, .36], [.195, .47], [.16, .56], [.07, .61]], c, 12, 1.12, .76); blob(p, 0, 1.02, .07, .17, .17, .13, S(0, 0, V.belly), 9);
  p.rod([.0, 1.36, .125], [0, .86, .13], .016, S(7, 0, V.coat), 4); p.rod([.10, 1.39, .08], [-.02, 1.1, .155], .018, S(2, 0, V.coat), 4); p.lathe(0, 1.38, 0, [[.095, 0], [.075, .05]], S(2, 0, V.coat), 9, 1.1, .95);
  for (const k of [-1, 1]) { p.rod([k * .03, 1.18, .156], [k * .10, 1.38, .105], .03, S(0, 0, V.suit, .8), 4); } p.rod([0, 1.14, .15], [0, 1.37, .115], .032, S(5, 0, V.suit), 5); p.rod([0, 1.16, .172], [0, 1.35, .137], .017, S(2, 0, V.suit), 4); p.lathe(0, .74, 0, [[.215, 0, .8], [.185, .2]], S(0, 0, V.suit), 12, 1.08, .84);
  p.lathe(0, .9, 0, [[.178, 0], [.186, .05], [.178, .1]], S(2, 0, V.sash), 12, 1.1, .8);
  // shawl: over the left shoulder, across the chest, down the back
  p.cloth([.10, 1.44, .06], [.25, 1.38, .03], [.12, .82, .19], [-.06, .82, .19], { ...S(2, 0, V.shawl), two: 1 }, -.05, 5, 6); p.cloth([.25, 1.38, .0], [.10, 1.44, -.05], [-.04, .7, -.19], [.18, .66, -.19], { ...S(2, 0, V.shawl), two: 1 }, -.05, 5, 6); p.cloth([.10, 1.45, -.05], [.25, 1.40, -.05], [.25, 1.40, .07], [.10, 1.45, .07].map(v => v), { ...S(2, 0, V.shawl), two: 1 }, -.03, 3, 3); p.rod([-.06, .82, .195], [.12, .82, .195], .016, S(7, 0, V.shawl), 4); p.rod([-.04, .7, -.195], [.18, .66, -.195], .016, S(7, 0, V.shawl), 4);
  for (const [k, part] of [[1, 2], [-1, 3]]) { const a = S(0, part); blob(p, k * .205, 1.35, 0, .075, .08, .078, a, 7); p.rod([k * .21, 1.35, 0], [k * .255, 1.09, -.01], .062, { ...a, r1: .052 }, 7); p.rod([k * .255, 1.09, -.01], [k * .245, .87, .055], .052, { ...a, r1: .046 }, 7); p.rod([k * .245, .885, .05], [k * .244, .86, .06], .05, S(2, part), 7); blob(p, k * .243, .815, .07, .036, .055, .036, S(3, part), 6); }
  p.rod([.12, 1.42, -.02], [-.2, .92, .1], .014, S(8, 0, V.satchel), 4); p.box(-.25, .72, .02, .09, .22, .26, S(8, 0, V.satchel));
  // held things sit in the right hand
  p.rod([-.243, .82, .08], [-.243, -dy + .02 + (dy < -.3 ? .3 : 0), .16], .016, S(8, 8, V.cane), 5); blob(p, -.243, .84, .08, .03, .03, .03, S(7, 8, V.cane), 5);
  { const n = 10, y = 2.12, R = .62, o = S(10, 8, V.umbrella), o2 = S(10, 8, V.umbrella, .45); p.rod([-.2, 1.0, .22], [-.12, y + .12, .1], .013, S(8, 8, V.umbrella), 4); p.push().move(-.12, y, .1).rz(-.06); p.lathe(0, 0, 0, [[R, -.16], [R * .84, -.03], [R * .5, .07], [.02, .12]], o, n); p.lathe(0, -.01, 0, [[.02, .11], [R * .5, .06], [R * .84, -.04], [R, -.16]], o2, n); p.pop(); }
  face(p, 1.565); hats(p, 1.565);
  // head loads
  p.lathe(0, 1.80, 0, [[.10, -.03], [.13, .0], [.1, .03]], S(2, 7, V.basket), 10); p.lathe(0, 1.83, 0, [[.26, 0, .6], [.42, .1], [.44, .15], [.40, .14, .7], [.25, .04, .5]], S(8, 7, V.basket), 14); p.disc(0, 1.88, 0, .3, S(8, 7, V.basket, .55), 12);
  p.lathe(0, 1.80, 0, [[.12, 0, .6], [.34, .06], [.40, .22], [.36, .40], [.2, .50], [.05, .53]], { ...S(13, 7, V.bundle), pleat: .05, pn: 5 }, 12, 1.15, .9); p.rod([-.36, 2.0, 0], [.36, 2.05, 0], .02, S(8, 7, V.bundle), 4); p.rod([0, 2.0, -.33], [0, 2.05, .33], .02, S(8, 7, V.bundle), 4);
  p.pop();
}
function manGeo() {
  const b = new Buf(), p = new Pen(b); upper(p, 0);
  p.lathe(0, .40, 0, [[.255, 0, .8], [.225, .16, .9], [.185, .34], [.17, .5]], S(0, 6, V.coat), 14, 1.05, .86); p.lathe(0, .395, 0, [[.262, 0], [.258, .035]], S(7, 6, V.coat), 14, 1.05, .86);
  p.lathe(0, .54, 0, [[.17, 0, .7], [.185, .14], [.17, .36]], { ...S(1, 6, V.dhoti), pleat: .05, pn: 9 }, 12, 1.05, .86); p.cloth([-.05, .92, .14], [.07, .92, .14], [.10, .34, .20], [-.07, .34, .20], { ...S(1, 6, V.dhoti), two: 1, rip: 4, amp: .02 }, 0, 6, 4); p.lathe(0, .74, 0, [[.17, 0], [.17, .16]], S(1, 6, V.trousers), 10, 1.05, .84);
  for (const [k, part] of [[1, 4], [-1, 5]]) { const x = k * .092; p.lathe(x, .30, 0, [[.115, 0, .75], [.12, .1, .9], [.125, .3], [.11, .55]], { ...S(1, part, V.dhoti), pleat: .07, pn: 6 }, 9); p.rod([x, .06, -.01], [x, .42, 0], .046, S(3, part, V.dhoti), 6); p.lathe(x, .05, -.005, [[.075, 0, .8], [.08, .3], [.095, .6], [.1, .8]], S(1, part, V.trousers), 8); blob(p, x, .045, .05, .055, .05, .125, S(6, part), 7); p.rod([x, .05, .15], [x, .095, .2], .02, { ...S(7, part, V.dhoti), r1: .006 }, 4); }
  return b;
}
function seatGeo() {
  const b = new Buf(), p = new Pen(b); upper(p, -.70); const c = S(1);
  p.lathe(0, 0, 0, [[.24, 0, .6], [.25, .08], [.2, .2]], c, 12, 1.1, .95); for (const k of [-1, 1]) { p.rod([k * .1, .13, .02], [k * .36, .11, .26], .105, { ...c, r1: .085 }, 8); blob(p, k * .36, .11, .26, .09, .085, .09, c, 7); p.rod([k * .36, .1, .26], [-k * .05, .07, .36], .078, { ...c, r1: .055 }, 7); blob(p, -k * .10, .06, .38, .05, .035, .09, S(3), 6); }
  p.lathe(0, 0, 0, [[.36, 0, .7], [.3, .06], [.2, .22]], S(0, 0, V.coat), 14, 1, .95);
  return b;
}
function womanGeo() {
  const b = new Buf(), p = new Pen(b); // sari, pleated, gold at the hem
  p.lathe(0, .02, 0, [[.262, 0, .75], [.235, .25, .9], [.2, .55], [.178, .78], [.155, .95]], { ...S(0, 6), pleat: .055, pn: 13 }, 26, 1.02, .92); p.lathe(0, .015, 0, [[.275, 0], [.268, .05], [.262, .075]], { ...S(2, 6), pleat: .055, pn: 13 }, 26, 1.02, .92);
  p.lathe(0, .92, 0, [[.148, 0, .8], [.14, .08], [.158, .22], [.172, .34], [.145, .44], [.06, .5]], S(1), 12, 1.08, .8); p.lathe(0, .95, 0, [[.142, 0], [.146, .06]], S(3, 0, 0, .9), 12, 1.08, .8);
  p.cloth([.03, 1.42, .06], [.21, 1.36, .03], [-.10, .90, .165], [-.20, .92, .06], { ...S(0), two: 1 }, -.05, 5, 6); p.cloth([.21, 1.37, .0], [.03, 1.43, -.06], [-.04, .5, -.22], [.20, .46, -.20], { ...S(0, 6), two: 1 }, -.06, 5, 7); p.rod([-.04, .5, -.225], [.20, .46, -.205], .02, S(2, 6), 4); p.cloth([.03, 1.43, -.06], [.21, 1.38, -.05], [.21, 1.38, .05], [.03, 1.43, .07].map(v => v), { ...S(0), two: 1 }, -.02, 3, 3);
  for (const [k, part] of [[1, 2], [-1, 3]]) { blob(p, k * .18, 1.33, 0, .062, .068, .064, S(1, part), 7); p.rod([k * .185, 1.33, 0], [k * .222, 1.09, 0], .052, { ...S(1, part), r1: .044 }, 6); p.rod([k * .222, 1.1, 0], [k * .212, .88, .06], .038, { ...S(3, part), r1: .032 }, 6); p.lathe(k * .213, .90, .055, [[.045, 0], [.047, .035], [.045, .07]], S(k > 0 ? 7 : 11, part), 7); blob(p, k * .21, .835, .075, .03, .05, .03, S(3, part), 5); }
  face(p, 1.545); blob(p, 0, 1.62, .146, .013, .013, .008, S(11, 1), 5);
  hood(p, 1.545, -.008, HAIR, S(4, 1)); blob(p, 0, 1.52, -.17, .075, .08, .07, S(4, 1, V.bun), 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; blob(p, Math.cos(a) * .085, 1.52 + Math.sin(a) * .09, -.16, .024, .024, .024, S(5, 1, V.flowers), 5); }
  hood(p, 1.545, -.012, [[.255, -.33, 1.2, .8], [.215, -.17, 1.12, .9], [.196, -.03, 1.02], [.192, .06, .82], [.184, .125, .42], [.156, .172, 0], [.095, .208, 0], [.012, .222, 0]], S(0, 1, V.veil), S(2, 1, V.veil));
  const pot = (y, k) => p.lathe(0, y, 0, [[.08 * k, 0, .6], [.17 * k, .08 * k], [.185 * k, .17 * k], [.12 * k, .28 * k], [.075 * k, .32 * k], [.12 * k, .37 * k], [.04 * k, .36 * k, .3]], S(7, 7, V.pot), 13); p.lathe(0, 1.755, 0, [[.09, 0], [.12, .02], [.09, .04]], S(2, 7, V.pot), 9); pot(1.79, 1); pot(2.08, .72);
  p.lathe(0, 1.76, 0, [[.2, 0, .6], [.34, .09], [.36, .14], [.32, .12, .7]], S(8, 7, V.wbasket), 13); for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * .27; blob(p, Math.cos(a) * d, 1.9 + (1 - d / .27) * .1, Math.sin(a) * d, .058, .058, .058, S(i % 3 ? 13 : 2, 7, V.wbasket), 5); }
  p.lathe(0, 1.62, 0, [[.33, 0, .8], [.32, .012], [.165, .035], [.15, .11], [.06, .15], [.01, .155]], S(13, 1, V.hat), 15); for (let i = 0; i < 6; i++) blob(p, Math.cos(i) * .17, 1.68, Math.sin(i) * .17, .035, .03, .035, S(2, 1, V.hat), 5);
  { const y = 2.05, R = .56, n = 12; p.rod([-.2, .92, .2], [-.12, y + .16, .06], .012, S(8, 8, V.parasol), 4); p.push().move(-.12, y, .06).rz(-.08); p.lathe(0, 0, 0, [[R, -.12], [R * .82, .0], [R * .45, .1], [.02, .15]], { ...S(13, 8, V.parasol), pleat: .04, pn: 12 }, 24); p.lathe(0, 0, 0, [[R * 1.02, -.14], [R, -.10]], S(2, 8, V.parasol), 24); p.lathe(0, -.012, 0, [[.02, .14], [R * .45, .09], [R * .82, -.01], [R, -.12]], S(13, 8, V.parasol, .55), 12); p.pop(); }
  p.cloth([-.24, 1.36, .02], [.24, 1.36, .02], [.27, .82, -.16], [-.27, .82, -.16], { ...S(2, 0, V.wshawl), two: 1 }, -.16, 6, 5);
  return b;
}
// ---- animals. parts: 1 head  2,3 hind legs  4,5 fore legs  9 tail
function beast(k) {
  const b = new Buf(), p = new Pen(b), leg = (x, z, part, y0, r, h2 = 6) => { p.rod([x, y0, z], [x, y0 * .5, z + .02], r * 1.3, { ...S(0, part), r1: r * .85 }, 7); p.rod([x, y0 * .5, z + .02], [x, .07, z], r * .85, { ...S(0, part, 0, .9), r1: r * .75 }, 7); p.rod([x, 0, z + .01], [x, .08, z], r * 1.05, { ...S(h2, part), r1: r * .85 }, 7); };
  if (k === 'bull') { blob(p, 0, 1.0, 0, .31, .34, .72, S(0), 12); blob(p, 0, 1.02, -.42, .29, .33, .36, S(0), 10); blob(p, 0, 1.36, .30, .15, .2, .22, S(0), 9); blob(p, 0, .72, .52, .07, .2, .26, S(0, 0, 0, .9), 7); p.rod([0, 1.08, .52], [0, 1.22, .92], .2, { ...S(0, 1), r1: .15 }, 9); p.push().move(0, 1.22, 1.0).rx(.5); blob(p, 0, 0, .06, .125, .14, .25, S(0, 1), 9); blob(p, 0, -.03, .28, .085, .08, .08, S(10, 1), 7); p.pop(); for (const s of [-1, 1]) { blob(p, s * .11, 1.26, 1.06, .02, .024, .03, S(10, 1), 5); p.push().move(s * .2, 1.25, .9).rz(s * -.5); blob(p, 0, 0, 0, .1, .035, .05, S(0, 1), 6); p.pop(); let q = [s * .08, 1.36, .94]; for (let i = 1; i <= 4; i++) { const t = i / 4, e = [s * (.08 + Math.sin(t * 2.4) * .2), 1.36 + t * .46, .94 + t * .06]; p.rod(q, e, .042 - t * .02, { ...S(i > 3 ? 7 : 2, 1), r1: .034 - t * .02 }, 6); q = e; } leg(s * .17, .42, s > 0 ? 4 : 5, .84, .075); leg(s * .17, -.48, s > 0 ? 2 : 3, .84, .08); } p.rod([0, 1.18, -.74], [0, .6, -.86], .03, { ...S(0, 9), r1: .02 }, 5); blob(p, 0, .54, -.86, .045, .1, .045, S(10, 9), 6); p.lathe(0, 1.06, .62, [[.205, 0], [.215, .03], [.2, .06]], S(11, 1), 12); for (let i = 0; i < 7; i++) blob(p, Math.cos(i / 7 * PI + PI) * .2, 1.0 + Math.sin(i / 7 * PI + PI) * .1, .72, .028, .03, .028, S(7, 1), 5); return [b, { 1: [0, 1.1, .5], 2: [0, .84, -.48], 3: [0, .84, -.48], 4: [0, .84, .42], 5: [0, .84, .42], 9: [0, 1.2, -.72] }]; }
  if (k === 'horse') { blob(p, 0, 1.18, 0, .27, .29, .68, S(0), 12); blob(p, 0, 1.2, -.42, .27, .3, .34, S(0), 10); p.rod([0, 1.26, .45], [0, 1.78, .92], .19, { ...S(0, 1), r1: .115 }, 9); p.push().move(0, 1.82, .98).rx(.75); blob(p, 0, 0, .12, .095, .115, .29, S(0, 1), 9); blob(p, 0, -.01, .36, .07, .075, .08, S(10, 1, 0, 1), 7); p.pop(); for (let i = 0; i < 7; i++) { const t = i / 6; blob(p, 0, 1.44 + t * .46, .42 + t * .46, .03, .1, .1, S(4, 1), 5); } for (const s of [-1, 1]) { p.rod([s * .055, 1.88, .9], [s * .07, 2.03, .9], .03, { ...S(0, 1), r1: .006 }, 5); blob(p, s * .09, 1.80, 1.06, .015, .02, .025, S(10, 1), 5); leg(s * .14, .42, s > 0 ? 4 : 5, 1.0, .062); leg(s * .14, -.48, s > 0 ? 2 : 3, 1.0, .068); } for (let i = 0; i < 4; i++) p.rod([0, 1.3 - i * .02, -.72], [0, .6 + i * .06, -.92 - i * .03], .05, { ...S(4, 9), r1: .03 }, 5); p.lathe(0, .86, 0, [[.0, 0]], S(8), 3); p.box(0, 1.42, .05, .3, .04, .34, S(11)); p.push().move(0, 1.18, .34).rx(PI / 2); p.lathe(0, 0, 0, [[.295, 0], [.3, .03], [.295, .06]], S(8), 12); p.pop(); p.rod([0, 1.98, .98], [0, 2.22, .92], .03, { ...S(11, 1), r1: .055 }, 6); return [b, { 1: [0, 1.3, .48], 2: [0, 1, -.48], 3: [0, 1, -.48], 4: [0, 1, .42], 5: [0, 1, .42], 9: [0, 1.3, -.72] }]; }
  if (k === 'elephant') return elephant(); // grown in beasts.js
  if (k === 'cat') { blob(p, 0, .19, 0, .065, .075, .17, S(0), 9); blob(p, 0, .29, .19, .065, .06, .062, S(0, 1), 9); for (const s of [-1, 1]) { p.rod([s * .035, .33, .18], [s * .045, .385, .18], .022, { ...S(0, 1), r1: .003 }, 4); blob(p, s * .025, .3, .245, .011, .012, .006, S(7, 1), 5); for (const [z, a] of [[.11, 4], [-.11, 2]]) p.rod([s * .04, .16, z], [s * .04, 0, z], .02, S(z > 0 ? 5 : 0, a + (s > 0 ? 0 : 1)), 5); } blob(p, 0, .165, .13, .045, .05, .06, S(5), 7); let q = [0, .23, -.16]; for (let i = 1; i <= 5; i++) { const e = [0, .23 + i * .055, -.16 - Math.sin(i * .5) * .07]; p.rod(q, e, .017, S(i > 4 ? 5 : 0, 9), 5); q = e; } return [b, { 1: [0, .24, .14], 2: [0, .16, -.11], 3: [0, .16, -.11], 4: [0, .16, .11], 5: [0, .16, .11], 9: [0, .22, -.16] }]; }
  if (k === 'goat') { blob(p, 0, .55, 0, .16, .18, .36, S(0), 10); p.rod([0, .62, .28], [0, .84, .44], .09, { ...S(0, 1), r1: .06 }, 7); p.push().move(0, .86, .5).rx(.7); blob(p, 0, 0, .04, .055, .06, .13, S(0, 1), 7); p.pop(); for (const s of [-1, 1]) { p.rod([s * .03, .9, .45], [s * .06, 1.05, .34], .02, { ...S(8, 1), r1: .006 }, 5); blob(p, s * .1, .82, .45, .03, .09, .02, S(0, 1, 0, .8), 5); for (const [z, a] of [[.22, 4], [-.24, 2]]) p.rod([s * .09, .46, z], [s * .09, 0, z], .035, { ...S(0, a + (s > 0 ? 0 : 1)), r1: .024 }, 5); } p.rod([0, .7, .42], [0, .6, .46], .02, S(5, 1), 4); return [b, { 1: [0, .62, .26], 2: [0, .46, -.24], 3: [0, .46, -.24], 4: [0, .46, .22], 5: [0, .46, .22], 9: [0, .6, -.36] }]; }
  if (k === 'dog') { blob(p, 0, .44, -.02, .11, .12, .28, S(0), 9); blob(p, 0, .47, .16, .12, .13, .15, S(0), 8); p.rod([0, .52, .22], [0, .66, .34], .075, { ...S(0, 1), r1: .065 }, 7); blob(p, 0, .69, .38, .08, .08, .095, S(0, 1), 8); blob(p, 0, .665, .485, .04, .038, .075, S(1, 1), 7); blob(p, 0, .68, .555, .018, .015, .015, S(10, 1), 5); for (const s of [-1, 1]) { blob(p, s * .038, .71, .445, .012, .014, .01, S(10, 1), 4); p.rod([s * .055, .745, .36], [s * .085, .80, .33], .034, { ...S(1, 1), r1: .01 }, 4); for (const [z, a] of [[.17, 4], [-.2, 2]]) p.rod([s * .065, .4, z], [s * .065, 0, z], .034, { ...S(z > 0 ? 0 : 1, a + (s > 0 ? 0 : 1)), r1: .024 }, 5); } let q = [0, .5, -.27]; for (let i = 1; i <= 5; i++) { const e = [0, .5 + Math.sin(i * .6) * .2, -.27 - Math.sin(i * .42) * .16]; p.rod(q, e, .03 - i * .003, S(i > 3 ? 1 : 0, 9), 5); q = e; } p.lathe(0, .575, .25, [[.085, 0], [.09, .02], [.085, .035]], S(11, 1), 8); return [b, { 1: [0, .54, .2], 2: [0, .4, -.2], 3: [0, .4, -.2], 4: [0, .4, .17], 5: [0, .4, .17], 9: [0, .5, -.27] }]; }
  if (k === 'monkey') { blob(p, 0, .46, -.05, .13, .14, .26, S(0), 9); blob(p, 0, .52, .14, .13, .14, .14, S(0), 8); blob(p, 0, .70, .27, .115, .115, .11, S(0, 1), 9); blob(p, 0, .69, .35, .075, .08, .05, S(10, 1), 8); blob(p, 0, .76, .30, .12, .05, .06, S(5, 1), 7); for (const s of [-1, 1]) { blob(p, s * .03, .70, .397, .013, .014, .006, S(7, 1), 4); blob(p, s * .115, .70, .27, .03, .04, .02, S(10, 1), 5); for (const [z, a] of [[.15, 4], [-.17, 2]]) { p.rod([s * .085, .44, z], [s * .1, .04, z + .02], .042, { ...S(0, a + (s > 0 ? 0 : 1)), r1: .028 }, 6); blob(p, s * .1, .025, z + .05, .03, .022, .05, S(10, a + (s > 0 ? 0 : 1)), 5); } } let q = [0, .5, -.28]; for (let i = 1; i <= 9; i++) { const t = i / 9, e = [0, .5 + Math.sin(t * 2.6) * .62, -.28 - t * .30 + Math.sin(t * 3) * -.16]; p.rod(q, e, .028, S(i > 7 ? 5 : 0, 9), 5); q = e; } return [b, { 1: [0, .62, .2], 2: [0, .44, -.17], 3: [0, .44, -.17], 4: [0, .44, .15], 5: [0, .44, .15], 9: [0, .5, -.28] }]; }
  if (k === 'peacock') { blob(p, 0, .42, 0, .13, .13, .22, S(0), 9); p.rod([0, .46, .15], [0, .86, .22], .065, { ...S(0, 1), r1: .036 }, 7); blob(p, 0, .89, .24, .05, .05, .06, S(0, 1), 7); p.rod([0, .885, .28], [0, .87, .36], .016, { ...S(8, 1), r1: .004 }, 4); for (const s of [-1, 1]) { blob(p, s * .042, .9, .26, .01, .012, .012, S(5, 1), 4); blob(p, s * .1, .42, -.05, .05, .09, .17, S(8), 7); p.rod([s * .05, .34, 0], [s * .05, 0, .02], .014, S(8, s > 0 ? 4 : 5), 4); } for (let i = -2; i <= 2; i++) { p.rod([0, .93, .23], [i * .025, 1.04, .22], .004, S(0, 1), 3); blob(p, i * .025, 1.05, .22, .013, .016, .013, S(2, 1), 4); }
    const eye = (x, y, z, r, va, n) => { const f = (R, sl, d) => { p.push().move(x, y, z); if (n) p.rx(PI / 2); for (const q of [1, -1]) { const o = S(sl, 0, va), c = p.v(0, d * q, 0, 0, q, 0, 0, 0, o), e = []; for (let i = 0; i <= 7; i++) e.push(p.v(Math.cos(i / 7 * TAU) * R, d * q, Math.sin(i / 7 * TAU) * R * 1.2, 0, q, 0, 0, 0, o)); for (let i = 0; i < 7; i++) q > 0 ? p.tri(c, e[i + 1], e[i], o) : p.tri(c, e[i], e[i + 1], o); } p.pop(); }; f(r, 2, .004); f(r * .62, 13, .008); f(r * .36, 0, .012); };
    p.cloth([-.09, .46, -.15], [.09, .46, -.15], [.24, .07, -1.35], [-.24, .07, -1.35], { ...S(1, 0, 1), two: 1 }, -.10, 5, 7); for (let i = 0; i < 15; i++) { const t = .3 + (i % 5) * .17, x = ((i / 5 | 0) - 1) * .14 * (t + .3); eye(x, .47 - t * .39 + Math.sin(t * PI) * .10 + .02, -.15 - t * 1.2, .042, 1, 0); }
    for (let i = -8; i <= 8; i++) { const a = i / 8 * 1.45, R = 1.12, X = Math.sin(a) * R, Yy = .42 + Math.cos(a) * R, w = .10; for (const q of [1, -1]) { const o = S(i % 2 ? 1 : 1, 0, 2, .75 + .25 * (i & 1)), v = [p.v(0, .4, -.14, 0, .2, q, 0, 0, o), p.v(X - Math.cos(a) * w, Yy + Math.sin(a) * w, -.26, 0, .2, q, 0, 0, o), p.v(X * 1.05, Yy + Math.cos(a) * .06, -.27, 0, .2, q, 0, 0, o), p.v(X + Math.cos(a) * w, Yy - Math.sin(a) * w, -.26, 0, .2, q, 0, 0, o)]; q > 0 ? (p.tri(v[0], v[3], v[1], o), p.tri(v[1], v[3], v[2], o)) : (p.tri(v[0], v[1], v[3], o), p.tri(v[1], v[2], v[3], o)); } eye(X * .93, .42 + Math.cos(a) * R * .93, -.235, .062, 2, 1); eye(X * .64, .42 + Math.cos(a) * R * .64, -.2, .045, 2, 1); }
    return [b, { 1: [0, .48, .14], 2: [0, .3, 0], 3: [0, .3, 0], 4: [0, .34, 0], 5: [0, .34, 0], 9: [0, .4, -.2] }]; }
  if (k === 'hen') { blob(p, 0, .2, 0, .09, .09, .13, S(0), 8); p.rod([0, .22, .08], [0, .33, .13], .045, { ...S(0, 1), r1: .03 }, 6); blob(p, 0, .35, .14, .036, .036, .04, S(0, 1), 6); p.rod([0, .345, .17], [0, .335, .21], .013, { ...S(7, 1), r1: .003 }, 4); blob(p, 0, .395, .14, .01, .025, .035, S(11, 1), 5); blob(p, 0, .31, .175, .01, .02, .01, S(11, 1), 4); for (let i = 0; i < 4; i++) p.rod([0, .22, -.1], [0, .34 + i * .025, -.17 - i * .025], .022, { ...S(1), r1: .01 }, 4); for (const s of [-1, 1]) { blob(p, s * .075, .2, -.01, .025, .055, .09, S(1), 6); p.rod([s * .03, .13, 0], [s * .03, 0, .01], .009, S(7, s > 0 ? 4 : 5), 4); } return [b, { 1: [0, .24, .07], 2: [0, .13, 0], 3: [0, .13, 0], 4: [0, .13, 0], 5: [0, .13, 0], 9: [0, .2, -.1] }]; }
  if (k === 'bird') { blob(p, 0, .1, 0, .06, .062, .13, S(0), 8); blob(p, 0, .17, .11, .042, .044, .046, S(1, 1), 7); p.rod([0, .165, .145], [0, .155, .185], .012, { ...S(8, 1), r1: .003 }, 4); p.cloth([-.045, .11, -.1], [.045, .11, -.1], [.065, .1, -.24], [-.065, .1, -.24], { ...S(2), two: 1 }, 0, 2, 2); for (const [s, a] of [[1, 2], [-1, 3]]) { const o = S(0, a), o2 = S(2, a), q = (x0, x1, z0, z1, z2, z3, c) => { for (const f of [1, -1]) { const v = [p.v(s * x0, .135, z0, 0, f, 0, 0, 0, c), p.v(s * x1, .13, z1, 0, f, 0, 0, 0, c), p.v(s * x1, .13, z2, 0, f, 0, 0, 0, c), p.v(s * x0, .135, z3, 0, f, 0, 0, 0, c)]; (f * s > 0) ? p.face(v[3], v[2], v[1], v[0], c) : p.face(v[0], v[1], v[2], v[3], c); } }; q(.03, .17, .08, .07, -.08, -.1, o); q(.17, .32, .07, -.02, -.12, -.08, o2); } return [b, { 1: [0, .14, .08], 2: [.03, .13, 0], 3: [-.03, .13, 0] }]; }
}

const VS = (kind, depth) => /* glsl */`
in vec4 aMat; in vec4 aCol; in vec4 iPos,iAn,iC0,iC1,iC2,iC3,iMs; in float iLp;
uniform float uTime; uniform vec3 uPiv[12]; out vec3 vN,vP,vC; out float vS,vG,vLp;
mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0,0,c,s,0,-s,c);} mat3 rz(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0,-s,c,0,0,0,1);} mat3 ry(float a){ float c=cos(a),s=sin(a); return mat3(c,0,-s,0,1,0,s,0,c);}
vec3 slot(int s){ if(s==0)return iC0.rgb; if(s==1)return iC1.rgb; if(s==2)return iC2.rgb; if(s==3)return iC3.rgb; if(s==4)return mix(vec3(.09,.06,.05),vec3(.93,.9,.86),iMs.w); if(s==5)return vec3(.98,.95,.88); if(s==6)return vec3(.35,.17,.09); if(s==7)return vec3(1.,.78,.34); if(s==8)return vec3(.62,.38,.20); if(s==9)return vec3(.90,.83,.66); if(s==10)return vec3(.10,.08,.10); if(s==11)return vec3(.84,.13,.12); if(s==12)return vec3(.8,.95,.95); return vec3(iC0.a,iC1.a,iC2.a); }
void main(){ int part=int(aMat.x+.5), sl=int(aMat.y+.5), va=int(aMat.z+.5); vec3 p=position,n=normal.xyz; float ph=iAn.x,w=iAn.y,tk=iAn.z; int pose=int(iAn.w+.5); float sd=iPos.x*3.7+iC0.r*9.;
  if(va>0){ if(((int(iMs.x+.5)>>va)&1)==0){ gl_Position=vec4(2.,2.,2.,1.); return; } }
  vec3 pv=uPiv[part]; mat3 R=mat3(1.);
  ${MOVES[kind] ? MOVES[kind] : kind === 'bird' ? `
  if(part==2||part==3){ float s=part==2?1.:-1.; float a=w>.02?sin(ph)*1.0*w+.15*w:-1.35; R=rz(a*s); p=pv+R*(p-pv); n=R*n; if(w<=.02){ p.x=clamp(p.x,-.075,.075); p.z-=.03; } } if(part==1&&w<.02){ float a=max(0.,sin(uTime*3.+sd*5.))*max(0.,sin(uTime*.7+sd))*1.3; R=rx(a); p=pv+R*(p-pv); n=R*n; }`
  : kind === 'beast' ? `
  float a=0.; if(part==4) a=sin(ph)*.5*w; else if(part==5) a=-sin(ph)*.5*w; else if(part==2) a=-sin(ph+.5)*.5*w; else if(part==3) a=sin(ph+.5)*.5*w; else if(part==1) a=sin(ph*2.)*.05*w+sin(uTime*.6+sd)*.07+tk; if(part>0&&part<6){ R=rx(a); p=pv+R*(p-pv); n=R*n; } if(part==9){ R=rz(sin(uTime*2.1+sd)*.35); p=pv+R*(p-pv); n=R*n; } p.y+=abs(cos(ph))*.03*w;`
  : `
  float s=sin(ph), t=uTime+sd; float a=0.;
  if(part==4) a=s*.62*w; else if(part==5) a=-s*.62*w; else if(part==2||part==3){ float k=part==2?-1.:1.; a=k*s*.5*w+sin(t*1.1)*.03; float g=tk*(.55+.45*sin(t*2.9+k*1.4)); a-=g*(part==3?1.15:.55); if(pose==1&&part==2) a=-2.75+.06*s*w; if(pose==2) a=-.95; if(pose==3&&part==3) a=-1.1; if(pose==4) a=-1.25+.1*sin(t*5.+k); if(pose==5&&part==3) a=-2.3+.35*sin(t*6.); if(pose==6) a=-2.7+k*.2+.05*s*w; if(pose==7&&part==2) a=-2.75; }
  if(part==6){ float q=clamp((.95-p.y)*1.1,0.,1.); p.x+=sin(ph)*.05*w*q; p.z+=-.05*w*q+cos(ph*2.)*.02*w*q; p.xz*=1.+.10*w*q; }
  if(part==1){ float nod=tk*sin(t*3.7)*.10+sin(t*.5)*.03; if(pose==7) nod=-.5; mat3 H=ry(sin(t*.37)*.35*(1.-w)+sin(t*2.3)*.10*tk)*rx(nod); vec3 c=(p-pv)*iMs.z; p=pv+H*c; n=H*n; }
  if(part==2||part==3||part==4||part==5){ R=rx(a); if(pose==2||pose==4){ R=ry((part==2?-.45:.45))*R; } p=pv+R*(p-pv); n=R*n; }
  if(part!=4&&part!=5){ mat3 L=rz(s*.035*w)*rx(.05*w); p=L*p; n=L*n; } p.y+=abs(cos(ph))*.045*w+(part==0||part==1?sin(t*1.6)*.006:0.);
  if(part==7){ p.y+=(iMs.z-1.)*.35+sin(ph*2.)*.01*w; }`}
  p*=iMs.y; mat3 Y=ry(iPos.w); p=Y*p+iPos.xyz; n=Y*n; vN=n; vP=p; vS=aCol.a; vLp=iLp; ${depth ? '' : 'vec3 c=slot(sl); vC=c*c;'} vG=(sl==7)?.92:(sl==5||sl==0||sl==2||sl==13)?.22:(sl==10||sl==6)?.45:.12;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;

export class Rig {
  constructor(scene, casters, buf, piv, kind, max) {
    const g = new THREE.InstancedBufferGeometry(), n = buf.n; g.setAttribute('position', new THREE.BufferAttribute(buf.pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(buf.nor.slice(0, n * 4), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(buf.mat.slice(0, n * 4), 4, false)); g.setAttribute('aCol', new THREE.BufferAttribute(buf.col.slice(0, n * 4), 4, true)); g.setIndex(buf.idx);
    this.a = {}; const add = (k, s, T, nz) => { const a = new THREE.InstancedBufferAttribute(new T(max * s), s, nz); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.a[k] = a; }; add('iPos', 4, Float32Array); add('iAn', 4, Float32Array); add('iMs', 4, Float32Array); add('iLp', 1, Float32Array); for (const k of ['iC0', 'iC1', 'iC2', 'iC3']) add(k, 4, Uint8Array, true);
    const P = Array.from({ length: 12 }, (_, i) => new THREE.Vector3(...(piv[i] || [0, 0, 0]))), uniforms = { ...U, uPiv: { value: P } };
    this.mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: VS(kind), fragmentShader: LIGHT + `in vec3 vN,vP,vC; in float vS,vG,vLp; out vec4 o; void main(){ vec3 N=normalize(vN); float sh=sunShadow(vP,N); vec3 c=shade(vC,N,vP,vS*.92+.08*clamp(vP.y,0.,1.),vG,vec3(vLp),0.,sh); vec3 V=normalize(uCam-vP); c+=vC*(uSky*.30+uSunCol*.055)*(.5+.5*max(dot(N,V),0.)); c+=vC*uSunCol*.20*pow(1.-max(dot(N,V),0.),2.)*(.35+.65*sh); o=vec4(fogged(c,vP),1.); }` });
    const depth = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: VS(kind, true), fragmentShader: 'out vec4 o; void main(){ o=vec4(1.); }' });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.userData = { main: this.mat, depth }; scene.add(this.mesh); casters.push(this.mesh); this.max = max; this.n = 0; this.g = g;
  }
  begin() { this.n = 0; }
  put(a) {
    if (this.n >= this.max) return; const i = this.n++, A = this.a; A.iPos.array.set([a.x, a.y || 0, a.z, a.yaw], i * 4); A.iAn.array.set([a.ph || 0, a.walk || 0, a.talk || 0, a.pose || 0], i * 4); A.iMs.array.set([a.mask || 0, a.scale || 1, a.head || 1, a.grey || 0], i * 4); A.iLp.array[i] = a.lp || 0;
    const c = a.c, x = c[4] === undefined ? 0xffffff : c[4]; for (let k = 0; k < 4; k++) { const h = c[k], d = A['iC' + k].array; d[i * 4] = h >> 16 & 255; d[i * 4 + 1] = h >> 8 & 255; d[i * 4 + 2] = h & 255; d[i * 4 + 3] = k === 0 ? x >> 16 & 255 : k === 1 ? x >> 8 & 255 : k === 2 ? x & 255 : 255; }
  }
  end() { this.g.instanceCount = this.n; for (const k in this.a) { const a = this.a[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } this.mesh.visible = this.n > 0; }
}

const MP = { 1: [0, 1.42, 0], 2: [.21, 1.35, 0], 3: [-.21, 1.35, 0], 4: [.092, .86, 0], 5: [-.092, .86, 0], 6: [0, .95, 0] }, SP = { 1: [0, .72, 0], 2: [.21, .65, 0], 3: [-.21, .65, 0] };
export class Crowd {
  constructor(scene, casters) {
    const R = (b, p, k, n) => new Rig(scene, casters, b, p, k, n), B = (k, n, kind = 'beast') => { const [b, p] = beast(k); return R(b, p, kind, n); };
    this.rigs = { man: R(manGeo(), MP, 'person', 90), sit: R(seatGeo(), SP, 'person', 40), woman: R(womanGeo(), { ...MP, 1: [0, 1.40, 0], 2: [.185, 1.33, 0], 3: [-.185, 1.33, 0] }, 'person', 50), bull: B('bull', 8), horse: B('horse', 4), elephant: B('elephant', 6, 'giant'), cat: B('cat', 4), goat: B('goat', 8), dog: B('dog', 8), monkey: B('monkey', 10), peacock: B('peacock', 4), hen: B('hen', 16), bird: B('bird', 130, 'bird') }; for (const k in BEASTS) { const [n, geo, kind = 'beast'] = BEASTS[k], [b, p] = geo(); this.rigs[k] = R(b, p, kind, n); }
  }
  draw(list, z0, z1, lampAt, night) { for (const k in this.rigs) this.rigs[k].begin(); for (const a of list) if (!a.hidden && a.z < z0 && a.z > z1) { if (night > .02) { if (a._lx === undefined || Math.abs(a._lx - a.x) + Math.abs(a._lz - a.z) > .25) { a._lx = a.x; a._lz = a.z; a.lp = Math.sqrt(clamp(lampAt(a.x, (a.y || 0) + 1.2, a.z))); } } this.rigs[a.rig || 'man'].put(a); } for (const k in this.rigs) this.rigs[k].end(); }
}

// ---- wardrobe ---------------------------------------------------------------------------------------------
const SKIN = [0xdfb08c, 0xd6a47e, 0xe5bb98, 0xcf9c76, 0xe9c2a2, 0xd2a07a], PALE = [0xffd8c4, 0xfccdb6, 0xffdfcc];
const BRIGHT = [0xc8202c, 0xf09a10, 0x0f8a80, 0xc82a78, 0x2a50b8, 0x7a2a98, 0xe8601c, 0x1f9048, 0xf4c838, 0xe84a68, 0x14a0a8, 0xa81838], WHITES = [0xf8f0e0, 0xf0e4cc, 0xfffaf0, 0xe8dcc4];
export function dress(kind, r) {
  const p = r.pick, sk = p(SKIN), base = { rig: 'man', scale: r.f(1.14, 1.26), head: r.f(1.08, 1.18), grey: r.chance(.2) ? r.f(.5, 1) : 0, ph: r() * 6 };
  switch (kind) {
    case 'merchant': return { ...base, c: [p([0xf4e8d0, 0xe8d0a8, 0x2a2a3a, 0x7a2030, 0x1f5a58, 0xd8c4a0]), p(WHITES), p(BRIGHT), sk, 0xf0e0c0], mask: mask('pagdi', 'coat', 'dhoti', 'tache', ...(r.chance(.45) ? ['shawl'] : []), ...(r.chance(.4) ? ['belly'] : []), ...(r.chance(.25) ? ['specs'] : []), ...(r.chance(.25) ? ['cane'] : [])) };
    case 'marwari': return { ...base, c: [p(WHITES), p(WHITES), p([0xe8a010, 0xd82040, 0xf06a18, 0xd8308a]), sk], mask: mask('turban', 'coat', 'dhoti', 'tache', 'sash') };
    case 'clerk': return { ...base, c: [p([0x2a2628, 0x3a3430, 0x4a4438]), p(WHITES), p([0x8a1a20, 0x1a3a5a]), sk], mask: mask('cap', 'suit', 'dhoti', 'tache', ...(r.chance(.6) ? ['specs'] : []), ...(r.chance(.5) ? ['satchel'] : [])) };
    case 'hamal': return { ...base, c: [p([0xc83020, 0xb8482c, 0x8a5a3a, 0xd8b890, 0x3a6a78]), p([0xe0ccac, 0xc8b090]), p(BRIGHT), p(SKIN.slice(1)), p([0xe8d0a0, 0xc88a50, 0xf4ecd8, 0xb8482c, 0x3a6aa0, 0xd8a838])], pose: 1, mask: mask('bundle', 'dhoti', 'sash', r.chance(.5) ? 'turban' : 'hair', ...(r.chance(.6) ? ['tache'] : [])) - 0 };
    case 'plain': return { ...base, c: [p([0xf4ecd8, 0xd8e0d8, 0xe8c890, 0x9cb8c8, 0xd89a70]), p(WHITES), p(BRIGHT), sk], mask: mask('dhoti', p(['turban', 'cap', 'hair', 'pagdi']), ...(r.chance(.6) ? ['tache'] : []), ...(r.chance(.4) ? ['shawl'] : [])) };
    case 'muslim': return { ...base, c: [p([0xf4ecd8, 0x3a6a5a, 0x2a3a5a, 0xe0d0b0]), p(WHITES), p(BRIGHT), sk], mask: mask(p(['fez', 'skull']), 'coat', 'trousers', p(['beard', 'tache'])) };
    case 'parsi': return { ...base, c: [p([0xf8f4e8, 0x2a2830]), p([0x2a2830, 0xf0e8d8]), 0x7a1a28, p([0xf0c8a4, 0xe6b890])], mask: mask('parsi', 'suit', 'trousers', 'tache', ...(r.chance(.5) ? ['cane'] : [])) };
    case 'british': return { ...base, scale: r.f(1.1, 1.18), c: [p([0xf0e4c4, 0xe4d4b0, 0xd8c8a0]), p([0xf0e4c4, 0xe4d4b0]), p([0x7a1a28, 0x1a3a6a, 0x2a5a3a]), p(PALE), 0xf4e8c8], grey: r.f(.1, .6), mask: mask('topi', 'suit', 'trousers', ...(r.chance(.7) ? ['tache'] : []), ...(r.chance(.4) ? ['cane'] : [])) };
    case 'sailor': return { ...base, c: [0x24406a, 0xf4f0e4, 0xf4f0e4, r.chance(.5) ? p(PALE) : sk, 0xf4f0e4], mask: mask('skull', 'trousers', 'sash') };
    case 'boy': return { ...base, scale: r.f(.76, .88), head: 1.40, grey: 0, c: [p(BRIGHT), p([0xe8d8b8, 0x8a6a48, 0x3a4a6a]), p(BRIGHT), sk], mask: mask(r.chance(.3) ? 'skull' : 'hair', 'trousers') };
    case 'girl': return { ...base, rig: 'woman', scale: r.f(.76, .86), head: 1.38, grey: 0, c: [p(BRIGHT), p(BRIGHT), 0xf4c850, sk], mask: mask('bun', 'flowers') };
    case 'woman': return { ...base, rig: 'woman', scale: r.f(1.0, 1.08), c: [p(BRIGHT), p(BRIGHT), p([0xf4c850, 0xf4c850, 0xffe8c0, 0xe84a68]), sk], mask: r.chance(.6) ? mask('veil') : mask('bun', 'flowers') };
    case 'potwoman': return { ...dress('woman', r), pose: 1, mask: mask('veil', 'pot') };
    case 'basketwoman': return { ...dress('woman', r), pose: 1, mask: mask('bun', 'wbasket'), c: [p(BRIGHT), p(BRIGHT), p([0xffa010, 0xe82050, 0xffd020]), sk, p([0xffc020, 0xf06a18, 0xffffff, 0x8ac040, 0xe83050])] };
    case 'memsahib': return { ...base, rig: 'woman', scale: 1.08, grey: .3, c: [p([0xf8f4e8, 0xd8e8e8, 0xf4d8d8, 0xe0e8c8]), p([0xf8f4e8, 0xf4e0e0]), p([0xe87a90, 0x7ab0c0, 0xc8a0d0]), p(PALE), 0xfff8ec], mask: mask('hat', ...(r.chance(.6) ? ['parasol'] : [])), pose: 0 };
  }
}
export { BRIGHT, WHITES, SKIN, PALE };
