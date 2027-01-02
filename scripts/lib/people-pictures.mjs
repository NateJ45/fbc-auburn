// Safe to edit by hand
// The small brick pictures of what people do here: each stands at the end of somebody's row on
// Leadership until there is a photograph of them (LeaderLetterBlock.astro), and can stand over a
// column of words like the others. Same library, same frame, feet on the same line as
// brick-pictures.mjs, which adds them to its list. Draw only what the church's own words say: the
// note beside each picture quotes the person's card. No people, and nothing we do not know.
import { Part, rect, oval } from './brick-scene.mjs';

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

/** A wheel: a tyre in segments, a pale hub, a nut. */
function wheel(p, x, y, r) {
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const b = ((i + 0.86) / n) * Math.PI * 2;
    const at = (t, q) => [x + Math.cos(t) * q, y + Math.sin(t) * q];
    p.piece(i % 4 ? 'K' : 'M', [
      at(a, r),
      at((a + b) / 2, r + 0.5),
      at(b, r),
      at(b, r * 0.6),
      at(a, r * 0.6),
    ]);
  }
  p.piece('S', oval(x, y, r * 0.48, r * 0.48, 12));
  p.piece('K', oval(x, y, r * 0.15, r * 0.15, 8));
}

/** A shut book lying down: its cover, and the pages showing at the near edge. */
function book(p, x0, x1, y, h, cover) {
  p.piece(cover, rect(x0, y + h - 2.6, x1, y + h));
  p.piece('P', rect(x0 + 3, y + 2.9, x1 - 1, y + h - 2.9));
  p.piece(cover, rect(x0, y, x1, y + 2.6));
  p.piece(cover, rect(x0 - 2.6, y, x0 + 2.4, y + h));
}

/** An open Bible seen from the front: two pages that rise from the middle, lines, a ribbon. */
function openBible(p, x, y, w, h) {
  p.piece('K', [
    [x - w - 3, y - 3],
    [x + w + 3, y - 3],
    [x + w + 4, y + 1.5],
    [x - w - 4, y + 1.5],
  ]);
  for (const d of [-1, 1]) {
    p.piece('P', [
      [x + d * 1.2, y + 1],
      [x + d * w, y + 3],
      [x + d * (w + 3), y + h],
      [x + d * w * 0.5, y + h + 3.5],
      [x + d * 1.2, y + h - 1],
    ]);
    for (let i = 0; i < 3; i++) {
      const yy = y + h * 0.76 - i * h * 0.22;
      p.piece('M', [
        [x + d * 6, yy],
        [x + d * (w - 4), yy + 1.4],
        [x + d * (w - 4), yy + 3.2],
        [x + d * 6, yy + 1.8],
      ]);
    }
  }
}

/** Elder: "The pastor and elders lead and teach" (the page's own words). */
export function pulpit() {
  const p = new Part('pulpit', 301);
  p.along({ from: [88, 0], to: [220, 0], t: 9, l: 33, deck: IRON });
  const cx = 154;
  p.back([
    [100, 9],
    [208, 9],
    [202, 104],
    [106, 104],
  ]);
  p.lay({
    shape: [
      [100, 10],
      [208, 10],
      [202, 102],
      [106, 102],
    ],
    holes: [rect(cx - 6, 24, cx + 6, 90), rect(cx - 21, 58, cx + 21, 70)],
    h: 11.5,
    l: 26,
    j: 2.2,
    deck: RED,
  });
  p.lay({ shape: rect(cx - 4, 26, cx + 4, 56), h: 15, l: 30, j: 2, deck: [['S', 1]], vary: 0 });
  p.piece('S', rect(cx - 19, 60, cx - 1.2, 68));
  p.piece('S', rect(cx + 1.2, 60, cx + 19, 68));
  p.piece('S', rect(cx - 4, 70, cx + 4, 88));
  p.along({ from: [98, 104], to: [210, 104], t: 7, l: 28, deck: TIMBER });
  p.along({ from: [90, 112.5], to: [218, 112.5], t: 7.5, l: 32, deck: IRON });
  openBible(p, cx, 124, 42, 24);
  p.piece('B', [
    [cx + 9, 112],
    [cx + 14, 112],
    [cx + 13, 102],
    [cx + 10.5, 104.5],
    [cx + 8, 102],
  ]);
  return p;
}

