'use strict';
// Sunreef sound: a small WebAudio synth (steel pan, marimba, plucked guitar, bass, hand
// percussion, pads), a lookahead step sequencer for the songs in music.js, and sound effects.

const Sound = (() => {
  let ctx = null, comp, master, musicBus, fader, sfxBus, rev;
  const st = { musicOn: true, sfxOn: true };
  const bufs = new Map();
  const ch = {};
  let noise = null;

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---------------------------------------------------------------- setup
  function init() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { ctx = null; return false; } }
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 3.2;
    comp.attack.value = 0.004; comp.release.value = 0.22;
    master = ctx.createGain(); master.gain.value = 0.9;
    comp.connect(master); master.connect(ctx.destination);

    rev = ctx.createConvolver(); rev.buffer = impulse(2.6, 2.6);
    const revOut = ctx.createGain(); revOut.gain.value = 0.9;
    rev.connect(revOut); revOut.connect(comp);

    musicBus = ctx.createGain(); musicBus.gain.value = st.musicOn ? 0.82 : 0;
    musicBus.connect(comp);
    const mSend = ctx.createGain(); mSend.gain.value = 0.24; musicBus.connect(mSend); mSend.connect(rev);
    fader = ctx.createGain(); fader.gain.value = 1; fader.connect(musicBus);

    sfxBus = ctx.createGain(); sfxBus.gain.value = st.sfxOn ? 0.85 : 0;
    sfxBus.connect(comp);
    const sSend = ctx.createGain(); sSend.gain.value = 0.18; sfxBus.connect(sSend); sSend.connect(rev);

    const defs = {
      lead: [0.34, 0.12], harm: [0.19, -0.28], mar: [0.2, -0.32], bass: [0.52, 0], pluck: [0.16, 0.36],
      pad: [0.06, 0], kick: [0.46, 0], conga: [0.22, -0.22], shaker: [0.085, 0.42], clave: [0.12, 0.26],
      snare: [0.15, 0.05], crash: [0.1, -0.1], bell: [0.12, 0.2],
    };
    for (const k in defs) {
      const g = ctx.createGain(); g.gain.value = defs[k][0];
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = defs[k][1]; g.connect(p); p.connect(fader); }
      else g.connect(fader);
      ch[k] = g;
    }
    // sfx versions of the melodic instruments, routed to the sfx bus
    ch.sfx = sfxBus;

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    setInterval(tick, 25);
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {});
    });
    return true;
  }

  function impulse(dur, decay) {
    const sr = ctx.sampleRate, n = Math.floor(dur * sr);
    const b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const x = (Math.random() * 2 - 1) * Math.pow(1 - t / dur, decay) * (t < 0.012 ? t / 0.012 : 1);
        lp += (x - lp) * (0.25 + 0.5 * (1 - t / dur)); // darker tail
        d[i] = lp;
      }
    }
    return b;
  }

  // ---------------------------------------------------------------- instruments (pre-rendered)
  function render(dur, fill) {
    const sr = ctx.sampleRate, n = Math.floor(dur * sr);
    const b = ctx.createBuffer(1, n, sr);
    const d = b.getChannelData(0);
    fill(d, sr, n);
    let pk = 0;
    for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
    if (pk > 0) { const k = 0.9 / pk; for (let i = 0; i < n; i++) d[i] *= k; }
    return b;
  }

  const INST = {
    pan(m) { // steel pan: bright partials, a small pitch sag and a metallic "ting"
      const f = mtof(m);
      const P = [[1, 1, 2.4], [2, 0.52, 3.8], [3, 0.17, 6], [4.03, 0.1, 9.5], [5.02, 0.04, 13]];
      return render(1.5, (d, sr, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const warp = t + (0.011 / 32) * (1 - Math.exp(-32 * t));
          let s = 0;
          for (const [r, a, k] of P) if (f * r < 15000) s += a * Math.sin(TAU * f * r * warp) * Math.exp(-k * t);
          s += 0.12 * Math.sin(TAU * f * 6.3 * t) * Math.exp(-70 * t);
          d[i] = s * (t < 0.003 ? t / 0.003 : 1);
        }
      });
    },
    mar(m) { // marimba: warm body + tuned 4th partial + mallet click
      const f = mtof(m);
      return render(1.0, (d, sr, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          let s = Math.sin(TAU * f * t) * Math.exp(-4.2 * t);
          s += 0.3 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-17 * t);
          s += 0.07 * Math.sin(TAU * f * 9.4 * t) * Math.exp(-45 * t);
          s += 0.05 * (Math.random() * 2 - 1) * Math.exp(-400 * t);
          d[i] = s * (t < 0.002 ? t / 0.002 : 1);
        }
      });
    },
    bass(m) { // round plucked bass with harmonics so it reads on small speakers
      const f = mtof(m);
      return render(1.3, (d, sr, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const ph = TAU * f * (t + (0.012 / 25) * (1 - Math.exp(-25 * t)));
          let s = Math.sin(ph) + 0.5 * Math.sin(2 * ph) * Math.exp(-5 * t) + 0.22 * Math.sin(3 * ph) * Math.exp(-8 * t) + 0.08 * Math.sin(4 * ph) * Math.exp(-12 * t);
          d[i] = s * Math.exp(-2.6 * t) * (t < 0.004 ? t / 0.004 : 1);
        }
      });
    },
    pluck(m) { // Karplus-Strong nylon pluck
      const f = mtof(m);
      return render(0.9, (d, sr, n) => {
        const N = sr / f - 0.5;
        const L = Math.ceil(N) + 2;
        let prev = 0;
        for (let i = 0; i < n; i++) {
          if (i < L) { const x = Math.random() * 2 - 1; prev = prev * 0.55 + x * 0.45; d[i] = prev; continue; }
          const p = i - N, i0 = Math.floor(p), fr = p - i0;
          const a = d[i0] * (1 - fr) + d[i0 + 1 < i ? i0 + 1 : i0] * fr;
          const b = d[i0 - 1] * (1 - fr) + d[i0] * fr;
          d[i] = 0.5 * (a + b) * 0.993;
        }
        for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / (sr * 0.002)) * Math.exp(-2.2 * i / sr);
      });
    },
    bell(m) {
      const f = mtof(m);
      const P = [[1, 1, 1.6], [2.76, 0.45, 2.6], [5.4, 0.22, 4.2], [8.93, 0.1, 6]];
      return render(2.0, (d, sr, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / sr; let s = 0;
          for (const [r, a, k] of P) if (f * r < 16000) s += a * Math.sin(TAU * f * r * t) * Math.exp(-k * t);
          d[i] = s * (t < 0.002 ? t / 0.002 : 1);
        }
      });
    },
    kick() {
      return render(0.4, (d, sr, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          const ph = TAU * (48 * t + (95 / 26) * (1 - Math.exp(-26 * t)));
          d[i] = Math.sin(ph) * Math.exp(-8 * t) * (t < 0.002 ? t / 0.002 : 1) + 0.1 * (Math.random() * 2 - 1) * Math.exp(-300 * t);
        }
      });
    },
    congaHi() { return conga(345); },
    congaLo() { return conga(228); },
    shaker() {
      return render(0.14, (d, sr, n) => {
        let p = 0, p2 = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, x = Math.random() * 2 - 1;
          const hp = x - p; p = x; p2 += (hp - p2) * 0.6;
          const env = t < 0.014 ? t / 0.014 : Math.exp(-(t - 0.014) * 42);
          d[i] = p2 * env;
        }
      });
    },
    clave() {
      return render(0.16, (d, sr, n) => {
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          d[i] = (Math.sin(TAU * 2450 * t) + 0.35 * Math.sin(TAU * 1650 * t)) * Math.exp(-48 * t);
        }
      });
    },
    snare() {
      return render(0.26, (d, sr, n) => {
        let p = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, x = Math.random() * 2 - 1;
          const hp = x - p; p = x;
          d[i] = 0.45 * Math.sin(TAU * 196 * t) * Math.exp(-22 * t) + 0.6 * hp * Math.exp(-20 * t);
        }
      });
    },
    clap() {
      return render(0.3, (d, sr, n) => {
        let p = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, x = Math.random() * 2 - 1;
          const hp = x - p; p = x;
          let env = 0;
          for (const o of [0, 0.011, 0.022]) if (t >= o) env = Math.max(env, Math.exp(-(t - o) * (o < 0.02 ? 140 : 18)));
          d[i] = hp * env;
        }
      });
    },
    crash() {
      return render(2.0, (d, sr, n) => {
        let p = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, x = Math.random() * 2 - 1;
          const hp = x - p; p = x;
          let s = hp * 0.8;
          s += 0.15 * Math.sin(TAU * 3120 * t) * Math.sin(TAU * 4510 * t);
          d[i] = s * Math.exp(-2.4 * t) * (t < 0.003 ? t / 0.003 : 1);
        }
      });
    },
  };
  function conga(f) {
    return render(0.3, (d, sr, n) => {
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const ph = TAU * f * (t + (0.3 / 38) * (1 - Math.exp(-38 * t)));
        d[i] = Math.sin(ph) * Math.exp(-13 * t) + 0.25 * (Math.random() * 2 - 1) * Math.exp(-140 * t);
      }
    });
  }
  function buf(kind, m = 0) {
    const key = kind + ':' + m;
    let b = bufs.get(key);
    if (!b) { b = INST[kind](m); bufs.set(key, b); }
    return b;
  }

  function playBuf(b, dest, when, vel, dur, rate = 1) {
    const s = ctx.createBufferSource();
    s.buffer = b;
    if (rate !== 1) s.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = vel;
    s.connect(g); g.connect(dest);
    if (dur != null && dur < b.duration) {
      g.gain.setValueAtTime(vel, when + dur);
      g.gain.exponentialRampToValueAtTime(0.0005, when + dur + 0.09);
      s.start(when); s.stop(when + dur + 0.1);
    } else s.start(when);
  }

  function pad(midis, when, dur, vel) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vel, when + 0.4);
    g.gain.setValueAtTime(vel, when + Math.max(0.45, dur - 0.1));
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.5);
    f.connect(g); g.connect(ch.pad);
    for (const m of midis) for (const det of [-8, 8]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.value = mtof(m); o.detune.value = det;
      o.connect(f); o.start(when); o.stop(when + dur + 0.6);
    }
  }

  // ---------------------------------------------------------------- song compiler
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus: [0, 5, 7], dim: [0, 3, 6], '6': [0, 4, 7, 9], add9: [0, 4, 7, 14] };
  function noteMidi(tok) {
    const m = /^([a-g])(#|b)?(\d)$/.exec(tok);
    if (!m) throw new Error('bad note ' + tok);
    return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function parseChord(s) {
    const m = /^([A-G])(#|b)?(.*)$/.exec(s);
    if (!m) throw new Error('bad chord ' + s);
    const pc = (PC[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
    const iv = QUAL[m[3]];
    if (!iv) throw new Error('bad chord quality ' + s);
    return { pc, iv };
  }
  function parseBars(str) { // "C Am F G.C" -> [[{chord,at,len}],...]
    return str.trim().split(/\s+/).map(bar => {
      const parts = bar.split('.');
      const len = 16 / parts.length;
      return parts.map((p, i) => ({ c: parseChord(p), at: i * len, len }));
    });
  }
  const voicing = (c, lo) => c.iv.map(v => { let n = 60 + c.pc + v; while (n >= lo + 12) n -= 12; while (n < lo) n += 12; return n; }).sort((a, b) => a - b);
  const bassRoot = c => { let n = 36 + c.pc; if (n < 40) n += 12; return n; };

  const STYLE = {
    calypso: {
      swing: 0.06,
      bass: [[0, 'R', 3], [3, '5', 2], [6, 'R', 2], [8, '8', 3], [11, '5', 2], [14, 'A', 2]],
      pluck: [2, 6, 10, 14],
      mar: [[0, 0], [3, 1], [6, 2], [8, 3], [11, 2], [14, 1]],
      kick: 'x.......x.....x.', snare: '....x.......x...', conga: '..h.l.h..hl.h.l.', shaker: 'xxxxxxxxxxxxxxxx', clave: true,
    },
    soca: {
      swing: 0,
      bass: [[0, 'R', 2], [3, 'R', 1], [4, '5', 2], [6, 'R', 1], [8, 'R', 2], [11, 'R', 1], [12, '5', 2], [14, '8', 2]],
      pluck: [2, 6, 10, 14],
      mar: [[0, 0], [2, 1], [4, 2], [6, 3], [8, 2], [10, 1], [12, 2], [14, 3]],
      kick: 'x...x...x...x...', snare: '....x.......x...', clap: '....x.......x...', conga: 'h.lhh.l.h.lhh.ll', shaker: 'xxxxxxxxxxxxxxxx', clave: false,
    },
    reggae: {
      swing: 0.12,
      bass: [[0, 'R', 4], [6, '5', 2], [8, '8', 2], [10, '5', 2], [12, '3', 2], [14, 'A', 2]],
      pluck: [4, 12],
      mar: [[0, 0], [6, 2], [8, 3], [14, 1]],
      kick: '........x.......', snare: '........x.......', conga: '......h.....h.l.', shaker: 'x.x.x.x.x.x.x.x.', clave: false,
    },
    gentle: {
      swing: 0.1,
      bass: [[0, 'R', 6], [8, '5', 6]],
      pluck: [],
      mar: [[0, 0], [2, 1], [4, 2], [6, 3], [8, 2], [10, 1], [12, 2], [14, 1]],
      kick: '', snare: '', conga: '......h.......l.', shaker: 'x...x...x...x...', clave: false,
    },
    march: {
      swing: 0,
      bass: [[0, 'R', 2], [2, '8', 2], [4, 'R', 2], [6, '8', 2], [8, 'R', 2], [10, '8', 2], [12, '5', 2], [14, 'A', 2]],
      pluck: [2, 6, 10, 14],
      mar: [[0, 0], [2, 1], [4, 2], [6, 3], [8, 2], [10, 1], [12, 2], [14, 3]],
      kick: 'x...x...x...x...', snare: '....x.......x.xx', conga: 'h.h.l.h.h.h.l.hh', shaker: 'xxxxxxxxxxxxxxxx', clave: false,
    },
  };

  function compile(song) {
    const sty = STYLE[song.style];
    const ev = [];
    const add = (step, inst, m, dur, vel) => ev.push([step, inst, m, dur, vel]);
    // flatten form into bars
    const bars = [];
    song.form.forEach((tok, fi) => {
      const name = tok[0], mod = tok.slice(1);
      const sec = song.sections[name];
      const cb = parseBars(sec.ch);
      cb.forEach((chords, bi) => bars.push({ chords, sec, mod, bi, nb: cb.length, form: fi, first: bi === 0 }));
    });
    let loopStep = 0;
    bars.forEach((B, b) => {
      const s0 = b * 16;
      if (B.form === (song.loop || 0) && B.first && !loopStep) loopStep = s0;
      const next = bars[(b + 1) % bars.length].chords[0].c;
      const intro = B.mod === '-';
      const big = B.mod === '+';
      const last = B.bi === B.nb - 1;
      // ---- harmony section
      B.chords.forEach((seg, si) => {
        const c = seg.c;
        const nextRoot = si + 1 < B.chords.length ? B.chords[si + 1].c : next;
        const root = bassRoot(c);
        // bass: the pattern runs from the start of each chord (half-bar chords use its first half)
        for (const [at, deg, len] of sty.bass) {
          if (at >= seg.len) continue;
          const isLast = at + len >= seg.len;
          bassNote(seg.at + at, isLast && deg === 'A' ? 'A' : deg === 'A' ? '5' : deg, Math.min(len, seg.len - at));
        }
        function bassNote(at, deg, len) {
          let m = root;
          if (deg === '5') m = root + 7 - (root + 7 > 52 ? 12 : 0);
          else if (deg === '8') m = root + 12;
          else if (deg === '3') m = root + c.iv[1];
          else if (deg === 'A') {
            const nr = bassRoot(nextRoot);
            m = nr === root ? root + 7 - (root + 7 > 52 ? 12 : 0) : nr - 1;
          }
          add(s0 + at, 'bass', m, len, at % 8 === 0 ? 1 : 0.82);
        }
        // pluck stabs
        if (!intro || song.introPluck) for (const at of sty.pluck) if (at >= seg.at && at < seg.at + seg.len) {
          for (const m of voicing(c, 57)) add(s0 + at, 'pluck', m, 1, 0.8);
        }
        // marimba arpeggio
        const arp = voicing(c, 69);
        const tones = [arp[0], arp[1], arp[2], arp[0] + 12];
        const marPat = (big || intro || song.style === 'gentle') ? sty.mar : sty.mar.filter((_, i) => i % 2 === 0);
        for (const [at, idx] of marPat) if (at >= seg.at && at < seg.at + seg.len) add(s0 + at, 'mar', tones[idx], 2, at % 4 === 0 ? 0.9 : 0.7);
        // pad
        if (!intro) add(s0 + seg.at, 'pad', voicing(c, 55), seg.len, 1);
      });
      // ---- drums
      const rowAdd = (pat, inst, v1, v2) => {
        for (let i = 0; i < pat.length; i++) {
          const k = pat[i];
          if (k === '.') continue;
          if (inst === 'conga') add(s0 + i, k === 'h' ? 'congaHi' : 'congaLo', 0, 0, i % 4 === 0 ? v1 : v2);
          else add(s0 + i, inst, 0, 0, i % 4 === 2 ? v1 : v2);
        }
      };
      rowAdd(sty.shaker, 'shaker', 1, 0.6);
      if (!intro || song.introDrums) {
        rowAdd(sty.kick, 'kick', 1, 1);
        rowAdd(sty.snare, 'snare', 1, 0.8);
        if (sty.clap) rowAdd(sty.clap, 'clap', 0.9, 0.9);
      }
      if (last) rowAdd('h.l.h.l.hhllhhll', 'conga', 1, 0.8);
      else rowAdd(sty.conga, 'conga', 1, 0.8);
      if (sty.clave && (b % 2 === 0)) for (const at of [0, 6, 12]) add(s0 + at, 'clave', 0, 0, 1);
      if (sty.clave && (b % 2 === 1)) for (const at of [4, 8]) add(s0 + at, 'clave', 0, 0, 1);
      if (B.first && !intro && B.form > 0) add(s0, 'crash', 0, 0, 0.8);
    });
    // ---- melody
    let barCursor = 0;
    song.form.forEach(tok => {
      const name = tok[0], mod = tok.slice(1);
      const sec = song.sections[name];
      const nb = parseBars(sec.ch).length;
      const chordsAt = parseBars(sec.ch);
      if (mod !== '-' && sec.mel) {
        let step = barCursor * 16;
        const toks = sec.mel.trim().split(/\s+/).filter(t => t !== '|');
        for (const t of toks) {
          const [n, d] = t.split('.');
          const dur = +d;
          if (n !== 'r') {
            const m = noteMidi(n) + (song.melShift || 0);
            add(step, 'pan', m, dur, 1);
            if (dur >= 6) for (let k = 1; k < dur; k++) add(step + k, 'pan', m, 1, k % 2 ? 0.42 : 0.5); // steel pan roll
            if (mod === '+') {
              const rel = step - barCursor * 16;
              const bar = chordsAt[Math.min(nb - 1, Math.floor(rel / 16))];
              const seg = bar.find(s => rel % 16 >= s.at && rel % 16 < s.at + s.len) || bar[0];
              const cands = [];
              for (let o = -2; o <= 1; o++) for (const v of seg.c.iv) cands.push(60 + 12 * o + seg.c.pc + v);
              const h = cands.filter(x => x <= m - 3).sort((a, b) => b - a)[0];
              if (h) add(step, 'harm', h, dur, 0.9);
            }
          }
          step += dur;
        }
      }
      barCursor += nb;
    });
    ev.sort((a, b) => a[0] - b[0]);
    return { ev, total: bars.length * 16, loopStep, bpm: song.bpm, swing: song.swing ?? sty.swing, once: !!song.once };
  }

  // ---------------------------------------------------------------- sequencer
  let cur = null, curName = null, ptr = 0, step = 0, nextT = 0;
  const compiled = {};
  function getSong(name) {
    if (!compiled[name]) compiled[name] = SONGS[name].events ? compileRaw(SONGS[name]) : compile(SONGS[name]);
    return compiled[name];
  }
  function compileRaw(s) {
    const ev = s.events.map(e => e.slice()).sort((a, b) => a[0] - b[0]);
    return { ev, total: s.length, loopStep: 0, bpm: s.bpm, swing: 0, once: true };
  }
  function prewarm(song) {
    for (const e of song.ev) {
      const inst = e[1];
      if (inst === 'pan' || inst === 'harm') buf('pan', e[2]);
      else if (inst === 'mar') buf('mar', e[2]);
      else if (inst === 'bass') buf('bass', e[2]);
      else if (inst === 'pluck') buf('pluck', e[2]);
      else if (inst === 'bell') buf('bell', e[2]);
      else if (INST[inst]) buf(inst, 0);
    }
  }
  function music(name) {
    if (!ctx || name === curName) return;
    const now = ctx.currentTime;
    const had = !!cur;
    if (cur) {
      fader.gain.cancelScheduledValues(now);
      fader.gain.setValueAtTime(fader.gain.value, now);
      fader.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    }
    curName = name;
    if (!name) { cur = null; return; }
    const song = getSong(name);
    prewarm(song);
    cur = song; ptr = 0; step = 0;
    nextT = ctx.currentTime + (had ? 0.42 : 0.08);
    fader.gain.setValueAtTime(1, nextT - 0.02);
  }
  function stopMusic() { music(null); }
  function tick() {
    if (!ctx || !cur || ctx.state !== 'running') return;
    const horizon = ctx.currentTime + 0.22;
    const sd = 60 / cur.bpm / 4;
    while (nextT < horizon) {
      while (ptr < cur.ev.length && cur.ev[ptr][0] === step) { fire(cur.ev[ptr], nextT, sd); ptr++; }
      const sw = cur.swing * (step % 2 === 0 ? 1 : -1);
      nextT += sd * (1 + sw);
      step++;
      if (step >= cur.total) {
        if (cur.once) { cur = null; curName = null; return; }
        step = cur.loopStep;
        ptr = 0;
        while (ptr < cur.ev.length && cur.ev[ptr][0] < step) ptr++;
      }
    }
  }
  function fire(e, t, sd) {
    const [, inst, m, dur, vel0] = e;
    const vel = vel0 * (0.92 + Math.random() * 0.12);
    const d = dur * sd;
    switch (inst) {
      case 'pan': playBuf(buf('pan', m), ch.lead, t, vel, Math.max(d + 0.25, 0.35)); break;
      case 'harm': playBuf(buf('pan', m), ch.harm, t, vel, Math.max(d + 0.2, 0.3)); break;
      case 'mar': playBuf(buf('mar', m), ch.mar, t, vel); break;
      case 'bass': playBuf(buf('bass', m), ch.bass, t, vel, d * 0.92); break;
      case 'pluck': playBuf(buf('pluck', m), ch.pluck, t, vel, 0.16); break;
      case 'bell': playBuf(buf('bell', m), ch.bell, t, vel); break;
      case 'pad': pad(m, t, d, 0.5); break;
      case 'congaHi': case 'congaLo': playBuf(buf(inst), ch.conga, t, vel); break;
      case 'clap': playBuf(buf('clap'), ch.snare, t, vel * 0.8); break;
      default: if (INST[inst]) playBuf(buf(inst), ch[inst], t, vel);
    }
  }
  // duck the music under a jingle
  function duck(amount, time) {
    if (!ctx) return;
    const now = ctx.currentTime;
    fader.gain.cancelScheduledValues(now);
    fader.gain.setValueAtTime(fader.gain.value, now);
    fader.gain.linearRampToValueAtTime(amount, now + 0.06);
    fader.gain.setValueAtTime(amount, now + time);
    fader.gain.linearRampToValueAtTime(1, now + time + 0.6);
  }
  // one-shot jingle on the sfx bus, independent of the song
  function jingle(name) {
    if (!ctx || !st.sfxOn) return;
    const j = getSong(name);
    prewarm(j);
    const sd = 60 / j.bpm / 4, t0 = ctx.currentTime + 0.03;
    for (const e of j.ev) {
      const t = t0 + e[0] * sd, inst = e[1], vel = e[4], d = e[3] * sd;
      if (inst === 'pan') playBuf(buf('pan', e[2]), sfxBus, t, 0.42 * vel, Math.max(d + 0.3, 0.4));
      else if (inst === 'mar') playBuf(buf('mar', e[2]), sfxBus, t, 0.26 * vel);
      else if (inst === 'bell') playBuf(buf('bell', e[2]), sfxBus, t, 0.16 * vel);
      else if (inst === 'bass') playBuf(buf('bass', e[2]), sfxBus, t, 0.5 * vel, d);
      else if (inst === 'crash') playBuf(buf('crash'), sfxBus, t, 0.14 * vel);
      else if (inst === 'congaHi' || inst === 'congaLo') playBuf(buf(inst), sfxBus, t, 0.3 * vel);
      else if (inst === 'kick') playBuf(buf('kick'), sfxBus, t, 0.45 * vel);
    }
    return j.total * sd;
  }

  // ---------------------------------------------------------------- sound effects
  function osc(type, f0, f1, dur, vol, when, dest = sfxBus, curve = 'exp') {
    const o = ctx.createOscillator(); o.type = type;
    const g = ctx.createGain();
    o.frequency.setValueAtTime(f0, when);
    if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), when + dur);
    else o.frequency.linearRampToValueAtTime(f1, when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, when + dur);
    o.connect(g); g.connect(dest);
    o.start(when); o.stop(when + dur + 0.02);
    return o;
  }
  function nz(dur, vol, type, f0, f1, when, q = 1) {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, when);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(vol, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0005, when + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus);
    s.start(when, Math.random() * 0.5); s.stop(when + dur + 0.02);
  }
  const bubble = (f, vol, when) => osc('sine', f, f * 2.4, 0.07, vol, when);
  const PENTA = [0, 2, 4, 7, 9];

  function play(name, arg = 0) {
    if (!ctx || !st.sfxOn || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.005;
    switch (name) {
      case 'jump': osc('sine', 260, 640, 0.16, 0.22, t); bubble(700, 0.08, t + 0.05); break;
      case 'stroke': bubble(420 + Math.random() * 80, 0.16, t); bubble(640 + Math.random() * 120, 0.12, t + 0.05); nz(0.18, 0.06, 'lowpass', 1400, 500, t); break;
      case 'land': osc('sine', 150, 70, 0.1, 0.16, t); nz(0.12, 0.05, 'lowpass', 900, 300, t); break;
      case 'gem': {
        const i = arg % 10;
        const m = 84 + PENTA[i % 5] + 12 * Math.floor(i / 5);
        playBuf(buf('pan', m), sfxBus, t, 0.34);
        playBuf(buf('bell', m + 12), sfxBus, t + 0.02, 0.05);
        break;
      }
      case 'star': jingle('star'); duck(0.25, 1.2); break;
      case 'heart': jingle('heart'); break;
      case 'check': jingle('check'); duck(0.4, 0.9); break;
      case 'stomp': osc('sine', 720, 180, 0.16, 0.24, t); nz(0.08, 0.12, 'bandpass', 2400, 800, t, 2); for (let i = 0; i < 4; i++) bubble(500 + Math.random() * 700, 0.07, t + 0.05 + i * 0.03); break;
      case 'bounce': {
        const o = osc('sine', 200, 560, 0.32, 0.24, t, sfxBus, 'lin');
        const lfo = ctx.createOscillator(), lg = ctx.createGain();
        lfo.frequency.value = 22; lg.gain.value = 40; lfo.connect(lg); lg.connect(o.frequency);
        lfo.start(t); lfo.stop(t + 0.34);
        break;
      }
      case 'spin': nz(0.32, 0.12, 'bandpass', 700, 3200, t, 1.4); bubble(900, 0.05, t + 0.1); break;
      case 'hurt': osc('triangle', 620, 180, 0.38, 0.22, t); osc('sine', 300, 120, 0.3, 0.12, t + 0.05); break;
      case 'splash': nz(0.45, 0.18, 'lowpass', 3500, 400, t); for (let i = 0; i < 5; i++) bubble(600 + Math.random() * 900, 0.06, t + 0.04 + i * 0.05); break;
      case 'surface': nz(0.3, 0.12, 'highpass', 1200, 4000, t); break;
      case 'vent': for (let i = 0; i < 3; i++) bubble(300 + Math.random() * 500, 0.06, t + i * 0.04); break;
      case 'clam': osc('square', 300, 900, 0.08, 0.06, t); for (let i = 0; i < 5; i++) playBuf(buf('pan', 84 + PENTA[i]), sfxBus, t + 0.05 + i * 0.05, 0.18); break;
      case 'poof': for (let i = 0; i < 6; i++) bubble(400 + Math.random() * 900, 0.07, t + i * 0.025); break;
      case 'select': playBuf(buf('mar', 79), sfxBus, t, 0.3); break;
      case 'confirm': playBuf(buf('pan', 84), sfxBus, t, 0.3); playBuf(buf('pan', 91), sfxBus, t + 0.07, 0.3); break;
      case 'back': playBuf(buf('mar', 72), sfxBus, t, 0.3); break;
      case 'bump': osc('square', 180, 90, 0.08, 0.06, t); break;
      case 'boss': osc('sawtooth', 110, 60, 0.5, 0.14, t); nz(0.6, 0.16, 'lowpass', 900, 120, t); break;
      case 'bosshit': osc('sine', 500, 120, 0.4, 0.3, t); playBuf(buf('crash'), sfxBus, t, 0.12); break;
      case 'slam': osc('sine', 90, 40, 0.5, 0.36, t); nz(0.5, 0.2, 'lowpass', 600, 100, t); break;
      case 'pearl': playBuf(buf('bell', 96), sfxBus, t, 0.2); playBuf(buf('bell', 100), sfxBus, t + 0.1, 0.16); playBuf(buf('bell', 103), sfxBus, t + 0.2, 0.14); break;
    }
  }

  function setMusicOn(on) { st.musicOn = on; if (musicBus) musicBus.gain.setTargetAtTime(on ? 0.82 : 0, ctx.currentTime, 0.05); }
  function setSfxOn(on) { st.sfxOn = on; if (sfxBus) sfxBus.gain.setTargetAtTime(on ? 0.85 : 0, ctx.currentTime, 0.05); }
  function suspend() { if (ctx) ctx.suspend().catch(() => {}); }
  function resume() { if (ctx) ctx.resume().catch(() => {}); }

  return {
    init, music, stopMusic, play, jingle, duck, setMusicOn, setSfxOn, suspend, resume, tick,
    get ready() { return !!ctx && ctx.state === 'running'; },
    get musicOn() { return st.musicOn; }, get sfxOn() { return st.sfxOn; },
    get current() { return curName; },
    _compile: compile,
  };
})();
