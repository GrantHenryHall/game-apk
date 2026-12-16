'use strict';
// Controls. Touch is invisible: the left half of the screen is a floating slide control
// (put a thumb down anywhere, slide left or right to swim that way, slide down to drop
// through a ledge); the right half is the action side (tap to jump, tap again in the water
// to kick upward, swipe to spin). Keyboard and gamepads work too.

const Input = {
  keys: new Set(),
  state: { x: 0, down: false, jumpPressed: false, jumpHeld: false, spinPressed: false },
  nav: { left: false, right: false, up: false, down: false, confirm: false, back: false },
  clicks: [],
  ptr: new Map(),
  ripples: [],
  usedTouch: false,
  lastPad: { a: false, b: false, start: false, l: false, r: false, u: false, d: false },
  get jumpHeld() { return this.state.jumpHeld; },

  init(cv, getMode, isPauseHit) {
    this.cv = cv; this.getMode = getMode; this.isPauseHit = isPauseHit;
    const JUMP = ['Space', 'ArrowUp', 'KeyW', 'KeyZ', 'KeyK'], SPIN = ['KeyX', 'KeyJ', 'ShiftLeft', 'ShiftRight', 'KeyC'];
    addEventListener('keydown', e => {
      if (e.repeat) { if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); return; }
      this.keys.add(e.code);
      if (JUMP.includes(e.code)) this.state.jumpPressed = true;
      if (SPIN.includes(e.code)) this.state.spinPressed = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.nav.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.nav.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.nav.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.nav.down = true;
      if (e.code === 'Enter' || e.code === 'Space') this.nav.confirm = true;
      if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Backspace') this.nav.back = true;
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      Game.wake();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this.ptr.clear(); });

    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) }; };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      Game.wake();
      if (e.pointerType === 'touch') this.usedTouch = true;
      const p = pos(e);
      const mode = getMode();
      if (mode === 'play' && !isPauseHit(p.x, p.y) && (e.pointerType !== 'mouse' || this.usedTouch)) {
        const side = p.x < cv.width / 2 ? 'move' : 'act';
        this.ptr.set(e.pointerId, { side, x0: p.x, y0: p.y, x: p.x, y: p.y, t0: performance.now(), spun: false });
        if (side === 'act') { this.state.jumpPressed = true; }
        this.ripples.push({ x: p.x, y: p.y, t: 0 });
      } else {
        this.ptr.set(e.pointerId, { side: 'ui', x0: p.x, y0: p.y, x: p.x, y: p.y, t0: performance.now() });
      }
    }, { passive: false });
    cv.addEventListener('pointermove', e => {
      const q = this.ptr.get(e.pointerId);
      if (!q) return;
      const p = pos(e);
      q.x = p.x; q.y = p.y;
      const unit = cv.height / 100; // a slide of a few percent of the screen height
      if (q.side === 'move') {
        const dx = q.x - q.x0;
        if (Math.abs(dx) > unit * 14) q.x0 = q.x - Math.sign(dx) * unit * 14; // the anchor follows the thumb
      } else if (q.side === 'act' && !q.spun) {
        const d = Math.hypot(q.x - q.x0, q.y - q.y0);
        if (d > unit * 9 && performance.now() - q.t0 < 380) { q.spun = true; this.state.spinPressed = true; }
      }
    });
    const up = e => {
      Game.gesture(e.pointerType === 'touch');
      const q = this.ptr.get(e.pointerId);
      if (q && q.side === 'ui') {
        const p = pos(e);
        if (Math.hypot(p.x - q.x0, p.y - q.y0) < cv.height * 0.06) this.clicks.push(p);
      }
      this.ptr.delete(e.pointerId);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', e => this.ptr.delete(e.pointerId));
    cv.addEventListener('contextmenu', e => e.preventDefault());
  },

  // called once per frame before the game update
  poll() {
    const k = this.keys, st = this.state;
    let x = (k.has('ArrowRight') || k.has('KeyD') ? 1 : 0) - (k.has('ArrowLeft') || k.has('KeyA') ? 1 : 0);
    let down = k.has('ArrowDown') || k.has('KeyS');
    let held = ['Space', 'ArrowUp', 'KeyW', 'KeyZ', 'KeyK'].some(c => k.has(c));
    const unit = this.cv.height / 100;
    for (const q of this.ptr.values()) {
      if (q.side === 'move') {
        const dx = q.x - q.x0;
        if (dx > unit * 3) x = 1; else if (dx < -unit * 3) x = -1;
        if (q.y - q.y0 > unit * 12 && Math.abs(dx) < unit * 8) down = true;
      } else if (q.side === 'act') held = true;
    }
    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      const L = ax < -0.4 || gp.buttons[14]?.pressed, R = ax > 0.4 || gp.buttons[15]?.pressed;
      const U = ay < -0.5 || gp.buttons[12]?.pressed, D = ay > 0.5 || gp.buttons[13]?.pressed;
      if (L) x = -1; if (R) x = 1; if (D) down = true;
      const a = !!gp.buttons[0]?.pressed, b = !!(gp.buttons[2]?.pressed || gp.buttons[1]?.pressed), s = !!gp.buttons[9]?.pressed;
      if (a) held = true;
      const lp = this.lastPad;
      if (a && !lp.a) { st.jumpPressed = true; this.nav.confirm = true; Game.wake(); }
      if (b && !lp.b) { st.spinPressed = true; }
      if (s && !lp.start) this.nav.back = true;
      if (L && !lp.l) this.nav.left = true; if (R && !lp.r) this.nav.right = true;
      if (U && !lp.u) this.nav.up = true; if (D && !lp.d) this.nav.down = true;
      Object.assign(lp, { a, b, start: s, l: L, r: R, u: U, d: D });
      break;
    }
    st.x = x; st.down = down; st.jumpHeld = held;
    for (const r of this.ripples) r.t += 1 / 60;
    this.ripples = this.ripples.filter(r => r.t < 0.35);
  },
  clearPresses() { this.state.jumpPressed = false; this.state.spinPressed = false; },
  clearNav() { for (const k in this.nav) this.nav[k] = false; this.clicks.length = 0; },
  releaseAll() { this.ptr.clear(); this.clearPresses(); },
};
