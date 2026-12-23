// What a place is, and what it costs, lettered on the ground beside it. No streaming, no waiting: it is simply there.
import * as THREE from '../vendor/three.module.min.js';
import { clamp, damp } from './util.js';
export const half = v => { const x = Math.round(v * 2) / 2, w = Math.floor(x); return w ? w + (x > w ? '½' : '') : x ? '½' : '0'; };
export const rup = v => `${half(v)} ${Math.round(v * 2) / 2 <= 1 && v > 0 ? 'rupee' : 'rupees'}`;
// a plate the words of the street keep clear of
export class Tags {
  constructor(layer) { this.layer = layer; this.m = new Map(); this.v = new THREE.Vector3(); }
  plates() { const L = []; for (const o of this.m.values()) if (o.big && o.want && o.h && o.sx !== undefined) L.push({ tx: o.sx, ty: o.sy + o.h, w: o.w, h: o.h }); return L; }
  begin() { for (const o of this.m.values()) o.want = 0; }
  // top: who is doing what. mid: the thing and the price. low: how you stand
  put(key, x, z, top, mid, low, { tone = 'sell', big = 0, al = 1 } = {}) {
    let o = this.m.get(key); if (!o) { const el = document.createElement('div'); el.className = 'tag'; const a = document.createElement('b'), b = document.createElement('span'), c = document.createElement('i'); el.append(a, b, c); this.layer.append(el); o = { el, a, b, c, t: ['', '', ''], al: 0, w: 0, h: 0 }; this.m.set(key, o); }
    o.x = x; o.z = z; o.want = al; const cl = 'tag ' + tone + (big ? ' big' : ''); if (o.cl !== cl) { o.el.className = o.cl = cl; o.w = 0; } [top, mid, low || ''].forEach((s, i) => { if (o.t[i] !== s) { o.t[i] = s; [o.a, o.b, o.c][i].textContent = s; o.w = 0; } }); if (big && !o.big) o.al = Math.max(o.al, .92); o.big = big;
  }
  update(dt, cam, W, H, P, off) {
    const put = []; for (const [k, o] of [...this.m].sort((a, b) => (b[1].big || 0) - (a[1].big || 0) || Math.abs(a[1].z - P.z) - Math.abs(b[1].z - P.z))) {
      if (!o.want && o.al < .02) { o.el.remove(); this.m.delete(k); continue; }
      if (!o.w || o.W !== W) { o.W = W; o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; } this.v.set(o.x, .05, o.z).applyMatrix4(cam); let x = clamp((this.v.x * .5 + .5) * W, o.w / 2 + 8, W - o.w / 2 - 8), y = (-.5 * this.v.y + .5) * H; if (o.big) y = Math.min(y, H - o.h - 10);
      const hit = put.some(p => Math.abs(p.x - x) < (p.w + o.w) / 2 + 4 && y < p.y + p.h + 2 && y + o.h > p.y - 2), w = off || hit || y < 30 || y > H - 12 ? 0 : o.want * (o.big ? 1 : clamp((31 - Math.abs(o.z - P.z)) / 7)); if (w) put.push({ x, y, w: o.w, h: o.h });
      o.sx = x; o.sy = y; o.al = damp(o.al, w, o.big ? 26 : 7, dt); o.el.style.opacity = o.al.toFixed(3); o.el.style.transform = `translate3d(${(x - o.w / 2).toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  }
}
