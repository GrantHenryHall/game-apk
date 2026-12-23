// A sitar recital that lasts all day. Every string, drum and reed is built from arithmetic; every line is written here
// in the grammar of its raga: a free alap over the tanpura, a pulse, then a gat in sixteen beats with tabla, runs that
// come home on the first beat three times over, a jhala, and quiet again.
import { rng, clamp, lerp, TAU, PI } from './util.js';
const SR = 44100, SA = 277.18, r = rng(20), ST = { S: 0, r: 1, R: 2, g: 3, G: 4, m: 5, M: 6, P: 7, d: 8, D: 9, n: 10, N: 11 }, hz = s => SA * Math.pow(2, s / 12);
/* ---- how the lines are written ----
   S r R g G m M P d D n N   the twelve notes; ' octave up, , octave down
   a~b~c  one pluck, the string pulled from note to note (meend)     a3~b  stay three units before the pull
   b^a    a touch of b before a (kan)     a%  slow swaying (andolan)     a*  shaken (gamak)     a"  struck twice (dir)
   x  the high drone strings     /  a sweep over the sympathetic strings     :n  length     -  hold     .  silence            */
const semi = t => { let v = ST[t[0]]; for (const c of t) v += c === "'" ? 12 : c === ',' ? -12 : 0; return v; };
export const tok = t => { const [b, d] = t.split(':'), o = { d: d ? +d : 1, f: '' }; if (b === 'x' || b === '/' || b === '.') { o.k = b; return o; } let q = b; if (q.includes('^')) { const [k, w] = q.split('^'); o.kan = semi(k); q = w; } o.f = q.replace(/[^%*"]/g, ''); o.p = q.replace(/[%*"]/g, '').split('~').map(n => { const h = n.match(/\d+$/); return { s: semi(n), h: h ? +h[0] : 0 }; }); return o; };
const free = l => { let t = 0; return l.trim().split(/\s+/).map(w => { const o = tok(w); o.i = t; t += o.d; return o; }); };
export const line = l => { const n = []; let i = 0; for (const w of l.replace(/\|/g, ' ').trim().split(/\s+/)) { if (w === '-') { if (n.length) n[n.length - 1].d++; } else if (w !== '.') { const o = tok(w); o.i = i; n.push(o); } i++; } n.len = i; return n; };
const run = l => l.split(' ').map(semi);

