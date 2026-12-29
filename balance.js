// Every tuning number. Lengths are monster units: a monster is about 600 tall.
var MM = globalThis.MM || (globalThis.MM = {});
MM.BAL = {
  STEP: 1 / 60, MAX_FRAME: 0.1,
  BOX: { x: -340, y: -440, w: 680, h: 800 }, // the area around a monster that can be dirty or hairy
  CELL: 16,            // size of one dirt square
  COLS: 3, ROWS: 4,    // the monster is cleaned in this many areas; each one ends with a shine
  // The three tools. r: reach, power: share taken off per stamp, gap: distance between stamps,
  // done: an area counts as finished when this share is left. drip: how far below the pointer the water still works
  TOOLS: {
    sponge: { r: 60, power: 0.20, gap: 11, done: 0.20 },
    shower: { r: 74, power: 0.30, gap: 14, done: 0.22, drip: 70, still: 0.09 },
    clipper: { r: 46, gap: 10, done: 0.12 }
  },
  ORDER: ['sponge', 'shower', 'clipper', 'style'],
  MUD: { BLOBS: 46, R: [38, 92], EMPTY: 0.12 },
  FOAM: { PER_STAMP: 3, R: [9, 24], FILL: 5, MAX: 1 },
  HAIR: { EDGE_EVERY: 3, LEN: [48, 92], W: [13, 22], INNER: 34, FRINGE: 13 },
  FADE: 0.35,          // seconds an area takes to lose its last dirt
  MELT: { R: [26, 64], POWER: 0.1 }, // the soft stamps that do it: size, and share taken off per step
  NEXT_TOOL: 0.75,     // pause between tools
  WALK: 1.5,           // seconds to walk in
  PHOTO: 1.5,          // seconds from the camera flash to the score
  HINT: { FIRST: 0.5, IDLE: 2.6, STYLE: 5 }, // seconds without progress before the hand shows
  DYE: 0.7,            // seconds a new colour takes to run over the monster
  PARTS: 280,          // most particles at once
  JIGGLE: { K: 170, D: 11, PUSH: 0.55, MAX: 26 },
  MOOD: { sponge: 0.35, shower: 0.25, clipper: 0.2, style: 0.2 }, // how much each step cheers it up; adds to 1
  SOUND: { VOLUME: 0.55, SCRUB: 0.5, WATER: 0.32, BUZZ: 0.13, FULL_SPEED: 900 },
  // the picture turns over when this tool comes up, one entry per customer; the last entry is for everyone after
  HIDE: [null, 'style', 'clipper', 'shower', 'sponge'],
  LOOK: 2.5,           // but never before this many seconds of work
  PEEKS: 1, PEEK: 1.6, // peeks per customer, and how long one lasts
  FLIP: 0.3,           // seconds to turn the picture
  // optional ads, each at most once per monster: a rainbow super sponge, one more peek, a second try at the look
  AD: { FROM: 1,       // the first customer never sees an ad button
    SUPER_R: 1.55, SUPER_POWER: 0.34, NOTE: 1.8 }, // seconds the "no reward" sign stays
  // looks to choose from: hue, saturation, lightness
  COLORS: { pink: [335, 82, 68], teal: [174, 62, 46], gold: [43, 95, 57], violet: [265, 62, 63], blue: [212, 86, 58], orange: [18, 92, 58], night: [250, 22, 34] },
  HORNS: ['devil', 'ram', 'unicorn', 'antler', 'bopper', 'bunny', 'crown'],
  OUTFITS: ['bow', 'sweater', 'tutu', 'denim', 'scarf', 'cape', 'lei'],
  START: 3,            // choices per row at the start
  // one new thing after each monster, in this order
  UNLOCK: [['outfit', 'denim'], ['color', 'violet'], ['horns', 'antler'], ['outfit', 'scarf'], ['color', 'blue'], ['horns', 'bopper'], ['outfit', 'cape'], ['color', 'orange'], ['horns', 'bunny'], ['outfit', 'lei'], ['color', 'night'], ['horns', 'crown']],
  // the first customers always want these; after that a random look with the newest thing in it
  WISHES: [
    { color: 'pink', horns: 'ram', outfit: 'bow' },
    { color: 'gold', horns: 'unicorn', outfit: 'tutu' },
    { color: 'violet', horns: 'devil', outfit: 'denim' }
  ]
};
