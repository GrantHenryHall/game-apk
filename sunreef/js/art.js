'use strict';
// Sunreef art: every picture is drawn with canvas paths. Static pictures are pre-rendered
// into sprites at the current world scale; animated characters are drawn live each frame.

const Art = {
  S: 1,
  cache: new Map(),
  setScale(s) {
    if (Math.abs(s - this.S) > 1e-4) { this.S = s; this.cache.clear(); }
  },
  // Render once into a sprite. (x0, y0, w, h) is the box in world units around the anchor.
  spr(key, x0, y0, w, h, fn, res = 1) {
    let s = this.cache.get(key);
    if (s) return s;
    const k = this.S * res, pad = 2;
    const c = makeCanvas(w * k + pad * 2, h * k + pad * 2);
    const g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, -x0 * k + pad, -y0 * k + pad);
    g.lineJoin = 'round'; g.lineCap = 'round';
    fn(g);
    s = { c, x: x0 - pad / k, y: y0 - pad / k, w: c.width / k, h: c.height / k };
    this.cache.set(key, s);
    return s;
  },
  draw(g, s, x, y, sc = 1) {
    g.drawImage(s.c, x + s.x * sc, y + s.y * sc, s.w * sc, s.h * sc);
  },
};

// ======================================================================= fish
function fishPath(g, L, H, o = {}) {
  const hl = L / 2, hh = H / 2, tj = o.tj ?? H * 0.16, sn = o.snout ?? 0, my = o.mouthY ?? 0;
  g.beginPath();
  g.moveTo(hl + sn, my);
  g.bezierCurveTo(hl + sn * 0.2, -hh * 0.4, hl * 0.55, -hh, 0, -hh);
  g.bezierCurveTo(-hl * 0.5, -hh, -hl * 0.82, -tj * 1.9, -hl, -tj);
  g.lineTo(-hl, tj);
  g.bezierCurveTo(-hl * 0.82, tj * 1.9, -hl * 0.5, hh, 0, hh);
  g.bezierCurveTo(hl * 0.55, hh, hl + sn * 0.2, hh * 0.4, hl + sn, my);
  g.closePath();
}
function tailPath(g, kind, tw, th) {
  g.beginPath();
  if (kind === 'fork') {
    g.moveTo(1, -th * 0.16);
    g.quadraticCurveTo(-tw * 0.4, -th * 0.22, -tw, -th / 2);
    g.lineTo(-tw * 0.55, 0);
    g.lineTo(-tw, th / 2);
    g.quadraticCurveTo(-tw * 0.4, th * 0.22, 1, th * 0.16);
  } else if (kind === 'fan') {
    g.moveTo(1, -th * 0.18);
    g.bezierCurveTo(-tw * 0.5, -th * 0.5, -tw * 1.05, -th * 0.55, -tw * 1.1, -th * 0.1);
    g.quadraticCurveTo(-tw * 1.2, th * 0.05, -tw * 1.1, th * 0.1);
    g.bezierCurveTo(-tw * 1.05, th * 0.55, -tw * 0.5, th * 0.5, 1, th * 0.18);
  } else { // lunate
    g.moveTo(1, -th * 0.15);
    g.quadraticCurveTo(-tw * 0.5, -th * 0.28, -tw, -th / 2);
    g.quadraticCurveTo(-tw * 0.62, 0, -tw, th / 2);
    g.quadraticCurveTo(-tw * 0.5, th * 0.28, 1, th * 0.15);
  }
  g.closePath();
}
function finPath(g, x0, x1, y, h, sweep, up = true) {
  const s = up ? -1 : 1;
  g.beginPath();
  g.moveTo(x1, y);
  g.quadraticCurveTo(x1 - (x1 - x0) * 0.2, y + s * h * 1.1, x0 - sweep, y + s * h * 0.55);
  g.quadraticCurveTo(x0 - sweep * 0.3, y + s * h * 0.15, x0, y);
  g.closePath();
}
function fishEye(g, x, y, r, iris = '#151a2e') {
  g.fillStyle = '#ffffff'; g.beginPath(); circ(g, x, y, r); g.fill();
  g.fillStyle = iris; g.beginPath(); circ(g, x + r * 0.15, y, r * 0.66); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); circ(g, x + r * 0.38, y - r * 0.32, r * 0.26); g.fill();
}