// al: alap   jo: jor   S, M: the gat and its lower half   A: antara   ti: the cadence said three times   jh: jhala, a note a beat   fl: the second voice alone
export const RAGAS = {
  ahir: { bpm: [70, 92], jb: 138, u: .43, up: 'S r G m P D n', dn: 'n D P m G r S', two: 'flute', long: 1,
    al: ["/:3 D,~n,:3 r%:4 r~S:5 x x:2 G m~G~m:4 r%:4 r~S:5 x x:2", "n, r G r~G~m:6 x G:1 P~m:3 G m~G~r%:6 S:5 x x:2", "G m P:4 x D~P:2 m P D~n~D:5 P:2 m~P~m:3 G m~r%:5 S:5 x x", "m P D:2 n D~n~S':7 x x n r'%:4 r'~S':6 x x", "S':2 n D~n~D:4 P D~P~m:4 G m r%:5 n, D, n,~r~S:7 x x x:2", "S n, D,:2 P,~D,:4 m,~P,:3 D, n,:2 D,~n,~r~S:8 x x:2"],
    fl: ["m:2 P D~n~D:6 P m~P~m:4 G m~r:5 S:6", "S':3 n D~n~D:5 P m~G~m:5 r~S:7"],
    jo: ["S x r x G x m x G m P m G r S x", "G m P x D x n D P D P m G m r x", "D n S' x r' x S' n D P m G r x S x"],
    S: "m - - x G m P~m - | D - P\" m G~m - r - | S - x n, r - n,\" S | r - G m P - m\" G", M: "m - x G r% - - S | n, - D,\" n, r - S - | D, - n, S r - n,\" S | r - G m P - m\" G",
    A: ["m - P D n - D\" n | S' - - x n r' S' - | r'% - S' n D - n\" D | P - m P D - n D", "S' - - n D~n - D P | m - P D P m G m | r% - - S r - n,\" S | r - G m P - m\" G"],
    ti: "P D n D P G m", jh: ["m m P m D P m G m P D n D P m G", "n n S' S' r' S' n D n D P m G r G P"] },
  deshkar: { bpm: [116, 134], jb: 156, u: .36, up: 'S G P D', dn: 'D P G R S', two: 'flute', lively: 1, op: "/:3 S' D~S':4 P D~P~G:4 R~S:3 x",
    al: ["/:2 D:5 P G~P~D:5 P:2 x G P G~R~S:6 x x:2", "S G P D~S'~D:6 P:2 x G P D P~G:3 R~S:5 x x:2", "S D, S~R~S:4 G:2 P~G:4 x D, S~G~R~S:6 x x", "P D S'~R'~S':6 x D S'~D:4 P G P~D~P:4 G R~S:6 x x:2"],
    fl: ["G P D:3 S'~D:5 P G P~D~P:5 G R~S:6", "S':3 D S'~D~P:6 G P~G:4 R~S:6"],
    jo: ["S x G x P x D x S' D P G P D P x", "D x P x G P D P G x R x S x x x"],
    S: "D - - x P D S' D | P - G\" P D~P - G - | R - S x S - G\" P | S' - D P D P G P", M: "D - P G P - - x | G - R\" S D, - S - | S - G P G - G\" P | S' - D P D P G P",
    A: ["P - G\" P S' - - x | D - S' R' S' - - - | D S' R' G' R' - S' - | D - S' D P - G P", "S' - - D S' R'~S' - D | P - G P D~S' - D P | G - R S S - G\" P | S' - D P D P G P"],
    ti: "S' D P G P D", jh: ["D D P D S' S' D P D P G P G R S P", "S' S' R' S' G' R' S' D S' D P G P D S' P"] },
  sarang: { bpm: [114, 130], jb: 152, u: .36, up: 'S R m P N', dn: 'n P m R S', two: 'harmonium', lively: 1, op: "/:3 R m P n~P:4 m P~m~R:4 S:3 x",
    al: ["R~m~R:6 N, S:4 x R m P~m:3 R:2 N,~S:6 x x:2", "R m P:4 x n~P:4 m P m~R:4 N, R~S:6 x x:2", "n, P, N,:2 S:2 R:4 m R~m~R:3 S N, S:6 x x", "m P N:2 S':5 x R'~S':3 n~P:4 m P n~P~m:4 R:3 S:6 x x:2"],
    fl: ["R m P:3 n~P:5 m P~m~R:5 N, S:6"], jo: ["N, x S x R x m x P m R m R x S x", "R m P x n P m x P m R x N, x S x"],
    S: "R - - x m P n P | m - R\" m R~S - N, - | S - x P, N, - S\" R | m - P n P m R\" S", M: "R - m R S - - x | N, - P,\" N, S - R - | m - R S N, - S\" R | m - P n P m R\" S",
    A: ["m - P\" N N - S' - | N - S' R' S' - - x | N S' R' m' R' - S' - | n - P m P - N -", "S' - - R' S'~n - P - | m - P n P~m - R - | S - N, R S - S\" R | m - P n P m R\" S"],
    ti: "m P n P m R", jh: ["R R m R P m n P m P m R m R N, S", "P N S' S' R' S' n P n P m R m R S S"] },
  bhim: { bpm: [70, 88], jb: 134, u: .44, up: 'S g m P n', dn: 'n D P m g R S', two: 'sarangi',
    al: ["n, S m~g~m:6 x P m~P~g:4 m:2 g~R~S:6 x x:2", "g m P:4 x n~D~P:5 m P g~m:3 P~g~m:3 g R~S:6 x x:2", "S:2 n, D,~P,:4 n,:2 S~g~R~S:6 x m g R~S:6 x x", "m P n:2 S'~n~S':6 x g'~R'~S':5 n D~P:4 m P~g:4 R~S:6 x x:2"],
    fl: ["P:3 n~D~P:5 m P~g~m:5 g R~S:6"], jo: ["n, x S x g x m x P m g m g R S x", "m P n x D P m x P g m g R x S x"],
    S: "m - - x P g m P | n - D\" P m~g - m - | g - R S n, - S\" g | m - P n D P m\" g", M: "m - g m g R S - | n, - D,\" P, n, - S - | n, S g R S - S\" g | m - P n D P m\" g",
    A: ["P - g\" m P - n - | S' - - x n S' g' R' | S' - n S' n D P - | m P n - P - n -", "S' - - n S'~n - D P | m - P n D P m g | m - g R S - S\" g | m - P n D P m\" g"],
    ti: "P n D P g m", jh: ["m m P m n D P m P m g m g R S g", "P n S' S' g' R' S' n S' n D P m g m g"] },
  yaman: { bpm: [70, 88], jb: 134, u: .45, up: 'S R G M D N', dn: 'N D P M G R S', two: 'sarangi',
    al: ["N, R G:5 x R G~M~G:5 R:2 N, R~S:6 x x:2", "G M P~M~P:6 x M G:2 P~R:4 G R N,~R~S:6 x x:2", "S N, D,~N,:4 R G R~G~R:4 S:2 N, D,~N,~R~S:7 x x", "M D N:3 D~N~S':6 x R'~N:3 D N~D~P:4 M G P~R:3 S:6 x x:2"],
    fl: ["G:3 M~D~P:5 M G P~R~G:5 R N,~R~S:6"], jo: ["N, x R x G x M x D N D P M G R x", "G M D x N D P x M G R G R x S x"],
    S: "G - - x M P M G | R - G\" M P~R - G - | R - S x N, - N,\" R | G - M D N D P\" M", M: "G - R G R - S - | N, - D,\" N, R - S - | N, - R G R - N,\" R | G - M D N D P\" M",
    A: ["M - G\" M D - N - | S' - - x N R' S' - | N R' G' R' S' - N D | N - D P M - D N", "S' - - N R'~S' - N D | P - M D N D P M | G - R S N, - N,\" R | G - M D N D P\" M"],
    ti: "M D N D P M G", jh: ["G G M G P M G R G M D N D P M R", "N N S' S' R' S' N D N D P M G R G M"] },
  puriya: { bpm: [66, 82], jb: 130, u: .45, up: 'S r G M d N', dn: 'N d P M G r S', two: 'shehnai',
    al: ["N, r G:2 M~P:6 x M G M~r:3 G r~S:6 x x:2", "P:3 d~P:4 M G M~r~G:5 r N, r~S:6 x x:2", "S N, d,~N,:4 r:3 G r~S:5 x N, r G~M~G:3 r~S:6 x x", "M d N~S':6 x r'~S':4 N d~N~d:3 P:4 M G M~r~G:3 r~S:6 x x:2"],
    fl: ["P:4 d~P:4 M G M~r~G:5 r~S:6"], jo: ["N, x r x G x M x P x M G M r G x", "M d N x d P M x G M r G r x S x"],
    S: "P - - x M d P M | G - M\" r G - M - | G - r S N, - r\" G | M - d N d P G\" M", M: "P - M G M - r - | G - r\" S N, - S - | N, - r G r - r\" G | M - d N d P G\" M",
    A: ["M - G\" M d - N - | S' - - x N r' S' - | N r' G' r' S' - N d | N - d P M - d N", "S' - - N r'~S' - N d | P - M d P M G M | r - G r S - r\" G | M - d N d P G\" M"],
    ti: "N d P M G M P", jh: ["P P M P d P M G M d N d P M G M", "N N S' S' r' S' N d N d P M G r G M"] },
  bageshri: { bpm: [62, 78], jb: 126, u: .48, fifth: -7, up: 'S g m D n', dn: 'n D m g R S', two: 'flute',
    al: ["D, n, S~m:7 x g m~g:3 R~S:7 x x:2", "S g m~D~m:6 x n~D:4 m P D~m~g:4 m g~R~S:7 x x:2", "S:2 n, D,~n,~D,:5 m,~D,:4 n,:2 S:5 x g m~g~R~S:7 x x", "g m D n~S':7 x g'~R'~S':5 n D~n~D:4 m:2 P D~m~g:4 R~S:7 x x:2"],
    fl: ["m:3 D n~D:6 m P D~m~g:6 R~S:7", "S':4 n D~n~D:6 m g~m~g:5 R~S:7"], jo: ["D, x n, x S x g x m x D m g R S x", "m D n x S' n D x m P D m g R S x"],
    S: "m - - x D n D m | g - m\" D n~D - m - | g - R S D, - n,\" S | g - m D n D m\" g", M: "m - g m g R S - | D, - n,\" D, m, - D, - | n, - S g R S n,\" S | g - m D n D m\" g",
    A: ["g - m\" D n - D - | S' - - x D n S' - | n S' g' R' S' - n D | m - D n D - n -", "S' - - n S'~D - n D | m - P D m g m - | g - R S S - n,\" S | g - m D n D m\" g"],
    ti: "m D n D g m", jh: ["m m D m n D m g m D n D m g R S", "n n S' S' g' R' S' n S' n D m g m D g"] },
  darbari: { bpm: [56, 64], jb: 0, u: .52, up: 'S R m P d n', dn: 'd n P m P g m R S', two: 'sarangi',
    al: ["S:3 R~S:3 d,%:5 n,~P,:4 m, P, d,%:4 n, S:7 x x:2", "n, S R:5 x g%:7 m R~S:7 x x:2", "R m P~m~P:5 x d%:5 n~P:4 m P g%:6 m~R:3 S:6 x x:2", "m P d%:3 n~S':7 x R'~S':3 d%:4 n~P:4 g%:4 m~R~S:7 x x:2"],
    fl: ["R:3 g%:6 m R~S:7", "P:3 n~P:4 m P g%:6 m~R~S:8"], jo: ["S x R x g m R x S x d, n, S x R x", "m P d n P x m P g m R x S x x x"],
    S: "R - - x g% - m R | S - d,\" n, S - R - | g% - m R S - n,\" S | R - m P n P g m", M: "R - S - d,% - n, P, | m, - P,\" d, n, - S - | R - g m R S n,\" S | R - m P n P g m",
    A: ["m - P\" d n - S' - | S' - - x n S' R' - | g'% - m' R' S' - d n | P - m P d - n -", "S' - - R' S' - d n | P - m P g% - m - | R - S - S - n,\" S | R - m P n P g m"],
    ti: "n P m P g m R", jh: [] },
  desh: { bpm: [110, 128], jb: 150, u: .36, up: 'S R m P N', dn: 'n D P m G R S', two: 'santoor', lively: 1, op: "/:3 R m P N S':3 n~D~P:4 m~G~R:3 S:3 x",
    al: ["/:2 R m P:3 n~D~P:6 x D m~G~R:6 G N,~S:6 x x:2", "S R m~G~R:5 x P m~G~R:4 G S N,~S:6 x x:2", "R m P N:2 S':6 x R'~n~D:4 P:2 D m~G~R:5 G N,~S:6 x x:2", "P, N, S~R:4 m P~m~G~R:5 x n D P:3 m~G~R:5 S:6 x x:2"],
    fl: ["R m P:2 N S':5 n~D~P:5 D m~G~R:6 S:5"], jo: ["R x m x P x N x S' n D P m G R x", "R m P x D m G R G x N, x S x x x"],
    S: "R - - x m P D m | G~R - R\" m P - D m | G - R - G - N,\" S | R - m P n D m\" G", M: "R - G R G - S - | N, - P,\" N, S - R - | m - G R G - N,\" S | R - m P n D m\" G",
    A: ["m - P\" N N - S' - | N - S' R' S' - - x | R' - m' G' R' - S' - | n - D P m - P N", "S' - - R' n - D P | D - m G R - m P | D m G R G - N,\" S | R - m P n D m\" G"],
    ti: "n D P m G R", jh: ["R R m R P m D m G R m P n D P G", "P N S' S' R' S' n D P D m G R m P G"] },
  khamaj: { bpm: [118, 138], jb: 158, u: .36, up: 'S G m P D N', dn: 'n D P m G R S', two: 'santoor', lively: 1, op: "/:3 G m P D n~D:3 P D m~G:4 R~S:3 x",
    al: ["/:2 G m P:3 D n~D:4 P D m~G:5 x R~S:5 x x:2", "S' n~D:4 P D~P m~G:5 x G m P D~m~G:4 R~S:5 x x:2"], fl: ["G m P:3 D n~D:4 P m~G:5 R~S:5", "S':3 n D~n~D:4 P D~m~G:5 R~S:5"],
    jo: ["G x m x P x D x n D P m G m P x", "S' x n D P x m G m P D m G R S x"],
    S: "G - - x m P D m | G - R\" S G~m - G - | S - G m P - D\" n | D - P m G m P\" m", M: "G - m G R - S - | N, - S\" G R - S - | S G m P D - n\" D | P - D m G m P\" m",
    A: ["m - D\" N S' - - x | N - S' R' S' - n - | S' G' m' G' R' - S' - | n - D P m - D N", "S' - - R' S'~n - D P | m - P D m - G - | S - G m P - D\" n | D - P m G m P\" m"],
    ti: "D n D P D m G", jh: ["G G m G P m G m D D P D n D P m", "S' S' R' S' G' R' S' n D P D n D P m G"] },
};
// the theater street: a stage harmonium, and a tune that everybody has heard through a wall
Object.assign(RAGAS, {
  kafi: { bpm: [120, 140], jb: 158, u: .36, up: 'S R g m P n', dn: 'n D P m g R S', two: 'harmonium', lively: 1, op: "/:3 g m P n D~P:4 m P~m~g:4 R~S:3 x",
    al: ["/:2 g m P:3 D n~D~P:5 x m P~m~g:5 R~S:5 x x:2", "S' n~D~P:4 m P~m~g:5 x R g m~g~R:4 S:5 x x:2"], fl: ["m P n:3 D~P:4 m P~g:4 R~S:5", "S':3 n D~n~D:4 P m~P~m:4 g R~S:5"],
    jo: ["S x R x g x m x P x D P m g R x", "P x D x n D P D m x g x R x S x"],
    S: "P - - x m P D P | g - R\" g m - P - | g - R x S - n,\" S | R - g m P D m\" g", M: "P - m P g R - x | S - n,\" S R - g - | m - P D n - D\" P | g - R g m P g\" m",
    A: ["m - P\" n S' - - x | n - S' R' g' - R' S' | n S' R' S' n - D P | m - P D n - D n", "S' - - n D n~D - P | m - P D m~P - g R | S - R g R - S\" R | g - m P D P g\" m"],
    ti: "n D P m g m P", jh: ["P P m P D D P m g g R g m P m g", "S' S' n S' R' R' S' n D n D P m P g m"] },
  // the lane with the well: five notes, and a good deal of air between them
  durga: { bpm: [108, 126], jb: 150, u: .38, up: 'S R m P D', dn: 'D P m R S', two: 'santoor', lively: 1, op: "/:3 m P D S'~D:4 P D~P~m:4 R~S:4 x",
    al: ["/:2 R m P:3 D~P~m:6 x R m R~S:6 x x:2", "S R m~P~m:5 P:2 x D S'~D~P:5 m~R~S:6 x x:2"], fl: ["R m P:3 D~P:5 m P~m~R:5 S:6", "S':3 D S'~D~P:6 m P~m:4 R~S:6"],
    jo: ["S x R x m x P x D x P m P m R x", "D x P x m P D P m x R x S x D, S"],
    S: "m - - x R m P m | D - P\" D S'~D - P - | m - R x S - D,\" S | R - m P D P m\" P", M: "m - R m R S - x | D, - S\" R S - D, - | S - R m R - S\" R | m - P D m P D\" P",
    A: ["m - P\" D S' - - x | D - S' R' S' - - - | D S' R' m' R' - S' - | D - P m P - D S'", "R' - - S' D S'~D - P | m - P D m~P - m R | S - R m R - S\" R | m - P D S' D P\" D"],
    ti: "S' D P D P R m", jh: ["m m R m P P m P D D P D P m R P", "S' S' D S' R' R' S' D S' D P D P m P D"] },
});
// each street has its own band; when there is nothing of its own for the hour, it plays what the others play
export const PLACES = { second: { morning: ['kafi', 'khamaj'], noon: ['kafi'], night: ['yaman', 'puriya'], rain: ['kafi', 'desh'] }, third: { morning: ['durga', 'ahir'], noon: ['durga'], night: ['bageshri'], rain: ['durga'] } };
export const SLOTS = { morning: ['deshkar', 'khamaj'], noon: ['sarang'], after: ['khamaj', 'desh'], dusk: ['yaman', 'puriya'], night: ['bageshri', 'darbari'], rain: ['desh'] };
const DAY = [[0, 'night'], [4.5, 'morning'], [11.3, 'noon'], [14.3, 'after'], [17.2, 'dusk'], [20.5, 'night']];

