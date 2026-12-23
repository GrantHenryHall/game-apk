// Buying, selling, and being wrong. Nothing is written on the screen: there are people, and what they say. The price is the first thing out of their mouths.
// One ring is one bargain: one thing, one price, and always the same time to think it over.
import { rng, clamp, lerp, smooth, damp, dampAngle, cx, slope, wide, LEN } from './util.js';
import * as UT from './util.js'; import { GOODS, ALL, BASE, PRICE, NAMES, PITCH, PARROT, SELLS, WANTED, LOST, fmt } from './goods.js';
import { BROKE, FULL, BUYERS, OFFER, THOUGHT, CHAI, TOUT, FATE, rs, MORE, NEXT, CALLBACK, FIRM, MUNIM } from './stories.js';
import { SETDOWN, CUSTOMER, THANKS, PARTING, SOLD } from './talks.js'; import { RUSH, CRATE, CRATED } from './circles.js'; import { now } from './palette.js'; import { look } from './life.js'; import { gait } from './people.js';

export { PRICE, BASE };
const CAP = [4, 6, 8, 12, 12], SHELF = [6, 8, 10, 14, 16];
const FAR = 1.2; // what is carried from one street to another is worth that much more on arrival
const THINK = 2.1, SEEN = .7; // seconds a bargain takes, and seconds to see what came of it
const SHORT = { tea: 'tea', brass: 'brass', cotton: 'cotton', sandal: 'sandalwood', attar: 'attar', saffron: 'saffron', silk: 'silk', pearls: 'pearls' }; // called out short, as they always were
const cap = s => s[0].toUpperCase() + s.slice(1), coin = x => x >= 20 ? Math.round(x) : Math.max(.5, Math.round(x * 2) / 2);
// ink on the road by day, chalk by lamplight
const INK = { sell: [.36, .12, .04], buy: [.05, .12, .34], home: [.07, .20, .13], calm: [.22, .17, .12] }, CHALK = { sell: [.92, .62, .30], buy: [.50, .68, .95], home: [.55, .88, .68], calm: [.85, .80, .70] };

