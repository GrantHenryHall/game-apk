// At your own door. You stand there, and people come up out of the crowd, one at a time, and talk to you.
// Nothing is put down by hand and nothing sells itself. They name a price, and the rest is done with the feet: stand, and they go on;
// step up to them, and it is agreed; step away, and it is not, and perhaps they call after you. What is in the purse is only in the face.
import { clamp, lerp, damp, dampAngle, cx, here, ROAD } from './util.js';
import { GOODS, PRICE, fmt } from './goods.js'; import { rs } from './stories.js'; import { look } from './life.js'; import { gait } from './people.js';
import { PEOPLE, ME, CLERK, TEA, WAIT, KEPT, EMPTY, SEEK, FOUND, SMALL_TALK, PLAIN, line } from './haggle-people.js';
const cap = s => s[0].toUpperCase() + s.slice(1), coin = x => x >= 20 ? Math.round(x) : Math.max(.5, Math.round(x * 2) / 2), money = q => cap(rs(q));
const REACH = .45, AWAY = .5; // how far a foot has to go before it has said something
const NEAR = 2.1, FAR = 3.5; // standing in the shop, and gone from it

export class Haggle {
  constructor(tr) { this.tr = tr; this.r = tr.r; this.Y = tr.w.shops.you; this.t = 0; this.reset(true); }
  get s() { return this.tr.s; } get T() { return this.tr.T; } get L() { return this.tr.L; } get fx() { return this.tr.fx; }
  loc(x, z) { return this.tr.w.loc(this.Y, x, z); }
  local(p) { const Y = this.Y, c = Math.cos(Y.yaw), n = Math.sin(Y.yaw), dx = p.x - Y.x, dz = p.z - Y.z; return { x: dx * c - dz * n, z: dx * n + dz * c }; }
  // a new morning, or a page opened again: nobody is in the shop yet
  reset(first) { if (!first) { for (const q of [this.c, this.w, this.boy, this.broom, ...this.out]) if (q) this.L.remove(q.a); this.free(); const k = this.L.keepers.you; if (this.wk && k) { const q = this.loc(this.seat0.x, this.seat0.z); Object.assign(k, { x: q.x, z: q.z, y: this.seat0.y, rig: 'sit', yaw: this.Y.yaw, walk: 0 }); } } this.c = this.w = this.boy = this.broom = this.wk = null; this.swept = false; this.out = []; this.on = false; this.still = 0; this.gap = .4; this.hid = new Set(); this.men = []; this.job = ''; this.note = null; this.asked = 0; this.sold = 0; this.left = -99; this.twice = false; this.told = {}; const s = this.s; s.cust = s.cust || {}; }
  get engaged() { return !!this.c && (this.c.st === 'talk' || this.c.st === 'back' || this.c.st === 'done' || this.c.st === 'greet'); }
  // ---- the shelf, and what is on it
  at(i) { const q = this.tr.w.stand[i % 16], p = this.loc(q.x + (i > 15 ? .3 : 0), q.z - (i > 15 ? .06 : 0)); p.y = q.y + (i > 15 ? .3 : 0); return p; }
  room() { return this.tr.shelfCap() - this.s.shelf.length; }
  stow() { const s = this.s; while (s.load.length && this.room() > 0) s.shelf.push({ ...s.load.pop(), d: s.day }); }
  promised(g) { const C = this.s.cust; for (const id in C) if (C[id].w === g) return true; return false; }
  worth(g) { return .6 * this.tr.price(g) + .4 * PRICE[g]; }
  show() { const s = this.s, c = this.c, D = this.desk; s.shelf.forEach((l, i) => { if (this.hid.has(l) || (c && c.l === l && D && c.st !== 'step')) return; const f = this.at(i); this.fx.good(l.g, f.x, f.y + .14, f.z, i * 1.3 + this.Y.yaw, 1.15); }); if (c && c.l && D && s.shelf.includes(c.l) && c.st !== 'step') this.fx.good(c.l.g, D.x, 1.12, D.z, this.Y.yaw + .5 + Math.sin(this.t * .4) * .25, 1.75); }