/** Deacon: "Ask Tim about Life Groups, fellowship and workdays." */
export function workday() {
  const p = new Part('workday', 302);
  // The stepladder.
  const L = (t) => [38 + 38 * t, 148 * t];
  const R = (t) => [124 - 38 * t, 148 * t];
  for (const t of [0.17, 0.37, 0.57, 0.77]) {
    const [a, y] = L(t);
    const [b] = R(t);
    p.along({ from: [a + 1, y], to: [b - 1, y], t: 6, l: 22, deck: CLAY });
  }
  p.along({ from: L(0), to: L(1), t: 7, l: 26, deck: TIMBER });
  p.along({ from: [R(0)[0] + 7, 1.6], to: [R(1)[0] + 7, 148], t: 7, l: 26, deck: TIMBER });
  p.along({ from: [62, 149], to: [101, 149], t: 8.5, l: 20, deck: IRON });
  // The toolbox, open, with its bar across the top.
  p.back(rect(146, 0, 246, 42));
  for (const [x, top] of [
    [150, 72],
    [237, 72],
  ])
    p.along({ from: [x + 5, 40], to: [x + 5, top], t: 7, l: 17, deck: TIMBER });
  // A hammer, a spanner and a brush standing in it.
  p.along({ from: [176, 40], to: [172, 78], t: 5, l: 40, deck: [['C', 1]] });
  p.piece('K', [
    [158, 79],
    [184, 82],
    [185, 91],
    [165, 90],
    [158, 86],
  ]);
  p.along({ from: [203, 40], to: [203, 66], t: 6, l: 40, deck: [['S', 1]] });
  p.piece('S', [
    [193, 67],
    [207, 67],
    [210, 80],
    [204, 82],
    [203, 74],
    [197, 74],
    [196, 82],
    [190, 80],
  ]);
  p.along({ from: [224, 40], to: [227, 62], t: 5.5, l: 40, deck: [['L', 1]] });
  p.piece('M', rect(216, 62, 231, 68));
  p.piece('P', rect(217, 69, 230, 82));
  p.along({ from: [146, 74], to: [156, 74], t: 7, l: 20, deck: IRON });
  p.along({ from: [232, 74], to: [245, 74], t: 7, l: 20, deck: IRON });
  p.lay({ shape: rect(146, 0, 246, 42), h: 10.8, l: 25, j: 2.2, deck: RED });
  // The coffee.
  p.lay({ shape: rect(262, 0, 288, 27), h: 9.2, l: 15, j: 1.8, deck: IRON });
  for (const [a, b] of [
    [
      [289, 20],
      [297, 17],
    ],
    [
      [297, 17],
      [297, 8],
    ],
    [
      [297, 8],
      [289, 5],
    ],
  ])
    p.along({ from: a, to: b, t: 3.6, l: 30, deck: [['K', 1]] });
  for (const x of [268, 279])
    p.piece('S', [
      [x, 32],
      [x + 3.4, 32],
      [x + 1, 39],
      [x + 4.4, 47],
      [x + 1, 47],
      [x - 2.4, 39],
    ]);
  return p;
}

