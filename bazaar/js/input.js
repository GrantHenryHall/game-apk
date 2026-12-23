// Touch, and walk. Nothing is drawn: the finger is the control. Drag, and he walks that way. A tap does nothing.
import { clamp } from './util.js';
export class Input {
  constructor(el) {
    this.x = 0; this.y = 0; this.m = 0; this.id = null; this.keys = new Set(); this.wheel = 0; this.first = () => { }; this.any = () => { }; this.twice = () => { }; let tapAt = 0, tx = 0, ty = 0, dn = 0;
    // two fingers: closer, or further away. Walking waits until both are lifted.
    this.zoom = 1; const pt = new Map(), Z = v => clamp(v, .26, 1.25), gap = () => { const [a, b] = [...pt.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); }; let pin = null;
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { pin = { d: gap(), z: this.zoom }; this.id = null; this.m = 0; this.any(); } if (pin) { try { el.setPointerCapture(e.pointerId); } catch (_) { } e.preventDefault(); e.stopImmediatePropagation(); } });
    el.addEventListener('pointermove', e => { if (pt.has(e.pointerId)) pt.set(e.pointerId, [e.clientX, e.clientY]); if (pin) { if (pt.size === 2) this.zoom = Z(pin.z * pin.d / gap()); e.stopImmediatePropagation(); } });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { pt.delete(e.pointerId); if (pin) { if (!pt.size) pin = null; if (n === 'pointerup') this.first(e); e.stopImmediatePropagation(); } });
    el.addEventListener('wheel', e => { if (!e.ctrlKey) return; this.zoom = Z(this.zoom * Math.exp(e.deltaY * .01)); this.any(); e.preventDefault(); e.stopImmediatePropagation(); }, { passive: false });
    const R = () => clamp(Math.min(innerWidth, innerHeight) * .13, 38, 74);
    el.addEventListener('pointerdown', e => { if (this.id !== null) return; this.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (_) { } this.ox = tx = e.clientX; this.oy = ty = e.clientY; dn = e.timeStamp; this.m = 0; this.any(); e.preventDefault(); });
    el.addEventListener('pointermove', e => { if (e.pointerId !== this.id) return; let dx = e.clientX - this.ox, dy = e.clientY - this.oy, d = Math.hypot(dx, dy); const r = R(); if (d > r) { this.ox += dx * (1 - r / d); this.oy += dy * (1 - r / d); dx *= r / d; dy *= r / d; d = r; } const k = clamp((d / r - .14) / .62); this.x = d ? dx / d : 0; this.y = d ? dy / d : 0; this.m = k; });
    const up = e => { if (e.pointerId !== this.id) return; this.id = null; this.m = 0; if (e.type !== 'pointerup') return; this.first(e);
      // two quick taps: the whole screen, or back again. It is never taken without being asked for.
      const t = e.timeStamp, tap = t - dn < 260 && Math.hypot(e.clientX - tx, e.clientY - ty) < 12; if (tap && t - tapAt < 380) { tapAt = 0; this.twice(); } else tapAt = tap ? t : 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => e.preventDefault(), { passive: false });
    el.addEventListener('wheel', e => { this.wheel = clamp(this.wheel - e.deltaY * .004, -2.2, 2.2); e.preventDefault(); this.any(); }, { passive: false });
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase(); if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) e.preventDefault(); this.keys.add(k); this.any(); if (!e.repeat) this.first(e); }); addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase())); addEventListener('blur', () => { this.keys.clear(); this.m = 0; this.id = null; });
  }
  // direction on screen: x right, y down the street; m how fast
  read(dt) { const K = this.keys, h = (a, b) => K.has(a) || K.has(b) ? 1 : 0, x = h('d', 'arrowright') - h('a', 'arrowleft'), y = h('s', 'arrowdown') - h('w', 'arrowup'), d = Math.hypot(x, y); if (d) return { x: x / d, y: y / d, m: 1 }; if (this.m > .01) return { x: this.x, y: this.y, m: this.m }; if (Math.abs(this.wheel) > .08) { const w = this.wheel; this.wheel *= Math.exp(-2.4 * dt); return { x: 0, y: w > 0 ? -1 : 1, m: clamp(Math.abs(w) * 1.4), wheel: 1 }; } return { x: 0, y: 0, m: 0 }; }
}
