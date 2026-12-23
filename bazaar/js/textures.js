// Every texture in the game is painted here at load, 256 px square, with the light
// painted into it — the way it was done around 2003.
import * as THREE from '../vendor/three.module.min.js';
import { rng, TAU, PI, css, mixHex, clamp } from './util.js';
import { carve, CUTS } from './carving.js';
import { rajLayers, RAJCUTS } from './rajpaint.js';
import { signLayers, SIGNCUTS } from './signpaint.js';

const S = 256;
const names = [];
const painters = [];
export const L = {};               // name -> layer index
const def = (name, fn) => { L[name] = names.length; names.push(name); painters.push(fn); };

// tileable value noise
function noiseTile(r, cells) {
  const g = Array.from({ length: cells * cells }, () => r());
  return (x, y) => {
    x = (x / S) * cells; y = (y / S) * cells;
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = g[(yi % cells) * cells + xi % cells], b = g[(yi % cells) * cells + (xi + 1) % cells];
    const c = g[((yi + 1) % cells) * cells + xi % cells], d = g[((yi + 1) % cells) * cells + (xi + 1) % cells];
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
  };
}
// multiply painterly variation into whatever has been drawn
function weather(c, r, amt = 0.2, fine = 0.08, warm = 0) {
  const im = c.getImageData(0, 0, S, S), d = im.data;
  const n1 = noiseTile(r, 4), n2 = noiseTile(r, 13), n3 = noiseTile(r, 41);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) {
    const n = (n1(x, y) * 0.55 + n2(x, y) * 0.3 + n3(x, y) * 0.15 - 0.5) * 2 * amt + (r() - 0.5) * fine;
    const k = 1 + n;
    d[i] = clamp(d[i] * k * (1 + warm * n), 0, 255); d[i + 1] = clamp(d[i + 1] * k, 0, 255); d[i + 2] = clamp(d[i + 2] * k * (1 - warm * n), 0, 255);
  }
  c.putImageData(im, 0, 0);
}
function alphaMask(c, fn) { // tint mask in alpha
  const im = c.getImageData(0, 0, S, S), d = im.data;
  for (let i = 0, y = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) d[i + 3] = fn(d[i], d[i + 1], d[i + 2], x, y);
  return im;
}
const fill = (c, h) => { c.fillStyle = typeof h === 'number' ? css(h) : h; c.fillRect(0, 0, S, S); };
const rect = (c, x, y, w, h, f) => { c.fillStyle = typeof f === 'number' ? css(f) : f; c.fillRect(x, y, w, h); };
const circ = (c, x, y, r, f) => { c.fillStyle = typeof f === 'number' ? css(f) : f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const ell = (c, x, y, rx, ry, a, f) => { c.fillStyle = typeof f === 'number' ? css(f) : f; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const wrapped = (x, y, m, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (x + dx > -m && x + dx < S + m && y + dy > -m && y + dy < S + m) f(x + dx, y + dy); };
const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, h, a = 1]) => g.addColorStop(o, css(h, a))); return g; };