/** "Leads Wednesday Night Kids and the church van, and organizes the food pantry." */
export function van() {
  const p = new Part('van', 303);
  const [back, front] = [62, 196];
  const arches = [oval(back, 21, 26, 26, 22), oval(front, 21, 26, 26, 22)];
  // The body below the windows, its pale stripe, and the cabin over it.
  p.back(
    [
      [14, 18],
      [244, 18],
      [244, 62],
      [224, 64],
      [208, 108],
      [20, 108],
      [14, 100],
    ],
    oval(back, 21, 22, 22, 18),
    oval(front, 21, 22, 22, 18),
  );
  const cross = [rect(122, 22, 136, 50), rect(114, 32, 144, 43)];
  p.lay({
    shape: rect(14, 18, 244, 50),
    holes: [...arches, ...cross],
    h: 10.6,
    l: 26,
    j: 2.2,
    deck: RED,
  });
  p.piece('S', rect(125.5, 22, 132.5, 32));
  p.piece('S', rect(116, 34, 124.4, 41));
  p.piece('S', rect(125.5, 33.2, 132.5, 49));
  p.piece('S', rect(133.6, 34, 142, 41));
  p.lay({ shape: rect(14, 52, 245, 60), h: 10, l: 34, j: 2, deck: [['S', 1]] });
  const panes = [rect(28, 70, 62, 94), rect(70, 70, 104, 94), rect(112, 70, 146, 94)];
  const shield = [
    [156, 70],
    [214, 70],
    [204, 94],
    [156, 94],
  ];
  p.lay({
    shape: [
      [14, 62],
      [232, 62],
      [212, 108],
      [18, 108],
    ],
    holes: [...panes, shield],
    h: 10.6,
    l: 26,
    j: 2.2,
    deck: RED,
  });
  for (const q of panes) p.lay({ shape: q, h: 12.6, l: 60, j: 1.8, deck: IRON, vary: 0 });
  p.lay({
    shape: [
      [156, 70],
      [181, 70],
      [181, 94],
      [156, 94],
    ],
    h: 12.6,
    l: 60,
    j: 1.8,
    deck: IRON,
    vary: 0,
  });
  p.piece('K', [
    [184, 70],
    [214, 70],
    [204, 94],
    [184, 94],
  ]);
  p.along({ from: [16, 109], to: [210, 109], t: 6, l: 30, deck: IRON });
  // Lamps and bumpers.
  p.piece('P', oval(238, 41, 4.6, 5.4, 10));
  p.piece('C', rect(12, 36, 17, 47));
  p.along({ from: [222, 13], to: [250, 13], t: 7, l: 15, deck: IRON });
  p.along({ from: [8, 13], to: [36, 13], t: 7, l: 15, deck: IRON });
  wheel(p, back, 21, 21);
  wheel(p, front, 21, 21);
  // A bag of food on the step.
  p.piece('M', oval(276, 52, 7, 10, 10));
  p.piece('S', [
    [283, 44],
    [291, 44],
    [295, 68],
    [289, 72],
    [284, 66],
  ]);
  p.back(rect(266, 0, 298, 46));
  p.lay({ shape: rect(266, 0, 298, 42), h: 10.6, l: 18, j: 2, deck: CLAY });
  for (let i = 0; i < 4; i++)
    p.piece('C', [
      [266.5 + i * 8, 43],
      [273.5 + i * 8, 43],
      [270 + i * 8, 48.5],
    ]);
  return p;
}

/** A microphone: from the foot of its handle at x, y, lying at angle a. */
function microphone(p, x, y, a, k = 1) {
  const at = (u, v) => [
    x + (u * Math.cos(a) - v * Math.sin(a)) * k,
    y + (u * Math.sin(a) + v * Math.cos(a)) * k,
  ];
  p.piece('K', [at(-9, -3.4), at(16, -4.6), at(16, 4.6), at(-9, 3.4)]);
  p.piece('K', [at(17.6, -4.8), at(34, -6.4), at(34, 6.4), at(17.6, 4.8)]);
  p.piece('L', [at(35.6, -8.6), at(41, -8.6), at(41, 8.6), at(35.6, 8.6)]);
  const c = at(53, 0);
  p.piece('S', oval(c[0], c[1], 13.5 * k, 13.5 * k, 16));
  for (const s of [-6, 0, 6]) {
    const r = Math.sqrt(12.2 ** 2 - s * s);
    p.piece('M+', [
      at(53 - r, s - 0.8),
      at(53 + r, s - 0.8),
      at(53 + r, s + 0.8),
      at(53 - r, s + 0.8),
    ]);
    p.piece('M+', [
      at(53 + s - 0.8, -r),
      at(53 + s + 0.8, -r),
      at(53 + s + 0.8, r),
      at(53 + s - 0.8, r),
    ]);
  }
}