const SPECIES = {
  tang: {
    L: 34, H: 25, snout: 3, tail: 'lunate', tw: 10, th: 17, c1: '#FFF26A', c2: '#FFBF10', tailC: '#FFD52A', edge: '#E09A00',
    fins(g, s) { g.fillStyle = '#FFD52A'; finPath(g, -s.L * 0.36, s.L * 0.16, -s.H * 0.42, 7, 3); g.fill(); finPath(g, -s.L * 0.33, s.L * 0.05, s.H * 0.42, 6, 3, false); g.fill(); },
    paint(g, s) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); ell(g, -s.L * 0.4, 0, 2.2, 1.1); g.fill(); },
  },
  bluetang: {
    L: 40, H: 23, tail: 'lunate', tw: 11, th: 18, c1: '#4D86FF', c2: '#1A45DC', tailC: '#FFD81F', edge: '#0E2C99',
    fins(g, s) { g.fillStyle = '#2A5BEF'; finPath(g, -s.L * 0.38, s.L * 0.25, -s.H * 0.42, 5, 3); g.fill(); finPath(g, -s.L * 0.35, s.L * 0.1, s.H * 0.42, 4.5, 3, false); g.fill(); },
    paint(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.fillStyle = '#0D1640';
      g.beginPath();
      g.moveTo(hl * 0.4, -hh * 0.5);
      g.quadraticCurveTo(-hl * 0.2, -hh * 1.0, -hl * 0.9, -hh * 0.18);
      g.quadraticCurveTo(-hl * 0.45, -hh * 0.15, -hl * 0.3, hh * 0.12);
      g.quadraticCurveTo(-hl * 0.15, -hh * 0.35, hl * 0.38, -hh * 0.22);
      g.closePath(); g.fill();
      g.fillStyle = '#FFD81F'; g.beginPath(); ell(g, hl * 0.12, hh * 0.25, 4, 2, -0.3); g.fill();
    },
  },
  clown: {
    L: 28, H: 15, tail: 'fan', tw: 8, th: 12, c1: '#FF9A3A', c2: '#FF6400', tailC: '#FF7A1A', edge: '#1B1B1B',
    fins(g, s) {
      g.fillStyle = '#FF7A1A'; g.strokeStyle = '#1B1B1B'; g.lineWidth = 0.9;
      finPath(g, -s.L * 0.3, s.L * 0.2, -s.H * 0.4, 5, 1); g.fill(); g.stroke();
      finPath(g, -s.L * 0.28, s.L * 0.02, s.H * 0.4, 4, 1, false); g.fill(); g.stroke();
    },
    paint(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      for (const [x, w] of [[hl * 0.42, 3.4], [-hl * 0.05, 4], [-hl * 0.66, 2.6]]) {
        g.fillStyle = '#1B1B1B'; g.beginPath(); ell(g, x, 0, w / 2 + 0.9, hh * 1.1); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); ell(g, x, 0, w / 2, hh * 1.1); g.fill();
      }
    },
  },
  angel: {
    L: 30, H: 27, tail: 'fan', tw: 8, th: 16, c1: '#42C8F6', c2: '#FFE34A', tailC: '#FFE34A', edge: '#1F6FD0', horiz: true,
    fins(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.fillStyle = '#2C7DEB';
      g.beginPath(); g.moveTo(hl * 0.4, -hh * 0.85); g.quadraticCurveTo(-hl * 0.4, -hh * 1.55, -hl * 1.45, -hh * 0.2); g.quadraticCurveTo(-hl * 0.6, -hh * 0.6, -hl * 0.5, -hh * 0.6); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(hl * 0.2, hh * 0.85); g.quadraticCurveTo(-hl * 0.4, hh * 1.55, -hl * 1.45, hh * 0.2); g.quadraticCurveTo(-hl * 0.6, hh * 0.6, -hl * 0.5, hh * 0.6); g.closePath(); g.fill();
      g.strokeStyle = '#FFE34A'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(hl * 0.4, -hh * 0.85); g.quadraticCurveTo(-hl * 0.4, -hh * 1.55, -hl * 1.45, -hh * 0.2); g.stroke();
      g.beginPath(); g.moveTo(hl * 0.2, hh * 0.85); g.quadraticCurveTo(-hl * 0.4, hh * 1.55, -hl * 1.45, hh * 0.2); g.stroke();
    },
    paint(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.fillStyle = '#2FA7FF'; g.strokeStyle = '#1638A8'; g.lineWidth = 1.4;
      g.beginPath(); circ(g, hl * 0.2, -hh * 0.62, 3); g.fill(); g.stroke();
      g.fillStyle = 'rgba(20,60,140,0.12)';
      for (let x = -hl; x < hl; x += 3.4) for (let y = -hh; y < hh; y += 3.4) { g.beginPath(); circ(g, x + (y % 2), y, 0.8); g.fill(); }
    },
  },
  idol: {
    L: 27, H: 25, snout: 5, mouthY: -2, tail: 'fan', tw: 7, th: 12, c1: '#FFFBEA', c2: '#FFE68A', tailC: '#1B1B1B', edge: '#2a2a2a',
    fins(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.fillStyle = '#1B1B1B'; finPath(g, -hl * 0.4, hl * 0.2, hh * 0.5, 6, 2, false); g.fill();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(hl * 0.1, -hh * 0.85); g.quadraticCurveTo(-hl * 0.2, -hh * 2.0, -hl * 1.7, -hh * 1.0); g.stroke();
      g.fillStyle = '#FFFBEA'; g.beginPath(); g.moveTo(hl * 0.3, -hh * 0.8); g.quadraticCurveTo(0, -hh * 1.8, -hl * 0.2, -hh * 0.8); g.closePath(); g.fill();
    },
    paint(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.fillStyle = '#FFD43B'; g.fillRect(-hl * 0.8, -hh, hl * 0.75, hh * 2);
      g.fillStyle = '#1B1B1B';
      g.beginPath(); g.moveTo(hl * 0.3, -hh); g.lineTo(hl * 0.05, hh); g.lineTo(-hl * 0.18, hh); g.lineTo(hl * 0.02, -hh); g.closePath(); g.fill();
      g.fillRect(-hl * 0.95, -hh, hl * 0.22, hh * 2);
      g.fillStyle = '#FF8A1E'; g.beginPath(); ell(g, hl * 0.75, -hh * 0.38, 3, 1.6, -0.4); g.fill();
    },
  },
  parrot: {
    L: 46, H: 20, tail: 'lunate', tw: 11, th: 17, c1: '#46EAC4', c2: '#16B390', tailC: '#FF6FB0', edge: '#0E8A6E',
    fins(g, s) { g.fillStyle = '#FF7DB8'; finPath(g, -s.L * 0.38, s.L * 0.3, -s.H * 0.44, 3.5, 2); g.fill(); finPath(g, -s.L * 0.36, s.L * 0.05, s.H * 0.44, 3.5, 2, false); g.fill(); },
    paint(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.strokeStyle = 'rgba(255,105,180,0.55)'; g.lineWidth = 0.9;
      for (let x = -hl * 0.8; x < hl * 0.4; x += 4) for (let y = -hh * 0.6; y < hh * 0.8; y += 4) { g.beginPath(); g.arc(x + (y % 8 ? 2 : 0), y, 2, -0.6 * Math.PI, 0.6 * Math.PI); g.stroke(); }
      g.fillStyle = '#FF7DB8'; g.beginPath(); ell(g, hl * 0.62, hh * 0.15, 3.6, 1.4, 0.3); g.fill();
      g.fillStyle = '#F2F0C9'; g.beginPath(); ell(g, hl * 0.97, 0.5, 2.6, 2.2); g.fill();
    },
  },
  butterfly: {
    L: 24, H: 20, snout: 3, tail: 'fan', tw: 6, th: 11, c1: '#FFF47E', c2: '#FFCF14', tailC: '#FFF2A0', edge: '#C79300',
    fins(g, s) { g.fillStyle = '#FFD21A'; finPath(g, -s.L * 0.35, s.L * 0.2, -s.H * 0.42, 5, 2); g.fill(); finPath(g, -s.L * 0.33, s.L * 0.05, s.H * 0.42, 4, 2, false); g.fill(); },
    paint(g, s) {
      const hl = s.L / 2, hh = s.H / 2;
      g.fillStyle = '#FFFFFF'; g.beginPath(); ell(g, hl * 0.75, 0, hl * 0.42, hh * 1.1); g.fill();
      g.fillStyle = '#1B1B1B'; g.beginPath(); ell(g, hl * 0.42, 0, 1.8, hh * 1.05); g.fill();
      g.fillStyle = '#1B1B1B'; g.beginPath(); circ(g, -hl * 0.5, -hh * 0.45, 2.3); g.fill();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.8; g.beginPath(); circ(g, -hl * 0.5, -hh * 0.45, 3); g.stroke();
    },
  },
  gramma: {
    L: 24, H: 11, tail: 'fan', tw: 6, th: 9, c1: '#B05BFF', c2: '#8A2CF0', tailC: '#FFD21A', edge: '#5A16A8',
    fins(g, s) { g.fillStyle = '#FFD21A'; finPath(g, -s.L * 0.4, -s.L * 0.02, -s.H * 0.42, 4, 2); g.fill(); g.fillStyle = '#A24BFF'; finPath(g, -s.L * 0.02, s.L * 0.25, -s.H * 0.42, 3, 1); g.fill(); },
    paint(g, s) {
      const hl = s.L / 2;
      g.fillStyle = linGrad(g, 2, 0, -4, 0, ['rgba(255,210,26,0)', '#FFD21A']);
      g.fillRect(-hl, -s.H, hl + 2, s.H * 2);
      g.strokeStyle = '#2a0a55'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(hl * 0.98, -1.5); g.lineTo(hl * 0.35, -3.2); g.stroke();
    },
  },
  chromis: {
    L: 14, H: 6.5, tail: 'fork', tw: 5, th: 7, c1: '#7AF7FF', c2: '#2BB5FF', tailC: '#5CE3FF', edge: '#1680C8',
    fins() {},
    paint(g, s) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); ell(g, 0, -s.H * 0.18, s.L * 0.3, s.H * 0.15); g.fill(); },
  },
  wrasse: {
    L: 30, H: 10, tail: 'fan', tw: 7, th: 9, c1: '#FF9CCB', c2: '#FF5FA6', tailC: '#FFE14A', edge: '#C83C7E',
    fins(g, s) { g.fillStyle = '#FFB5D8'; finPath(g, -s.L * 0.42, s.L * 0.3, -s.H * 0.42, 3, 1); g.fill(); },
    paint(g, s) {
      const hl = s.L / 2;
      g.strokeStyle = '#4FE6E0'; g.lineWidth = 1.7;
      g.beginPath(); g.moveTo(hl * 0.9, -0.5); g.bezierCurveTo(hl * 0.3, -2.4, -hl * 0.3, 1.5, -hl, -0.4); g.stroke();
      g.strokeStyle = '#FFE14A'; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(hl * 0.8, 2); g.bezierCurveTo(hl * 0.2, 1, -hl * 0.3, 3, -hl, 1.6); g.stroke();
    },
  },
};
const SPECIES_KEYS = Object.keys(SPECIES);