// ---- surfaces ---------------------------------------------------------------
def('plain', (c, r) => { fill(c, 0xf4f1ec); weather(c, r, 0.05, 0.03); });
def('plaster', (c, r) => {
  fill(c, 0xe9e4da);
  for (let i = 0; i < 26; i++) { const x = r() * S, w = r.f(3, 16), y = r() * S, h = r.f(40, 170); wrapped(x, y, 180, (X, Y) => { c.fillStyle = lg(c, 0, Y, 0, Y + h, [[0, 0x6a5a4c, r.f(.08, .2)], [1, 0x6a5a4c, 0]]); c.fillRect(X, Y, w, h); }); }
  for (let i = 0; i < 9; i++) { const x = r() * S, y = r() * S; wrapped(x, y, 40, (X, Y) => { c.fillStyle = css(0xffffff, .25); c.beginPath(); for (let k = 0; k < 9; k++) c.lineTo(X + Math.cos(k / 9 * TAU) * r.f(8, 22), Y + Math.sin(k / 9 * TAU) * r.f(6, 16)); c.fill(); }); }
  c.strokeStyle = css(0x4a3a30, .28); c.lineWidth = 1;
  for (let i = 0; i < 5; i++) { let x = r() * S, y = r() * S; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) c.lineTo(x += r.f(-9, 9), y += r.f(2, 12)); c.stroke(); }
  weather(c, r, 0.17, 0.05, .1);
});
def('stone', (c, r) => {
  fill(c, 0x54463c);
  for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) {
    const x = i * 128 + (j % 2) * 64, y = j * 64, t = r.f(.0, 1), col = mixHex(0xd9c7a4, 0xb79f84, t);
    c.fillStyle = lg(c, 0, y, 0, y + 64, [[0, mixHex(col, 0xfff2d8, .45)], [.18, col], [1, mixHex(col, 0x5a4436, .35)]]);
    c.fillRect(x + 2, y + 2, 124, 60);
    for (let k = 0; k < 26; k++) circ(c, x + r.f(6, 122), y + r.f(6, 58), r.f(.6, 2.2), css(r.chance(.5) ? 0x5b4738 : 0xfff3da, .25));
  }
  weather(c, r, 0.18, 0.06);
});
def('tiles', (c, r) => { // country tiles, sixty monsoons old
  fill(c, 0x2a1812); const n = 6, w = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * w, y = j * w, col = r.pick([0x8c4c34, 0x7a4230, 0x9c5a3c, 0x6e4636, 0x86583e, 0x64483a, 0x94603f, 0xa86a48, 0x5c4a3c]);
    c.fillStyle = lg(c, x, 0, x + w, 0, [[0, mixHex(col, 0x1c0e0a, .6)], [.25, col], [.45, mixHex(col, 0xf0c090, .26)], [.7, col], [1, mixHex(col, 0x1c0e0a, .55)]]); c.fillRect(x + 1, y, w - 2, w - 3);
    c.fillStyle = lg(c, 0, y, 0, y + w, [[0, 0x140806, .6], [.3, 0x140806, 0], [.85, 0xf0d0a0, 0], [.95, 0xf0d0a0, .22], [1, 0x140806, .5]]); c.fillRect(x, y, w, w); }
  for (let i = 0; i < 16; i++) { const x = r() * S, y = r() * S, q = r.f(8, 30); wrapped(x, y, 40, (X, Y) => { const g = c.createRadialGradient(X, Y, 0, X, Y, q), k = r.chance(.5) ? 0x6a7048 : 0x2a2420; g.addColorStop(0, css(k, .34)); g.addColorStop(1, css(k, 0)); c.fillStyle = g; c.fillRect(X - q, Y - q, q * 2, q * 2); }); }
  weather(c, r, .12, .05);
});
def('planks', (c, r) => {
  const n = 6, w = S / n;
  for (let i = 0; i < n; i++) {
    const b = r.f(-.12, .12), col = mixHex(0xd8b894, b > 0 ? 0xffe6c0 : 0x7a5638, Math.abs(b) * 2.5);
    c.fillStyle = lg(c, i * w, 0, i * w + w, 0, [[0, mixHex(col, 0x3a2416, .5)], [.12, col], [.8, col], [1, mixHex(col, 0x3a2416, .65)]]);
    c.fillRect(i * w, 0, w, S);
    c.strokeStyle = css(0x5b3a22, .35);
    for (let k = 0; k < 6; k++) { const x = i * w + r.f(5, w - 5); c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + r.f(-4, 4), 80, x + r.f(-4, 4), 170, x, S); c.lineWidth = r.f(.5, 1.6); c.stroke(); }
    rect(c, i * w, r() * S, w, 2, css(0x2a180e, .6));
  }
  weather(c, r, 0.16, 0.06);
});
def('carved', (c, r) => { // carved teak
  fill(c, 0xb98a5c);
  const lite = css(0xf3cf98, .85), dark = css(0x3c1f10, .8);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const X = i * 128 + 64, Y = j * 128 + 64;
    rect(c, X - 62, Y - 62, 124, 124, css(0x8b5c38)); rect(c, X - 58, Y - 58, 116, 116, css(0xa8754a));
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.save(); c.translate(X, Y); c.rotate(a); ell(c, 34, 2, 17, 7, 0, dark); ell(c, 33, -1, 15, 5.4, 0, css(0xc89662)); ell(c, 31, -3, 9, 2, 0, lite); c.restore(); }
    circ(c, X, Y, 15, dark); circ(c, X, Y - 1, 12, css(0xcf9c66)); circ(c, X - 3, Y - 4, 5, lite);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { circ(c, X + a * 48, Y + b * 48, 8, dark); circ(c, X + a * 48 - 1, Y + b * 48 - 2, 5.5, css(0xd6a873)); }
  }
  for (let i = 0; i < 16; i++) for (const y of [0, 128]) { rect(c, i * 16 + 1, y, 12, 5, css(0xe2b47c)); rect(c, i * 16 + 13, y, 3, 7, dark); }
  weather(c, r, 0.14, 0.05);
});
const ogee = (c, x, w, y0, y1) => { const m = x + w / 2, h = Math.min(w * .75, (y1 - y0) * .5); c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y0 + h); c.quadraticCurveTo(x + w * .02, y0 + h * .45, x + w * .22, y0 + h * .42); c.quadraticCurveTo(x + w * .30, y0 + h * .20, m, y0); c.quadraticCurveTo(x + w * .70, y0 + h * .20, x + w * .78, y0 + h * .42); c.quadraticCurveTo(x + w * .98, y0 + h * .45, x + w, y0 + h); c.lineTo(x + w, y1); c.closePath(); };
def('shutter', (c, r) => { // carved double doors under a scalloped arch, painted
  fill(c, 0xb8ac98); for (const X of [0, 128]) { rect(c, X + 3, 3, 122, S - 6, 0xe8e0d0); rect(c, X + 12, 12, 104, S - 24, 0x8a7e6c); c.save(); ogee(c, X + 18, 92, 20, 150); c.fillStyle = css(0x3a2c22); c.fill(); c.clip(); c.strokeStyle = css(0xe2d6c0); c.lineWidth = 4; for (let k = -10; k < 14; k++) { c.beginPath(); c.moveTo(X + k * 16, 12); c.lineTo(X + k * 16 + 150, 162); c.moveTo(X + k * 16 + 150, 12); c.lineTo(X + k * 16, 162); c.stroke(); } c.restore(); ogee(c, X + 18, 92, 20, 150); c.strokeStyle = css(0xfaf4e6); c.lineWidth = 5; c.stroke();
    for (const [y, h] of [[158, 38], [202, 40]]) { rect(c, X + 18, y, 92, h, 0xe6dcc8); c.strokeStyle = css(0x7a6e5c); c.lineWidth = 3; c.strokeRect(X + 22, y + 4, 84, h - 8); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(c, X + 64 + Math.cos(a) * 11, y + h / 2 + Math.sin(a) * 9, 6, 3, a, 0x9a8c76); } circ(c, X + 64, y + h / 2, 4, 0xfaf4e6); } } rect(c, 125, 0, 6, S, 0x3a2e24); for (const y of [60, 128, 200]) for (const x of [120, 136]) circ(c, x, y, 4, 0xd8a848); weather(c, r, .12, .05);
});
def('cobble', (c, r) => {
  const n = 9, pts = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pts.push([(i + .5 + r.f(-.32, .32) + (j % 2) * .5) * S / n, (j + .5 + r.f(-.3, .3)) * S / n, r()]);
  const im = c.createImageData(S, S), d = im.data, pal = [[214, 188, 150], [196, 170, 140], [224, 204, 168], [182, 156, 134], [206, 176, 132]];
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) {
    let a = 1e9, b = 1e9, bi = 0, bx = 0, by = 0;
    for (let k = 0; k < pts.length; k++) { let dx = x - pts[k][0], dy = y - pts[k][1]; if (dx > 128) dx -= S; if (dx < -128) dx += S; if (dy > 128) dy -= S; if (dy < -128) dy += S; const q = dx * dx * .92 + dy * dy * 1.15; if (q < a) { b = a; a = q; bi = k; bx = dx; by = dy; } else if (q < b) b = q; }
    const e = Math.sqrt(b) - Math.sqrt(a), t = clamp(e / 7), p = pal[Math.floor(pts[bi][2] * 5)], v = .62 + pts[bi][2] * .3;
    let l = (.3 + .7 * t * (2 - t)) * v + (-by * .009 - bx * .004) * t; if (e < 2) l *= .55;
    d[i] = clamp(p[0] * l * 1.1, 0, 255); d[i + 1] = clamp(p[1] * l * 1.06, 0, 255); d[i + 2] = clamp(p[2] * l * 1.05, 0, 255); d[i + 3] = 255;
  }
  c.putImageData(im, 0, 0); weather(c, r, 0.2, 0.08);
});
def('earth', (c, r) => {
  fill(c, 0xd6b183);
  for (let i = 0; i < 260; i++) { const x = r() * S, y = r() * S, q = r.f(1, 5); wrapped(x, y, 8, (X, Y) => { ell(c, X + 1, Y + 1.4, q, q * .7, 0, css(0x6a4a30, .35)); ell(c, X, Y, q, q * .7, 0, css(r.pick([0xe9cfa4, 0xc49a6c, 0xb98c62, 0xf2dcb4]), .7)); }); }
  c.lineWidth = 1.2; for (let i = 0; i < 46; i++) { const x = r() * S, y = r() * S, a = r() * PI; c.strokeStyle = css(0xf5dc96, .75); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); c.stroke(); }
  weather(c, r, 0.3, 0.08, .1);
});
def('terrace', (c, r) => { fill(c, 0xd9cdb8); for (let i = 0; i < 14; i++) { const x = r() * S, y = r() * S, q = r.f(14, 50); wrapped(x, y, 60, (X, Y) => { const g = c.createRadialGradient(X, Y, q * .2, X, Y, q); g.addColorStop(0, css(0x7a6a58, .22)); g.addColorStop(1, css(0x7a6a58, 0)); c.fillStyle = g; c.fillRect(X - q, Y - q, q * 2, q * 2); }); } c.strokeStyle = css(0x6a5a48, .35); c.lineWidth = 2; c.strokeRect(0, 0, S, S); c.beginPath(); c.moveTo(128, 0); c.lineTo(128, S); c.moveTo(0, 128); c.lineTo(S, 128); c.stroke(); weather(c, r, 0.2, 0.06); });
// ---- cloth --------------------------------------------------------------------
def('stripe', (c, r) => { // awning: tinted stripe / cream stripe. mask in alpha
  for (let i = 0; i < 4; i++) { rect(c, i * 64, 0, 32, S, 0xf2efe8); rect(c, i * 64 + 32, 0, 32, S, 0xfff0d0); }
  for (let i = 0; i < 5; i++) { const x = i * 51 + 20; c.fillStyle = lg(c, x - 18, 0, x + 18, 0, [[0, 0x3a2a1c, 0], [.5, 0x3a2a1c, .16], [1, 0x3a2a1c, 0]]); c.fillRect(x - 18, 0, 36, S); }
  weather(c, r, 0.1, 0.05);
  return alphaMask(c, (R, G, B, x) => (x % 64) < 32 ? 255 : 0);
});
def('scallop', (c, r) => { // cutout valance
  c.clearRect(0, 0, S, S);
  for (let i = 0; i < 8; i++) { const col = i % 2 ? 0xfff0d0 : 0xe8e4dc; c.fillStyle = css(col); c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 160); c.arc(i * 32 + 16, 160, 16, PI, 0, true); c.lineTo(i * 32 + 32, 0); c.fill(); c.strokeStyle = css(0xc9962e); c.lineWidth = 6; c.beginPath(); c.arc(i * 32 + 16, 160, 13, PI, 0, true); c.stroke(); circ(c, i * 32 + 16, 190, 7, 0xd9a83a); }
});
def('weave', (c, r) => { fill(c, 0xe8e4dc); for (let i = 0; i < S; i += 4) { rect(c, 0, i, S, 1.5, css(0x5a4a3c, .18)); rect(c, i, 0, 1.5, S, css(0x5a4a3c, .13)); } for (let i = 0; i < 6; i++) { const x = i * 43 + 14; c.fillStyle = lg(c, x - 16, 0, x + 16, 0, [[0, 0xffffff, 0], [.5, 0xffffff, .28], [1, 0x2a1a10, .12]]); c.fillRect(x - 16, 0, 32, S); } weather(c, r, 0.1, 0.06); });
const gold = css(0xf4c95c), goldD = css(0xa8741c);
def('bandhani', (c, r) => { // tie-dye dots, mask: dots untinted
  fill(c, 0xe6e0d8); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = i * 16 + 8, y = j * 16 + 8, m = Math.hypot((i % 8) - 3.5, (j % 8) - 3.5); if (m < 1.2 || (m > 2.4 && m < 3.4) || m > 4.4) { circ(c, x, y, 4, 0xffe9b8); circ(c, x, y, 1.5, 0xb02a2a); } } rect(c, 0, 0, S, 7, gold); rect(c, 0, 9, S, 3, goldD); weather(c, r, .1, .04); return alphaMask(c, (R, G, B) => (R > 200 && B < R * .86) ? 0 : 255);
});
def('paisley', (c, r) => {
  fill(c, 0xe2dcd2);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 32; for (const dx of [0, -S]) { c.save(); c.translate(x + dx, y); c.rotate(j % 2 ? .5 : -.5); c.scale(j % 2 ? 1 : -1, 1); const p = k => { c.beginPath(); c.moveTo(0, -24 * k); c.bezierCurveTo(20 * k, -14 * k, 18 * k, 18 * k, 0, 18 * k); c.bezierCurveTo(-18 * k, 18 * k, -14 * k, -6 * k, 0, -24 * k); c.fill(); }; c.fillStyle = gold; p(1); c.fillStyle = css(0xc0392b); p(.72); c.fillStyle = css(0xffe7b0); p(.46); circ(c, 0, 6, 4, 0x1f7a6c); c.restore(); } }
  rect(c, 0, 0, S, 10, gold); for (let i = 0; i < 16; i++) circ(c, i * 16 + 8, 5, 3, 0xb03028); weather(c, r, .1, .04); return alphaMask(c, (R, G, B, x, y) => (y < 10 || B < R * .82 || R - G > 70 || G - R > 30) ? 0 : 255);
});
def('ajrakh', (c, r) => { fill(c, 0x1d2f66); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + 32, y = j * 64 + 32; rect(c, x - 32, y - 32, 64, 3, 0xf0e2c0); rect(c, x - 32, y - 32, 3, 64, 0xf0e2c0); circ(c, x, y, 24, 0x9c2a22); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; circ(c, x + Math.cos(a) * 16, y + Math.sin(a) * 16, 5, 0xf0e2c0); circ(c, x + Math.cos(a) * 16, y + Math.sin(a) * 16, 2.5, 0x15224c); } circ(c, x, y, 7, 0xf0e2c0); circ(c, x, y, 4, 0x9c2a22); } weather(c, r, .14, .05); return alphaMask(c, () => 0); });
def('rug', (c, r) => { // 0..1 Persian carpet; field colour is tintable
  fill(c, 0x7a1420); rect(c, 8, 8, 240, 240, 0xe7c88c); rect(c, 12, 12, 232, 232, 0x16264c); for (let i = 0; i < 15; i++) for (const [x, y] of [[i * 15.6 + 19, 22], [i * 15.6 + 19, 234], [22, i * 15.6 + 19], [234, i * 15.6 + 19]]) { circ(c, x, y, 5, i % 2 ? 0xd9563c : 0xe7c88c); circ(c, x, y, 2, 0x16264c); }
  rect(c, 34, 34, 188, 188, 0xe7c88c); rect(c, 38, 38, 180, 180, 0xe0dcd4);
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = a ? 218 : 38, y = b ? 218 : 38; c.save(); c.beginPath(); c.rect(38, 38, 180, 180); c.clip(); circ(c, x, y, 46, 0x16264c); circ(c, x, y, 40, 0xd9a84c); circ(c, x, y, 34, 0x1f5a5c); c.restore(); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; ell(c, 128 + Math.cos(a) * 44, 128 + Math.sin(a) * 44, 14, 6, a, 0xe7c88c); } circ(c, 128, 128, 42, 0x16264c); circ(c, 128, 128, 34, 0xc8472f); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(c, 128 + Math.cos(a) * 18, 128 + Math.sin(a) * 18, 11, 5, a, 0xf0d9a0); } circ(c, 128, 128, 9, 0x16264c);
  for (let i = 0; i < 60; i++) { const x = r.f(46, 210), y = r.f(46, 210); if (Math.hypot(x - 128, y - 128) > 62) { circ(c, x, y, 3, r.pick([0xe7c88c, 0x1f5a5c, 0x16264c])); } }
  weather(c, r, .14, .08); return alphaMask(c, (R, G, B, x, y) => (Math.abs(R - B) < 32 && R > 150) ? 255 : 0);
});
def('gunny', (c, r) => { fill(c, 0xc9a874); for (let j = 0; j < S; j += 6) for (let i = 0; i < S; i += 6) { rect(c, i, j, 5, 3, css((i + j) % 12 ? 0xe2c492 : 0xa9855a, .7)); } c.fillStyle = css(0x2b3f77, .55); c.font = '700 34px Rozha One, serif'; c.textAlign = 'center'; c.fillText('A1', 70, 80); c.fillText('BOMBAY', 150, 180); weather(c, r, .24, .08); });
def('fluff', (c, r) => { fill(c, 0xf1ece2); for (let i = 0; i < 130; i++) { const x = r() * S, y = r() * S, q = r.f(8, 24); wrapped(x, y, 26, (X, Y) => { const g = c.createRadialGradient(X - q * .3, Y - q * .4, 1, X, Y, q); g.addColorStop(0, css(0xffffff, .9)); g.addColorStop(.7, css(0xe9e2d6, .5)); g.addColorStop(1, css(0x9b8f86, 0)); c.fillStyle = g; c.fillRect(X - q, Y - q, q * 2, q * 2); }); } weather(c, r, .07, .03); });
def('basket', (c, r) => { fill(c, 0x6a4424); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const o = (i + j) % 2; c.fillStyle = o ? lg(c, 0, j * 16, 0, j * 16 + 16, [[0, 0x8a5c30], [.4, 0xe6b974], [1, 0x7a4e28]]) : lg(c, i * 16, 0, i * 16 + 16, 0, [[0, 0x7a4e28], [.5, 0xd0a05e], [1, 0x6a4020]]); c.fillRect(i * 16 + .7, j * 16 + .7, 14.6, 14.6); } weather(c, r, .16, .06); });
def('mound', (c, r) => { fill(c, 0xe6e2da); for (let i = 0; i < 1500; i++) circ(c, r() * S, r() * S, r.f(.6, 2.3), css(r.chance(.5) ? 0xffffff : 0x54402e, .28)); weather(c, r, .16, .1); });
def('brass', (c, r) => { c.fillStyle = lg(c, 0, 0, 0, S, [[0, 0xfff3c4], [.18, 0xe9b84e], [.42, 0x8a5418], [.5, 0x5a3008], [.56, 0xc98a2c], [.8, 0xffe08a], [1, 0xb57a26]]); c.fillRect(0, 0, S, S); for (let i = 0; i < 40; i++) rect(c, 0, r() * S, S, 1, css(0x4a2a08, .16)); weather(c, r, .12, .04); });
// ---- shelves behind the shopkeepers ------------------------------------------------
const shelf = (c, rows, fn) => { fill(c, 0x2c1810); const h = S / rows; for (let j = 0; j < rows; j++) { c.fillStyle = lg(c, 0, j * h, 0, j * h + h, [[0, 0x120806], [1, 0x4a2c1a]]); c.fillRect(0, j * h, S, h); fn(j * h, h); rect(c, 0, j * h + h - 8, S, 8, 0x9c6c40); rect(c, 0, j * h + h - 8, S, 2, 0xdcae74); rect(c, 0, j * h, S, 6, css(0, .45)); } };
def('shelfcloth', (c, r) => shelf(c, 4, (y, h) => { let x = 2; while (x < S - 8) { const w = r.f(20, 40), n = r.i(3, 5), hh = (h - 14) / n; for (let k = 0; k < n; k++) { const col = r.pick([0xd8272f, 0xe8a21c, 0x0f7d78, 0xc72a74, 0x2f4fae, 0xf3e3c2, 0x7a2a8c, 0xe8632a, 0x2f8f4c, 0xf0c9d2]); c.fillStyle = lg(c, 0, y + 6 + k * hh, 0, y + 6 + k * hh + hh, [[0, mixHex(col, 0xffffff, .35)], [.4, col], [1, mixHex(col, 0x120608, .6)]]); c.fillRect(x, y + 6 + k * hh, Math.min(w, S - x - 2) - 1.5, hh - .8); } x += w; } }));
def('shelfjar', (c, r) => shelf(c, 4, (y, h) => { for (let i = 0; i < 8; i++) { const x = i * 32 + 4, col = r.pick([0xd8942c, 0xc4452c, 0xe0c25a, 0x6d8a3a, 0x8b3a26, 0xd9c7a0]), t = r.f(14, 26); rect(c, x, y + h - 8 - t - 14, 24, t + 14, css(0xb9d7d0, .35)); rect(c, x + 1, y + h - 8 - t, 22, t, col); rect(c, x + 3, y + h - 8 - t - 14, 4, t + 14, css(0xffffff, .55)); rect(c, x + 2, y + h - 8 - t - 20, 20, 7, 0xb48434); } }));
def('shelfbrass', (c, r) => shelf(c, 4, (y, h) => { for (let i = 0; i < 6; i++) { const x = i * 43 + 21, q = r.f(12, 19), cy = y + h - 8 - q * .85; c.fillStyle = lg(c, x - q, 0, x + q, 0, [[0, 0x6a3c10], [.3, 0xffe9a0], [.55, 0xd9982e], [1, 0x5a2e0a]]); c.beginPath(); c.ellipse(x, cy, q, q * .85, 0, 0, TAU); c.fill(); c.fillRect(x - q * .45, cy - q * 1.3, q * .9, q * .6); c.fillRect(x - q * .7, cy - q * 1.4, q * 1.4, 4); } }));
def('shelfbook', (c, r) => shelf(c, 5, (y, h) => { let x = 2; while (x < S - 6) { const w = r.f(7, 15), t = r.f(.62, .92) * (h - 10), col = r.pick([0x8c1f22, 0xb23a22, 0x24463f, 0x23355f, 0xc79a4a, 0x5b2b1c, 0xd9c49a, 0x7a1f3a]); c.fillStyle = lg(c, x, 0, x + w, 0, [[0, mixHex(col, 0, .5)], [.35, mixHex(col, 0xffffff, .25)], [1, mixHex(col, 0, .5)]]); c.fillRect(x, y + h - 8 - t, w - 1, t); rect(c, x + 1, y + h - 8 - t * .78, w - 3, 2.4, css(0xf0cf7a, .9)); x += w; } }));
def('shelfbottle', (c, r) => shelf(c, 5, (y, h) => { for (let i = 0; i < 12; i++) { const x = i * 21 + 5, col = r.pick([0xc9325a, 0x2f9c8c, 0xe2a62c, 0x5b57c0, 0xd8743a, 0x86b83c, 0xd45c9c]), t = r.f(16, 27); c.fillStyle = lg(c, x, 0, x + 13, 0, [[0, mixHex(col, 0, .45)], [.3, mixHex(col, 0xffffff, .65)], [.6, col], [1, mixHex(col, 0, .4)]]); c.fillRect(x, y + h - 8 - t, 13, t); rect(c, x + 4, y + h - 8 - t - 7, 5, 7, 0xd9b45a); circ(c, x + 6.5, y + h - 8 - t - 8, 4, 0xf6e6b0); } }));
def('shelfclock', (c, r) => { fill(c, 0x3a2016); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + 32, y = j * 64 + 32, q = r.f(17, 27); circ(c, x + 2, y + 3, q + 3, css(0, .5)); circ(c, x, y, q + 2, r.pick([0xb9842e, 0x6a3c1e, 0xd9b45a])); circ(c, x, y, q - 2, 0xf8efd8); c.strokeStyle = '#1b1210'; c.lineWidth = 2.4; c.beginPath(); const a = r() * TAU, b = r() * TAU; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * q * .78, y + Math.sin(b) * q * .78); c.stroke(); for (let k = 0; k < 12; k++) circ(c, x + Math.cos(k / 12 * TAU) * q * .78, y + Math.sin(k / 12 * TAU) * q * .78, 1.2, 0x1b1210); } });
def('photos', (c, r) => { fill(c, 0x6e2230); for (let i = 0; i < 2000; i++) circ(c, r() * S, r() * S, 1, css(0xd9a050, .1)); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = i * 85 + 10, y = j * 85 + 6, w = r.f(48, 66), h = r.f(60, 72); rect(c, x + 3, y + 4, w, h, css(0, .5)); rect(c, x, y, w, h, 0xc99a44); rect(c, x + 4, y + 4, w - 8, h - 8, 0xefe0c0); rect(c, x + 8, y + 8, w - 16, h - 16, 0xa88a64); circ(c, x + w / 2, y + h * .42, 9, 0x5a4230); ell(c, x + w / 2, y + h * .78, 16, 13, 0, 0x5a4230); circ(c, x + w / 2, y + h * .34, 8, 0x2a1c14); } });
// ---- joinery, windows ------------------------------------------------------------------
def('fanlight', (c, r) => { // stained glass, 0..1
  fill(c, 0x3a2012); const cols = [0xe8332c, 0xf5b51e, 0x1f9d8a, 0x2f62c8, 0xe86a1f, 0x4fb04a];
  for (let k = 0; k < 9; k++) { c.fillStyle = css(cols[k % 6]); c.beginPath(); c.moveTo(128, 250); c.arc(128, 250, 240, PI + k * PI / 9 + .02, PI + (k + 1) * PI / 9 - .02); c.fill(); }
  for (let k = 0; k < 9; k++) { c.fillStyle = css(cols[(k + 3) % 6]); c.beginPath(); c.moveTo(128, 250); c.arc(128, 250, 140, PI + k * PI / 9 + .03, PI + (k + 1) * PI / 9 - .03); c.fill(); }
  circ(c, 128, 250, 52, 0xffe9a8); c.lineWidth = 9; c.strokeStyle = css(0x4a2a16); for (const q of [240, 140, 52]) { c.beginPath(); c.arc(128, 250, q, PI, 0); c.stroke(); }
  c.fillStyle = css(0xffffff, .18); c.fillRect(0, 0, S, 90); weather(c, r, .1, .04);
});
def('window', (c, r) => { // an arched window standing open, colored glass in its head
  fill(c, 0x9a6238); rect(c, 12, 8, 232, 244, 0x5a3218); c.save(); ogee(c, 26, 204, 16, 246); c.fillStyle = lg(c, 0, 16, 0, 246, [[0, 0x2a1a18], [.5, 0x4a2c1c], [1, 0x7a4a26]]); c.fill(); c.clip(); const G = [0xd8542c, 0xf0b43c, 0x2f8a78, 0xb83058, 0x3a5ca0]; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { c.fillStyle = css(G[(i * 2 + j * 3) % 5]); c.fillRect(28 + i * 29, 14 + j * 27, 26, 24); } c.fillStyle = css(0xf0dcb0, .9); c.fillRect(26, 98, 60, 150); c.fillRect(178, 98, 52, 150); for (let k = 0; k < 6; k++) { c.fillStyle = css(0x9a7a50, .35); c.fillRect(30 + k * 10, 98, 4, 150); c.fillRect(182 + k * 8, 98, 3, 150); } c.restore(); ogee(c, 26, 204, 16, 246); c.strokeStyle = css(0xe0a868); c.lineWidth = 7; c.stroke(); for (let k = 0; k < 12; k++) { circ(c, 7, 12 + k * 21, 4, 0xd89a5c); circ(c, 249, 12 + k * 21, 4, 0xd89a5c); } weather(c, r, .1, .04);
});
def('door', (c, r) => { fill(c, 0xdcd4c6); for (const X of [6, 131]) { rect(c, X, 4, 119, 248, 0xc6beb0); for (let j = 0; j < 4; j++) { const y = 12 + j * 60; rect(c, X + 10, y, 99, 50, 0x6e675c); rect(c, X + 14, y + 4, 91, 42, 0xe8e0d2); rect(c, X + 22, y + 11, 75, 28, 0xb3aa9a); circ(c, X + 59, y + 25, 6, 0xb88a34); } } rect(c, 125, 0, 6, S, 0x3a322a); circ(c, 118, 130, 7, 0xe2b654); circ(c, 140, 130, 7, 0xe2b654); weather(c, r, .12, .05); });
def('jali', (c, r) => { c.clearRect(0, 0, S, S); c.lineWidth = 9; for (const [col, o] of [[0x6e5a44, 2], [0xf0e4cc, 0]]) { c.strokeStyle = css(col); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + 32 + o, y = j * 64 + 32 + o; c.beginPath(); for (let k = 0; k < 9; k++) c.lineTo(x + Math.cos(k / 8 * TAU + .39) * 27, y + Math.sin(k / 8 * TAU + .39) * 27); c.stroke(); c.beginPath(); c.moveTo(x - 32, y); c.lineTo(x - 25, y); c.moveTo(x + 25, y); c.lineTo(x + 32, y); c.moveTo(x, y - 32); c.lineTo(x, y - 25); c.moveTo(x, y + 25); c.lineTo(x, y + 32); c.stroke(); } } });
def('iron', (c, r) => { // cast iron balcony rail
  c.clearRect(0, 0, S, S); const st = (w, col) => { c.lineWidth = w; c.strokeStyle = css(col); };
  for (const [w, col, o] of [[11, 0x7c7468, 0], [5, 0xffffff, -1.5]]) { st(w, col); for (let i = 0; i < 4; i++) { const x = i * 64 + 32; c.beginPath(); c.moveTo(x - 32, 0); c.lineTo(x - 32, S); c.stroke(); c.beginPath(); c.arc(x - 12 + o, 70 + o, 15, 0, PI * 1.6); c.stroke(); c.beginPath(); c.arc(x + 12 + o, 110 + o, 15, PI, PI * 2.6); c.stroke(); c.beginPath(); c.ellipse(x + o, 185 + o, 16, 42, 0, 0, TAU); c.stroke(); circ(c, x, 185, 7, col); } c.beginPath(); c.moveTo(0, 10 + o); c.lineTo(S, 10 + o); c.moveTo(0, 38 + o); c.lineTo(S, 38 + o); c.moveTo(0, 240 + o); c.lineTo(S, 240 + o); c.stroke(); }
});
def('baluster', (c, r) => { // a pierced stone parapet, with a leaf-shaped tooth on every panel
  c.clearRect(0, 0, S, S); for (const X of [0, 128]) { c.beginPath(); c.moveTo(X + 6, 110); c.quadraticCurveTo(X + 4, 58, X + 40, 48); c.quadraticCurveTo(X + 58, 40, X + 64, 8); c.quadraticCurveTo(X + 70, 40, X + 88, 48); c.quadraticCurveTo(X + 124, 58, X + 122, 110); c.closePath(); c.fillStyle = css(0xe8dcc4); c.fill(); c.strokeStyle = css(0x9a8468); c.lineWidth = 5; c.stroke(); circ(c, X + 64, 78, 13, 0x8a745a); circ(c, X + 64, 78, 7, 0xf4ead4); } rect(c, 0, 104, S, S - 104, 0xe4d6bc); rect(c, 0, 104, S, 9, 0xfaf0da); rect(c, 0, 113, S, 4, 0x9a8468); c.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = 32 + i * 64, y = 150 + j * 58; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, q = k % 2 ? 11 : 24; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } c.globalCompositeOperation = 'source-over'; rect(c, 0, 240, S, 16, 0xf4e8d0); weather(c, r, .1, .05);
});
// ---- leaf and flower ------------------------------------------------------------------------
// sprigs: a stem, leaves in pairs along it, painted dark to light, so the edge of a cloud of leaf is made of twigs and not of a circle
const blade = (c, x, y, t, rx, ry, col) => { c.save(); c.translate(x, y); c.rotate(t); c.fillStyle = css(col); c.beginPath(); c.moveTo(-rx, 0); c.quadraticCurveTo(-rx * .1, -ry * 1.7, rx, 0); c.quadraticCurveTo(-rx * .1, ry * 1.7, -rx, 0); c.fill(); c.restore(); };
const sprays = (c, r, n, m, pal, rx, ry, light = .8) => { c.clearRect(0, 0, S, S); for (let i = 0; i < n; i++) { const k = i / n, a = r() * TAU, d = Math.sqrt(r()) * 62 * (1 - k * .15), x0 = 128 + Math.cos(a) * d, y0 = 128 + Math.sin(a) * d, g = a + r.f(-.8, .8), L = Math.min(118 - d * .9, r.f(40, 66)), base = r.pick(pal); for (let j = 0; j < m; j++) { const t = (j + .5) / m, x = x0 + Math.cos(g) * L * t, y = y0 + Math.sin(g) * L * t, s = j % 2 ? 1 : -1, h = g + s * r.f(.5, 1.05) * (1 - t * .6), q = rx * (1 - t * .35), col = mixHex(mixHex(mixHex(base, r.pick(pal), .4), 0x141c10, .66 * (1 - k) * (1 - t * .3)), 0xf0e6a0, light * .3 * Math.max(0, k - .45) * (r() * .8 + .5)); blade(c, x + Math.cos(h) * q * .8, y + Math.sin(h) * q * .8, h, q, ry * (1 - t * .3), col); } } };
def('leaf', (c, r) => sprays(c, r, 34, 13, [0x55702e, 0x6e8438, 0x8a9a44, 0x46602c], 11, 3.6));
def('bougain', (c, r) => { sprays(c, r, 26, 10, [0x506a30, 0x6a8038], 9, 3.4); for (let i = 0; i < 330; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 106, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, k = i / 330; for (let j = 0; j < 3; j++) ell(c, x + Math.cos(j * 2.1) * 3, y + Math.sin(j * 2.1) * 3, 4, 2.8, j * 2.1, mixHex(r.pick([0xc83a7c, 0xd85a90, 0xb02a68, 0xe07aa4, 0xe0604c]), 0x4a1030, .5 * (1 - k))); } });
def('palm', (c, r) => { // one feather, v along its length: many narrow leaflets with the sky between them
  c.clearRect(0, 0, S, S); for (const pass of [0, 1]) for (let i = 0; i < 25; i++) { const y = 2 + i * 9.4 + pass * 4.2, w = 122 * Math.pow(Math.sin(clamp((i + 3) / 29) * PI), .5); for (const s of [-1, 1]) { const L = w * r.f(.84, 1.04), dr = r.f(22, 40), col = pass ? r.pick([0x7c8c44, 0x6a7c3a, 0x949c54]) : r.pick([0x44582e, 0x3a4c28, 0x546a36]); c.fillStyle = css(col); c.beginPath(); c.moveTo(128, y - 1.4); c.quadraticCurveTo(128 + s * L * .55, y + dr * .22 - 3, 128 + s * L, y + dr); c.quadraticCurveTo(128 + s * L * .5, y + dr * .4 + 2.6, 128, y + 2.4); c.fill(); } } rect(c, 125, 0, 6, S, 0xb8a868);
});
def('marigold', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 9; i++) { const y = i * 28.4 + 14; for (const dy of [-S, 0]) { const Y = y + dy, col = i % 3 === 2 ? 0xfff0c8 : i % 2 ? 0xff9a14 : 0xffc21e; circ(c, 128, Y + 3, 58, css(mixHex(col, 0x5a1404, .7))); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; circ(c, 128 + Math.cos(a) * 42, Y + Math.sin(a) * 14, 15, mixHex(col, 0x9a2c04, .18 + .22 * Math.sin(a))); } for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; circ(c, 128 + Math.cos(a) * 20, Y - 3 + Math.sin(a) * 7, 11, mixHex(col, 0xffffff, .25)); } } } });
def('grass', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 70; i++) { const x = r.f(20, 236), h = r.f(80, 240); c.strokeStyle = css(r.pick([0x4f8f3a, 0x7cae48, 0x2f6a34, 0xb8b85a])); c.lineWidth = r.f(4, 9); c.beginPath(); c.moveTo(x, S); c.quadraticCurveTo(x, S - h * .6, x + r.f(-46, 46), S - h); c.stroke(); } });
// ---- paper and paint ---------------------------------------------------------------------------
def('posters', (c, r) => {
  fill(c, 0xd8c8ac); const p = [[4, 4, 116, 150, 0xc62f2a, 'GRAND', 'CIRCUS'], [126, 8, 124, 110, 0x135f64, 'ALFRED', 'THEATRE'], [128, 124, 120, 126, 0xf0c04a, 'SANDOW', 'TONIC'], [6, 160, 114, 90, 0xf4e6c8, 'LOST', 'ONE PARROT']];
  for (const [x, y, w, h, col, a, b] of p) { rect(c, x + 2, y + 3, w, h, css(0, .35)); rect(c, x, y, w, h, col); c.strokeStyle = css(0xfff0cc, .8); c.lineWidth = 2; c.strokeRect(x + 5, y + 5, w - 10, h - 10); const lt = col === 0xf4e6c8 || col === 0xf0c04a; c.fillStyle = lt ? '#4a1410' : '#fff0c8'; c.textAlign = 'center'; c.font = '24px "Rozha One", serif'; c.fillText(a, x + w / 2, y + 34, w - 14); circ(c, x + w / 2, y + h * .52, Math.min(w, h) * .16, lt ? css(0xb03028) : css(0xffd36a)); c.fillText(b, x + w / 2, y + h - 16, w - 14); }
  weather(c, r, .2, .06);
});
def('ledger', (c, r) => { fill(c, 0xf3e6c6); rect(c, 0, 0, S, 14, 0xa8201f); rect(c, 124, 0, 8, S, css(0x5a3a20, .4)); c.strokeStyle = css(0x7a5a3a, .35); for (let y = 26; y < S; y += 13) { c.lineWidth = 1; c.beginPath(); c.moveTo(6, y); c.lineTo(250, y); c.stroke(); for (const X of [10, 138]) { c.fillStyle = css(0x2a1a14, .85); let x = X; while (x < X + 86) { const w = r.f(4, 13); c.fillRect(x, y - 7, w, 1.6); if (r.chance(.6)) c.fillRect(x + 1, y - 7, 1.4, 5); x += w + 4; } c.fillRect(X + 92, y - 6, r.f(6, 14), 3); } } weather(c, r, .1, .05); });
def('rangoli', (c, r) => { c.clearRect(0, 0, S, S); const P = [0xffffff, 0xf23b7c, 0xffc21e, 0x12a594, 0xff7a1c, 0x7a3cc0]; const ring = (n, d, rx, ry, col) => { for (let k = 0; k < n; k++) { const a = k / n * TAU; ell(c, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, rx, ry, a, col); } }; ring(16, 100, 22, 13, P[0]); ring(16, 100, 17, 9, P[1]); circ(c, 128, 128, 86, P[0]); circ(c, 128, 128, 81, P[3]); ring(12, 62, 20, 11, P[0]); ring(12, 62, 16, 8, P[2]); circ(c, 128, 128, 40, P[0]); circ(c, 128, 128, 36, P[4]); ring(8, 22, 14, 7, P[0]); ring(8, 22, 11, 5, P[1]); circ(c, 128, 128, 9, P[2]); });
def('petals', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 120; i++) { const a = r() * TAU, d = r() * 122, q = r.f(4, 9); ell(c, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, q, q * .6, r() * TAU, r.pick([0xff9a14, 0xffc83a, 0xf23b5c, 0xffe3ec, 0xff6a1c])); } });
def('leaflitter', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = r() * 118, q = r.f(5, 10); ell(c, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d, q, q * .45, r() * TAU, r.pick([0xb98a3a, 0x8a5a2a, 0xd9b45a, 0x6a7a34])); } });
def('clockface', (c, r) => { fill(c, 0x8a6a48); circ(c, 128, 128, 124, 0x2a1a14); circ(c, 128, 128, 116, 0xfff4d8); for (let k = 0; k < 60; k++) { const a = k / 60 * TAU; rect(c, 128 + Math.cos(a) * 106 - 1.5, 128 + Math.sin(a) * 106 - 1.5, 3, 3, 0x2a1a14); } c.fillStyle = '#23140f'; c.font = '25px "Rozha One", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, k) => { const a = k / 12 * TAU - PI / 2; c.fillText(t, 128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); }); });
def('corr', (c, r) => { fill(c, 0xb9b4a8); for (let i = 0; i < 16; i++) { c.fillStyle = lg(c, i * 16, 0, i * 16 + 16, 0, [[0, 0x6a655c], [.4, 0xf4efe2], [1, 0x7a756a]]); c.fillRect(i * 16, 0, 16, S); } for (let i = 0; i < 16; i++) { const x = r() * S, y = r() * S; ell(c, x, y, r.f(6, 18), r.f(10, 40), 0, css(0xa0482a, .3)); } weather(c, r, .16, .06); });

def('mango', (c, r) => sprays(c, r, 40, 15, [0x4c6432, 0x647a38, 0x3f5630, 0x7a8a40, 0x8c7c3c, 0xa8744a], 11, 3, .75));
def('banyan', (c, r) => sprays(c, r, 46, 13, [0x5e6c38, 0x737f42, 0x88904e, 0x4b5832, 0xa09f5a], 8.6, 4.4, .8));
def('gulmohar', (c, r) => { c.clearRect(0, 0, S, S); for (let k = 0; k < 34; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 88, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, q = k / 34; for (let i = 0; i < 26; i++) { const b = r() * TAU, e = Math.sqrt(r()) * 25, u = i / 26; ell(c, x + Math.cos(b) * e, y + Math.sin(b) * e, 5.4, 3.4, r() * 3, mixHex(r.pick([0xc8381c, 0xdc5226, 0xb42c18, 0xe87434, 0xd84a20]), 0x4a1408, .62 * (1 - u) + .12 * (1 - q))); } } });
def('bark', (c, r) => { fill(c, 0xb9a992); for (let i = 0; i < 26; i++) { const x = r() * S, w = r.f(8, 26); c.fillStyle = lg(c, x - w, 0, x + w, 0, [[0, 0x4a3c30, 0], [.45, 0x4a3c30, .34], [.55, 0xf0e4cc, .28], [1, 0xf0e4cc, 0]]); c.fillRect(x - w, 0, w * 2, S); } for (let i = 0; i < 70; i++) { let x = r() * S, y = -10; c.strokeStyle = css(r.pick([0x5c4c3e, 0xe0d2ba, 0x74624e, 0x8c8a6a]), r.f(.25, .7)); c.lineWidth = r.f(1, 4); c.beginPath(); c.moveTo(x, y); while (y < S + 10) c.lineTo(x += r.f(-5, 5), y += r.f(12, 30)); c.stroke(); } for (let i = 0; i < 16; i++) { const x = r() * S, y = r() * S; wrapped(x, y, 24, (X, Y) => ell(c, X, Y, r.f(6, 18), r.f(5, 12), r(), css(r.pick([0xdcd8c4, 0x9aa07c]), .28))); } weather(c, r, .16, .07, .06); });
def('banana', (c, r) => { c.clearRect(0, 0, S, S); const edge = y => 116 * Math.pow(Math.sin(clamp((y + 8) / 272) * PI), .42); for (const s of [-1, 1]) for (let y = 4; y < 246; y += 4) { const w = edge(y), tear = r.chance(.16), k = r.f(-.12, .12); if (tear) { y += r.f(2, 6); } c.strokeStyle = css(mixHex(r.pick([0x7c9440, 0x8ca44c, 0x6a8438]), k > 0 ? 0xe8e08c : 0x2c4420, Math.abs(k) * 1.6)); c.lineWidth = 5; c.beginPath(); c.moveTo(128, y); c.quadraticCurveTo(128 + s * w * .5, y + 6, 128 + s * w, y + 18 + r.f(-4, 6)); c.stroke(); if (r.chance(.2)) { c.strokeStyle = css(0xb08a4a, .9); c.lineWidth = 3; c.beginPath(); c.moveTo(128 + s * w * .84, y + 14); c.lineTo(128 + s * w, y + 18); c.stroke(); } } rect(c, 124, 0, 8, S, 0xd8d08c); });
def('fern', (c, r) => { c.clearRect(0, 0, S, S); const n = 120; for (let i = 0; i < n; i++) { const k = i / n, a = r() * TAU, d = Math.sqrt(r()) * 84, x0 = 128 + Math.cos(a) * d, y0 = 128 + Math.sin(a) * d, g = a + r.f(-1.1, 1.1), L = Math.min(124 - d * .9, r.f(26, 44)), col = mixHex(mixHex(r.pick([0x64743a, 0x76843e, 0x505f32, 0x8a9048]), 0x141a10, .68 * (1 - k)), 0xeadc98, .16 * Math.max(0, k - .5)); c.strokeStyle = css(col); c.lineWidth = 2.2; for (let j = 1; j < 12; j++) { const t = j / 12, x = x0 + Math.cos(g) * L * t, y = y0 + Math.sin(g) * L * t, w = 7.5 * Math.sin((t * .84 + .12) * PI); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(g + q * 1.1) * w, y + Math.sin(g + q * 1.1) * w); c.stroke(); } } } });
def('roots', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 17; i++) { let x = clamp(r.pick([44, 96, 150, 214]) + (r() + r() - 1) * 34, 8, 248), y = 0; const L = S * (r.chance(.25) ? 1 : r.f(.35, .95)), w0 = r.f(4, 11); while (y < L) { const t = y / L, w = w0 * (1 - t * .55); c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, 0x6a5846], [.4, r.pick([0xecdcc4, 0xd4c0a4])], [1, 0x5a4a3a]]); c.fillRect(x - w / 2, y, w, 7); x += r.f(-1.5, 1.5); y += 6; } if (r.chance(.6)) for (let k = 0; k < 5; k++) { c.strokeStyle = css(0xa89078); c.lineWidth = 2; c.beginPath(); c.moveTo(x, L - 4); c.lineTo(x + r.f(-9, 9), L + r.f(4, 18)); c.stroke(); } } });
def('ringbark', (c, r) => { fill(c, 0xb09c82); for (let j = 0; j < 14; j++) { const y = j * 18.3; c.fillStyle = lg(c, 0, y, 0, y + 18, [[0, 0x4a3c30, .55], [.22, 0xe8dac0, .5], [.6, 0xb09c82, .1], [1, 0x6a5846, .4]]); c.fillRect(0, y, S, 18.3); } weather(c, r, .2, .08, .06); });
def('fan', (c, r) => { c.clearRect(0, 0, S, S); const X = 128, Y = 226, n = 38; for (let i = 0; i < n; i++) { const a = -PI / 2 + (i / (n - 1) - .5) * PI * 1.36, L = (r.f(.86, 1) * 112) * (1 + .75 * Math.pow(Math.max(0, Math.cos(a + PI / 2)), 1.5)) , w = .036, m = L * .74; c.fillStyle = css(mixHex(r.pick([0x7a8a42, 0x8c9a4c, 0x68783a]), i % 2 ? 0x1c2814 : 0xf0e8a8, i % 2 ? .38 : .16)); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a - w) * m, Y + Math.sin(a - w) * m); c.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); c.lineTo(X + Math.cos(a + w) * m, Y + Math.sin(a + w) * m); c.fill(); } });
def('thread', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 34; i++) { const y = 128 + (r() + r() - 1) * 122, col = r.pick([0xc02818, 0xd83c1c, 0xa81c18, 0xe08a20, 0xc02818]); c.strokeStyle = css(mixHex(col, 0x3a0a08, r() * .4)); c.lineWidth = r.f(3, 7); c.beginPath(); for (let k = 0; k <= 8; k++) c.lineTo(k * 32, y + Math.sin(k / 8 * TAU + i) * 5); c.stroke(); } });
carve(def, { fill, rect, circ, ell, lg, weather, alphaMask });
signLayers(def, { fill, rect, circ, ell, lg, weather, alphaMask });

