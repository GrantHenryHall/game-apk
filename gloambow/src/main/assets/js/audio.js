'use strict';
// GLOAMBOW audio: everything is synthesised with WebAudio. A small generative
// composer plays a different piece for every setting, with reverb and ambience.
(function () {
  const G = window.G;
  const A = (G.audio = {});

  let ctx = null, master, comp, musicBus, sfxBus, revIn, delayIn, noiseBuf;
  let cur = null;          // current track player
  let wantName = null;
  let ambTimers = [];

  const SCALES = {
    aeolian: [0, 2, 3, 5, 7, 8, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
    harmonic: [0, 2, 3, 5, 7, 8, 11], dharm: [0, 1, 4, 5, 7, 8, 11], locrian: [0, 1, 3, 5, 6, 8, 10],
    ionian: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11],
  };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---------------------------------------------------------------------------
  A.init = function () {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    build();
    A.setVolumes();
  };
  function build() {
    master = ctx.createGain(); master.gain.value = 0.9;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.25;
    master.connect(comp); comp.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    // reverb
    const conv = ctx.createConvolver();
    conv.buffer = makeImpulse(3.4, 2.4);
    revIn = ctx.createGain(); revIn.gain.value = 1;
    const revOut = ctx.createGain(); revOut.gain.value = 0.85;
    revIn.connect(conv); conv.connect(revOut); revOut.connect(master);
    // echo
    const dl = ctx.createDelay(2); dl.delayTime.value = 0.42;
    const fb = ctx.createGain(); fb.gain.value = 0.38;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    delayIn = ctx.createGain(); delayIn.gain.value = 0.5;
    delayIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(musicBus); lp.connect(revIn);
    A.delayNode = dl;
    // noise
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  // test hook: render a piece offline and measure it
  A._offline = async function (name, secs) {
    const saved = [ctx, master, comp, musicBus, sfxBus, revIn, delayIn, noiseBuf, A.delayNode];
    ctx = new OfflineAudioContext(2, 44100 * secs, 44100);
    build();
    musicBus.gain.value = 0.9 * 0.7;
    const pl = new Player(name);
    pl.out.gain.cancelScheduledValues(0); pl.out.gain.value = TRIM[name] || 1;
    let t = 0.1;
    while (t < secs - 0.3) { pl.schedule(t); t += pl.stepDur; }
    const buf = await ctx.startRendering();
    [ctx, master, comp, musicBus, sfxBus, revIn, delayIn, noiseBuf, A.delayNode] = saved;
    const L = buf.getChannelData(0);
    let peak = 0, sum = 0, nan = 0;
    const per = [];
    for (let s0 = 0; s0 < L.length; s0 += 44100) {
      let ss = 0;
      for (let i = s0; i < Math.min(L.length, s0 + 44100); i++) { const v = L[i]; if (v !== v) { nan++; continue; } ss += v * v; sum += v * v; if (Math.abs(v) > peak) peak = Math.abs(v); }
      per.push(Math.round(Math.sqrt(ss / 44100) * 1000) / 1000);
    }
    return { name, peak: Math.round(peak * 1000) / 1000, rms: Math.round(Math.sqrt(sum / L.length) * 1000) / 1000, nan, per, wav: A._wav ? A._wav(buf) : null };
  };
  function makeImpulse(sec, decay) {
    const rate = ctx.sampleRate, len = Math.floor(rate * sec);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45;
        d[i] = lp * Math.pow(1 - t, decay) * (i < rate * 0.01 ? i / (rate * 0.01) : 1);
      }
    }
    return buf;
  }
  A.ready = () => !!ctx;
  A.resume = function () { if (ctx && ctx.state !== 'running') ctx.resume(); };
  A.suspend = function () { if (ctx && ctx.state === 'running') ctx.suspend(); };
  A.setVolumes = function () {
    if (!ctx) return;
    const o = G.opts || { music: 0.7, sfx: 0.85 };
    musicBus.gain.setTargetAtTime(o.music * 0.9, ctx.currentTime, 0.1);
    sfxBus.gain.setTargetAtTime(o.sfx * 0.7, ctx.currentTime, 0.05);
  };

  // ---------------------------------------------------------------------------
  // building blocks
  function gainAt(t, v) { const g = ctx.createGain(); g.gain.setValueAtTime(v, t); return g; }
  function oscN(type, f, t, end, detune) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (detune) o.detune.setValueAtTime(detune, t);
    o.start(t); o.stop(end + 0.05);
    o._end = end + 0.05;
    return o;
  }
  function noiseN(t, end) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    s.start(t, Math.random() * 1.5); s.stop(end + 0.05);
    return s;
  }
  function filt(type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; }
  // attack / decay to silence
  function adEnv(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }
  // attack / hold / release
  function ahrEnv(g, t, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, hold));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + rel);
  }
  function vibrato(o, t, rate, cents, delay) {
    const l = ctx.createOscillator(); l.frequency.value = rate;
    const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(cents, t + (delay || 0.2));
    l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(o._end || t + 8); return l;
  }
  function route(node, out, rev, dly) {
    node.connect(out);
    if (rev) { const s = ctx.createGain(); s.gain.value = rev; node.connect(s); s.connect(revIn); }
    if (dly) { const s = ctx.createGain(); s.gain.value = dly; node.connect(s); s.connect(delayIn); }
  }

  // ---------------------------------------------------------------------------
  // instruments: (out, t, freq, dur, vol)
  const INST = {
    pluck(out, t, f, dur, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.004, v, 1.1);
      const lp = filt('lowpass', f * 5, 1); lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.3);
      const o1 = oscN('triangle', f, t, t + 1.2), o2 = oscN('square', f, t, t + 1.2, 4);
      const g2 = gainAt(t, 0.25); o2.connect(g2); g2.connect(lp); o1.connect(lp); lp.connect(g);
      route(g, out, 0.35, 0.15);
    },
    harp(out, t, f, dur, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.006, v, 2.2);
      const o1 = oscN('sine', f, t, t + 2.3), o2 = oscN('triangle', f * 2, t, t + 1);
      const g2 = gainAt(t, 0.18); o2.connect(g2); g2.connect(g); o1.connect(g);
      route(g, out, 0.5, 0.2);
    },
    bell(out, t, f, dur, v) {
      [[1, 1, 3.2], [2, 0.5, 2.2], [2.76, 0.4, 1.5], [4.07, 0.22, 1.0], [5.4, 0.16, 0.7]].forEach(([r, a, dec]) => {
        const g = ctx.createGain(); adEnv(g, t, 0.003, v * a, dec);
        oscN('sine', f * r, t, t + dec + 0.1).connect(g);
        route(g, out, 0.6, 0.1);
      });
    },
    musicbox(out, t, f, dur, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.002, v, 1.0);
      oscN('sine', f, t, t + 1.1).connect(g);
      const g2 = ctx.createGain(); adEnv(g2, t, 0.002, v * 0.18, 0.3); oscN('sine', f * 4, t, t + 0.4).connect(g2);
      route(g, out, 0.45, 0.25); route(g2, out, 0.3, 0);
    },
    harpsi(out, t, f, dur, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.002, v, 0.7);
      const hp = filt('highpass', 300), lp = filt('lowpass', 3200);
      oscN('sawtooth', f, t, t + 0.8).connect(hp); hp.connect(lp); lp.connect(g);
      route(g, out, 0.3, 0.1);
    },
    pad(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, Math.min(1.4, dur * 0.4), v, dur, 1.6);
      const lp = filt('lowpass', 760, 0.8);
      [-9, 0, 8].forEach((dt) => oscN('sawtooth', f, t, t + dur + 1.7, dt).connect(lp));
      lp.connect(g); route(g, out, 0.6, 0);
    },
    strings(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, Math.min(0.6, dur * 0.3), v, dur, 1.0);
      const lp = filt('lowpass', 1500, 0.7);
      [-6, 6].forEach((dt) => { const o = oscN('sawtooth', f, t, t + dur + 1.1, dt); vibrato(o, t, 5.3, 7, 0.4); o.connect(lp); });
      lp.connect(g); route(g, out, 0.55, 0);
    },
    choir(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, Math.min(1.2, dur * 0.4), v, dur, 1.4);
      const b1 = filt('bandpass', 720, 4), b2 = filt('bandpass', 1180, 5), mix = ctx.createGain(); mix.gain.value = 2.2;
      [-7, 0, 7].forEach((dt) => { const o = oscN('sawtooth', f, t, t + dur + 1.5, dt); vibrato(o, t, 4.6 + Math.random(), 6, 0.3); o.connect(b1); o.connect(b2); });
      b1.connect(mix); b2.connect(mix); mix.connect(g);
      route(g, out, 0.7, 0);
    },
    organ(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, 0.06, v, dur, 0.5);
      [[1, 0.6], [2, 0.35], [3, 0.2], [4, 0.14], [6, 0.08]].forEach(([r, a]) => { const gg = gainAt(t, a); oscN('sine', f * r, t, t + dur + 0.6).connect(gg); gg.connect(g); });
      route(g, out, 0.6, 0);
    },
    flute(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, 0.07, v, dur * 0.85, 0.25);
      const o = oscN('sine', f, t, t + dur + 0.3); vibrato(o, t, 5, 9, 0.25); o.connect(g);
      const o2 = oscN('triangle', f, t, t + dur + 0.3); const g2 = gainAt(t, 0.2); o2.connect(g2); g2.connect(g);
      const n = noiseN(t, t + dur + 0.3), bp = filt('bandpass', f * 2, 6), ng = gainAt(t, 0.05); n.connect(bp); bp.connect(ng); ng.connect(g);
      route(g, out, 0.5, 0.3);
    },
    violin(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, 0.14, v, dur * 0.9, 0.35);
      const lp = filt('lowpass', 2400, 0.6), bp = filt('peaking', 1400, 1.5); bp.gain.value = 5;
      const o = oscN('sawtooth', f, t, t + dur + 0.4); vibrato(o, t, 5.8, 11, 0.3); o.connect(lp); lp.connect(bp); bp.connect(g);
      route(g, out, 0.5, 0.25);
    },
    horn(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, 0.1, v, dur * 0.9, 0.4);
      const lp = filt('lowpass', 300, 2); lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1300, t + 0.15);
      lp.frequency.linearRampToValueAtTime(900, t + dur);
      [-4, 4].forEach((dt) => oscN('sawtooth', f, t, t + dur + 0.5, dt).connect(lp));
      lp.connect(g); route(g, out, 0.55, 0.15);
    },
    voice(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, 0.25, v, dur * 0.9, 0.6);
      const b1 = filt('bandpass', 420, 5), b2 = filt('bandpass', 950, 6), mix = ctx.createGain(); mix.gain.value = 2.5;
      [-5, 5].forEach((dt) => { const o = oscN('sawtooth', f, t, t + dur + 0.7, dt); vibrato(o, t, 5.2, 10, 0.4); o.connect(b1); o.connect(b2); });
      b1.connect(mix); b2.connect(mix); mix.connect(g); route(g, out, 0.7, 0.2);
    },
    bass(out, t, f, dur, v) {
      const g = ctx.createGain(); ahrEnv(g, t, 0.02, v, dur * 0.8, 0.3);
      const lp = filt('lowpass', 500, 1);
      oscN('sine', f, t, t + dur + 0.4).connect(lp);
      const o2 = oscN('triangle', f * 2, t, t + dur + 0.4); const g2 = gainAt(t, 0.25); o2.connect(g2); g2.connect(lp);
      lp.connect(g); route(g, out, 0.15, 0);
    },
  };
  // percussion: (out, t, vol)
  const PERC = {
    taiko(out, t, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.003, v, 0.7);
      const o = oscN('sine', 95, t, t + 0.8); o.frequency.exponentialRampToValueAtTime(42, t + 0.3); o.connect(g);
      const n = noiseN(t, t + 0.12), lp = filt('lowpass', 500), ng = ctx.createGain(); adEnv(ng, t, 0.002, v * 0.5, 0.1); n.connect(lp); lp.connect(ng); ng.connect(g);
      route(g, out, 0.4, 0);
    },
    heart(out, t, v) {
      [0, 0.22].forEach((dt, k) => {
        const g = ctx.createGain(); adEnv(g, t + dt, 0.005, v * (k ? 0.7 : 1), 0.25);
        const o = oscN('sine', 62, t + dt, t + dt + 0.3); o.frequency.exponentialRampToValueAtTime(38, t + dt + 0.2); o.connect(g);
        route(g, out, 0.2, 0);
      });
    },
    tick(out, t, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.001, v * 0.6, 0.035);
      const n = noiseN(t, t + 0.05), hp = filt('highpass', 5000); n.connect(hp); hp.connect(g); route(g, out, 0.3, 0);
    },
    clank(out, t, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.001, v * 0.5, 0.35);
      const bp = filt('bandpass', 2100, 3);
      [523, 791, 1213].forEach((f) => oscN('square', f, t, t + 0.4).connect(bp));
      bp.connect(g); route(g, out, 0.45, 0);
    },
    snare(out, t, v) {
      const g = ctx.createGain(); adEnv(g, t, 0.002, v * 0.6, 0.14);
      const n = noiseN(t, t + 0.2), bp = filt('bandpass', 1900, 0.8); n.connect(bp); bp.connect(g); route(g, out, 0.35, 0);
    },
    gong(out, t, v) { INST.bell(out, t, 73, 4, v * 0.8); },
  };

  // ---------------------------------------------------------------------------
  // the pieces
  const TR = {
    title: { bpm: 56, root: 50, scale: 'aeolian', prog: [0, 5, 3, 4], drone: [0, 7], droneVol: 0.05, pad: { inst: 'choir', vol: 0.05 }, arp: { inst: 'harp', vol: 0.06, rate: 4, pat: [0, 2, 1, 2], oct: 1 }, mel: { inst: 'flute', vol: 0.07, oct: 1, bars: [1, 1, 1, 0, 1, 1, 0, 0] }, amb: { wind: 0.05 } },
    cinder: { bpm: 62, root: 57, scale: 'aeolian', prog: [0, 0, 5, 6], drone: [0, 7], droneVol: 0.035, pad: { inst: 'pad', vol: 0.03 }, arp: { inst: 'pluck', vol: 0.07, rate: 8, pat: [0, 2, 1, 2], prob: 0.85, oct: 0 }, mel: { inst: 'violin', vol: 0.05, oct: 1, bars: [1, 1, 1, 0, 0, 0, 1, 0] }, amb: { wind: 0.03, fire: 0.03 } },
    gallow: { bpm: 54, root: 52, scale: 'phrygian', prog: [0, 1, 0, 6], drone: [0, 7], droneVol: 0.05, pad: { inst: 'strings', vol: 0.035 }, mel: { inst: 'flute', vol: 0.065, oct: 1, bars: [1, 0, 1, 0, 1, 1, 0, 0] }, amb: { wind: 0.06, crickets: 0.03 } },
    yard: { bpm: 50, root: 49, scale: 'aeolian', prog: [0, 3, 5, 4], drone: [0], droneVol: 0.04, pad: { inst: 'choir', vol: 0.045 }, arp: { inst: 'bell', vol: 0.045, rate: 2, pat: [2, 0, 1], prob: 0.7, oct: 1 }, perc: { gong: 'x...............' }, percEvery: 4, amb: { wind: 0.05, bells: 0.03 } },
    ossuary: { bpm: 48, root: 50, scale: 'locrian', prog: [0, 1, 0, 1], drone: [0, 6], droneVol: 0.06, droneCut: 380, pad: { inst: 'organ', vol: 0.025, oct: -1 }, arp: { inst: 'musicbox', vol: 0.05, rate: 4, pat: [2, 1, 0, 4], prob: 0.45, oct: 1 }, perc: { heart: 'x.......x.......' }, amb: { drip: 0.06, whispers: 0.025 } },
    mire: { bpm: 58, root: 55, scale: 'dorian', prog: [0, 3, 0, 4], drone: [0, 7], droneVol: 0.04, pad: { inst: 'pad', vol: 0.035 }, arp: { inst: 'pluck', vol: 0.06, rate: 8, pat: [0, 1, 2, 1], prob: 0.5, oct: -1 }, bass: { vol: 0.08, beats: [0, 2.5] }, amb: { frogs: 0.05, crickets: 0.025 } },
    vesper: { bpm: 52, root: 54, scale: 'aeolian', prog: [0, 5, 2, 6], drone: [0], droneVol: 0.03, pad: { inst: 'strings', vol: 0.04 }, arp: { inst: 'harp', vol: 0.055, rate: 6, pat: [0, 1, 2, 3, 2, 1], oct: 1 }, mel: { inst: 'voice', vol: 0.045, oct: 1, bars: [0, 1, 1, 0, 0, 1, 0, 1] }, amb: { waves: 0.05, drip: 0.03 } },
    rime: { bpm: 50, root: 59, scale: 'aeolian', prog: [0, 5, 3, 5], drone: [0, 7], droneVol: 0.025, pad: { inst: 'choir', vol: 0.04 }, arp: { inst: 'bell', vol: 0.04, rate: 4, pat: [4, 2, 0, 3], prob: 0.65, oct: 2 }, amb: { wind: 0.09 } },
    keep: { bpm: 66, root: 48, scale: 'harmonic', prog: [0, 5, 4, 4], drone: [0], droneVol: 0.035, pad: { inst: 'strings', vol: 0.04 }, mel: { inst: 'horn', vol: 0.05, oct: 0, bars: [1, 1, 0, 0, 1, 1, 1, 0] }, bass: { vol: 0.07, beats: [0, 2] }, perc: { taiko: 'x.......x...x...' }, amb: { wind: 0.04 } },
    wastes: { bpm: 60, root: 52, scale: 'dharm', prog: [0, 1, 0, 0], drone: [0, 7], droneVol: 0.055, mel: { inst: 'flute', vol: 0.06, oct: 1, bars: [1, 1, 0, 1, 1, 0, 1, 0] }, perc: { taiko: 'x.....x.........', tick: '....x.......x.x.' }, amb: { wind: 0.06 } },
    ember: { bpm: 70, root: 50, scale: 'phrygian', prog: [0, 1, 0, 6], drone: [0, 7], droneVol: 0.06, droneCut: 450, pad: { inst: 'organ', vol: 0.025, oct: -1 }, bass: { vol: 0.09, beats: [0, 0.5, 1.5, 2, 3] }, perc: { clank: 'x...x...x...x.x.' }, amb: { fire: 0.06 } },
    saint: { bpm: 52, root: 57, scale: 'harmonic', prog: [0, 3, 4, 0], drone: [0], droneVol: 0.035, pad: { inst: 'organ', vol: 0.045 }, mel: { inst: 'voice', vol: 0.055, oct: 1, bars: [1, 1, 1, 1, 0, 1, 1, 0] }, perc: { gong: 'x...............' }, percEvery: 4, amb: { whispers: 0.03 } },
    hag: { bpm: 76, beats: 3, root: 53, scale: 'harmonic', prog: [0, 3, 4, 0], drone: [0], droneVol: 0.03, arp: { inst: 'musicbox', vol: 0.06, rate: 3, pat: [0, 2, 1], oct: 1 }, mel: { inst: 'flute', vol: 0.05, oct: 1, bars: [1, 1, 0, 1, 1, 0, 0, 0] }, bass: { vol: 0.08, beats: [0] }, amb: { frogs: 0.03 } },
    silk: { bpm: 64, root: 49, scale: 'phrygian', prog: [0, 1], drone: [0, 6], droneVol: 0.05, droneCut: 500, arp: { inst: 'pluck', vol: 0.045, rate: 16, pat: [4, 2, 5, 1, 3, 0], prob: 0.32, oct: 1 }, perc: { tick: '..x.....x..x....' }, amb: { drip: 0.04, whispers: 0.03 } },
    rot: { bpm: 56, root: 55, scale: 'aeolian', prog: [0, 3, 5, 4], drone: [0], droneVol: 0.03, pad: { inst: 'strings', vol: 0.035 }, arp: { inst: 'pluck', vol: 0.045, rate: 4, pat: [0, 2, 1, 2], oct: 0 }, mel: { inst: 'violin', vol: 0.06, oct: 1, bars: [1, 1, 1, 0, 1, 1, 0, 0] }, amb: { rain: 0.06 } },
    gloom: { bpm: 60, root: 52, scale: 'aeolian', prog: [0, 6, 5, 6], drone: [0, 7], droneVol: 0.055, droneCut: 420, arp: { inst: 'bell', vol: 0.035, rate: 2, pat: [0, 2], prob: 0.6, oct: 0 }, perc: { clank: 'x.........x.....' }, amb: { drip: 0.05, hum: 0.04 } },
    storm: { bpm: 64, root: 50, scale: 'dorian', prog: [0, 5, 6, 4], drone: [0, 7], droneVol: 0.04, pad: { inst: 'choir', vol: 0.05 }, mel: { inst: 'horn', vol: 0.05, oct: 0, bars: [1, 1, 0, 1, 1, 1, 0, 0] }, perc: { taiko: 'x.......x.x.....' }, amb: { wind: 0.06, rain: 0.04, thunder: 0.12 } },
    archive: { bpm: 60, root: 57, scale: 'aeolian', prog: [0, 5, 3, 4], drone: [0], droneVol: 0.025, pad: { inst: 'organ', vol: 0.025 }, arp: { inst: 'harpsi', vol: 0.04, rate: 8, pat: [0, 2, 4, 2], prob: 0.8, oct: 0 }, mel: { inst: 'bell', vol: 0.024, oct: 1, bars: [0, 1, 0, 1, 0, 1, 1, 0] }, perc: { tick: 'x...x...x...x...' }, amb: { whispers: 0.03 } },
    briar: { bpm: 84, beats: 3, root: 52, scale: 'harmonic', prog: [0, 3, 4, 0, 5, 3, 4, 4], drone: [0], droneVol: 0.025, arp: { inst: 'harpsi', vol: 0.05, rate: 3, pat: [0, 1, 2], oct: 0 }, mel: { inst: 'violin', vol: 0.055, oct: 1, bars: [1, 1, 1, 0, 1, 1, 1, 0] }, bass: { vol: 0.08, beats: [0] }, amb: { wind: 0.02 } },
    banner: { bpm: 58, root: 48, scale: 'aeolian', prog: [0, 5, 6, 0], drone: [0, 7], droneVol: 0.04, pad: { inst: 'strings', vol: 0.035 }, mel: { inst: 'horn', vol: 0.05, oct: 0, bars: [1, 0, 1, 0, 1, 1, 0, 0] }, perc: { taiko: 'x...x...x..xx...' }, amb: { wind: 0.05 } },
    wreck: { bpm: 60, beats: 3, root: 55, scale: 'dorian', prog: [0, 6, 3, 4], drone: [0], droneVol: 0.03, arp: { inst: 'pluck', vol: 0.05, rate: 6, pat: [0, 1, 2, 1, 2, 1], oct: 0 }, mel: { inst: 'violin', vol: 0.05, oct: 1, bars: [1, 1, 0, 0, 1, 1, 1, 0] }, amb: { waves: 0.06, rain: 0.025 } },
    throne: { bpm: 44, root: 48, scale: 'locrian', prog: [0, 1, 4, 1], drone: [0, 1], droneVol: 0.05, droneCut: 300, pad: { inst: 'choir', vol: 0.045, oct: -1 }, perc: { heart: 'x.......x.......' }, amb: { hum: 0.05, whispers: 0.035 } },
    boss: { bpm: 132, root: 50, scale: 'harmonic', prog: [0, 0, 5, 4], drone: [0], droneVol: 0.04, pad: { inst: 'strings', vol: 0.03 }, bass: { vol: 0.11, beats: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] }, mel: { inst: 'horn', vol: 0.05, oct: 0, bars: [1, 1, 1, 1, 0, 1, 1, 1] }, perc: { taiko: 'x..x..x.x..x..x.', snare: '....x.......x...' } },
    king: { bpm: 112, root: 48, scale: 'harmonic', prog: [0, 1, 0, 4], drone: [0, 1], droneVol: 0.05, pad: { inst: 'choir', vol: 0.055 }, bass: { vol: 0.1, beats: [0, 0.75, 1.5, 2, 2.75, 3.5] }, mel: { inst: 'organ', vol: 0.04, oct: 1, bars: [1, 1, 1, 0, 1, 1, 1, 1] }, perc: { taiko: 'x...x..xx...x...', heart: '........x.......' } },
    ending: { bpm: 66, root: 50, scale: 'lydian', prog: [0, 4, 5, 3], drone: [0, 7], droneVol: 0.035, pad: { inst: 'strings', vol: 0.05 }, arp: { inst: 'harp', vol: 0.06, rate: 6, pat: [0, 1, 2, 3, 2, 1], oct: 1 }, mel: { inst: 'flute', vol: 0.07, oct: 1, bars: [1, 1, 1, 1, 1, 1, 1, 0] }, amb: { bells: 0.03 } },
  };
  G.TRACKS = TR;
  // loudness trims so every setting sits at about the same level
  const TRIM = {title: 0.50, cinder: 1.25, gallow: 1.00, yard: 1.05, ossuary: 1.18, mire: 1.08, vesper: 1.21, rime: 1.03, keep: 1.05, wastes: 0.91, ember: 0.95, saint: 1.18, hag: 1.67, silk: 1.38, rot: 1.33, gloom: 1.05, storm: 0.91, archive: 2.22, briar: 2.00, banner: 1.05, wreck: 1.82, throne: 0.89, boss: 0.96, king: 0.95, ending: 1.00};

  // seeded melody: two motifs and a cadence, phrase = A B A' C A B B' C'
  function compose(name, tr) {
    const r = G.rng(G.strHash('tune' + name));
    const spb = (tr.beats || 4) * 4;
    const cells = tr.beats === 3
      ? [[0, 4, 8], [0, 8], [0, 6, 8], [0, 4, 6, 8], [0]]
      : [[0, 8], [0, 4, 8, 12], [0, 6, 8], [0, 4, 6, 8, 12], [0, 12], [0, 8, 10, 12], [0, 4, 8]];
    const motif = () => {
      const steps = G.pick(r, cells);
      let deg = G.pick(r, [0, 2, 4]);
      return steps.map((s, i) => {
        if (i > 0) deg = G.clamp(deg + G.pick(r, [-2, -1, -1, 1, 1, 2, 0]), -2, 7);
        const nxt = i + 1 < steps.length ? steps[i + 1] : spb;
        return { s, len: nxt - s, deg };
      });
    };
    const A = motif(), B = motif();
    const C = [{ s: 0, len: spb, deg: 0 }];
    const C2 = [{ s: 0, len: spb / 2, deg: 2 }, { s: spb / 2, len: spb / 2, deg: 0 }];
    const shift = (m, k) => m.map((n) => ({ s: n.s, len: n.len, deg: n.deg + k }));
    return [A, B, shift(A, 1), C, A, B, shift(B, -1), C2];
  }

  function Player(name) {
    const tr = TR[name];
    this.name = name; this.tr = tr;
    this.scale = SCALES[tr.scale];
    this.spb = (tr.beats || 4) * 4;
    this.stepDur = 60 / tr.bpm / 4;
    this.step = 0; this.bar = 0;
    this.out = ctx.createGain();
    this.out.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.out.gain.exponentialRampToValueAtTime(TRIM[name] || 1, ctx.currentTime + 2.5);
    this.out.connect(musicBus);
    this.next = ctx.currentTime + 0.1;
    this.tune = tr.mel ? compose(name, tr) : null;
    this.nodes = [];
    if (A.delayNode) A.delayNode.delayTime.setTargetAtTime(this.stepDur * 3, ctx.currentTime, 0.2);
    // drone
    if (tr.drone) {
      const lp = filt('lowpass', tr.droneCut || 600, 1.5);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
      const lg = ctx.createGain(); lg.gain.value = (tr.droneCut || 600) * 0.35; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
      const g = ctx.createGain(); g.gain.value = tr.droneVol || 0.04;
      tr.drone.forEach((semi, k) => {
        const f = mtof(tr.root - 12 + semi);
        [-6, 5].forEach((dt) => { const o = ctx.createOscillator(); o.type = k ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(); this.nodes.push(o); });
      });
      lp.connect(g); route(g, this.out, 0.5, 0);
      this.nodes.push(lfo);
    }
    // ambience beds
    const amb = tr.amb || {};
    if (amb.wind) this.bed('wind', amb.wind);
    if (amb.rain) this.bed('rain', amb.rain);
    if (amb.waves) this.bed('waves', amb.waves);
    if (amb.fire) this.bed('fire', amb.fire);
    if (amb.hum) this.bed('hum', amb.hum);
    this.amb = amb;
    this.ambClock = { drip: 1, whispers: 2, crickets: 1.5, frogs: 2, thunder: 8, bells: 5, crackle: 0.5 };
  }
  Player.prototype.bed = function (kind, vol) {
    const t = ctx.currentTime;
    const g = ctx.createGain(); g.gain.value = vol;
    if (kind === 'hum') {
      [55, 55.6, 110.3].forEach((f, k) => { const o = ctx.createOscillator(); o.frequency.value = f; const og = ctx.createGain(); og.gain.value = k === 2 ? 0.3 : 1; o.connect(og); og.connect(g); o.start(); this.nodes.push(o); });
      route(g, this.out, 0.3, 0);
      return;
    }
    const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; n.start(t, Math.random()); this.nodes.push(n);
    let f;
    if (kind === 'wind') {
      f = filt('bandpass', 500, 1.1);
      const l = ctx.createOscillator(); l.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 280; l.connect(lg); lg.connect(f.frequency); l.start(); this.nodes.push(l);
      const l2 = ctx.createOscillator(); l2.frequency.value = 0.13; const lg2 = ctx.createGain(); lg2.gain.value = vol * 0.6; l2.connect(lg2); lg2.connect(g.gain); l2.start(); this.nodes.push(l2);
    } else if (kind === 'rain') {
      f = filt('highpass', 1400); const f2 = filt('lowpass', 7000); n.connect(f); f.connect(f2); f2.connect(g); route(g, this.out, 0.2, 0); return;
    } else if (kind === 'waves') {
      f = filt('lowpass', 520, 0.7);
      const l = ctx.createOscillator(); l.frequency.value = 0.09; const lg = ctx.createGain(); lg.gain.value = vol * 0.9; l.connect(lg); lg.connect(g.gain); l.start(); this.nodes.push(l);
    } else if (kind === 'fire') {
      f = filt('lowpass', 220, 1);
    }
    n.connect(f); f.connect(g); route(g, this.out, 0.3, 0);
  };
  Player.prototype.stop = function () {
    const t = ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), t);
    this.out.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    const nodes = this.nodes, out = this.out;
    setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } }); out.disconnect(); }, 1900);
    this.dead = true;
  };
  Player.prototype.deg = function (d, oct) {
    const sc = this.scale;
    const o = Math.floor(d / 7), k = ((d % 7) + 7) % 7;
    return this.tr.root + sc[k] + 12 * (o + (oct || 0));
  };
  Player.prototype.chord = function () {
    const p = this.tr.prog;
    return p[this.bar % p.length];
  };
  Player.prototype.schedule = function (t) {
    const tr = this.tr, s = this.step, spb = this.spb;
    const barDur = this.stepDur * spb;
    const ch = this.chord();
    if (s === 0) {
      if (tr.pad) {
        const every = tr.pad.every || 1;
        if (this.bar % every === 0) [0, 2, 4].forEach((k) => INST[tr.pad.inst](this.out, t, mtof(this.deg(ch + k, tr.pad.oct || 0)), barDur * every, tr.pad.vol));
      }
    }
    if (tr.bass) {
      tr.bass.beats.forEach((b) => {
        if (Math.round(b * 4) === s) INST.bass(this.out, t, mtof(this.deg(ch, -2)), this.stepDur * 3, tr.bass.vol);
      });
    }
    if (tr.arp) {
      const a = tr.arp;
      const every = spb / a.rate;
      if (s % every < 1) {
        const k = Math.floor(s / every) + this.bar * a.rate;
        if (Math.random() < (a.prob === undefined ? 1 : a.prob)) {
          const p = a.pat[k % a.pat.length];
          const deg = ch + [0, 2, 4, 7, 9, 11][p % 6];
          INST[a.inst](this.out, t, mtof(this.deg(deg, a.oct || 0)), this.stepDur * every, a.vol);
        }
      }
    }
    if (tr.mel && this.tune) {
      const pb = this.bar % 8;
      if (tr.mel.bars[pb]) {
        const m = this.tune[pb];
        m.forEach((n) => {
          if (n.s === s) INST[tr.mel.inst](this.out, t, mtof(this.deg(ch + n.deg, tr.mel.oct || 0)), n.len * this.stepDur * 0.95, tr.mel.vol);
        });
      }
    }
    if (tr.perc && (!tr.percEvery || this.bar % tr.percEvery === 0)) {
      Object.keys(tr.perc).forEach((kind) => {
        const pat = tr.perc[kind];
        const c = pat[s % pat.length];
        if (c === 'x') PERC[kind](this.out, t, 0.22);
        else if (c === 'o') PERC[kind](this.out, t, 0.12);
      });
    }
    this.step++;
    if (this.step >= spb) { this.step = 0; this.bar++; }
  };
  Player.prototype.update = function (dt) {
    const ahead = ctx.currentTime + 0.25;
    while (this.next < ahead) {
      this.schedule(this.next);
      this.next += this.stepDur;
    }
    if (this.next < ctx.currentTime - 1) this.next = ctx.currentTime + 0.05; // after a suspend
    // ambience events
    const amb = this.amb, c = this.ambClock, t = ctx.currentTime + 0.05;
    const tick = (k, lo, hi, fn) => { if (!amb[k]) return; c[k] -= dt; if (c[k] <= 0) { c[k] = lo + Math.random() * (hi - lo); fn(amb[k]); } };
    tick('drip', 0.7, 2.6, (v) => { const f = 1400 + Math.random() * 1600; const g = ctx.createGain(); adEnv(g, t, 0.002, v, 0.25); const o = oscN('sine', f, t, t + 0.3); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.12); o.connect(g); route(g, this.out, 0.9, 0.2); });
    tick('whispers', 2.5, 6, (v) => { const n = noiseN(t, t + 2.2), bp = filt('bandpass', 900 + Math.random() * 1500, 9); bp.frequency.linearRampToValueAtTime(700 + Math.random() * 1800, t + 2); const g = ctx.createGain(); ahrEnv(g, t, 0.8, v, 1.2, 0.8); n.connect(bp); bp.connect(g); route(g, this.out, 0.8, 0); });
    tick('crickets', 0.8, 2.4, (v) => { for (let k = 0; k < 3; k++) { const tt = t + k * 0.07; const g = ctx.createGain(); adEnv(g, tt, 0.004, v, 0.04); oscN('sine', 4300 + Math.random() * 300, tt, tt + 0.06).connect(g); route(g, this.out, 0.3, 0); } });
    tick('frogs', 1.2, 3.5, (v) => { const g = ctx.createGain(); adEnv(g, t, 0.01, v, 0.22); const o = oscN('square', 110 + Math.random() * 60, t, t + 0.25); const am = ctx.createOscillator(); am.frequency.value = 28; const ag = ctx.createGain(); ag.gain.value = 0.5; am.connect(ag); ag.connect(g.gain); am.start(t); am.stop(t + 0.3); const lp = filt('lowpass', 600); o.connect(lp); lp.connect(g); route(g, this.out, 0.3, 0); });
    tick('thunder', 14, 30, (v) => { const n = noiseN(t, t + 3.5), lp = filt('lowpass', 180); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2); n.connect(lp); lp.connect(g); route(g, this.out, 0.5, 0); A.flash = 1; });
    tick('bells', 6, 13, (v) => { INST.bell(this.out, t, mtof(this.deg(G.pick(Math.random, [0, 4, 2]), 0)), 3, v); });
    if (amb.fire) tick('crackle', 0.15, 0.9, () => { const g = ctx.createGain(); adEnv(g, t, 0.001, amb.fire * 0.8, 0.03); const n = noiseN(t, t + 0.05), hp = filt('highpass', 2500); n.connect(hp); hp.connect(g); route(g, this.out, 0.1, 0); });
  };

  A.music = function (name) {
    wantName = name;
    if (!ctx || !TR[name]) return;
    if (cur && cur.name === name && !cur.dead) return;
    if (cur) cur.stop();
    cur = new Player(name);
  };
  A.current = () => (cur && !cur.dead ? cur.name : null);
  A.stopMusic = function () { if (cur) cur.stop(); cur = null; wantName = null; };
  A.update = function (dt) {
    if (!ctx) return;
    if (!cur && wantName) A.music(wantName);
    if (cur) cur.update(dt);
  };

  // ---------------------------------------------------------------------------
  // sound effects
  const lastPlay = {};
  A.sfx = function (name, opt) {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (lastPlay[name] && now - lastPlay[name] < 0.03) return;
    lastPlay[name] = now;
    const t = now + 0.005;
    const out = sfxBus;
    const v = (opt && opt.vol) || 1;
    const env = (g, a, p, d) => adEnv(g, t, a, p * v, d);
    const tone = (type, f0, f1, dur, vol, rev) => {
      const g = ctx.createGain(); env(g, 0.003, vol, dur);
      const o = oscN(type, f0, t, t + dur + 0.05); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      o.connect(g); route(g, out, rev || 0, 0); return o;
    };
    const noise = (ftype, f, q, dur, vol, rev, f1) => {
      const g = ctx.createGain(); env(g, 0.002, vol, dur);
      const n = noiseN(t, t + dur + 0.05), b = filt(ftype, f, q);
      if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + dur);
      n.connect(b); b.connect(g); route(g, out, rev || 0, 0);
    };
    switch (name) {
      case 'shoot': tone('triangle', 520, 180, 0.12, 0.28, 0.1); noise('highpass', 3000, 0, 0.05, 0.12); break;
      case 'shootbig': tone('triangle', 380, 90, 0.25, 0.38, 0.2); noise('bandpass', 1200, 1, 0.25, 0.25, 0.2, 300); break;
      case 'charged': tone('sine', 1320, 0, 0.18, 0.12, 0.4); tone('sine', 1980, 0, 0.12, 0.06, 0.4); break;
      case 'thunk': tone('square', 160, 70, 0.06, 0.12); noise('lowpass', 900, 0, 0.05, 0.12); break;
      case 'hit': noise('bandpass', 1400, 1.2, 0.08, 0.35); tone('square', 300, 120, 0.07, 0.12); break;
      case 'kill': noise('lowpass', 2400, 0, 0.3, 0.35, 0.3, 200); tone('sawtooth', 240, 50, 0.3, 0.12, 0.2); break;
      case 'hurt': tone('square', 220, 80, 0.25, 0.25); noise('lowpass', 1600, 0, 0.18, 0.3); break;
      case 'dash': noise('bandpass', 700, 1.5, 0.2, 0.3, 0.1, 2600); break;
      case 'soul': tone('sine', 880 + Math.random() * 200, 1700, 0.12, 0.1, 0.5); break;
      case 'heart': tone('sine', 660, 0, 0.1, 0.15, 0.3); setTimeout(() => A.sfx('heart2'), 90); break;
      case 'heart2': tone('sine', 990, 0, 0.15, 0.15, 0.3); break;
      case 'chest': tone('square', 140, 90, 0.2, 0.12); noise('lowpass', 800, 0, 0.25, 0.2, 0.2); break;
      case 'item': [0, 3, 7, 12, 15].forEach((s, k) => setTimeout(() => { if (ctx) INST.bell(out, ctx.currentTime + 0.01, mtof(62 + s), 1, 0.13 * v); }, k * 110)); break;
      case 'sigil': [0, 7, 12, 19, 24].forEach((s, k) => setTimeout(() => { if (ctx) { INST.bell(out, ctx.currentTime + 0.01, mtof(57 + s), 1, 0.12); INST.choir(out, ctx.currentTime + 0.01, mtof(45 + s), 1.2, 0.04); } }, k * 160)); break;
      case 'shrine': INST.choir(out, t, mtof(62), 1.4, 0.1); INST.choir(out, t, mtof(69), 1.4, 0.08); INST.bell(out, t + 0.1, mtof(86), 1, 0.08); break;
      case 'door': noise('lowpass', 300, 0, 0.6, 0.35, 0.3); tone('sine', 60, 40, 0.5, 0.2); break;
      case 'burn': noise('bandpass', 900, 0.7, 0.5, 0.25, 0.2, 3000); break;
      case 'freeze': tone('sine', 1800, 2600, 0.25, 0.08, 0.5); noise('highpass', 5000, 0, 0.2, 0.1, 0.4); break;
      case 'break': noise('lowpass', 1200, 0, 0.45, 0.45, 0.3, 150); tone('square', 110, 50, 0.3, 0.15); break;
      case 'eye': tone('sine', 1046, 0, 0.25, 0.14, 0.5); break;
      case 'solve': [0, 4, 7, 12].forEach((s, k) => setTimeout(() => { if (ctx) INST.harp(out, ctx.currentTime + 0.01, mtof(67 + s), 1, 0.16); }, k * 90)); break;
      case 'blip': tone('square', 600 + Math.random() * 60, 0, 0.025, 0.035); break;
      case 'tick': tone('sine', 1500, 0, 0.05, 0.1); break;
      case 'death': [0, -3, -7, -12].forEach((s, k) => setTimeout(() => { if (ctx) INST.choir(out, ctx.currentTime + 0.01, mtof(57 + s), 0.6, 0.07); }, k * 260)); noise('lowpass', 600, 0, 1.2, 0.2, 0.6, 80); break;
      case 'roar': { const o = tone('sawtooth', 90, 45, 1.0, 0.3, 0.4); vibrato(o, t, 14, 60, 0); noise('lowpass', 500, 0, 0.9, 0.3, 0.4); break; }
      case 'bossdie': noise('lowpass', 2000, 0, 2.2, 0.5, 0.6, 60); tone('sawtooth', 200, 30, 2, 0.2, 0.5); break;
      case 'boom': noise('lowpass', 900, 0, 0.5, 0.45, 0.2, 80); tone('sine', 90, 30, 0.4, 0.3); break;
      case 'splash': noise('bandpass', 1100, 0.8, 0.3, 0.25, 0.2, 400); break;
      case 'fall': tone('sine', 700, 120, 0.5, 0.15, 0.4); break;
      case 'menu': tone('square', 880, 0, 0.04, 0.06); break;
      case 'deny': tone('square', 160, 120, 0.15, 0.1); break;
      case 'enemyshot': tone('sine', 700, 350, 0.1, 0.08); break;
      case 'buy': [0, 7, 12].forEach((s, k) => setTimeout(() => { if (ctx) INST.musicbox(out, ctx.currentTime + 0.01, mtof(72 + s), 0.5, 0.15); }, k * 80)); break;
      case 'unlock': INST.bell(out, t, mtof(50), 2, 0.2); noise('lowpass', 400, 0, 1.0, 0.25, 0.5); break;
      default: break;
    }
  };
})();
