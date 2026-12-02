'use strict';
// GLOAMBOW input: keyboard, touch joystick and buttons, screen layout, main loop.
(function () {
  const G = window.G;
  const I = (G.input = { scrollY: 0, mx: 0, my: 0, shootHeld: false, shootDown: false, dash: false, swap: false, pause: false, map: false, confirm: false, back: false, up: false, down: false, tap: null });

  let game, over, octx, dpr = 1, vw = 0, vh = 0, scale = 1, gx = 0, gy = 0;
  let safeL = 0, safeR = 0;
  const L = {}; // control layout in css pixels

  // ---------------------------------------------------------------- keyboard
  const keys = {};
  const edge = { shoot: false, dash: false, swap: false, pause: false, map: false, confirm: false, back: false, up: false, down: false };
  const K = {
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
    shoot: ['KeyZ', 'KeyJ', 'Space'], dash: ['KeyX', 'KeyK', 'ShiftLeft', 'ShiftRight'], swap: ['KeyC', 'KeyL', 'KeyQ'],
    map: ['KeyM', 'Tab'], pause: ['Escape', 'KeyP'], confirm: ['Enter'],
  };
  const isK = (code, k) => K[k].indexOf(code) >= 0;
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (e.repeat) { if (Object.keys(K).some((k) => isK(e.code, k))) e.preventDefault(); return; }
    keys[e.code] = true;
    if (isK(e.code, 'shoot')) edge.shoot = true;
    if (isK(e.code, 'dash')) edge.dash = true;
    if (isK(e.code, 'swap')) edge.swap = true;
    if (isK(e.code, 'map')) edge.map = true;
    if (isK(e.code, 'pause')) { edge.pause = true; edge.back = true; }
    if (isK(e.code, 'confirm')) edge.confirm = true;
    if (isK(e.code, 'up')) edge.up = true;
    if (isK(e.code, 'down')) edge.down = true;
    if (Object.keys(K).some((k) => isK(e.code, k))) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  const held = (k) => K[k].some((c) => keys[c]);

  // ---------------------------------------------------------------- touch
  const touches = {}; // id -> role
  const pend = {};    // id -> a touch that becomes a tap on release, or a drag that scrolls
  const joy = { id: null, bx: 0, by: 0, x: 0, y: 0, active: false };
  const btn = { shoot: { id: null }, dash: { id: null }, swap: { id: null }, map: { id: null }, pause: { id: null } };
  let touchUsed = false;

  function toGame(x, y) { return { x: (x - gx) / scale, y: (y - gy) / scale }; }
  function hitBtn(name, x, y) {
    const b = L[name];
    if (!b || !b.show) return false;
    return Math.hypot(x - b.x, y - b.y) < b.r * 1.25;
  }
  function onStart(e) {
    unlockAudio();
    touchUsed = true;
    for (const t of e.changedTouches) {
      const x = t.clientX, y = t.clientY;
      const playing = G.mode === 'play' && G.S && !G.S.menu && !G.S.mapOpen && !G.S.dialog;
      let role = null;
      if (playing) {
        for (const name of ['pause', 'map', 'swap', 'dash', 'shoot']) if (hitBtn(name, x, y)) { role = name; break; }
        if (!role && x < vw * 0.5) role = 'joy';
      }
      if (role === 'joy') { joy.id = t.identifier; joy.bx = x; joy.by = y; joy.x = x; joy.y = y; joy.active = true; }
      else if (role) {
        btn[role].id = t.identifier;
        if (role === 'shoot') edge.shoot = true;
        else if (role === 'dash') edge.dash = true;
        else if (role === 'swap') edge.swap = true;
        else if (role === 'map') edge.map = true;
        else if (role === 'pause') edge.pause = true;
      } else {
        pend[t.identifier] = { sx: x, sy: y, y, moved: false };
      }
      touches[t.identifier] = role;
    }
    e.preventDefault();
  }
  function onMove(e) {
    for (const t of e.changedTouches) {
      const pd = pend[t.identifier];
      if (pd) {
        if (!pd.moved && Math.hypot(t.clientX - pd.sx, t.clientY - pd.sy) > 10) pd.moved = true;
        if (pd.moved) { I.scrollY += (t.clientY - pd.y) / scale; pd.y = t.clientY; }
      }
      if (t.identifier === joy.id) {
        joy.x = t.clientX; joy.y = t.clientY;
        // let the base follow a thumb that wanders far
        const R = L.joyR || 50;
        const dx = joy.x - joy.bx, dy = joy.y - joy.by, d = Math.hypot(dx, dy);
        if (d > R * 1.6) { joy.bx = joy.x - (dx / d) * R * 1.6; joy.by = joy.y - (dy / d) * R * 1.6; }
      }
    }
    e.preventDefault();
  }
  function onEnd(e) {
    for (const t of e.changedTouches) {
      const pd = pend[t.identifier];
      if (pd) { if (!pd.moved && e.type === 'touchend') I.tap = toGame(pd.sx, pd.sy); delete pend[t.identifier]; }
      if (t.identifier === joy.id) { joy.id = null; joy.active = false; }
      Object.keys(btn).forEach((k) => { if (btn[k].id === t.identifier) btn[k].id = null; });
      delete touches[t.identifier];
    }
    e.preventDefault();
  }
  // mouse acts as a tap for menus on desktop
  function onMouse(e) {
    unlockAudio();
    if (touchUsed) return;
    I.tap = toGame(e.clientX, e.clientY);
  }

  let audioUnlocked = false;
  function unlockAudio() {
    if (audioUnlocked && G.audio.ready()) { G.audio.resume(); return; }
    G.audio.init();
    G.audio.resume();
    audioUnlocked = true;
  }

  // ---------------------------------------------------------------- per frame
  function poll() {
    let mx = 0, my = 0;
    if (held('left')) mx -= 1; if (held('right')) mx += 1;
    if (held('up')) my -= 1; if (held('down')) my += 1;
    if (mx && my) { mx *= 0.7071; my *= 0.7071; }
    if (joy.active) {
      const R = L.joyR || 50;
      let dx = (joy.x - joy.bx) / R, dy = (joy.y - joy.by) / R;
      const d = Math.hypot(dx, dy);
      if (d > 1) { dx /= d; dy /= d; }
      if (d < 0.18) { dx = 0; dy = 0; }
      mx = dx; my = dy;
    }
    I.mx = mx; I.my = my;
    I.shootHeld = held('shoot') || btn.shoot.id !== null;
    I.shootDown = edge.shoot; I.dash = edge.dash; I.swap = edge.swap; I.map = edge.map; I.pause = edge.pause;
    I.confirm = edge.confirm; I.back = edge.back; I.up = edge.up; I.down = edge.down;
    // joystick flicks move menu selection too
    if (joy.active && G.S && G.S.menu) {
      const dy = (joy.y - joy.by) / (L.joyR || 50);
      if (Math.abs(dy) > 0.6 && !joy.flick) { joy.flick = true; if (dy < 0) I.up = true; else I.down = true; }
      if (Math.abs(dy) < 0.3) joy.flick = false;
    }
  }
  function clearEdges() {
    Object.keys(edge).forEach((k) => (edge[k] = false));
    I.tap = null;
    I.scrollY = 0;
  }

  // ---------------------------------------------------------------- layout
  function layout() {
    vw = window.innerWidth; vh = window.innerHeight;
    dpr = Math.min(3, window.devicePixelRatio || 1);
    over.width = Math.round(vw * dpr); over.height = Math.round(vh * dpr);
    over.style.width = vw + 'px'; over.style.height = vh + 'px';
    const land = vw >= vh;
    let s;
    if (land) {
      const side = G.clamp(vw * 0.16, 70, 220) + Math.max(safeL, safeR);
      s = Math.min(vh / G.H, (vw - side * 2) / G.W);
      if (s * G.W < vw * 0.55) s = Math.min(vh / G.H, (vw * 0.98) / G.W);
    } else {
      s = Math.min(vw / G.W, (vh * 0.58) / G.H);
    }
    const si = Math.floor(s * dpr) / dpr;
    if (si >= 1 && si / s > 0.86) s = si;
    scale = s;
    const w = G.W * s, h = G.H * s;
    gx = Math.round((vw - w) / 2);
    gy = land ? Math.round((vh - h) / 2) : Math.round(Math.max(8, vh * 0.04));
    game.style.width = w + 'px'; game.style.height = h + 'px';
    game.style.left = gx + 'px'; game.style.top = gy + 'px';
    // controls
    const R = land ? G.clamp(vh * 0.115, 30, 72) : G.clamp(vw * 0.11, 30, 64);
    const right = vw - safeR, left = safeL;
    const bottom = land ? vh : vh - 6;
    L.joyR = R * 1.05;
    L.joyHome = { x: left + Math.max(R * 1.9, (gx - left) / 2), y: bottom - R * 2.1 };
    L.shoot = { x: right - R * 1.6, y: bottom - R * 1.75, r: R, show: true };
    L.dash = { x: right - R * 3.35, y: bottom - R * 0.95, r: R * 0.72, show: true };
    L.swap = { x: right - R * 1.45, y: bottom - R * 3.75, r: R * 0.58, show: true };
    L.map = { x: right - R * 0.75, y: R * 0.8, r: R * 0.45, show: true };
    L.pause = { x: right - R * 1.95, y: R * 0.8, r: R * 0.45, show: true };
    if (!land) { L.map.y = L.pause.y = gy + h + R * 0.8; }
  }

  // ---------------------------------------------------------------- draw controls
  function ring(x, y, r, a, lw) { octx.globalAlpha = a; octx.lineWidth = lw || 2 * dpr; octx.beginPath(); octx.arc(x * dpr, y * dpr, r * dpr, 0, Math.PI * 2); octx.stroke(); }
  function disc(x, y, r, a) { octx.globalAlpha = a; octx.beginPath(); octx.arc(x * dpr, y * dpr, r * dpr, 0, Math.PI * 2); octx.fill(); }
  function drawControls() {
    octx.clearRect(0, 0, over.width, over.height);
    const S = G.S;
    if (G.mode !== 'play' || !S || !S.player || !touchUsed && !('ontouchstart' in window)) return;
    const pal = G.pal(S.room.th);
    const col = pal.w;
    octx.strokeStyle = col; octx.fillStyle = col;
    const dim = S.menu || S.mapOpen || S.dialog ? 0.35 : 1;
    // joystick
    const jx = joy.active ? joy.bx : L.joyHome.x, jy = joy.active ? joy.by : L.joyHome.y;
    ring(jx, jy, L.joyR, 0.22 * dim);
    let kx = jx, ky = jy;
    if (joy.active) { const R = L.joyR; let dx = joy.x - joy.bx, dy = joy.y - joy.by; const d = Math.hypot(dx, dy); if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; } kx += dx; ky += dy; }
    disc(kx, ky, L.joyR * 0.42, (joy.active ? 0.35 : 0.16) * dim);
    // shoot
    const b = L.shoot;
    const pressed = btn.shoot.id !== null;
    ring(b.x, b.y, b.r, (pressed ? 0.6 : 0.32) * dim, 3 * dpr);
    if (pressed) disc(b.x, b.y, b.r, 0.1);
    const p = S.player;
    if (p.charging) {
      const k = Math.min(1, p.charge / p.chargeNeed());
      octx.globalAlpha = 0.8; octx.strokeStyle = k >= 1 ? G.COL.gold : col; octx.lineWidth = 4 * dpr;
      octx.beginPath(); octx.arc(b.x * dpr, b.y * dpr, (b.r + 6) * dpr, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); octx.stroke();
      octx.strokeStyle = col;
    }
    octx.globalAlpha = 0.75 * dim;
    if (S.canTalk) {
      // speech bubble
      const s = b.r * 0.5;
      octx.lineWidth = 2.5 * dpr;
      octx.beginPath(); octx.ellipse(b.x * dpr, (b.y - s * 0.15) * dpr, s * dpr, s * 0.7 * dpr, 0, 0, Math.PI * 2); octx.stroke();
      octx.beginPath(); octx.moveTo((b.x - s * 0.3) * dpr, (b.y + s * 0.45) * dpr); octx.lineTo((b.x - s * 0.6) * dpr, (b.y + s * 0.9) * dpr); octx.lineTo((b.x + s * 0.05) * dpr, (b.y + s * 0.5) * dpr); octx.stroke();
    } else if (G.has('BOW')) {
      // bow and arrow glyph
      const s = b.r * 0.55;
      octx.lineWidth = 2.5 * dpr;
      octx.beginPath(); octx.arc((b.x - s * 0.55) * dpr, b.y * dpr, s * dpr, -Math.PI / 2.6, Math.PI / 2.6); octx.stroke();
      octx.lineWidth = 1.5 * dpr;
      octx.beginPath(); octx.moveTo((b.x - s * 0.55 + Math.cos(Math.PI / 2.6) * s) * dpr, (b.y - Math.sin(Math.PI / 2.6) * s) * dpr); octx.lineTo((b.x - s * 0.55 + Math.cos(Math.PI / 2.6) * s) * dpr, (b.y + Math.sin(Math.PI / 2.6) * s) * dpr); octx.stroke();
      octx.beginPath(); octx.moveTo((b.x - s * 0.7) * dpr, b.y * dpr); octx.lineTo((b.x + s) * dpr, b.y * dpr); octx.stroke();
      octx.beginPath(); octx.moveTo((b.x + s) * dpr, b.y * dpr); octx.lineTo((b.x + s * 0.6) * dpr, (b.y - s * 0.3) * dpr); octx.moveTo((b.x + s) * dpr, b.y * dpr); octx.lineTo((b.x + s * 0.6) * dpr, (b.y + s * 0.3) * dpr); octx.stroke();
    } else {
      disc(b.x, b.y, b.r * 0.15, 0.6 * dim);
    }
    // dash
    L.dash.show = G.has('CLOAK');
    if (L.dash.show) {
      const d = L.dash, cd = p.dashCd > 0;
      ring(d.x, d.y, d.r, (btn.dash.id !== null ? 0.6 : cd ? 0.15 : 0.3) * dim, 2.5 * dpr);
      octx.globalAlpha = (cd ? 0.3 : 0.7) * dim; octx.lineWidth = 2.5 * dpr;
      const s = d.r * 0.32;
      for (let k = 0; k < 2; k++) { const ox = (k - 0.5) * s * 1.1; octx.beginPath(); octx.moveTo((d.x + ox - s * 0.5) * dpr, (d.y - s) * dpr); octx.lineTo((d.x + ox + s * 0.5) * dpr, d.y * dpr); octx.lineTo((d.x + ox - s * 0.5) * dpr, (d.y + s) * dpr); octx.stroke(); }
    }
    // swap
    L.swap.show = G.has('FIRE') || G.has('FROST');
    if (L.swap.show) {
      const w = L.swap;
      ring(w.x, w.y, w.r, (btn.swap.id !== null ? 0.6 : 0.3) * dim, 2 * dpr);
      octx.fillStyle = p.arrow === 'fire' ? G.COL.gold : p.arrow === 'frost' ? G.COL.ice : col;
      disc(w.x, w.y, w.r * 0.42, 0.85 * dim);
      octx.fillStyle = col;
    }
    // map and pause
    const m = L.map, q = L.pause;
    ring(m.x, m.y, m.r, 0.28, 2 * dpr);
    octx.globalAlpha = 0.6; octx.lineWidth = 1.8 * dpr;
    const ms = m.r * 0.45;
    octx.strokeRect((m.x - ms) * dpr, (m.y - ms * 0.8) * dpr, ms * 2 * dpr, ms * 1.6 * dpr);
    octx.beginPath(); octx.moveTo((m.x - ms / 3) * dpr, (m.y - ms * 0.8) * dpr); octx.lineTo((m.x - ms / 3) * dpr, (m.y + ms * 0.8) * dpr); octx.moveTo((m.x + ms / 3) * dpr, (m.y - ms * 0.8) * dpr); octx.lineTo((m.x + ms / 3) * dpr, (m.y + ms * 0.8) * dpr); octx.stroke();
    ring(q.x, q.y, q.r, 0.28, 2 * dpr);
    octx.globalAlpha = 0.6;
    const qs = q.r * 0.4;
    octx.fillRect((q.x - qs * 0.7) * dpr, (q.y - qs) * dpr, qs * 0.5 * dpr, qs * 2 * dpr);
    octx.fillRect((q.x + qs * 0.2) * dpr, (q.y - qs) * dpr, qs * 0.5 * dpr, qs * 2 * dpr);
    octx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- main loop
  let last = 0, acc = 0;
  const STEP = 1 / 60;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 4) {
      poll();
      try { G.update(STEP); } catch (e) { console.error(e); G.lastError = String(e && e.stack || e); }
      clearEdges();
      acc -= STEP; steps++;
    }
    if (steps === 4) acc = 0;
    try { G.render(); } catch (e) { console.error(e); G.lastError = String(e && e.stack || e); }
    drawControls();
  }

  G.start = function () {
    game = document.getElementById('game');
    over = document.getElementById('ui');
    octx = over.getContext('2d');
    G.boot(game);
    layout();
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', () => setTimeout(layout, 200));
    const opts = { passive: false };
    over.addEventListener('touchstart', onStart, opts);
    over.addEventListener('touchmove', onMove, opts);
    over.addEventListener('touchend', onEnd, opts);
    over.addEventListener('touchcancel', onEnd, opts);
    over.addEventListener('mousedown', onMouse);
    over.addEventListener('wheel', (e) => { I.scrollY -= Math.sign(e.deltaY) * 8; e.preventDefault(); }, { passive: false });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) G.appPause(); else G.appResume();
    });
    requestAnimationFrame(frame);
  };
  G.appPause = function () {
    if (G.save && G.mode === 'play') { G.writeSave(); if (G.S && !G.S.menu && !G.S.dying) G.openPause(); }
    G.audio.suspend();
    Object.keys(btn).forEach((k) => (btn[k].id = null));
    joy.active = false; joy.id = null;
  };
  G.appResume = function () { if (audioUnlocked) G.audio.resume(); };
  // hooks for the Android shell
  window.appBack = () => G.back();
  window.appPause = () => G.appPause();
  window.appResume = () => G.appResume();
  window.setSafeInsets = (l, r) => { safeL = (l || 0) / dpr; safeR = (r || 0) / dpr; if (over) layout(); };
})();