export class Trade {
  constructor(o) { Object.assign(this, o); this.r = rng((Date.now() >> 3) & 0xffffff); this.t = 0; this.zone = null; this.dwell = 0; this.p = 0; this.a = 0; this.out = 0; this.pk = 0; this.ct = 9; this.vis = null; this.phase = ''; this.air = []; this.settle(); this.build(); }
  // ---- an old book, opened again: what is no longer dealt in is paid out, and nobody is left standing in a street that has gone
  settle() { const s = this.s, out = l => { if (PRICE[l.g]) return true; s.purse += LOST[l.g] || l.c || 1; return false; }; for (const k of ['load', 'shelf', 'pend']) if (Array.isArray(s[k])) s[k] = s[k].filter(out); if (s.hold && !PRICE[s.hold]) s.hold = 'tea'; s.lane = false; if (s.pz < -LEN) { s.pz = -80; s.px = cx(-80); } }
  // a thing bought is yours while it is still in the air
  haul(g, c, from, dur, delay, h) { const l = { g, c }; this.out++; this.air.push(l); this.fx.toss(g, from, () => this.top(), dur, delay, () => { const i = this.air.indexOf(l); if (i < 0) return; this.air.splice(i, 1); this.out--; this.s.load.push(l); this.save(); }, h); }
  // ---- the market of the day
  newDay() {
    this.settle(); const s = this.s, r = this.r; s.lv = s.lv || {}; s.streak = s.streak || 0; const G = r.shuffle(BASE.slice()), m = {}; if (s.day === 1) { const i = G.findIndex(g => PRICE[g] <= 5); [G[0], G[i]] = [G[i], G[0]]; }
    const N = r.shuffle(ALL.filter(g => !BASE.includes(g))), roll = (g, k) => { const L = s.lv[g] === undefined ? r.f(.85, 1.2) : s.lv[g]; let f = k < 3 ? r.f(1.4, 2.25) : k < 5 ? r.f(.93, 1.12) : r.f(.5, .78); if (L < .75) f *= 1.18; if (L > 1.4) f *= .85; m[g] = { L, f }; }; G.forEach(roll); N.forEach(roll); s.m = m; this.stock(); s.right = s.wrong = 0; s.gain = 0; s.spoke = {}; this.used = {}; s.shelf = s.shelf || []; s.till = s.till || 0; s.notes = s.notes || [];
    this.mood = s.mood = {}; for (const b in { ...BUYERS, ...WANTED }) this.mood[b] = r.f(.92, 1.16) * (1 + Math.min(.16, Math.max(0, s.rep || 0) * .02)); s.rush = r.pick(['lobo', 'okada', 'delacourt', 'whitlock', 'halvorsen']); this.mood[s.rush] *= 1.4; this.fresh(); s.open = s.purse;
    s.order = null; s.z = {}; return m;
  }
  // what has come in to the quay today: something in Suleiman's hold, and a box that nobody has claimed
  stock() { const s = this.s, r = this.r; s.hold = r.pick(BASE); s.crate = { q: coin([5, 10, 18, 32, 50][s.stage] * r.f(.8, 1.2)), k: r.pick([.45, .8, 1.3, 1.7, 2.6]), n: 0 }; }
  fresh() { for (const z of this.Z) { z.sold = z.got = z.hn = 0; z.hag = 1; z.q = 0; z.was = 0; } { const z = this.Z.find(z => z.id === 'suleiman'); if (z) z.g = this.s.hold; } this.zone = null; this.phase = ''; if (this.vis) this.sendOff(true); this.ct = 9; }
  // the page was closed in the middle of a day: everything is where it was
  pack() { this.s.pend = this.air.slice(); const was = this.s.z || {}, o = this.s.z = {}, K = new Set(this.Z.map(z => z.k + (z.b || z.id || ''))); for (const k in was) if (!K.has(k)) o[k] = was[k]; for (const z of this.Z) if (z.sold || z.got || z.hn) o[z.k + (z.b || z.id || '')] = [z.sold, z.got, z.hn, +z.hag.toFixed(3), z.hn ? z.q : 0, z.item || 0]; }
  resume() { this.settle(); const s = this.s; s.load.push(...(s.pend || [])); s.pend = []; this.used = {}; this.mood = s.mood; for (const g in PRICE) if (!s.m[g]) s.m[g] = { L: 1, f: 1 }; for (const b in { ...BUYERS, ...WANTED }) if (!this.mood[b]) this.mood[b] = 1.04; if (!s.hold || !s.crate) this.stock(); this.fresh(); for (const z of this.Z) this.recall(z); s.shelf = s.shelf || []; s.notes = s.notes || []; s.till = s.till || 0; s.order = null; }
  recall(z) { const a = this.s.z && this.s.z[z.k + (z.b || z.id || '')]; if (a) [z.sold, z.got, z.hn, z.hag, z.q, z.item] = a; }
  endDay() { const s = this.s; s.purse += s.till; s.till = 0; s.notes = []; for (const g in s.m) s.lv[g] = Math.pow(s.m[g].L * s.m[g].f, .45); }
  price(g) { const m = this.s.m[g]; return PRICE[g] * m.L * lerp(1, m.f, smooth(9.6, 14.6, this.hour)); }
  net() { const s = this.s; let n = s.purse + (s.till || 0); for (const l of s.load.concat(s.shelf || [])) n += PRICE[l.g]; return n; }
  cap() { return CAP[this.s.stage]; }
  shelfCap() { return SHELF[this.s.stage]; }
  // ---- places where standing still means something
  build() {
    const w = this.w, Z = this.Z = [], at = (id, x, z) => w.loc(w.shops[id], x, z);
    for (const id in SELLS) if (w.shops[id]) { const p = at(id, 0, 2.45); Z.push({ k: 'buy', g: SELLS[id], id, x: p.x, z: p.z, R: 1.2, who: this.L.keepers[id] }); }
    const quay = a => { const d = a.x > cx(a.z) ? -1 : 1; return { x: a.x + d * 1.65, z: a.z + .25 }; };
    for (const b in BUYERS) { const B = BUYERS[b], a = this.L.buyers[b]; if (B.at === 'dock') { Z.push({ k: 'sell', b, wants: B.wants, ...quay(a), R: 1.2, who: a }); continue; } const p = at(B.at, B.keeper ? 0 : B.x, B.keeper ? 2.5 : 3.05); Z.push({ k: 'sell', b, wants: B.wants, x: p.x, z: p.z, R: 1.2, who: a }); }
    { const K = this.L.keepers; Z.push({ k: 'buy', g: 'pearls', id: 'irina', cut: .82, ...quay(K.irina), R: 1.2, who: K.irina }, { k: 'buy', g: 'tea', id: 'suleiman', cut: .72, ...quay(K.suleiman), R: 1.2, who: K.suleiman }, { k: 'crate', id: 'gomes', ...quay(K.gomes), R: 1.1, who: K.gomes }); }
    const q = (k, id, x = 0, z = 2.5, o = {}) => { const p = at(id, x, z); Z.push({ k, id, x: p.x, z: p.z, R: 1.1, who: this.L.keepers[id], calm: 1, ...o }); };
    q('chai', 'chai'); q('parrot', 'parrot'); q('photo', 'photo', 0, 2.6); q('record', 'gramo', 1.3); q('kite', 'kites'); q('petals', 'flower', -1.9); q('scent', 'attar', 1.9, 2.4, { R: .1 }); q('tout', 'broker', 0, 2.5, { R: 1.8 }); q('grain', 'grain', 0, 2.5); q('home', 'you', -.2, 2.7, { R: 1.25, calm: 0 }); q('shut', 'you', 2.9, 2.7, { R: .8 }); Z.push({ k: 'cat', calm: 1, R: 1.15, who: this.L.cat }); for (const z of Z) if (!z.calm || z.k === 'home') this.clear(z); this.home = Z.find(z => z.k === 'home'); for (const z of Z) { z.st = 'main'; z.sold = z.got = z.hn = 0; z.hag = 1; }
  }
  // another street, once it is standing: { id, shops: { shop: { front: { x, z } } } }. The people in it are already among the keepers
  addStreet(S) {
    const Z = this.Z, K = this.L.keepers, mid = UT.STREETS && UT.STREETS[S.id] && UT.STREETS[S.id].mid; for (const id in S.shops) {
      const f = S.shops[id].front, g = SELLS[id], W = WANTED[id]; if (!f || !K[id] || (!g && !W) || Z.some(z => z.id === id || z.b === id)) continue; const z = { ...(g ? { k: 'buy', g, id } : { k: 'sell', b: id, wants: W.wants }), x: f.x, z: f.z, R: 1.2, who: K[id], st: S.id, mid, sold: 0, got: 0, hn: 0, hag: 1, q: 0 };
      this.clear(z); this.recall(z); if (this.mood && !this.mood[id]) this.mood[id] = 1.04; Z.push(z);
    }
  }
  // whom they are, and what they call out
  call(b) { return (BUYERS[b] || WANTED[b]).call; }
  has(g) { return this.Z.some(z => z.k === 'buy' && z.g === g); }
  // a ring only ever lies where a person can really stand
  clear(z) {
    if (z.x === undefined) return; for (let n = 0; n < 12; n++) { for (const [x, y, r] of this.w.obst) { const dx = z.x - x, dz = z.z - y, d = Math.hypot(dx, dz), R = r + .42; if (d < R && d > 1e-4) { z.x = x + dx / d * R; z.z = y + dz / d * R; } } if (z.st && z.st !== 'main') continue; const c = cx(z.z), l = wide(z.z) * Math.hypot(1, slope(z.z)) - .05; z.x = clamp(z.x, c - l, c + l); }
  }
  open(z) { // is there anything to be done here just now?
    const u = this.used; switch (z.k) { case 'buy': case 'sell': case 'home': return true; case 'crate': return this.s.crate.n < 2; case 'chai': return (u.chai || 0) < 2; case 'parrot': return !u.parrot; case 'photo': return (u.photo || 0) < 3; case 'record': case 'kite': case 'petals': case 'grain': return !((u[z.k] || 0) > this.t); case 'cat': return this.L.cat.follow <= 0; case 'shut': return this.hour > 7.6; default: return false; }
  }
  // the best of what you carry for them; or, once you have begun with one thing, another of the same
  best(z, g) { let q = null; const L = this.s.load; for (let i = L.length - 1; i >= 0; i--) { const l = L[i]; if (!z.wants.includes(l.g) || (g && l.g !== g)) continue; if (!q || this.price(l.g) / PRICE[l.g] > this.price(q.g) / PRICE[q.g] + 1e-6) q = l; } return q; }
  // what they are asking, or offering, right now. Each one you take makes the next dearer; each one you bring makes the next worth less.
  quote(z, l) {
    const s = this.s; if (z.k === 'buy') return coin(this.price(z.g) * (1 + .08 * z.sold) * z.hag * (z.cut || 1)); if (!l) return 0; if (z.k === 'home') return coin(this.price(l.g) * this.vis.m * z.hag); let v = this.price(l.g) * this.mood[z.b] * (1 - .06 * Math.min(5, z.got)) * z.hag * (GOODS[l.g].st === (z.st || 'main') ? 1 : FAR); this.kindly = false;
    if (s.streak >= 3 && v < l.c * 1.15) { v = l.c * 1.5; this.kindly = true; } return coin(v);
  }
  // a price that has been argued over stands until it is taken
  asked(z, l) { return z.hn && z.hn < 9 && z.q && (z.k === 'buy' || (l && z.item === l.g)) ? z.q : this.quote(z, l); }
  // the first few words, which are the price, are there at once; whatever else they have to say follows at its own pace
  tell(z, price, text = '', who = z.who) { return this.T.say('trade', who, price + (text ? ' ' + text : ''), { prio: 3, tint: z.k === 'buy' ? 0 : 1, now: price.split(' ').length }); }
  mine(c) { this.T.say('cost', this.P, `I paid ${rs(c).replace(/ rupees?$/, '')}.`, { cls: 'mind', prio: 3, now: 9 }); }
  // ---- what you can see from up the street: a whole circle with the thing standing in it, for those who sell; a broken circle, and what they want over their head, for those who buy
  marks() {
    const s = this.s, P = this.P, full = s.load.length + this.out >= this.cap(), t = this.t, C = now.lamp > .5 ? CHALK : INK;
    for (const z of this.Z) {
      if (Math.hypot(z.x - P.x, z.z - P.z) > 60 || z === this.zone || !z.who || (z.who.hidden && z.k !== 'home')) continue; const a = z.who;
      if (z.k === 'buy') { if (!full && s.purse >= this.asked(z)) { this.fx.mark(z.x, z.z, .78, C.sell, 0); this.fx.good(z.g, z.x, 1.1 + Math.sin(t * 1.5 + z.z) * .08, z.z, t * .7, 1.8); } }
      else if (z.k === 'sell') { const W = z.wants; if (BUYERS[z.b] && BUYERS[z.b].at === 'dock' && Math.abs(z.z - P.z) > 11 && !this.best(z)) continue; const y = (a.y || 0) + (a.rig === 'sit' ? 2.0 : 2.85) * (a.scale || 1) + Math.sin(t * 1.5 + z.z) * .07; if (this.best(z)) this.fx.mark(z.x, z.z, .78, C.buy, 1); W.forEach((g, i) => { const have = s.load.some(q => q.g === g); this.fx.good(g, a.x + (i - (W.length - 1) / 2) * .8, y + (have ? .1 : 0), a.z, t * (have ? 1.1 : .5) + i, have ? 1.8 : 1.15); }); }
      else if (z.k === 'crate') { if (this.open(z) && !full && s.purse >= s.crate.q) { this.fx.mark(z.x, z.z, .78, C.sell, 0); this.fx.good('tea', z.x, .5 + Math.max(0, Math.sin(t * 9)) * .05 * (Math.sin(t * .9) > .6 ? 1 : 0), z.z, .4 + Math.sin(t * 27) * .04 * (Math.sin(t * .9) > .6 ? 1 : 0), 3); } }
      else if (z.k === 'shut') { if (this.open(z) && Math.abs(z.z - P.z) < 14) this.fx.mark(z.x, z.z, .55, C.calm, 0); }
      else if (z.k === 'home' && (s.load.length || s.shelf.length || s.till)) this.fx.mark(z.x, z.z, .82, C.home, 0);
    }
  }
  // the price, called out as you come up to them, before you have even stopped. quiet: they have just said it, and only need to remember what it was
  pitch(z, quiet) {
    const s = this.s; this.pitched = true;
    if (z.k === 'buy') { const g = z.g, full = s.load.length + this.out >= this.cap(); z.q = this.asked(z); if (quiet) return; const k = this.price(g) / PRICE[g], m = k < .87 ? 0 : k > 1.22 ? 2 : 1; if (full) this.speak(z, 'full', FULL); else if (s.purse < z.q) this.tell(z, this.asks(z), this.line('broke', BROKE)); else this.tell(z, this.asks(z), z.hn ? '' : this.line('pitch' + m + g, PITCH[g][m])); }
    else if (z.k === 'crate') { if (!quiet && this.open(z)) this.tell(z, `The box, ${rs(s.crate.q)}.`, this.line('crate', CRATE)); }
    else if (z.k === 'sell') { const l = this.best(z); if (!l) { this.phase = 'none'; if (!quiet) this.speak(z, 'call', this.call(z.b)); return; } this.item = l.g; z.q = this.asked(z, l); z.item = l.g; this.kind1 = this.kindly; if (quiet) return; const k = this.price(l.g) * this.mood[z.b] / PRICE[l.g], m = k < .92 ? 0 : k > 1.38 ? 2 : 1; this.tell(z, this.gives(z, l), z.hn ? '' : z.b === s.rush ? this.line('rush', RUSH) : this.line('offer' + m, OFFER[m])); this.mine(l.c); }
    else if (z.k === 'shut' && !quiet) this.tell(z, 'Close for today?', this.line('mevening', MUNIM.evening));
  }
  asks(z) { return `${cap(z.g in SHORT ? SHORT[z.g] : GOODS[z.g].one)}, ${rs(z.q)}.`; }
  gives(z, l) { return `I will give you ${rs(z.q)} for ${GOODS[l.g].the}.`; }
  speak(z, key, lines, o) { return this.T.say('trade', z.who, this.line(key + (z.g || z.b || z.id || ''), lines), { prio: 3, ...o }); }
  update(dt, P, hour, busy) {
    this.t += dt; this.hour = hour; const c = this.L.cat; for (const z of this.Z) if (z.k === 'cat') { z.x = c.x; z.z = c.z; }
    let q = null, bd = 9; if (!busy) for (const z of this.Z) { const d = Math.hypot(P.x - z.x, P.z - z.z); if (d < z.R * (z === this.zone ? 1.18 : 1) && d / z.R < bd && !(z.who && z.who.hidden && z.k !== 'home')) { bd = d / z.R; q = z; } }
    if (q !== this.zone) { this.leave(); this.zone = q; this.foot = null; this.dwell = 0; this.p = 0; this.pk = 0; this.n = 0; this.pitched = false; this.sum = 0; this.cost = 0; this.hold = 0; this.phase = 'offer'; this.item = null; this.hs = ''; if (q && q.k === 'home') this.arrive(q); if (q && (q.k === 'buy' || q.k === 'sell' || ((q.k === 'shut' || q.k === 'crate') && this.open(q)))) this.pitch(q, this.pre === q && this.T.has('trade')); }
    if (!busy) { let n = null, nd = 9; if (!q) for (const z of this.Z) if ((z.k === 'buy' || z.k === 'sell' || ((z.k === 'shut' || z.k === 'crate') && this.open(z))) && z.who && !z.who.hidden) { const d = Math.hypot(P.x - z.x, P.z - z.z) - z.R; if (d < (z === this.pre ? 2.8 : z.k === 'shut' ? .9 : 1.9) && d < nd) { nd = d; n = z; } } if (q) this.pre = q; else if (n !== this.pre) { this.pre = n; if (n && !this.T.has('call')) { this.item = null; this.pitch(n); } } }
    this.pk = Math.max(this.p, this.pk - dt * .3);
    if (!busy) { this.counter(dt, P); this.marks(); }
    const still = P.walk < .22; this.flash = Math.max(0, (this.flash || 0) - dt * 1.5); let show = 0; if (q) { this.dwell = still ? this.dwell + dt : Math.max(0, this.dwell - dt * 3); if (still || this.dwell > .1 || q.k === 'home') show = this.act(q, dt, P, still); if (q.who && q.who.home !== undefined && this.dwell > .2) q.who.say = this.T.has('trade') ? 1 : 0; }
    this.a = damp(this.a, show, 9, dt); const z = this.zone || this.last; if (z) { this.last = z; const tone = z.k === 'buy' ? 'sell' : z.k === 'sell' ? 'buy' : z.k === 'home' ? 'home' : 'calm', A = (now.lamp > .5 ? CHALK : INK)[tone]; this.fx.setRing(z.k === 'cat' ? c.x : z.x, z.k === 'cat' ? c.z : z.z, this.p, this.a, A, A); this.fx.rm.uniforms.f.value = this.flash; }
    this.doing = !!q && !z.calm && this.active; return this.doing;
  }
  // walking away is how you bargain. Half a step back is enough: they see it before you do
  back(z, P, still) { if (still && this.dwell > .1) { if (!this.foot) this.foot = [P.x, P.z]; return false; } const f = this.foot, a = z.who; if (!f || still || this.pk < .07 || !a) return false; if (Math.hypot(P.x - f[0], P.z - f[1]) < .42 || Math.hypot(P.x - a.x, P.z - a.z) < Math.hypot(f[0] - a.x, f[1] - a.z) + .2) return false; this.foot = null; return this.bargain(z); }
  bargain(z) {
    const s = this.s, l = z.k === 'sell' && this.best(z, this.item); if (this.pk < .07 || z.hn >= 3 || !z.q || (z.k !== 'buy' && !l)) return false; const buy = z.k === 'buy', g = buy ? z.g : l.g, f = this.price(g) / PRICE[g], keen = (buy ? f < .87 : f > 1.22) ? .08 : (buy ? f > 1.22 : f < .87) ? -.14 : 0, win = this.r() < [.92, .66, .34][z.hn] + keen, who = z.who; this.pk = this.p = this.dwell = 0; this.T.hush('trade'); this.T.hush('cost');
    if (win) { const was = z.q; z.hag = clamp(z.hag * (buy ? [.88, .93, .95] : [1.12, 1.07, 1.05])[z.hn], .72, 1.32); z.hn++; z.item = l ? l.g : 0; z.q = this.quote(z, l); if (buy ? z.q >= was : z.q <= was) { z.q = coin(was + (buy ? -.5 : .5)); z.hag = z.hag * z.q / Math.max(.5, was); } z.was = z.q === was ? 0 : was; { const p = cap(rs(z.q)) + '.'; this.T.say('call', who, `${p} ${this.r.pick(CALLBACK[buy ? 'buy' : 'sell'])}`, { prio: 3, tint: 1, now: p.split(' ').length }); } this.snd('haggle', z.x, z.z); }
    else { z.hn = 9; z.hag *= buy ? 1.05 : .95; z.was = 0; /* what was named still stands, for as long as you do */ this.T.say('call', who, this.r.pick(FIRM[buy ? 'buy' : 'sell']), { prio: 3, tint: 3 }); this.snd('low', z.x, z.z); } return true;
  }
  leave() { const z = this.zone; this.active = false; if (!z) return; if (z.who && z.who.say) z.who.say = 0; this.T.hush('trade'); this.T.hush('cost'); if ((z.k === 'buy' || z.k === 'sell') && !this.n) this.bargain(z); if (z.k === 'sell' && this.n) { const k = this.sum / Math.max(.01, this.cost), w = this.kind ? 'kind' : k > 1.45 ? 'great' : k > 1.02 ? 'good' : 'poor'; this.kind = false; this.T.say('you', this.P, this.r.pick(THOUGHT[w]), { cls: 'mind', prio: 2, dur: 4 }); } this.save(); }
  fill(dt, sec) { const b = this.p; this.p = Math.min(1, this.p + dt / sec); if (Math.floor(b * 6) !== Math.floor(this.p * 6)) this.snd('tick'); if (this.p >= 1) { this.p = 0; this.flash = 1; return true; } return false; }
  // a sale, wherever it is made: money in, and what it was worth to you
  paid(z, l, pr, a) {
    const s = this.s, fx = this.fx, P = this.P, r = this.r, won = pr > l.c * 1.02, k = pr / l.c; s.purse += pr; s.gain += pr - l.c; if (won) { s.right++; s.streak = 0; } else { s.wrong++; s.streak += .5; } this.n++; this.sum += pr; this.cost += l.c; this.did = pr; this.cost1 = l.c; fx.coins([a.x, (a.y || 0) + 1.1, a.z], () => [P.x, 1.0, P.z], won ? 6 + Math.min(14, Math.round((pr - l.c) * 2)) : 3); this.snd(won ? 'coins' : 'coin', P.x, P.z);
    if (won) { this.snd('chime', P.x, P.z); fx.burst(P.x, 1.1, P.z, k > 1.45 ? 40 : 18, undefined, k > 1.45 ? 4 : 2.8); this.glow = Math.max(this.glow || 0, k > 1.45 ? 1 : .5); } else { this.snd('low', P.x, P.z); for (let i = 0; i < 6; i++) fx.puff(P.x + r.f(-.4, .4), .3, P.z + r.f(-.4, .4), { c: [.5, .5, .62], al: .3, l: 1.6 }); } this.save();
  }
  act(z, dt, P, still) {
    const s = this.s, fx = this.fx, r = this.r; this.active = false; if (this.phase === 'done') { this.active = true; this.p = 0; if ((this.hold -= dt) > 0) return .3; this.phase = 'offer'; this.again = true; }
    if (z.k === 'buy') {
      const g = z.g, full = s.load.length + this.out >= this.cap();
      if (this.again) { this.again = false; z.q = this.quote(z); if (full) this.T.say('you', P, 'He can carry no more.', { cls: 'mind', prio: 3 }); else if (s.purse < z.q) this.T.say('trade', z.who, 'That is all of your money, I think.', { prio: 3 }); else this.tell(z, `${cap(rs(z.q))}.`, this.line('more', MORE)); }
      if (full || s.purse < z.q) { this.p = 0; this.active = this.T.has('trade'); return .25; } this.active = true; this.back(z, P, still); if (!still || this.dwell < .2) { this.p = Math.max(0, this.p - dt * 1.5); return .8; }
      if (this.fill(dt, THINK)) { const pr = z.q; s.purse -= pr; this.did = pr; this.T.say('cost', P, s.purse < .5 ? 'Nothing left.' : `${cap(rs(Math.round(s.purse * 2) / 2).replace(/ rupees?$/, ''))} left.`, { cls: 'mind', prio: 3, now: 9 }); (s.last = s.last || {})[g] = pr; z.was = 0; z.q = 0; this.n++; z.sold++; if (z.hn > 1) z.hn = 1; const a = z.who, from = [z.x + (a.x - z.x) * .7, 1.0, z.z + (a.z - z.z) * .7]; this.snd('buy', a.x, a.z); fx.coins([P.x, 1.1, P.z], () => [a.x, a.y + .7, a.z], 3 + Math.min(5, Math.round(PRICE[g] / 3))); this.haul(g, pr, from, .85, .12, 1.5); this.phase = 'done'; this.hold = SEEN; this.T.hush('trade'); } return 1;
    }
    if (z.k === 'sell') {
      if (this.phase === 'none' || this.phase === 'end') { this.p = 0; this.active = this.T.has('trade'); return 0; } const l = this.best(z, this.item); if (this.again) { this.again = false; if (!l) { this.phase = 'end'; return 0; } z.q = this.quote(z, l); this.kind1 = this.kindly; this.tell(z, `${cap(rs(z.q))}.`, this.line('next', NEXT)); this.mine(l.c); } if (!l) { this.phase = 'end'; return 0; }
      this.active = true; this.back(z, P, still); if (!still || this.dwell < .2) { this.p = Math.max(0, this.p - dt * 1.5); return .8; }
      if (this.fill(dt, THINK)) {
        const pr = z.q, a = z.who, t = this.top(); if (this.kind1) { this.kind = true; s.streak = 0; } s.load.splice(s.load.lastIndexOf(l), 1); z.got++; if (z.hn > 1) z.hn = 1; z.was = 0; z.q = 0; fx.toss(l.g, t, () => [a.x, (a.y || 0) + .9, a.z], .7, 0, null, 1.2); this.paid(z, l, pr, a); this.phase = 'done'; this.hold = SEEN; this.T.hush('trade'); { const d = coin(Math.abs(pr - l.c)); this.T.say('cost', this.P, Math.abs(pr - l.c) < .3 ? 'What I paid.' : `${cap(rs(d))} ${pr > l.c ? 'better' : 'worse'}.`, { cls: 'mind', prio: 3, now: 9 }); }
      } return 1;
    }
    if (z.k === 'home') return this.atHome(z, dt, still);
    if (z.k === 'shut') { if (!this.open(z)) return 0; if (!still || this.dwell < .4) { this.p = Math.max(0, this.p - dt * 1.5); return .6; } if (this.fill(dt, 2.4)) this.close(); return 1; }
    if (z.k === 'crate') {
      const c = s.crate, room = this.cap() - s.load.length - this.out; if (!this.open(z)) return 0; if (room < 1 || s.purse < c.q) { if (!this.n) { this.n = 1; this.speak(z, room < 1 ? 'full' : 'broke', room < 1 ? FULL : BROKE); } return .25; } this.active = true; if (!still || this.dwell < .2) { this.p = Math.max(0, this.p - dt * 1.5); return .8; }
      if (this.fill(dt, THINK + .5)) {
        let v = c.q * c.k; const got = [], all = ALL; while (got.length < Math.min(4, room)) { const F = all.filter(g => PRICE[g] <= v * 1.15 && (BASE.includes(g) || r.chance(.4))); if (!F.length) break; const g = r.pick(F); got.push(g); v -= PRICE[g]; } if (!got.length) got.push('tea'); const sum = got.reduce((a, g) => a + PRICE[g], 0), a = z.who;
        s.purse -= c.q; this.snd('buy', a.x, a.z); fx.coins([P.x, 1.1, P.z], () => [a.x, .7, a.z], 5); fx.burst(z.x, .8, z.z, 26, undefined, 2.6); got.forEach((g, i) => { const c1 = Math.max(.5, Math.round(c.q * PRICE[g] / sum * 2) / 2); this.haul(g, c1, [z.x, .8, z.z], .9 + i * .35, .1, 1.8); });
        const S = got.map(g => cap(GOODS[g].one) + '.').join(' '); this.T.say('trade', a, S + ' ' + this.line('crated', CRATED), { prio: 3, now: S.split(' ').length }); c.n++; c.q = coin(c.q * r.f(1.1, 1.5)); c.k = r.pick([.45, .8, 1.3, 1.7, 2.6]); this.phase = 'done'; this.hold = 4; this.save();
      } return 1;
    }
    if (z.k === 'tout') { if (!this.pitched && this.dwell > .1 && !s.spoke.tout) { this.pitched = s.spoke.tout = true; const [g, up] = this.tip(.24); this.T.say('trade', z.who, this.gfmt(r.pick(TOUT)[up ? 'up' : 'down'], g), { prio: 3, tint: 1 }); } return 0; }
    if (!this.open(z)) return 0; if (!still || this.dwell < .5) { this.p = Math.max(0, this.p - dt * 1.5); return .5; }
    if (!this.fill(dt, z.k === 'cat' ? 1.5 : 1.9)) return 1; const u = this.used, a = z.who; this.wait = 1;
    switch (z.k) {
      case 'chai': { u.chai = (u.chai || 0) + 1; const [g, up] = this.tip(.66); this.snd('chai', z.x, z.z); this.T.say('trade', a, this.gfmt(this.line('chai', CHAI)[up ? 'up' : 'down'], g), { prio: 3 }); for (let i = 0; i < 14; i++) fx.puff(z.x + r.f(-.2, .2), .9 + i * .04, z.z, { l: 2 + r(), s: .1, vy: .6, al: .35 }); this.warm = 40; break; }
      case 'parrot': { u.parrot = 1; const [g, up] = this.tip(.52); this.snd('page', z.x, z.z); this.T.say('trade', a, PARROT[g] + ' ' + r.pick(FATE[up ? 'up' : 'down']), { prio: 3, tint: 2 }); fx.burst(a.x, 1.2, a.z, 20, [0x2fc060, 0x18a080, 0xf03050], 2); break; }
      case 'photo': u.photo = (u.photo || 0) + 1; this.snd('shutter', z.x, z.z); this.photo = 1; break;
      case 'record': u.record = this.t + 40; this.snd('record', a.x, a.z); this.dance = 7; for (let i = 0; i < 16; i++) fx.emit({ k: 2, x: a.x + r.f(-.5, .5), y: 1.4, z: a.z + r.f(-.3, .3), vx: (P.x - a.x) * .3 + r.f(-.3, .3), vy: r.f(.4, 1.1), vz: r.f(-.4, .4), s: .09, c: [1.9, 1.2, .5], l: r.f(2, 4.5), sw: .5 }); break;
      case 'kite': { u.kite = this.t + 60; const K = fx.kt.find(k => !k.pin) || fx.kt[0]; for (const k of fx.kt) k.pin = null; K.on = 1; K.pin = P; this.kiteT = 45; this.snd('whoosh', z.x, z.z); break; }
      case 'petals': u.petals = this.t + 30; this.petals = 14; fx.burst(P.x, 1.7, P.z, 90, undefined, 3.4); this.snd('whoosh', z.x, z.z); break;
      case 'grain': { u.grain = this.t + 30; const F = this.L.flocks[0]; F.fed = 14; F.s = 2; for (let i = 0; i < 40; i++) fx.emit({ x: P.x, y: 1.2, z: P.z, vx: r.f(-1.6, 1.6), vy: r.f(.8, 2), vz: r.f(-1.6, 1.6), s: .028, c: 0xf4d890, l: 9, gr: 6, dr: .6, fl: .03 }); this.snd('wings', z.x, z.z); break; }
      case 'cat': this.L.cat.follow = 70; this.snd('meow', c_x(this), c_z(this)); for (let i = 0; i < 5; i++) fx.emit({ x: z.x, y: .7, z: z.z, vx: r.f(-.3, .3), vy: r.f(.6, 1.1), vz: 0, s: .07, c: 0xf23b5c, l: 1.8, vf: 4 }); break;
    } return 1;
  }
  // ---- your own shop. Set goods down and the clerk sells them while you walk; stand there, and people come to you, and pay a little better
  spare() { return this.s.load[0] || null; }
  shelfAt(i) { const q = this.w.stand[i % 16], p = this.w.loc(this.w.shops.you, q.x, q.z); p.y = q.y; return p; }
  arrive(z) { const s = this.s; if (s.till > 0) { const got = s.till, a = z.who, P = this.P; s.purse += s.till; this.fx.coins([a.x, a.y + .8, a.z], () => [P.x, 1, P.z], Math.min(16, 4 + Math.round(s.till / 2))); this.snd('coins', P.x, P.z); this.hs = 'till'; this.hold = 1.4; this.pitched = true; this.tell(z, cap(rs(got)) + '.', this.gfmt(this.line('sold', SOLD), s.notes[s.notes.length - 1] || 'tea')); s.till = 0; s.notes = []; this.save(); } }
  atHome(z, dt, still) {
    const s = this.s, P = this.P, V = this.vis && this.vis.st === 'wait' ? this.vis : null; if (this.hs === 'till' || this.hs === 'done') { this.active = true; this.p = 0; if ((this.hold -= dt) > 0) return .25; this.hs = ''; }
    const l = this.spare(), room = s.shelf.length + (this.fly || 0) < this.shelfCap();
    if (V && (this.hs === 'deal' || !l || !room)) {
      if (this.hs !== 'deal') { this.hs = 'deal'; this.p = 0; z.item = V.l.g; z.q = z.hn && z.q ? z.q : this.quote(z, V.l); this.tell(z, `${cap(rs(z.q))} for ${GOODS[V.l.g].the}?`, '', V.a); this.mine(V.l.c); } this.active = true; if (!still || this.dwell < .5) { this.p = Math.max(0, this.p - dt * 1.5); return .8; } V.t = Math.max(V.t, 4);
      if (this.fill(dt, THINK)) { const q = V.l, i = s.shelf.indexOf(q), f = this.shelfAt(i); s.shelf.splice(i, 1); this.item = q.g; this.fx.toss(q.g, [f.x, 1.1, f.z], () => [V.a.x, 1.1, V.a.z], .6, 0, null, .9); this.paid(z, q, z.q, V.a); this.n = 0; this.pk = 0; this.hs = 'done'; this.hold = SEEN + .5; this.T.hush('trade'); this.T.hush('cost'); this.T.say('call', V.a, this.line('thanks', THANKS), { prio: 3, tint: 1 }); this.sendOff(); } return 1;
    }
    if (this.hs === 'deal') this.hs = '';
    if (l && room) { this.active = true; this.hs = 'set'; this.item = l.g; if (!still || this.dwell < .3) { this.p = 0; return .5; } this.p += dt / .6; if (this.p >= 1) { this.p = 0; s.load.splice(s.load.indexOf(l), 1); this.fly = (this.fly || 0) + 1; const i = s.shelf.length + this.fly - 1, f = this.shelfAt(i); this.fx.toss(l.g, this.top(), [f.x, 1.1, f.z], .55, 0, () => { this.fly--; s.shelf.push({ ...l, d: s.day }); this.save(); }, .9); if (!s.spoke.set) { s.spoke.set = 1; this.T.say('trade', z.who, this.line('set', SETDOWN), { prio: 3 }); } this.snd('buy', z.x, z.z); this.ct = Math.min(this.ct, 7); } return .8; }
    this.hs = ''; this.p = 0; this.active = this.T.has('trade'); return 0;
  }
  // people who come to buy at your counter
  counter(dt, P) {
    const s = this.s, Y = this.home, D = Math.hypot(P.x - Y.x, P.z - Y.z), near = D < 16; if (Math.abs(P.z - Y.z) < 46) s.shelf.forEach((l, i) => { const f = this.shelfAt(i); this.fx.good(l.g, f.x, f.y + .14, f.z, i * 1.3 + this.w.shops.you.yaw, 1.15); });
    if (this.vis) return this.visitor(dt, P); if (!s.shelf.length) return; this.ct -= dt * (this.zone === Y ? 2.2 : 1) * (1 + s.stage * .2); if (this.ct > 0) return;
    if (near) { this.ct = this.r.f(12, 22); const l = this.r.pick(s.shelf), side = this.r.chance(.5) ? 1 : -1, a = look([this.r.pick(['clerk', 'parsi', 'marwari', 'muslim', 'merchant', 'woman', 'woman', 'memsahib', 'plain']), {}], this.r); Object.assign(a, { x: cx(Y.z + 19) + side * 1.4, z: Y.z + 19, y: 0, yaw: Math.PI, busy: true, walk: 0, ph: 0 }); if (a.z > 1) { a.z = Y.z - 24; a.x = cx(a.z) + side; } this.L.list.push(a); const q = this.w.loc(this.w.shops.you, -2.35, 3.35); this.vis = { a, l, st: 'come', t: 30, m: this.r.f(1.02, 1.36) * (1 + Math.min(.12, (s.rep || 0) * .02)), x: q.x, z: q.z }; Y.hn = 0; Y.hag = 1; Y.q = 0; Y.was = 0; return; }
    this.ct = this.r.f(20, 36); const L = s.shelf.filter(l => this.price(l.g) * 1.02 >= l.c || s.day > (l.d || s.day)); if (!L.length) return; const l = this.r.pick(L), v = coin(this.price(l.g) * this.r.f(.95, 1.12)); s.shelf.splice(s.shelf.indexOf(l), 1); s.till += v; s.gain += v - l.c; if (v > l.c) s.right++; else s.wrong++; s.notes.push(l.g); this.save();
  }
  visitor(dt, P) {
    const V = this.vis, a = V.a, go = (x, z, sp) => { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), v = Math.min(sp, d * 2.2); if (d > .06) { a.x += dx / d * v * dt; a.z += dz / d * v * dt; if (v > .15) a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 6, dt); } gait(a, v, dt, 6); return d; };
    if (V.st === 'come') { if (go(V.x, V.z, 1.7) < .25) { V.st = 'wait'; this.T.say('call', a, this.gfmt(this.line('cust', CUSTOMER), V.l.g), { prio: 2, tint: 1 }); this.snd('chime', a.x, a.z); } }
    else if (V.st === 'wait') { gait(a, 0, dt, 6); a.yaw = dampAngle(a.yaw, Math.atan2(P.x - a.x, P.z - a.z), 4, dt); a.talk = this.T.has('call') ? 1 : 0; if (!this.s.shelf.includes(V.l)) return this.sendOff(); if ((V.t -= dt) < 0) { this.T.say('call', a, this.line('part', PARTING), { prio: 2, tint: 3 }); this.sendOff(); } }
    else { a.talk = 0; const z = V.out; go(cx(z) + V.lane, z, 1.6); if (Math.abs(a.z - P.z) > 24 || Math.abs(a.z - z) < .5) { this.L.remove(a); this.vis = null; } }
  }
  sendOff(at) { const V = this.vis; if (!V) return; if (at) { this.L.remove(V.a); this.vis = null; return; } V.st = 'go'; V.lane = this.r.f(-1.6, 1.6); V.out = this.home.z + (this.r.chance(.5) && this.home.z < -26 ? 26 : -26); this.ct = Math.max(this.ct, 8); if (this.hs === 'deal') this.hs = ''; }
  line(k, L) { this.li = this.li || {}; const n = this.li[k] = ((this.li[k] === undefined ? Math.floor(this.r() * L.length) : this.li[k] + 1)) % L.length; return L[n]; }
  gfmt(t, g) { return fmt(t, g); }
  tip(truth) { const m = this.s.m, G = Object.keys(m).filter(g => this.has(g) && Math.abs(m[g].f - 1) > .15 && PRICE[g] < Math.max(9, this.s.purse * 1.2)), g = this.r.pick(G), up = m[g].f > 1; return [g, this.r() < truth ? up : !up]; }
}
const c_x = t => t.L.cat.x, c_z = t => t.L.cat.z;