// ---- the strings: made partial by partial, so that they are exactly in tune, and so that the buzz of the bridge can be drawn --------------
const level = (d, g, a = .01, b = .3) => { let e = 0, m = 1e-6; const A = SR * a | 0, B = Math.min(d.length, SR * b | 0); for (let i = A; i < B; i++) e += d[i] * d[i]; const k = g / Math.sqrt(e / (B - A) + 1e-12); for (let i = 0; i < d.length; i++) { d[i] *= k; m = Math.max(m, Math.abs(d[i])); } if (m > 1) for (let i = 0; i < d.length; i++) d[i] /= m; return d; };
function wire(f, sec, o) { // o: t60, damp Hz, pick, p tilt, J buzz, fc [from, to, seconds], rise, fall, up (the buzz climbs first), click
  const n = SR * sec | 0, B = 128, nb = Math.ceil(n / B), out = new Float32Array(nb * B), K = Math.min(o.kmax || 56, Math.floor(9800 / f)), gj = new Float32Array(nb), lf = new Float32Array(nb), bw = o.bw || .62;
  for (let b = 0; b < nb; b++) { const t = (b + 1) * B / SR; gj[b] = o.J * (1 - Math.exp(-t / o.rise)) * Math.exp(-t / o.fall); lf[b] = Math.log2(o.fc[1] + (o.fc[0] - o.fc[1]) * Math.exp(-t / o.fc[2]) * (o.up ? 1 - Math.exp(-t / o.up) : 1)); }
  for (let k = 1; k <= K; k++) {
    const fk = f * k * Math.sqrt(1 + (o.B || 1.2e-5) * k * k), L = Math.log2(fk), body = 1 + .7 * Math.exp(-(((fk - 330) / 130) ** 2)) + .55 * Math.exp(-(((fk - 980) / 300) ** 2)) + .5 * Math.exp(-(((fk - 2500) / 800) ** 2)), a0 = (Math.abs(Math.sin(PI * k * o.pick)) + .07) / Math.pow(k, o.p) * body, dk = 6.91 / o.t60 * (1 + Math.pow(fk / o.damp, 1.25)), w = TAU * fk / SR, c = 2 * Math.cos(w), ph = -k * k * .05 + r() * .7, bf = r.f(.5, 3.2) * TAU, bd = r.f(.05, .24), bp = r() * 6;
    let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w), a = 0; for (let b = 0; b < nb; b++) { const t = (b + 1) * B / SR, q = (L - lf[b]) / bw, A = (a0 * Math.exp(-dk * t) + (q * q < 9 ? gj[b] * Math.exp(-q * q) * body * .5 : 0)) * (1 + bd * Math.cos(bf * t + bp)), da = (A - a) / B; for (let i = b * B, e = i + B; i < e; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; a += da; out[i] += y * a; } if (t > .4 && A < 2e-5) break; }
  }
  if (o.click) { let l = 0, h = 0, p = 0; for (let i = 0; i < 1400; i++) { const x = r() * 2 - 1, t = i / SR; h = x - l; l += (x - l) * .5; p += TAU * 340 / SR; out[i] += (h * Math.exp(-t / .0016) * 1.0 + Math.sin(p) * Math.exp(-t / .009) * .5) * o.click; } }
  for (let i = 0, e = SR * .3 | 0; i < e; i++) out[out.length - 1 - i] *= i / e; return out;
}
function modes(sec, list, noise = 0, nd = .004, lp = .8) { const n = SR * sec | 0, o = new Float32Array(n); for (const [f, a, t60, gl = 0] of list) { let p = 0, e = a; const k = Math.pow(.001, 1 / (t60 * SR)); for (let i = 0; i < n; i++) { p += TAU * f * (1 + gl * Math.exp(-i / (SR * .03))) / SR; o[i] += Math.sin(p) * e; e *= k; } } let y = 0; for (let i = 0; i < Math.min(n, nd * SR * 7); i++) { y += (r() * 2 - 1 - y) * lp; o[i] += y * noise * Math.exp(-i / (nd * SR)); } for (let i = 0; i < 24; i++) o[i] *= i / 24; for (let i = 0; i < 500; i++) o[n - 1 - i] *= i / 500; let m = 1e-6; for (const v of o) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) o[i] /= m; return o; }
let KIT = null;
export function makeKit() {
  if (KIT) return KIT; const K = KIT = { sitar: [], santoor: [], tan: {}, tb: {} };
  for (const s of [-10, -5, 0, 5, 10, 15, 20]) K.sitar.push([s, level(wire(hz(s), 4.1 - Math.max(0, s) * .06, { t60: 4.4 - s * .05, damp: 2600, pick: .125, p: .90, J: .27, fc: [4600, 1250, .46], rise: .014, fall: 1.05, click: .8 }), .20)]);
  { const a = wire(hz(12), 1.7, { t60: 2.0, damp: 4200, pick: .09, p: .62, J: .5, fc: [6500, 2600, .2], rise: .006, fall: .4, click: 1.1 }), b = wire(hz(24), 1.7, { t60: 1.7, damp: 5200, pick: .1, p: .7, J: .3, fc: [7000, 3000, .2], rise: .006, fall: .4, click: .8 }), d = SR * .009 | 0; for (let i = a.length - 1; i >= d; i--) a[i] = a[i] * .9 + b[i - d] * .8; K.chik = level(a, .17, .005, .2); }
  for (const s of [-5, -7, -12, -24]) K.tan[s] = level(wire(hz(s), 5.2, { t60: 8, damp: 2400, pick: .29, p: 1.02, J: .42, fc: [s < -20 ? 2100 : 2700, 700, 1.7], up: .30, rise: .22, fall: 2.1, bw: .8 }), .16, .1, 1.2);
  for (const s of [0, 7, 14, 21]) { const f = hz(s + 12), L = []; for (const dt of [-.0008, 0, .0009]) for (let k = 1; k <= 8; k++) if (f * k < 14000) L.push([f * k * Math.sqrt(1 + .00012 * k * k) * (1 + dt), .33 / Math.pow(k, .95), 2.0 / Math.pow(k, .62)]); K.santoor.push([s, modes(1.8, L, .2, .003)]); }
  const T = K.tb, F = SA; T.man = modes(.9, [[3120, .5, .75], [3141, .45, .7], [4870, .34, .4], [7310, .22, .22], [9150, .12, .12]], .5, .001); T.shut = modes(.09, [[3120, .5, .05], [4870, .5, .04], [7310, .4, .03]], .8, .002); T.ghu = modes(.16, [[5230, .4, .07], [6120, .4, .09], [7480, .35, .06], [8630, .3, .05], [9900, .2, .04]], 1, .012, .95); // the small drum is tuned to Sa, and its overtones, alone among drums, are in tune
  T.na = modes(.7, [[F, .10, .16], [F * 2, .80, .55], [F * 3, .70, .42], [F * 4, .36, .28], [F * 5, .24, .18], [F * 7.1, .12, .06]], .6, .0022); T.tin = modes(.95, [[F, .85, .85], [F * 2, .36, .46], [F * 3, .16, .26], [F * 4, .07, .14]], .3, .002); T.tun = modes(1.2, [[F, 1, 1.15, .03], [F * 2, .14, .4], [F * 3, .05, .2]], .16, .003);
  T.te = modes(.10, [[F * 1.32, .34, .05], [F * 2.7, .3, .035], [F * 5.1, .16, .02]], 1.3, .006, .62); T.ke = modes(.12, [[168, .5, .05], [390, .34, .03], [720, .2, .02]], 1.2, .008, .30);
  for (const [k, f0, f1, tc, bk] of [['ge', 84, 99, .10, 0], ['gee', 80, 136, .12, 1]]) { const n = SR * .85 | 0, d = new Float32Array(n); let p = 0, y = 0; for (let i = 0; i < n; i++) { const t = i / SR, g = 1 - Math.exp(-Math.max(0, t - .03) / tc), f = f0 + (f1 - f0) * g * (bk ? Math.exp(-Math.max(0, t - .24) / .22) : 1) + 46 * Math.exp(-t / .009); p += TAU * f / SR; y += (r() * 2 - 1 - y) * .16; d[i] = Math.tanh((Math.sin(p) + .34 * Math.sin(p * 2 + .4) + .12 * Math.sin(p * 3)) * 2.1 * Math.exp(-t / .24) * Math.min(1, i / 40)) + y * 1.1 * Math.exp(-t / .006); } let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= Math.min(1, (n - i) / 2000) / m; T[k] = d; }
  { const n = SR * 5.3 | 0, d = new Float32Array(n); let l = 0; for (let k = 0; k < 90; k++) { const a = r() * (n - 200) | 0, v = Math.pow(r(), 4) * .9 + .05, L = r.i(6, 40); for (let i = 0; i < L * 4; i++) d[a + i] += (r() * 2 - 1) * v * Math.exp(-i / L); } for (let i = 0; i < n; i++) { l += (r() * 2 - 1 - l) * .2; d[i] += l * .05; } K.dust = d; } return K;
}
const near = (set, s) => set.reduce((a, b) => Math.abs(b[0] - s) < Math.abs(a[0] - s) ? b : a), ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
// the height of a pulled string, in semitones, at each moment
function pull(p, dur, u) { if (p.length < 2) return () => p[0].s; const H = p.slice(0, -1).map(q => (q.h || .8) * u), sum = H.reduce((a, b) => a + b, 0), k = Math.min(1, dur * .56 / sum), seg = []; let t = 0; H.forEach((h, i) => { h *= k; const gl = clamp(h * .62, .05, .42); seg.push([t + h - gl, gl, p[i].s, p[i + 1].s]); t += h; }); const f = x => { let v = p[0].s; for (const [a, g, , b] of seg) if (x > a) v = lerp(v, b, ease((x - a) / g)); return v; }; f.end = t; return f; }

