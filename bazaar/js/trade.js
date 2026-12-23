// Buying, selling, and being wrong. What a thing is and what it costs is lettered on the ground, at once; the rest is people, and what they say.
// One ring is one bargain: one thing, one price, and always the same time to think it over.
import { rng, clamp, lerp, smooth, damp, dampAngle, cx } from './util.js';
import { PITCH, BROKE, FULL, BUYERS, OFFER, THOUGHT, CHAI, TOUT, NAMES, PARROT, FATE, MUNIM, num, rs, MORE, NEXT, CALLBACK, FIRM, UNIT, WHOM, KEPT, RULES, HOUSE } from './stories.js'; import { buzzRing } from './haptics.js';
import { CUSTOMER, THANKS, PARTING, SOLD } from './talks.js'; import { half, rup } from './tags.js'; import { now } from './palette.js'; import { look } from './life.js'; import { gait } from './people.js';

export const PRICE = { tea: 2, brass: 3, cotton: 4, sandal: 5, attar: 6, saffron: 8, silk: 10, pearls: 16 };
const SELL = { tea: 'tea', brass: 'brass', cotton: 'cotton', sandal: 'sandal', attar: 'attar', spice: 'saffron', silk: 'silk', pearl: 'pearls' };
const CAP = [4, 6, 8, 12, 12], SHELF = [6, 8, 10, 14, 16];
const THINK = 2.4, SEEN = 1.5; // seconds a bargain takes, and seconds to see what came of it
const cap = s => s[0].toUpperCase() + s.slice(1), coin = x => x >= 20 ? Math.round(x) : Math.max(.5, Math.round(x * 2) / 2);
// ink on the road by day, chalk by lamplight
const INK = { sell: [.36, .12, .04], buy: [.05, .12, .34], due: [.42, .03, .09], home: [.07, .20, .13], calm: [.22, .17, .12] }, CHALK = { sell: [.92, .62, .30], buy: [.50, .68, .95], due: [.95, .45, .50], home: [.55, .88, .68], calm: [.85, .80, .70] };
const LITTLE = { chai: ['Chai', 'a cup, and the news'], parrot: ['A fortune', 'the parrot picks the card'], photo: ['A photograph', 'stand quite still'], record: ['A record', 'something from Calcutta'], kite: ['A kite', 'let out some line'], petals: ['Marigolds', 'a handful, thrown'], grain: ['The pigeons', 'a fistful of grain'] };

