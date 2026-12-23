// The street, felt in the hand, and only just. A footfall you might have imagined; a touch when somebody turns to you; a little more when a bargain closes.
// A phone has one strength and only length to vary it by, so these are very short, and never close together.
const N = typeof navigator !== 'undefined' ? navigator : {}, can = !!N.vibrate; let last = 0, foot = 0; export const H = { on: true, log: null };
// [how long it must have been quiet first, milliseconds]
const K = { step: [0, 4], word: [2500, 7], coin: [300, 9], coins: [300, [9, 70, 9]], buy: [300, 12], haggle: [600, 10], chime: [900, 7], low: [600, 14], wings: [4000, [5, 50, 5]], parakeets: [6000, 5], tram: [5000, 12], trumpet: [5000, 16], moo: [6000, 9], clock: [3000, 12], shutter: [600, 8], grow: [600, [8, 90, 12]], chai: [900, 7], whoosh: [2500, 7], thunder: [2500, [16, 70, 10]], boom: [3500, 6] };
export function buzz(name, near = 1) {
  const k = K[name]; if (!k || !H.on || near < .5) return; const t = Date.now(); if (name === 'step') { if (++foot % 4 || t - last < 500) return; } else { if (t - last < k[0]) return; last = t; }
  H.log && H.log.push([name, k[1]]); if (can) try { N.vibrate(k[1]); } catch (e) { }
}
export function hello() { }