// fog: 0..1 tint toward fogColour (for depth)
function fishSprites(name, fogColor, fog) {
  const s = SPECIES[name];
  const key = `fish:${name}:${fogColor}:${fog}`;
  const hl = s.L / 2;
  const body = Art.spr(key + ':b', -s.L * 0.95, -s.H * 1.15, s.L * 1.6 + (s.snout || 0), s.H * 2.3, g => {
    s.fins(g, s);
    fishPath(g, s.L, s.H, s);
    g.save();
    g.fillStyle = s.horiz ? linGrad(g, hl, 0, -hl, 0, [s.c1, '#B9F05A', s.c2]) : linGrad(g, 0, -s.H / 2, 0, s.H / 2, [s.c1, s.c2]);
    g.fill();
    g.clip();
    s.paint(g, s);
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); ell(g, hl * 0.2, -s.H * 0.28, hl * 0.6, s.H * 0.14); g.fill();
    g.restore();
    fishPath(g, s.L, s.H, s);
    g.strokeStyle = rgba(s.edge, 0.55); g.lineWidth = 0.9; g.stroke();
    // pectoral fin
    g.fillStyle = rgba(s.tailC, 0.85);
    g.beginPath(); g.moveTo(hl * 0.25, s.H * 0.1); g.quadraticCurveTo(hl * 0.05, s.H * 0.38, -hl * 0.15, s.H * 0.22); g.quadraticCurveTo(0, s.H * 0.12, hl * 0.25, s.H * 0.1); g.fill();
    fishEye(g, hl * 0.52 + (s.snout || 0) * 0.2, -s.H * 0.18, Math.max(1.5, s.H * 0.11));
    if (fog > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(fogColor, fog); g.fillRect(-s.L * 2, -s.H * 2, s.L * 4, s.H * 4); }
  });
  const tail = Art.spr(key + ':t', -s.tw * 1.4, -s.th * 0.6, s.tw * 1.4 + 2, s.th * 1.2, g => {
    tailPath(g, s.tail, s.tw, s.th);
    g.fillStyle = s.tailC; g.fill();
    g.strokeStyle = rgba(s.edge, 0.5); g.lineWidth = 0.8; g.stroke();
    if (fog > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(fogColor, fog); g.fillRect(-s.tw * 2, -s.th, s.tw * 3, s.th * 2); }
  });
  return { body, tail, hl };
}
function drawFish(g, name, fogColor, fog, x, y, dir, sc, tailA, tilt = 0) {
  const f = fishSprites(name, fogColor, fog);
  g.save();
  g.translate(x, y);
  g.scale(dir * sc, sc);
  if (tilt) g.rotate(tilt);
  g.save(); g.translate(-f.hl + 0.5, 0); g.rotate(tailA); Art.draw(g, f.tail, 0, 0); g.restore();
  Art.draw(g, f.body, 0, 0);
  g.restore();
}

// ======================================================================= hero: Lolo the axolotl
const LOLO = { pink: '#FFA3CE', pinkD: '#F07BB3', belly: '#FFE3F0', gill: '#FF4F98', gillL: '#FF9AC8', line: '#B23C76', eye: '#3A1430' };
function drawLolo(g, o) {
  // o: {t, run, runAmt, kick, sx, sy, rot, blink, hurt, swim, happy, wave}
  const t = o.t;
  g.save();
  g.rotate(o.rot || 0);
  g.scale(o.sx || 1, o.sy || 1);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const wave = o.wave ?? 1;
  // ---- tail (spine with travelling wave)
  const N = 9, top = [], bot = [], spine = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const x = -12 - s * 20;
    const y = 1 + Math.sin(t * 9 - s * 4.2) * s * 3.4 * wave - s * 1.5;
    const th = lerp(5.2, 0.8, s);
    spine.push([x, y]); top.push([x, y - th]); bot.push([x, y + th]);
  }
  // fin membrane
  g.beginPath();
  g.moveTo(-6, -7.5);
  for (let i = 2; i <= N; i++) { const [x, y] = spine[i]; g.lineTo(x, y - lerp(9, 4.5, i / N)); }
  g.lineTo(spine[N][0] - 3, spine[N][1]);
  for (let i = N; i >= 2; i--) { const [x, y] = spine[i]; g.lineTo(x, y + lerp(6.5, 4, i / N)); }
  g.closePath();
  g.fillStyle = 'rgba(255,196,224,0.82)'; g.fill();
  g.strokeStyle = rgba(LOLO.line, 0.45); g.lineWidth = 1; g.stroke();
  // far legs
  legs(g, o, true);
  // far gills
  gills(g, t, o, true);
  // tail flesh
  g.beginPath();
  g.moveTo(top[0][0], top[0][1]);
  for (let i = 1; i <= N; i++) g.lineTo(top[i][0], top[i][1]);
  for (let i = N; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]);
  g.closePath();
  g.fillStyle = LOLO.pink; g.fill(); g.strokeStyle = LOLO.line; g.lineWidth = 1.3; g.stroke();
  // ---- body + head as one outlined shape
  g.beginPath(); ell(g, -3, 1.5, 12.5, 7); ell(g, 9, -2, 10.5, 8.6);
  g.strokeStyle = LOLO.line; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = LOLO.pink; g.fill();
  g.save();
  g.beginPath(); ell(g, -3, 1.5, 12.5, 7); ell(g, 9, -2, 10.5, 8.6); g.clip();
  g.fillStyle = LOLO.belly; g.beginPath(); ell(g, 3, 9, 17, 5.5); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); ell(g, 7, -8.2, 6, 2.2, -0.15); g.fill();
  g.fillStyle = 'rgba(240,110,170,0.35)';
  for (const [x, y] of [[-8, -2], [-3, -4], [-12, 1], [2, -6]]) { g.beginPath(); circ(g, x, y, 1.1); g.fill(); }
  g.restore();
  // ---- near gills and legs
  gills(g, t, o, false);
  legs(g, o, false);
  // ---- face
  const ex = 13.4, ey = -3.6;
  if (o.hurt) {
    g.strokeStyle = LOLO.eye; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(ex - 2, ey - 2); g.lineTo(ex + 2, ey + 2); g.moveTo(ex + 2, ey - 2); g.lineTo(ex - 2, ey + 2); g.stroke();
  } else if (o.blink || o.happy) {
    g.strokeStyle = LOLO.eye; g.lineWidth = 1.4;
    g.beginPath(); g.arc(ex, ey + (o.happy ? 1 : 0), 2.2, o.happy ? 1.15 * Math.PI : 0.1 * Math.PI, o.happy ? 1.85 * Math.PI : 0.9 * Math.PI); g.stroke();
  } else {
    g.fillStyle = LOLO.eye; g.beginPath(); circ(g, ex, ey, 2.6); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); circ(g, ex - 0.8, ey - 0.9, 1); g.fill();
    g.beginPath(); circ(g, ex + 0.9, ey + 0.9, 0.45); g.fill();
  }
  g.fillStyle = 'rgba(255,80,140,0.42)'; g.beginPath(); ell(g, 11.5, 1.8, 2.8, 1.6); g.fill();
  g.strokeStyle = LOLO.line; g.lineWidth = 1.2;
  g.beginPath();
  if (o.hurt) { g.arc(16.2, 2.6, 1.6, 0, TAU); }
  else g.arc(15.6, -0.2, 3.3, 0.18 * Math.PI, 0.62 * Math.PI);
  g.stroke();
  g.restore();
}
function gills(g, t, o, far) {
  const base = [[3.2, -8.5], [1.6, -6.2], [0.6, -3.4]];
  const ang = [-2.25, -2.0, -1.75];
  const len = [9.5, 10.5, 9];
  for (let i = 0; i < 3; i++) {
    const w = Math.sin(t * 7 + i * 1.3 + (far ? 1 : 0)) * 0.16 + (o.swim ? -0.25 : 0);
    const a = ang[i] + w + (far ? -0.12 : 0);
    const bx = base[i][0] + (far ? 1.5 : 0), by = base[i][1] - (far ? 1.2 : 0);
    const ex = bx + Math.cos(a) * len[i], ey = by + Math.sin(a) * len[i];
    const mx = (bx + ex) / 2 + Math.cos(a + 1.57) * 1.8, my = (by + ey) / 2 + Math.sin(a + 1.57) * 1.8;
    g.strokeStyle = far ? '#D93A7E' : LOLO.gill; g.lineWidth = 2.6;
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    g.fillStyle = far ? '#F06AA8' : LOLO.gillL;
    for (let k = 1; k <= 4; k++) {
      const s = k / 4.4;
      const px = bx + (ex - bx) * s + (mx - (bx + ex) / 2) * (1 - (2 * s - 1) ** 2);
      const py = by + (ey - by) * s + (my - (by + ey) / 2) * (1 - (2 * s - 1) ** 2);
      const side = k % 2 ? 1 : -1;
      g.beginPath(); circ(g, px + Math.cos(a + 1.57 * side) * 1.7, py + Math.sin(a + 1.57 * side) * 1.7, 1.35); g.fill();
    }
  }
}
function legs(g, o, far) {
  const ph = o.run || 0, amt = o.runAmt || 0;
  const kick = o.kick || 0;
  const L = [[8, 6.5, 0], [-8, 6.5, Math.PI]];
  for (const [hx, hy, off] of L) {
    let a = Math.sin(ph + off + (far ? Math.PI : 0)) * 0.75 * amt;
    a += kick * (hx > 0 ? 0.9 : 1.3);
    const x = hx + (far ? 2.5 : 0), y = hy - (far ? 1 : 0);
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = far ? LOLO.pinkD : LOLO.pink; g.strokeStyle = LOLO.line; g.lineWidth = 1.2;
    g.beginPath(); rrect(g, -1.9, -1, 3.8, 6.4, 1.9); g.fill(); g.stroke();
    g.beginPath(); ell(g, 0.9, 5.2, 2.6, 1.5); g.fill(); g.stroke();
    g.restore();
  }
}