// ---- the sign-painter ----------------------------------------------------------------------------
export function paintBoards(signs, aniso) { // boards for the lane, painted the first time anyone goes there
  const W = 320, H = 145, d = new Uint8Array(W * H * 4 * signs.length), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true }); signs.forEach((q, i) => { g.setTransform(1.25, 0, 0, 1.25, 0, 0); paintSign(g, q); d.set(g.getImageData(0, 0, W, H).data, i * W * H * 4); });
  const t = new THREE.DataArrayTexture(d, W, H, signs.length); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t;
}
export function buildTextureArray(signs, maxAniso) {
  const first = names.length, layers = first;
  const data = new Uint8Array(S * S * 4 * layers);
  const cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d', { willReadFrequently: true });
  const reset = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, S, S); c.lineCap = 'round'; c.lineJoin = 'round'; c.textBaseline = 'alphabetic'; };
  painters.forEach((fn, i) => { reset(); const im = fn(c, rng(977 + i * 131)); data.set((im || c.getImageData(0, 0, S, S)).data, i * S * S * 4); });
  const SW = 512, SH = 232, sd = new Uint8Array(SW * SH * 4 * signs.length), sv = document.createElement('canvas'); sv.width = SW; sv.height = SH; const g2 = sv.getContext('2d', { willReadFrequently: true }); signs.forEach((q, i) => { g2.setTransform(2, 0, 0, 2, 0, 0); paintSign(g2, q); sd.set(g2.getImageData(0, 0, SW, SH).data, i * SW * SH * 4); });
  const boards = new THREE.DataArrayTexture(sd, SW, SH, signs.length); boards.format = THREE.RGBAFormat; boards.type = THREE.UnsignedByteType; boards.colorSpace = THREE.SRGBColorSpace; boards.magFilter = THREE.LinearFilter; boards.minFilter = THREE.LinearMipmapLinearFilter; boards.generateMipmaps = true; boards.anisotropy = Math.min(8, maxAniso); boards.needsUpdate = true;
  bleed(data);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let i = 0, n = S * S * layers; i < n; i++) { const d = (B4[(i >> 8 & 3) * 4 + (i & 3)] + .5) / 16 - .5; for (let k = 0; k < 3; k++) { const v = data[i * 4 + k] / 255 * 31; data[i * 4 + k] = clamp(Math.round(v + d), 0, 31) / 31 * 255; } } // 16-bit textures, dithered, as they came off the disc
  const tex = new THREE.DataArrayTexture(data, S, S, layers);
  tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = Math.min(8, maxAniso); tex.needsUpdate = true;
  return { tex, boards };
}
// push colour into fully transparent texels of cutout layers so mips don't go black at the edges
function bleed(data) {
  for (const n of ['scallop', 'jali', 'iron', 'baluster', 'leaf', 'bougain', 'palm', 'marigold', 'grass', 'rangoli', 'petals', 'leaflitter', 'mango', 'banyan', 'gulmohar', 'banana', 'fern', 'roots', 'fan', 'thread', ...CUTS, ...RAJCUTS, ...SIGNCUTS]) {
    const o = L[n] * S * S * 4; let R = 0, G = 0, B = 0, k = 0;
    for (let i = 0; i < S * S; i++) if (data[o + i * 4 + 3] > 200) { R += data[o + i * 4]; G += data[o + i * 4 + 1]; B += data[o + i * 4 + 2]; k++; }
    R /= k; G /= k; B /= k; for (let i = 0; i < S * S; i++) if (data[o + i * 4 + 3] < 8) { data[o + i * 4] = R; data[o + i * 4 + 1] = G; data[o + i * 4 + 2] = B; }
  }
}
function paintSign(c, s) { // drawn on 256 x 116, painted at twice that
  const [bg, fg, sh] = s.pal, W = 256, H = 116, f = (s.font || '"Rozha One"') + ', serif', light = (bg >> 8 & 255) > 150;
  c.fillStyle = css(bg); c.fillRect(0, 0, W, H); c.strokeStyle = css(mixHex(bg, 0x000000, .45)); c.lineWidth = 5; c.strokeRect(2, 2, W - 4, H - 4); c.strokeStyle = css(fg); c.lineWidth = 2.5; c.strokeRect(8, 8, W - 16, H - 16);
  const text = (t, y, size, font, max, col = fg) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${size}px ${font}`; const w = c.measureText(t).width; if (w > max) c.font = `${size * max / w}px ${font}`; if (!light) { c.fillStyle = css(sh); c.fillText(t, W / 2 + 1.6, y + 2); } c.fillStyle = css(col); c.fillText(t, W / 2, y); };
  if (s.b) { text(s.a, 43, 60, f, 228); text(s.b, 86, 36, '"Mogra","Yatra One","Rozha One", serif', 214, light ? fg : mixHex(fg, 0xffffff, .35)); } else { text(s.a, s.c ? 46 : 58, 62, f, 228); if (s.c) text(s.c, 89, 24, '"Rozha One", serif', 220, light ? fg : mixHex(fg, 0xffffff, .35)); }
}

// ---- cloth of the street stalls: sun-worn, patched, sewn over again --------------------------------------------
const FADED = [0xb4472f, 0xd99a35, 0x47608f, 0xe9d5a8, 0xb9527a, 0x6f8f55, 0x3f8488, 0xc97a45, 0xe6c27a, 0x8c4a3a];
const stitch = (c, x, y, w, h) => { c.setLineDash([5, 4]); c.lineWidth = 1.6; c.strokeStyle = css(0xfff0d0, .75); c.strokeRect(x + 3, y + 3, w - 6, h - 6); c.setLineDash([]); };
const sunworn = (c, r) => { for (let i = 0; i < 7; i++) { const x = r() * S; c.fillStyle = lg(c, x - 22, 0, x + 22, 0, [[0, 0x3a2414, 0], [.5, 0x3a2414, .20], [1, 0x3a2414, 0]]); c.fillRect(x - 22, 0, 44, S); } for (let i = 0; i < 6; i++) { const x = r() * S, y = r() * S, R = r.f(16, 44); wrapped(x, y, R, (X, Y) => { const g = c.createRadialGradient(X, Y, 2, X, Y, R); g.addColorStop(0, css(0xfff2d4, .42)); g.addColorStop(1, css(0xfff2d4, 0)); c.fillStyle = g; c.fillRect(X - R, Y - R, 2 * R, 2 * R); }); } weather(c, r, .16, .06, .12); };
const haathi = (c, x, y, k, f, cloth) => { c.save(); c.translate(x, y); c.scale(k, Math.abs(k)); ell(c, 0, -18, 19, 13, 0, f); ell(c, 19, -24, 9, 9, 0, f); c.strokeStyle = css(f); c.lineWidth = 6; c.beginPath(); c.moveTo(26, -22); c.quadraticCurveTo(34, -10, 30, -2); c.stroke(); for (const X of [-13, -5, 5, 12]) rect(c, X - 3, -12, 6.5, 12, f); rect(c, -9, -31, 17, 16, cloth); circ(c, 22, -26, 1.8, 0xfff4d8); c.restore(); };
const phool = (c, x, y, R, a, b, n = 8) => { for (let k = 0; k < n; k++) { const t = k / n * TAU; ell(c, x + Math.cos(t) * R * .58, y + Math.sin(t) * R * .58, R * .42, R * .22, t, a); } circ(c, x, y, R * .34, b); };
def('tent', (c, r) => { // wide stripes, tinted and cream, with other people's cloth let in where it tore. mask in alpha
  for (let i = 0; i < 4; i++) { rect(c, i * 64, 0, 34, S, 0xf0ece2); rect(c, i * 64 + 34, 0, 30, S, 0xf3dfb4); rect(c, i * 64 + 46, 0, 3, S, 0xc08a50); } const P = Array.from({ length: 4 }, () => [r.i(4, 190), r.i(4, 190), r.i(34, 60), r.i(34, 60), r.pick(FADED)]); for (const [x, y, w, h, k] of P) { rect(c, x, y, w, h, k); stitch(c, x, y, w, h); } sunworn(c, r);
  return alphaMask(c, (R, G, B, x, y) => P.some(p => x >= p[0] && x < p[0] + p[2] && y >= p[1] && y < p[1] + p[3]) ? 20 : x % 64 < 34 ? 255 : 10); });
def('patch', (c, r) => { // nothing but patches
  fill(c, 0xd8b880); let y = 0; while (y < S) { const h = Math.min(S - y, r.i(44, 76)); let x = -r.i(0, 40); while (x < S) { const w = r.i(40, 88), k = r.pick(FADED); rect(c, x, y, w, h, k); const t = r.i(0, 4), l = mixHex(k, 0xfff0cc, .6); if (t === 0) for (let j = 6; j < h; j += 13) for (let i = 7; i < w; i += 13) circ(c, x + i, y + j, 2.4, l); else if (t === 1) for (let i = 4; i < w; i += 12) rect(c, x + i, y, 4, h, l); else if (t === 2) phool(c, x + w / 2, y + h / 2, 17, l, mixHex(k, 0x401008, .4)); stitch(c, x, y, w, h); x += w; } y += h; } sunworn(c, r); return alphaMask(c, () => 60); });
def('applique', (c, r) => { // one whole canopy of cut-and-sewn figures, 0..1, ground tinted
  fill(c, 0xefeae0); const Q = []; rect(c, 0, 0, S, S, 0xf2e2b8); rect(c, 12, 12, 232, 232, 0xefeae0); for (let i = 0; i < 12; i++) for (const [x, y] of [[i * 21.4 + 10, 6], [i * 21.4 + 10, 250], [6, i * 21.4 + 10], [250, i * 21.4 + 10]]) circ(c, x, y, 8, i % 2 ? 0xc0402c : 0x2f7f78);
  c.lineWidth = 6; c.strokeStyle = css(0xe8b03c); c.strokeRect(24, 24, 208, 208); for (let k = 0; k < 16; k++) { const t = k / 16 * TAU; c.fillStyle = css(k % 2 ? 0xf4e4bc : 0xe8b03c); c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(t - .17) * 34, 128 + Math.sin(t - .17) * 34); c.lineTo(128 + Math.cos(t) * 58, 128 + Math.sin(t) * 58); c.lineTo(128 + Math.cos(t + .17) * 34, 128 + Math.sin(t + .17) * 34); c.fill(); } circ(c, 128, 128, 26, 0xf4e4bc); circ(c, 128, 128, 19, 0xc0402c); circ(c, 128, 128, 8, 0xf0c04c);
  for (const [x, y, k] of [[62, 80, .95], [194, 80, -.95], [62, 214, .95], [194, 214, -.95]]) haathi(c, x, y, k, 0x2b2430, 0xe8b03c); for (const [x, y] of [[128, 48], [128, 208], [48, 128], [208, 128]]) phool(c, x, y, 16, 0xf4e4bc, 0xc0402c);
  const im = c.getImageData(0, 0, S, S).data, m = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) m[i] = Math.abs(im[i * 4] - 0xef) + Math.abs(im[i * 4 + 1] - 0xea) + Math.abs(im[i * 4 + 2] - 0xe0) < 6 ? 255 : 15; sunworn(c, r); return alphaMask(c, (R, G, B, x, y) => m[y * S + x]); });
def('chhata', (c, r) => { // a great parasol, unrolled: u goes round, v from rim to crown
  const n = 16, W = S / n; for (let i = 0; i < n; i++) rect(c, i * W, 0, W, S, i % 2 ? 0xf3e2b6 : 0xefeae0); rect(c, 0, 0, S, 26, 0xe2a838); for (let i = 0; i < 32; i++) { c.fillStyle = css(0xb83a28); c.beginPath(); c.moveTo(i * 8, 26); c.lineTo(i * 8 + 4, 6); c.lineTo(i * 8 + 8, 26); c.fill(); } rect(c, 0, 26, S, 5, 0x2f6f70); for (let i = 0; i < n; i++) i % 2 ? phool(c, (i + .5) * W, 66, 8, 0xb83a28, 0xe2a838) : (ell(c, (i + .5) * W, 66, 4.5, 15, 0, 0xf3e2b6), circ(c, (i + .5) * W, 66, 3, 0xb83a28)); rect(c, 0, 104, S, 8, 0xe2a838); rect(c, 0, 114, S, 3, 0xb83a28); rect(c, 0, 226, S, 30, 0xb83a28);
  weather(c, r, .14, .05, .1); return alphaMask(c, (R, G, B, x, y) => y > 31 && y < 226 && !(y > 104 && y < 118) && Math.floor(x / W) % 2 === 0 ? 235 : 10); });
def('thatch', (c, r) => { fill(c, 0x8a6a3c); for (let j = 0; j < 6; j++) { const y = j * 43; c.fillStyle = lg(c, 0, y, 0, y + 43, [[0, 0xc8a468], [.75, 0x9a7a48], [1, 0x4a3418]]); c.fillRect(0, y, S, 43); for (let i = 0; i < 90; i++) { const x = r() * S; c.strokeStyle = css(r.pick([0xe8cc8c, 0xb08c50, 0x6a4c26, 0xd8b878]), r.f(.4, .9)); c.lineWidth = r.f(1, 3); c.beginPath(); c.moveTo(x, y + r.f(-6, 8)); c.lineTo(x + r.f(-5, 5), y + r.f(28, 48)); c.stroke(); } } weather(c, r, .18, .06, .1); });
def('chatai', (c, r) => { // date-palm mat, a colored band at each end. 0..1
  fill(c, 0xd8bc80); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) rect(c, i * 8 + .5, j * 8 + .5, 7, 7, (i + j * 3) % 4 < 2 ? 0xe4cc94 : 0xc4a468); for (const y of [14, 214]) { rect(c, 0, y, S, 28, 0xa83c2c); for (let i = 0; i < 16; i++) { c.fillStyle = css(i % 2 ? 0xe8b040 : 0x2f6f70); c.beginPath(); c.moveTo(i * 16, y + 14); c.lineTo(i * 16 + 8, y + 3); c.lineTo(i * 16 + 16, y + 14); c.lineTo(i * 16 + 8, y + 25); c.fill(); } } weather(c, r, .14, .07); return alphaMask(c, () => 30); });
def('hathrekha', (c, r) => { // the astrologer's chart: a great red hand, and the houses of the sky. 0..1
  fill(c, 0xf2e2b4); c.strokeStyle = css(0xa8342a); c.lineWidth = 7; c.strokeRect(8, 8, 240, 240); c.lineWidth = 2; c.strokeRect(17, 17, 222, 222); const R = 0xb83a2c; c.lineCap = 'round'; c.strokeStyle = css(R); for (const [x, y, w] of [[62, 118, 19], [88, 66, 20], [116, 52, 21], [144, 62, 20]]) { c.lineWidth = w; c.beginPath(); c.moveTo(104 + (x - 104) * .72, 146); c.lineTo(x, y); c.stroke(); } c.lineWidth = 21; c.beginPath(); c.moveTo(136, 184); c.lineTo(178, 138); c.stroke(); ell(c, 108, 172, 43, 45, 0, R); rect(c, 82, 200, 54, 30, R); c.strokeStyle = css(0xf6e8c0); c.lineWidth = 3; for (const [a, b, d, e] of [[76, 160, 140, 150], [74, 176, 136, 186], [92, 142, 98, 212]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(108, 170, d, e); c.stroke(); } circ(c, 108, 172, 7, 0xe8b040);
  c.strokeStyle = css(0x28486c); c.lineWidth = 2.5; for (const q of [27, 14]) { c.beginPath(); c.arc(206, 62, q, 0, TAU); c.stroke(); } for (let k = 0; k < 12; k++) { const t = k / 12 * TAU; c.beginPath(); c.moveTo(206 + Math.cos(t) * 14, 62 + Math.sin(t) * 14); c.lineTo(206 + Math.cos(t) * 27, 62 + Math.sin(t) * 27); c.stroke(); } phool(c, 206, 206, 20, 0x2f6f70, 0xe8b040); weather(c, r, .1, .04); return alphaMask(c, () => 0); });
def('leher', (c, r) => { // leheriya: waves of dye, tinted and pale, v along the cloth
  fill(c, 0xf0ece4); c.lineWidth = 9; for (let i = -8; i < 26; i++) { c.strokeStyle = css(i % 3 ? 0xf6e6c0 : 0xf0c060); c.beginPath(); c.moveTo(-10, i * 21 + 60); for (let x = 0; x <= S; x += 16) c.lineTo(x, i * 21 + 60 - x * .5 + Math.sin(x / S * TAU * 2) * 5); c.lineTo(S + 10, i * 21 + 60 - S * .5); c.stroke(); } const im = c.getImageData(0, 0, S, S).data, m = new Uint8Array(S * S); for (let i = 0; i < S * S; i++) m[i] = im[i * 4 + 2] > 0xd8 ? 255 : 20; sunworn(c, r); return alphaMask(c, (R, G, B, x, y) => m[y * S + x]); });
def('mogra', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 11; i++) for (const dy of [-S, 0]) { const y = i * 23.3 + 10 + dy, red = i % 5 === 2; ell(c, 128, y + 4, 52, 13, 0, red ? 0x7a1418 : 0x8a8a5c); for (let k = 0; k < 7; k++) ell(c, 86 + k * 14, y + (k % 2) * 5 - 2, 11, 8, .5, red ? mixHex(0xc8303c, 0xffffff, k % 2 * .2) : mixHex(0xfffaf0, 0xd8dcb0, k % 2 * .5)); } }); // jasmine rope, a rose let in now and then
CUTS.push('mogra');
rajLayers(def, { fill, rect, circ, ell, lg, weather, alphaMask });
// ---- the hidden lane: blossom that keeps its own light, a globe that is not of this world, and letters in their holes ----
def('bloom', (c, r) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 150; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, k = i / 150, R = r.f(8, 14), t = r() * TAU; for (let j = 0; j < 5; j++) { const g = t + j / 5 * TAU; ell(c, x + Math.cos(g) * R * .55, y + Math.sin(g) * R * .55, R * .52, R * .34, g, mixHex(0x9a90b0, 0xffffff, clamp(k * 1.1 + r() * .15))); } circ(c, x, y, R * .24, 0xffd070); } }); CUTS.push('bloom');
def('globe', (c, r) => { fill(c, 0x1f86a8); for (let i = 0; i < 90; i++) { c.strokeStyle = css(0x9ce0e8, .22); c.lineWidth = 2; const x = r() * S, y = r() * S; c.beginPath(); c.arc(x, y, 7, PI * 1.1, PI * 1.9); c.stroke(); } const K = [0xf4d070, 0xe8804c, 0x8cc05c, 0xf0a8a0, 0xf4ecd0]; [[60, 78, 44], [168, 60, 34], [120, 168, 36], [214, 150, 38], [30, 190, 26], [178, 214, 24]].forEach(([x, y, R], i) => { const ph = r() * 9; for (const o of [-S, 0, S]) for (const [g, col] of [[5, 0x4a2c18], [2, 0xfff4d0], [0, K[i % 5]]]) { c.fillStyle = css(col); c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, q = (R + g) * (1 + .22 * Math.sin(a * 3 + ph) + .14 * Math.sin(a * 5 + ph * 2) + .07 * Math.sin(a * 9)); c.lineTo(o + x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q * .85); } c.fill(); } }); haathi(c, 120, 112, 1.25, 0xc83c50, 0xf4d070); c.strokeStyle = css(0xfff0c0, .42); c.lineWidth = 1.4; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 21.33, 0); c.lineTo(i * 21.33, S); c.stroke(); } for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(S, i * 32); c.stroke(); } return alphaMask(c, () => 0); });
def('holes', (c, r) => { fill(c, 0x8a4a24); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + 5, y = j * 64 + 5; rect(c, x, y, 54, 54, 0x2a100c); c.save(); c.beginPath(); c.rect(x, y, 54, 54); c.clip(); const n = r.i(1, 4); for (let k = 0; k < n; k++) { c.save(); c.translate(x + 27 + r.f(-8, 8), y + 40 - k * 9); c.rotate(r.f(-.35, .35)); rect(c, -23, -15, 46, 30, r.pick([0xfff0d0, 0xf4dcb0, 0xc8dcf4, 0xf4c4c4])); c.strokeStyle = css(0x9a7850); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-23, -15); c.lineTo(0, 3); c.lineTo(23, -15); c.stroke(); circ(c, 0, 2, 4.5, 0xc8202c); c.restore(); } c.restore(); rect(c, x, y + 52, 54, 3, 0xc88444); } return alphaMask(c, () => 0); });