/** "Leads worship on Sundays." */
export function music() {
  const p = new Part('music', 304);
  // The music stand.
  p.along({ from: [72, 0], to: [101, 22], t: 5, l: 18, deck: IRON });
  p.along({ from: [101, 17], to: [131, 0], t: 5, l: 18, deck: IRON });
  p.along({ from: [104, 20], to: [104, 92], t: 6, l: 24, deck: IRON });
  p.back([
    [42, 92],
    [160, 92],
    [168, 158],
    [34, 158],
  ]);
  p.along({ from: [38, 91], to: [164, 91], t: 7.5, l: 26, deck: TIMBER });
  for (const d of [-1, 1]) {
    const x = (v) => 101 + d * v;
    p.piece('P', [
      [x(1.5), 100],
      [x(56), 100],
      [x(61), 156],
      [x(1.5), 156],
    ]);
    // Two staves, and the notes on them.
    for (const y of [140, 118]) {
      for (const dy of [0, 5])
        p.piece('M', rect(Math.min(x(7), x(54)), y + dy, Math.max(x(7), x(54)), y + dy + 1.3));
      for (const [at, up] of [
        [15, 0],
        [29, 4],
        [43, 1],
      ]) {
        const nx = x(at);
        p.piece('K', oval(nx, y + up, 3.6, 2.8, 8));
        p.piece('K', rect(nx + 2, y + up, nx + 3.6, y + up + 12));
      }
    }
  }
  // The microphone.
  p.along({ from: [196, 0], to: [244, 0], t: 7.5, l: 24, deck: IRON });
  p.along({ from: [222.5, 8], to: [222.5, 122], t: 5, l: 30, deck: TIMBER });
  microphone(p, 226, 122, 2.42, 1);
  // Hymnals.
  book(p, 255, 300, 0, 11, 'K');
  book(p, 258, 297, 12, 11, 'B');
  book(p, 254, 295, 24, 11, 'L');
  return p;
}