// ======================================================================= enemies
function drawCrab(g, o) { // origin at feet centre; o: {t, walk, dir, look, sc, angry, flat}
  const t = o.t, w = o.walk || 0;
  g.save();
  g.scale(o.sc || 1, (o.sc || 1) * (o.flat || 1));
  g.lineCap = 'round'; g.lineJoin = 'round';
  // legs
  g.strokeStyle = '#D23A22'; g.lineWidth = 2.2;
  for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 3; i++) {
    const bx = side * (5 + i * 3.5), by = -7;
    const lift = Math.max(0, Math.sin(w * 2 + i * 2.1 + (side > 0 ? 1.5 : 0))) * 2.5;
    const kx = side * (12 + i * 3), ky = -9 - lift;
    const fx = side * (14 + i * 3.4), fy = -lift * 0.6;
    g.beginPath(); g.moveTo(bx, by); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
  }
  // claws
  const snap = Math.max(0, Math.sin(t * 5)) * 0.35;
  for (let side = -1; side <= 1; side += 2) {
    const ax = side * 13, ay = -12;
    g.strokeStyle = '#D23A22'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(side * 9, -10); g.quadraticCurveTo(side * 15, -14, ax + side * 4, ay - 6); g.stroke();
    g.save(); g.translate(ax + side * 5, ay - 9); g.scale(side, 1);
    g.fillStyle = '#FF6A3D'; g.strokeStyle = '#A82A16'; g.lineWidth = 1.1;
    g.save(); g.rotate(-0.3 - snap); g.beginPath(); ell(g, 3, -2, 6, 3.2); g.fill(); g.stroke(); g.restore();
    g.save(); g.rotate(0.35 + snap); g.beginPath(); ell(g, 2.5, 1.6, 5, 2.4); g.fill(); g.stroke(); g.restore();
    g.restore();
  }
  // eye stalks
  for (let side = -1; side <= 1; side += 2) {
    g.strokeStyle = '#E8452A'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(side * 4, -15); g.lineTo(side * 5, -22); g.stroke();
  }
  // body
  g.beginPath(); ell(g, 0, -10, 14.5, 8.5);
  g.fillStyle = linGrad(g, 0, -19, 0, -2, ['#FF8E5E', '#E8452A']); g.fill();
  g.strokeStyle = '#A82A16'; g.lineWidth = 1.3; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); ell(g, -3, -15, 6, 2); g.fill();
  g.fillStyle = 'rgba(160,30,10,0.25)'; for (const x of [-7, 0, 7]) { g.beginPath(); circ(g, x, -9, 1.2); g.fill(); }
  // eyes
  const lx = (o.look || 0) * 1.1;
  for (let side = -1; side <= 1; side += 2) {
    g.fillStyle = '#fff'; g.strokeStyle = '#A82A16'; g.lineWidth = 1;
    g.beginPath(); circ(g, side * 5, -23.5, 3.4); g.fill(); g.stroke();
    g.fillStyle = '#1a1020'; g.beginPath(); circ(g, side * 5 + lx, -23.2, 1.6); g.fill();
    g.strokeStyle = '#6b1a0c'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(side * 2, -27.8 + (o.angry ? 1 : 0)); g.lineTo(side * 8, -28.2 - (o.angry ? 1 : 0)); g.stroke();
  }
  g.strokeStyle = '#6b1a0c'; g.lineWidth = 1.2;
  g.beginPath(); g.arc(0, -6.5, 3, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke();
  g.restore();
}

function urchinSprite(color = '#6A2FB0') {
  return Art.spr('urchin:' + color, -24, -24, 48, 48, g => {
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (i % 2) * 0.1, L = i % 2 ? 19 : 22;
      g.strokeStyle = shade(color, -0.25); g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.stroke();
      g.strokeStyle = shade(color, 0.45); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(Math.cos(a) * (L - 4), Math.sin(a) * (L - 4)); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.stroke();
    }
    g.fillStyle = radGrad(g, -3, -4, 1, 12, [shade(color, 0.35), color, shade(color, -0.4)]);
    g.beginPath(); circ(g, 0, 0, 11); g.fill();
    g.strokeStyle = shade(color, -0.5); g.lineWidth = 1; g.stroke();
    // grumpy little face
    for (const s of [-1, 1]) {
      g.fillStyle = '#fff'; g.beginPath(); circ(g, s * 3.8, -1, 2.6); g.fill();
      g.fillStyle = '#1a0b2a'; g.beginPath(); circ(g, s * 3.8, -0.6, 1.3); g.fill();
      g.strokeStyle = '#1a0b2a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * 1.4, -4.4); g.lineTo(s * 6, -3.6); g.stroke();
    }
    g.strokeStyle = '#1a0b2a'; g.lineWidth = 1; g.beginPath(); g.arc(0, 5.5, 2.2, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke();
  });
}

function drawPuffer(g, o) { // o: {t, k (0 deflated .. 1 puffed), dir, look}
  const k = o.k, t = o.t;
  const rx = lerp(14, 21, k), ry = lerp(10, 20, k);
  g.save(); g.scale(o.dir || 1, 1);
  // tail
  g.fillStyle = '#F5B92A';
  g.save(); g.translate(-rx + 2, 0); g.rotate(Math.sin(t * 10) * 0.35);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-8, -5); g.quadraticCurveTo(-6, 0, -8, 5); g.closePath(); g.fill(); g.restore();
  // spikes
  if (k > 0.05) {
    g.strokeStyle = '#C98A12'; g.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU;
      g.beginPath(); g.moveTo(Math.cos(a) * rx * 0.9, Math.sin(a) * ry * 0.9); g.lineTo(Math.cos(a) * (rx + 6 * k), Math.sin(a) * (ry + 6 * k)); g.stroke();
    }
  }
  g.beginPath(); ell(g, 0, 0, rx, ry);
  g.fillStyle = radGrad(g, -rx * 0.2, -ry * 0.4, 1, rx * 1.2, ['#FFF08A', '#FFD23F', '#F2A51C']); g.fill();
  g.strokeStyle = '#B9780F'; g.lineWidth = 1.2; g.stroke();
  g.save(); g.beginPath(); ell(g, 0, 0, rx, ry); g.clip();
  g.fillStyle = '#FFF9E0'; g.beginPath(); ell(g, 2, ry * 0.75, rx * 0.9, ry * 0.5); g.fill();
  g.fillStyle = 'rgba(140,80,10,0.35)';
  for (const [x, y] of [[-6, -5], [-1, -7], [-9, 0], [3, -3], [-4, -1]]) { g.beginPath(); circ(g, x * rx / 14, y * ry / 10, 1.3 + k); g.fill(); }
  g.restore();
  // fin
  g.fillStyle = '#FFC93A'; g.save(); g.translate(rx * 0.1, ry * 0.2); g.rotate(Math.sin(t * 14) * 0.5);
  g.beginPath(); ell(g, -3, 2, 4, 2.2, 0.6); g.fill(); g.restore();
  // face
  const ex = rx * 0.5, ey = -ry * 0.25, er = lerp(3.4, 4.6, k);
  g.fillStyle = '#fff'; g.strokeStyle = '#B9780F'; g.lineWidth = 0.9;
  g.beginPath(); circ(g, ex, ey, er); g.fill(); g.stroke();
  g.fillStyle = '#1a1020'; g.beginPath(); circ(g, ex + 1 + (o.look || 0), ey + 0.3, er * 0.5); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); circ(g, ex + 0.6, ey - 1, er * 0.18); g.fill();
  g.fillStyle = '#E8643A'; g.beginPath(); ell(g, rx * 0.86, ry * 0.22, 1.6 + k * 0.6, 1.8 + k); g.fill();
  if (k > 0.5) { g.fillStyle = 'rgba(255,110,140,0.5)'; g.beginPath(); ell(g, rx * 0.4, ry * 0.2, 3, 2); g.fill(); }
  g.restore();
}