export class Music {
  constructor(c, out, rev) {
    this.c = c; const K = makeKit(), ab = d => { const b = c.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; }, map = o => Object.fromEntries(Object.entries(o).map(([s, d]) => [s, ab(d)])); this.k = { sitar: K.sitar.map(([s, d]) => [s, ab(d)]), santoor: K.santoor.map(([s, d]) => [s, ab(d)]), tan: map(K.tan), tb: map(K.tb), chik: ab(K.chik), dust: ab(K.dust) };
    const G = (v, to) => { const g = c.createGain(); g.gain.value = v; to && g.connect(to); return g; }, PN = (v, to) => { if (!c.createStereoPanner) return G(1, to); const p = c.createStereoPanner(); p.pan.value = v; p.connect(to); return p; }, F = (type, f, q, g, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = g; b.connect(to); return b; };
    // an old record, well kept: a hair of wow, the very top and bottom taken off
    const wow = c.createDelay(.05), lf = c.createOscillator(), ld = G(.00016); wow.delayTime.value = .004; lf.frequency.value = 1.3; lf.connect(ld).connect(wow.delayTime); lf.start(); { const n = 1025, k = new Float32Array(n), w = c.createWaveShaper(); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 1.5, a = Math.abs(x); k[i] = Math.sign(x) * (a < .5 ? a : .5 + .36 * Math.tanh((a - .5) / .36)); } w.curve = k; wow.connect(G(.80 / 1.5)).connect(w).connect(out); } this.bus = F('highpass', 55, .6, 0, F('lowpass', 9800, .5, 0, F('peaking', 420, .7, -2.5, F('highshelf', 1900, 1, 1.5, wow))));
    const D = c.createBufferSource(); D.buffer = this.k.dust; D.loop = true; D.connect(G(.010, out)); D.start();
    this.lead = G(1, this.bus); this.back = G(1, this.bus); this.drum = G(1, this.bus); for (const [b, v] of [[this.lead, .36], [this.back, .5], [this.drum, .14]]) b.connect(G(v, rev));
    this.tarab = c.createConvolver(); this.tarab.normalize = true; this.tarab.connect(G(.105, this.lead)); this.sit = G(1); this.sit.connect(PN(-.14, this.lead)); this.sit.connect(this.tarab); this.chk = G(1); this.chk.connect(PN(.30, this.lead)); this.chk.connect(G(.35, this.tarab));
    this.tp = [-.75, .55, .8, -.35].map(v => PN(v, this.back)); this.dy = PN(.24, this.drum); this.by = PN(-.10, this.drum); this.sn = [PN(.30, this.back), PN(.55, this.back)]; this.sn[0].connect(this.tarab);
    const V = PN(.34, this.back); this.v = { flute: F('peaking', 2400, .8, 3, V), sarangi: F('peaking', 620, 1.6, 6, F('peaking', 1350, 1.8, 6, F('peaking', 2900, 1.6, 5, F('lowpass', 5200, .5, 0, V)))), harmonium: F('peaking', 900, 1, 4, F('peaking', 2300, 1.2, 4, F('lowpass', 5200, .5, 0, V))), shehnai: F('peaking', 1250, 1.8, 8, F('peaking', 2700, 1.8, 8, F('highpass', 300, .5, 0, F('lowpass', 6500, .5, 0, V)))) };
    const pw = h => { const n = h.length + 1, a = new Float32Array(n), b = new Float32Array(n); h.forEach((v, i) => { const q = i * i * .35; a[i + 1] = v * Math.sin(q); b[i + 1] = v * Math.cos(q); }); return c.createPeriodicWave(a, b); }, ser = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1)); this.pw = { flute: pw([1, .42, .22, .09, .05, .02]), sarangi: pw(ser(26, k => Math.pow(k, -.85) * (k % 2 ? 1 : .8))), harmonium: pw(ser(22, k => Math.pow(k, -.7) * (k % 2 ? 1 : .62))), shehnai: pw(ser(20, k => Math.pow(k, -.45) * (k % 2 ? 1 : .55))) };
    this.air = c.createBuffer(1, SR * 2, SR); const nd = this.air.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1;
    this.q = []; this.tanI = 0; this.vis = {}; this.slot = null; this.F = []; this.i = 0; this.tal = false; this.voices = 0;
  }
  note(t, k, s) { if (this.log) this.log.push([t, k, s]); }
  // thirteen thin wires under the played ones, tuned to the raga, answering whatever they hear
  tune(R) { const sc = [...new Set([...run(R.up), ...run(R.dn)])].sort((a, b) => a - b); this.sc = sc; this.job = this.stringing(sc); }
  *stringing(sc) { const n = SR * 2.2 | 0, D = [new Float32Array(n), new Float32Array(n)]; for (let i = 0; i < 15; i++) for (const h of [1, 2, 3]) { const s = sc[i % sc.length] + 12 * Math.floor(i / sc.length), f0 = hz(s) * h; if (f0 > 5200) continue; for (const d of D) { const w = TAU * f0 * (1 + (r() - .5) * .0012) / SR, cw = 2 * Math.cos(w), dc = Math.pow(.001, 1 / (SR * lerp(2.5, 1.4, i / 15) / Math.sqrt(h))), p = r() * TAU; let y1 = Math.sin(p - w), y2 = Math.sin(p - 2 * w), e = [.5, .42, .3][h - 1]; for (let t = 0; t < n; t++) { const y = cw * y1 - y2; y2 = y1; y1 = y; d[t] += t < 9000 ? y * e * (1 - Math.exp(-t / 1500)) : y * e; e *= dc; } yield; } } const b = this.c.createBuffer(2, n, SR); D.forEach((d, k) => { for (let t = 0; t < 4000; t++) d[n - 1 - t] *= t / 4000; b.copyToChannel(d, k); }); this.tarab.buffer = b; }
  play(buf, t, rate, g, dest, stop, off = 0) { const c = this.c, s = c.createBufferSource(), a = c.createGain(); s.buffer = buf; if (rate.length) s.playbackRate.setValueCurveAtTime(rate, t, rate.dur); else s.playbackRate.setValueAtTime(rate, t); if (off) { a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .006); } else a.gain.setValueAtTime(g, t); s.connect(a).connect(dest); s.start(t, off); if (stop) { a.gain.setTargetAtTime(0, t + stop, .06); s.stop(t + stop + .4); } this.voices++; s.onended = () => this.voices--; return { a: a.gain, s, t }; }
  // ---- the sitar: one string sings, so each new note silences the last
  pluck(t, o, dur, g, u = .4) {
    if (o.f.includes('"')) { this.pluck(t, { ...o, f: '' }, dur / 2, g * .86, u); this.pluck(t + dur / 2, { ...o, f: '' }, dur / 2, g * .7, u); return; }
    const p = o.p, hi = Math.max(...p.map(q => q.s)), [b, buf] = near(this.k.sitar, (p[0].s + hi) / 2), plain = p.length < 2 && !o.f && o.kan === undefined && dur < .7; let rate;
    if (plain) rate = Math.pow(2, (p[0].s - b) / 12); else { const f = pull(p, dur, u), len = Math.min(3.6, Math.max(dur * 1.15, .5)), n = Math.ceil(len * 160), last = p[p.length - 1].s, sway = o.f.includes('%'), low = (last + 24) % 12 === 3 || (last + 24) % 12 === 8, e = f.end || 0; rate = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * len; let v = f(x) + .07 * Math.exp(-x / .035); if (o.kan !== undefined) v += (o.kan - p[0].s) * (1 - ease((x - .055) / .045)); if (sway) { const y = Math.max(0, x - e - .18); v += (low ? -.62 : .62) * (.5 - .5 * Math.cos(y * TAU * 1.55)) * Math.min(1, y * 2.5) * Math.exp(-y * .22); } else if (o.f.includes('*')) v += .45 * (1 - Math.cos(x * TAU * 5.6)); else { const y = Math.max(0, x - e - .55); v += .10 * (1 - Math.cos(y * TAU * 4.7)) * Math.min(1, y * 1.4) * (len > 1.3 ? 1 : 0); } rate[i] = Math.pow(2, (v - b) / 12); } rate.dur = len; }
    if (this.str) { const L = this.str; L.a.setTargetAtTime(0, Math.max(t - .004, L.t + .01), .016); try { L.s.stop(t + .16); } catch (e) { } } this.str = this.play(buf, t, rate, g, this.sit); this.note(t, 'sitar', p.map(q => q.s));
  }
  hush(t) { if (this.str) { this.str.a.setTargetAtTime(0, t, .25); this.str = null; } }
  chik(t, g, stop = .9) { this.play(this.k.chik, t, 1 + (r() - .5) * .0008, g, this.chk, stop); this.note(t, 'chik', 12); }
  sweep(t, g = .1, down) { const n = 13, S = []; for (let i = 0; i < n; i++) S.push(this.sc[i % this.sc.length] + 12 * Math.floor(i / this.sc.length)); if (down) S.reverse(); S.forEach((s, i) => { const [b, buf] = near(this.k.sitar, s), x = t + i * .052 + i * i * .0011; this.at(x, () => { this.play(buf, x, Math.pow(2, (s - b) / 12), g * (.55 + .45 * i / n), this.sn[i % 2], 1.3, .004); this.note(x, 'tarab', s); }); }); }
  santoor(t, s, dur, g, roll) { const [b, d] = near(this.k.santoor, s), n = roll && dur > .5 ? Math.floor(dur / .082) : 1; for (let i = 0; i < n; i++) this.play(d, t + i * .082 + r() * .005, Math.pow(2, (s - b) / 12), g * (n > 1 ? .45 + .55 * Math.sin((i + .5) / n * PI) : 1), this.sn[i % 2], n > 1 ? .5 : 1.4); this.note(t, 'santoor', s); }
  // ---- the voices that are blown or bowed: one breath, one curve
  voice(kind, N, t0, u, g) {
    N = N.filter(n => n.p); if (!N.length) return; const c = this.c, st = N[0].i * u, L = N[N.length - 1], len = (L.i + L.d) * u - st, rel = kind === 'harmonium' ? .12 : .30, tot = len + rel, n = Math.max(4, Math.ceil(tot * 90)), fq = new Float32Array(n), am = new Float32Array(n), P = N.map(o => ({ o, a: o.i * u - st, f: pull(o.p, o.d * u, u), e: o.p[o.p.length - 1].s })); let j = 0; const vib = { flute: [5.0, .16], sarangi: [5.6, .20], harmonium: [0, 0], shehnai: [5.4, .18] }[kind], gl = { flute: .07, sarangi: .10, harmonium: .008, shehnai: .06 }[kind], dip = { flute: .30, sarangi: .16, harmonium: .10, shehnai: .22 }[kind];
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * tot; while (j < P.length - 1 && x >= P[j + 1].a - gl * .5) j++; const q = P[j], y = x - q.a, d = q.o.d * u, pr = P[j - 1]; let v = q.f(Math.max(0, y)); if (pr) v = lerp(pr.e, v, ease((y + gl * .5) / gl)); if (q.o.f.includes('%')) { const z = Math.max(0, y - .15); v += -.55 * (.5 - .5 * Math.cos(z * TAU * 1.5)) * Math.min(1, z * 2); } const h = y - (q.f.end || 0) - .45; if (h > 0 && d > .9) v += vib[1] * Math.sin(h * TAU * vib[0]) * Math.min(1, h * 1.3); if (!pr && kind !== 'harmonium') v -= .7 * Math.exp(-Math.max(0, y) / .035); fq[i] = hz(v); const att = Math.min(1, x / (kind === 'sarangi' ? .16 : .07)), sw = .82 + .18 * Math.sin(Math.min(1, Math.max(0, y) / Math.max(.3, d)) * PI); am[i] = g * ease(att) * sw * (1 - (pr ? dip * Math.exp(-(((y + .01) / .028) ** 2)) : 0)) * ease((tot - x) / rel); } am[n - 1] = 0; fq[n - 1] = fq[n - 2];
    const T = t0 + st, a = c.createGain(); a.gain.value = 0; a.gain.setValueCurveAtTime(am, T, tot); a.connect(this.v[kind]); for (const [m, v] of kind === 'harmonium' ? [[1, .5], [2.004, .22]] : kind === 'sarangi' ? [[1, .5], [1.0016, .22]] : [[1, 1]]) { const o = c.createOscillator(); o.setPeriodicWave(this.pw[kind]); o.frequency.setValueCurveAtTime(m === 1 ? fq : fq.map(f => f * m), T, tot); const e = c.createGain(); e.gain.value = v; o.connect(e).connect(a); o.start(T); o.stop(T + tot + .02); this.voices++; o.onended = () => this.voices--; }
    if (kind === 'flute') { const s = c.createBufferSource(), b = c.createBiquadFilter(), e = c.createGain(); s.buffer = this.air; s.loop = true; b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.value = Math.min(3600, fq[n >> 1] * 3); e.gain.value = .11; s.connect(b).connect(e).connect(a); s.start(T); s.stop(T + tot); }
    for (const o of N) this.note(t0 + o.i * u, kind, o.p.map(q => q.s));
  }
  // ---- tabla
  bol(t, b, g) { const T = this.k.tb, h = (n, v, d, rt = 1) => this.play(T[n], t + r() * .003, rt * (1 + (r() - .5) * .008), v * g, d), A = this.dy, B = this.by, ge = v => h(r() < .22 ? 'gee' : 'ge', v, B, r.f(.97, 1.06)); switch (b) { case 'Dha': h('na', .62, A); ge(.40); break; case 'Dhin': h('tin', .56, A); ge(.34); break; case 'Na': case 'Ta': h('na', .60, A); break; case 'Tin': h('tin', .50, A); break; case 'Tun': h('tun', .5, A); break; case 'Ge': h('ge', .32, B); break; case 'Gee': h('gee', .40, B); break; case 'Te': h('te', .42, A); break; case 'Ti': h('te', .34, A, 1.13); break; case 'Ra': h('te', .36, A, .9); break; case 'Ke': h('ke', .42, B); break; default: return; } this.note(t, 'tabla', b); }
  bols(t0, st, str, g, from = 0) { (typeof str === 'string' ? str.split(' ') : str).forEach((b, i) => { if (b === '.') return; const j = from + i, t = t0 + j * st + (r() - .5) * .006, a = j % 16 === 0 ? 1.16 : j % 4 === 0 ? 1 : j % 2 === 0 ? .8 : .66; this.at(t, () => this.bol(t, b, g * a)); }); }
  // teental: four fours, and the third of them hollow. st = a quarter of a beat
  theka(t0, st, g, fast, upto = 64) {
    const SL = [['Dha . . . Dhin . . . Dhin . . Te Dha . . .', 'Dha . . Te Dhin . . . Dhin . Ge . Dha . Ti Te', 'Dha . . . Dhin . Te . Dhin . . . Dha Te Ti Ke'], ['Dha . . . Dhin . . Ge Dhin . . . Dha . . Te', 'Dha . Te Te Dhin . . . Dhin . . Ge Dha . Te .', 'Dha . . Ge Dhin . . . Dhin . Te Te Dha . . .'], ['Dha . . . Tin . . . Tin . . Te Ta . . .', 'Dha . . . Tin . Te . Tin . . . Ta . Ti Te', 'Dha . . Te Tin . . . Tin . . . Ta Te Ti Ke'], ['Ta . . . Dhin . . Ge Dhin . . . Dha . . Ge', 'Ta . Te Te Dhin . . . Dhin . Gee . Dha . . .', 'Ta . . . Dhin . . . Dhin . Te Te Dha . Ge Ge']];
    const FA = [['Dha . . . Dhin . . . Dhin . . . Dha . Te .', 'Dha . Te . Dhin . . . Dhin . Te . Dha . . .'], ['Dha . . . Dhin . Ge . Dhin . . . Dha . . .'], ['Dha . . . Tin . . . Tin . . . Ta . Te .'], ['Ta . . . Dhin . . . Dhin . Ge . Dha . Ge .']]; for (let v = 0; v < 4; v++) this.bols(t0, st, r.pick((fast ? FA : SL)[v]).split(' ').filter((_, i) => v * 16 + i < upto), g, v * 16);
  }
  // keherwa, eight to the bar, the way it is played for a wedding and not for a judge. st = a quarter of a beat
  groove(z, st, g, from = 0, upto = 64) {
    const V = ['Dha . Ge . Na . Te . Na . Ke . Dhin . Na .', 'Dha . Ge Te Na . Te . Na . Ke Te Dhin . Na .', 'Dha . Ge . Na Te Te . Na . Ke . Dhin Ge Na .', 'Dha Te Ge . Na . Te Te Na . Ke . Dhin . Na Ge'], E = ['Dha . Ge . Na . Te . Dha Te Te Ke Dha Ge Na Ge', 'Dha . Ge Te Na Te Ge Na Dha . Gee . Dha Te Te Ke'];
    for (let v = 0; v < 4; v++) { this.bols(z, st, (v === 3 ? r.pick(E) : v === 0 ? V[0] : r.pick(V)).split(' ').filter((_, i) => v * 16 + i < upto && v * 16 + i >= from), g * 1.1, Math.max(from, v * 16)); }
    this.bells(z, st, from, upto);
  }
  bells(z, st, from = 0, upto = 64) { const T = this.k.tb; for (let i = Math.ceil(from / 2) * 2; i < upto; i += 2) { const t = z + i * st + (r() - .5) * .005, k = i % 8; this.at(t, () => { this.play(T.ghu, t, 1 + (r() - .5) * .05, (k === 4 ? .17 : k === 0 ? .11 : .07) * (.85 + r() * .3), this.sn[1]); if (k === 0) this.play(T.shut, t, 1, .07, this.sn[0]); if (k === 4) this.play(T.man, t, 1 + (r() - .5) * .002, .10, this.sn[0]); this.note(t, 'bells', k); }); } }
  rela(t0, st, g, from, to) { const C = ['Dha Te Te Dha Te Te Dha Te', 'Dha Te Ge Na Dha Te Te Ke', 'Ta Te Te Ta Te Te Ta Te', 'Dha Ge Te Te Ge Na Dhin Na', 'Te Te Ke Te Ge Na Ge Na'], o = []; let k = 0; while (o.length < to - from) { o.push(...C[[0, 0, 1, 3, 2, 2, 1, 4][k++ % 8]].split(' ')); } this.bols(t0, st, o.slice(0, to - from), g, from); }
  // said three times; the last word falls on the first beat of the next round, and is left for that round to say. n = steps in the round
  tihai(n, len, room) { const per = Math.min(Math.floor((room - (len - 1)) / 2), len + 6), a = n - (len - 1) - 2 * per; return [a, a + per, a + 2 * per]; }
  tabTihai(t0, st, g, room = 26) { const w = (room < 26 ? ['Te Te Ke Te Dha', 'Dha Te Te Ke Dha', 'Te Ke Ge Na Dha'] : ['Te Te Ke Te Ge Na Ge Na Dha', 'Dha Te Te Ke Dha . Ge Na Dha', 'Dha . Te Te Dha Ge Te Te Dha'])[r.i(0, 2)].split(' '), S = this.tihai(64, w.length, room); S.forEach((a, k) => this.bols(t0, st, k === 2 ? w.slice(0, -1) : w, g * (.86 + k * .09), a)); if (this.tihs) this.tihs.push(['tabla', S.map(a => a + w.length - 1)]); return S[0]; }
  // ---- improvising: up by the way up, down by the way down
  tan(n, from, to, R) {
    const oct = (seq, o) => run(seq).map(s => s + 12 * o), up = [-1, 0, 1].flatMap(o => oct(R.up, o)), dn = [1, 0, -1].flatMap(o => oct(R.dn, o)), ok = s => s >= -5 && s <= 19, go = (a, b) => { const S = b > a ? up : dn, i = S.indexOf(a), j = b > a ? S.indexOf(b) : S.lastIndexOf(b); return i < 0 || j < 0 || j <= i ? null : S.slice(i + 1, j + 1); }; let best = null;
    for (let k = 0; k < 600; k++) { let L = [from], hi = r.i(5, 9), dir = 1, stuck = 0; while (L.length < n && stuck < 24) { const a = L[L.length - 1], pool = (dir > 0 ? up : dn).filter(s => ok(s) && (dir > 0 ? s > a && s <= Math.min(19, hi + 3) : s < a && s >= a - 14)), s = pool.length ? go(a, r.pick(pool)) : null; if (s && s.length > 1) { L.push(...s); stuck = 0; if (dir > 0) hi += r.i(1, 4); } else stuck++; dir = -dir; } if (L.length < n) continue; const e = L[n - 1]; L = L.slice(0, n); if (Math.abs(e - to) <= 3 && e !== to && !(Math.abs(e - to) === 1 && (Math.max(e, to) + 24) % 12 === 11)) return L; if (!best || Math.abs(e - to) < Math.abs(best[n - 1] - to)) best = L; } return best || Array(n).fill(from);
  }
  at(t, f) { this.q.push({ t, f }); this.dirty = true; }
  one(s, d = 1) { return { p: [{ s, h: 0 }], f: '', d }; }
  // ---- the parts of a recital; each returns the moment it ends
  alap(t0, { l, soft = 1 }) {
    const R = this.R, u = R.u; let t = t0; const N = free(l); N.forEach((o, i) => { const d = o.d * u * (1 + (r() - .5) * .14) * (o.d > 4 ? 1.08 : 1), x = t; if (o.k === 'x') this.at(x, () => { this.chik(x, .30 * soft); if (r() < .4) this.at(x + .16, () => this.chik(x + .16, .17 * soft)); }); else if (o.k === '/') this.at(x, () => this.sweep(x, .34)); else if (o.p) { const q = N[i + 1], fin = q && q.k === 'x', D = fin ? d + 2 * u : d, g = (o.d > 2 ? 1.12 : .90) * soft; if (o.d >= 4 && o.p.length < 2 && !o.f && r() < .6) o.kan = this.above(o.p[0].s); this.at(x, () => this.pluck(x, o, D, g, u)); if (o.d >= 5 && r() < .5) { const y = x + d * .62; this.at(y, () => this.chik(y, .15 * soft)); } } t += d; }); return t + r.f(.5, 1.3) * (R.jb ? 1 : 1.5);
  }
  above(s) { const S = this.sc, o = Math.floor(s / 12), i = S.indexOf(((s % 12) + 12) % 12); return i < 0 ? s : i + 1 < S.length ? S[i + 1] + 12 * o : S[0] + 12 * (o + 1); }
  solo(t0, { l }) { const R = this.R, N = free(l), k = R.two === 'santoor' ? 'flute' : R.two, e = N[N.length - 1]; this.at(t0 - .05, () => this.voice(k, N, t0, R.u, this.vg(k))); const end = t0 + (e.i + e.d) * R.u; for (const f of [.45, .8]) { const x = t0 + (end - t0) * f; this.at(x, () => this.chik(x, .16)); } return end + .5; }
  vg(k) { return { flute: .25, sarangi: .29, harmonium: .24, shehnai: .15 }[k]; }
  jor(t0, { l, bpm }) { const N = line(l), st = 30 / bpm; N.forEach(o => { const t = t0 + o.i * st + (r() - .5) * .008; if (o.k === 'x') this.at(t, () => this.chik(t, .23)); else { this.at(t, () => this.pluck(t, o, o.d * st * 1.6, o.i % 4 === 0 ? .88 : .70, st)); if (o.i % 4 === 0 && r() < .5) this.at(t + st * .5, () => this.chik(t + st * .5, .13)); } }); return t0 + N.len * st; }
  // the way in: five beats of the tune alone, the drum gathers itself, and both arrive together
  entry(t0, { bpm }) { const b = 60 / bpm, z = t0 - 11 * b; this.tune16(z, b / 2, this.R.S, 22, 32, 1); this.tabTihai(z, b / 4, .62, 18); return t0 + 5 * b; }
  tune16(z, st, l, a, e, g) { const N = line(l).filter(o => o.i >= a && o.i < e); N.forEach(o => { const t = z + o.i * st + (r() - .5) * .010, d = Math.min(o.d, e - o.i); if (o.k === 'x') { this.at(t, () => this.chik(t, .24)); return; } if (!o.p) return; const q = { ...o }; if (d >= 2 && q.p.length < 2 && !q.f && r() < .4) q.kan = this.above(q.p[0].s); this.at(t, () => this.pluck(t, q, d * st, g * (o.i % 8 === 0 ? .98 : o.i % 2 === 0 ? .84 : .70), st)); if (d >= 3 || (d === 2 && o.i % 4 === 2 && r() < .45)) for (let j = d >= 3 ? 1.5 : 1; j < d - .4; j += d >= 4 ? .75 : 1) { const x = t + j * st; this.at(x, () => this.chik(x, .17, .6)); } }); }
  swift(z, st, S, a, g) { S.forEach((s, i) => { const t = z + (a + i) * st + (r() - .5) * .005; this.at(t, () => this.pluck(t, this.one(s), st * 1.1, g * ((a + i) % 4 === 0 ? .95 : (a + i) % 2 === 0 ? .74 : .62))); }); }
  // one round of sixteen beats. what: gat | toda | tihai | jhala | close
  round(z, { what, l, bpm, two, fill, g = 1 }) {
    const R = this.R, up = R.lively, th = (st, g, fast, a, e) => up ? this.groove(z, st, g, a, e) : this.theka(z, st, g, fast, e), b = 60 / bpm, h = b / 2, q = b / 4, home = line(R.S)[0].p[0].s, muk = line(R.S).find(o => o.i >= 22 && o.p).p[0].s, end = z + 16 * b; this.tal = true; if (this.sams) this.sams.push([z, what, bpm]);
    const third = room => { const w = run(R.ti), S = this.tihai(64, w.length, room), T = []; S.forEach((a, k) => { this.swift(z, q, k === 2 ? w.slice(0, -1) : w, a, .92 + k * .06); T.push(a + w.length - 1); if (k < 2) { const x = z + (a + w.length + .8) * q; this.at(x, () => this.chik(x, .26, .5)); } }); if (this.tihs) this.tihs.push(['sitar', T]); return S[0]; };
    if (what === 'gat') { this.tune16(z, h, l, 0, 32, g); if (two) this.second(z, h, l, two); if (fill) { const a = this.tabTihai(z, q, .58, 26); th(q, .56, 0, 0, a); if (up) this.bells(z, q, Math.ceil(a / 2) * 2, 64); } else th(q, .56, bpm > 100); }
    else if (what === 'toda') { this.tune16(z, h, R.S, 0, 2, 1); this.swift(z, q, this.tan(36, home, muk, R), 8, .86); for (const k of [4, 6]) this.at(z + k * q, () => this.chik(z + k * q, .22, .5)); this.tune16(z, h, R.S, 22, 32, 1); th(q, .5, bpm > 96); }
    else if (what === 'tihai') { const a = third(34); this.tune16(z, h, R.S, 0, 1, 1); this.swift(z, q, this.tan(a - 6, home, run(R.ti)[0], R), 4, .88); th(q, .5, bpm > 96, 0, 32); this.rela(z, q, .40, 32, 37); this.tabTihai(z, q, .6, 26); }
    else if (what === 'jhala') { const N = line(l), last = fill ? 8 : 16; N.forEach(o => { const B = o.i; if (B >= last || !o.p) return; const three = B % 4 >= 2 && !fill; for (let j = 0; j < 4; j++) { const t = z + (B + j / 4) * b + (r() - .5) * .004, k = three ? (B % 4 === 2 ? j % 3 === 0 : j === 2) : j === 0; if (k) this.at(t, () => this.pluck(t, this.one(o.p[0].s), q * 3.4, j ? .72 : .92)); else this.at(t, () => this.chik(t, j === 2 ? .22 : .16, .22)); } }); if (fill) { third(32); th(q, .56, 1, 0, 32); this.tabTihai(z, q, .62, 26); } else { th(q, .56, 1, 0, 48); this.rela(z, q, .42, 48, 64); } }
    else { this.tune16(z, h, R.S, 0, 14, .92); third(30); th(q, .5, bpm > 96, 0, 32); this.tabTihai(z, q, .56, 26); }
    return end;
  }
  second(z, st, l, k) { const N = line(l); if (k === 'santoor') { N.forEach(o => { if (!o.p) return; const t = z + o.i * st + .012; this.at(t, () => this.santoor(t, o.p[o.p.length - 1].s, o.d * st, .19, o.d > 2)); }); return; } let ph = []; const say = () => { if (ph.length) { const P = ph; this.at(z + P[0].i * st - .05, () => this.voice(k, P, z, st, this.vg(k) * .72)); } ph = []; }; for (const o of N) { if (o.k) { say(); continue; } ph.push({ ...o, f: o.f.replace('"', '') }); if (o.d > 2 || o.i + o.d >= 32 || (o.i + o.d) % 16 === 0) say(); } say(); }
  // home: the first beat struck and left to ring, and then only the tanpura
  rest(t0, { len = 6 } = {}) { const s = line(this.R.S)[0].p[0].s; this.tal = false; if (this.sams) this.sams.push([t0, 'rest', 0]); this.at(t0, () => { this.pluck(t0, this.one(s), 3.4, .95, .5); this.bol(t0, 'Dha', .6); }); for (const [d, g] of [[.03, .26], [.7, .2], [.95, .13], [2.2, .14]]) this.at(t0 + d, () => this.chik(t0 + d, g)); this.at(t0 + 1.5, () => this.sweep(t0 + 1.5, .13, true)); this.at(t0 + 3.6, () => this.hush(t0 + 3.6)); return t0 + len; }
  // ---- the order of the evening
  program(R, n, again) {
    // the lively ones: one phrase alone, and then the drum is in and stays in
    if (R.lively) { const [b0, b1] = R.bpm, g = (l, x, o = {}) => ({ k: 'round', what: 'gat', l, bpm: lerp(b0, b1, x), ...o }), two = R.two; return [{ k: 'alap', l: R.op }, { k: 'entry', bpm: b0 }, g(R.S, 0), g(R.S, .1, { two }), g(R.M, .2, { fill: 1 }), g(R.A[0], .3, { two }), g(R.A[1], .4, { two, fill: 1 }), { k: 'round', what: 'toda', bpm: lerp(b0, b1, .5) }, ...((n + again) % 2 ? [g(R.M, .55, { two }), g(R.S, .6)] : [g(R.S, .6, { two })]), g(R.A[0], .75, { two }), g(R.A[1], .85, { two }), { k: 'round', what: 'tihai', bpm: b1 }, { k: 'round', what: 'jhala', l: R.jh[0], bpm: R.jb }, { k: 'round', what: 'jhala', l: R.jh[1], bpm: R.jb * 1.02 }, { k: 'round', what: 'jhala', l: R.jh[0], bpm: R.jb * 1.04, fill: 1 }, { k: 'rest', len: 3.6 }]; }
    const [b0, b1] = R.bpm, A = R.al, a = i => ({ k: 'alap', l: A[i % A.length] }), gat = (l, x, o = {}) => ({ k: 'round', what: 'gat', l, bpm: lerp(b0, b1, x), ...o }), F = [], T = R.two;
    if (again) F.push(a(n * 2 + 2 + again), { k: 'solo', l: R.fl[again % R.fl.length] }, a(n + again + 3)); else if (R.long) F.push(a(n % 2 ? 2 : 0), { k: 'solo', l: R.fl[n % R.fl.length] }, a(n % 2 ? 4 : 3)); else F.push(a(n % 2 ? 1 : 0), ...(R.jb ? R.fl.length > 1 ? [{ k: 'solo', l: R.fl[n % R.fl.length] }] : [] : [a(2)]));
    if (R.long || !R.jb || again) R.jo.slice(0, 2).forEach((l, i) => F.push({ k: 'jor', l, bpm: lerp(b0, b1, .3 + i * .6) * (R.jb ? 1.04 : 1) }));
    F.push({ k: 'entry', bpm: b0 }, gat(R.S, 0)); if (!R.jb) { F.push(gat(R.M, .2, { fill: 1 }), gat(R.A[0], .4, { two: T }), gat(R.A[1], .6, { two: T, fill: 1 }), { k: 'round', what: 'close', bpm: b1 }, { k: 'rest', len: 8 }); return F; }
    if (!R.long && n % 2 === 0) F.push(gat(R.A[0], .3, { two: T }), gat(R.A[1], .4, { two: T, fill: 1 }), { k: 'round', what: 'toda', bpm: lerp(b0, b1, .5) }, gat(R.M, .6), { k: 'round', what: 'tihai', bpm: b1 }); else F.push(...(R.long && !n ? [] : [gat(R.M, .12)]), { k: 'round', what: 'toda', bpm: lerp(b0, b1, .3) }, gat(R.A[0], .45, { two: T }), gat(R.A[1], .55, { two: T, fill: 1 }), ...(R.long ? [] : [gat(R.S, .75)]), { k: 'round', what: 'tihai', bpm: b1 });
    F.push({ k: 'round', what: 'jhala', l: R.jh[0], bpm: R.jb }, { k: 'round', what: 'jhala', l: R.jh[1], bpm: R.jb * 1.03 }, { k: 'round', what: 'jhala', l: R.jh[0], bpm: R.jb * 1.06, fill: 1 }, { k: 'rest', len: 7 }); return F;
  }
  enter(slot) { const n = this.vis[slot] = (this.vis[slot] ?? -1) + 1, [sl, pl] = slot.split('@'), L = (PLACES[pl] || {})[sl] || SLOTS[sl]; this.slot = slot; this.key = L[n % L.length]; this.R = RAGAS[this.key]; this.tune(this.R); this.n = Math.floor(n / L.length); this.F = this.program(this.R, this.n, 0); this.i = 0; this.again = 0; this.tal = false; this.lb = this.R.bpm[1]; }
  compose(t0) {
    if (this.slot !== this.want) { const near = this.F.length - this.i; if (this.tal && !this.shut && near > 0 && near < 5 && this.F[this.i].what !== 'gat') this.shut = 1; else if (this.tal && !this.shut) { this.shut = 1; this.F = [{ k: 'round', what: 'close', bpm: Math.min(this.lb, this.R.bpm[1] * 1.1) }, { k: 'rest', len: 5.5 }]; this.i = 0; } else if (!this.tal) { this.shut = 0; this.enter(this.want); } }
    if (this.i >= this.F.length) { this.F = this.program(this.R, this.n, ++this.again); this.i = 0; } const s = this.F[this.i++]; if (s.bpm) this.lb = s.bpm; if (this.segs) this.segs.push([t0, this.key, s.k, s.what || '', Math.round(s.bpm || 0)]); return this[s.k](t0, s);
  }
  tick(now, hour, rain, level = 1, place = '') {
    let w = 'night'; const h = hour + .3; for (const [a, k] of DAY) if (h >= a) w = k; if (rain > .5) w = 'rain'; if ((PLACES[place] || {})[w]) w += '@' + place; this.want = w; if (!this.slot) { this.enter(w); this.nT = now + .9; this.tT = now + .1; } if (this.nT < now - 2) { this.nT = now + 1; this.tT = now + .1; this.q = []; this.str = null; }
    if (this.job && this.job.next().done) this.job = null; while (this.tT < now + .5) { const t = this.tT, i = this.tanI++ % 4, s = [this.R.fifth || -5, -12, -12, -24][i]; this.play(this.k.tan[s], t, 1 + (r() - .5) * .0009, [.30, .26, .25, .36][i], this.tp[i]); this.note(t, 'tanpura', s); this.tT += [1.05, .86, .90, 1.75][i]; }
    while (this.nT < now + .6) this.nT = this.compose(this.nT); if (this.dirty) { this.q.sort((a, b) => a.t - b.t); this.dirty = false; }
    while (this.q.length && this.q[0].t < now + .28) { this.q.shift().f(); if (this.dirty) { this.q.sort((a, b) => a.t - b.t); this.dirty = false; } } this.lead.gain.setTargetAtTime(level, now, .4); this.drum.gain.setTargetAtTime(.4 + .6 * level, now, .4);
  }
}