/** "Plays for the hymns on Sunday mornings." */
export function piano() {
  const p = new Part('piano', 305);
  p.back(rect(40, 0, 224, 138));
  // The case over the keys, with the hymnal open on it.
  p.lay({
    shape: rect(44, 82, 220, 134),
    holes: [rect(94, 86, 170, 126)],
    h: 11,
    l: 27,
    j: 2.2,
    deck: RED,
  });
  p.along({ from: [37, 136], to: [227, 136], t: 7.5, l: 32, deck: IRON });
  for (const d of [-1, 1]) {
    const x = (v) => 132 + d * v;
    p.piece('P', [
      [x(1.4), 90],
      [x(34), 90],
      [x(35), 125],
      [x(1.4), 124],
    ]);
    for (const y of [113, 100]) {
      p.piece('M', rect(Math.min(x(5), x(31)), y, Math.max(x(5), x(31)), y + 1.3));
      for (const at of [10, 19, 27]) {
        p.piece('K', oval(x(at), y + 1, 2.5, 2, 7));
        p.piece('K', rect(x(at) + 1.3, y + 1, x(at) + 2.6, y + 8.5));
      }
    }
  }
  p.along({ from: [90, 82], to: [174, 82], t: 5.5, l: 28, deck: TIMBER });
  // The keys: pale ones side by side, dark ones in twos and threes.
  for (let i = 0; i < 21; i++) p.piece('P', rect(44 + i * 8.4, 61, 51.4 + i * 8.4, 79));
  for (let i = 0; i < 20; i++)
    if (![2, 6, 9, 13, 16].includes(i))
      p.piece('K', rect(49.6 + i * 8.4, 68, 54.2 + i * 8.4, 79.6));
  p.along({ from: [37, 52], to: [227, 52], t: 7.5, l: 32, deck: IRON });
  // Below the keys: the panel, two legs, the pedals.
  p.lay({ shape: rect(56, 10, 208, 50), h: 10.6, l: 27, j: 2.2, deck: RED });
  p.along({ from: [47, 0], to: [47, 50], t: 9, l: 25, deck: IRON });
  p.along({ from: [226, 0], to: [226, 50], t: 9, l: 25, deck: IRON });
  for (const x of [120, 130, 140]) p.piece('C', rect(x - 3, 1, x + 3, 8));
  // The stool.
  p.along({ from: [240, 36], to: [298, 36], t: 9, l: 20, deck: RED });
  for (const x of [252, 294]) p.along({ from: [x, 0], to: [x, 35], t: 6.5, l: 20, deck: TIMBER });
  // Two hymnals on the lid.
  book(p, 52, 96, 145, 9, 'B');
  book(p, 56, 92, 155, 8, 'K');
  return p;
}

/** "Keeps the church’s books and teaches Sunday School." */
export function desk() {
  const p = new Part('desk', 306);
  // The blackboard on its easel.
  p.along({ from: [20, 0], to: [46, 64], t: 7, l: 24, deck: TIMBER });
  p.along({ from: [123, 64], to: [149, 0], t: 7, l: 24, deck: TIMBER });
  p.back(rect(14, 60, 150, 152));
  p.along({ from: [14, 60], to: [150, 60], t: 7.5, l: 30, deck: TIMBER });
  p.along({ from: [14, 146], to: [150, 146], t: 7.5, l: 30, deck: TIMBER });
  p.along({ from: [21.5, 69], to: [21.5, 145], t: 7.5, l: 26, deck: TIMBER });
  p.along({ from: [150, 69], to: [150, 145], t: 7.5, l: 26, deck: TIMBER });
  p.lay({ shape: rect(23.5, 69, 140.5, 144.5), h: 12.8, l: 32, j: 2, deck: [['K', 1]] });
  // Chalk: a heading, three lines, a tick.
  for (const [x0, x1, y] of [
    [34, 104, 126],
    [34, 92, 111],
    [34, 112, 98],
    [34, 80, 85],
  ])
    p.piece('P+', [
      [x0, y],
      [x1, y + 1],
      [x1, y + 5],
      [x0, y + 4.2],
    ]);
  p.along({ from: [106, 84], to: [113, 77], t: 4, l: 30, deck: [['C+', 1]] });
  p.along({ from: [111, 76], to: [128, 97], t: 4, l: 30, deck: [['C+', 1]] });
  // The desk, with the books, pencils in a pot, and an apple.
  const top = 54;
  p.along({ from: [166, top], to: [304, top], t: 9, l: 28, deck: TIMBER });
  for (const x of [182, 298]) p.along({ from: [x, 0], to: [x, top - 1], t: 8, l: 25, deck: IRON });
  p.lay({ shape: rect(246, 26, 288, 52), h: 12.6, l: 60, j: 2, deck: RED, vary: 0 });
  p.piece('S', rect(263, 32, 271, 35.4));
  const d = top + 10;
  book(p, 178, 232, d, 13, 'K');
  book(p, 182, 228, d + 14, 11, 'B');
  book(p, 179, 222, d + 26, 11, 'L');
  p.along({ from: [251, d + 20], to: [247, d + 42], t: 4, l: 40, deck: [['C', 1]] });
  p.along({ from: [257, d + 20], to: [257, d + 47], t: 4, l: 40, deck: [['L', 1]] });
  p.along({ from: [262, d + 20], to: [267, d + 40], t: 4, l: 40, deck: [['S', 1]] });
  p.lay({ shape: rect(244, d, 265, d + 22), h: 11, l: 40, j: 2, deck: [['M', 1]], vary: 0 });
  p.piece('L', oval(284, d + 9, 9.5, 9, 12));
  p.along({ from: [285, d + 17], to: [287, d + 24], t: 2.4, l: 30, deck: [['M', 1]] });
  return p;
}

