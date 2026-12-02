'use strict';
// GLOAMBOW game: state, rooms, the flame, dialog, menus, map, rendering, title, ending.
(function () {
  const G = window.G;
  const T = G.T;
  const W = G.W, H = G.H, TOP = G.TOP;

  let cv, ctx, darkCv, darkCtx, darkImg, lightMap;
  G.mode = 'boot';
  G.S = null;

  // ---------------------------------------------------------------------------
  // helpers
  G.flameMax = () => 90 + 10 * (G.save ? G.save.embers : 0);
  G.curseOn = () => G.opts.curse && G.save && !G.save.done && G.has('BOW');
  G.toast = function (text, dur) {
    if (!G.S) return;
    if (G.S.toast && G.S.toast.text === text) { G.S.toast.t = Math.max(G.S.toast.t, 1); return; }
    G.S.toast = { text, t: dur || 3 };
  };
  G.say = function (pages, name, onDone) {
    if (!pages || !pages.length) { if (onDone) onDone(); return; }
    G.S.dialog = { pages: pages.slice(), i: 0, ch: 0, name: name || '', onDone, blip: 0 };
  };
  const shrineSpot = (key) => {
    const spec = G.ROOMS[key] || {};
    const [tx, ty] = spec.shrineAt || [9, 5];
    return [tx * 8 + 4, (ty + 1) * 8 + 4];
  };

  // ---------------------------------------------------------------------------
  // giving things
  G.giveItem = function (item, n) {
    const s = G.save;
    if (item === 'SOULS') { s.souls += n; G.audio.sfx('soul'); G.toast('+' + n + ' SOULS'); G.writeSave(); return; }
    if (item === 'HEART') { s.maxhp++; if (G.S && G.S.player) G.S.player.hp = s.maxhp; }
    else if (item === 'EMBER') { s.embers++; if (G.S) G.S.flame = G.flameMax(); }
    else if (item === 'SIGIL') { s.sigils++; }
    else s.items[item] = true;
    if (item === 'FIRE' && G.S && G.S.player) G.S.player.arrow = 'fire';
    if (item === 'FROST' && G.S && G.S.player) G.S.player.arrow = 'frost';
    G.writeSave();
    if (G.S) G.S.itemQueue.push(item);
  };
  function showNextItem() {
    const S = G.S;
    if (S.itemget || !S.itemQueue.length || S.dialog) return;
    const item = S.itemQueue.shift();
    const def = G.ITEMS[item];
    S.itemget = { item, t: 0 };
    G.audio.sfx(item === 'SIGIL' ? 'sigil' : 'item');
    let desc = def.desc;
    if (item === 'SIGIL') desc = 'A SHARD OF THE STOLEN SUN. SIGILS: ' + G.save.sigils + ' OF ' + G.SIGILS_NEEDED + '. ' + (G.save.sigils >= G.SIGILS_NEEDED ? 'THE BLACK WELL IN CINDERHOLLOW WILL OPEN NOW.' : 'THE BLACK WELL IN CINDERHOLLOW HUNGERS FOR MORE.');
    if (item === 'HEART') desc += ' HEARTS: ' + G.save.maxhp + '.';
    if (item === 'EMBER') desc += ' FLAME: ' + G.flameMax() + ' SECONDS.';
    G.say(['YOU FOUND ' + def.name + '!', desc].concat(item === 'BOW' ? ['TAP SHOOT TO LOOSE AN ARROW. HOLD IT TO DRAW DEEP. YOUR ARROWS NEVER RUN OUT.', 'A FLAME HAS KINDLED IN YOUR CHEST. WHEN IT GUTTERS OUT YOU WILL WAKE AT THE LAST SHRINE YOU LIT. TOUCH A SHRINE TO FEED IT.'] : []), '', () => { S.itemget = null; });
  }

  // ---------------------------------------------------------------------------
  // session
  function newSession() {
    G.S = {
      room: null, player: null, arrows: [], shots: [], foes: [], parts: [], picks: [], marks: [], burning: [], boss: null,
      amb: [], time: 0, shake: 0, shakeT: 0, hitstop: 0, hurtFlash: 0, flame: G.flameMax(), toast: null, banner: null,
      dialog: null, menu: null, mapOpen: false, itemQueue: [], itemget: null, dying: null, trans: null, fade: 1, fadeTo: 0,
      noWarp: false, lastZone: null, doorMsgT: 0, canTalk: null,
    };
  }

  G.enterRoom = function (key, px, py, prebuilt) {
    const S = G.S;
    const room = prebuilt || G.buildRoom(key);
    if (!room.canvas || room.dirty) G.renderRoom(room);
    S.room = room;
    S.arrows = []; S.shots = []; S.foes = []; S.picks = []; S.marks = []; S.burning = []; S.parts = []; S.boss = null;
    const p = S.player;
    p.x = px; p.y = py; p.vx = p.vy = 0;
    p.entryX = G.clamp(px, 6, G.PW - 6); p.entryY = G.clamp(py, 6, G.PH - 6);
    // step the safe spot inside the room
    if (px < 8) p.entryX = 10; if (px > G.PW - 8) p.entryX = G.PW - 10;
    if (py < 8) p.entryY = 10; if (py > G.PH - 8) p.entryY = G.PH - 10;
    G.save.visited[key] = 1;
    const zone = room.zone;
    if (S.lastZone !== zone.id) { S.banner = { text: zone.name, t: 2.6 }; S.lastZone = zone.id; }
    // boss
    if (room.boss && !G.flag('boss:' + key)) {
      S.boss = new G.Boss(room.boss, G.PW / 2, G.PH / 2 - 8);
      seal(room, true);
      // the gate slams shut behind you: step off it into the arena first
      const inset = 13;
      p.x = G.clamp(p.x, inset, G.PW - inset);
      p.y = G.clamp(p.y, inset, G.PH - inset);
      G.audio.music(S.boss.def.music || 'boss');
      G.audio.sfx('roar');
    } else {
      G.audio.music(room.th.music);
      G.spawnFoes(room);
    }
    unstick(p);
    p.entryX = G.clamp(p.x, 6, G.PW - 6); p.entryY = G.clamp(p.y, 6, G.PH - 6);
    S.doorShown = false;
    S.noWarp = room.objs.some((o) => o.type === 'door' && Math.abs(o.tx * 8 + 4 - px) < 8 && Math.abs(o.ty * 8 + 4 - py) < 8);
    // rooms remember nothing about foes; save progress here
    G.writeSave();
  };
  // never leave the archer standing inside something solid
  function unstick(p) {
    const solid = (t) => p.solid(t);
    if (!G.boxHits(p.x, p.y, p.hw, p.hh, solid)) return;
    const cx = G.PW / 2, cy = G.PH / 2;
    for (let r = 2; r <= 64; r += 2) {
      for (let k = 0; k < 24; k++) {
        const a = G.ang(p.x, p.y, cx, cy) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12);
        const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (x < 4 || y < 4 || x > G.PW - 4 || y > G.PH - 4) continue;
        if (!G.boxHits(x, y, p.hw, p.hh, solid)) { p.x = x; p.y = y; return; }
      }
    }
  }
  function seal(room, on) {
    if (on) {
      room.sealed = [];
      ['N', 'S', 'E', 'W'].forEach((d) => {
        if (!room.exits[d]) return;
        G.SPAN[d].forEach(([x, y]) => { const i = G.I(x, y); room.sealed.push([i, room.t[i]]); room.t[i] = T.BARS; });
      });
    } else if (room.sealed) {
      room.sealed.forEach(([i, t]) => { room.t[i] = t; });
      room.sealed = null;
    }
    room.dirty = true;
  }

  G.onBossDefeated = function (boss) {
    const S = G.S, room = S.room;
    G.setFlag('boss:' + room.key);
    seal(room, false);
    S.boss = null;
    if (boss.id === 'king') { G.startEnding(); return; }
    for (let i = 0; i < 12; i++) G.dropSoul(boss.x, boss.y, 4);
    G.audio.music(room.th.music);
    G.giveItem('SIGIL');
    if (boss.def.gives) G.giveItem(boss.def.gives);
    G.writeSave();
  };

  G.onPlayerDeath = function (cause) {
    const S = G.S;
    if (S.dying) return;
    S.dying = { t: 0, cause };
    S.player.charging = false;
    G.audio.sfx('death');
    G.audio.stopMusic();
    G.vibrate(200);
  };
  function respawn() {
    const S = G.S;
    G.save.deaths++;
    const key = G.save.shrine || '7,6';
    const [x, y] = shrineSpot(key);
    S.player = new G.Player(x, y);
    S.flame = G.flameMax();
    S.dying = null;
    S.lastZone = null;
    G.enterRoom(key, x, y);
    S.fade = 1; S.fadeTo = 0;
  }

  // ---------------------------------------------------------------------------
  // starting / continuing
  G.newGame = function () {
    G.save = G.newSave();
    G.save.started = true;
    G.save.shrine = '7,6';
    G.writeSave();
    newSession();
    G.mode = 'intro';
    G.S.intro = { i: 0, t: 0 };
    G.audio.music('title');
  };
  G.continueGame = function () {
    G.save = G.loadSave();
    if (!G.save) { G.newGame(); return; }
    newSession();
    G.mode = 'play';
    const key = G.save.shrine || '7,6';
    const [x, y] = G.save.items.BOW ? shrineSpot(key) : [10 * 8 + 4, 6 * 8 + 4];
    G.S.player = new G.Player(x, y);
    G.enterRoom(G.save.items.BOW ? key : '7,6', x, y);
    G.S.fade = 1; G.S.fadeTo = 0;
  };
  function beginPlay() {
    const S = G.S;
    G.mode = 'play';
    S.player = new G.Player(10 * 8 + 4, 6 * 8 + 4);
    S.player.fy = -1; S.player.dir = 'up';
    G.enterRoom('7,6', S.player.x, S.player.y);
    G.burst(S.player.x, S.player.y + 2, 16, G.pal(S.room.th).m, 40);
    S.fade = 1; S.fadeTo = 0;
  }

  // ---------------------------------------------------------------------------
  // interactions
  function nearestTalk() {
    const S = G.S, p = S.player;
    let best = null, bd = 15;
    S.room.objs.forEach((o) => {
      if (!(o.type === 'npc' || o.type === 'sign' || (o.type === 'shrine' && G.save.lit[S.room.key]) || (o.type === 'door' && o.locked))) return;
      const d = G.dist(p.x, p.y, o.tx * 8 + 4, o.ty * 8 + 4);
      if (d < bd) { bd = d; best = o; }
    });
    return best;
  }
  function interact(o) {
    const S = G.S;
    G.audio.sfx('menu');
    if (o.type === 'sign') { G.say(G.wrapPages(o.text), ''); return; }
    if (o.type === 'door') { doorMessage(o, true); return; }
    if (o.type === 'shrine') { openTravel(); return; }
    if (o.type === 'npc') {
      const def = G.NPCS[o.id];
      if (!def) return;
      const pages = def.talk();
      G.say(pages, def.name, def.shop ? () => openShop() : null);
    }
  }
  G.wrapPages = function (text) {
    const lines = G.wrapText(text, 148);
    const pages = [];
    for (let i = 0; i < lines.length; i += 3) pages.push(lines.slice(i, i + 3).join(' '));
    return pages;
  };
  function doorMessage(o, force) {
    const S = G.S;
    if (!force && S.doorShown) return;
    S.doorShown = true;
    if (o.req === 'LANTERN') G.say(['THE DARK BEYOND THIS DOOR IS SOLID AS STONE. YOU WILL NEED A LIGHT TO GO DOWN THERE.', 'THE GRAVEDIGGER KEPT A LANTERN SOMEWHERE IN THE YARD.']);
    else if (o.req === 'SIGILS') G.say(['THE BLACK WELL. IT BREATHES COLD AIR, AND SOMETHING BELOW IT BREATHES BACK.', 'IT HUNGERS FOR EIGHT DUSK SIGILS. YOU CARRY ' + G.save.sigils + '.']);
  }

  // ---------------------------------------------------------------------------
  // menus
  const holder = () => (G.S && G.mode !== 'title' ? G.S : G.title);
  function menu(title, items, onBack, opts) {
    const h = holder();
    h.menu = Object.assign({ title, items, sel: 0, onBack }, opts || {});
    h.menu.sel = Math.max(0, items.findIndex((it) => !it.off));
  }
  function closeMenu() { holder().menu = null; }
  G.openPause = function () {
    const S = G.S;
    if (!S || G.mode !== 'play' || S.dying || S.trans) return;
    G.audio.sfx('menu');
    menu('PAUSED', [
      { label: 'RESUME', act: closeMenu },
      { label: 'MAP', act: () => { closeMenu(); S.mapOpen = true; } },
      { label: 'SETTINGS', act: () => openSettings(G.openPause) },
      { label: 'SAVE AND QUIT', act: () => { G.writeSave(); closeMenu(); G.toTitle(); } },
    ], closeMenu, { pause: true });
  };
  function openSettings(back) {
    const pct = (v) => Math.round(v * 100) + '%';
    const step = (v) => { const s = [0, 0.25, 0.5, 0.75, 1]; const i = s.findIndex((x) => Math.abs(x - v) < 0.05); return s[(i + 1) % s.length]; };
    const build = () => [
      { label: 'MUSIC', val: pct(G.opts.music), act: () => { G.opts.music = step(G.opts.music); G.audio.setVolumes(); refresh(); } },
      { label: 'SOUND', val: pct(G.opts.sfx), act: () => { G.opts.sfx = step(G.opts.sfx); G.audio.setVolumes(); G.audio.sfx('shoot'); refresh(); } },
      { label: 'FLAME CURSE', val: G.opts.curse ? 'ON' : 'OFF', act: () => { G.opts.curse = !G.opts.curse; refresh(); } },
      { label: 'AIM ASSIST', val: G.opts.assist ? 'ON' : 'OFF', act: () => { G.opts.assist = !G.opts.assist; refresh(); } },
      { label: 'SCREEN SHAKE', val: G.opts.shake ? 'ON' : 'OFF', act: () => { G.opts.shake = !G.opts.shake; refresh(); } },
      { label: 'VIBRATION', val: G.opts.haptic ? 'ON' : 'OFF', act: () => { G.opts.haptic = !G.opts.haptic; refresh(); } },
      { label: 'BACK', act: () => { G.writeOpts(); if (back) back(); else closeMenu(); } },
    ];
    const refresh = () => { const h = holder(); const sel = h.menu.sel; h.menu.items = build(); h.menu.sel = sel; G.writeOpts(); };
    menu('SETTINGS', build(), () => { G.writeOpts(); if (back) back(); else closeMenu(); }, { wide: true, note: 'THE FLAME CURSE IS THE TIMER. SWITCH IT OFF TO ROAM FREELY.' });
  }
  function openShop() {
    const build = () => G.SHOP.map((s) => {
      const def = G.ITEMS[s.id];
      const owned = s.flag ? G.flag(s.flag) : G.has(s.id);
      const locked = s.needs && !G.has(s.needs);
      return {
        label: def.name, val: owned ? 'SOLD' : locked ? '---' : s.price + '@', icon: def.icon, off: owned || locked,
        act: () => {
          if (owned || locked) return;
          if (G.save.souls < s.price) { G.audio.sfx('deny'); G.toast('NOT ENOUGH SOULS. OSSIAN DOES NOT DO CREDIT.'); return; }
          G.save.souls -= s.price;
          if (s.flag) G.setFlag(s.flag);
          G.audio.sfx('buy');
          closeMenu();
          G.giveItem(s.id);
        },
      };
    }).concat([{ label: 'LEAVE', act: closeMenu }]);
    menu("OSSIAN'S WARES", build(), closeMenu, { wide: true, souls: true });
  }
  // short region names that fit the travel list
  const SHORTZ = { C: 'RED CATHEDRAL', F: 'BROKEN BANNERS', A: 'WHISPERING ARCHIVE' };
  G.zoneShort = (zid) => SHORTZ[zid] || G.ZONES[zid].name.replace(/^THE /, '');
  const AREA_ORDER = { world: 0, ossuary: 1, silk: 2, mines: 3, archive: 4, ember: 5, throne: 6 };
  function shrineKeys() {
    return Object.keys(G.save.lit).filter((k) => G.ROOMS[k] && G.ROOMS[k].shrine && G.cells[k]).sort((a, b) => {
      const za = G.ZONES[G.cells[a]], zb = G.ZONES[G.cells[b]];
      const d = (AREA_ORDER[za.area] || 0) - (AREA_ORDER[zb.area] || 0);
      if (d) return d;
      const [ax, ay] = G.pxy(a), [bx, by] = G.pxy(b);
      return ay - by || ax - bx;
    });
  }
  function openTravel() {
    const S = G.S;
    const items = shrineKeys().map((k) => ({ key: k, here: k === S.room.key, region: G.zoneShort(G.cells[k]), name: G.ROOMS[k].shrine }));
    let sel = items.findIndex((it) => it.here);
    if (sel < 0) sel = 0;
    S.menu = { kind: 'travel', items, sel, top: 0, follow: true, onBack: closeMenu, acc: 0 };
  }
  function travelTo(k) {
    const S = G.S;
    closeMenu();
    G.audio.sfx('shrine');
    S.fade = 0; S.fadeTo = 1;
    S.after = () => {
      const [x, y] = shrineSpot(k);
      G.save.shrine = k;
      S.lastZone = null;
      G.enterRoom(k, x, y);
      S.flame = G.flameMax();
      S.fadeTo = 0;
    };
  }
  // layout of the travel screen, in game pixels
  const TV = { lx: 2, ly: 14, lw: 102, rowH: 16, rows: 5, sbx: 97, mx: 106, my: 15, mw: 51, mh: 38 };
  function updateTravel(m, inp) {
    const n = m.items.length;
    const maxTop = Math.max(0, n - TV.rows);
    const go = () => { const it = m.items[m.sel]; if (it && !it.here) travelTo(it.key); else G.audio.sfx('deny'); };
    if (inp.up && n) { m.sel = (m.sel - 1 + n) % n; m.follow = true; G.audio.sfx('menu'); }
    if (inp.down && n) { m.sel = (m.sel + 1) % n; m.follow = true; G.audio.sfx('menu'); }
    if (inp.confirm || inp.shootDown) { go(); return; }
    if (inp.back || inp.pause) { closeMenu(); return; }
    if (inp.scrollY) {
      m.acc -= inp.scrollY;
      while (m.acc >= TV.rowH / 2) { m.top++; m.acc -= TV.rowH / 2; }
      while (m.acc <= -TV.rowH / 2) { m.top--; m.acc += TV.rowH / 2; }
      m.top = G.clamp(m.top, 0, maxTop);
      m.follow = false;
    }
    const t = inp.tap;
    if (!t) return;
    const inR = (r) => r && t.x >= r.x && t.x < r.x + r.w && t.y >= r.y && t.y < r.y + r.h;
    if (inR(m.btnGo)) { go(); return; }
    if (inR(m.btnStay)) { G.audio.sfx('menu'); closeMenu(); return; }
    if (inR(m.btnUp)) { m.top = G.clamp(m.top - (TV.rows - 1), 0, maxTop); m.follow = false; G.audio.sfx('menu'); return; }
    if (inR(m.btnDn)) { m.top = G.clamp(m.top + (TV.rows - 1), 0, maxTop); m.follow = false; G.audio.sfx('menu'); return; }
    const row = (m.rects || []).find(inR);
    if (row) {
      if (row.i === m.sel) go();
      else { m.sel = row.i; G.audio.sfx('menu'); }
    }
  }
  function renderTravel(m, pal) {
    const S = G.S;
    const n = m.items.length;
    const maxTop = Math.max(0, n - TV.rows);
    if (m.follow) {
      if (m.sel < m.top) m.top = m.sel;
      if (m.sel >= m.top + TV.rows) m.top = m.sel - TV.rows + 1;
    }
    m.top = G.clamp(m.top, 0, maxTop);
    ctx.globalAlpha = 0.75; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    panel(0, 0, W, H, pal);
    G.drawText(ctx, 'TRAVEL BY FLAME', W / 2, 4, G.COL.gold, 'c');
    // ---- the list: region on top, shrine name below
    m.rects = [];
    for (let r = 0; r < TV.rows; r++) {
      const i = m.top + r;
      const it = m.items[i];
      if (!it) break;
      const ry = TV.ly + r * TV.rowH;
      const sel = i === m.sel;
      if (sel) { ctx.fillStyle = pal.d; ctx.fillRect(TV.lx + 1, ry, TV.sbx - TV.lx - 2, TV.rowH - 1); }
      if (sel) G.drawText(ctx, '>', TV.lx + 2, ry + 5, G.COL.gold);
      if (it.here) { ctx.fillStyle = '#fff'; ctx.fillRect(TV.lx + 2, ry + 12, 3, 2); }
      G.drawText(ctx, it.region, TV.lx + 7, ry + 2, it.here ? pal.m : pal.w);
      G.drawText(ctx, it.name, TV.lx + 7, ry + 9, it.here ? pal.m : G.COL.gold);
      m.rects.push({ x: TV.lx, y: ry, w: TV.sbx - TV.lx - 1, h: TV.rowH, i });
    }
    if (!n) G.wrapText('NO OTHER SHRINES LIT YET.', 90).forEach((l, i) => G.drawText(ctx, l, TV.lx + 6, TV.ly + 4 + i * 7, pal.m));
    // ---- scroll bar with arrow buttons
    const sx = TV.sbx, top = TV.ly, bot = TV.ly + TV.rows * TV.rowH - 1;
    const canUp = m.top > 0, canDn = m.top < maxTop;
    ctx.fillStyle = canUp ? pal.w : pal.d;
    ctx.fillRect(sx + 2, top + 1, 2, 1); ctx.fillRect(sx + 1, top + 2, 4, 1); ctx.fillRect(sx, top + 3, 6, 1);
    ctx.fillStyle = canDn ? pal.w : pal.d;
    ctx.fillRect(sx, bot - 3, 6, 1); ctx.fillRect(sx + 1, bot - 2, 4, 1); ctx.fillRect(sx + 2, bot - 1, 2, 1);
    const trackY = top + 6, trackH = bot - top - 11;
    ctx.fillStyle = pal.d; ctx.fillRect(sx + 2, trackY, 2, trackH);
    if (n > TV.rows) {
      const th = Math.max(5, Math.round(trackH * TV.rows / n));
      const ty = trackY + Math.round((trackH - th) * (m.top / maxTop));
      ctx.fillStyle = pal.m; ctx.fillRect(sx + 1, ty, 4, th);
    }
    m.btnUp = { x: sx - 2, y: top - 2, w: 10, h: (bot - top) / 2 + 2 };
    m.btnDn = { x: sx - 2, y: top + (bot - top) / 2, w: 10, h: (bot - top) / 2 + 3 };
    if (n > TV.rows) G.drawText(ctx, 'DRAG TO SCROLL', TV.lx + 5, H - 10, pal.m);
    if (n) G.drawText(ctx, (m.sel + 1) + '/' + n, TV.sbx + 4, H - 10, pal.w, 'r');
    // ---- mini map of the chosen shrine's surroundings
    const it = m.items[m.sel];
    if (it) {
      const area = G.ZONES[G.cells[it.key]].area;
      const cells = G.cellList.filter((k) => G.ZONES[G.cells[k]].area === area);
      let minx = 99, miny = 99, maxx = -1, maxy = -1;
      cells.forEach((k) => { const [x, y] = G.pxy(k); minx = Math.min(minx, x); miny = Math.min(miny, y); maxx = Math.max(maxx, x); maxy = Math.max(maxy, y); });
      const cs = Math.max(2, Math.min(8, Math.floor(TV.mw / (maxx - minx + 1)), Math.floor(TV.mh / (maxy - miny + 1))));
      const ox = TV.mx + Math.floor((TV.mw - (maxx - minx + 1) * cs) / 2), oy = TV.my + Math.floor((TV.mh - (maxy - miny + 1) * cs) / 2);
      ctx.fillStyle = '#000'; ctx.fillRect(TV.mx - 1, TV.my - 1, TV.mw + 2, TV.mh + 2);
      ctx.strokeStyle = pal.d; ctx.lineWidth = 1; ctx.strokeRect(TV.mx - 1.5, TV.my - 1.5, TV.mw + 3, TV.mh + 3);
      const blink = ((S.time * 4) | 0) % 2;
      cells.forEach((k) => {
        const [x, y] = G.pxy(k);
        const px = ox + (x - minx) * cs, py = oy + (y - miny) * cs;
        const zp = G.pal(G.THEMES[G.ZONES[G.cells[k]].theme]);
        if (G.save.visited[k]) { ctx.fillStyle = zp.d; ctx.fillRect(px, py, cs - 1, cs - 1); }
        if (G.save.lit[k] && G.ROOMS[k] && G.ROOMS[k].shrine) { ctx.fillStyle = '#7a5a20'; ctx.fillRect(px, py, cs - 1, cs - 1); }
      });
      // you
      if (S.room.zone.area === area && blink) {
        const px = ox + (S.room.cx - minx) * cs, py = oy + (S.room.cy - miny) * cs;
        ctx.fillStyle = '#fff'; ctx.fillRect(px, py, cs - 1, cs - 1);
      }
      // the chosen shrine, ringed
      const [sx2, sy2] = G.pxy(it.key);
      const px = ox + (sx2 - minx) * cs, py = oy + (sy2 - miny) * cs;
      ctx.fillStyle = G.COL.gold; ctx.fillRect(px, py, cs - 1, cs - 1);
      if (!blink) { ctx.strokeStyle = G.COL.gold; ctx.strokeRect(px - 1.5, py - 1.5, cs + 2, cs + 2); }
      // names under the map, so there is no doubt which fire this is
      let ty = TV.my + TV.mh + 4;
      G.wrapText(it.name, TV.mw + 2).slice(0, 2).forEach((l) => { G.drawText(ctx, l, TV.mx + TV.mw / 2, ty, G.COL.gold, 'c'); ty += 6; });
      G.wrapText(it.region, TV.mw + 2).slice(0, 2).forEach((l) => { G.drawText(ctx, l, TV.mx + TV.mw / 2, ty, pal.w, 'c'); ty += 6; });
    }
    // ---- buttons
    const go = { x: TV.mx, y: H - 31, w: TV.mw, h: 13 };
    const st = { x: TV.mx, y: H - 16, w: TV.mw, h: 12 };
    const can = it && !it.here;
    ctx.fillStyle = can ? '#3a2a08' : '#111'; ctx.fillRect(go.x, go.y, go.w, go.h);
    ctx.strokeStyle = can ? G.COL.gold : pal.d; ctx.strokeRect(go.x + 0.5, go.y + 0.5, go.w - 1, go.h - 1);
    G.drawText(ctx, it && it.here ? 'HERE NOW' : 'TRAVEL', go.x + go.w / 2, go.y + 4, can ? G.COL.gold : pal.m, 'c');
    ctx.strokeStyle = pal.m; ctx.strokeRect(st.x + 0.5, st.y + 0.5, st.w - 1, st.h - 1);
    G.drawText(ctx, 'STAY', st.x + st.w / 2, st.y + 4, pal.w, 'c');
    m.btnGo = go; m.btnStay = st;
  }
  G.toTitle = function () {
    G.mode = 'title';
    G.S = null;
    G.title = { t: 0, sel: 0, confirm: false };
    G.audio.music('title');
  };

  // ---------------------------------------------------------------------------
  // UPDATE
  G.update = function (dt) {
    const inp = G.input;
    G.audio.update(dt);
    if (G.mode === 'title') { updateTitle(dt, inp); return; }
    if (G.mode === 'intro') { updateIntro(dt, inp); return; }
    if (G.mode === 'ending') { updateEnding(dt, inp); return; }
    if (G.mode !== 'play') return;
    const S = G.S;
    S.time += dt;
    S.hurtFlash = Math.max(0, S.hurtFlash - dt);
    if (S.toast) { S.toast.t -= dt; if (S.toast.t <= 0) S.toast = null; }
    if (S.banner) { S.banner.t -= dt; if (S.banner.t <= 0) S.banner = null; }
    S.doorMsgT = Math.max(0, S.doorMsgT - dt);
    // fades
    if (S.fade !== S.fadeTo) {
      S.fade = G.approach(S.fade, S.fadeTo, dt * 3.2);
      if (S.fade === S.fadeTo && S.after) { const f = S.after; S.after = null; f(); }
      if (S.fadeTo === 1) return;
    }
    if (S.shakeT > 0) { S.shakeT -= dt; if (S.shakeT <= 0) S.shake = 0; }
    updateAmbient(dt);
    // overlays
    if (S.mapOpen) { if (inp.confirm || inp.back || inp.map || inp.tap || inp.pause) { S.mapOpen = false; G.audio.sfx('menu'); } return; }
    if (S.menu) { updateMenu(inp); return; }
    if (S.dialog) { updateDialog(dt, inp); return; }
    if (S.itemQueue.length && !S.itemget) { showNextItem(); return; }
    if (S.dying) {
      S.dying.t += dt;
      updateParts(dt);
      if (S.dying.t > 2.4 && S.fadeTo === 0) { S.fadeTo = 1; S.after = respawn; }
      return;
    }
    if (inp.pause) { G.openPause(); return; }
    if (inp.map) { S.mapOpen = true; G.audio.sfx('menu'); return; }
    // room transition
    if (S.trans) {
      S.trans.t += dt / S.trans.dur;
      if (S.trans.t >= 1) { const tr = S.trans; S.trans = null; G.enterRoom(tr.to.key, tr.px, tr.py, tr.to); }
      return;
    }
    if (S.hitstop > 0) { S.hitstop -= dt; return; }

    const p = S.player;
    // who can we talk to?
    const talk = nearestTalk();
    S.canTalk = talk;
    const pin = { mx: inp.mx, my: inp.my, shootDown: inp.shootDown, shootHeld: inp.shootHeld, dash: inp.dash, swap: inp.swap, talk: false };
    if (talk && inp.shootDown && !p.charging) { pin.talk = true; pin.shootDown = false; interact(talk); return; }
    p.update(dt, pin);
    // flame
    if (G.curseOn()) {
      const inBoss = S.boss && S.boss.alive;
      const atShrine = S.room.objs.some((o) => o.type === 'shrine' && G.save.lit[S.room.key] && G.dist(p.x, p.y, o.tx * 8 + 4, o.ty * 8 + 4) < 20);
      if (!inBoss && !atShrine) {
        const before = S.flame;
        S.flame -= dt;
        if (S.flame <= 10 && Math.floor(before) !== Math.floor(S.flame)) G.audio.sfx('tick');
        if (S.flame <= 0) { S.flame = 0; G.onPlayerDeath('flame'); return; }
      }
    }
    G.save.time += dt;
    // world bits
    S.arrows.forEach((a) => a.update(dt));
    S.arrows = S.arrows.filter((a) => a.alive);
    S.foes.forEach((f) => { if (f.alive) f.update(dt); });
    S.foes = S.foes.filter((f) => f.alive);
    if (S.boss && S.boss.alive) S.boss.update(dt);
    S.shots.forEach((s) => s.update(dt));
    S.shots = S.shots.filter((s) => s.alive);
    S.marks = S.marks.filter((m) => !m.done || (m.boom = (m.boom || 0) - dt) > 0);
    G.updatePicks(dt);
    G.updateBurning(dt);
    G.updateThaw(dt);
    G.updateGroups();
    updateParts(dt);
    if (S.room.dirty) G.renderRoom(S.room);
    // objects: shrines, chests, items, doors
    S.room.objs.forEach((o) => {
      const ox = o.tx * 8 + 4, oy = o.ty * 8 + 4;
      const d = G.dist(p.x, p.y, ox, oy);
      if (o.type === 'shrine' && d < 16) {
        const k = S.room.key;
        if (!G.save.lit[k]) {
          if (!G.has('BOW')) return;
          G.save.lit[k] = true; G.save.shrine = k;
          G.audio.sfx('shrine'); G.burst(ox, oy - 3, 20, G.COL.gold, 40);
          G.toast('SHRINE KINDLED: ' + o.name + ', ' + G.zoneShort(S.room.zone.id) + '. YOU WILL WAKE HERE.', 3.5);
          G.writeSave();
        }
        if (G.save.shrine !== k) { G.save.shrine = k; G.writeSave(); }
        if (S.flame < G.flameMax() || p.hp < G.save.maxhp) { if (S.flame < G.flameMax() - 2) G.audio.sfx('heart2'); S.flame = G.flameMax(); p.hp = G.save.maxhp; }
      } else if (o.type === 'chest' && !o.opened && d < 12.5) {
        o.opened = true;
        G.setFlag('chest:' + o.id);
        G.audio.sfx('chest');
        G.burst(ox, oy, 10, G.COL.gold, 30);
        const [item, n] = o.item.split(':');
        G.giveItem(item, n ? +n : 1);
      } else if (o.type === 'item' && !o.taken && d < 7) {
        o.taken = true;
        G.giveItem(o.item);
        if (o.item === 'BOW') {
          const k = S.room.key;
          G.save.lit[k] = true; G.save.shrine = k;
          S.flame = G.flameMax();
          G.writeSave();
        }
      } else if (o.type === 'door') {
        const onDoor = Math.abs(p.x - ox) < 4.5 && Math.abs(p.y - oy) < 4.5;
        if (o.locked && d < 12) doorMessage(o, false);
        if (!o.locked && onDoor && !S.noWarp) warp(o);
      }
    });
    if (S.noWarp && !S.room.objs.some((o) => o.type === 'door' && Math.abs(p.x - (o.tx * 8 + 4)) < 7 && Math.abs(p.y - (o.ty * 8 + 4)) < 7)) S.noWarp = false;
    S.room.objs = S.room.objs.filter((o) => !(o.type === 'item' && o.taken));
    // leaving through an edge
    const ex = p.x < 0 ? 'W' : p.x > G.PW ? 'E' : p.y < 0 ? 'N' : p.y > G.PH ? 'S' : null;
    if (ex && S.room.exits[ex]) startTrans(ex);
    else if (ex) { p.x = G.clamp(p.x, 1, G.PW - 1); p.y = G.clamp(p.y, 1, G.PH - 1); }
  };
  function warp(o) {
    const S = G.S;
    S.player.charging = false;
    G.audio.sfx('door');
    S.fade = 0; S.fadeTo = 1;
    S.after = () => {
      const [ax, ay] = G.doorArrival(o.to, o.ttx, o.tty);
      G.enterRoom(o.to, ax, ay);
      S.noWarp = true;
      S.fadeTo = 0;
    };
  }
  function startTrans(d) {
    const S = G.S, p = S.player;
    const e = S.room.exits[d];
    const to = G.buildRoom(e.to);
    G.renderRoom(to);
    let px = p.x, py = p.y;
    if (d === 'E') px = 3; if (d === 'W') px = G.PW - 3;
    if (d === 'S') py = 3; if (d === 'N') py = G.PH - 3;
    S.trans = { d, t: 0, dur: 0.42, from: S.room, to, px, py, sx: p.x, sy: p.y };
    S.arrows = []; S.shots = [];
    p.charging = false;
  }

  // ---------------------------------------------------------------------------
  function updateParts(dt) {
    const S = G.S;
    S.parts.forEach((q) => {
      q.life -= dt;
      q.vy += q.grav * dt;
      if (q.drag) { q.vx *= 1 - q.drag * dt; q.vy *= 1 - q.drag * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt;
    });
    S.parts = S.parts.filter((q) => q.life > 0);
    if (S.parts.length > 400) S.parts.splice(0, S.parts.length - 400);
  }
  function updateAmbient(dt) {
    const S = G.S;
    if (!S.room) return;
    const kind = S.room.th.parts;
    const want = { rain: 40, snow: 36, ash: 26, fireflies: 12, mist: 18, dust: 16, embers: 22, spores: 16, petals: 14, motes: 18 }[kind] || 0;
    while (S.amb.length < want) S.amb.push(newAmb(kind, true));
    S.amb.forEach((a) => {
      a.t += dt;
      a.x += a.vx * dt; a.y += a.vy * dt;
      if (kind === 'snow' || kind === 'petals') a.x += Math.sin(a.t * 2 + a.ph) * 8 * dt;
      if (kind === 'fireflies') { a.vx += (Math.random() - 0.5) * 30 * dt; a.vy += (Math.random() - 0.5) * 30 * dt; a.vx = G.clamp(a.vx, -10, 10); a.vy = G.clamp(a.vy, -10, 10); }
      if (a.x < -4 || a.x > W + 4 || a.y < -4 || a.y > G.PH + 4 || a.t > a.life) Object.assign(a, newAmb(kind, false));
    });
    if (S.amb.length > want) S.amb.length = want;
  }
  function newAmb(kind, anywhere) {
    const r = Math.random;
    const a = { kind, x: r() * W, y: anywhere ? r() * G.PH : -2, vx: 0, vy: 0, t: 0, life: 99, ph: r() * 6 };
    switch (kind) {
      case 'rain': a.vx = -30; a.vy = 150 + r() * 40; break;
      case 'snow': a.vy = 10 + r() * 12; break;
      case 'ash': a.vy = 6 + r() * 8; a.vx = 3 + r() * 4; break;
      case 'petals': a.vy = 10 + r() * 6; break;
      case 'fireflies': case 'dust': a.y = r() * G.PH; a.vx = (r() - 0.5) * 6; a.vy = (r() - 0.5) * 6; a.life = 4 + r() * 5; break;
      case 'mist': a.y = r() * G.PH; a.x = anywhere ? r() * W : -3; a.vx = 4 + r() * 4; break;
      case 'embers': case 'spores': case 'motes': a.y = anywhere ? r() * G.PH : G.PH + 2; a.vy = -(6 + r() * 10); a.vx = (r() - 0.5) * 6; break;
      default: break;
    }
    return a;
  }

  function updateDialog(dt, inp) {
    const S = G.S, d = S.dialog;
    const page = d.pages[d.i];
    if (d.ch < page.length) {
      d.ch += dt * 55;
      d.blip -= dt;
      if (d.blip <= 0) { d.blip = 0.05; G.audio.sfx('blip'); }
    }
    if (inp.confirm || inp.shootDown || inp.tap) {
      if (d.ch < page.length) d.ch = page.length;
      else {
        d.i++; d.ch = 0;
        if (d.i >= d.pages.length) { S.dialog = null; if (d.onDone) d.onDone(); }
      }
    }
  }
  function updateMenu(inp) {
    const m = G.S ? G.S.menu : G.title.menu;
    if (!m) return;
    if (m.kind === 'travel') { updateTravel(m, inp); return; }
    const n = m.items.length;
    const mv = (k) => { let s = m.sel; for (let i = 0; i < n; i++) { s = (s + k + n) % n; if (!m.items[s].off || m.items[s].label === 'LEAVE') break; } m.sel = s; m.follow = true; G.audio.sfx('menu'); };
    if (inp.scrollY && n > 8) {
      m.acc = (m.acc || 0) - inp.scrollY;
      while (m.acc >= 5) { m.top = (m.top || 0) + 1; m.acc -= 5; }
      while (m.acc <= -5) { m.top = (m.top || 0) - 1; m.acc += 5; }
      m.follow = false;
    }
    if (inp.up) mv(-1);
    if (inp.down) mv(1);
    if (inp.confirm || inp.shootDown) { const it = m.items[m.sel]; if (it && it.act) it.act(); return; }
    if (inp.back || inp.pause) { if (m.onBack) m.onBack(); return; }
    if (inp.tap && m.rects) {
      const hit = m.rects.find((r) => inp.tap.x >= r.x && inp.tap.x < r.x + r.w && inp.tap.y >= r.y && inp.tap.y < r.y + r.h);
      if (hit) { m.sel = hit.i; const it = m.items[hit.i]; if (it && it.act) it.act(); }
      else if (m.scrollUp && inp.tap.y < m.scrollUp) { m.top = Math.max(0, (m.top || 0) - 3); }
      else if (m.scrollDn && inp.tap.y > m.scrollDn) { m.top = (m.top || 0) + 3; }
    }
  }

  // ---------------------------------------------------------------------------
  // TITLE / INTRO / ENDING
  function updateTitle(dt, inp) {
    const t = G.title;
    t.t += dt;
    if (!t.menu) buildTitleMenu();
    updateMenu(inp);
  }
  function buildTitleMenu() {
    const t = G.title;
    const has = !!G.loadSave();
    const items = [];
    if (has) items.push({ label: 'CONTINUE', act: () => { G.audio.init(); G.audio.resume(); G.continueGame(); } });
    items.push({ label: 'NEW GAME', act: () => {
      G.audio.init(); G.audio.resume();
      if (has && !t.confirm) { t.confirm = true; t.menu = { title: 'ERASE YOUR JOURNEY?', items: [{ label: 'NO', act: () => { t.confirm = false; t.menu = null; } }, { label: 'YES, BEGIN AGAIN', act: () => { G.wipeSave(); G.newGame(); } }], sel: 0, onBack: () => { t.confirm = false; t.menu = null; } }; return; }
      G.newGame();
    } });
    items.push({ label: 'SETTINGS', act: () => { titleSettings(); } });
    t.menu = { title: '', items, sel: 0, onBack: null };
  }
  function titleSettings() {
    openSettings(() => { G.writeOpts(); G.title.menu = null; });
  }
  function updateIntro(dt, inp) {
    const S = G.S, it = S.intro;
    it.t += dt;
    if ((inp.confirm || inp.tap || inp.shootDown) && it.t > 0.4) { it.i++; it.t = 0; G.audio.sfx('menu'); }
    if (it.i >= G.INTRO.length) beginPlay();
  }
  G.startEnding = function () {
    const S = G.S;
    G.save.done = true;
    G.writeSave();
    G.mode = 'ending';
    S.ending = { t: 0 };
    G.audio.music('ending');
  };
  function updateEnding(dt, inp) {
    const e = G.S.ending;
    e.t += dt;
    if (e.t > 30 && (inp.tap || inp.confirm || inp.shootDown)) G.toTitle();
  }

  // ---------------------------------------------------------------------------
  // RENDER
  G.render = function () {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    if (G.mode === 'title') { renderTitle(); return; }
    if (G.mode === 'intro') { renderIntro(); return; }
    if (G.mode === 'ending') { renderEnding(); return; }
    if (G.mode !== 'play' || !G.S || !G.S.room) return;
    const S = G.S, pal = G.pal(S.room.th);
    let sx = 0, sy = 0;
    if (S.shake > 0) { sx = Math.round((Math.random() - 0.5) * S.shake * 2); sy = Math.round((Math.random() - 0.5) * S.shake * 2); }
    if (S.trans) renderTrans(pal);
    else {
      ctx.save();
      ctx.translate(sx, sy);
      renderWorld(pal);
      ctx.restore();
    }
    renderHUD(pal);
    renderOverlays(pal);
  };

  function renderWorld(pal) {
    const S = G.S, room = S.room, oy = TOP;
    ctx.drawImage(room.canvas, 0, oy);
    G.drawAnimTiles(ctx, room, S.time, oy);
    // burning
    S.burning.forEach((b) => { const x = (b.i % G.RW) * 8, y = ((b.i / G.RW) | 0) * 8 + oy; ctx.fillStyle = ((S.time * 12) | 0) % 2 ? G.COL.gold : G.COL.red; ctx.fillRect(x + 2, y + 2, 4, 5); });
    // rain warnings
    S.marks.forEach((m) => {
      if (m.done) { if (m.boom > 0) { ctx.fillStyle = pal.w; ctx.fillRect(Math.round(m.x - 4), Math.round(m.y - 4 + oy), 8, 8); } return; }
      if (((S.time * 10) | 0) % 2) return;
      ctx.strokeStyle = G.COL.red; ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(m.x - 4) + 0.5, Math.round(m.y - 4 + oy) + 0.5, 7, 7);
    });
    // objects
    room.objs.forEach((o) => drawObj(o, pal, oy));
    G.drawPicks(ctx, oy, pal);
    // actors sorted by y
    const list = S.foes.slice();
    if (S.boss && S.boss.alive) list.push(S.boss);
    list.push(S.player);
    list.sort((a, b) => a.y - b.y);
    list.forEach((e) => e.draw(ctx, oy, pal));
    S.arrows.forEach((a) => a.draw(ctx, oy, pal));
    S.shots.forEach((s) => s.draw(ctx, oy, pal));
    S.parts.forEach((q) => { ctx.globalAlpha = Math.min(1, q.life / q.max + 0.2); ctx.fillStyle = q.col; ctx.fillRect(Math.round(q.x), Math.round(q.y + oy), q.sz, q.sz); });
    ctx.globalAlpha = 1;
    // weather
    S.amb.forEach((a) => {
      const k = a.kind;
      ctx.fillStyle = k === 'embers' ? (a.ph > 3 ? G.COL.gold : G.COL.red) : k === 'fireflies' ? G.COL.gold : k === 'rain' || k === 'mist' || k === 'ash' || k === 'dust' ? pal.d : pal.m;
      if (k === 'fireflies' && Math.sin(a.t * 3 + a.ph) < 0) return;
      if (k === 'snow' || k === 'motes') ctx.fillStyle = pal.w;
      if (k === 'rain') { ctx.fillStyle = pal.m; ctx.globalAlpha = 0.5; ctx.fillRect(Math.round(a.x), Math.round(a.y + oy), 1, 3); ctx.globalAlpha = 1; return; }
      if (k === 'mist') { ctx.globalAlpha = 0.5; ctx.fillRect(Math.round(a.x), Math.round(a.y + oy), 4, 1); ctx.globalAlpha = 1; return; }
      ctx.fillRect(Math.round(a.x), Math.round(a.y + oy), 1, 1);
    });
    if (room.dark) renderDark(pal, oy);
    if (G.audio.flash > 0) { ctx.globalAlpha = G.audio.flash * 0.35; ctx.fillStyle = pal.w; ctx.fillRect(0, oy, W, G.PH); ctx.globalAlpha = 1; G.audio.flash = Math.max(0, G.audio.flash - 0.08); }
  }

  function drawObj(o, pal, oy) {
    const S = G.S;
    const x = o.tx * 8, y = o.ty * 8 + oy;
    switch (o.type) {
      case 'shrine': {
        const lit = G.save.lit[S.room.key];
        G.drawSpr(ctx, 'shrine', lit ? 1 + (((S.time * 6) | 0) % 2) : 0, x, y, pal);
        if (lit && Math.random() < 0.15) G.part(x + 4, y + 1, { vy: -12, life: 0.6, col: G.COL.gold });
        break;
      }
      case 'chest': G.drawSpr(ctx, 'chest', o.opened ? 1 : 0, x, y, pal); break;
      case 'eye': G.drawSpr(ctx, 'eye', o.open || (S.room.groups[o.group] && S.room.groups[o.group].solved) ? 1 : 0, x, y, pal); break;
      case 'brazier': G.drawSpr(ctx, 'brazier', o.lit ? 1 + (((S.time * 7) | 0) % 2) : 0, x, y, pal); break;
      case 'sign': G.drawSpr(ctx, 'sign', 0, x, y, pal); break;
      case 'door': G.drawDoor(ctx, o, pal, oy, S.time); break;
      case 'item': {
        const b = Math.sin(S.time * 3) * 1.5;
        if (((S.time * 4) | 0) % 2) { ctx.fillStyle = G.COL.gold; ctx.fillRect(x + 3, y - 2 + b, 2, 1); }
        G.drawSpr(ctx, 'i_' + G.ITEMS[o.item].icon, 0, x, y - 1 + b, pal);
        break;
      }
      case 'npc': {
        const bob = ((S.time * 2 + o.tx) | 0) % 2;
        G.drawSpr(ctx, o.spr, 0, x, y - bob, pal, S.player.x < x + 4 && o.spr !== 'hanged');
        if (S.canTalk === o && ((S.time * 3) | 0) % 2) { ctx.fillStyle = pal.w; ctx.fillRect(x + 3, y - 7, 2, 3); ctx.fillRect(x + 3, y - 3, 2, 1); }
        break;
      }
      default: break;
    }
    if (o.type === 'sign' && S.canTalk === o && ((S.time * 3) | 0) % 2) { ctx.fillStyle = pal.w; ctx.fillRect(x + 3, y - 6, 2, 3); }
  }

  // dithered darkness with light pools
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function renderDark(pal, oy) {
    const S = G.S, room = S.room, p = S.player;
    const PW = G.PW, PH = G.PH;
    lightMap.fill(0);
    const lights = [];
    const lr = G.has('LANTERN') ? 50 : 20;
    lights.push([p.x, p.y, lr + Math.sin(S.time * 7) * 1.2]);
    room.objs.forEach((o) => {
      if (o.type === 'shrine' && G.save.lit[room.key]) lights.push([o.tx * 8 + 4, o.ty * 8 + 2, 40]);
      else if (o.type === 'shrine') lights.push([o.tx * 8 + 4, o.ty * 8 + 4, 12]);
      if (o.type === 'brazier' && o.lit) lights.push([o.tx * 8 + 4, o.ty * 8 + 2, 34]);
      if (o.type === 'door') lights.push([o.tx * 8 + 4, o.ty * 8 + 4, 14]);
      if (o.type === 'npc' || o.type === 'chest') lights.push([o.tx * 8 + 4, o.ty * 8 + 4, 12]);
    });
    S.arrows.forEach((a) => { if (a.kind === 'fire') lights.push([a.x, a.y, 18]); else if (a.big) lights.push([a.x, a.y, 10]); });
    S.shots.forEach((s) => { if (s.kind === 'fire') lights.push([s.x, s.y, 10]); });
    S.foes.forEach((f) => { if (f.def.glow) lights.push([f.x, f.y, f.def.glow]); });
    S.burning.forEach((b) => lights.push([(b.i % G.RW) * 8 + 4, ((b.i / G.RW) | 0) * 8 + 4, 22]));
    if (S.boss && S.boss.alive) lights.push([S.boss.x, S.boss.y, S.boss.def.glow || 26]);
    if (room.th.id === 'gloom') for (let i = 0; i < room.t.length; i++) if (room.t[i] === T.WALL2 && !room.hide[i]) lights.push([(i % G.RW) * 8 + 4, ((i / G.RW) | 0) * 8 + 4, 14]);
    for (const [lx, ly, r] of lights) {
      const x0 = Math.max(0, Math.floor(lx - r)), x1 = Math.min(PW - 1, Math.ceil(lx + r));
      const y0 = Math.max(0, Math.floor(ly - r)), y1 = Math.min(PH - 1, Math.ceil(ly + r));
      for (let y = y0; y <= y1; y++) {
        const dy = y - ly;
        for (let x = x0; x <= x1; x++) {
          const dx = x - lx;
          const v = 1 - Math.sqrt(dx * dx + dy * dy) / r;
          const i = y * PW + x;
          if (v > lightMap[i]) lightMap[i] = v;
        }
      }
    }
    const d = darkImg.data;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const i = y * PW + x, L = lightMap[i];
      let a;
      if (L > 0.42) a = 0;
      else if (L > 0) a = (L / 0.42) * 16 > BAYER[(y & 3) * 4 + (x & 3)] ? 0 : 255;
      else a = 255;
      d[i * 4 + 3] = a;
    }
    darkCtx.putImageData(darkImg, 0, 0);
    ctx.drawImage(darkCv, 0, oy);
    // eyes in the dark
    S.foes.forEach((f) => f.drawEyes(ctx, oy, pal));
    if (S.boss && S.boss.alive) S.boss.drawEyes(ctx, oy, pal);
  }

  function renderTrans(pal) {
    const S = G.S, tr = S.trans;
    const k = G.clamp(tr.t, 0, 1);
    const e = k * k * (3 - 2 * k);
    const dx = { E: -1, W: 1, N: 0, S: 0 }[tr.d], dy = { E: 0, W: 0, N: 1, S: -1 }[tr.d];
    const ox = dx * e * G.PW, oy = dy * e * G.PH;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, TOP, W, G.PH); ctx.clip();
    ctx.drawImage(tr.from.canvas, Math.round(ox), Math.round(TOP + oy));
    ctx.drawImage(tr.to.canvas, Math.round(ox - dx * G.PW), Math.round(TOP + oy - dy * G.PH));
    const p = S.player;
    // the archer rides along with the old room until the new one settles
    const fx = G.lerp(tr.sx, tr.px - dx * G.PW, e) + ox, fy = G.lerp(tr.sy, tr.py - dy * G.PH, e) + oy;
    const ox2 = p.x, oy2 = p.y;
    p.x = fx; p.y = fy; p.anim += 0.2;
    p.draw(ctx, TOP, G.pal(tr.to.th));
    p.x = ox2; p.y = oy2;
    ctx.restore();
  }

  function renderHUD(pal) {
    const S = G.S;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, TOP);
    const p = S.player;
    for (let i = 0; i < G.save.maxhp; i++) G.drawSpr(ctx, i < p.hp ? 'heartsm' : 'heartem', 0, 2 + i * 6, 1, pal);
    // souls
    G.drawText(ctx, '@' + G.save.souls, 78, 2, pal.m);
    // arrow kind
    if (G.has('FIRE') || G.has('FROST')) {
      const k = p.arrow;
      ctx.fillStyle = k === 'fire' ? G.COL.gold : k === 'frost' ? G.COL.ice : pal.w;
      for (let i = 0; i < 6; i++) ctx.fillRect(104 + i, 6 - Math.floor(i / 1.3), 1, 1);
      ctx.fillRect(109, 1, 1, 2); ctx.fillRect(108, 1, 2, 1);
    }
    // flame
    if (G.has('BOW')) {
      if (!G.curseOn()) G.drawText(ctx, '^ --', W - 2, 2, pal.m, 'r');
      else {
        const f = Math.ceil(S.flame);
        const low = f <= 10;
        const col = low ? (((S.time * 6) | 0) % 2 ? G.COL.red : G.COL.gold) : G.COL.gold;
        G.drawText(ctx, '^' + f, W - 2, 2, col, 'r');
        const w = Math.round(22 * (S.flame / G.flameMax()));
        ctx.fillStyle = pal.d; ctx.fillRect(W - 46, 3, 22, 2);
        ctx.fillStyle = low ? G.COL.red : G.COL.gold; ctx.fillRect(W - 46, 3, w, 2);
      }
    }
    if (S.hurtFlash > 0) { ctx.globalAlpha = S.hurtFlash; ctx.fillStyle = G.COL.blood; ctx.fillRect(0, TOP, W, 2); ctx.fillRect(0, H - 2, W, 2); ctx.globalAlpha = 1; }
  }

  function panel(x, y, w, h, pal) {
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = pal.w; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    ctx.fillStyle = pal.d; ctx.fillRect(x + 2, y + 2, w - 4, 1);
  }

  function renderOverlays(pal) {
    const S = G.S;
    // boss bar
    if (S.boss && S.boss.alive && S.boss.state !== 'dying') {
      const b = S.boss;
      if (b.state === 'intro') {
        const a = Math.min(1, (2.2 - b.st) * 2);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#000'; ctx.fillRect(0, 44, W, 22);
        G.drawText(ctx, b.def.name, W / 2, 48, pal.w, 'c');
        G.drawText(ctx, b.def.title, W / 2, 57, pal.m, 'c');
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = '#000'; ctx.fillRect(28, H - 6, 104, 5);
        ctx.fillStyle = pal.d; ctx.fillRect(30, H - 5, 100, 3);
        ctx.fillStyle = G.COL.red; ctx.fillRect(30, H - 5, Math.round(100 * Math.max(0, b.hp) / b.maxhp), 3);
      }
    }
    if (S.banner) {
      const a = Math.min(1, S.banner.t, (2.6 - S.banner.t) * 3);
      ctx.globalAlpha = Math.max(0, a);
      const w = G.textWidth(S.banner.text) + 16;
      ctx.fillStyle = '#000'; ctx.fillRect((W - w) / 2, 30, w, 13);
      ctx.fillStyle = pal.m; ctx.fillRect((W - w) / 2 + 4, 41, w - 8, 1);
      G.drawText(ctx, S.banner.text, W / 2, 34, pal.w, 'c');
      ctx.globalAlpha = 1;
    }
    const near = !S.toast && !S.dialog && !S.menu && S.room.objs.find((o) => o.type === 'shrine' && G.dist(S.player.x, S.player.y, o.tx * 8 + 4, o.ty * 8 + 4) < 26);
    if (near) {
      const lit = G.save.lit[S.room.key];
      const l1 = near.name + ', ' + G.zoneShort(S.room.zone.id);
      const l2 = lit ? 'PRESS THE BOW BUTTON TO TRAVEL' : '';
      ctx.fillStyle = '#000'; ctx.fillRect(2, TOP + 2, W - 4, l2 ? 15 : 9);
      G.drawText(ctx, l1, W / 2, TOP + 4, G.COL.gold, 'c');
      if (l2) G.drawText(ctx, l2, W / 2, TOP + 11, pal.m, 'c');
    }
    if (S.toast && !S.dialog) {
      const lines = G.wrapText(S.toast.text, 148);
      const h = lines.length * 7 + 5;
      ctx.globalAlpha = Math.min(1, S.toast.t * 2);
      ctx.fillStyle = '#000'; ctx.fillRect(2, TOP + 2, W - 4, h);
      lines.forEach((l, i) => G.drawText(ctx, l, W / 2, TOP + 5 + i * 7, pal.w, 'c'));
      ctx.globalAlpha = 1;
    }
    if (S.itemget) {
      const ic = G.ITEMS[S.itemget.item].icon;
      const p = S.player;
      const bx = Math.round(p.x - 4), by = Math.round(p.y - 16 + TOP);
      ctx.fillStyle = G.COL.gold;
      if (((S.time * 4) | 0) % 2) { ctx.fillRect(bx - 2, by + 3, 1, 1); ctx.fillRect(bx + 9, by + 3, 1, 1); ctx.fillRect(bx + 3, by - 2, 1, 1); }
      G.drawSpr(ctx, 'i_' + ic, 0, bx, by, pal);
    }
    if (S.dialog) renderDialog(pal);
    if (S.dying) {
      const t = S.dying.t;
      ctx.globalAlpha = Math.min(0.85, t * 0.6);
      ctx.fillStyle = '#000'; ctx.fillRect(0, TOP, W, G.PH);
      ctx.globalAlpha = Math.min(1, t);
      const msg = S.dying.cause === 'flame' ? 'YOUR FLAME GUTTERS OUT' : 'YOU FALL';
      G.drawText(ctx, msg, W / 2, 52, S.dying.cause === 'flame' ? G.COL.gold : G.COL.red, 'c');
      if (t > 1) G.drawText(ctx, '...AND WAKE AGAIN.', W / 2, 62, pal.m, 'c');
      ctx.globalAlpha = 1;
    }
    if (S.mapOpen) renderMap(pal);
    if (S.menu) renderMenu(S.menu, pal);
    if (S.fade > 0) { ctx.globalAlpha = S.fade; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  function renderDialog(pal) {
    const d = G.S.dialog;
    const page = d.pages[d.i];
    const lines = G.wrapText(page.slice(0, Math.floor(d.ch)), 148);
    const full = G.wrapText(page, 148);
    const h = Math.max(3, full.length) * 7 + 8;
    const y = H - h - 2;
    panel(2, y, W - 4, h, pal);
    if (d.name) {
      const w = G.textWidth(d.name) + 8;
      ctx.fillStyle = '#000'; ctx.fillRect(6, y - 8, w, 9);
      ctx.fillStyle = pal.w; ctx.fillRect(6, y - 8, w, 1); ctx.fillRect(6, y - 8, 1, 8); ctx.fillRect(5 + w, y - 8, 1, 8);
      G.drawText(ctx, d.name, 10, y - 6, G.COL.gold);
    }
    lines.forEach((l, i) => G.drawText(ctx, l, 6, y + 5 + i * 7, pal.w));
    if (d.ch >= page.length && ((G.S.time * 3) | 0) % 2) { ctx.fillStyle = pal.m; ctx.fillRect(W - 10, H - 7, 3, 2); ctx.fillRect(W - 9, H - 5, 1, 1); }
  }

  function renderMenu(m, pal) {
    if (m.kind === 'travel') { renderTravel(m, pal); return; }
    const wide = m.wide;
    const rowH = 9;
    const maxRows = 8;
    const n = m.items.length;
    m.top = m.top || 0;
    if (m.follow !== false) {
      if (m.sel < m.top) m.top = m.sel;
      if (m.sel >= m.top + maxRows) m.top = m.sel - maxRows + 1;
    }
    m.top = G.clamp(m.top, 0, Math.max(0, n - maxRows));
    const rows = Math.min(n, maxRows);
    const w = wide ? 148 : 96;
    const selNote = (m.items[m.sel] && m.items[m.sel].note) || m.note;
    const hasNote = m.note || m.items.some((it) => it.note);
    const extra = (m.title ? 12 : 4) + (hasNote ? 14 : 0) + (m.souls ? 9 : 0) + (m.pause ? 20 : 0);
    const h = rows * rowH + extra + 6;
    const x = Math.round((W - w) / 2), y = Math.max(TOP + 1, Math.round((H - h) / 2));
    ctx.globalAlpha = 0.6; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    panel(x, y, w, h, pal);
    let cy = y + 5;
    if (m.title) { G.drawText(ctx, m.title, W / 2, cy, G.COL.gold, 'c'); cy += 12; }
    if (m.pause) {
      // inventory strip
      const icons = ['BOW', 'LANTERN', 'CLOAK', 'FIRE', 'FROST', 'EYE', 'KEEN', 'BARB', 'SWIFT', 'SPLIT', 'LOCKET', 'DOLL', 'BOTTLE', 'PAGE', 'BELL'].filter((k) => G.has(k));
      icons.forEach((k, i) => G.drawSpr(ctx, 'i_' + G.ITEMS[k].icon, 0, x + 6 + i * 9, cy - 2, pal));
      cy += 9;
      G.drawText(ctx, '$' + G.save.sigils + '/' + G.SIGILS_NEEDED + '  ~' + G.save.maxhp + '  &' + G.save.embers + '  @' + G.save.souls, W / 2, cy, pal.m, 'c');
      cy += 11;
    }
    if (m.souls) { G.drawText(ctx, 'YOUR SOULS: ' + G.save.souls, W / 2, cy, pal.m, 'c'); cy += 9; }
    m.rects = [];
    for (let r = 0; r < rows; r++) {
      const i = m.top + r;
      const it = m.items[i];
      const ry = cy + r * rowH;
      const sel = i === m.sel;
      if (sel) { ctx.fillStyle = pal.d; ctx.fillRect(x + 3, ry - 2, w - 6, rowH); }
      const col = it.off ? pal.d : sel ? pal.w : pal.m;
      let tx = x + 8;
      if (it.icon) { G.drawSpr(ctx, 'i_' + it.icon, 0, x + 5, ry - 2, pal); tx = x + 15; }
      if (sel) G.drawText(ctx, '>', x + (it.icon ? 1 : 4), ry, G.COL.gold);
      G.drawText(ctx, it.label, tx, ry, it.off && it.val !== 'SOLD' ? pal.d : col);
      if (it.val) G.drawText(ctx, it.val, x + w - 6, ry, it.val === 'SOLD' ? pal.d : G.COL.gold, 'r');
      m.rects.push({ x: x, y: ry - 3, w: w, h: rowH, i });
    }
    if (n > maxRows) {
      ctx.fillStyle = pal.m;
      if (m.top > 0) { ctx.fillRect(W / 2 - 2, cy - 4, 5, 1); m.scrollUp = cy; } else m.scrollUp = 0;
      if (m.top + maxRows < n) { ctx.fillRect(W / 2 - 2, cy + rows * rowH - 2, 5, 1); m.scrollDn = cy + rows * rowH - 3; } else m.scrollDn = 0;
    }
    if (selNote) {
      const lines = G.wrapText(selNote, w - 10);
      lines.slice(0, 2).forEach((l, i) => G.drawText(ctx, l, W / 2, y + h - 15 + i * 7, pal.m, 'c'));
    }
  }

  function renderMap(pal) {
    const S = G.S;
    const area = S.room.zone.area;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const cells = G.cellList.filter((k) => G.ZONES[G.cells[k]].area === area);
    let minx = 99, miny = 99, maxx = -1, maxy = -1;
    cells.forEach((k) => { const [x, y] = G.pxy(k); minx = Math.min(minx, x); miny = Math.min(miny, y); maxx = Math.max(maxx, x); maxy = Math.max(maxy, y); });
    const cw = Math.min(9, Math.floor(150 / (maxx - minx + 1))), ch = Math.min(7, Math.floor(76 / (maxy - miny + 1)));
    const ox = Math.round((W - (maxx - minx + 1) * cw) / 2), oy = 18;
    G.drawText(ctx, G.AREA_NAMES[area], W / 2, 3, G.COL.gold, 'c');
    G.drawText(ctx, S.room.zone.name, W / 2, 10, pal.m, 'c');
    cells.forEach((k) => {
      if (!G.save.visited[k]) return;
      const [x, y] = G.pxy(k);
      const z = G.ZONES[G.cells[k]];
      const zp = G.pal(G.THEMES[z.theme]);
      const px = ox + (x - minx) * cw, py = oy + (y - miny) * ch;
      ctx.fillStyle = zp.d; ctx.fillRect(px, py, cw - 1, ch - 1);
      ctx.fillStyle = zp.m;
      // openings
      ['N', 'S', 'E', 'W'].forEach((d) => {
        if (!G.exitInfo(x, y, d)) return;
        if (d === 'N') ctx.fillRect(px + (cw >> 1) - 1, py, 2, 1);
        if (d === 'S') ctx.fillRect(px + (cw >> 1) - 1, py + ch - 2, 2, 1);
        if (d === 'W') ctx.fillRect(px, py + (ch >> 1) - 1, 1, 2);
        if (d === 'E') ctx.fillRect(px + cw - 2, py + (ch >> 1) - 1, 1, 2);
      });
      const spec = G.ROOMS[k] || {};
      if (spec.shrine && G.save.lit[k]) { ctx.fillStyle = G.COL.gold; ctx.fillRect(px + (cw >> 1) - 1, py + (ch >> 1) - 1, 2, 2); }
      if (spec.boss) { ctx.fillStyle = G.flag('boss:' + k) ? zp.w : G.COL.red; ctx.fillRect(px + (cw >> 1) - 1, py + (ch >> 1) - 1, 2, 2); }
      if ((G.doors[k] || []).length) { ctx.fillStyle = zp.w; ctx.fillRect(px + 1, py + 1, 1, 1); }
    });
    const [cx, cy] = [S.room.cx, S.room.cy];
    if (((S.time * 3) | 0) % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(ox + (cx - minx) * cw + (cw >> 1) - 1, oy + (cy - miny) * ch + (ch >> 1) - 1, 3, 3); }
    const vis = G.cellList.filter((k) => G.save.visited[k]).length;
    G.drawText(ctx, '$' + G.save.sigils + '/' + G.SIGILS_NEEDED + '  ~' + G.save.maxhp + '  &' + G.save.embers + '  @' + G.save.souls, W / 2, H - 16, pal.w, 'c');
    G.drawText(ctx, 'EXPLORED ' + Math.round((vis / G.cellList.length) * 100) + '%', W / 2, H - 8, pal.m, 'c');
  }

  // ---------------------------------------------------------------- title art
  let bigCv = null;
  G.drawTextBig = function (s, x, y, col, scale, align) {
    if (!bigCv) { bigCv = document.createElement('canvas'); bigCv.width = 160; bigCv.height = 8; }
    const b = bigCv.getContext('2d');
    b.clearRect(0, 0, 160, 8);
    const w = G.drawText(b, s, 0, 1, col);
    ctx.imageSmoothingEnabled = false;
    const dx = align === 'c' ? x - (w * scale) / 2 : x;
    ctx.drawImage(bigCv, 0, 0, w + 1, 8, Math.round(dx), Math.round(y), (w + 1) * scale, 8 * scale);
  };
  function renderScene(pal, t, dawn) {
    // sky with a low glow over the horizon
    const top = dawn ? G.mixHex('#0a0610', '#5a3a6a', dawn) : '#05040a';
    const low = dawn ? G.mixHex('#1a0e14', '#ffb070', dawn) : '#1c1016';
    for (let y = 0; y < H; y += 2) { ctx.fillStyle = G.mixHex(top, low, Math.pow(y / H, 1.6)); ctx.fillRect(0, y, W, 2); }
    if (dawn < 0.5) for (let i = 0; i < 44; i++) { const sx = (i * 37 + 11) % W, sy = (i * 23) % 64; if ((i + ((t * 2) | 0)) % 7) { ctx.fillStyle = i % 5 ? pal.d : pal.m; ctx.globalAlpha = 1 - dawn * 2; ctx.fillRect(sx, sy, 1, 1); ctx.globalAlpha = 1; } }
    // moon, or the sun coming up
    const cx = 122, cy = dawn ? 84 - dawn * 34 : 60;
    const r = dawn ? 13 : 15;
    if (dawn) { ctx.globalAlpha = 0.22; ctx.fillStyle = '#ffd27a'; for (let k = 1; k < 4; k++) { const rr = r + k * 7; for (let y = -rr; y <= rr; y += 2) { const w = Math.floor(Math.sqrt(rr * rr - y * y)); ctx.fillRect(cx - w, cy + y, w * 2, 1); } } ctx.globalAlpha = 1; }
    ctx.fillStyle = dawn ? '#ffe2a0' : '#efe4cc';
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); ctx.fillRect(cx - w, cy + y, w * 2, 1); }
    if (!dawn) { ctx.fillStyle = '#d9ccb0'; ctx.fillRect(cx - 6, cy - 5, 3, 2); ctx.fillRect(cx + 4, cy + 3, 4, 3); ctx.fillRect(cx - 2, cy + 7, 2, 2); }
    // hills
    const hill = dawn ? G.mixHex('#000000', '#2a1420', dawn * 0.7) : '#000';
    ctx.fillStyle = hill;
    const hy = (x) => 82 + Math.sin(x * 0.045) * 5 + Math.sin(x * 0.13 + 1) * 2;
    for (let x = 0; x < W; x++) { const h = Math.round(hy(x)); ctx.fillRect(x, h, 1, H - h); }
    // dead tree and gibbet
    ctx.fillRect(22, 50, 3, 36); ctx.fillRect(18, 58, 4, 2); ctx.fillRect(14, 54, 5, 2); ctx.fillRect(24, 54, 8, 2); ctx.fillRect(30, 48, 2, 7); ctx.fillRect(16, 46, 2, 9); ctx.fillRect(25, 42, 2, 10);
    ctx.fillRect(30, 55, 1, 6); ctx.fillRect(28, 61, 5, 6);
    // the archer on the hill, against the moon
    const ax = 116, ay = Math.round(hy(118)) - 15;
    ctx.fillRect(ax + 1, ay, 3, 3); ctx.fillRect(ax, ay + 2, 5, 2); ctx.fillRect(ax - 1, ay + 4, 7, 8); ctx.fillRect(ax - 2, ay + 10, 9, 3); ctx.fillRect(ax, ay + 13, 2, 2); ctx.fillRect(ax + 3, ay + 13, 2, 2);
    // drawn bow pointing up-right
    ctx.fillRect(ax + 6, ay + 3, 3, 1); ctx.fillRect(ax + 9, ay - 1, 1, 4); ctx.fillRect(ax + 10, ay - 3, 1, 2); ctx.fillRect(ax + 9, ay + 4, 1, 3); ctx.fillRect(ax + 10, ay + 7, 1, 2);
    ctx.fillRect(ax + 10, ay + 3, 6, 1); ctx.fillRect(ax + 15, ay + 2, 1, 3);
    // cape flapping
    if (((t * 3) | 0) % 2) ctx.fillRect(ax - 4, ay + 6, 3, 3); else ctx.fillRect(ax - 3, ay + 7, 2, 4);
    // crows
    for (let k = 0; k < 3; k++) { const bx = (t * (10 + k * 3) + k * 50) % (W + 20) - 10, by = 22 + k * 8 + Math.sin(t * 2 + k) * 3; ctx.fillRect(bx, by, 3, 1); ctx.fillRect(bx + 1, by - 1 + (((t * 6 + k) | 0) % 2), 1, 1); }
    // ash or motes
    ctx.fillStyle = dawn ? '#ffe0a0' : pal.m;
    for (let i = 0; i < 30; i++) { const ax2 = (i * 53 + t * (4 + (i % 3))) % W, ay2 = (i * 31 + t * (8 + (i % 4))) % H; ctx.fillRect(ax2, ay2, 1, 1); }
  }
  function renderTitle() {
    const t = G.title;
    const pal = G.pal(G.THEMES.cinder);
    renderScene(pal, t.t, 0);
    const a = Math.min(1, t.t / 1.5);
    ctx.globalAlpha = a;
    G.drawTextBig('GLOAMBOW', W / 2 + 1, 8, '#000', 3, 'c');
    G.drawTextBig('GLOAMBOW', W / 2, 7, pal.w, 3, 'c');
    G.drawText(ctx, 'A TALE OF THE WANING FLAME', W / 2 + 1, 31, '#000', 'c');
    G.drawText(ctx, 'A TALE OF THE WANING FLAME', W / 2, 30, pal.m, 'c');
    ctx.globalAlpha = 1;
    if (t.menu && t.t > 0.8 && (t.menu.title || t.menu.items.length > 3)) { renderMenu(t.menu, pal); return; }
    if (t.menu && t.t > 0.8) {
      const m = t.menu;
      m.rects = [];
      let y = m.title ? 86 : 82;
      if (m.title) G.drawText(ctx, m.title, W / 2, 74, G.COL.red, 'c', '#000');
      m.items.forEach((it, i) => {
        const sel = i === m.sel;
        const ty = y + i * 9 - (m.items.length > 3 ? 8 : 0);
        if (sel) G.drawText(ctx, '> ' + it.label + (it.val ? ': ' + it.val : '') + ' <', W / 2, ty, G.COL.gold, 'c', '#000');
        else G.drawText(ctx, it.label + (it.val ? ': ' + it.val : ''), W / 2, ty, pal.w, 'c', '#000');
        m.rects.push({ x: 20, y: ty - 3, w: 120, h: 9, i });
      });
      if (m.note) G.drawText(ctx, m.note.slice(0, 32), W / 2, H - 6, pal.m, 'c');
    }
  }
  function renderIntro() {
    const S = G.S, it = S.intro;
    const pal = G.pal(G.THEMES.cinder);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const page = G.INTRO[Math.min(it.i, G.INTRO.length - 1)];
    const lines = G.wrapText(page, 140);
    ctx.globalAlpha = Math.min(1, it.t * 1.5);
    lines.forEach((l, i) => G.drawText(ctx, l, W / 2, 46 + i * 9 - lines.length * 4, i === 0 && it.i === 0 ? G.COL.gold : pal.w, 'c'));
    ctx.globalAlpha = 1;
    if (it.t > 1 && ((it.t * 2) | 0) % 2) G.drawText(ctx, 'TAP', W / 2, H - 10, pal.d === '#3b2622' ? pal.m : pal.m, 'c');
  }
  const ENDING = [
    'THE LIGHTLESS KING FALLS, AND SPILLS WHAT HE SWALLOWED.',
    'FOR THE FIRST TIME IN A HUNDRED YEARS, THE SUN CLIMBS OVER CINDERHOLLOW.',
    'THE FLAME IN YOUR CHEST GROWS QUIET. IT IS YOURS NOW, AND IT WILL NOT GUTTER.',
    'WENDEL SAYS HIS TOMATOES HAVE NEVER LOOKED SO ALARMED.',
  ];
  function renderEnding() {
    const S = G.S, e = S.ending;
    const pal = G.pal(G.THEMES.cinder);
    const dawn = Math.min(1, e.t / 12);
    renderScene(pal, e.t, Math.max(0.01, dawn));
    const idx = Math.floor(e.t / 6);
    if (idx < ENDING.length) {
      const lt = e.t - idx * 6;
      ctx.globalAlpha = Math.min(1, lt, 6 - lt);
      ctx.fillStyle = '#000'; ctx.fillRect(0, H - 28, W, 26);
      G.wrapText(ENDING[idx], 150).forEach((l, i) => G.drawText(ctx, l, W / 2, H - 24 + i * 8, '#fff2d0', 'c'));
      ctx.globalAlpha = 1;
    } else {
      const s = G.save;
      ctx.fillStyle = '#000'; ctx.globalAlpha = 0.72; ctx.fillRect(4, 26, W - 8, 76); ctx.globalAlpha = 1;
      G.drawTextBig('DAWN', W / 2, 29, '#ffd27a', 2, 'c');
      const vis = G.cellList.filter((k) => G.save.visited[k]).length;
      const mins = Math.floor(s.time / 60);
      [
        'TIME ' + Math.floor(mins / 60) + 'H ' + (mins % 60) + 'M   DEATHS ' + s.deaths,
        'SIGILS ' + s.sigils + '/15   EXPLORED ' + Math.round((vis / G.cellList.length) * 100) + '%',
        'HEARTS ' + s.maxhp + '   EMBERS ' + s.embers,
        'FOES FELLED ' + s.kills,
      ].forEach((l, i) => G.drawText(ctx, l, W / 2, 50 + i * 8, '#fff', 'c'));
      G.drawText(ctx, 'THE CURSE IS LIFTED. WANDER ON.', W / 2, 89, '#ffd27a', 'c');
      if (e.t > 30 && ((e.t * 2) | 0) % 2) G.drawText(ctx, 'TAP TO RETURN', W / 2, H - 8, '#fff2d0', 'c');
    }
  }

  // ---------------------------------------------------------------------------
  G.boot = function (canvas) {
    cv = canvas;
    cv.width = W; cv.height = H;
    ctx = cv.getContext('2d');
    G.ctx = ctx;
    darkCv = document.createElement('canvas'); darkCv.width = G.PW; darkCv.height = G.PH;
    darkCtx = darkCv.getContext('2d');
    darkImg = darkCtx.createImageData(G.PW, G.PH);
    lightMap = new Float32Array(G.PW * G.PH);
    G.opts = G.loadOpts();
    G.initWorld();
    G.toTitle();
  };
  // test hooks
  G.debug = {
    start(items, extra) {
      G.save = G.newSave(); G.save.started = true; G.save.shrine = '7,6';
      (items || []).forEach((k) => (G.save.items[k] = true));
      Object.assign(G.save, extra || {});
      newSession(); G.mode = 'play';
      G.S.player = new G.Player(80, 52);
      G.enterRoom('7,6', 80, 52);
      G.S.fade = 0; G.S.fadeTo = 0; G.S.banner = null;
    },
    warp(key) {
      const r = G.buildRoom(key);
      const [tx, ty] = r.start;
      G.S.lastZone = null;
      G.enterRoom(key, tx * 8 + 4, ty * 8 + 4, r);
      G.S.fade = 0; G.S.fadeTo = 0;
    },
  };
  // back button / escape: true if handled
  G.back = function () {
    if (G.mode === 'title') {
      if (G.title.menu && G.title.confirm) { G.title.confirm = false; G.title.menu = null; return true; }
      if (G.title.menu && G.title.menu.onBack) { G.title.menu.onBack(); return true; }
      return false;
    }
    if (G.mode === 'ending') { G.toTitle(); return true; }
    const S = G.S;
    if (!S) return false;
    if (S.mapOpen) { S.mapOpen = false; return true; }
    if (S.menu) { if (S.menu.onBack) S.menu.onBack(); return true; }
    if (S.dialog) return true;
    G.openPause();
    return true;
  };
})();
