// Touch, and walk. Nothing is drawn: the finger is the control. Hold and lean to walk that way, tap to go there.
import { clamp } from './util.js';
export class Input {
  constructor(el) {
    this.x = 0; this.y = 0; this.m = 0; this.tap = null; this.id = null; this.keys = new Set(); this.wheel = 0; this.first = () => { }; this.any = () => { };
    const R = () => clamp(Math.min(innerWidth, innerHeight) * .13, 38, 74);
    el.addEventListener('pointerdown', e => { if (this.id !== null) return; this.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (_) { } this.ox = this.sx = e.clientX; this.oy = this.sy = e.clientY; this.t0 = performance.now(); this.moved = 0; this.m = 0; this.any(); e.preventDefault(); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== this.id) return; let dx = e.clientX - this.ox, dy = e.clientY - this.oy, d = Math.hypot(dx, dy); const r = R(); this.moved = Math.max(this.moved, Math.hypot(e.clientX - this.sx, e.clientY - this.sy)); if (d > r) { this.ox += dx * (1 - r / d); this.oy += dy * (1 - r / d); dx *= r / d; dy *= r / d; d = r; } const k = clamp((d / r - .14) / .62); this.x = d ? dx / d : 0; this.y = d ? dy / d : 0; this.m = k; });
    const up = e => { if (e.pointerId !== this.id) return; if (e.type === 'pointerup' && this.moved < 11 && performance.now() - this.t0 < 380) this.tap = [e.clientX, e.clientY]; this.id = null; this.m = 0; if (e.type === 'pointerup') this.first(e); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => e.preventDefault(), { passive: false });
    el.addEventListener('wheel', e => { this.wheel = clamp(this.wheel - e.deltaY * .004, -2.2, 2.2); e.preventDefault(); this.any(); }, { passive: false });
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) e.preventDefault(); this.keys.add(k); this.any(); if (!e.repeat) this.first(e); }); addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => { this.keys.clear(); this.m = 0; this.id = null; });
  }
  // direction on screen: x right, y down the street; m how fast
  read(dt) { const K = this.keys, h = (a, b) => K.has(a) || K.has(b) ? 1 : 0, x = h('d', 'arrowright') - h('a', 'arrowleft'), y = h('s', 'arrowdown') - h('w', 'arrowup'), d = Math.hypot(x, y); if (d) return { x: x / d, y: y / d, m: 1 }; if (this.m > .01) return { x: this.x, y: this.y, m: this.m }; if (Math.abs(this.wheel) > .08) { const w = this.wheel; this.wheel *= Math.exp(-2.4 * dt); return { x: 0, y: w > 0 ? -1 : 1, m: clamp(Math.abs(w) * 1.4), wheel: 1 }; } return { x: 0, y: 0, m: 0 }; }
}