function drawJelly(g, o) { // origin = top of bell centre; o: {t, sq (squash), hue}
  const t = o.t, p = Math.sin(t * 3.2);
  const sx = 1 + p * 0.07 + (o.sq || 0) * 0.25, sy = 1 - p * 0.07 - (o.sq || 0) * 0.3;
  const c = o.color || '#FF8AD8';
  g.save();
  // tentacles
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x0 = (i - 2) * 5.5 * sx;
    g.strokeStyle = rgba(shade(c, 0.4), 0.75); g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x0, 12 * sy);
    for (let k = 1; k <= 6; k++) g.lineTo(x0 + Math.sin(t * 3 + k * 0.9 + i) * 2.4 * (k / 3), 12 * sy + k * 4.6);
    g.stroke();
  }
  for (let i = 0; i < 2; i++) {
    const x0 = (i ? 3 : -3) * sx;
    g.strokeStyle = rgba(shade(c, -0.1), 0.6); g.lineWidth = 3;
    g.beginPath(); g.moveTo(x0, 12 * sy);
    for (let k = 1; k <= 4; k++) g.lineTo(x0 + Math.sin(t * 2.4 + k + i * 2) * 3, 12 * sy + k * 4.5);
    g.stroke();
  }
  // bell
  g.save(); g.scale(sx, sy);
  g.beginPath();
  g.moveTo(-17, 12);
  g.bezierCurveTo(-18, -4, -10, -12, 0, -12);
  g.bezierCurveTo(10, -12, 18, -4, 17, 12);
  for (let i = 0; i < 6; i++) { const x = 17 - (i + 0.5) * (34 / 6); g.quadraticCurveTo(x + 3, 16, x - 2.8, 12); }
  g.closePath();
  g.fillStyle = radGrad(g, -4, -5, 1, 22, [rgba('#ffffff', 0.9), rgba(c, 0.85), rgba(shade(c, -0.2), 0.75)]);
  g.fill();
  g.strokeStyle = rgba(shade(c, -0.35), 0.8); g.lineWidth = 1.2; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); ell(g, -6, -5, 5, 2.4, -0.4); g.fill();
  // face
  g.fillStyle = '#5a1648';
  g.beginPath(); circ(g, -5, 2, 1.7); circ(g, 5, 2, 1.7); g.fill();
  g.strokeStyle = '#5a1648'; g.lineWidth = 1.1; g.beginPath(); g.arc(0, 4, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.fillStyle = 'rgba(255,90,160,0.45)'; g.beginPath(); ell(g, -9, 5, 2.4, 1.3); ell(g, 9, 5, 2.4, 1.3); g.fill();
  g.restore();
  g.restore();
}

function drawTurtle(g, o) { // origin = top of shell centre (the walkable surface); o: {t, dir, w}
  const t = o.t;
  const W = (o.w || 96) / 2;
  g.save(); g.scale(o.dir || 1, 1);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fl = Math.sin(t * 3);
  // back flippers
  g.fillStyle = '#4FAE63'; g.strokeStyle = '#256B3A'; g.lineWidth = 1.4;
  g.save(); g.translate(-W * 0.7, 16); g.rotate(0.5 + fl * 0.35); g.beginPath(); ell(g, -8, 2, 11, 5); g.fill(); g.stroke(); g.restore();
  // front flipper (far)
  g.save(); g.translate(W * 0.55, 15); g.rotate(-0.2 - fl * 0.6); g.beginPath(); ell(g, 4, 10, 6, 16, -0.4); g.fillStyle = '#3F9653'; g.fill(); g.stroke(); g.restore();
  // head
  g.fillStyle = '#6CC67A';
  g.beginPath(); ell(g, W + 6, 12 + Math.sin(t * 1.5), 12, 9); g.fill(); g.stroke();
  g.fillStyle = '#1b2a1b'; g.beginPath(); circ(g, W + 10, 9 + Math.sin(t * 1.5), 2.2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); circ(g, W + 10.6, 8.2 + Math.sin(t * 1.5), 0.8); g.fill();
  g.strokeStyle = '#256B3A'; g.lineWidth = 1.1; g.beginPath(); g.arc(W + 13, 13 + Math.sin(t * 1.5), 3, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  // plastron
  g.fillStyle = '#F4E3A1'; g.strokeStyle = '#B89A4A'; g.lineWidth = 1.3;
  g.beginPath(); ell(g, 0, 20, W * 0.95, 6); g.fill(); g.stroke();
  // shell dome
  g.beginPath();
  g.moveTo(-W, 20);
  g.bezierCurveTo(-W, 4, -W * 0.6, 0, 0, 0);
  g.bezierCurveTo(W * 0.6, 0, W, 4, W, 20);
  g.closePath();
  g.fillStyle = linGrad(g, 0, 0, 0, 22, ['#7ACB72', '#3E9A55', '#2B7442']); g.fill();
  g.strokeStyle = '#1F5A33'; g.lineWidth = 1.6; g.stroke();
  g.save(); g.clip();
  g.strokeStyle = 'rgba(200,240,170,0.55)'; g.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    const cx = i * W * 0.38, cy = 9 + Math.abs(i) * 1.5;
    g.beginPath();
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6; const x = cx + Math.cos(a) * W * 0.2, y = cy + Math.sin(a) * 6.5; k ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath(); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); ell(g, -W * 0.2, 3, W * 0.5, 2.5); g.fill();
  g.restore();
  // front flipper (near)
  g.fillStyle = '#5DBA6E'; g.strokeStyle = '#256B3A'; g.lineWidth = 1.4;
  g.save(); g.translate(W * 0.45, 18); g.rotate(0.15 + fl * 0.6); g.beginPath(); ell(g, 2, 11, 6.5, 17, -0.5); g.fill(); g.stroke(); g.restore();
  g.restore();
}

function drawBoss(g, o) { // Old Grumbleshell, a big hermit crab. origin = feet centre
  const t = o.t;
  g.save();
  g.scale(o.dir || 1, 1);
  // big spiral shell on its back
  g.save(); g.translate(-14, -46 + (o.bob || 0));
  g.rotate(-0.2);
  g.fillStyle = linGrad(g, -40, -40, 40, 40, ['#FFE3B8', '#FF9F7A', '#E0607A']);
  g.strokeStyle = '#8E2F4A'; g.lineWidth = 2.4;
  g.beginPath(); ell(g, 0, 0, 40, 36); g.fill(); g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  for (let a = 0; a < TAU * 2.6; a += 0.15) { const r = 34 - a * 4.6; const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.9; a ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); ell(g, -12, -18, 14, 6, -0.5); g.fill();
  // little crown — he thinks he is the king
  g.fillStyle = '#FFD23F'; g.strokeStyle = '#B07A00'; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-14, -34); g.lineTo(-12, -46); g.lineTo(-5, -39); g.lineTo(0, -49); g.lineTo(5, -39); g.lineTo(12, -46); g.lineTo(14, -34); g.closePath(); g.fill(); g.stroke();
  g.restore();
  // crab front
  g.save(); g.translate(18, 0);
  drawCrab(g, { t, walk: o.walk, look: o.look, sc: 2.2, angry: !o.dizzy, flat: o.flat || 1 });
  g.restore();
  if (o.dizzy) {
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * TAU / 3;
      g.fillStyle = '#FFE45C'; g.beginPath(); starPath(g, 18 + Math.cos(a) * 18, -78 + Math.sin(a) * 5, 5, 4.5, 2); g.fill();
    }
  }
  g.restore();
}

