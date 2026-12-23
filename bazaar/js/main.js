// The loop: load, walk, day after day.
import * as THREE from '../vendor/three.module.min.js';
import { World } from './world.js'; import { Post } from './post.js'; import { U } from './shaders.js'; import { setHour, now } from './palette.js';
import { Crowd, mask, STRIDE, gait } from './people.js'; import { Fx } from './fx.js'; import { Life, look } from './life.js'; import { Play } from './play.js'; import { Fair } from './stalls.js'; import { Birds } from './birds.js'; import { Input } from './input.js'; import { Talk, Director } from './talk.js'; import { Trade } from './trade.js'; import { Sound } from './audio.js'; import { makeKit } from './music.js'; import { hello, felt } from './haptics.js'; import { hdrScreen } from './hdr.js';
import { ARCS, DAWN, RAINY, ORD, GROWN, FINALE, ledger, rs, num } from './stories.js';
import { cx, slope, clamp, lerp, damp, dampAngle, smooth, rng, LEN, HALF, WALK, TAU, PI } from './util.js';

const $ = id => document.getElementById(id), stage = $('stage'), cv = $('c'), q = new URLSearchParams(location.search), TEST = q.has('test');
const FONTS = [['Rozha One', 'rozha-one-latin'], ['Rozha One', 'rozha-one-devanagari'], ['Yatra One', 'yatra-one-latin'], ['Yatra One', 'yatra-one-devanagari'], ['Mogra', 'mogra-latin'], ['Mogra', 'mogra-gujarati'], ['Limelight', 'limelight-latin']];
const KEY = 'whispered-prices-1', GROW = [36, 95, 210, 430], frame = () => new Promise(r => requestAnimationFrame(r));
const DUSK = 16.2; // the shops close before the light ever turns gold
const fresh = () => ({ day: 1, hour: 6.8, purse: 22, load: [], stage: 0, lv: {}, arc: {}, streak: 0 });
let W, H, scale = 1, samples = 4;

