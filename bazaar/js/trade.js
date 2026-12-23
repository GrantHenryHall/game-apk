// Buying, selling, and being wrong. There are no numbers anywhere on the screen; there are people, and what they say.
import { rng, clamp, lerp, smooth, damp } from './util.js';
import { PITCH, BROKE, FULL, BUYERS, OFFER, THOUGHT, CHAI, TOUT, NAMES, PARROT, FATE, MUNIM, num, rs, MORE, NEXT, CALLBACK, FIRM, UNIT, WHOM, KEPT, RULES, HOUSE } from './stories.js'; import { buzzRing } from './haptics.js';

export const PRICE = { tea: 2, brass: 3, cotton: 4, sandal: 5, attar: 6, saffron: 8, silk: 10, pearls: 16 };
const SELL = { tea: 'tea', brass: 'brass', cotton: 'cotton', sandal: 'sandal', attar: 'attar', spice: 'saffron', silk: 'silk', pearl: 'pearls' };
const CAP = [4, 6, 8, 12, 12];
const BUYC = [[1, .62, .16], [1, .16, .34]], SELLC = [[1, .86, .42], [1, .42, .08]], CALM = [[.55, .95, 1], [1, .7, .85]], CLOSE = [[1, .9, .7], [.65, .5, 1]];
const cap = s => s[0].toUpperCase() + s.slice(1), coin = x => x >= 20 ? Math.round(x) : Math.max(.5, Math.round(x * 2) / 2);
const GOLD = [1.55, .78, .06], GREEN = [.03, .86, .46], ROSE = [1.6, .10, .42];