export class Trade {
  constructor(o) { Object.assign(this, o); this.r = rng((Date.now() >> 3) & 0xffffff); this.t = 0; this.zone = null; this.dwell = 0; this.p = 0; this.a = 0; this.out = 0; this.q = []; this.qg = 1.2; this.pk = 0; this.ct = 9; this.vis = null; this.phase = ''; this.build(); }
  // ---- the market of the day
  newDay() {
    const s = this.s, r = this.r; s.lv = s.lv || {}; s.streak = s.streak || 0; const G = r.shuffle(Object.keys(PRICE)), m = {}; if (s.day === 1) { const i = G.findIndex(g => PRICE[g] <= 5); [G[0], G[i]] = [G[i], G[0]]; }
    G.forEach((g, k) => { const L = s.lv[g] === undefined ? r.f(.85, 1.2) : s.lv[g]; let f = k < 3 ? r.f(1.4, 2.25) : k < 5 ? r.f(.93, 1.12) : r.f(.5, .78); if (L < .75) f *= 1.18; if (L > 1.4) f *= .85; m[g] = { L, f }; }); s.m = m; s.right = s.wrong = 0; s.gain = 0; s.spoke = {}; this.used = {}; s.shelf = s.shelf || []; s.till = s.till || 0; s.notes = s.notes || [];
    this.mood = s.mood = {}; for (const b in BUYERS) this.mood[b] = r.f(.92, 1.16) * (1 + Math.min(.16, Math.max(0, s.rep || 0) * .02)); this.fresh(); s.open = s.purse;
    // one promise a day: somebody needs something, and by when
    const C = []; for (const b in BUYERS) for (const g of BUYERS[b].wants) if (PRICE[g] * m[g].L * 2.1 <= s.purse) C.push([b, g]); s.order = null; if (C.length) { const [b, g] = r.pick(C); s.order = { b, g, n: Math.max(2, Math.min(2 + (s.stage > 1 ? 1 : 0), Math.floor(s.purse / (PRICE[g] * m[g].L * 1.1)))), got: 0, by: 14 }; }
    const O = s.order, Q = this.q = [`${cap(num(Math.round(s.purse)))} rupees, and the whole ${this.night ? 'night' : 'morning'}.`]; if (s.day <= 2) Q.push(...RULES); if (O) Q.push(`${WHOM[O.b][0]} wants ${num(O.n)} ${UNIT[O.g]} before ${this.noon()}. ${WHOM[O.b][1]}`); if (s.stage < 4) Q.push(`${cap(rs(Math.max(1, Math.ceil(this.grow[s.stage] - this.net()))))} more, and the shop has ${HOUSE[s.stage]}.`); this.qg = 1.6; return m;
  }
  fresh() { for (const z of this.Z) { z.sold = z.got = z.hn = 0; z.hag = 1; z.q = 0; z.was = 0; } this.zone = null; this.phase = ''; if (this.vis) this.sendOff(true); this.ct = 9; }
  // the page was closed in the middle of a day: everything is where it was
  pack() { this.s.z = this.Z.map(z => [z.sold, z.got, z.hn, +z.hag.toFixed(3), z.hn ? z.q : 0, z.item || 0]); }
  resume() { const s = this.s; this.used = {}; this.mood = s.mood; this.fresh(); (s.z || []).forEach((a, i) => { const z = this.Z[i]; if (z) [z.sold, z.got, z.hn, z.hag, z.q, z.item] = a; }); s.shelf = s.shelf || []; s.notes = s.notes || []; s.till = s.till || 0; const O = s.order; this.q = [`Where was I? ${cap(rs(Math.floor(s.purse)))} in the purse.`]; if (O) this.q.push(`${WHOM[O.b][0]} is waiting for ${num(O.n - O.got)} ${UNIT[O.g]}.`); }
  noon() { return this.night ? 'midnight' : 'noon'; }
  endDay() { const s = this.s; s.purse += s.till; s.till = 0; s.notes = []; for (const g in s.m) s.lv[g] = Math.pow(s.m[g].L * s.m[g].f, .45); }
  price(g) { const m = this.s.m[g]; return PRICE[g] * m.L * lerp(1, m.f, smooth(9.6, 14.6, this.hour)); }
  net() { const s = this.s; let n = s.purse + (s.till || 0); for (const l of s.load.concat(s.shelf || [])) n += PRICE[l.g]; return n; }
  cap() { return CAP[this.s.stage]; }
  shelfCap() { return SHELF[this.s.stage]; }
  // ---- places where standing still means something
  build() {
    const w = this.w, Z = this.Z = [], at = (id, x, z) => w.loc(w.shops[id], x, z);
    for (const id in SELL) { const p = at(id, 0, 2.45); Z.push({ k: 'buy', g: SELL[id], id, x: p.x, z: p.z, R: 1.6, who: this.L.keepers[id] }); }
    for (const b in BUYERS) { const B = BUYERS[b], a = this.L.buyers[b], p = at(B.at, B.keeper ? 0 : B.x, B.keeper ? 2.5 : 3.05); Z.push({ k: 'sell', b, wants: B.wants, x: p.x, z: p.z, R: 1.6, who: a }); }
    const q = (k, id, x = 0, z = 2.5, o = {}) => { const p = at(id, x, z); Z.push({ k, id, x: p.x, z: p.z, R: 1.3, who: this.L.keepers[id], calm: 1, ...o }); };
    q('chai', 'chai'); q('parrot', 'parrot'); q('photo', 'photo', 0, 2.6); q('record', 'gramo', 1.3); q('kite', 'kites'); q('petals', 'flower', -1.9); q('scent', 'attar', 1.9, 2.4, { R: .1 }); q('tout', 'broker', 0, 2.5, { R: 1.8 }); q('grain', 'grain', 0, 2.5); q('home', 'you', -.2, 2.7, { R: 1.55, calm: 0 }); q('shut', 'you', 2.9, 2.7, { R: 1.05 }); Z.push({ k: 'cat', calm: 1, R: 1.15, who: this.L.cat }); this.home = Z.find(z => z.k === 'home'); for (const z of Z) { z.sold = z.got = z.hn = 0; z.hag = 1; }
  }
  open(z) { // is there anything to be done here just now?
    const u = this.used; switch (z.k) { case 'buy': case 'sell': case 'home': return true; case 'chai': return (u.chai || 0) < 2; case 'parrot': return !u.parrot; case 'photo': return (u.photo || 0) < 3; case 'record': case 'kite': case 'petals': case 'grain': return !((u[z.k] || 0) > this.t); case 'cat': return this.L.cat.follow <= 0; case 'shut': return this.hour > 7.9; default: return false; }
  }
  // the best of what you carry for them; or, once you have begun with one thing, another of the same
  best(z, g) { let q = null; const O = this.s.order, L = this.s.load; for (let i = L.length - 1; i >= 0; i--) { const l = L[i]; if (!z.wants.includes(l.g) && !(O && O.b === z.b && O.g === l.g) || (g && l.g !== g)) continue; if (O && O.b === z.b && O.g === l.g) return l; if (!q || this.price(l.g) / PRICE[l.g] > this.price(q.g) / PRICE[q.g] + 1e-6) q = l; } return q; }
  // what they are asking, or offering, right now. Each one you take makes the next dearer; each one you bring makes the next worth less.
  quote(z, l) {
    const s = this.s; if (z.k === 'buy') return coin(this.price(z.g) * (1 + .08 * z.sold) * z.hag); if (!l) return 0; if (z.k === 'home') return coin(this.price(l.g) * this.vis.m * z.hag); const O = s.order; let v = this.price(l.g) * this.mood[z.b] * (1 - .06 * Math.min(5, z.got)) * z.hag; this.kindly = false;
    if (O && O.b === z.b && O.g === l.g) v = Math.max(v * 1.5, l.c * 1.4); else if (s.streak >= 3 && v < l.c * 1.15) { v = l.c * 1.5; this.kindly = true; } return coin(v);
  }
  // a price that has been argued over stands until it is taken
  asked(z, l) { return z.hn && z.q && (z.k === 'buy' || (l && z.item === l.g)) ? z.q : this.quote(z, l); }
  tell(z, text, who = z.who) { return this.T.say('trade', who, text, { prio: 3, tint: z.k === 'buy' ? 0 : 1 }); }
  // ---- what you can see from up the street: a whole circle sells, a broken circle buys, and the words beside it say so
  marks() {
    const s = this.s, O = s.order, T = this.G, P = this.P, full = s.load.length + this.out >= this.cap(), t = this.t, C = now.lamp > .5 ? CHALK : INK, k = now.lamp > .5 ? 1 : 0; T.begin();
    for (const z of this.Z) {
      const dz = Math.abs(z.z - P.z); if (dz > 60 || !z.who || (z.who.hidden && z.k !== 'home')) continue; const on = z === this.zone, a = z.who, key = z.k + (z.b || z.id || ''), low = z.z + (on ? 1.75 : 1.55);
      if (z.k === 'buy') {
        const pr = this.asked(z), ok = !full && s.purse >= pr, was = z.was > pr ? `, was ${half(z.was)}` : ''; if (!on) { this.fx.mark(z.x, z.z, 1.45, C.sell, 0); if (ok) this.fx.good(z.g, z.x, 1.05 + Math.sin(t * 1.5 + z.z) * .07, z.z, t * .6, 1.6); if (dz < 34) T.put(key, z.x, low, `Selling ${NAMES[z.g]}`, rup(pr) + was, '', { al: ok ? 1 : .6 }); continue; }
        const last = s.last && s.last[z.g]; if (this.phase === 'done') T.put(key, z.x, low, `Bought ${NAMES[z.g]}`, rup(this.did), `You have ${half(s.purse)} left`, { big: 1 }); else T.put(key, z.x, low, z.sold && this.n ? `Selling another ${NAMES[z.g]}` : `Selling ${NAMES[z.g]}`, rup(z.q || pr) + was, full ? 'Your porter can carry no more' : s.purse < (z.q || pr) ? `You have only ${half(s.purse)}` : `You have ${half(s.purse)}${last ? `. Last time you paid ${half(last)}` : ''}`, { big: 1 }); continue;
      }
      if (z.k === 'sell') {
        const due = O && O.b === z.b, l = on && this.item ? this.best(z, this.item) : this.best(z), tone = due ? 'due' : 'buy'; if (!on) {
          this.fx.mark(z.x, z.z, 1.45, due ? C.due : C.buy, 1); const W = due && !z.wants.includes(O.g) ? [O.g, ...z.wants] : z.wants, y = (a.y || 0) + (a.rig === 'sit' ? 2.0 : 2.75) * (a.scale || 1); W.forEach((g, i) => { if (s.load.some(q => q.g === g)) this.fx.good(g, a.x + (i - (W.length - 1) / 2) * .7, y + Math.sin(t * 1.5 + i) * .06, a.z, t * .6 + i, 1.5); });
          if (dz < 34) { const v = l && this.asked(z, l); if (due && !(l && l.g === O.g)) T.put(key, z.x, low, 'You promised them', `${num(O.n - O.got)} ${UNIT[O.g]}`, `before ${this.noon()}`, { tone }); else if (l) T.put(key, z.x, low, `Buying ${NAMES[l.g]}`, rup(v) + (z.was && z.was < v ? `, was ${half(z.was)}` : ''), 'you have some', { tone }); else T.put(key, z.x, low, 'Buying', W.map(g => NAMES[g]).join(', '), '', { tone, al: .85 }); } continue;
        }
        if (this.phase === 'done') T.put(key, z.x, low, `Sold your ${NAMES[this.item]}`, rup(this.did), this.stand(this.did, this.cost1, 1), { tone, big: 1 }); else if (this.phase === 'end') { const n = this.best(z); T.put(key, z.x, low, n ? `Also buying ${NAMES[n.g]}` : 'Nothing more to sell them', n ? rup(this.quote(z, n)) : `You have ${half(s.purse)}`, n ? 'Step off and back to sell it' : '', { tone, big: 1 }); }
        else if (l) T.put(key, z.x, low, `Buying your ${NAMES[l.g]}`, rup(z.q || this.asked(z, l)) + (z.was && z.was < z.q ? `, was ${half(z.was)}` : ''), this.stand(z.q || this.asked(z, l), l.c), { tone, big: 1 }); else T.put(key, z.x, low, 'Buying', z.wants.map(g => NAMES[g]).join(', '), 'You have none to sell', { tone, big: 1 }); continue;
      }
      if (z.k === 'home') {
        const n = s.shelf.length, V = this.vis && this.vis.st === 'wait' ? this.vis : null; if (!on) { this.fx.mark(z.x, z.z, 1.4, C.home, 0); if (dz < 40) T.put(key, z.x, low, 'Your shop', V ? `a customer, for your ${NAMES[V.l.g]}` : s.till ? `${rup(s.till)} waiting for you` : n ? `${n} on the shelf` : s.load.length ? 'set your goods down here' : 'nothing on the shelf', '', { tone: 'home' }); continue; }
        const H = this.hs || ''; if (H === 'till') T.put(key, z.x, low, 'Sold while you were out', rup(this.did), this.sold1, { tone: 'home', big: 1 }); else if (H === 'done') T.put(key, z.x, low, `Sold your ${NAMES[this.item]}`, rup(this.did), this.stand(this.did, this.cost1, 1), { tone: 'home', big: 1 }); else if (H === 'deal' && V) T.put(key, z.x, low, `Buying your ${NAMES[V.l.g]}`, rup(z.q) + (z.was && z.was < z.q ? `, was ${half(z.was)}` : ''), this.stand(z.q, V.l.c), { tone: 'home', big: 1 }); else if (H === 'set') T.put(key, z.x, low, 'Your shop', `setting down ${NAMES[this.item]}`, `${n} of ${this.shelfCap()} on the shelf`, { tone: 'home', big: 1 });
        else T.put(key, z.x, low, 'Your shop', n ? `${n} of ${this.shelfCap()} on the shelf` : 'nothing on the shelf', n ? this.vis ? 'Somebody is coming' : 'Wait for a customer, or let the clerk sell' : 'Buy something, and set it down here', { tone: 'home', big: 1 }); continue;
      }
      if (!this.open(z)) continue; if (z.k === 'shut') { if (dz < 11) { this.fx.mark(z.x, z.z, 1.0, C.calm, 0); T.put(key, z.x, z.z + 1.1, 'Close the shop', 'and end the day', '', { tone: 'calm', al: on ? 1 : .8 }); } continue; } const N = LITTLE[z.k]; if (N && dz < 15) { this.fx.mark(z.x, z.z, 1.05, C.calm, 0); if (dz < 9) T.put(key, z.x, z.z + 1.15, N[0], N[1], '', { tone: 'calm', al: .9 }); }
    }
  }
  stand(v, c, past) { const d = Math.round((v - c) * 2) / 2; return `You paid ${half(c)}. ` + (d > 0 ? `You ${past ? 'made' : 'make'} ${half(d)}` : d < 0 ? `You ${past ? 'lost' : 'lose'} ${half(-d)}` : 'You come out even'); }
  speak(z, key, lines, o) { return this.T.say('trade', z.who, this.line(key + (z.g || z.b || z.id || ''), lines), { prio: 3, ...o }); }
  update(dt, P, hour, busy) {
    this.t += dt; this.hour = hour; const c = this.L.cat; for (const z of this.Z) if (z.k === 'cat') { z.x = c.x; z.z = c.z; }
    let q = null, bd = 9; if (!busy) for (const z of this.Z) { const d = Math.hypot(P.x - z.x, P.z - z.z); if (d < z.R * (z === this.zone ? 1.18 : 1) && d / z.R < bd && !(z.who && z.who.hidden && z.k !== 'home')) { bd = d / z.R; q = z; } }
    if (q !== this.zone) { this.leave(); this.zone = q; this.dwell = 0; this.p = 0; this.pk = 0; this.n = 0; this.pitched = false; this.sum = 0; this.cost = 0; this.hold = 0; this.phase = 'offer'; this.item = null; this.hs = ''; if (q && q.k === 'home') this.arrive(q); }
    this.pk = Math.max(this.p, this.pk - dt * .3);
    const O = this.s.order; if (O && hour > O.by && !busy) { this.s.order = null; this.s.rep = Math.max(0, (this.s.rep || 0) - 1); this.q.push('Too late now. Somebody else has taken it there.'); }
    if (!busy) { this.counter(dt, P); this.marks(); if (this.q.length && this.ready() && !(q && this.dwell > .2) && !this.T.busy(2) && !(this.chatting && this.chatting()) && (this.qg -= dt) < 0) { this.T.say('you', P, this.q.shift(), { cls: 'mind', prio: 2 }); this.qg = .7; } } else this.G.begin();
    const still = P.walk < .22; this.flash = Math.max(0, (this.flash || 0) - dt * 1.5); let show = 0; if (q) { this.dwell = still ? this.dwell + dt : Math.max(0, this.dwell - dt * 3); if (still || this.dwell > .1) show = this.act(q, dt, P, still); if (q.who && q.who.home !== undefined && this.dwell > .2) q.who.say = this.T.has('trade') ? 1 : 0; }
    this.a = damp(this.a, show, 9, dt); const z = this.zone || this.last; if (z) { this.last = z; const tone = z.k === 'buy' ? 'sell' : z.k === 'sell' ? O && O.b === z.b ? 'due' : 'buy' : z.k === 'home' ? 'home' : 'calm', A = (now.lamp > .5 ? CHALK : INK)[tone]; this.fx.setRing(z.k === 'cat' ? c.x : z.x, z.k === 'cat' ? c.z : z.z, this.p, this.a, A, A); this.fx.rm.uniforms.f.value = this.flash; }
    this.doing = !!q && !z.calm && this.active; return this.doing;
  }
  // walking away is how you bargain
  bargain(z) {
    const s = this.s, V = z.k === 'home' ? this.vis : null, l = V ? V.l : z.k === 'sell' && this.best(z, this.item); if (this.n || this.pk < .2 || z.hn >= 2 || !z.q || (z.k !== 'buy' && !l) || (z.k === 'home' && (!V || this.hs !== 'deal'))) return; const buy = z.k === 'buy', win = this.r() < (z.hn ? .45 : .75), who = V ? V.a : z.who;
    if (win) { const was = z.q; z.hn++; z.item = l ? l.g : 0; z.hag *= buy ? .85 : 1.15; z.q = this.quote(z, l); if (buy ? z.q >= was : z.q <= was) { z.q = coin(was + (buy ? -.5 : .5)); z.hag = z.hag * z.q / Math.max(.5, was); } z.was = z.q === was ? 0 : was; if (V) V.t = 26; this.T.say('call', who, this.r.pick(CALLBACK[buy ? 'buy' : 'sell']), { prio: 3, tint: 1 }); this.snd('haggle', z.x, z.z); }
    else { z.hn = 9; z.hag *= buy ? 1.08 : .93; z.was = 0; z.q = 0; this.T.say('call', who, this.r.pick(V ? PARTING : FIRM[buy ? 'buy' : 'sell']), { prio: 3, tint: 3 }); this.snd('low', z.x, z.z); if (V) this.sendOff(); }
  }
  leave() { const z = this.zone; this.active = false; if (!z) return; if (z.who && z.who.say) z.who.say = 0; this.T.hush('trade'); if (z.k === 'buy' || z.k === 'sell' || z.k === 'home') this.bargain(z); if (z.k === 'sell' && this.n) { const k = this.sum / Math.max(.01, this.cost), w = this.kind ? 'kind' : k > 1.45 ? 'great' : k > 1.02 ? 'good' : 'poor'; this.kind = false; this.T.say('you', this.P, this.r.pick(THOUGHT[w]), { cls: 'mind', prio: 2, dur: 4 }); } this.save(); }
  fill(dt, sec) { const b = this.p; this.p = Math.min(1, this.p + dt / sec); if (Math.floor(b * 6) !== Math.floor(this.p * 6)) { buzzRing(this.p); this.snd('tick'); } if (this.p >= 1) { this.p = 0; this.flash = 1; return true; } return false; }
  // a sale, wherever it is made: money in, and what it was worth to you
  paid(z, l, pr, a) {
    const s = this.s, fx = this.fx, P = this.P, r = this.r, won = pr > l.c * 1.02, k = pr / l.c; s.purse += pr; s.gain += pr - l.c; if (won) { s.right++; s.streak = 0; } else { s.wrong++; s.streak += .5; } this.n++; this.sum += pr; this.cost += l.c; this.did = pr; this.cost1 = l.c; fx.coins([a.x, (a.y || 0) + 1.1, a.z], () => [P.x, 1.0, P.z], won ? 6 + Math.min(14, Math.round((pr - l.c) * 2)) : 3); this.snd(won ? 'coins' : 'coin', P.x, P.z);
    if (won) { this.snd('chime', P.x, P.z); fx.burst(P.x, 1.1, P.z, k > 1.45 ? 40 : 18, undefined, k > 1.45 ? 4 : 2.8); this.glow = Math.max(this.glow || 0, k > 1.45 ? 1 : .5); } else { this.snd('low', P.x, P.z); for (let i = 0; i < 6; i++) fx.puff(P.x + r.f(-.4, .4), .3, P.z + r.f(-.4, .4), { c: [.5, .5, .62], al: .3, l: 1.6 }); } this.save();
  }
  act(z, dt, P, still) {
    const s = this.s, fx = this.fx, r = this.r; this.active = false; if (this.phase === 'done') { this.active = true; this.p = 0; if ((this.hold -= dt) > 0) return .3; this.phase = 'offer'; this.again = true; }
    if (z.k === 'buy') {
      const g = z.g, full = s.load.length + this.out >= this.cap(); if (!this.pitched) { this.pitched = true; z.q = this.asked(z); const k = this.price(g) / PRICE[g], m = k < .87 ? 0 : k > 1.22 ? 2 : 1; if (full) this.speak(z, 'full', FULL); else if (s.purse < z.q) this.tell(z, this.line('broke', BROKE)); else if (!z.hn) this.tell(z, this.line('pitch' + m + g, PITCH[g][m])); }
      if (this.again) { this.again = false; z.q = this.quote(z); if (full) this.T.say('you', P, 'He can carry no more.', { cls: 'mind', prio: 3 }); else this.tell(z, s.purse < z.q ? 'That is all of your money, I think.' : this.line('more', MORE)); }
      if (full || s.purse < z.q) { this.p = 0; this.active = this.T.has('trade'); return .25; } this.active = true; if (!still || this.dwell < .35) { this.p = Math.max(0, this.p - dt * 1.5); return .8; }
      if (this.fill(dt, THINK)) { const pr = z.q; s.purse -= pr; this.did = pr; (s.last = s.last || {})[g] = pr; z.was = 0; z.q = 0; this.n++; z.sold++; this.out++; const a = z.who, from = [z.x + (a.x - z.x) * .7, 1.0, z.z + (a.z - z.z) * .7]; this.snd('buy', a.x, a.z); fx.coins([P.x, 1.1, P.z], () => [a.x, a.y + .7, a.z], 3 + Math.min(5, Math.round(PRICE[g] / 3))); fx.toss(g, from, () => this.top(), .85, .12, () => { s.load.push({ g, c: pr }); this.out--; this.save(); }, 1.5); this.phase = 'done'; this.hold = SEEN; this.T.hush('trade'); } return 1;
    }
    if (z.k === 'sell') {
      const O = s.order; if (!this.pitched) { this.pitched = true; const l = this.best(z); if (!l) { this.phase = 'none'; this.speak(z, 'call', BUYERS[z.b].call); } else { this.item = l.g; z.q = this.asked(z, l); z.item = l.g; this.kind1 = this.kindly; const k = this.price(l.g) * this.mood[z.b] / PRICE[l.g], m = k < .92 ? 0 : k > 1.38 ? 2 : 1; this.tell(z, z.hn ? 'Well?' : O && O.b === z.b && O.g === l.g ? 'You have brought it.' : this.line('offer' + m, OFFER[m])); } }
      if (this.phase === 'none' || this.phase === 'end') { this.p = 0; this.active = this.T.has('trade'); return 0; } const l = this.best(z, this.item); if (this.again) { this.again = false; if (!l) { this.phase = 'end'; return 0; } z.q = this.quote(z, l); this.kind1 = this.kindly; this.tell(z, this.line('next', NEXT)); } if (!l) { this.phase = 'end'; return 0; }
      this.active = true; if (!still || this.dwell < .35) { this.p = Math.max(0, this.p - dt * 1.5); return .8; }
      if (this.fill(dt, THINK)) {
        const pr = z.q, mine = O && O.b === z.b && O.g === l.g, a = z.who, t = this.top(); if (this.kind1) { this.kind = true; s.streak = 0; } s.load.splice(s.load.lastIndexOf(l), 1); z.got++; z.was = 0; z.q = 0; fx.toss(l.g, t, () => [a.x, (a.y || 0) + .9, a.z], .7, 0, null, 1.2); this.paid(z, l, pr, a); this.phase = 'done'; this.hold = SEEN; this.T.hush('trade');
        if (mine && ++O.got >= O.n) { s.order = null; s.rep = (s.rep || 0) + 1; this.snd('grow', P.x, P.z); fx.burst(P.x, 1.6, P.z, 70, undefined, 4.4); this.glow = 1.2; this.tell(z, this.line('kept', KEPT)); this.q.push('A promise kept. They will all pay a little better for that.'); this.hold = 2.6; }
      } return 1;
    }
    if (z.k === 'home') return this.atHome(z, dt, still); if (z.k === 'shut') { if (!this.open(z)) return 0; if (!this.pitched && this.dwell > .3) { this.pitched = true; this.T.say('trade', z.who, this.line('mevening', MUNIM.evening), { prio: 3 }); } if (!still || this.dwell < .7) { this.p = Math.max(0, this.p - dt * 1.5); return .6; } if (this.fill(dt, 3.4)) this.close(); return 1; }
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
  spare() { const O = this.s.order; let k = O ? O.n - O.got : 0; const L = this.s.load; for (let i = 0; i < L.length; i++) { if (O && L[i].g === O.g && k > 0) { k--; continue; } return L[i]; } return null; } // what is promised stays on the porter's head
  shelfAt(i) { const S = this.w.shelf || { x0: -.35, x1: 3.3, y: .47, z0: 1.75, z1: 1.32 }, n = 8, a = i % n, b = Math.floor(i / n); return this.w.loc(this.w.shops.you, lerp(S.x0, S.x1, a / (n - 1)), lerp(S.z0, S.z1, b)); }
  arrive(z) { const s = this.s; if (s.till > 0) { this.did = s.till; this.sold1 = s.notes.map(n => cap(NAMES[n])).slice(0, 4).join(', '); const a = z.who, P = this.P; s.purse += s.till; this.fx.coins([a.x, a.y + .8, a.z], () => [P.x, 1, P.z], Math.min(16, 4 + Math.round(s.till / 2))); this.snd('coins', P.x, P.z); this.hs = 'till'; this.hold = 2.8; this.pitched = true; this.T.say('trade', a, this.gfmt(this.line('sold', SOLD), s.notes[s.notes.length - 1] || 'tea'), { prio: 3 }); s.till = 0; s.notes = []; this.save(); } }
  atHome(z, dt, still) {
    const s = this.s, P = this.P, V = this.vis && this.vis.st === 'wait' ? this.vis : null; if (this.hs === 'till' || this.hs === 'done') { this.active = true; this.p = 0; if ((this.hold -= dt) > 0) return .25; this.hs = ''; }
    const l = this.spare(), room = s.shelf.length + (this.fly || 0) < this.shelfCap();
    if (V && (this.hs === 'deal' || !l || !room)) {
      if (this.hs !== 'deal') { this.hs = 'deal'; this.p = 0; z.item = V.l.g; z.q = z.hn && z.q ? z.q : this.quote(z, V.l); } this.active = true; if (!still || this.dwell < .5) { this.p = Math.max(0, this.p - dt * 1.5); return .8; } V.t = Math.max(V.t, 4);
      if (this.fill(dt, THINK)) { const q = V.l, i = s.shelf.indexOf(q), f = this.shelfAt(i); s.shelf.splice(i, 1); this.item = q.g; this.fx.toss(q.g, [f.x, .9, f.z], () => [V.a.x, 1.1, V.a.z], .6, 0, null, .9); this.paid(z, q, z.q, V.a); this.n = 0; this.pk = 0; this.hs = 'done'; this.hold = SEEN + .5; this.T.say('call', V.a, this.line('thanks', THANKS), { prio: 3, tint: 1 }); this.sendOff(); } return 1;
    }
    if (this.hs === 'deal') this.hs = '';
    if (l && room) { this.active = true; this.hs = 'set'; this.item = l.g; if (!still || this.dwell < .6) { this.p = 0; return .5; } this.p += dt / .8; if (this.p >= 1) { this.p = 0; s.load.splice(s.load.indexOf(l), 1); this.fly = (this.fly || 0) + 1; const i = s.shelf.length + this.fly - 1, f = this.shelfAt(i); this.fx.toss(l.g, this.top(), [f.x, .75, f.z], .55, 0, () => { this.fly--; s.shelf.push({ ...l, d: s.day }); this.save(); }, .9); this.snd('buy', z.x, z.z); this.ct = Math.min(this.ct, 7); } return .8; }
    this.hs = ''; this.p = 0; if (!this.pitched && this.dwell > .4) { this.pitched = true; const n = this.net(), k = !s.spoke.home ? (s.spoke.home = 1, 'morning') : n < 26 ? 'poor' : n < 90 ? 'some' : n < 260 ? 'rich' : 'vast'; this.T.say('trade', z.who, this.line('m' + k, MUNIM[k]), { prio: 3 }); } this.active = this.T.has('trade'); return .3;
  }
  // people who come to buy at your counter
  counter(dt, P) {
    const s = this.s, Y = this.home, D = Math.hypot(P.x - Y.x, P.z - Y.z), near = D < 16; if (Math.abs(P.z - Y.z) < 46) s.shelf.forEach((l, i) => { const f = this.shelfAt(i), S = this.w.shelf || { y: .47 }; this.fx.good(l.g, f.x, S.y + .16, f.z, i * 1.3 + this.w.shops.you.yaw, 1.15); });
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
  gfmt(t, g) { return t.replace(/\{g\}/g, NAMES[g]).replace(/\{G\}/g, cap(NAMES[g])); }
  tip(truth) { const m = this.s.m, G = Object.keys(m).filter(g => Math.abs(m[g].f - 1) > .15 && PRICE[g] < Math.max(9, this.s.purse * 1.2)), g = this.r.pick(G), up = m[g].f > 1; return [g, this.r() < truth ? up : !up]; }
}
const c_x = t => t.L.cat.x, c_z = t => t.L.cat.z;