// ======================================================================= items
const GEM_COLORS = [
  ['#3BF0E0', '#D2FFFA', '#0FA8A6'],
  ['#FF6FB5', '#FFD6EA', '#C83580'],
  ['#FFD23F', '#FFF6C2', '#D2900E'],
  ['#A4F25E', '#E9FFD2', '#4FAA22'],
];
function gemSprite(i) {
  const [c, l, d] = GEM_COLORS[i % 4];
  return Art.spr('gem' + i, -9, -11, 18, 22, g => {
    g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, -9); g.lineTo(7, -3); g.lineTo(0, 9); g.lineTo(-7, -3); g.closePath();
    g.fillStyle = c; g.fill();
    g.strokeStyle = d; g.lineWidth = 1.4; g.stroke();
    g.fillStyle = l; g.beginPath(); g.moveTo(0, -9); g.lineTo(7, -3); g.lineTo(0, -1); g.lineTo(-7, -3); g.closePath(); g.fill();
    g.fillStyle = rgba(d, 0.45); g.beginPath(); g.moveTo(0, -1); g.lineTo(7, -3); g.lineTo(0, 9); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); ell(g, -2.6, -4, 1.6, 1, -0.6); g.fill();
  });
}
function starSprite() {
  return Art.spr('starfish', -18, -18, 36, 36, g => {
    g.beginPath(); starPath(g, 0, 1, 5, 16, 7.4, -Math.PI / 2, 1);
    g.fillStyle = radGrad(g, -2, -3, 1, 17, ['#FFE08A', '#FFA347', '#FF6F61']); g.fill();
    g.strokeStyle = '#C8452E'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = 'rgba(255,240,200,0.8)';
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; for (const r of [6.5, 10]) { g.beginPath(); circ(g, Math.cos(a) * r, 1 + Math.sin(a) * r, 0.9); g.fill(); } }
    g.strokeStyle = '#7a2414'; g.lineWidth = 1.3;
    g.beginPath(); g.arc(-3, 0, 1.6, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke();
    g.beginPath(); g.arc(3, 0, 1.6, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke();
    g.beginPath(); g.arc(0, 2.5, 2.4, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = 'rgba(255,90,110,0.5)'; g.beginPath(); ell(g, -5.5, 3, 1.8, 1); ell(g, 5.5, 3, 1.8, 1); g.fill();
  });
}
function heartPath(g, x, y, s) {
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.1, y + s * 0.1, x - s * 0.55, y + s * 0.05, x - s * 0.55, y - s * 0.25);
  g.bezierCurveTo(x - s * 0.55, y - s * 0.55, x - s * 0.15, y - s * 0.6, x, y - s * 0.3);
  g.bezierCurveTo(x + s * 0.15, y - s * 0.6, x + s * 0.55, y - s * 0.55, x + s * 0.55, y - s * 0.25);
  g.bezierCurveTo(x + s * 0.55, y + s * 0.05, x + s * 0.1, y + s * 0.1, x, y + s * 0.35);
  g.closePath();
}
function heartSprite(empty) {
  return Art.spr('heart' + (empty ? 'e' : ''), -12, -12, 24, 24, g => {
    g.beginPath(); heartPath(g, 0, 1, 20);
    g.fillStyle = empty ? 'rgba(20,70,100,0.35)' : radGrad(g, -3, -4, 1, 14, ['#FFB3D4', '#FF5FA2', '#E2337E']);
    g.fill();
    g.strokeStyle = empty ? 'rgba(255,255,255,0.7)' : '#A81F5A'; g.lineWidth = 1.6; g.stroke();
    if (!empty) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); ell(g, -5, -3.5, 2.6, 1.6, -0.6); g.fill(); }
  });
}
function glowSprite(color) {
  return Art.spr('glow' + color, -32, -32, 64, 64, g => {
    g.fillStyle = radGrad(g, 0, 0, 0, 32, [[0, rgba(color, 0.9)], [0.25, rgba(color, 0.45)], [1, rgba(color, 0)]]);
    g.fillRect(-32, -32, 64, 64);
  }, 0.5);
}
function bubbleSprite() {
  return Art.spr('bubble', -9, -9, 18, 18, g => {
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); circ(g, 0, 0, 7.5); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); ell(g, -2.6, -3, 2, 1.3, -0.6); g.fill();
  });
}
function sparkleSprite() {
  return Art.spr('sparkle', -10, -10, 20, 20, g => {
    g.fillStyle = 'rgba(255,255,230,0.4)'; g.beginPath(); circ(g, 0, 0, 4); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); starPath(g, 0, 0, 4, 9, 1.6, 0); g.fill();
  });
}
function clamSprite(used) {
  return Art.spr('clam' + (used ? 'u' : ''), -1, -1, 34, 34, g => {
    const base = used ? '#8C88A8' : '#B47CFF', dark = used ? '#5D5878' : '#6B3FC8', light = used ? '#B8B4CC' : '#E2C8FF';
    g.beginPath(); rrect(g, 1, 1, 30, 30, 8);
    g.fillStyle = linGrad(g, 0, 0, 0, 32, [light, base, dark]); g.fill();
    g.strokeStyle = used ? '#45405e' : '#4A2394'; g.lineWidth = 1.8; g.stroke();
    g.save(); g.beginPath(); rrect(g, 1, 1, 30, 30, 8); g.clip();
    g.strokeStyle = rgba('#ffffff', 0.35); g.lineWidth = 1.4;
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(16, 30); g.lineTo(16 + i * 6, 2); g.stroke(); }
    g.restore();
    g.strokeStyle = used ? '#45405e' : '#4A2394'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(4, 17); g.quadraticCurveTo(16, 21, 28, 17); g.stroke();
    if (!used) {
      g.fillStyle = radGrad(g, 16, 18, 0, 6, ['#FFFFFF', '#FFE680', 'rgba(255,214,90,0)']);
      g.beginPath(); circ(g, 16, 18.5, 5); g.fill();
      g.fillStyle = '#FFF6C8'; g.beginPath(); circ(g, 16, 18.5, 2.6); g.fill();
    }
  });
}
function lanternSprite(lit) {
  return Art.spr('lantern' + (lit ? 1 : 0), -14, -62, 28, 64, g => {
    // coral-stone post
    g.fillStyle = linGrad(g, -6, 0, 6, 0, ['#E9DDC4', '#C9B791', '#A8956C']);
    g.strokeStyle = '#7d6a45'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-6, 0); g.lineTo(-4.5, -38); g.lineTo(4.5, -38); g.lineTo(6, 0); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); rrect(g, -9, -3, 18, 4, 2); g.fill(); g.stroke();
    g.beginPath(); rrect(g, -8, -42, 16, 5, 2); g.fill(); g.stroke();
    // crystal
    g.beginPath(); g.moveTo(0, -60); g.lineTo(8, -50); g.lineTo(0, -40); g.lineTo(-8, -50); g.closePath();
    g.fillStyle = lit ? radGrad(g, -2, -53, 1, 12, ['#FFFFFF', '#FFE45C', '#FFB21F']) : linGrad(g, 0, -60, 0, -40, ['#CFEFF5', '#86BFCC']);
    g.fill();
    g.strokeStyle = lit ? '#C47B00' : '#5b8a95'; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -58); g.lineTo(-5, -50); g.stroke();
  });
}
function shrineSprite() {
  return Art.spr('shrine', -52, -90, 104, 92, g => {
    // coral rock pedestal
    g.fillStyle = linGrad(g, 0, -30, 0, 0, ['#FFB4C8', '#F0789A', '#C9506F']);
    g.strokeStyle = '#8E2F4A'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-34, -18, -22, -30); g.lineTo(22, -30); g.quadraticCurveTo(34, -18, 30, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.3)';
    for (const [x, y, r] of [[-14, -20, 3], [8, -14, 2.4], [18, -22, 2], [-4, -8, 2]]) { g.beginPath(); circ(g, x, y, r); g.fill(); }
    // lower shell half
    const rib = (top) => {
      g.beginPath();
      if (!top) { g.moveTo(-44, -34); g.quadraticCurveTo(0, -4, 44, -34); g.quadraticCurveTo(0, -24, -44, -34); }
      else { g.moveTo(-42, -38); g.bezierCurveTo(-46, -84, 46, -84, 42, -38); g.quadraticCurveTo(0, -50, -42, -38); }
      g.closePath();
    };
    rib(false);
    g.fillStyle = linGrad(g, 0, -34, 0, -16, ['#FFF0F6', '#FFB0CF']); g.fill(); g.strokeStyle = '#B5426E'; g.lineWidth = 1.8; g.stroke();
    rib(true);
    g.fillStyle = linGrad(g, 0, -80, 0, -38, ['#FFE7F1', '#FFA9CB', '#F27BAA']); g.fill(); g.stroke();
    g.save(); rib(true); g.clip();
    g.strokeStyle = 'rgba(181,66,110,0.45)'; g.lineWidth = 1.5;
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(0, -40); g.lineTo(i * 12, -86); g.stroke(); }
    g.restore();
  });
}
function ventSprite(color) {
  return Art.spr('vent' + color, -24, -20, 48, 22, g => {
    g.fillStyle = linGrad(g, 0, -18, 0, 0, [shade(color, 0.25), color, shade(color, -0.3)]);
    g.strokeStyle = shade(color, -0.5); g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-16, -16, -8, -16); g.lineTo(8, -16); g.quadraticCurveTo(16, -16, 22, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = shade(color, -0.6); g.beginPath(); ell(g, 0, -15.5, 8, 2.6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); ell(g, -9, -9, 4, 1.6, -0.5); g.fill();
  });
}
function spongeSprite() {
  return Art.spr('sponge', -24, -22, 48, 24, g => {
    g.fillStyle = linGrad(g, 0, -20, 0, 0, ['#FFC36B', '#FF9A3C', '#E0701A']);
    g.strokeStyle = '#A84E0E'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-20, 0); g.bezierCurveTo(-24, -12, -18, -20, -8, -20); g.lineTo(8, -20); g.bezierCurveTo(18, -20, 24, -12, 20, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#C45A12';
    for (const [x, y, r] of [[-10, -12, 2.6], [0, -9, 2], [9, -13, 2.4], [-3, -15, 1.6], [13, -6, 1.6], [-14, -5, 1.6]]) { g.beginPath(); ell(g, x, y, r, r * 0.7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); ell(g, -6, -17, 8, 2); g.fill();
  });
}

// ======================================================================= decor
function decorSprite(kind, v, pal) {
  const key = `dec:${kind}:${v}:${pal.key}`;
  const rand = mulberry32(hashStr(key));
  switch (kind) {
    case 'grass': return Art.spr(key, -18, -40, 36, 41, g => {
      const n = 6 + (v % 3);
      for (let i = 0; i < n; i++) {
        const x = rr(rand, -9, 9), h = rr(rand, 16, 36), bend = rr(rand, -9, 9);
        g.strokeStyle = pick(rand, pal.grass); g.lineWidth = rr(rand, 2.2, 3.4);
        g.beginPath(); g.moveTo(x, 1); g.quadraticCurveTo(x + bend * 0.3, -h * 0.6, x + bend, -h); g.stroke();
      }
    });
    case 'branch': return Art.spr(key, -26, -50, 52, 51, g => {
      const col = pal.coral[v % pal.coral.length];
      const br = (x, y, a, len, w, d) => {
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        g.strokeStyle = col; g.lineWidth = w;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
        if (d > 0) { br(x2, y2, a - rr(rand, 0.3, 0.6), len * 0.75, w * 0.78, d - 1); br(x2, y2, a + rr(rand, 0.3, 0.6), len * 0.75, w * 0.78, d - 1); }
        else { g.fillStyle = shade(col, 0.45); g.beginPath(); circ(g, x2, y2, w * 0.55); g.fill(); }
      };
      br(0, 0, -Math.PI / 2 + rr(rand, -0.2, 0.2), 13, 5, 3);
    });
    case 'brain': return Art.spr(key, -18, -18, 36, 19, g => {
      const col = pal.coral[(v + 1) % pal.coral.length];
      g.beginPath(); g.moveTo(-16, 0); g.bezierCurveTo(-16, -20, 16, -20, 16, 0); g.closePath();
      g.fillStyle = linGrad(g, 0, -15, 0, 0, [shade(col, 0.3), col, shade(col, -0.25)]); g.fill();
      g.strokeStyle = shade(col, -0.45); g.lineWidth = 1.2; g.stroke();
      g.save(); g.clip(); g.strokeStyle = rgba(shade(col, -0.4), 0.6); g.lineWidth = 1.1;
      for (let k = 0; k < 5; k++) { g.beginPath(); for (let x = -16; x <= 16; x += 2) { const y = -2 - k * 3 + Math.sin(x * 0.6 + k * 2) * 1.2; x === -16 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
      g.restore();
    });
    case 'fan': return Art.spr(key, -24, -48, 48, 49, g => {
      const col = pal.fan[v % pal.fan.length];
      g.strokeStyle = col; g.lineCap = 'round';
      const ends = [];
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.2, L = rr(rand, 34, 44);
        const ex = Math.cos(a) * L, ey = Math.sin(a) * L;
        ends.push([ex, ey]);
        g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * 0.3, ey * 0.6, ex, ey); g.stroke();
      }
      g.lineWidth = 0.9; g.strokeStyle = rgba(col, 0.75);
      for (let r = 0.3; r < 1; r += 0.12) { g.beginPath(); ends.forEach(([x, y], i) => (i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r))); g.stroke(); }
    });
    case 'tubes': return Art.spr(key, -18, -38, 36, 39, g => {
      const n = 3 + (v % 2);
      for (let i = 0; i < n; i++) {
        const col = pal.tube[(v + i) % pal.tube.length];
        const x = -10 + i * (20 / (n - 1)), h = rr(rand, 14, 34), w = rr(rand, 5, 7);
        g.fillStyle = linGrad(g, x - w, 0, x + w, 0, [shade(col, 0.25), col, shade(col, -0.25)]);
        g.strokeStyle = shade(col, -0.45); g.lineWidth = 1.1;
        g.beginPath(); rrect(g, x - w / 2, -h, w, h + 1, w / 2.4); g.fill(); g.stroke();
        g.fillStyle = shade(col, -0.55); g.beginPath(); ell(g, x, -h + 1.5, w * 0.36, 1.3); g.fill();
      }
    });
    case 'anemone': return Art.spr(key, -20, -30, 40, 31, g => {
      const col = pal.anem[v % pal.anem.length];
      for (let i = 0; i < 15; i++) {
        const a = -Math.PI / 2 + (i - 7) * 0.17, L = rr(rand, 14, 22);
        const ex = Math.cos(a) * L, ey = -8 + Math.sin(a) * L;
        g.strokeStyle = col; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(ex * 0.4 + rr(rand, -3, 3), ey * 0.7, ex, ey); g.stroke();
        g.fillStyle = shade(col, 0.55); g.beginPath(); circ(g, ex, ey, 1.6); g.fill();
      }
      g.fillStyle = linGrad(g, 0, -10, 0, 0, [shade(col, -0.1), shade(col, -0.35)]);
      g.beginPath(); rrect(g, -7, -10, 14, 11, 4); g.fill();
    });
    case 'rock': return Art.spr(key, -22, -20, 44, 21, g => {
      const w = rr(rand, 14, 20), h = rr(rand, 10, 17);
      g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-w, -h * 0.9, -w * 0.3, -h, w * 0.1, -h); g.bezierCurveTo(w * 0.8, -h, w, -h * 0.5, w, 0); g.closePath();
      g.fillStyle = linGrad(g, 0, -h, 0, 0, [shade(pal.rock, 0.3), pal.rock, shade(pal.rock, -0.3)]); g.fill();
      g.strokeStyle = shade(pal.rock, -0.5); g.lineWidth = 1.3; g.stroke();
      g.fillStyle = rgba(pal.grass[0], 0.7); g.beginPath(); ell(g, -w * 0.2, -h * 0.92, w * 0.5, 2.2); g.fill();
    });
    case 'shell': return Art.spr(key, -10, -12, 20, 13, g => {
      const col = v % 2 ? '#FFC1D9' : '#FFE2B3';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-8, -5); g.bezierCurveTo(-8, -13, 8, -13, 8, -5); g.closePath();
      g.fillStyle = col; g.fill(); g.strokeStyle = shade(col, -0.4); g.lineWidth = 1; g.stroke();
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -1); g.lineTo(i * 3, -10); g.stroke(); }
    });
    case 'star': return Art.spr(key, -10, -9, 20, 10, g => {
      g.save(); g.scale(1, 0.45);
      g.beginPath(); starPath(g, 0, -9, 5, 9, 3.4, -Math.PI / 2, 1);
      const col = v % 2 ? '#4C7BFF' : '#FF8A5C';
      g.fillStyle = col; g.fill(); g.strokeStyle = shade(col, -0.4); g.lineWidth = 1.4; g.stroke();
      g.restore();
    });
    case 'column': return Art.spr(key, -14, -74, 28, 75, g => {
      const h = 40 + (v % 3) * 14;
      g.fillStyle = linGrad(g, -9, 0, 9, 0, [shade(pal.stone, 0.3), pal.stone, shade(pal.stone, -0.3)]);
      g.strokeStyle = shade(pal.stone, -0.5); g.lineWidth = 1.3;
      g.beginPath(); rrect(g, -12, -5, 24, 5, 1.5); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-8, -5); g.lineTo(-8, -h); g.lineTo(-3, -h - 4); g.lineTo(2, -h + 1); g.lineTo(8, -h - 2); g.lineTo(8, -5); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = rgba(shade(pal.stone, -0.5), 0.5);
      for (const x of [-4, 0, 4]) { g.beginPath(); g.moveTo(x, -6); g.lineTo(x, -h + 2); g.stroke(); }
      g.fillStyle = rgba(pal.grass[0], 0.8); g.beginPath(); ell(g, 3, -h + 2, 5, 2); g.fill();
    });
    case 'amphora': return Art.spr(key, -12, -30, 24, 31, g => {
      const col = '#D98A4E';
      g.save(); g.rotate(v % 2 ? 0.35 : -0.2);
      g.fillStyle = linGrad(g, -9, 0, 9, 0, [shade(col, 0.3), col, shade(col, -0.3)]);
      g.strokeStyle = '#7a4320'; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(-3, -26); g.lineTo(3, -26); g.lineTo(3, -22); g.bezierCurveTo(10, -18, 10, -4, 2, 0); g.lineTo(-2, 0); g.bezierCurveTo(-10, -4, -10, -18, -3, -22); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,230,180,0.6)'; g.beginPath(); g.moveTo(-7, -12); g.lineTo(7, -12); g.stroke();
      g.restore();
    });
    case 'chest': return Art.spr(key, -16, -22, 32, 23, g => {
      g.fillStyle = '#9B5E2E'; g.strokeStyle = '#5a3312'; g.lineWidth = 1.4;
      g.beginPath(); rrect(g, -13, -12, 26, 12, 2); g.fill(); g.stroke();
      g.save(); g.translate(-13, -12); g.rotate(-0.5);
      g.beginPath(); rrect(g, 0, -9, 26, 9, [5, 5, 0, 0]); g.fill(); g.stroke(); g.restore();
      g.fillStyle = '#FFD23F'; g.beginPath(); circ(g, -3, -13, 3); circ(g, 3, -14, 2.6); circ(g, 7, -12.5, 2.4); circ(g, 0, -15.5, 2.4); g.fill();
      g.fillStyle = '#E8B021'; g.fillRect(-13, -7, 26, 2.2); g.fillRect(-1.6, -12, 3.2, 12);
    });
    case 'pillar': return Art.spr(key, -14, -96, 28, 97, g => {
      const h = 66 + (v % 2) * 24;
      g.fillStyle = linGrad(g, -10, 0, 10, 0, ['#FFFFFF', '#F1ECFA', '#CFC5E6']);
      g.strokeStyle = '#8C7DB8'; g.lineWidth = 1.3;
      g.beginPath(); rrect(g, -9, -h, 18, h, 2); g.fill(); g.stroke();
      g.fillStyle = '#FFD23F'; g.strokeStyle = '#B07A00';
      g.beginPath(); rrect(g, -13, -h - 6, 26, 7, 2); g.fill(); g.stroke();
      g.beginPath(); rrect(g, -12, -5, 24, 5, 1.5); g.fill(); g.stroke();
      g.fillStyle = '#FF7FB8'; g.beginPath(); circ(g, 0, -h - 9, 3.2); g.fill();
      g.strokeStyle = 'rgba(140,125,184,0.5)';
      for (const x of [-4, 0, 4]) { g.beginPath(); g.moveTo(x, -h + 2); g.lineTo(x, -6); g.stroke(); }
    });
  }
  return null;
}

