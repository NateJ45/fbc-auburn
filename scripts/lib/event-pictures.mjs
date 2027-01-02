// Safe to edit by hand
// The small brick pictures of what happens at the church, for the Events page: each stands on its
// day's brick (NoticeboardBlock.astro) and beside an event that has no photo. src/lib/event-picture.ts
// picks one from an event's own words, so nobody has to. Same library, same frame, feet on the same
// line as brick-pictures.mjs, which adds them to its list, so they can stand over a column of words
// too. No people, and nothing the church has not said it does.
import { Part, rect, oval } from './brick-scene.mjs';
import { cross } from './history-parts.mjs';

const RED = [
  ['L', 0.5],
  ['B', 0.5],
];
const IRON = [
  ['K', 0.84],
  ['M', 0.16],
];
const TIMBER = [
  ['M', 0.74],
  ['K', 0.26],
];
const CLAY = [
  ['C', 0.74],
  ['S', 0.26],
];
const PALE = [
  ['S', 0.72],
  ['P', 0.28],
];

/** The top half of an oval, flat side down: a loaf, a rising sun. */
const dome = (cx, y, rx, ry, n = 18) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [cx + Math.cos(a) * rx, y + Math.sin(a) * ry];
  }).reverse();

/** Two curls of steam, like the ones over the coffee on the workday picture. */
function steam(p, x, y, n = 2) {
  for (let i = 0; i < n; i++) {
    const a = x + i * 12 - ((n - 1) * 12) / 2;
    p.piece('C', [
      [a, y],
      [a + 3.4, y + 1],
      [a - 1, y + 8],
      [a + 3.6, y + 16],
      [a + 0.2, y + 17],
      [a - 5, y + 8],
    ]);
  }
}

/** A chair seen from the side. d is the way it faces: 1 to the right, -1 to the left. */
function chair(p, x, d, { seat = 34, back = 96, deep = 30 } = {}) {
  const at = (a) => x + d * a;
  p.along({ from: [at(0) - 3, 0], to: [at(0) - 3, back], t: -6.5, l: 25, deck: TIMBER });
  p.along({ from: [at(deep) - 3, 0], to: [at(deep) - 3, seat - 1], t: -6.5, l: 25, deck: TIMBER });
  p.along({
    from: [Math.min(at(-4), at(deep + 4)), seat],
    to: [Math.max(at(-4), at(deep + 4)), seat],
    t: 7.5,
    l: 20,
    deck: IRON,
  });
}

/** A chair seen from the front: two posts, three rails across its back, the seat, two legs. */
function facing(p, x, w = 50, seat = 42, back = 112) {
  for (const a of [x, x + w - 7])
    p.along({ from: [a, 0], to: [a, back], t: -7, l: 27, deck: TIMBER });
  for (const y of [60, 79, 98])
    p.along({ from: [x + 9, y], to: [x + w - 9, y], t: 9, l: 40, deck: RED });
  p.along({ from: [x - 3, seat], to: [x + w + 3, seat], t: 8.5, l: 28, deck: [['K+', 1]] });
}

/** A mug with a handle on the right. */
function mug(p, x, y, { w = 24, h = 24, deck = IRON } = {}) {
  p.lay({ shape: rect(x, y, x + w, y + h), h: h / 3, l: 15, j: 1.8, deck });
  for (const [a, b] of [
    [
      [x + w + 1.4, y + h - 3],
      [x + w + 11, y + h - 7],
    ],
    [
      [x + w + 11.6, y + h - 9],
      [x + w + 10.4, y + 7],
    ],
    [
      [x + w + 9, y + 5],
      [x + w + 1.4, y + 2],
    ],
  ])
    p.along({ from: a, to: b, t: -3.6, l: 40, deck: [['K', 1]] });
}