/** The letters on the blocks, as bars on a 5 by 7 grid. */
const LETTERS = {
  A: [
    [0, 0, 1.3, 5.6],
    [3.7, 0, 5, 5.6],
    [1, 5.7, 4, 7],
    [1.5, 2.3, 3.5, 3.5],
  ],
  B: [
    [0, 0, 1.3, 7],
    [1.6, 5.8, 4, 7],
    [1.6, 2.9, 4, 4.1],
    [1.6, 0, 4, 1.2],
    [3.9, 4.3, 5, 5.7],
    [3.9, 1.4, 5, 2.8],
  ],
  C: [
    [0, 1, 1.3, 6],
    [1, 5.8, 4.8, 7],
    [1, 0, 4.8, 1.2],
  ],
};

/** "Teaches the children’s Bible study." */
export function blocks() {
  const p = new Part('blocks', 307);
  const block = (x, y, letter, edge, ink) => {
    const s = 62;
    p.back(rect(x, y, x + s, y + s));
    p.along({ from: [x, y], to: [x + s, y], t: 8, l: 21, deck: edge });
    p.along({ from: [x, y + s - 8], to: [x + s, y + s - 8], t: 8, l: 21, deck: edge });
    p.along({ from: [x + 8, y + 9.4], to: [x + 8, y + s - 9.4], t: 8, l: 22, deck: edge });
    p.along({ from: [x + s, y + 9.4], to: [x + s, y + s - 9.4], t: 8, l: 22, deck: edge });
    p.piece('P', rect(x + 9.6, y + 9.6, x + s - 9.6, y + s - 9.6));
    const k = 4.9;
    for (const [a, b, c, d] of LETTERS[letter])
      p.piece(
        ink,
        rect(x + s / 2 + (a - 2.5) * k, y + 14 + b * k, x + s / 2 + (c - 2.5) * k, y + 14 + d * k),
      );
  };
  block(72, 0, 'A', RED, 'K');
  block(138, 0, 'B', IRON, 'B');
  block(104, 64, 'C', CLAY, 'K');
  // Crayons in a tub.
  for (const [x, lean, h, tone] of [
    [22, -5, 30, 'L'],
    [30, -1, 36, 'K'],
    [39, 2, 32, 'C'],
    [47, 6, 27, 'B'],
  ]) {
    p.along({ from: [x + 6, 28], to: [x + 6 + lean, 28 + h], t: 6.4, l: 60, deck: [[tone, 1]] });
    p.piece(tone, [
      [x + lean, 29.5 + h],
      [x + 5.6 + lean, 29.5 + h],
      [x + 3 + lean * 1.2, 36 + h],
    ]);
  }
  p.back(rect(17, 0, 57, 32));
  p.lay({ shape: rect(17, 0, 57, 32), h: 10.8, l: 20, j: 2, deck: TIMBER });
  // A Bible standing up, its pages at the side.
  p.back(rect(218, 0, 272, 78));
  p.lay({
    shape: rect(218, 0, 264, 78),
    holes: [rect(237, 26, 245, 64), rect(228, 45, 254, 53)],
    h: 11.2,
    l: 20,
    j: 2,
    deck: [
      ['B', 0.72],
      ['L', 0.28],
    ],
  });
  p.piece('S', rect(238.6, 27, 243.4, 62.6));
  p.piece('S', rect(229.5, 46.6, 237.2, 51.4));
  p.piece('S', rect(244.8, 46.6, 252.5, 51.4));
  for (let i = 0; i < 4; i++) p.piece('P', rect(266, 3 + i * 18.6, 271, 19.6 + i * 18.6));
  return p;
}