export class Trade {
  constructor(o) { Object.assign(this, o); this.r = rng((Date.now() >> 3) & 0xffffff); this.t = 0; this.zone = null; this.dwell = 0; this.p = 0; this.lift = 0; this.a = 0; this.out = 0; this.q = []; this.qg = 1.2; this.pk = 0; this.later = 0; this.build(); }
  // ---- the market of the day
  newDay() {
    const s = this.s, r = this.r; s.lv = s.lv || {}; s.streak = s.streak || 0; const G = r.shuffle(Object.keys(PRICE)), m = {}; if (s.day === 1) { const i = G.findIndex(g => PRICE[g] <= 5); [G[0], G[i]] = [G[i], G[0]]; }
    G.forEach((g, k) => { const L = s.lv[g] === undefined ? r.f(.85, 1.2) : s.lv[g]; let f = k < 3 ? r.f(1.4, 2.25) : k < 5 ? r.f(.93, 1.12) : r.f(.5, .78); if (L < .75) f *= 1.18; if (L > 1.4) f *= .85; m[g] = { L, f }; }); s.m = m; s.right = s.wrong = 0; s.gain = 0; s.spoke = {}; this.used = {};
    this.mood = {}; for (const b in BUYERS) this.mood[b] = r.f(.92, 1.16) * (1 + Math.min(.16, Math.max(0, s.rep || 0) * .02)); for (const z of this.Z) { z.sold = z.got = z.hn = 0; z.hag = 1; z.q = 0; } this.zone = null; s.open = s.purse;
    // one promise a day: somebody needs something, and by when
    const C = []; for (const b in BUYERS) for (const g of BUYERS[b].wants) if (PRICE[g] * m[g].L * 2.1 <= s.purse) C.push([b, g]); s.order = null; if (C.length) { const [b, g] = r.pick(C); s.order = { b, g, n: Math.max(2, Math.min(2 + (s.stage > 1 ? 1 : 0), Math.floor(s.purse / (PRICE[g] * m[g].L * 1.1)))), got: 0, by: 14 }; }
    const O = s.order, Q = this.q = [`${cap(num(Math.round(s.purse)))} rupees, and the whole morning.`]; if (s.day <= 2) Q.push(...RULES); if (O) Q.push(`${WHOM[O.b][0]} wants ${num(O.n)} ${UNIT[O.g]} before noon. ${WHOM[O.b][1]}`); if (s.stage < 4) Q.push(`${cap(rs(Math.max(1, Math.ceil(this.grow[s.stage] - this.net()))))} more, and the shop has ${HOUSE[s.stage]}.`); this.qg = 1.6; return m;
  }
  endDay() { const s = this.s; for (const g in s.m) s.lv[g] = Math.pow(s.m[g].L * s.m[g].f, .45); }
  price(g) { const m = this.s.m[g]; return PRICE[g] * m.L * lerp(1, m.f, smooth(9.6, 14.6, this.hour)); }
  net() { let n = this.s.purse; for (const l of this.s.load) n += PRICE[l.g]; return n; }
  cap() { return CAP[this.s.stage]; }
  // ---- places where standing still means something
  build() {
    const w = this.w, Z = this.Z = [], at = (id, x, z) => w.loc(w.shops[id], x, z);
    for (const id in SELL) { const p = at(id, 0, 2.45); Z.push({ k: 'buy', g: SELL[id], id, x: p.x, z: p.z, R: 1.6, who: this.L.keepers[id] }); }
    for (const b in BUYERS) { const B = BUYERS[b], a = this.L.buyers[b], p = at(B.at, B.keeper ? 0 : B.x, B.keeper ? 2.5 : 3.05); Z.push({ k: 'sell', b, wants: B.wants, x: p.x, z: p.z, R: 1.6, who: a }); }
    const q = (k, id, x = 0, z = 2.5, o = {}) => { const p = at(id, x, z); Z.push({ k, id, x: p.x, z: p.z, R: 1.3, who: this.L.keepers[id], calm: 1, ...o }); };
    q('chai', 'chai'); q('parrot', 'parrot'); q('photo', 'photo', 0, 2.6); q('record', 'gramo', 1.3); q('kite', 'kites'); q('petals', 'flower', -1.9); q('scent', 'attar', 1.9, 2.4, { R: .1 }); q('tout', 'broker', 0, 2.5, { R: 1.8 }); q('home', 'you', 0, 2.7, { R: 1.7 }); q('grain', 'grain', 0, 2.5); Z.push({ k: 'cat', calm: 1, R: 1.15, who: this.L.cat });
  }
  open(z) { // is there anything to be done here just now?
    const s = this.s, u = this.used; switch (z.k) { case 'buy': case 'sell': return true; case 'chai': return (u.chai || 0) < 2; case 'parrot': return !u.parrot; case 'photo': return (u.photo || 0) < 3; case 'record': case 'kite': case 'petals': case 'grain': return !((u[z.k] || 0) > this.t); case 'cat': return this.L.cat.follow <= 0; case 'home': return this.hour > 17.4; default: return false; }
  }
  best(z) { let q = null; const O = this.s.order; for (const l of this.s.load) if (z.wants.includes(l.g)) { if (O && O.b === z.b && O.g === l.g) return l; if (!q || this.price(l.g) / PRICE[l.g] > this.price(q.g) / PRICE[q.g]) q = l; } return q; }
  // what they are asking, or offering, right now. Each one you take makes the next dearer; each one you bring makes the next worth less.
  quote(z, l) {
    const s = this.s; if (z.k === 'buy') return coin(this.price(z.g) * (1 + .08 * z.sold) * z.hag); if (!l) return 0; const O = s.order; let v = this.price(l.g) * this.mood[z.b] * (1 - .06 * Math.min(5, z.got)) * z.hag; this.kindly = false;
    if (O && O.b === z.b && O.g === l.g) v = Math.max(v * 1.5, l.c * 1.4); else if (s.streak >= 3 && v < l.c * 1.15) { v = l.c * 1.5; this.kindly = true; } return coin(v);
  }
  tell(z, text) { this.T.say('trade', z.who, text, { prio: 3, tint: z.k === 'sell' ? 1 : 0 }); return clamp(this.T.time(text) - .9, 2.3, 5.2); }
  // rings and goods in the street, so that you can see from far away who would deal with you
  marks() {
    const s = this.s, O = s.order, full = s.load.length + this.out >= this.cap(), t = this.t; for (const z of this.Z) {
      if (z.k !== 'buy' && z.k !== 'sell' || Math.abs(z.z - this.P.z) > 60 || !z.who || z.who.hidden) continue; const a = z.who, y = (a.y || 0) + (a.rig === 'sit' ? 2.0 : 2.95) * (a.scale || 1) + Math.sin(t * 1.8 + z.z) * .10, on = z === this.zone;
      if (z.k === 'buy') { const ok = !full && s.purse >= this.quote(z); if (ok && !on) this.fx.mark(z.x, z.z, 1.45, GOLD); if (ok && !on) this.fx.good(z.g, z.x, 1.25 + Math.sin(t * 1.8 + z.z) * .12, z.z, t * .9, 2.0); continue; }
      const l = this.best(z), want = O && O.b === z.b; if ((l || want) && !on) this.fx.mark(z.x, z.z, want ? 1.75 : 1.45, want ? ROSE : GREEN); const W = want && !z.wants.includes(O.g) ? [O.g, ...z.wants] : z.wants; W.forEach((g, i) => { const have = s.load.some(q => q.g === g), big = want && g === O.g; this.fx.good(g, a.x + (i - (W.length - 1) / 2) * .85, y + (have || big ? .12 : 0), a.z, t * (have ? 1.3 : .5) + i, big ? 2.4 : have ? 2.0 : 1.25); });
    }
  }
  speak(z, key, lines, o) { const k = key + (z.g || z.b || z.id || ''); this.li = this.li || {}; const n = this.li[k] = ((this.li[k] === undefined ? Math.floor(this.r() * lines.length) : this.li[k] + 1)) % lines.length; return this.T.say('trade', z.who, lines[n], { prio: 3, ...o }); }
  update(dt, P, hour, busy) {
    this.t += dt; this.hour = hour; const c = this.L.cat; for (const z of this.Z) if (z.k === 'cat') { z.x = c.x; z.z = c.z; }
    let q = null, bd = 9; if (!busy) for (const z of this.Z) { const d = Math.hypot(P.x - z.x, P.z - z.z); if (d < z.R * (z === this.zone ? 1.18 : 1) && d / z.R < bd && !(z.who && z.who.hidden)) { bd = d / z.R; q = z; } }
    if (q !== this.zone) { this.leave(); this.zone = q; this.dwell = 0; this.p = 0; this.n = 0; this.pitched = false; this.sum = 0; this.cost = 0; this.wait = 0; }
    this.pk = Math.max(this.p, this.pk - dt * .3); if (this.later > 0 && (this.later -= dt) <= 0 && this.zone && this.zone.k === 'sell' && this.paid) this.T.say('you', P, `I paid ${rs(coin(this.paid)).replace(/ rupees?$/, '')}.`, { cls: 'mind', prio: 3 });
    const O = this.s.order; if (O && hour > O.by && !busy) { this.s.order = null; this.s.rep = Math.max(0, (this.s.rep || 0) - 1); this.q.push('Too late now. Somebody else has taken it there.'); }
    if (!busy) { this.marks(); if (this.q.length && this.ready() && !(q && this.dwell > .2) && !this.T.busy(2) && (this.qg -= dt) < 0) { this.T.say('you', P, this.q.shift(), { cls: 'mind', prio: 2 }); this.qg = .7; } }
    const still = P.walk < .22; this.flash = Math.max(0, (this.flash || 0) - dt * 1.7); let show = 0; if (q) { this.dwell = still ? this.dwell + dt : Math.max(0, this.dwell - dt * 3); if (still || this.dwell > .1) show = this.act(q, dt, P); if (q.who && q.who.home !== undefined && this.dwell > .2) q.who.say = this.T.has('trade') && !this.mute ? 1 : 0; }
    this.a = damp(this.a, show, 7, dt); const z = this.zone || this.last; if (z) { this.last = z; const C = z.k === 'buy' ? BUYC : z.k === 'sell' ? SELLC : z.k === 'home' ? CLOSE : CALM; this.fx.setRing(z.k === 'cat' ? c.x : z.x, z.k === 'cat' ? c.z : z.z, this.p, this.a, ...C); this.fx.rm.uniforms.f.value = this.flash; }
    this.doing = !!q && this.dwell > .3 && (show > .3); return this.doing;
  }
  // walking away is how you bargain
  bargain(z) {
    const s = this.s, l = z.k === 'sell' && this.best(z); if (this.n || this.pk < .2 || z.hn >= 2 || !z.q || (z.k === 'sell' && !l)) return; const buy = z.k === 'buy', win = this.r() < (z.hn ? .45 : .75);
    if (win) { const was = z.q; z.hn++; z.hag *= buy ? .85 : 1.15; z.q = this.quote(z, l); if (buy ? z.q >= was : z.q <= was) { z.q = coin(was + (buy ? -.5 : .5)); z.hag = z.hag * z.q / Math.max(.5, was); } this.T.say('call', z.who, `${this.r.pick(CALLBACK[z.k])} ${cap(rs(z.q))}.`, { prio: 3, tint: 1 }); this.snd('haggle', z.x, z.z); this.fx.sparks(z.x, .3, z.z, 16, buy ? [2.4, 1.5, .4] : [.6, 2, 1.2]); }
    else { z.hn = 9; z.hag *= buy ? 1.08 : .93; this.T.say('call', z.who, this.r.pick(FIRM[z.k]), { prio: 3, tint: 3 }); this.snd('low', z.x, z.z); }
  }
  leave() { const z = this.zone; if (!z) return; if (z.who && z.who.say) z.who.say = 0; this.T.hush('trade'); this.later = 0; if (z.k === 'buy' || z.k === 'sell') { this.bargain(z); this.pk = 0; if (this.n) this.q.unshift(`${cap(rs(Math.floor(this.s.purse)))} in the purse.`); } if (z.k === 'sell' && this.n) { const s = this.s, k = this.sum / Math.max(.01, this.cost); const w = this.kind ? 'kind' : k > 1.45 ? 'great' : k > 1.02 ? 'good' : 'poor'; this.kind = false; this.T.say('you', this.P, this.r.pick(THOUGHT[w]), { cls: 'mind', prio: 2, dur: 4 }); this.save(); } if (z.k === 'buy' && this.n) this.save(); }
  fill(dt, sec) { const b = this.p; this.p = Math.min(1, this.p + dt / sec); if (Math.floor(b * 7) !== Math.floor(this.p * 7)) { buzzRing(this.p); this.snd('tick'); } if (this.p >= 1) { this.p = 0; this.flash = 1; return true; } return false; }
  act(z, dt, P) {
    const s = this.s, fx = this.fx, r = this.r, still = P.walk < .22;
    if (z.k === 'buy') {
      const g = z.g, full = () => s.load.length + this.out >= this.cap(); if (!this.pitched && this.dwell > .25) {
        this.pitched = true; const k = this.price(g) / PRICE[g], m = k < .87 ? 0 : k > 1.22 ? 2 : 1, pr = z.q = z.hn ? z.q || this.quote(z) : this.quote(z);
        if (full()) this.speak(z, 'full', FULL); else if (s.purse < pr) this.tell(z, `${this.line('broke', BROKE)} ${cap(rs(pr))}.`); else this.need = this.tell(z, (z.hn ? '' : this.line('pitch' + m + g, PITCH[g][m]) + ' ') + cap(rs(pr)) + '.');
      }
      if (full() || !z.q || s.purse < z.q) { this.p = Math.max(0, this.p - dt); return this.n ? 0 : .22; } if (!still || this.dwell < .8) { this.p = Math.max(0, this.p - dt * 1.5); return this.dwell > .8 ? .8 : .35; }
      if (this.fill(dt, this.n ? 2.4 : this.need || 2.6)) { const pr = z.q; s.purse -= pr; this.n++; z.sold++; this.out++; const a = z.who, from = [z.x + (a.x - z.x) * .7, 1.0, z.z + (a.z - z.z) * .7]; this.snd('buy', a.x, a.z); fx.coins([P.x, 1.1, P.z], () => [a.x, a.y + .7, a.z], 3 + Math.min(5, Math.round(PRICE[g] / 3))); fx.toss(g, from, () => this.top(), .85, .12, () => { s.load.push({ g, c: pr }); this.out--; }, 1.5); fx.sparks(z.x, .3, z.z, 14, [2.4, 1.5, .4]); this.bounce = 1; z.q = this.quote(z); if (full()) this.T.say('you', P, 'He can carry no more.', { cls: 'mind', prio: 3 }); else this.tell(z, s.purse < z.q ? 'That is all of your money, I think.' : `${this.line('more', MORE)} ${cap(rs(z.q))}.`); } return 1;
    }
    if (z.k === 'sell') {
      const l = this.best(z), O = s.order, offer = (q, lead) => { z.q = z.hn && !this.n && z.q ? z.q : this.quote(z, q); this.kind1 = this.kindly; this.paid = q.c; this.later = 1.7; return this.tell(z, `${lead} ${cap(rs(z.q))} for the ${NAMES[q.g]}.`); };
      if (!this.pitched && this.dwell > .25) { this.pitched = true; if (!l) this.speak(z, 'call', BUYERS[z.b].call); else { const k = this.price(l.g) * this.mood[z.b] / PRICE[l.g], m = k < .92 ? 0 : k > 1.38 ? 2 : 1; this.need = offer(l, z.hn ? 'Well?' : O && O.b === z.b && O.g === l.g ? 'You have brought it.' : this.line('offer' + m, OFFER[m])); } } if (!l) { this.p = 0; return this.n ? 0 : .16; } if (!still || this.dwell < .9 || !z.q) { this.p = Math.max(0, this.p - dt * 1.5); return this.dwell > .9 ? .8 : .35; }
      if (this.fill(dt, this.n ? 2.2 : this.need || 2.6)) {
        const pr = z.q, mine = O && O.b === z.b && O.g === l.g; if (this.kind1) { this.kind = true; s.streak = 0; } const won = pr > l.c * 1.02, t = this.top(), a = z.who; s.load.splice(s.load.lastIndexOf(l), 1); s.purse += pr; s.gain += pr - l.c; if (won) { s.right++; s.streak = 0; } else { s.wrong++; s.streak += .5; } this.n++; z.got++; this.sum += pr; this.cost += l.c; fx.toss(l.g, t, () => [a.x, (a.y || 0) + .9, a.z], .7, 0, null, 1.2); const k = pr / l.c; fx.coins([a.x, (a.y || 0) + 1.1, a.z], () => [P.x, 1.0, P.z], won ? 6 + Math.min(14, Math.round((pr - l.c) * 2)) : 3); this.snd(won ? 'coins' : 'coin', P.x, P.z);
        if (won) { this.snd('chime', P.x, P.z); fx.burst(P.x, 1.1, P.z, k > 1.45 ? 60 : 26, undefined, k > 1.45 ? 4 : 2.8); fx.sparks(P.x, 1.2, P.z, 26); this.glow = Math.max(this.glow || 0, k > 1.45 ? 1.2 : .6); } else { this.snd('low', P.x, P.z); for (let i = 0; i < 6; i++) fx.puff(P.x + r.f(-.4, .4), .3, P.z + r.f(-.4, .4), { c: [.5, .5, .62], al: .3, l: 1.6 }); }
        if (mine && ++O.got >= O.n) { s.order = null; s.rep = (s.rep || 0) + 1; this.snd('grow', P.x, P.z); fx.burst(P.x, 1.6, P.z, 90, undefined, 4.4); this.glow = 1.4; this.tell(z, this.line('kept', KEPT)); this.q.push('A promise kept. They will all pay a little better for that.'); this.later = 0; } else { const q = this.best(z); if (q) offer(q, this.line('next', NEXT)); }
      } return 1;
    }
    if (z.k === 'tout') { if (!this.pitched && this.dwell > .1 && !s.spoke.tout) { this.pitched = s.spoke.tout = true; const [g, up] = this.tip(.24); this.T.say('trade', z.who, this.gfmt(r.pick(TOUT)[up ? 'up' : 'down'], g), { prio: 3, tint: 1 }); } return 0; }
    if (z.k === 'home') return this.home(z, dt, still);
    if (!this.open(z)) return 0; if (!still || this.dwell < .5) { this.p = Math.max(0, this.p - dt * 1.5); return .5; }
    if (!this.fill(dt, z.k === 'cat' ? 1.5 : 1.9)) return 1; const u = this.used, a = z.who; fx.sparks(z.x, .4, z.z, 12, [.7, 1.8, 1.6]); this.wait = 1;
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
  line(k, L) { this.li = this.li || {}; const n = this.li[k] = ((this.li[k] === undefined ? Math.floor(this.r() * L.length) : this.li[k] + 1)) % L.length; return L[n]; }
  gfmt(t, g) { return t.replace(/\{g\}/g, NAMES[g]).replace(/\{G\}/g, cap(NAMES[g])); }
  tip(truth) { const m = this.s.m, G = Object.keys(m).filter(g => Math.abs(m[g].f - 1) > .15 && PRICE[g] < Math.max(9, this.s.purse * 1.2)), g = this.r.pick(G), up = m[g].f > 1; return [g, this.r() < truth ? up : !up]; }
  home(z, dt, still) {
    const h = this.hour, s = this.s; if (!this.pitched && this.dwell > .4) { this.pitched = true; const n = this.net(), k = h > 15.2 ? 'evening' : !s.spoke.home ? (s.spoke.home = 1, 'morning') : n < 26 ? 'poor' : n < 90 ? 'some' : n < 260 ? 'rich' : 'vast'; this.T.say('trade', z.who, this.line('m' + k, MUNIM[k]), { prio: 3 }); }
    if (h < 15.2) { this.rest = still && h > 13.5 && this.dwell > 4; return 0; } this.rest = false; if (!still || this.dwell < 1.2) { this.p = Math.max(0, this.p - dt * 1.5); return .6; } if (this.fill(dt, 2.6)) this.close(); return 1;
  }
}
const c_x = t => t.L.cat.x, c_z = t => t.L.cat.z;