/** "A free dinner on Wednesday": a long table in a checked cloth, a pot, bowls, a loaf. */
export function supper() {
  const p = new Part('supper', 611);
  const [x0, x1, top] = [44, 264, 66];
  chair(p, 10, 1, { seat: 36, back: 100, deep: 24 });
  chair(p, 298, -1, { seat: 36, back: 100, deep: 24 });
  for (const x of [66, 246]) p.along({ from: [x, 0], to: [x, 26], t: 8, l: 30, deck: IRON });
  // The cloth: a check, four squares deep, its hem a little ragged.
  const cols = 14;
  const w = (x1 - x0) / cols;
  const h = 10.6;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < cols; c++)
      p.piece(
        (r + c) % 2 ? 'P' : p.pick(RED),
        rect(x0 + c * w + 0.9, 23 + r * h, x0 + (c + 1) * w - 0.9, 23 + (r + 1) * h - 1.8),
      );
  p.along({ from: [x0 - 6, top], to: [x1 + 6, top], t: 7, l: 32, deck: TIMBER });
  const y = top + 9;
  // The pot, with its lid on and its two handles.
  p.back(rect(122, y, 186, y + 42));
  p.lay({
    shape: [
      [126, y],
      [182, y],
      [186, y + 38],
      [122, y + 38],
    ],
    h: 12.8,
    l: 25,
    j: 2,
    deck: IRON,
  });
  p.along({ from: [117, y + 40], to: [191, y + 40], t: 6, l: 38, deck: [['M', 1]] });
  p.piece('K', rect(148, y + 47.6, 160, y + 53));
  p.piece('M', rect(111, y + 24, 120.4, y + 31));
  p.piece('M', rect(187.6, y + 24, 197, y + 31));
  steam(p, 154, y + 60, 3);
  // Two bowls.
  for (const x of [62, 94])
    p.piece('L', [
      [x - 5, y],
      [x + 9, y],
      [x + 14, y + 13],
      [x - 10, y + 13],
    ]).piece('S', rect(x - 11, y + 14.4, x + 15, y + 18));
  // A loaf, cut, and a jug.
  p.lay({ shape: dome(222, y, 20, 19), h: 9.4, l: 15, j: 1.8, deck: CLAY });
  p.lay({
    shape: [
      [249, y],
      [265, y],
      [262, y + 30],
      [252, y + 30],
    ],
    h: 10,
    l: 30,
    j: 1.8,
    deck: PALE,
    vary: 0,
  });
  return p;
}

/** "Life Groups" and "Bible study": an open Bible on a table, and a chair waiting on each side. */
export function study() {
  const p = new Part('study', 612);
  facing(p, 24);
  facing(p, 234);
  // The table, on one thick leg.
  p.along({ from: [112, 0], to: [196, 0], t: 8, l: 28, deck: IRON });
  p.lay({ shape: rect(143, 9, 165, 54), h: 11.4, l: 30, j: 2, deck: RED, vary: 0 });
  p.along({ from: [88, 55], to: [220, 55], t: 9, l: 30, deck: TIMBER });
  // The Bible, standing open.
  const [x, y] = [154, 69];
  p.piece('K', [
    [x - 55, y - 3],
    [x + 55, y - 3],
    [x + 57, y + 2],
    [x - 57, y + 2],
  ]);
  for (const d of [-1, 1]) {
    p.piece('P', [
      [x + d * 1.6, y + 2],
      [x + d * 50, y + 4],
      [x + d * 54, y + 68],
      [x + d * 28, y + 74],
      [x + d * 1.6, y + 65],
    ]);
    for (let i = 0; i < 4; i++) {
      const yy = y + 53 - i * 12.4;
      const in0 = d < 0 && i === 0 ? 20 : 9;
      p.piece('M+', [
        [x + d * in0, yy],
        [x + d * 44, yy + 2],
        [x + d * 44, yy + 6.6],
        [x + d * in0, yy + 4.6],
      ]);
    }
  }
  p.piece('B+', [
    [x + 11, y - 3],
    [x + 18, y - 3],
    [x + 18, y - 23],
    [x + 14.5, y - 18],
    [x + 11, y - 23],
  ]);
  return p;
}