async function boot(saved) {
  const bar = $('bar'), prog = v => { bar.style.transform = `scaleX(${v})`; };
  await Promise.all(FONTS.map(async ([n, f]) => { try { const ff = new FontFace(n, `url(fonts/${f}-400-normal.woff2)`, /devan/.test(f) ? { unicodeRange: 'U+0900-097F' } : /guj/.test(f) ? { unicodeRange: 'U+0A80-0AFF' } : {}); document.fonts.add(await ff.load()); } catch (e) { } })); prog(.08); await frame();
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' }); } catch (e) { $('note').textContent = 'This browser cannot draw the street. It needs WebGL 2.'; return; }
  R.debug.onShaderError = (gl, p, v, f) => console.error('SHADER', gl.getShaderInfoLog(v), gl.getShaderInfoLog(f)); R.info.autoReset = true;
  const w = new World(R), sc = new THREE.Scene(); for (const p of w.build()) { prog(.1 + p * .86); await frame(); } sc.add(w.group); prog(.97); await frame(); makeKit();
  const mem = { get no() { try { return localStorage.getItem('street-no-hdr'); } catch (e) { return null; } }, set no(v) { try { localStorage.setItem('street-no-hdr', v); } catch (e) { } } }; let hdr = mem.no ? null : await hdrScreen(cv, q.has('hdr')); if (hdr) cv.addEventListener('webglcontextlost', () => { if (hdr && !mem.no) { mem.no = '1'; if (mem.no) location.reload(); } }); 
  const post = new Post(R), phone = matchMedia('(pointer:coarse)').matches, fx = new Fx(w.group, w.casters, w), crowd = new Crowd(w.group, w.casters), life = new Life(w, fx, crowd, w.group, w.casters, phone ? .9 : 1.1), play = new Play(life, fx), fair = new Fair(life, fx, w), birds = new Birds(life, fx, w), talk = new Talk($('words')), snd = new Sound(), inp = new Input(stage);
  const rt = new THREE.WebGLRenderTarget(2048, 2048, { depthBuffer: true }); rt.depthTexture = new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType); rt.depthTexture.compareFunction = THREE.LessEqualCompare; rt.depthTexture.magFilter = rt.depthTexture.minFilter = THREE.LinearFilter; U.uShadow.value = rt.depthTexture;
  const cam = new THREE.PerspectiveCamera(44, 1, 4, 230), lc = new THREE.OrthographicCamera(-36, 36, 36, -36, 1, 170), VP = new THREE.Matrix4(), v3 = new THREE.Vector3();

  { const L = $('range'); if (hdr) { post.g.uHdr.value = 1; hdr.lost = () => { hdr = null; post.g.uHdr.value = 0; L.textContent = felt; }; } L.textContent = hdr ? hdr.sure ? 'HDR is on' : 'HDR sent. This screen has not confirmed it' : 'Standard color. This browser or screen has no HDR'; L.textContent += felt; }
  // ---- who you are
  let s = fresh(); try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.purse > 0) s = { ...s, ...j }; } catch (e) { } if (saved && saved.s) s = saved.s; if (!(s.hour >= 6.8 && s.hour < DUSK - .4)) s.hour = 6.8;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } };
  const P = { isPlayer: true, rig: 'man', x: 0, y: 0, z: 0, yaw: PI, ph: 0, walk: 0, talk: 0, pose: 0, scale: 1.36, head: 1.02, grey: 0, front: 1, c: [0xf6ecd6, 0xfaf5ea, 0x86242c, 0xe2b692, 0xf2e2c4], mask: mask('hair', 'coat', 'dhoti', 'tache', 'shawl', 'rich') }; life.list.push(P); P.z = -4; P.x = cx(P.z);
  const porters = [], trail = []; const wantPorters = () => [1, 1, 2, 3, 3][s.stage]; const addPorter = () => { const a = look(['hamal', { basket: 1, tache: 1 }], rng(70 + porters.length)); a.mask -= mask('bundle'); a.pose = 1; a.x = P.x; a.z = P.z + 1.4 + porters.length * 1.1; a.y = 0; a.walk = 0; a.scale = 1.14; porters.push(a); life.list.push(a); };
  const headTop = i => { const a = porters[Math.min(porters.length - 1, Math.floor(i / 4))]; return [a.x, 1.93 * a.scale + Math.floor((i % 4) / 2) * .2, a.z]; };
  const trade = new Trade({ w, L: life, fx, T: talk, s, P, hour: s.hour, save, snd: (n, x, z) => snd.at(n, x === undefined ? 0 : x - P.x, z === undefined ? 0 : z - P.z), top: () => headTop(Math.max(0, Math.min(s.load.length, porters.length * 4 - 1))), close: () => endDay(), ready: () => begun || TEST, grow: GROW });
  fx.mark(0, 9, .01, [0, 0, 0]);
  const dir = new Director(life, w, talk, s); life.sfx = (n, x, z) => snd.at(n, x - P.x, z - P.z);

  // ---- the size of the window onto the street
  const size = () => { const r = stage.getBoundingClientRect(); W = r.width; H = r.height; const d = Math.min(devicePixelRatio || 1, phone ? 2 : 2) * scale, w0 = Math.max(2, Math.round(W * d)), h0 = Math.max(2, Math.round(H * d)); R.setPixelRatio(1); R.setSize(w0, h0, false); post.size(w0, h0, samples); cam.aspect = W / H; cam.fov = clamp(44 * Math.pow(.47 / cam.aspect, .35), 36, 50); cam.updateProjectionMatrix(); w.haloMat.uniforms.uPx.value = h0 * .87; size.k = h0 / H; size.h = h0; }; size(); new ResizeObserver(size).observe(stage);

  // ---- curtain between days
  const night = $('night'); let locked = false, shut = 0, fadeTo = 0, fade = 1; const wait = ms => new Promise(r => setTimeout(r, TEST ? ms * .2 : ms));
  const card = async (lines, hold = 3200) => { night.innerHTML = ''; for (const t of lines) { const p = document.createElement('p'); p.textContent = t; night.append(p); await wait(60); p.classList.add('in'); await wait(1500); } await wait(hold); for (const p of night.children) p.classList.remove('in'); await wait(900); night.innerHTML = ''; };
  async function endDay() {
    if (locked) return; locked = true; talk.hush('trade'); snd.at('clock'); fadeTo = 1; await wait(1900); trade.endDay(); const L = [ledger(Math.round(s.right), Math.round(s.wrong), s.gain), `This morning, ${rs(Math.floor(s.open || s.purse))}. Now, ${rs(Math.floor(s.purse))}${s.load.length ? `, and ${num(s.load.length)} thing${s.load.length > 1 ? 's' : ''} still unsold` : ''}.`]; let grew = 0; const n = trade.net(); while (s.stage < 4 && n >= GROW[s.stage]) { s.stage++; grew = 1; } if (grew) { L.push(GROWN[s.stage]); if (s.stage === 4) L.push(FINALE); setTimeout(() => snd.at('grow'), 1600); } await card(L, 2600 + L.join('').length * 14);
    s.day++; s.hour = 6.8; newDay(true); save(); await card([DAWN[(s.day * 5 + 2) % DAWN.length]], 900); fadeTo = 0; locked = false;
  }
  let wet = 0, wetTo = 0, wedding = false; function newDay(home) { trade.newDay(); wetTo = s.day % 5 === 4 ? 1 : 0; wet = wetTo; wedding = dir.day(s.m) || s.day % 4 === 3; w.setStage(s.stage); while (porters.length < wantPorters()) addPorter(); if (home) { const q = w.loc(w.shops.you, 1.6, 3.0); P.x = q.x; P.z = q.z; P.yaw = PI; trail.length = 0; porters.forEach((a, i) => { a.x = P.x + .3; a.z = P.z + 1.3 + i; }); } life.boot = true; }
  newDay(s.day > 1);

  // ---- entering: sound, and the whole screen
  let begun = false; const full = () => { const d = document, el = d.documentElement; if (!phone || d.fullscreenElement || !d.fullscreenEnabled) return; try { const p = el.requestFullscreen({ navigationUI: 'hide' }); p && p.then && p.then(() => { try { screen.orientation.lock('portrait').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { } };
  inp.any = () => { if (!begun) { begun = true; $('title').classList.add('gone'); setTimeout(() => $('title').remove(), 2200); } }; inp.first = e => { snd.start(); hello(); if (e.key && e.key.toLowerCase() === 'f') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (_) { } } else if (!e.key) full(); }; document.addEventListener('visibilitychange', () => { if (snd.c) document.hidden ? snd.c.suspend() : snd.c.resume(); if (document.hidden) save(); });

  // ---- each frame
  // it is always morning here: the working day runs its hours, and the sun only climbs from seven to ten
  const sunAt = h => lerp(6.95, 9.9, clamp((h - 6.8) / (DUSK - 6.8)));
  let t = 0, last = performance.now(), still = 0, push = 0, intro = saved && saved.s ? 1 : 0, fl = 0, stepT = 0, slow = 0, tick = 0, camX = cx(P.z), camZ = P.z, sepia = 0, frameNo = 0; const f3 = new THREE.Vector3(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ray = new THREE.Raycaster();
  const rate = h => h < 11.5 ? 4.7 / 230 : 4.7 / 170;
  let nonC = null;
  function sim(dt) {
    t += dt; U.uTime.value = t; if (begun || TEST) intro = Math.min(1, intro + dt / 3.4); if (!locked && (begun || TEST)) { s.hour += dt * rate(s.hour) * (trade.rest ? 16 : 1); if (s.hour > DUSK) endDay(); }
    // walking
    const i = inp.read(dt); 
    let vx = 0, vz = 0, m = locked ? 0 : i.m; if (m) { const sl = i.wheel ? slope(P.z) * i.y : 0; vx = i.x + sl; vz = i.y; }
    if (P.dg > 0) { P.dg -= dt; if (m) { const k = P.side * 1.5, C = Math.cos(k), N = Math.sin(k); [vx, vz] = [vx * C - vz * N, vx * N + vz * C]; } } // walking round something
    const sp = 2.7 * m * (m > .6 ? 1 : .8); P.vx = damp(P.vx || 0, vx * sp, 11, dt); P.vz = damp(P.vz || 0, vz * sp, 11, dt); const ox = P.x, oz = P.z; P.x += P.vx * dt; P.z += P.vz * dt; P.z = clamp(P.z, -LEN + 3.2, 2.2);
    const hit = (x, z, r) => { const dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz), R = r + .32; if (d < R && d > 1e-4) { P.x = x + dx / d * R; P.z = z + dz / d * R; } }; for (const o of w.obst) if (Math.abs(o[1] - P.z) < 4) hit(...o); for (const a of life.solid) if (!a.hidden && Math.abs(a.z - P.z) < 2) hit(a.x, a.z, .3); for (const v of life.veh) if (Math.abs(v.z - P.z) < 5) for (let k = v.len[0]; k <= v.len[1]; k += .7) hit(v.x + Math.sin(v.yaw) * k, v.z + Math.cos(v.yaw) * k, .72); hit(life.cow.x, life.cow.z, .55); if (life.tram.on && Math.abs(P.x - life.tram.x) < 5.4 && Math.abs(P.z - w.tramZ) < 1.6) P.z = w.tramZ + Math.sign(P.z - w.tramZ) * 1.6;
    const c = cx(P.z), lim = WALK * Math.hypot(1, slope(P.z)); P.x = clamp(P.x, c - lim, c + lim); const rv = Math.hypot(P.x - ox, P.z - oz) / Math.max(dt, .001);
    { const V = Math.hypot(P.vx, P.vz), on = V > .4 ? ((P.x - ox) * P.vx + (P.z - oz) * P.vz) / V : 9; if (m && on < V * dt * .4 && (P.dg > 0 || Math.abs(P.vz) > V * .6)) { P.bl = (P.bl || 0) + dt; P.fr = 0; if (P.bl > .12) { P.bl = 0; if (P.dg > 0) { P.side = -P.side; P.dg = 1.1; } else { P.side = P.side || (-P.vz * (c - P.x) < 0 ? -1 : 1); P.dg = .4; } } } else { P.bl = 0; P.fr = (P.fr || 0) + dt; if (P.fr > 1.6) P.side = 0; } }
    P.walk = damp(P.walk, clamp(rv / 2.5, 0, 1.1), 12, dt); if (rv > .25) P.yaw = dampAngle(P.yaw, Math.atan2(P.vx, P.vz), 11, dt); else if (trade.zone && trade.zone.who && P.walk < .1) P.yaw = dampAngle(P.yaw, Math.atan2(trade.zone.who.x - P.x, trade.zone.who.z - P.z), 5, dt); P.ph += rv * dt * STRIDE / P.scale / Math.max(.55, P.walk); const st = Math.floor(P.ph / PI + .5); if (st !== stepT && rv > .3) { stepT = st; snd.at('step'); if (wet < .3 && rv > 1.3) fx.puff(P.x, .08, P.z, { s: .1, al: .14, l: .8, vy: .12, c: [.8, .8, .8] }); }
    still = rv < .3 ? still + dt : 0; push = damp(push, still > .5 ? 1 : 0, still > .5 ? .9 : 1.8, dt);
    // the porters keep to his footsteps
    const lt = trail[0]; if (!lt || Math.hypot(lt[0] - P.x, lt[1] - P.z) > .15) { trail.unshift([P.x, P.z]); if (trail.length > 60) trail.pop(); } porters.forEach((a, k) => { const p = trail[Math.min(trail.length - 1, 8 + k * 7)], d = p ? Math.hypot(p[0] - a.x, p[1] - a.z) : 0; if (d > .12) { const v = Math.min(d * 3.4, 5.6) * dt; const dx = (p[0] - a.x) / d, dz = (p[1] - a.z) / d; a.x += dx * v; a.z += dz * v; a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 9, dt); gait(a, v / Math.max(dt, .001), dt, 9); } else { a.walk = damp(a.walk, 0, 9, dt); a.yaw = dampAngle(a.yaw, Math.atan2(P.x - a.x, P.z - a.z), 2, dt); } });
    // the street
    wet = damp(wet, wetTo * (s.hour < 16 ? 1 : 0), .25, dt); const nt = now.night; life.update(dt, P, s.hour, nt, wet); if (wedding && s.hour > 13.6 && !life.procession) { wedding = false; life.startProcession(P); } const heard = dir.update(dt, P, s.hour, locked, nt);
    fx.goodsBegin(P.lp || 0); play.update(dt, P, s.hour, nt, wet); fair.update(dt, P, s.hour, nt, wet); birds.update(dt, P, s.hour, nt, wet); trade.update(dt, P, s.hour, locked); s.load.forEach((l, k) => { const a = porters[Math.min(porters.length - 1, Math.floor(k / 4))], j = k % 4, c = Math.cos(a.yaw), n = Math.sin(a.yaw), lx = (j % 2 ? .15 : -.15), lz = j < 2 ? .1 : -.13, y = 1.93 * a.scale + (j > 1 ? .13 : 0) + Math.sin(a.ph * 2) * .012 * a.walk; fx.good(l.g, a.x + (lx * c + lz * n) * a.scale, y, a.z + (-lx * n + lz * c) * a.scale, a.yaw + j * .5, .72); }); fx.update(dt, t); fx.goodsEnd(); fx.moveScarf(P, Math.min(dt, .033), t); fx.flyKites(t, P.z, s.hour > 6.5 && s.hour < 18.7 ? 1 - wet : 0);
    if (trade.petals > 0) { trade.petals -= dt; if (Math.random() < dt * 26) fx.emit({ x: P.x + (Math.random() - .5) * .8, y: 1.6 + Math.random(), z: P.z + (Math.random() - .5) * .8, vy: .3, s: .07, va: 2, vf: 5, c: [0xff9a14, 0xf23b5c, 0xffc83a, 0xffe3ec][Math.random() * 4 | 0], l: 4, gr: 1.4, dr: 1.2, sw: .7, fl: .03 }); }
    if (trade.photo) { trade.photo = 0; fl = 1; sepia = 1; } fl = Math.max(0, fl - dt * 2.2); sepia = Math.max(0, sepia - dt * .28); trade.glow = Math.max(0, (trade.glow || 0) - dt);
    snd.tick({ hour: s.hour, rain: wet, dens: s.hour < 6 ? .3 : s.hour < 11.5 ? 1 : s.hour < 19 ? .8 : .35, z: P.z, listening: heard || trade.doing, dt }); fx.rainMesh.visible = wet > .05; fx.rainM.uniforms.o.value.set(P.x, 0, P.z + 4);
  }
  function draw(dt) {
    w.tell(s.hour); setHour(sunAt(s.hour), post, wet); const e = 1 - Math.pow(1 - intro, 3), near = smooth(-LEN + 34, -LEN + 6, P.z), sea = smooth(-16, 0, P.z); camZ = damp(camZ, P.z, 5.5, dt); camX = damp(camX, lerp(cx(P.z), P.x, clamp(.35 + (1 - (P.zm || 1)) * .9, .3, 1)), 4, dt);
    let hh = lerp(44, 38, push * .8), back = lerp(36, 31.5, push * .8), ahead = 4.5; hh = lerp(hh, 19, near); back = lerp(back, 23, near); ahead = lerp(ahead, 9, near); P.zm = damp(P.zm || 1, inp.zoom, 9, dt); hh *= P.zm; back *= P.zm; ahead *= P.zm; if (window.CAM) [hh, back, ahead] = window.CAM; hh += (1 - e) * 14; back += (1 - e) * 10; hh = lerp(hh, hh - 2, sea); cam.position.set(camX, hh, camZ + back); cam.lookAt(camX, near * 3, camZ - ahead + sea * 1.5); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.uHero.value.set(P.x, P.z, 0, now.night * .5 + trade.glow * .8);
    v3.set(P.x, 1.1, P.z).applyMatrix4(VP); U.uHole.value.set((v3.x * .5 + .5) * R.domElement.width, (v3.y * .5 + .5) * size.h, v3.z * .5 + .5 - .0006); U.uHoleR.value.setScalar(size.h * .085 / (P.zm || 1));
    f3.set(cx(camZ - 9), 0, camZ - 9); lc.position.copy(U.uSun.value).multiplyScalar(70); lc.lookAt(0, 0, 0); lc.updateMatrixWorld(); v3.copy(f3).applyMatrix4(lc.matrixWorldInverse); const tx = 72 / 2048; v3.x = Math.round(v3.x / tx) * tx; v3.y = Math.round(v3.y / tx) * tx; f3.copy(v3).applyMatrix4(lc.matrixWorld); lc.position.copy(f3).addScaledVector(U.uSun.value, 75); lc.updateMatrixWorld(); U.uSM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(lc.projectionMatrix).multiply(lc.matrixWorldInverse);
    crowd.draw(life.list, camZ + 26, camZ - 64 - near * 20, w.lampAt.bind(w), now.night);
    if (!nonC) { const C = new Set(w.casters); nonC = []; w.group.traverse(m => { if ((m.isMesh || m.isPoints || m.isLine) && !C.has(m)) nonC.push(m); }); } if (scale > .8 || frameNo++ % 2 === 0) { const vis = nonC.map(m => m.visible); w.casters.forEach(m => m.material = m.userData.depth); nonC.forEach(m => m.visible = false); R.setRenderTarget(rt); R.clear(); R.render(sc, lc); nonC.forEach((m, i) => m.visible = vis[i]); w.casters.forEach(m => m.material = m.userData.main); }
    fade = damp(fade, fadeTo, fadeTo ? 2.6 : 1.4, dt); const g = post.g; g.uTime.value = t; g.uFade.value = fade < .004 ? 0 : fade > .995 ? 1 : fade; g.uFadeCol.value.setRGB(.045, .03, .06); g.uFlash.value = fl * fl; g.uSepia.value = clamp(sepia * 1.6); g.uDark.value = now.night; R.setRenderTarget(post.main); R.render(sc, cam); post.render(); if (hdr) hdr.draw();
    talk.update(dt, VP, W, H, P);
  }
  const loop = n => { requestAnimationFrame(loop); const raw = (n - last) / 1000; last = n; const dt = clamp(raw, .001, .25), n5 = Math.ceil(dt / .05); for (let i = 0; i < n5; i++) sim(dt / n5); draw(dt); if (raw < .5) { slow = lerp(slow, raw, .04); if (++tick > (slow > .045 ? 24 : 90)) { if (slow > .029 && (samples > 2 || scale > .76)) { if (samples > 2) samples = 2; else scale = Math.max(.75, scale * .9); size(); tick = 0; } else if (slow < .0125 && scale < 1 && tick > 600) { scale = Math.min(1, scale * 1.08); size(); tick = 0; } } } };
  setHour(sunAt(s.hour), post, wet); sim(.016); draw(.016); prog(1); if (!TEST) fadeTo = 0; document.body.classList.add('ready');
  if (TEST) { fade = 0; intro = 1; $('title').remove(); window.G = { P, s, life, play, fair, birds, snd, dir, get hdr() { return hdr; }, trade, talk, w, fx, sim, draw, R, porters, inp, post, endDay, go(z, h, x = 0, n = 60) { P.z = z; P.x = cx(z) + x; camZ = z; camX = cx(z); trail.length = 0; porters.forEach((a, i) => { a.x = P.x + .2; a.z = P.z + 1.4 + i; }); if (h) s.hour = h; life.boot = true; for (let i = 0; i < n; i++) sim(.033); draw(.5); draw(.05); } }; window.ready = true; } else requestAnimationFrame(n => { last = n; loop(n); });
  window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ s }));
}
const hot = window.claude && window.claude.hot; hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
