'use strict';
// The Sunreef songbook. Chords per bar ("F.C7" = two chords in one bar), melodies as
// note.length tokens in 16th-note steps (16 per bar). Form tokens: "A-" plays a section
// without melody (intro), "A+" adds a steel-pan harmony line.

const SONGS = {
  // Main theme: bright calypso in C
  title: {
    bpm: 112, style: 'calypso', loop: 1,
    sections: {
      I: { ch: 'C Am F G' },
      A: {
        ch: 'C Am F G C Am F.G C',
        mel: `e5.3 g5.3 c6.2 b5.2 a5.2 g5.4 | a5.3 g5.3 e5.2 c5.2 d5.2 e5.4 | f5.3 a5.3 c6.2 d6.2 c6.2 a5.4 |
              g5.3 b5.3 d6.2 c6.2 b5.2 g5.2 r.2 | e6.3 d6.3 c6.2 g5.4 e5.4 | a5.3 c6.3 e6.2 d6.4 c6.4 |
              a5.2 c6.2 f6.2 e6.2 d6.2 b5.2 g5.2 d6.2 | c6.6 g5.2 e5.2 g5.2 c6.4`,
      },
      B: {
        ch: 'F G Em Am Dm G C C',
        mel: `r.2 c6.2 a5.2 c6.2 f6.4 e6.2 c6.2 | r.2 b5.2 g5.2 b5.2 d6.4 c6.2 b5.2 | r.2 g5.2 e5.2 g5.2 b5.4 a5.2 g5.2 |
              a5.6 c6.2 e6.8 | f6.3 e6.3 d6.2 a5.4 f5.4 | g5.3 a5.3 b5.2 d6.4 g6.4 |
              e6.2 g6.2 e6.2 c6.2 d6.2 e6.2 g5.4 | c6.4 r.4 g5.2 a5.2 b5.4`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+'],
  },

  // Level 1: sunny calypso in F
  shallows: {
    bpm: 120, style: 'calypso', loop: 1,
    sections: {
      I: { ch: 'F Bb C7 F' },
      A: {
        ch: 'F F Bb C7 F Dm Gm.C7 F',
        mel: `c5.2 f5.2 a5.3 g5.1 f5.2 a5.2 c6.4 | d6.2 c6.2 a5.2 f5.2 g5.3 a5.1 g5.4 | bb5.2 d6.2 f6.3 d6.1 c6.2 bb5.2 a5.4 |
              g5.2 bb5.2 c6.3 bb5.1 a5.2 g5.2 e5.4 | f5.2 a5.2 c6.3 a5.1 f6.4 e6.2 d6.2 | d6.3 c6.3 a5.2 f5.4 a5.4 |
              bb5.2 a5.2 g5.2 bb5.2 c6.2 bb5.2 g5.2 e5.2 | f5.6 a5.2 c6.2 a5.2 f5.4`,
      },
      B: {
        ch: 'Bb Bb F F Gm C7 F C7',
        mel: `d6.3 d6.3 d6.2 c6.2 bb5.2 c6.4 | d6.2 f6.4 d6.2 c6.4 bb5.4 | c6.3 c6.3 c6.2 a5.2 f5.2 a5.4 |
              c6.2 f6.4 e6.2 d6.4 c6.4 | bb5.3 a5.3 g5.2 d6.4 bb5.4 | c6.3 bb5.3 a5.2 g5.2 e5.2 c5.4 |
              f5.2 g5.2 a5.2 c6.2 f6.4 e6.2 c6.2 | e6.4 d6.2 c6.2 bb5.2 g5.2 e5.2 c5.2`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+', 'A+'],
  },

  // Level 2: soca carnival in G
  carnival: {
    bpm: 128, style: 'soca', loop: 1,
    sections: {
      I: { ch: 'G C D D7' },
      A: {
        ch: 'G C D G Em C D D7',
        mel: `d5.2 g5.2 b5.2 d6.2 b5.2 g5.2 b5.4 | c6.2 e6.2 c6.2 g5.2 a5.3 b5.3 c6.2 | d6.3 a5.3 f#5.2 a5.2 d6.2 e6.2 f#6.2 |
              g6.4 d6.2 b5.2 g5.4 r.4 | e6.2 d6.2 b5.2 g5.2 e5.3 g5.3 b5.2 | c6.3 b5.3 a5.2 g5.2 e5.2 g5.4 |
              a5.2 b5.2 c6.2 d6.2 e6.3 f#6.3 a6.2 | f#6.4 e6.2 d6.2 c6.2 a5.2 f#5.4`,
      },
      B: {
        ch: 'C D Bm Em Am D G G',
        mel: `e6.6 g6.2 e6.4 c6.4 | f#6.6 a6.2 f#6.4 d6.4 | d6.3 b5.3 f#5.2 b5.4 d6.4 | e6.3 g6.3 b6.2 g6.4 e6.4 |
              c6.2 e6.2 a6.4 g6.2 e6.2 c6.4 | d6.2 f#6.2 a6.4 f#6.2 d6.2 a5.4 | b5.2 d6.2 g6.4 f#6.2 d6.2 b5.4 | g6.8 r.4 d6.2 d6.2`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+'],
  },

  // Level 3: laid-back island groove in D
  kelp: {
    bpm: 104, style: 'reggae', loop: 1, introPluck: true,
    sections: {
      I: { ch: 'D G A D' },
      A: {
        ch: 'D A Bm G D A G.A D',
        mel: `f#5.4 a5.4 d6.6 c#6.2 | e6.4 c#6.4 a5.6 r.2 | b5.4 d6.4 f#6.6 e6.2 | d6.4 b5.4 g5.8 |
              a5.2 d6.2 f#6.4 e6.2 d6.2 a5.4 | c#6.2 e6.2 a6.4 g6.2 e6.2 c#6.4 | b5.4 d6.4 c#6.4 e6.4 | d6.12 r.4`,
      },
      B: {
        ch: 'G A F#m Bm G A D D',
        mel: `r.2 b5.2 d6.2 g6.4 f#6.2 e6.2 d6.2 | r.2 c#6.2 e6.2 a6.4 g6.2 f#6.2 e6.2 | f#6.4 e6.2 c#6.2 a5.8 |
              b5.2 c#6.2 d6.4 f#6.4 d6.4 | g6.4 f#6.2 e6.2 d6.4 b5.4 | a5.2 b5.2 c#6.2 d6.2 e6.4 a6.4 | f#6.6 e6.2 d6.4 a5.4 | d6.8 r.8`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+'],
  },

  // Level 5: sunken galleon, a jaunty minor-to-major calypso
  galleon: {
    bpm: 116, style: 'calypso', loop: 1,
    sections: {
      I: { ch: 'Am F G E7' },
      A: {
        ch: 'Am F C G Am F G.E7 Am',
        mel: `a5.2 c6.2 e6.4 d6.2 c6.2 b5.2 c6.2 | a5.4 f5.4 a5.2 c6.2 f6.4 | e6.3 d6.3 c6.2 g5.4 e5.4 |
              d6.2 e6.2 f6.2 e6.2 d6.4 b5.4 | e6.2 a6.4 g6.2 e6.2 c6.2 a5.4 | f6.2 e6.2 d6.2 c6.2 a5.4 c6.4 |
              b5.2 d6.2 g6.4 g#6.4 e6.2 d6.2 | c6.2 b5.2 a5.12`,
      },
      B: {
        ch: 'C G Am Em F C Dm.E7 Am',
        mel: `g5.2 c6.2 e6.2 g6.6 e6.2 c6.2 | g5.2 b5.2 d6.2 g6.6 f6.2 d6.2 | e6.4 c6.2 a5.2 e6.4 a6.4 | g6.4 e6.2 b5.2 g6.4 e6.4 |
              a6.4 g6.2 f6.2 c6.4 a5.4 | g6.4 f6.2 e6.2 c6.4 g5.4 | f6.2 e6.2 d6.2 a5.2 g#5.2 b5.2 e6.4 | a5.4 c6.2 e6.2 a6.8`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+'],
  },

  // Level 6: dreamy sunset lagoon in Eb
  jelly: {
    bpm: 100, style: 'reggae', loop: 1, introPluck: true,
    sections: {
      I: { ch: 'Eb Ab Bb Eb' },
      A: {
        ch: 'Eb Cm Ab Bb Eb Cm Ab.Bb Eb',
        mel: `g5.4 bb5.4 eb6.6 d6.2 | c6.4 g5.4 eb6.4 c6.4 | ab5.2 c6.2 eb6.4 f6.4 eb6.4 | d6.6 c6.2 bb5.8 |
              g6.4 f6.2 eb6.2 bb5.4 g5.4 | c6.2 d6.2 eb6.4 g6.4 f6.4 | eb6.4 c6.4 d6.4 f6.4 | eb6.12 r.4`,
      },
      B: {
        ch: 'Ab Bb Gm Cm Fm Bb Eb Eb',
        mel: `c6.6 eb6.2 ab6.8 | d6.6 f6.2 bb6.8 | bb6.4 g6.4 d6.4 bb5.4 | c6.4 eb6.4 g6.8 |
              f6.4 ab6.4 c7.4 ab6.4 | bb6.4 ab6.2 g6.2 f6.4 d6.4 | eb6.2 f6.2 g6.4 bb6.4 g6.4 | eb6.8 r.8`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+'],
  },

  // Level 7 + boss: the palace march
  crown: {
    bpm: 136, style: 'march', loop: 1, introDrums: true,
    sections: {
      I: { ch: 'Em C D B7' },
      A: {
        ch: 'Em C G D Em C D B7',
        mel: `e5.2 e5.2 g5.2 b5.2 e6.4 d6.2 b5.2 | c6.2 c6.2 e6.2 g6.2 e6.4 c6.4 | d6.2 d6.2 b5.2 g5.2 d6.4 g6.4 |
              f#6.4 e6.2 d6.2 a5.4 f#5.4 | b5.2 e6.2 g6.2 e6.2 b6.4 g6.4 | a6.2 g6.2 e6.2 c6.2 g6.4 e6.4 |
              f#6.2 e6.2 d6.2 a5.2 d6.2 e6.2 f#6.4 | d#6.4 f#6.4 b6.4 a6.4`,
      },
      B: {
        ch: 'C D G Em C D G G',
        mel: `g6.6 e6.2 c6.4 e6.4 | a6.6 f#6.2 d6.4 f#6.4 | b6.4 a6.2 g6.2 d6.4 b5.4 | e6.4 g6.4 b6.8 |
              c7.4 b6.2 a6.2 g6.4 e6.4 | f#6.4 g6.2 a6.2 d6.4 a6.4 | g6.4 d6.2 b5.2 g5.4 b5.2 d6.2 | g6.8 r.8`,
      },
    },
    form: ['I-', 'A', 'A+', 'B', 'B+'],
  },

  // Kingdom map: gentle marimba in Bb
  map: {
    bpm: 98, style: 'gentle', loop: 0,
    sections: {
      A: {
        ch: 'Bb Gm Eb F Bb Gm Eb.F Bb',
        mel: `d6.4 f6.4 bb6.6 a6.2 | g6.4 f6.4 d6.8 | eb6.4 g6.4 bb6.4 g6.4 | f6.8 c6.4 a5.4 |
              bb5.4 d6.4 f6.4 d6.4 | g6.4 bb6.4 a6.4 g6.4 | f6.4 eb6.4 d6.4 c6.4 | bb5.12 r.4`,
      },
    },
    form: ['A', 'A+'],
  },

  // ---------------- jingles: raw events [step, instrument, midi, length, velocity]
  clear: {
    bpm: 150, length: 26,
    events: [
      [0, 'pan', 84, 1, 1], [1, 'pan', 88, 1, 1], [2, 'pan', 91, 1, 1], [3, 'pan', 96, 1, 1], [4, 'pan', 100, 2, 1],
      [6, 'pan', 98, 1, 1], [7, 'pan', 100, 1, 1], [8, 'pan', 103, 8, 1],
      [9, 'pan', 103, 1, 0.45], [10, 'pan', 103, 1, 0.5], [11, 'pan', 103, 1, 0.45], [12, 'pan', 103, 1, 0.5], [13, 'pan', 103, 1, 0.42], [14, 'pan', 103, 1, 0.38],
      [8, 'pan', 100, 8, 0.7], [8, 'pan', 96, 8, 0.6],
      [0, 'mar', 72, 2, 1], [2, 'mar', 76, 2, 1], [4, 'mar', 79, 2, 1], [6, 'mar', 84, 2, 1], [8, 'mar', 88, 2, 1],
      [0, 'bass', 48, 4, 1], [4, 'bass', 43, 4, 1], [8, 'bass', 48, 10, 1],
      [0, 'kick', 0, 0, 1], [4, 'kick', 0, 0, 0.8], [8, 'kick', 0, 0, 1], [8, 'crash', 0, 0, 1],
      [0, 'congaHi', 0, 0, 1], [1, 'congaHi', 0, 0, 0.7], [2, 'congaLo', 0, 0, 0.9], [3, 'congaHi', 0, 0, 0.7],
      [4, 'congaHi', 0, 0, 1], [5, 'congaLo', 0, 0, 0.7], [6, 'congaHi', 0, 0, 0.9], [7, 'congaLo', 0, 0, 0.9],
      [8, 'bell', 108, 0, 1],
    ],
  },
  star: {
    bpm: 190, length: 12,
    events: [[0, 'pan', 79, 1, 1], [1, 'pan', 84, 1, 1], [2, 'pan', 88, 1, 1], [3, 'pan', 91, 1, 1], [4, 'pan', 96, 4, 1],
      [4, 'pan', 91, 4, 0.6], [4, 'bell', 96, 0, 1], [0, 'mar', 67, 2, 0.8], [2, 'mar', 72, 2, 0.8], [4, 'mar', 79, 2, 0.9]],
  },
  heart: {
    bpm: 160, length: 8,
    events: [[0, 'pan', 84, 2, 1], [2, 'pan', 91, 4, 1], [2, 'bell', 96, 0, 0.8], [0, 'mar', 72, 2, 0.8], [2, 'mar', 79, 2, 0.8]],
  },
  check: {
    bpm: 170, length: 8,
    events: [[0, 'pan', 88, 1, 1], [1, 'pan', 91, 1, 1], [2, 'pan', 96, 4, 1], [2, 'bell', 100, 0, 0.9], [2, 'mar', 84, 2, 0.8]],
  },
  oops: {
    bpm: 150, length: 14,
    events: [[0, 'pan', 84, 2, 1], [2, 'pan', 79, 2, 1], [4, 'pan', 76, 2, 1], [6, 'pan', 79, 6, 1], [6, 'mar', 72, 4, 0.8], [0, 'bass', 48, 6, 0.8], [6, 'bass', 43, 6, 0.8]],
  },
};