/** A breakfast: pancakes with butter and syrup, a pot of coffee and a mug. */
export function breakfast() {
  const p = new Part('breakfast', 613);
  p.along({ from: [10, 0], to: [158, 0], t: 6.5, l: 37, deck: IRON });
  // The stack: each pancake in one piece, round at its ends.
  const cake = (x0, x1, y, h, tone) =>
    p.piece(tone, [
      [x0 + 7, y],
      [x1 - 7, y],
      [x1, y + h * 0.34],
      [x1, y + h * 0.66],
      [x1 - 7, y + h],
      [x0 + 7, y + h],
      [x0, y + h * 0.66],
      [x0, y + h * 0.34],
    ]);
  const stack = [
    [24, 144, 'C'],
    [30, 140, 'S'],
    [22, 139, 'C'],
    [29, 146, 'S'],
    [25, 141, 'C'],
  ];
  stack.forEach(([a, b, tone], i) => cake(a, b, 8.5 + i * 16, 14.4, tone));
  const top = 8.5 + 5 * 16;
  // Syrup, poured over and running down, and a square of butter on it.
  const drip = (x, w, long) =>
    p.piece('B+', [
      [x, top - 2.6],
      [x + w, top - 2.6],
      [x + w, top - long + 5],
      [x + w - 3.4, top - long],
      [x + 3.4, top - long],
      [x, top - long + 5],
    ]);
  cake(38, 130, top - 2, 8, 'B+');
  drip(48, 12, 30);
  drip(78, 11, 19);
  drip(106, 12, 46);
  p.piece('P+', rect(70, top + 7.6, 97, top + 20));
  // The coffee pot: a spout on the left, a handle on the right.
  p.back([
    [186, 0],
    [256, 0],
    [245, 100],
    [197, 100],
  ]);
  p.lay({
    shape: [
      [186, 0],
      [256, 0],
      [246, 94],
      [196, 94],
    ],
    h: 12,
    l: 27,
    j: 2.2,
    deck: RED,
  });
  p.along({ from: [191, 96], to: [251, 96], t: 7, l: 30, deck: IRON });
  p.piece('K', rect(214, 104.6, 228, 113));
  p.piece('K', [
    [188.4, 36],
    [191.4, 62],
    [172, 88],
    [163, 88],
  ]);
  p.along({ from: [248, 79], to: [268, 79], t: 7, l: 30, deck: [['K', 1]] });
  p.along({ from: [261, 77], to: [261, 33], t: -7, l: 23, deck: [['K', 1]] });
  p.along({ from: [253, 24], to: [268, 24], t: 7, l: 30, deck: [['K', 1]] });
  steam(p, 221, 121, 2);
  mug(p, 273, 0, { w: 24, h: 30 });
  return p;
}

/** Easter: the tall red cross beside our sign, the sun coming up behind it, eggs in the grass. */
export function easter() {
  const p = new Part('easter', 614);
  const cx = 154;
  // The sun on the ground line, and its light in rays of brick.
  const n = 11;
  for (let i = 1; i < n - 1; i++) {
    const a = (Math.PI * (i + 0.5)) / n;
    const long = i % 2 ? 148 : 118;
    for (let r = 62; r + 8 < long; r += 29) {
      const b = Math.min(r + 27, long);
      const half = (q) => 2.2 + q * 0.055;
      const at = (q, s) => [
        cx + Math.cos(a) * q - Math.sin(a) * half(q) * s,
        2 + Math.sin(a) * q + Math.cos(a) * half(q) * s,
      ];
      p.piece(i % 2 ? 'S' : 'P', [at(r, 1), at(b, 1), at(b, -1), at(r, -1)]);
    }
  }
  p.back(dome(cx, 0, 54, 54));
  p.lay({ shape: dome(cx, 0, 52, 52), h: 11, l: 25, j: 2.2, deck: CLAY });
  const red = cross();
  const box = red.box();
  const k = 176 / (box.y1 - box.y0);
  p.place(red, { x: cx - ((box.x0 + box.x1) / 2) * k, y: -box.y0 * k, k });
  // The eggs.
  for (const [x, tone, band] of [
    [42, 'L', 'P'],
    [76, 'K', 'C'],
    [240, 'B', 'S'],
    [268, 'M', 'P'],
  ]) {
    p.piece(tone, oval(x, 14, 11, 14, 16));
    p.piece(`${band}+`, [
      [x - 10, 11],
      [x - 5, 15],
      [x, 11],
      [x + 5, 15],
      [x + 10, 11],
      [x + 10, 15.4],
      [x + 5, 19.4],
      [x, 15.4],
      [x - 5, 19.4],
      [x - 10, 15.4],
    ]);
  }
  return p;
}