// a whole swaying kelp stalk, drawn live
function drawKelp(g, x, y, h, t, ph, col, colL) {
  const segs = Math.max(4, Math.round(h / 16));
  let px = x, py = y;
  const pts = [[px, py]];
  for (let i = 1; i <= segs; i++) {
    const s = i / segs;
    const sway = Math.sin(t * 1.1 + ph + s * 2.2) * 10 * s + Math.sin(t * 2.3 + ph * 2) * 2 * s;
    pts.push([x + sway, y - h * s]);
  }
  g.lineCap = 'round'; g.lineJoin = 'round';
  // blades
  for (let i = 1; i < pts.length; i++) {
    const [bx, by] = pts[i];
    const side = i % 2 ? 1 : -1;
    const fl = Math.sin(t * 1.6 + ph + i) * 0.25;
    g.fillStyle = i % 3 ? col : colL;
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + side * 12, by - 10 + fl * 10, bx + side * 22, by - 4 + fl * 14);
    g.quadraticCurveTo(bx + side * 12, by + 2, bx, by + 4);
    g.closePath(); g.fill();
    if (i % 2 === 0) { g.fillStyle = '#FFD84A'; g.beginPath(); circ(g, bx + side * 2, by + 2, 2.2); g.fill(); }
  }
  g.strokeStyle = shade(col, -0.25); g.lineWidth = 3.4;
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}