/** For anyone else who serves: the church itself. */
export function church() {
  const p = new Part('church', 309);
  const cx = 154;
  const [x0, x1, eave, peak] = [84, 224, 62, 112];
  const front = [
    [x0, 0],
    [x1, 0],
    [x1, eave],
    [cx, peak],
    [x0, eave],
  ];
  const windows = [rect(99, 22, 119, 50), rect(189, 22, 209, 50)];
  // The steeple stands behind the gable: a box with an opening, a spire, a cross.
  p.back(rect(cx - 16, peak - 14, cx + 16, peak + 22));
  p.lay({ shape: rect(cx - 15, peak - 12, cx + 15, peak + 21), h: 11, l: 16, j: 2, deck: PALE });
  p.piece('K', rect(cx - 4.5, peak + 6, cx + 4.5, peak + 17));
  p.lay({
    shape: [
      [cx - 14, peak + 23],
      [cx + 14, peak + 23],
      [cx + 1.6, 169],
      [cx - 1.6, 169],
    ],
    h: 9.4,
    l: 15,
    j: 2,
    deck: PALE,
  });
  p.piece('K', rect(cx - 1.4, 169, cx + 1.4, 180));
  p.piece('K', rect(cx - 4.6, 173.4, cx + 4.6, 176));
  // The front, with its door up two steps and a window each side.
  p.back(front);
  p.lay({
    shape: front,
    holes: [rect(cx - 16, 0, cx + 16, 54), ...windows],
    h: 10.6,
    l: 25,
    j: 2.2,
    deck: RED,
  });
  for (const w of windows) {
    const [[a, y]] = w;
    p.lay({ shape: w, h: 14, l: 10, j: 2, deck: IRON, vary: 0 });
    p.along({ from: [a - 3, y - 6], to: [a + 23, y - 6], t: 5, l: 30, deck: [['S+', 1]] });
  }
  for (const d of [-1, 1]) {
    p.piece(
      'K',
      rect(Math.min(cx + d * 1.1, cx + d * 13), 12, Math.max(cx + d * 1.1, cx + d * 13), 50),
    );
    p.piece('C+', oval(cx + d * 3.8, 29, 1.3, 1.3, 6));
  }
  p.piece('S', rect(cx - 15, 51, cx + 15, 55.5));
  p.along({ from: [cx - 19, 6], to: [cx + 19, 6], t: 4.6, l: 20, deck: [['S+', 1]] });
  p.along({ from: [cx - 25, 0], to: [cx + 25, 0], t: 4.8, l: 18, deck: [['S+', 1]] });
  // The roof.
  p.along({ from: [x0 - 11, eave - 8], to: [cx, peak + 1.5], t: 8.5, l: 27, deck: IRON });
  p.along({ from: [cx, peak + 1.5], to: [x1 + 11, eave - 8], t: 8.5, l: 27, deck: IRON });
  return p;
}