/** "A bonfire with chili, hot dogs and s’mores." */
export function bonfire() {
  const p = new Part('bonfire', 615);
  const cx = 154;
  // Three tongues of flame, each with a paler one inside it, cut out so the joints stay open.
  const tongues = [
    [
      [-60, 22],
      [-8, 22],
      [-14, 58],
      [-44, 104],
      [-58, 122],
      [-68, 62],
    ],
    [
      [-34, 22],
      [38, 22],
      [46, 66],
      [30, 116],
      [4, 168],
      [-26, 112],
      [-42, 62],
    ],
    [
      [8, 22],
      [60, 22],
      [70, 58],
      [64, 100],
      [54, 138],
      [22, 74],
    ],
  ].map((t) => t.map(([x, y]) => [cx + x, y]));
  const mid = [
    [cx - 32, 22],
    [cx + 32, 22],
    [cx + 34, 48],
    [cx + 20, 78],
    [cx + 1, 112],
    [cx - 20, 76],
    [cx - 34, 46],
  ];
  const core = [
    [cx - 15, 22],
    [cx + 15, 22],
    [cx + 17, 40],
    [cx + 2, 70],
    [cx - 17, 40],
  ];
  p.back(...tongues);
  p.lay({ shape: tongues, union: true, holes: [mid], h: 11.4, l: 25, j: 2, deck: RED });
  p.lay({ shape: mid, holes: [core], h: 11.4, l: 21, j: 2, deck: CLAY });
  p.lay({ shape: core, h: 11.4, l: 22, j: 2, deck: [['P', 1]] });
  // Sparks.
  for (const [x, y] of [
    [126, 150],
    [184, 158],
    [113, 168],
    [200, 174],
  ])
    p.piece('C', [
      [x - 3.6, y],
      [x, y - 4.4],
      [x + 3.6, y],
      [x, y + 5],
    ]);
  // Logs, crossed, and the ring of stones round them.
  p.along({ from: [88, 8], to: [214, 27], t: 12, l: 42, deck: [['M+', 1]] });
  p.along({ from: [94, 28], to: [220, 9], t: 12, l: 42, deck: [['K+', 1]] });
  for (let i = 0; i < 9; i++)
    p.piece(['M+', 'S+', 'K+', 'C+'][i % 4], oval(76 + i * 19.6, 7.4, 9.4, 7.8, 11));
  // A marshmallow on a stick, held out from each side.
  for (const d of [-1, 1]) {
    const tip = [cx + d * 84, 84];
    const hand = [cx + d * 149, 40];
    const [from, to] = d < 0 ? [hand, tip] : [tip, hand];
    p.along({ from, to, t: 4.6, l: 40, deck: TIMBER });
    p.piece('P+', rect(tip[0] - 9, tip[1] - 6, tip[0] + 9, tip[1] + 12));
  }
  return p;
}

/** Christmas: a tree with a star, garlands and lights, and gifts beside it. */
export function tree() {
  const p = new Part('tree', 616);
  const cx = 150;
  p.lay({ shape: rect(cx - 18, 0, cx + 18, 16), h: 8, l: 18, j: 2, deck: RED });
  p.piece('M', rect(cx - 6, 17.6, cx + 6, 28));
  const tiers = [
    [26, 62, 66],
    [68, 50, 54],
    [106, 36, 46],
  ];
  for (const [y, half, high] of tiers) {
    const shape = [
      [cx - half, y],
      [cx + half, y],
      [cx + 5, y + high],
      [cx - 5, y + high],
    ];
    p.back(shape);
    p.lay({ shape, h: 10.4, l: 23, j: 2, deck: IRON });
  }
  // Two garlands, and lights.
  const swag = (y, half, drop) => {
    const at = (t) => [cx - half + 2 * half * t, y - Math.sin(Math.PI * t) * drop + t * 6];
    for (let i = 0; i < 6; i++)
      p.along({ from: at(i / 6), to: at((i + 0.9) / 6), t: 4, l: 60, deck: [['C+', 1]] });
  };
  swag(52, 46, 12);
  swag(92, 34, 9);
  for (const [x, y, tone] of [
    [-34, 33, 'L'],
    [-8, 30, 'P'],
    [24, 34, 'L'],
    [-26, 60, 'P'],
    [2, 57, 'L'],
    [33, 65, 'P'],
    [-15, 78, 'L'],
    [14, 76, 'P'],
    [-5, 104, 'P'],
    [13, 110, 'L'],
    [0, 128, 'P'],
  ])
    p.piece(`${tone}+`, oval(cx + x, y, 4.6, 4.8, 10));
  // The star.
  p.piece(
    'S+',
    Array.from({ length: 10 }, (_, i) => {
      const a = Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 5.6 : 14;
      return [cx + Math.cos(a) * r, 163 + Math.sin(a) * r];
    }),
  );
  const gift = (x, w, h, paper, ribbon) => {
    const mid = x + w / 2;
    p.piece(paper, rect(x, 0, mid - 3, h - 8));
    p.piece(paper, rect(mid + 3, 0, x + w, h - 8));
    p.piece(paper, rect(x - 2, h - 6.6, mid - 3, h));
    p.piece(paper, rect(mid + 3, h - 6.6, x + w + 2, h));
    p.piece(ribbon, rect(mid - 1.8, 0, mid + 1.8, h));
    for (const d of [-1, 1])
      p.piece(ribbon, [
        [mid + d * 0.6, h + 1],
        [mid + d * 10, h + 12],
        [mid + d * 13, h + 2.6],
      ]);
  };
  gift(222, 46, 36, 'L', 'P');
  gift(36, 38, 46, 'C', 'B');
  gift(4, 28, 26, 'K', 'S');
  return p;
}