  // ---- who comes
  can(id, sell) {
    const p = PEOPLE[id], s = this.s, q = s.cust[id]; if (!!this.sells(p, q) !== sell || (p.day && s.day < p.day) || (this.c && this.c.id === id) || (this.w && this.w.id === id) || this.out.some(o => o.id === id)) return 0; if (q && (q.l === s.day || q.d > s.day || p.once)) return 0;
    if (p.known) { const k = this.L.keepers[id]; if (!k || k.hidden || k.busy || k.say || k.wk) return 0; }
    if (sell) { const g = p.g[0], ask = (p.odd ? 6 : this.worth(g)) * p.m[1]; if (this.room() < 1 || s.purse < ask * p.o + .5) return 0; }
    else { const G = this.goods(p, q); if (!s.shelf.some(l => G.includes(l.g))) return 0; if (q && q.w && s.shelf.some(l => l.g === q.w)) return 14; }
    return q ? q.v < p.v.length ? 6 : 1 : p.story ? 3.4 : p.known ? 2 : 3;
  }
  visit(p, q) { return q ? Math.min(q.v, p.v.length) : 0; }
  sells(p, q) { const v = p.v[this.visit(p, q)]; return p.sell && !(v ? v.buy : p.v[p.v.length - 1].buy); }
  goods(p, q) { const v = p.v[this.visit(p, q)] || p.v[p.v.length - 1]; return v.buy || p.g; }
  who() {
    const s = this.s, pick = sell => { const A = Object.keys(PEOPLE).map(id => [id, this.can(id, sell)]).filter(a => a[1] > 0), sum = A.reduce((n, a) => n + a[1], 0); let k = this.r() * sum; for (const a of A) if ((k -= a[1]) <= 0) return a[0]; return null; };
    if (!s.cust.hira && this.can('hira', false)) return 'hira'; const sell = this.sold > 0 && !this.lastSell && this.r.chance(s.shelf.length ? .24 : .7); const id = (sell && pick(true)) || pick(false) || (!s.shelf.length && !this.lastSell && pick(true)); if (id) return id;
    if (!s.shelf.length && this.asked < 2 && s.cust.hira) { const A = Object.keys(PEOPLE).filter(id => { const p = PEOPLE[id], q = s.cust[id]; return !p.sell && !p.known && !p.story && !(q && (q.l === s.day || q.d > s.day || p.once)); }); return A.length ? this.r.pick(A) : null; } return null;
  }
  // they come in from the tram road, or up the street behind you; or, if you are nowhere to be seen, they have been sitting there for some time
  come(P, D) {
    const id = this.who(); if (!id) { this.gap = 6; return; } const p = PEOPLE[id], K = p.known && this.L.keepers[id], a = K ? this.L.actor(id) : look(p.look, this.r), next = K && Math.abs(K.z - this.Y.z) < 34 && Math.abs(K.x - this.Y.x) < 30; Object.assign(a, { busy: true, walk: 0, ph: 0, y: 0, yaw: Math.PI, talk: 0, home: undefined, kind: '', pose: 0 }); const w = this.w = { id, p, a, st: 'come', way: [] }, b = this.seat(a); a.sit0 = a.rig;
    if (next) { const f = this.tr.w.shops[id].front; w.base = { x: K.x, z: K.z, y: K.y, fx: f.x, fz: f.z }; a.x = K.x; a.z = K.z; a.y = K.y; a.yaw = K.yaw; w.way = [[f.x, f.z]]; } else // he gets to his feet over there, and comes across
        if (D > 38 || this.dawn) { a.x = b.x; a.z = b.z; a.yaw = this.Y.yaw; w.st = 'wait'; if (this.dawn && !this.on) { const q = this.loc(3.4, 4.6); a.x = q.x; a.z = q.z; w.st = 'come'; } } else if (this.r.chance(.55) && P.x < 3) { a.x = ROAD.x1 > 60 ? 8.6 : 8; a.z = ROAD.z + this.r.f(-1, 1.6); w.way = [[cx(-85.6) + 1, -85.6], [cx(-82) + .9, -82]]; } else { a.z = Math.min(P.z + 17.5, 1.5); a.x = cx(a.z) + this.r.f(.4, 1.6); a.yaw = Math.PI; } this.L.list.push(a); this.lastSell = this.sells(p, this.s.cust[id]);
  }
  seat(a) { return this.loc(-3.4, 2.45); }
  sit(w, on) { const a = w.a; if (on === !!w.sat) return; w.sat = on; if (a.rig0 === undefined) a.rig0 = a.rig; if (a.rig0 !== 'man') return; if (on) { const q = this.loc(-3.4 + (w.id === 'hira' ? .3 : 0), 1.72); a.rig = 'sit'; a.mask0 = a.mask; a.mask -= a.mask % 2; a.x = q.x; a.z = q.z; a.y = .32; a.yaw = this.Y.yaw; } else { const q = this.seat(a); a.rig = a.rig0; a.mask = a.mask0; a.x = q.x; a.z = q.z; a.y = 0; } }
  // walking, with whatever is in the way kept at arm's length
  walk(a, x, z, sp, dt) { const P = this.tr.P; let dx = x - a.x, dz = z - a.z; const d = Math.hypot(dx, dz), v = Math.min(sp, d * 2.6); if (d > .05) { dx /= d; dz /= d; const px = a.x - P.x, pz = a.z - P.z, pd = Math.hypot(px, pz); if (pd < 1.15 && d > .4) { const k = (1.15 - pd) * 2.4 / (pd || 1); dx += px * k + pz * k * .5; dz += pz * k - px * k * .5; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; } a.x += dx * v * dt; a.z += dz * v * dt; if (v > .15) a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 7, dt); } if (a.y > 0) a.y = Math.max(0, a.y - dt * .7); gait(a, v, dt, 7); return d; }

  // ---- each frame
  update(dt, P, hour, busy) {
    this.t += dt; const H = this.tr.home, s = this.s, D = Math.hypot(P.x - H.x, P.z - H.z), still = P.walk < .22; if (Math.abs(P.z - H.z) < 46 && here === 'main') this.show(); if (busy) return;
    this.still = still && D < NEAR ? this.still + dt : 0; if (!this.on && this.still > .45) { this.on = true; this.openUp(); } else if (this.on && D > FAR && !(this.engaged && D < 7)) { this.on = false; this.shutUp(); }
    this.porters(dt, P); this.carts(dt); this.clerk(dt); this.sweep(dt, P, hour);
    if (!this.w && (D < 24 || D > 38) && s.shelf && hour < 15.9) { this.gap -= dt; if (this.gap <= 0) { this.come(P, D); this.gap = this.r.f(3, 7); } } this.dawn = false;
    if (this.w) this.queue(dt, P); if (this.c) this.serve(dt, P, D); if (this.boy) this.tea(dt); for (let i = this.out.length - 1; i >= 0; i--) { const o = this.out[i], a = o.a; a.talk = damp(a.talk || 0, o.sp > 0 ? 1 : 0, 6, dt); o.sp -= dt; if ((o.t -= dt) > 0) { gait(a, 0, dt, 6); continue; } a.pose = o.pose || 0; if (o.base) { const B = o.base; if (!o.in) { if (this.walk(a, B.fx, B.fz, 1.3, dt) < .4) o.in = 1; } else if (this.walk(a, B.x, B.z, 1, dt) < .15) { this.L.remove(a); this.out.splice(i, 1); } continue; } if (this.walk(a, o.x === undefined ? cx(a.z) + o.lane : o.x, a.z + o.dir * 3, o.v, dt) !== undefined && (Math.abs(a.z - P.z) > 26 || Math.abs(a.z - H.z) > 34 || a.z > 1.5)) { this.L.remove(a); this.out.splice(i, 1); } }
    if (this.note && (this.note.t -= dt) < 0 && !this.T.has('call') && !this.T.has('me')) { const n = this.note; this.note = null; if (D < 8) this.T.say('trade', this.L.keepers.you, n.s, { prio: 2 }); }
  }
  // somebody is on the bench, waiting for the other one to finish
  queue(dt, P) {
    const w = this.w, a = w.a, b = this.seat(a); a.talk = damp(a.talk || 0, 0, 5, dt); if (this.on && !this.c && !this.tr.later) { if (w.sat) this.sit(w, false); this.w = null; this.c = w; w.st = 'step'; w.t = 0; this.pickGood(w); return; }
    if (w.st === 'come') { const q = w.way[0]; if (q) { if (this.walk(a, q[0], q[1], w.base ? 1.3 : 2.1, dt) < .5) w.way.shift(); return; } if (this.walk(a, b.x, b.z, 1.9, dt) < .3) { w.st = 'wait'; w.t = 0; } return; }
    w.t = (w.t || 0) + dt; if (!w.sat) { gait(a, 0, dt, 6); a.yaw = dampAngle(a.yaw, this.Y.yaw, 5, dt); if (w.t > .7) this.sit(w, true); } else { const c = this.c, h = this.Y.yaw; let y = h; if (c && this.engaged) { y = Math.atan2(c.a.x - a.x, c.a.z - a.z); let d = (y - h) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; y = h + clamp(d, -.9, .9); } a.yaw = dampAngle(a.yaw, y, 2.5, dt); }
  }
  // what have they come for? It has to be here; if it is not, they say so, and go
  pickGood(c) {
    const s = this.s, p = c.p, q = s.cust[c.id]; c.vi = this.visit(p, q); c.sell = this.sells(p, q); c.V = p.v[c.vi]; c.l = null; if (c.sell) { c.g = p.odd ? this.r.pick(Object.keys(PRICE).filter(g => PRICE[g] > 1.5 && PRICE[g] < 17)) : p.g[0]; return; }
    const G = this.goods(p, q), A = s.shelf.filter(l => !this.hid.has(l) && G.includes(l.g)), W = q && q.w && A.find(l => l.g === q.w); c.l = W || (A.length ? c.id === 'hira' && c.vi === 0 ? A.slice().sort((a, b) => PRICE[a.g] - PRICE[b.g])[0] : this.r.pick(A) : null); c.kept = !!W; c.g = c.l ? c.l.g : this.r.pick(G.filter(g => this.tr.has(g)).concat(G[0]));
  }
  // ---- one bargain
  serve(dt, P, D) {
    const c = this.c, a = c.a, T = this.T; if (c.st === 'step') {
      if (!this.on || D > FAR) { this.c = null; if (!this.w) { this.w = c; c.st = 'come'; c.way = []; } else this.off(c); return; } const pl = this.local(P), k = pl.x > .5 ? -1 : 1, far = a.scale < 1 ? .85 : 1; /* never behind the lantern that hangs over the step */ c.side = k; const q = this.loc(pl.x + (k > 0 ? 1.55 : -1.3) * far, clamp(pl.z + (k > 0 ? .95 : 1.2), 2.7, 4.2)); c.q = q; c.t += dt; { const m = this.loc(clamp(pl.x + .95 * k, -2.3, 3.3), 1.6); this.desk = m; }
      const w = this.local(a), behind = (w.x - pl.x) * k < .5; if (behind && Math.hypot(a.x - q.x, a.z - q.z) > 1) { const m = this.loc(pl.x + .4 * k, Math.max(pl.z, 2.6) + 1.7); if (this.walk(a, m.x, m.z, 1.9, dt) > .5) return; } if (this.walk(a, q.x, q.z, 1.9, dt) > .22) return; if (P.walk > .25 || this.tr.later) return gait(a, 0, dt, 6); this.L.solid.push(a); return this.begin(c, P);
    }
    this.body(c, P, dt); c.sp -= dt; c.t -= dt; this.fx.mark(c.at.x + c.ux * .92, c.at.z + c.uz * .92, .34, [.07, .20, .13], 0); if (c.st === 'talk' || c.st === 'back') { const f = this.feet(c, P, dt); if (f > 0) return this.agree(c, P); if (f < 0) return this.refuse(c, P, D); if (D > 7.5) return this.part(c, 'no', 'left'); }
    if (c.st === 'greet') { c.at = { x: P.x, z: P.z }; if (D > FAR) { this.end(c); return; } if (c.t <= 0 && P.walk < .25) this.name(c, P); } else if (c.t <= 0) this.go(c, P);
    if (c.tea > 0 && c.st === 'talk' && (c.tea -= dt) <= 0 && !this.boy) this.sendTea(P);
  }
  begin(c, P) {
    const s = this.s, p = c.p, q = s.cust[c.id], r = this.r, S = c.sell && p.odd ? r.f(5, 8) / .55 : this.worth(c.g), base = c.V || PLAIN; c.st = 'greet'; c.t = 0; c.sp = 0; c.at = { x: P.x, z: P.z }; const d = Math.hypot(c.q.x - P.x, c.q.z - P.z) || 1; c.ux = (c.q.x - P.x) / d; c.uz = (c.q.z - P.z) / d; c.lean = 0; c.up = 0; c.ph = 'talk'; c.i = 0; c.heat = 0; c.back = 0; this.tr.snd('step');
    if (!c.sell && !c.l) { c.st = 'done'; c.mute = 1; this.say(c, fmt(this.tr.line('hempty', EMPTY), c.g)); c.end = () => { this.asked++; const k = s.cust[c.id]; if (r.chance(.75)) { this.say(c, fmt(SEEK, c.g)); s.cust[c.id] = { v: 0, n: 0, ...k, l: s.day, d: s.day + r.i(1, 2), w: c.g }; this.tr.save(); c.end = null; } else { s.cust[c.id] = { v: 0, n: 0, ...k, l: s.day, d: s.day + 1 }; c.end = null; } }; return; }
    // the numbers behind the face
    const B = c.V && c.V.buy && p.sell, m = B ? r.f(1.2, 1.4) : r.f(...p.m), o = B ? .68 : p.o * r.f(.94, 1.06), K = q ? { fair: 1.05, dear: 1, left: .98 }[q.o] || 1 : 1; const U = this.beats(c); c.U = U; const ups = Math.max(1, U.filter(b => b[0] === 'up').length); c.ups = ups; c.bluff = !c.V || (c.V.over ? r.chance(p.b) : false);
    if (c.sell) { const ask = S * m; c.lim = Math.max(.5, ask * o); c.q0 = coin(ask); if (c.vi && c.id === 'ramaben') { c.lim *= .6; c.q0 = coin(ask * .6); } c.top = c.bluff ? lerp(c.lim, ask, .16) : c.lim; }
    else { c.lim = Math.max(coin(S * m * K * (c.kept ? 1.3 : 1) * (1 + clamp((s.rep || 0) * .012, 0, .1))), coin(S * m * o) + (p.fixed ? 0 : .5 * Math.min(2, ups + 1))); c.q0 = p.fixed ? coin(S * m) : Math.max(.5, Math.min(coin(c.lim * o), coin(c.lim) - .5 * Math.min(4, ups + 1))); if (p.fixed) c.lim = c.q0; c.top = c.bluff ? Math.max(c.q0, c.lim * .9) : c.lim; }
    c.price = c.q0; c.dir = c.sell ? -1 : 1; c.tea = U.length > 5 && !p.fixed && !p.story && !p.soft && c.id !== 'guard' && r.chance(.45) ? r.f(7, 14) : 0; const hi = c.kept ? this.tr.line('kept', KEPT) : q && (q.n || q.o) ? line(p, c.vi, q.o || 'left') : ''; if (hi) this.say(c, hi); else c.t = .15;
  }
  beats(c) { const p = c.p; if (c.V) { const U = c.V.t.slice(); if (!p.story && !p.first) { const ups = U.filter(b => b[0] === 'up').length, n = this.r.i(...p.n); if (n < ups && this.r.chance(.5)) { let k = 0; return U.filter(b => b[0] !== 'up' ? k <= n : ++k <= n); } } return U; } const A = this.r.shuffle(SMALL_TALK.filter(x => !(this.st0 || []).includes(x))).slice(0, 3); this.st0 = A; return A.flat(); }
  text(c, k) { const p = c.p, own = c.V ? c.V[k] || (k === 'over' ? null : p.v[0][k]) : !p.story && k !== 'open' && p.v[0][k], L = own || PLAIN[k]; return typeof L === 'string' ? L : this.r.pick(L); }
  // they speak. the price is always the first thing, and is there at once
  say(c, text, price, me) {
    const T = this.T, F = x => fmt(x, c.g); text = F(text); if (me) { T.say('me', this.tr.P, text, { prio: 2, tint: 2 }); c.t = T.time(text) * .84 + .15; c.sp = 0; return; } const h = price ? price + ' ' : ''; T.say('call', c.a, h + text, { prio: 2, tint: 1, now: price ? price.split(' ').length : 0 }); const n = T.time(h + text); c.sp = Math.max(.5, n - 1.4 - (h + text).length * .014); c.t = n * .86 + .7;
  }
  name(c, P) { c.st = 'talk'; c.at = { x: P.x, z: P.z }; const p = c.p; this.say(c, this.text(c, 'open'), c.sell && p.odd ? `${money(c.price)} for this.` : `${money(c.price)} for ${GOODS[c.g].the}.`); c.t += .3; if (!c.sell) this.T.say('cost', P, `I paid ${rs(c.l.c).replace(/ rupees?$/, '')}.`, { cls: 'mind', prio: 2, now: 9 }); }
  // the next thing that is said, if your feet have still said nothing
  go(c, P) {
    const r = this.r, p = c.p; if (c.st === 'back') { c.st = 'talk'; c.ph = 'last'; return this.last(c); } if (c.st === 'done') { if (c.end) { const e = c.end; e(); if (c.t > 0) return; } return this.end(c); }
    if (c.ph === 'talk') {
      const b = c.U[c.i++]; if (!b) return this.last(c); if (this.w && this.w.sat && !c.aside && !p.story && !p.soft && c.i === 5 && r.chance(.3)) { c.aside = 1; c.i--; const t = this.tr.line('wait', WAIT); this.T.say('call', this.w.a, t, { prio: 2, tint: 3 }); this.w.a.talk = 1; c.t = this.T.time(t) * .9; return; }
      if (c.sip && b[0] !== 'me') { c.i--; c.sip = 0; return this.say(c, this.tr.line('tea', TEA)); } if (b[0] === 'me') return this.say(c, b[1], '', true); if (b[0] === 'say') { this.say(c, b[1]); return; }
      c.up++; const x = lerp(c.q0, c.top, Math.pow(c.up / (c.ups + 1), .85)); c.price = c.dir > 0 ? Math.max(coin(x), c.price + .5) : Math.max(.5, Math.min(coin(x), c.price - .5)); if (c.dir > 0 && c.price > c.lim) c.lim = c.price; c.top = c.dir > 0 ? Math.max(c.top, c.price) : Math.min(c.top, c.price); c.heat = 1; this.say(c, b[1], money(c.price) + '.'); c.t += .5; return;
    }
    if (c.ph === 'last' && !c.nudge && !p.fixed && !p.proud) { c.nudge = 1; const only = !c.sell && this.s.shelf.filter(l => l.g === c.g).length === 1; return this.say(c, this.tr.line(c.sell ? 'mdrop' : only && r.chance(.6) ? 'mlast' : r.chance(.5) ? 'mcough' : 'mhold', c.sell ? ME.drop : c.nudge && only ? ME.last.concat(ME.cough) : r.chance(.5) ? ME.cough : ME.hold), '', true); }
    if (c.ph === 'last' && c.bluff) { c.ph = 'over'; c.price = c.dir > 0 ? Math.max(coin(c.lim), c.price + .5) : Math.max(.5, Math.min(coin(c.lim), c.price - .5)); c.heat = 1; this.say(c, this.text(c, 'over'), money(c.price) + '.'); c.t += .9; return; }
    this.part(c, 'gone', 'left', true);
  }
  last(c) { c.ph = 'last'; if (c.dir > 0) c.price = Math.max(c.price, coin(c.top)); else c.price = Math.min(c.price, Math.max(.5, coin(c.top))); c.heat = 0; this.say(c, this.text(c, 'last'), money(c.price) + '.'); c.t += .8; }
  // words may say anything. feet do not
  body(c, P, dt) {
    const a = c.a, talk = c.sp > 0, left = Math.abs(c.lim - c.price) / Math.max(c.lim, c.price, 1), end = c.ph !== 'talk', real = end && (!c.bluff || c.ph === 'over') && !c.p.fixed, D = this.desk; let y = Math.atan2(P.x - a.x, P.z - a.z), lean = 0, pose = 0;
    if (c.st === 'talk' || c.st === 'back') { lean = real ? -.36 : end ? .2 : .05 + .06 * c.up + (c.heat > 0 ? .12 : 0); if (!talk && c.t < 2.4) { const e = this.Y.yaw; if (real) y = c.side > 0 ? e + 1.2 : e - 1.2; else if (left > .1 && Math.sin(this.t * 1.7 + c.lim) > -.2 && D && !c.sell) y = Math.atan2(D.x - a.x, D.z - a.z); } else if (real) y += c.side * .5; pose = talk ? 4 : c.p.proud && end ? 8 : 2; } if (a.rig !== 'man' && pose === 8) pose = 2; if (c.sell && c.st !== 'done') pose = 2; if (c.cup > 0) { c.cup -= dt; pose = talk ? 3 : 7; }
    c.heat = Math.max(0, c.heat - dt * .4); c.lean = damp(c.lean, lean, 2.2, dt); const x = c.q.x - c.ux * c.lean, z = c.q.z - c.uz * c.lean, v = Math.hypot(x - a.x, z - a.z) / Math.max(dt, .001); a.x = x; a.z = z; gait(a, v > .06 ? Math.min(v, 1) : 0, dt, 6); a.yaw = dampAngle(a.yaw, y, 5, dt); a.pose = pose; a.talk = damp(a.talk || 0, talk ? 1 : 0, 8, dt);
    if (c.sell && !c.sold) this.fx.good(c.p.odd ? 'tea' : c.g, a.x + Math.sin(a.yaw) * .46, 1.02 * Math.min(1, (a.scale || 1) * .85), a.z + Math.cos(a.yaw) * .46, a.yaw, c.g === 'pearls' ? 1.5 : 1.15);
  }
  feet(c, P, dt) {
    const mx = P.x - c.at.x, mz = P.z - c.at.z, al = mx * c.ux + mz * c.uz, pe = Math.abs(mx * c.uz - mz * c.ux), m = Math.hypot(mx, mz); if (c.st === 'back' && (al < 0 || pe > al)) { c.at.x = P.x; c.at.z = P.z; if (P.walk > .3) c.t = Math.max(c.t, 1.2); return 0; }
    if (al > REACH && al > pe * 1.1) return 1; if (al < -AWAY || m > 1.25) return -1; if (P.walk < .1) { c.sd = (c.sd || 0) + dt; if (c.sd > .7) { c.at.x = damp(c.at.x, P.x, 2, dt); c.at.z = damp(c.at.z, P.z, 2, dt); } } else c.sd = 0; return 0;
  }
  agree(c, P) {
    const s = this.s, tr = this.tr, a = c.a, q = c.price, T = this.T; if (c.sell) {
      if (s.purse < q) { this.say(c, tr.line('mpoor', ME.poor), '', true); c.st = 'done'; c.end = () => { c.end = null; this.part(c, 'no', 'left'); }; return; } if (this.room() < 1) return this.part(c, 'no', 'left');
      s.purse -= q; const l = { g: c.g, c: q, d: s.day }; s.shelf.push(l); this.hid.add(l); const f = this.at(s.shelf.length - 1); c.sold = 1; this.fx.coins([P.x, 1.1, P.z], () => [a.x, 1, a.z], 3 + Math.min(6, Math.round(q / 3))); tr.snd('buy', a.x, a.z); this.fx.toss(c.p.odd ? 'tea' : c.g, [a.x, 1.1, a.z], [f.x, f.y + .2, f.z], .9, .15, () => this.hid.delete(l), 1.3); T.say('cost', P, s.purse < .5 ? 'Nothing left.' : `${money(Math.round(s.purse * 2) / 2).replace(/ rupees?$/, '')} left.`, { cls: 'mind', prio: 2, now: 9 }); this.say(c, tr.line('mtake', ME.take), '', true); if (c.p.odd) this.note = { t: 7, s: fmt(this.r.pick(FOUND), c.g) };
    } else {
      const l = c.l, D = this.desk, d = coin(Math.abs(q - l.c)); s.shelf.splice(s.shelf.indexOf(l), 1); c.l = null; this.fx.toss(l.g, [D.x, 1.15, D.z], () => [a.x, 1.1, a.z], .7, .1, null, .8); tr.paid(tr.home, l, q, a); tr.n = 0; T.say('cost', P, Math.abs(q - l.c) < .3 ? 'What I paid.' : `${money(d)} ${q > l.c ? 'better' : 'worse'}.`, { cls: 'mind', prio: 2, now: 9 }); this.say(c, tr.line('myes', ME.yes), '', true); if (c.kept) delete s.cust[c.id].w; this.sold++;
    }
    c.t = 1.15; c.st = 'done'; const o = c.sell ? q / c.q0 > .74 ? 'fair' : 'dear' : q / c.lim < .87 ? 'fair' : 'dear'; this.mark(c, o); c.end = () => { this.say(c, this.text(c, 'yes')); c.t -= .5; const wish = this.wish(c); c.end = wish ? () => { c.end = null; this.say(c, wish); } : null; }; this.think(c, q, o);
  }
  // what the clerk made of it
  think(c, q, o) {
    const r = this.r, tr = this.tr, k = q / c.lim, soft = c.p.soft, P = coin(c.lim), pr = rs(P), say = (n, L) => { this.note = { t: 1.2, s: tr.line('k' + n, L).replace('{p}', pr).replace('{P}', cap(pr)) }; }; if (c.p.odd || c.id === 'hira' && c.vi === 0) return;
    if (c.sell) { if (soft && o === 'dear') say('hard', CLERK.hard); return; } if (soft && k > .95) { if (r.chance(.7)) say('hard', CLERK.hard); } else if (k < .8 && !soft && P - q >= 1) { if (c.p.rich || r.chance(.65)) say('sigh', CLERK.sigh); } else if (k > .95 && c.up > 1 && r.chance(.45)) say('good', CLERK.good);
  }
  // and what they will remember of it
  mark(c, o) { const s = this.s, k = s.cust[c.id] || {}, story = c.V && c.vi + 1 < c.p.v.length; const n = s.cust[c.id] = { ...k, v: Math.max(k.v || 0, Math.min(c.vi + 1, c.p.v.length)), n: (k.n || 0) + 1, o, l: s.day, d: s.day + (story ? this.r.i(1, 2) : this.r.i(4, 7)) }; if (n.w === undefined) delete n.w; s.rep = clamp((s.rep || 0) + (o === 'fair' ? c.p.soft ? .6 : .25 : o === 'dear' ? c.p.soft ? -.5 : -.05 : -.05), -2, 8); this.tr.save(); }
  wish(c) { const p = c.p, s = this.s, k = s.cust[c.id], W = p.wish, r = this.r; if (k.w || c.sell || (c.V && c.vi + 1 < p.v.length)) return ''; const free = g => !s.shelf.concat(s.load).some(l => l.g === g) && this.tr.has(g); if (W && r.chance(.8)) { const G = W[0].filter(free); if (!G.length) return ''; k.w = r.pick(G); k.d = s.day + r.i(1, 3); return fmt(W[1], k.w); } if (!p.story && !p.once && r.chance(.16)) { const G = p.g.filter(free); if (!G.length) return ''; k.w = r.pick(G); k.d = s.day + r.i(1, 3); return fmt(SEEK, k.w); } return ''; }
  refuse(c, P) {
    const r = this.r; this.T.hush('cost'); if (c.back || c.p.fixed || r.chance(c.ph === 'talk' ? c.p.p : Math.min(1, c.p.p + .25))) { this.T.say('me', P, this.tr.line('mno', ME.no), { prio: 2, tint: 2 }); return this.part(c, 'no', 'left'); }
    c.back = 1; c.st = 'back'; const was = c.price; c.price = c.dir > 0 ? Math.max(coin(lerp(was, c.lim, .5)), was + .5) : Math.max(.5, Math.min(coin(lerp(was, c.lim, .5)), was - .5)); if (c.dir > 0) { c.lim = Math.max(c.lim, c.price); c.top = Math.max(c.top, c.price); } else c.top = Math.min(c.top, c.price); c.at = { x: P.x, z: P.z }; c.heat = 1; this.say(c, this.text(c, 'back'), money(c.price) + '.'); c.t += 2; this.tr.snd('haggle', c.a.x, c.a.z);
  }
  // it has come to nothing
  part(c, k, o, late) { this.say(c, this.text(c, k)); c.st = 'done'; c.ph = 'gone'; c.end = null; this.mark(c, o); if (late && !c.sell && c.lim - coin(c.l ? c.l.c : 0) > 0 && this.r.chance(.75)) this.note = { t: 1, s: (c.p.proud ? CLERK.lost[3] : this.tr.line('klost', CLERK.lost.slice(0, 3))).replace('{p}', rs(coin(c.price))) }; if (late) this.tr.snd('low'); }
  end(c) { this.c = null; this.desk = null; const i = this.L.solid.indexOf(c.a); if (i >= 0) this.L.solid.splice(i, 1); this.off(c); if (!this.w) this.gap = Math.min(this.gap, this.r.f(1, 3)); }
  off(c) { const r = this.r, z = this.tr.home.z, a = c.a; if (c.sat) this.sit(c, false); this.out.push({ id: c.id, a, base: c.base, t: 0, sp: 0, dir: a.z < z && r.chance(.7) ? -1 : 1, lane: r.f(.2, 1.7), v: a.scale < 1 ? 1.9 : r.f(1.1, 1.5) }); }

  // ---- the house: porters, the clerk, the boy with the tea, the carts that have to go round
  openUp() { const s = this.s, k = this.tr; this.find(); if (this.t - this.left < 14) { this.twice = true; this.job = 'rest'; return; } this.twice = false; this.job = s.load.length ? 'in' : 'rest'; this.jt = 0; if (s.load.length && this.room() > 0 && !this.told.home && this.r.chance(.6)) { this.told.home = 1; this.note = { t: 1.4, s: this.tr.line('khome', CLERK.home) }; } else if (!s.shelf.length && !s.load.length && !this.told.empty) { this.told.empty = 1; this.note = { t: .8, s: this.tr.line('kempty', CLERK.empty) }; } }
  // you walk off, and what the streets are asking for is on their heads before you have reached the corner. The rest stays, and he tells you which
  shutUp() {
    const s = this.s, tr = this.tr, free = tr.cap() - s.load.length - tr.out, hold = l => this.hid.has(l) || (this.c && this.c.l === l), sellable = g => tr.Z.some(z => z.k === 'sell' && z.wants.includes(g)), k = l => tr.price(l.g) / PRICE[l.g]; this.left = this.t; let A = s.shelf.filter(l => !hold(l) && !this.promised(l.g)); const all = this.twice; if (!all) A = A.filter(l => sellable(l.g) && k(l) > .88); A.sort((a, b) => k(b) - k(a)); A = A.slice(0, all ? free : Math.min(free, Math.ceil(tr.cap() * .67) - s.load.length)); A = A.filter(Boolean);
    A.forEach((l, i) => { const j = s.shelf.indexOf(l), f = this.at(j); l.f = [f.x, f.y + .2, f.z]; }); A.forEach((l, i) => { const f = l.f; delete l.f; s.shelf.splice(s.shelf.indexOf(l), 1); tr.out++; tr.air.push(l); this.fx.toss(l.g, f, () => tr.top(), .75, .1 + i * .16, () => { const n = tr.air.indexOf(l); if (n < 0) return; tr.air.splice(n, 1); tr.out--; s.load.push(l); tr.save(); }, 1.3); });
    this.job = 'out'; this.jt = A.length ? .5 + A.length * .16 : .1; const kept = s.shelf.filter(l => !hold(l)); if (this.engaged || this.note && this.note.t > 0) { /* somebody is still speaking */ } if (all && A.length) this.note = { t: .2, s: fmt(this.tr.line('kall', CLERK.all).replace('{l}', '{the}'), A[0].g) }; else if (kept.length && (this.t - (this.told.keep || -99)) > 60) { this.told.keep = this.t; const w = kept.find(l => this.promised(l.g)), l = w || this.r.pick(kept); this.note = { t: .2, s: fmt(this.tr.line(w ? 'kprom' : 'kkeep', w ? CLERK.promised : CLERK.keep).replace('{L}', '{The}').replace('{l}', '{the}'), l.g) }; } tr.save();
  }
  find() { const M = this.tr.porters || this.L.list.filter(a => a.scale === 1.14 && a.pose === 1 && !a.kind && a.rig === 'man' && !a.busy); this.men = M.map((a, i) => ({ a, i, x: a.x, z: a.z, yaw: a.yaw, ph: a.ph, w: a.walk, sat: 0 })); }
  up(m) { const a = m.a; if (m.sat) { m.sat = 0; a.rig = 'man'; a.mask = m.mask; a.y = 0; } a.pose = 1; }
  free() { for (const m of this.men || []) this.up(m); this.men = []; this.job = ''; }
  porters(dt, P) {
    const s = this.s, M = this.men; if (!M.length) return; this.jt -= dt; if (this.job === 'out') { for (const m of M) this.up(m); if (this.jt < 0) return this.free(); }
    const who = Math.min(M.length - 1, Math.floor((s.load.length - 1) / 4)); for (const m of M) {
      const a = m.a; if (m.sat) { a.x = m.x; a.z = m.z; a.y = .1; a.yaw = m.yaw; a.walk = 0; if (s.load.length && this.job === 'in') this.up(m); else continue; } a.x = m.x; a.z = m.z; a.yaw = m.yaw; a.ph = m.ph; a.walk = m.w; const mine = m.i <= who && s.load.length > 0; if (this.job === 'out') { a.yaw = dampAngle(a.yaw, Math.atan2(P.x - a.x, P.z - a.z), 5, dt); gait(a, 0, dt, 6); }
      else if (mine && this.room() > 0) { const q = this.loc(-2.1 + m.i * 1.35 - (this.engaged ? .3 : 0), 2.18), d = this.walk(a, q.x, q.z, 1.7, dt); a.pose = 1; if (d < .3) { a.yaw = dampAngle(a.yaw, this.Y.yaw + Math.PI, 8, dt); m.t = (m.t || 0) + dt; if (m.i === who && m.t > .5) { m.t = 0; const l = s.load.pop(), j = s.shelf.length, f = this.at(j); l.d = s.day; s.shelf.push(l); this.hid.add(l); this.fx.toss(l.g, [a.x, 2.1, a.z], [f.x, f.y + .2, f.z], .5, 0, () => this.hid.delete(l), .35); this.tr.snd('buy', a.x, a.z); this.hand = 1; } } }
      else { if (mine && !this.told.full) { this.told.full = 1; this.note = { t: .5, s: this.tr.line('kfull', CLERK.full) }; } const q = this.loc(-4.75 - (m.i % 2) * .85, 1.95 + Math.floor(m.i / 2) * .8), d = this.walk(a, q.x, q.z, 1.5, dt); if (!mine) a.pose = 0; if (d < .3) { a.yaw = dampAngle(a.yaw, this.Y.yaw, 5, dt); m.r = (m.r || 0) + dt; if (m.r > 1.2 && !mine) { m.sat = 1; m.mask = a.mask; a.rig = 'sit'; a.mask -= a.mask % 2; a.pose = 2; m.yaw = this.Y.yaw; } } else m.r = 0; }
      m.x = a.x; m.z = a.z; m.yaw = a.yaw; m.ph = a.ph; m.w = a.walk;
    }
  }
  // he writes, and looks up when it is a large number. Now and then he gets to his feet, and moves something a little to the left, where your father had it
  clerk(dt) {
    const k = this.L.keepers.you, r = this.r, s = this.s; if (!k || k.hidden) return; if (!this.seat0) { this.seat0 = this.local(k); this.seat0.y = k.y; } this.kt = (this.kt || 0) - dt; this.kw = Math.max(0, (this.kw || 0) - dt); if (this.hand) { this.hand = 0; this.kw = 3; this.rise = Math.min(this.rise === undefined ? 9 : this.rise, 2.5); } const W = this.wk, near = Math.abs(this.tr.P.z - k.z) < 40 && here === 'main'; if (this.rise === undefined) this.rise = r.f(8, 16);
    if (!W) { if (this.kt < 0) { this.kt = r.f(4, 9); this.kq = !this.kq; } k.pose = this.kq || this.kw > 0 || (this.c && this.c.st === 'done') ? 4 : 2; if (!near || k.busy || k.say || this.T.has('trade') || (this.note && this.note.t < 3)) return; if ((this.rise -= dt) > 0) return; this.rise = r.f(22, 40); const A = s.shelf.filter(l => !this.hid.has(l) && !(this.c && this.c.l === l) && s.shelf.indexOf(l) < 16); k.rig = 'man'; k.y = this.seat0.y - .1; k.walk = 0; k.ph = 0; this.wk = { st: 0, t: .4, l: A.length > 1 ? r.pick(A) : null, x: r.f(-2.2, 2.8) }; return; }
    const go = (x, z) => { const q = this.loc(x, z), dx = q.x - k.x, dz = q.z - k.z, d = Math.hypot(dx, dz), v = Math.min(.95, d * 2.6); if (d > .04) { k.x += dx / d * v * dt; k.z += dz / d * v * dt; if (v > .12) k.yaw = dampAngle(k.yaw, Math.atan2(dx, dz), 6, dt); } gait(k, v, dt, 7); return d; }, face = () => { gait(k, 0, dt, 7); k.yaw = dampAngle(k.yaw, this.Y.yaw, 6, dt); }, lx = i => clamp(this.tr.w.stand[i % 16].x, -2.2, 2.9), drop = () => { if (W.l) { this.hid.delete(W.l); W.l = null; } }; if (W.l && (!s.shelf.includes(W.l) || (this.c && this.c.l === W.l))) drop(); k.pose = 0; W.t -= dt;
    if (W.st < 4 && (k.say || k.busy || !near)) { drop(); W.st = 4; }
    if (W.st === 0) { if (W.t < 0) W.st = 1; else face(); } else if (W.st === 1) { if (go(W.l ? lx(s.shelf.indexOf(W.l)) : W.x, .98) < .12) { W.st = 2; W.t = 1.1; } } else if (W.st === 2) { face(); k.pose = 4; if (W.t < 0) { if (W.l) { this.hid.add(W.l); W.to = lx(s.shelf.length - 1) + (r.chance(.5) ? .1 : 0); } W.st = 3; W.t = 9; } }
    else if (W.st === 3) { if (W.l) { k.pose = 3; this.fx.good(W.l.g, k.x + Math.sin(k.yaw) * .4, k.y + 1.0, k.z + Math.cos(k.yaw) * .4, k.yaw, 1); if (go(W.to, .98) < .12) { const i = s.shelf.indexOf(W.l); s.shelf.push(...s.shelf.splice(i, 1)); drop(); W.st = 5; W.t = 2.2; } } else { face(); k.pose = 4; if (r() < dt * 3) this.fx.puff(k.x + Math.sin(k.yaw) * .6, k.y + .75, k.z + Math.cos(k.yaw) * .6, { s: .09, al: .22, l: 1.4, vy: .2 }); if (W.t < 6) W.st = 4; } }
    else if (W.st === 5) { face(); k.pose = 8; if (W.t < 0) W.st = 4; } else if (go(this.seat0.x, this.seat0.z) < .06) { const q = this.loc(this.seat0.x, this.seat0.z); k.x = q.x; k.z = q.z; k.y = this.seat0.y; k.rig = 'sit'; k.yaw = this.Y.yaw; k.walk = 0; this.wk = null; }
  }
  // before anybody comes, the step is swept
  sweep(dt, P, hour) {
    const b = this.broom; if (!b) { if (hour > 7.15 || this.c || this.swept || Math.abs(P.z - this.tr.home.z) > 60) return; this.swept = true; const a = look(['boy', { c: [0x8a9a5a, 0xf0e4cc, 0xe8a030, 0xd6a47e], scale: .98 }], this.r), q = this.loc(2.6, 4.9); Object.assign(a, { x: q.x, z: q.z, y: 0, yaw: 0, walk: 0, ph: 0, busy: true, home: undefined, kind: '' }); this.L.list.push(a); this.broom = { a, x: 2.6, d: -1, t: 0 }; return; }
    const a = b.a; b.t += dt; if (hour > 7.75 || (this.c && this.c.st !== 'step') || b.x < -3.6) { this.broom = null; this.out.push({ id: 'broom', a, t: .4, sp: 0, dir: 1, lane: 1.4, v: 1.2 }); return; } b.x -= dt * .24; const q = this.loc(b.x, 4.9 + Math.sin(b.t * .5) * .35); a.x = damp(a.x, q.x, 5, dt); a.z = damp(a.z, q.z, 5, dt); a.pose = 4; gait(a, .24, dt, 6); a.yaw = dampAngle(a.yaw, this.Y.yaw + Math.PI + Math.sin(b.t * 2.6) * .5, 8, dt); if (this.r() < dt * 5) this.fx.puff(a.x + Math.sin(a.yaw) * .6, .1, a.z + Math.cos(a.yaw) * .6, { s: .1, al: .2, l: 1.3, vy: .15 });
  }
  carts(dt) { const z = this.tr.home.z, on = this.on || !!this.c; for (const v of this.L.veh || []) { if (v.off0 === undefined) v.off0 = v.off; const near = on && Math.abs(v.z - z) < 17; v.off = damp(v.off, near ? v.off0 < 0 ? .6 : 2.1 : v.off0, (v.v || 0) > .1 ? .8 : 0, dt); } }
  // a glass of tea for somebody who is staying. Nobody can be angry with a glass in the hand
  tea(dt) { const b = this.boy, a = b.a, c = this.c; if (b.st === 'come') { if (!c || !this.engaged || c.st === 'done') { b.st = 'go'; } else { const q = { x: c.q.x - c.uz * .2 + c.ux * .95, z: c.q.z + c.ux * .2 + c.uz * .95 }; a.pose = 3; this.fx.good('cup', a.x + Math.sin(a.yaw) * .4, 1.0 * a.scale, a.z + Math.cos(a.yaw) * .4, a.yaw, 1.3); if (this.walk(a, q.x, q.z, 2, dt) < .35) { b.st = 'give'; b.t = .9; } } } else if (b.st === 'give') { gait(a, 0, dt); if ((b.t -= dt) < 0) { b.st = 'go'; a.pose = 0; if (c && this.engaged && c.st !== 'done') { c.cup = 14; c.sip = 1; this.tr.snd('chai', a.x, a.z); if (c.ph === 'last') c.t += 2; } } else { this.fx.good('cup', a.x + Math.sin(a.yaw) * .4, 1.0 * a.scale, a.z + Math.cos(a.yaw) * .4, a.yaw, 1.3); if (c) a.yaw = dampAngle(a.yaw, Math.atan2(c.a.x - a.x, c.a.z - a.z), 8, dt); } } else { this.boy = null; this.out.push({ id: 'boy', a, t: .3, sp: 0, dir: 1, lane: 1.2, v: 2 }); } }
  sendTea(P) { const a = look(['boy', { c: [0xf4ecd8, 0xf0e4cc, 0xe8601c, 0xd6a47e], scale: .95 }], this.r); a.z = P.z + 16; a.x = cx(a.z) + .8; Object.assign(a, { y: 0, yaw: Math.PI, walk: 0, ph: 0, busy: true, home: undefined, kind: '' }); this.L.list.push(a); this.boy = { a, st: 'come' }; }
}
