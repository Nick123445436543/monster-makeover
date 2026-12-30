// Every tuning number. Lengths are monster units: a monster is about 600 tall.
var MM = globalThis.MM || (globalThis.MM = {});
MM.BAL = {
  STEP: 1 / 60, MAX_FRAME: 0.05,
  BOX: { x: -340, y: -440, w: 680, h: 800 }, // the area around a monster that can be dirty or hairy
  CELL: 16,            // size of one dirt square
  COLS: 3, ROWS: 4,    // the monster is cleaned in this many areas; each one ends with a shine
  // The cleaning tools. r: reach, power: share taken off per stamp, gap: distance between stamps,
  // done: an area counts as finished when this share is left. drip: how far below the pointer the water still works
  TOOLS: {
    sponge: { r: 60, power: 0.36, gap: 22, done: 0.20 },
    shower: { r: 74, power: 0.51, gap: 28, done: 0.22, drip: 70, still: 0.09 },
    clipper: { r: 46, gap: 10, done: 0.12 },
    // things stuck on the monster. n: how many, r: size, snap: how far to drag before it comes off, loose: how much easier each let-go makes it
    pull: { n: 7, r: 46, snap: 85, loose: 0.34, grab: 40 },
    slime: { n: 5, r: 58, snap: 235, loose: 0.3, grab: 34 },
    bugs: { n: 6, r: 29, grab: 30, rest: [0.7, 2], far: 170, air: 0.38, high: 70 }, // they hop: seconds between hops, how far, how long in the air, how high
    teeth: { n: 10, r: 62, power: 0.085, gap: 13, grab: 0 }, // the close-up: ten teeth, brushed one stamp at a time
    crack: { n: 8, r: 60, hits: 3, grab: 26, shock: 150 } // hits: taps to break a plate; a breaking plate cracks the ones within this distance
  },
  // the jobs of each customer; after the last one it goes round again from AGAIN. No clipper: no long hair
  PLAN: [
    ['sponge', 'shower', 'clipper', 'style'],
    ['slime', 'sponge', 'shower', 'teeth', 'style'],
    ['crack', 'sponge', 'shower', 'clipper', 'style'],
    ['sponge', 'shower', 'pull', 'clipper', 'style'],
    ['bugs', 'crack', 'sponge', 'shower', 'style'],
    ['pull', 'slime', 'sponge', 'shower', 'style'],
    ['sponge', 'shower', 'pull', 'clipper', 'style'],
    ['slime', 'sponge', 'shower', 'teeth', 'style'],
    ['bugs', 'pull', 'sponge', 'shower', 'clipper', 'style'],
    ['slime', 'sponge', 'shower', 'pull', 'style'],
    ['bugs', 'crack', 'sponge', 'shower', 'teeth', 'style'],
    ['slime', 'crack', 'sponge', 'shower', 'clipper', 'style']
  ],
  FINGER: 48, // a button is at least this big for a finger, in screen pixels, however small it is drawn
  AGAIN: 4,
  JUNK: ['leaf', 'fish', 'sock', 'can', 'core', 'duck'],
  BUGS: ['#8a6cf0', '#ff7a4f', '#2fb8c6', '#f05f95', '#ffc02e', '#5fc25a'],
  TUG: { LEAN: 1.5, MAX: 170, BACK: 14, KICK: 0.35 }, // how much the monster leans along, how fast a let-go thing springs back, and the recoil
  SHAKE: { TIME: 1.15, SPEED: 42, LEAN: 15, DROPS: 5 }, // the wet monster shakes itself dry
  // faces it pulls, [face, seconds] one after the other: at the first touch of a job, and when something comes off or a job is done
  REACT: { sponge: [['gasp', 0.6], ['laugh', 1.1]], shower: [['chill', 1.3]], clipper: [['gasp', 0.35]], sneeze: [['breathe', 0.75], ['achoo', 0.6]], slime: [['dizzy', 0.9]], crack: [['gasp', 0.45], ['laugh', 0.5]], pull: [['ouch', 0.75]], bugs: [['lick', 0.8]], teeth: [['bling', 1]] },
  GASP: { HOP: 62, WIDE: 1.24 }, CHILL: { SPEED: 75, LEAN: 3.2 }, SNEEZE: { AT: 0.45, KICK: 420, TUFTS: 16 }, ITCH: { SPEED: 26, LEAN: 2.6 }, // jump and eye size of a scare, shivering, how far into the haircut the sneeze comes and how hard it is, itching while bugs sit on it
  TICKLE: { FAR: 1500, GAP: 4, TIME: 0.8 }, // belly rubbing that makes it giggle, shortest time between giggles, and how long one lasts
  MUD: { BLOBS: 46, R: [38, 92], EMPTY: 0.12, DRIP: 0.45, DRIP_W: [8, 14], DRIP_L: [26, 78] }, // DRIP: how many of the bigger blobs run down
  // the tempers (temper.js). WHO: for each of the twelve, what it does, during which job, after which share of that job. The first one is its main temper
  TEMPER: { WHO: [
      [['tickle', 'sponge', 0.14], ['tickle', 'shower', 0.4]], [['thief', 'sponge', 0.2], ['thief', 'shower', 0.35]], [['sleep', 'sponge', 0.25], ['sleep', 'shower', 0.35]], [['mud', 'sponge', 0.15], ['mud', 'shower', 0.4]],
      [['scared', 'shower', 0], ['scared', 'shower', 0.45]], [['tickle', 'sponge', 0.2], ['thief', 'shower', 0.35]], [['sleep', 'sponge', 0.2], ['mud', 'shower', 0.35], ['sleep', 'clipper', 0.4]], [['thief', 'sponge', 0.35], ['scared', 'shower', 0]],
      [['mud', 'sponge', 0.2], ['tickle', 'shower', 0.3], ['mud', 'clipper', 0.45]], [['thief', 'sponge', 0.2], ['scared', 'shower', 0], ['sleep', 'shower', 0.5]], [['mud', 'sponge', 0.2], ['scared', 'shower', 0], ['tickle', 'shower', 0.5]], [['thief', 'sponge', 0.15], ['mud', 'sponge', 0.5], ['scared', 'shower', 0], ['sleep', 'shower', 0.45], ['tickle', 'clipper', 0.4]]
    ],
    // for each: what is wrong, what to do, the wind-up (mud only), and the thanks. Three or four words
    SAY: { tickle: ['Too ticklish!', 'Tickle its feet!', '', 'Hee hee! Arms up!'], thief: ['It stole your tool!', 'Pull it back!', '', 'Got it back!'], sleep: ['It fell asleep!', 'Pop the bubble!', '', 'Wide awake!'], mud: ['Splat!', 'Wipe the glass!', 'Uh-oh...', 'Ha ha! All clear!'], scared: ['Scared of water!', 'Pat its head!', '', 'Feeling brave!'] },
    FEET: 900, PAT: 1000, TAP: 170, REACH: 118, HEAD: [110, 70], EASE: 0.3, // how much tickling and patting it takes, what one tap is worth, how close to a foot counts, how far above and beside the head counts, how fast the arms change pose
    POPS: 2, BUBBLE: [30, 78], SNAP: 250, LOOSE: 0.34, // bubbles to pop, their size, how far to pull the tool, how much easier each let-go makes it
    WIND: 1.7, WIPE_R: 74, LEFT: 0.1, // seconds the mud thrower aims, size of a wipe, share of the mud that may be left on the glass
    ARM: { WIDE: 124, DIRT: 80, EDGE: 24, FROM: -0.3, TO: 1.42, PARTS: 24, STEP: 13, LONG: 170 }, // the band around an arm that moves with it, how thick the arm is with its dirt, how far soap may hang over the body's edge, first and last point along the arm, in how many slices, slice length, arm length
    HELP: 2, AFTER: 1.3, POSE: 0.28, JUMP: 90, LATE: 0.85, // areas that come clean as a thank-you, seconds of joy, seconds to raise the arms, jump of a woken monster; past LATE of a job it lets you finish
    HINT: [1.1, 5] }, // seconds before the hand shows the cure: the first time it meets this temper, and later
  SAY: { sponge: 'Scrub off the mud', shower: 'Rinse off the foam', clipper: 'Trim the long fur', style: 'Match the picture', slime: 'Pull off the slime', crack: 'Smash the crust', pull: 'Pluck out the junk', bugs: 'Catch the bugs', teeth: 'Brush its teeth' }, // one line per job, always on screen
  STARS_SAY: ['', 'Nice try!', 'So close!', 'Perfect match!'],
  NAMES: ['Grub', 'Blink', 'Noodle', 'Chomp', 'Bean', 'Bramble', 'Rusty', 'Drip', 'Quad', 'Moss', 'Trixie', 'Woolly'], // the twelve, in the order they come
  MOVE: 0.14, // share of the way the camera goes each picture when the screen changes from cleaning to dressing
  FLIES: 4,            // round a filthy monster; they leave as it gets clean
  TWINKLE: 2.2,        // sparkles a second on a clean monster
  FOAM: { PER_STAMP: 5, R: [9, 24], FILL: 5, MAX: 1 },
  HAIR: { EDGE_EVERY: 3, LEN: [48, 92], W: [13, 22], INNER: 34, FRINGE: 13 },
  FADE: 0.35,          // seconds an area takes to lose its last dirt
  MELT: { R: [40, 64], POWER: 0.27, EVERY: 3, OUT: 64, STEP: 28, HELP: 1.5 }, // the soft picture that does it: blob sizes, share taken off, how many steps apart, how far it reaches past the area, how much it helps the neighbours
  SOFT: 1, LEFT: 0.02, // sharpness of the mud and foam pictures; a stamp that takes off less than LEFT is not drawn
  NEXT_TOOL: 0.75,     // pause between tools
  IRIS: 0.55,          // seconds the round opening between two monsters takes
  WALK: 1.5,           // seconds to walk in
  PHOTO: 1.8,          // seconds from the camera flash to the score
  HINT: { FIRST: 0.5, IDLE: 2.6, STYLE: 5 }, // seconds without progress before the hand shows
  DYE: 0.7,            // seconds a new colour takes to run over the monster
  SHARP: { SLOW: 0.028, FOR: 1.2, STEP: 0.75, LEAST: 0.75 }, // pictures slower than SLOW seconds on average over FOR seconds: draw at STEP of the sharpness, never under LEAST
  PARTS: 280,          // most particles at once
  JIGGLE: { K: 170, D: 11, PUSH: 0.55, MAX: 26 },
  ZOOM: 0.4,           // seconds the close-up of the mouth takes to open or shut
  MOUTH: { X: 0, Y: -40, RX: 228, RY: 152, R: 290, CY: -62 }, // the big mouth, and the round window it is seen through
  MOOD: { teeth: 0.2, bugs: 0.2, pull: 0.2, slime: 0.2, crack: 0.2, sponge: 0.35, shower: 0.25, clipper: 0.2, style: 0.2 }, // how much each step cheers it up, as shares of the customer's own list
  SOUND: {
    VOLUME: 0.7, FULL_SPEED: 900, LOOP_PAD: 0.3, GLIDE: 0.04, SOFTER: 0.2, // FULL_SPEED: pointer speed for the loudest scrubbing
    LOOPS: { sponge: 0.75, shower: 0.42, clipper: 0.3, slime: 0.7, music: 0.16 }, // recorded, always running, volume at full strength
    // recorded: [volume, pitch spread, shortest gap in ms, longest seconds]. The bells and clicks are made in audio.js
    ONE: { grumble: [0.6, 0.08, 300, 1.2], giggle: [0.65, 0.08, 300, 1.2], happy: [0.8, 0.04, 300, 1.5], shake: [0.75, 0.04, 300, 1.5], snap: [0.8, 0.1, 60, 0.7], pluck: [0.7, 0.12, 60, 0.6], crack: [0.7, 0.1, 40, 0.5], shatter: [0.75, 0.08, 40, 1.2] }
  },
  // optional ads, each at most once per monster: a rainbow super sponge, the next new thing early, a second try at the look
  AD: { FROM: 1,       // the first customer never sees an ad button
    SUPER_R: 1.55, SUPER_POWER: 0.56, NOTE: 1.8 }, // seconds the "no reward" sign stays
  // little extras (hook guide, 29 Dec 2026). GOLD: monster FIRST (0 = first ever) is golden under the dirt, later ones by CHANCE; both give STARS on top
  GOLD: { FIRST: 2, CHANCE: 0.18, STARS: 3, FUR: [45, 100, 60], GLINT: 5 }, // GLINT: sparkles a second
  DUCK: { AT: 3, X: 270, Y: 288, FLY: 0.8, UP: 330, SCALE: 0.95 }, // first monster only: a rubber duck pops out of the mud after AT clean areas, lands beside the monster and squeaks when touched
  RUSH: { AT: 0.6, EVERY: 0.16 }, // first monster, sponge: once this share of the areas is done, the rest go by themselves, one each EVERY seconds
  GIFT: 0.75,          // seconds from the first star to the gift
  CALM: 0.3,           // for people who ask their device for less movement: share of the leaning and shaking left
  SHARP_EYE: 5,        // Sharp Eye: this many monsters in the album with three stars
  FREE_SUPER: 1,       // this monster gets the rainbow sponge for free, once
  DAILY: 5,            // stars in the daily gift when there is nothing left to unlock; else it holds the next new thing. No streak
  PRIZE: 2.2,          // seconds the opened gift shows
  EXTRA: 0.45,         // seconds between extra stars on the result screen
  TOAST: 3.2,          // seconds a new medal shows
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