/** The Lord's Supper: a cup, a loaf and a plate on a table with a white cloth. */
export function communion() {
  const p = new Part('communion', 617);
  for (const x of [58, 254]) p.along({ from: [x, 0], to: [x, 22], t: 8, l: 30, deck: IRON });
  p.lay({ shape: rect(44, 20, 264, 66), h: 11.4, l: 28, j: 2, deck: PALE });
  p.along({ from: [36, 67], to: [272, 67], t: 7.5, l: 34, deck: TIMBER });
  const y = 76;
  // The cup.
  p.along({ from: [90, y], to: [134, y], t: 6, l: 24, deck: IRON });
  p.lay({ shape: rect(106, y + 7.4, 118, y + 30), h: 11.4, l: 30, j: 2, deck: RED, vary: 0 });
  p.back([
    [98, y + 32],
    [126, y + 32],
    [138, y + 78],
    [86, y + 78],
  ]);
  p.lay({
    shape: [
      [98, y + 32],
      [126, y + 32],
      [138, y + 78],
      [86, y + 78],
    ],
    h: 11.6,
    l: 21,
    j: 2,
    deck: RED,
  });
  p.along({ from: [84, y + 79.6], to: [140, y + 79.6], t: 5, l: 30, deck: IRON });
  // The plate and the loaf.
  p.along({ from: [150, y], to: [246, y], t: 6, l: 32, deck: IRON });
  p.lay({ shape: dome(198, y + 7.4, 38, 34), h: 11.2, l: 24, j: 2, deck: CLAY });
  for (const x of [179, 193, 207])
    p.piece('M+', [
      [x, y + 20],
      [x + 4, y + 19],
      [x + 9, y + 30],
      [x + 5, y + 31],
    ]);
  return p;
}

/** Anything else the church puts on: flags strung over a picket fence and its open gate. */
export function flags() {
  const p = new Part('flags', 618);
  const posts = [14, 154, 294];
  const top = 158;
  for (const x of posts) {
    p.along({ from: [x - 4, 0], to: [x - 4, top], t: -8, l: 27, deck: IRON });
    p.piece('C', oval(x, top + 7, 6.4, 6.4, 11));
  }
  const tones = ['L', 'S', 'B', 'C', 'K', 'P'];
  const line = (x0, x1, y, drop, from) => {
    const at = (t) => [x0 + (x1 - x0) * t, y - Math.sin(Math.PI * t) * drop];
    for (let i = 0; i < 5; i++)
      p.along({ from: at(i / 5), to: at((i + 0.96) / 5), t: 2.4, l: 90, deck: TIMBER });
    for (let i = 0; i < 5; i++) {
      const [a, b] = [at((i + 0.1) / 5), at((i + 0.9) / 5)];
      p.piece(tones[(i + from) % tones.length], [
        [a[0], a[1] - 1.6],
        [b[0], b[1] - 1.6],
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 25],
      ]);
    }
  };
  line(18, 150, 150, 20, 0);
  line(158, 290, 150, 20, 3);
  line(18, 150, 106, 18, 4);
  line(158, 290, 106, 18, 1);
  // The fence each side of the gate.
  for (const [a, b] of [
    [26, 108],
    [200, 282],
  ]) {
    p.along({ from: [a - 6, 15], to: [b + 6, 15], t: 5, l: 40, deck: CLAY });
    p.along({ from: [a - 6, 34], to: [b + 6, 34], t: 5, l: 40, deck: CLAY });
    for (let x = a; x + 9 <= b + 2; x += 14.6)
      p.piece(p.pick(PALE), [
        [x, 0],
        [x + 10, 0],
        [x + 10, 45],
        [x + 5, 53],
        [x, 45],
      ]);
  }
  return p;
}

export const EVENT_PICTURES = {
  supper,
  study,
  breakfast,
  easter,
  bonfire,
  tree,
  communion,
  flags,
};