// ======================================================================= sky bits
function cloudSprite(v) {
  return Art.spr('cloud' + v, -70, -40, 140, 50, g => {
    const rand = mulberry32(100 + v);
    const puffs = [];
    for (let i = 0; i < 7; i++) puffs.push([rr(rand, -46, 46), rr(rand, -10, 2), rr(rand, 14, 26)]);
    puffs.push([0, -14, 28]);
    g.fillStyle = 'rgba(150,200,235,0.6)';
    g.beginPath(); for (const [x, y, r] of puffs) circ(g, x + 2, y + 5, r); g.fill();
    g.fillStyle = '#FFFFFF';
    g.beginPath(); for (const [x, y, r] of puffs) circ(g, x, y, r); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.0)';
  }, 0.6);
}
function islandSprite(v) {
  return Art.spr('island' + v, -90, -70, 180, 74, g => {
    g.fillStyle = '#F7E3A3';
    g.beginPath(); g.moveTo(-80, 2); g.quadraticCurveTo(-40, -14, 0, -15); g.quadraticCurveTo(45, -14, 80, 2); g.closePath(); g.fill();
    g.fillStyle = '#56C46A';
    g.beginPath(); g.moveTo(-50, -10); g.quadraticCurveTo(-10, -32, 40, -11); g.closePath(); g.fill();
    const palm = (x, h, lean) => {
      g.strokeStyle = '#9C6B3F'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, -10); g.quadraticCurveTo(x + lean * 0.4, -h * 0.6, x + lean, -h); g.stroke();
      g.fillStyle = '#3FB85A';
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.55;
        g.beginPath(); g.moveTo(x + lean, -h);
        g.quadraticCurveTo(x + lean + Math.cos(a) * 14, -h + Math.sin(a) * 8 - 4, x + lean + Math.cos(a) * 24, -h + Math.sin(a) * 10 + 8);
        g.quadraticCurveTo(x + lean + Math.cos(a) * 12, -h + Math.sin(a) * 6 + 2, x + lean, -h);
        g.fill();
      }
    };
    palm(-14 + v * 6, 54, -10); palm(10, 46, 12); if (v % 2) palm(-30, 38, -6);
  }, 0.6);
}

// ======================================================================= light
function raySprite() {
  return Art.spr('ray', -40, 0, 80, 600, g => {
    g.fillStyle = linGrad(g, -40, 0, 40, 0, [[0, 'rgba(255,255,230,0)'], [0.5, 'rgba(255,255,230,1)'], [1, 'rgba(255,255,230,0)']]);
    g.fillRect(-40, 0, 80, 600);
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = linGrad(g, 0, 0, 0, 600, [[0, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]);
    g.fillRect(-40, 0, 80, 600);
  }, 0.25);
}

// Loopable water caustics (tileable), after the classic iterative-warp technique.
const Caustics = {
  frames: [], N: 112, count: 20, ready: false, k: 0,
  // build a few frames per call so the loading screen keeps animating
  step(budgetMs = 12) {
    const t0 = performance.now();
    while (this.frames.length < this.count && performance.now() - t0 < budgetMs) this.frames.push(this.make(this.frames.length / this.count * TAU));
    if (this.frames.length >= this.count) this.ready = true;
    return this.frames.length / this.count;
  },
  make(phase) {
    const N = this.N;
    const c = makeCanvas(N, N), g = c.getContext('2d');
    const img = g.createImageData(N, N), d = img.data;
    const K = [1, -1, 2, -1, 1], OFF = [0.3, 1.7, 2.9, 4.1, 5.3];
    const inten = 0.005;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = (x / N) * TAU - 250, py = (y / N) * TAU - 250;
      let ix = px, iy = py, c0 = 1;
      for (let n = 0; n < 5; n++) {
        const t = phase * K[n] + OFF[n];
        const nx = px + Math.cos(t - ix) + Math.sin(t + iy);
        const ny = py + Math.sin(t - iy) + Math.cos(t + ix);
        ix = nx; iy = ny;
        const a = px / (Math.sin(ix + t) / inten), b = py / (Math.cos(iy + t) / inten);
        c0 += 1 / Math.sqrt(a * a + b * b);
      }
      c0 /= 5;
      c0 = 1.17 - Math.pow(c0, 1.4);
      const v = Math.pow(Math.abs(c0), 8);
      const i = (y * N + x) * 4;
      d[i] = 255; d[i + 1] = 255; d[i + 2] = 236; d[i + 3] = Math.min(255, v * 255);
    }
    g.putImageData(img, 0, 0);
    return c;
  },
};