/** For a letter: a brick mailbox by the road, its flag up, with the post in it. */
export function mailbox() {
  const p = new Part('mailbox', 308);
  const cx = 154;
  p.along({ from: [cx - 48, 0], to: [cx + 48, 0], t: 9, l: 24, deck: IRON });
  p.back(rect(cx - 38, 9, cx + 38, 106));
  p.lay({ shape: rect(cx - 38, 10.5, cx + 38, 100), h: 11.2, l: 25, j: 2.2, deck: RED });
  p.along({ from: [cx - 45, 101], to: [cx + 45, 101], t: 8, l: 30, deck: [['S', 1]] });
  // The box: an arch of timber round its open mouth, which is dark.
  const arch = (r, y0, spring) => {
    const pts = [
      [cx - r, y0],
      [cx + r, y0],
    ];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI;
      pts.push([cx + Math.cos(a) * r, spring + Math.sin(a) * r * 0.92]);
    }
    return pts;
  };
  p.back(arch(34, 110, 142));
  p.lay({ shape: arch(22.6, 117, 142), h: 11, l: 22, j: 1.6, deck: [['K', 1]] });
  const [r0, r1, spring] = [24, 33, 142];
  for (const d of [-1, 1])
    p.along({
      from: [d < 0 ? cx - r0 : cx + r1, 111],
      to: [d < 0 ? cx - r0 : cx + r1, spring - 1],
      t: r1 - r0,
      l: 16,
      deck: IRON,
    });
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI + 0.02;
    const b = ((i + 0.9) / n) * Math.PI + 0.02;
    const at = (t, r) => [cx + Math.cos(t) * r, spring + Math.sin(t) * r * 0.92];
    p.piece(i % 4 === 2 ? 'K' : 'M', [
      at(a, r1),
      at((a + b) / 2, r1 + 0.5),
      at(b, r1),
      at(b, r0),
      at((a + b) / 2, r0 + 0.3),
      at(a, r0),
    ]);
  }
  p.along({ from: [cx - 33, 110.5], to: [cx + 33, 110.5], t: 5, l: 34, deck: IRON });
  // Its post.
  const envelope = (x, y, w, h, lean) => {
    const at = (a, b) => [
      x + a * Math.cos(lean) - b * Math.sin(lean),
      y + a * Math.sin(lean) + b * Math.cos(lean),
    ];
    p.piece('P+', [at(0, 0), at(w, 0), at(w, h), at(0, h)]);
    p.piece('C+', [at(1.5, h - 1), at(w / 2, h * 0.44), at(w / 2, h * 0.58), at(4.5, h - 1)]);
    p.piece('C+', [
      at(w - 1.5, h - 1),
      at(w / 2, h * 0.44),
      at(w / 2, h * 0.58),
      at(w - 4.5, h - 1),
    ]);
  };
  envelope(cx - 20, 121, 41, 27, 0.13);
  p.piece('L+', oval(cx - 1.5, 138.5, 3.6, 3.6, 9));
  // The flag. It goes up as the page opens: there is a letter.
  p.piece('K', rect(cx + 33.5, 121, cx + 37.5, 126));
  p.turns({ about: [cx + 39, 122], from: 96, after: 0.9, takes: 0.8 }, () => {
    p.along({ from: [cx + 41, 120], to: [cx + 41, 172], t: 4, l: 26, deck: [['K', 1]] });
    p.piece('L', rect(cx + 42.5, 156, cx + 68, 172));
  });
  // Tulips at its foot.
  for (const [x, h, tone] of [
    [66, 44, 'L'],
    [82, 56, 'C'],
    [97, 40, 'B'],
    [214, 42, 'C'],
    [229, 54, 'L'],
  ]) {
    p.along({ from: [x + 1.5, 0], to: [x + 1.5, h], t: 3, l: 20, deck: [['M', 1]] });
    p.piece('M', [
      [x + 1, 2],
      [x + 11, 17],
      [x + 7, 19],
      [x + 1, 9],
    ]);
    p.piece(tone, [
      [x - 6, h + 13],
      [x - 5, h + 3],
      [x, h],
      [x + 5, h + 3],
      [x + 6, h + 13],
      [x + 2.6, h + 8.4],
      [x, h + 14],
      [x - 2.6, h + 8.4],
    ]);
  }
  return p;
}

export const PEOPLE_PICTURES = {
  pulpit,
  workday,
  van,
  music,
  piano,
  desk,
  blocks,
  church,
  mailbox,
};
