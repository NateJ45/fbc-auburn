// Safe to edit by hand
// The parts of the history drawing on About, one for each thing the church's own history names
// (YearsBandBlock.astro puts them on the page, src/lib/history-scene.ts says where and when).
// Draw only what the words say: the note beside each part quotes them. What the words do not say
// (how the rented building looked, which side the hall is on) is drawn as plainly as it can be.
// Units are about one CSS pixel on a laptop; x runs right and y runs up from the ground.
import { Part, rect, oval } from './brick-scene.mjs';

const WALL = [
  ['L', 0.52],
  ['B', 0.48],
];
const SHADE = [
  ['B', 0.62],
  ['M', 0.38],
];
const ROOF = [
  ['K', 0.74],
  ['M', 0.26],
];
const WHITE = [
  ['S', 0.62],
  ['P', 0.3],
  ['C', 0.08],
];
const BOARD = [
  ['P', 0.62],
  ['S', 0.38],
];
const DARK = [
  ['K', 0.86],
  ['M', 0.14],
];
const TIMBER = [
  ['M', 0.7],
  ['K', 0.3],
];
const LEAF = [
  ['C', 0.5],
  ['S', 0.32],
  ['L', 0.18],
];

/** A window: a pale frame round panes. Returns the outline, so the wall can leave room for it. */
function windowAt(part, x0, y0, x1, y1, { lit = false, frame = WHITE, t = 5 } = {}) {
  part.along({ from: [x0, y0], to: [x1, y0], t, l: 24, deck: frame });
  part.along({ from: [x0, y1 - t], to: [x1, y1 - t], t, l: 24, deck: frame });
  part.along({ from: [x0 + t, y0 + t + 1], to: [x0 + t, y1 - t - 1], t, l: 24, deck: frame });
  part.along({ from: [x1, y0 + t + 1], to: [x1, y1 - t - 1], t, l: 24, deck: frame });
  const mid = (y0 + y1) / 2;
  const panes = lit
    ? [
        ['P', 0.7],
        ['S', 0.3],
      ]
    : DARK;
  part.lay({
    shape: rect(x0 + t + 1.5, y0 + t + 1.5, x1 - t - 1.5, mid - 1.4),
    h: 40,
    l: (x1 - x0 - 2 * t) / 2 + 0.5,
    shift: (x0 + x1) / 2,
    vary: 0,
    deck: panes,
  });
  part.lay({
    shape: rect(x0 + t + 1.5, mid + 1.4, x1 - t - 1.5, y1 - t - 1.5),
    h: 40,
    l: (x1 - x0 - 2 * t) / 2 + 0.5,
    shift: (x0 + x1) / 2,
    vary: 0,
    deck: panes,
  });
  return rect(x0, y0, x1, y1);
}

/** A tree: rounds of leaves laid as one mass, on a trunk that forks. w is the crown's width. */
function tree(part, x, { trunk = 56, w = 110, t = 11, deck = LEAF, h = 12, l = 26 } = {}) {
  const r = w / 2;
  const crown = [
    [-0.5, 0.5, 0.5, 0.4],
    [0.48, 0.56, 0.52, 0.44],
    [-0.02, 0.62, 0.66, 0.5],
    [-0.28, 1.02, 0.5, 0.46],
    [0.26, 1.16, 0.5, 0.5],
  ].map(([cx, cy, rx, ry]) => oval(x + r * cx, trunk + r * cy, r * rx, r * ry));
  part.back(...crown);
  part.along({ from: [x + t / 2, 0], to: [x + t / 2, trunk + r * 0.1], t, l: 22, deck: TIMBER });
  part.lay({ shape: crown, union: true, h, l, from: trunk + r * 0.12, deck, vary: 0.3 });
  return part;
}

/** 1957: the Staton home, where the prayer meetings were held. Its windows are lit. */
export function home() {
  const p = new Part('home', 1957);
  const holes = [
    rect(34, 35, 78, 91),
    rect(104, 35, 148, 91),
    rect(182, 0, 226, 79.3),
    rect(244, 35, 276, 91),
  ];
  p.back(rect(8, 0, 292, 112), [
    [-10, 106],
    [310, 106],
    [268, 192],
    [32, 192],
  ]);
  // The chimney stands behind the roof.
  p.lay({ shape: rect(212, 195, 240, 232), h: 11, l: 19, deck: WALL });
  p.along({ from: [208, 232], to: [244, 232], t: 7, l: 18, deck: ROOF });
  p.lay({ shape: rect(8, 0, 292, 106), holes, h: 11.7, l: 28, deck: WALL });
  p.lay({
    shape: [
      [-10, 112],
      [310, 112],
      [268, 192],
      [32, 192],
    ],
    h: 11.4,
    l: 23,
    deck: ROOF,
  });
  p.along({ from: [-10, 105], to: [310, 105], t: 6, l: 46, deck: WHITE });
  windowAt(p, 34, 35, 78, 91, { lit: true, frame: DARK, t: 4 });
  windowAt(p, 104, 35, 148, 91, { lit: true, frame: DARK, t: 4 });
  windowAt(p, 244, 35, 276, 91, { lit: true, frame: DARK, t: 4 });
  // The front door, a step, and a knob.
  p.along({ from: [187, 7], to: [187, 80], t: 5, l: 26, deck: WHITE });
  p.along({ from: [226, 7], to: [226, 80], t: 5, l: 26, deck: WHITE });
  p.along({ from: [188, 75], to: [220, 75], t: 5, l: 18, deck: WHITE });
  p.lay({ shape: rect(189, 7, 219, 73), h: 16.6, l: 15, deck: DARK, vary: 0 });
  p.lay({ shape: rect(174, 0, 234, 6.4), h: 6.4, l: 20, deck: WHITE });
  return p;
}

/** The home's tree. */
export function homeTree() {
  return tree(new Part('home-tree', 571), 0, { trunk: 70, w: 156, t: 14, h: 13, l: 29 });
}

/**
 * 1957 again: "enrolling 90 children". The front walk has ninety bricks in it, one for each child:
 * three courses of thirty. scripts/lib/history-parts.test.mjs counts them.
 */
export function ninety() {
  const p = new Part('ninety', 90);
  p.back(rect(0, -24, 458, 0));
  for (let row = 0; row < 3; row++)
    for (let n = 0; n < 30; n++) {
      const x = n * 15 + (row % 2 ? 7.5 : 0);
      p.piece(p.pick(WALL), rect(x + 1, -row * 8 - 7, x + 14, -row * 8 - 0.6));
    }
  return p;
}

/** 1958: the building rented on Hamilton-Scipio Road, and the heating stove's pipe and smoke. */
export function rented() {
  const p = new Part('rented', 1958);
  const holes = [rect(28, 40.8, 70, 99.8), rect(170, 40.8, 212, 99.8), rect(96, 0, 144, 89.6)];
  const front = [
    [0, 0],
    [240, 0],
    [240, 122],
    [120, 190],
    [0, 122],
  ];
  p.back(front);
  p.lay({
    shape: front,
    holes,
    h: 10.2,
    l: 76,
    j: 2.2,
    deck: [
      ['S', 0.6],
      ['P', 0.3],
      ['C', 0.1],
    ],
  });
  p.along({ from: [-18, 114], to: [120, 192], t: 12, l: 26, deck: ROOF });
  p.along({ from: [120, 192], to: [258, 114], t: 12, l: 26, deck: ROOF });
  windowAt(p, 28, 40.8, 70, 99.8, { frame: DARK, lit: true, t: 4 });
  windowAt(p, 170, 40.8, 212, 99.8, { frame: DARK, lit: true, t: 4 });
  p.along({ from: [101, 7], to: [101, 92], t: 5, l: 28, deck: TIMBER });
  p.along({ from: [144, 7], to: [144, 92], t: 5, l: 28, deck: TIMBER });
  p.along({ from: [102, 87], to: [138, 87], t: 5, l: 18, deck: TIMBER });
  p.lay({ shape: rect(103, 7, 119, 85), h: 19.5, l: 30, deck: WALL, vary: 0 });
  p.lay({ shape: rect(121, 7, 137, 85), h: 19.5, l: 30, deck: WALL, vary: 0 });
  p.lay({ shape: rect(88, 0, 152, 6.4), h: 6.4, l: 21, deck: TIMBER });
  // The stove's pipe, out through the side wall and up past the eaves.
  p.along({ from: [242, 70], to: [262, 70], t: 9, l: 22, deck: DARK });
  p.along({ from: [271, 62], to: [271, 206], t: 9, l: 24, deck: DARK });
  p.along({ from: [256, 210], to: [277, 210], t: 6, l: 22, deck: DARK });
  return p;
}
export function smoke() {
  const p = new Part('smoke', 1859);
  // Each curl is a bent ribbon, thickest in the middle, cut into bricks.
  const curl = (x, y, high, wide, thick) => {
    const at = (t) => [
      x + Math.sin(t * Math.PI * 1.9) * wide * (0.35 + t * 0.65) + t * 10,
      y + t * high,
    ];
    const half = (t) =>
      (thick / 2) * (0.34 + 0.66 * Math.sin(Math.PI * Math.min(0.96, 0.16 + t * 0.84)));
    const n = 6;
    for (let i = 0; i < n; i++) {
      const left = [];
      const right = [];
      for (let s = 0; s <= 3; s++) {
        const t = (i + 0.05 + (s / 3) * 0.9) / n;
        const [cx, cy] = at(t);
        const [dx, dy] = [at(t + 0.01)[0] - cx, at(t + 0.01)[1] - cy];
        const k = half(t) / Math.hypot(dx, dy);
        left.push([cx - dy * k, cy + dx * k]);
        right.unshift([cx + dy * k, cy - dx * k]);
      }
      p.piece(i % 3 === 1 ? 'S' : 'C', [...left, ...right]);
    }
  };
  curl(0, 0, 112, 15, 13);
  curl(24, 34, 74, 11, 10);
  return p;
}

/** 1959: "the mission was officially incorporated": the paper, with its seal. */
export function paper() {
  const p = new Part('paper', 1959);
  p.along({ from: [24, 0], to: [24, 46], t: 9, l: 24, deck: TIMBER });
  p.along({ from: [127, 0], to: [127, 46], t: 9, l: 24, deck: TIMBER });
  // The board's frame.
  p.along({ from: [0, 44], to: [142, 44], t: 8, l: 30, deck: TIMBER });
  p.along({ from: [0, 226], to: [142, 226], t: 8, l: 30, deck: TIMBER });
  p.along({ from: [8, 54], to: [8, 224], t: 8, l: 30, deck: TIMBER });
  p.along({ from: [142, 54], to: [142, 224], t: 8, l: 30, deck: TIMBER });
  p.back(rect(0, 44, 142, 234));
  const seal = oval(104, 82, 21, 21, 20);
  const lines = [
    rect(36, 196, 106, 206),
    rect(24, 176, 118, 182),
    rect(24, 162, 118, 168),
    rect(24, 148, 118, 154),
    rect(24, 134, 92, 140),
    rect(24, 96, 74, 102),
    rect(24, 82, 66, 88),
  ];
  p.lay({
    shape: rect(11, 55, 131, 223),
    holes: [...lines, seal, rect(92, 55, 116, 72)],
    h: 14,
    l: 40,
    deck: BOARD,
  });
  lines.forEach((r, i) =>
    p.lay({ shape: r, h: 20, l: i ? 17 : 23, j: 2.2, deck: i ? TIMBER : DARK, vary: 0.5 }),
  );
  p.piece('B', [
    [94, 66],
    [103, 63],
    [99, 48],
    [93, 54],
    [87, 51],
  ]);
  p.piece('B', [
    [105, 63],
    [114, 66],
    [121, 51],
    [115, 54],
    [109, 48],
  ]);
  p.lay({ shape: seal, h: 10.5, l: 17, deck: WALL });
  return p;
}

const PLOT = [
  [0, 0],
  [760, 0],
  [668, 92],
  [92, 92],
];
/** 1960: one acre of land, staked out. The plot stays when the stakes have gone. */
export function plot() {
  const p = new Part('plot', 1960);
  p.back(PLOT);
  p.lay({
    shape: PLOT,
    h: 9.2,
    l: 44,
    j: 2.2,
    deck: [
      ['S', 0.52],
      ['C', 0.34],
      ['P', 0.14],
    ],
  });
  return p;
}
export function stakes() {
  const p = new Part('stakes', 1961);
  const post = (x, y, h, t, s) => {
    p.along({ from: [x + t / 2, y], to: [x + t / 2, y + h], t, l: 22, deck: DARK });
    p.piece('L', [
      [x + t / 2 + 1, y + h],
      [x + t / 2 + 1 + 34 * s, y + h - 9 * s],
      [x + t / 2 + 1, y + h - 20 * s],
    ]);
  };
  const string = (a, b, sag) => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const at = (t) => [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * sag,
      ];
      p.along({ from: at(i / n), to: at((i + 0.93) / n), t: 2, l: 200, deck: TIMBER });
    }
  };
  string([92, 138], [668, 138], 7);
  post(92, 92, 56, 7, 0.9);
  post(668, 92, 56, 7, 0.9);
  string([4, 78], [95, 138], 3);
  string([764, 78], [671, 138], 3);
  string([4, 78], [764, 78], 11);
  post(0, 0, 94, 11, 1.35);
  post(760, 0, 94, 11, 1.35);
  return p;
}

// ── The church, from the photo: a wide, low gable, a white steeple on the ridge, a white porch
// with its own gable, double doors, one tall window each side. 480 units wide. ──
const EAVE = 214;
const PEAK = 322;
const slope = (PEAK - EAVE) / 240;
const PORCH = { x0: 98, x1: 382, eave: 196, peak: 258 };
const porchGable = [
  [PORCH.x0 - 8, PORCH.eave - 14],
  [PORCH.x1 + 8, PORCH.eave - 14],
  [PORCH.x1 + 8, PORCH.eave + 4],
  [240, PORCH.peak + 18],
  [PORCH.x0 - 8, PORCH.eave + 4],
];

/** 1961 to 1963: "Construction of the basement began in March 1961". */
export function basement() {
  const p = new Part('basement', 1962);
  p.back(rect(0, 0, 480, 52));
  p.lay({
    shape: rect(0, 0, 480, 50),
    h: 16.7,
    l: 42,
    deck: [
      ['M', 0.68],
      ['K', 0.32],
    ],
  });
  return p;
}
export function walls() {
  const p = new Part('walls', 1963);
  const openings = [rect(26, 114, 70, 196.8), rect(410, 114, 454, 196.8)];
  p.back([
    [0, 50],
    [480, 50],
    [480, EAVE + 4],
    [240, PEAK + 4],
    [0, EAVE + 4],
  ]);
  p.lay({
    shape: [
      [0, 53],
      [480, 53],
      [480, EAVE],
      [240, PEAK],
      [0, EAVE],
    ],
    holes: [...openings, porchGable, rect(119, 50, 361, 184)],
    h: 12.2,
    l: 31,
    from: 53,
    deck: WALL,
  });
  // The wall in the porch's shade is a little darker.
  p.lay({
    shape: rect(121, 62, 359, 181),
    holes: [rect(192, 50, 288, 172.4)],
    h: 12.2,
    l: 31,
    from: 53,
    deck: SHADE,
  });
  windowAt(p, 26, 114, 70, 196.8);
  windowAt(p, 410, 114, 454, 196.8);
  // The double doors.
  p.along({ from: [197, 61], to: [197, 170], t: 5, l: 36, deck: WHITE });
  p.along({ from: [288, 61], to: [288, 170], t: 5, l: 36, deck: WHITE });
  p.along({ from: [198, 165], to: [282, 165], t: 5, l: 28, deck: WHITE });
  for (const x of [199, 242]) {
    p.along({ from: [x + 4, 62], to: [x + 4, 163], t: 4, l: 34, deck: WHITE });
    p.along({ from: [x + 39, 62], to: [x + 39, 163], t: 4, l: 34, deck: WHITE });
    p.lay({ shape: rect(x + 6, 62, x + 33, 82), h: 10, l: 30, deck: WHITE });
    p.lay({ shape: rect(x + 6, 84, x + 33, 162), h: 26, l: 34, deck: DARK, vary: 0 });
  }
  return p;
}
export function steeple() {
  const p = new Part('steeple', 1964);
  p.back(rect(207, 312, 273, 386), [
    [208, 386],
    [272, 386],
    [240, 490],
  ]);
  p.lay({
    shape: rect(207, 312, 273, 376),
    holes: [rect(223, 340, 257, 368)],
    h: 12.4,
    l: 24,
    deck: WHITE,
  });
  p.lay({ shape: rect(223, 340, 257, 368), h: 7.2, l: 44, j: 2, deck: DARK });
  p.along({ from: [199, 378], to: [281, 378], t: 7.5, l: 24, deck: WHITE });
  p.lay({
    shape: [
      [208, 388],
      [272, 388],
      [241.5, 494],
      [238.5, 494],
    ],
    h: 12.6,
    l: 22,
    deck: WHITE,
  });
  return p;
}
export function roof() {
  const p = new Part('roof', 1965);
  const over = 36;
  const y = (x) => EAVE + 4 + slope * x;
  p.along({ from: [-over, y(-over)], to: [240, y(240)], t: 14, l: 34, deck: WHITE });
  p.along({ from: [240, y(240)], to: [480 + over, y(-over)], t: 14, l: 34, deck: WHITE });
  p.along({ from: [-over - 6, y(-over) + 12.5], to: [240, y(240) + 17], t: 7, l: 30, deck: ROOF });
  p.along({
    from: [240, y(240) + 17],
    to: [480 + over + 6, y(-over) + 12.5],
    t: 7,
    l: 30,
    deck: ROOF,
  });
  return p;
}
export function porch() {
  const p = new Part('porch', 1966);
  p.back([
    [PORCH.x0, PORCH.eave - 12],
    [PORCH.x1, PORCH.eave - 12],
    [240, PORCH.peak + 8],
  ]);
  // The boards of its gable, with the church's name across them as five short bars.
  const words = [5, 7, 6, 2, 6];
  const unit = 4.3;
  const total = words.reduce((a, n) => a + n * unit, 0) + 4 * 7;
  let x = 240 - total / 2;
  const name = words.map((n) => {
    const r = rect(x, 203, x + n * unit, 212);
    x += n * unit + 7;
    return r;
  });
  p.lay({
    shape: [
      [PORCH.x0 + 16, PORCH.eave + 1],
      [PORCH.x1 - 16, PORCH.eave + 1],
      [240, PORCH.peak - 3],
    ],
    holes: name,
    h: 10.4,
    l: 64,
    deck: BOARD,
  });
  name.forEach((r) => p.lay({ shape: r, h: 20, l: unit * 1.9, j: 1.6, deck: DARK, vary: 0.4 }));
  const rise = (PORCH.peak - PORCH.eave) / 142;
  p.along({
    from: [PORCH.x0 - 10, PORCH.eave - 10 * rise],
    to: [240, PORCH.peak],
    t: 10,
    l: 30,
    deck: WHITE,
  });
  p.along({
    from: [240, PORCH.peak],
    to: [PORCH.x1 + 10, PORCH.eave - 10 * rise],
    t: 10,
    l: 30,
    deck: WHITE,
  });
  p.along({
    from: [PORCH.x0 - 14, PORCH.eave + 8.6 - 10 * rise],
    to: [240, PORCH.peak + 12],
    t: 5,
    l: 28,
    deck: ROOF,
  });
  p.along({
    from: [240, PORCH.peak + 12],
    to: [PORCH.x1 + 14, PORCH.eave + 8.6 - 10 * rise],
    t: 5,
    l: 28,
    deck: ROOF,
  });
  p.along({ from: [104, 185], to: [376, 185], t: 9, l: 44, deck: WHITE });
  // Floor, posts and railing.
  p.along({ from: [100, 51], to: [380, 51], t: 8, l: 40, deck: WHITE });
  for (const px of [110, 235.5, 361])
    p.along({ from: [px + 9, 61], to: [px + 9, 183], t: 9, l: 30, deck: WHITE });
  railing(p, [121, 61], [192, 61]);
  railing(p, [288, 61], [360, 61]);
  return p;
}
function railing(p, a, b, { high = 38, step = 13 } = {}) {
  const at = (x) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  for (let x = a[0] + step * 0.6; x < b[0] - 2; x += step)
    p.along({ from: [x + 2, at(x) + 4], to: [x + 2, at(x) + high - 2], t: 4, l: 60, deck: WHITE });
  p.along({
    from: [a[0], at(a[0]) + high],
    to: [b[0], at(b[0]) + high],
    t: 5.5,
    l: 42,
    deck: WHITE,
  });
}
/** Steps up to the porch, as the church opened. The ramp goes in front of them in "today". */
export function steps() {
  const p = new Part('steps', 1967);
  p.back(rect(188, 0, 292, 48));
  for (let i = 0; i < 4; i++) {
    const w = 52 + (3 - i) * 7;
    p.lay({
      shape: rect(240 - w, i * 12.5, 240 + w, i * 12.5 + 10.5),
      h: 12.5,
      l: 34,
      shift: i % 2 ? 17 : 0,
      deck: WHITE,
    });
  }
  return p;
}

/**
 * 1960 again: the acre is the land "upon which the church still stands today". So the church stands
 * there already as a dashed outline, this site's sign for "not yet", until the bricks fill it.
 */
export function outline() {
  const p = new Part('outline', 1962);
  const dash = (...points) => {
    for (let i = 1; i < points.length; i++)
      p.along({ from: points[i - 1], to: points[i], t: 4, l: 13, j: 8, deck: [['C', 1]] });
  };
  const tip = [240, 490];
  dash([0, 0], [0, EAVE - 8]);
  dash([480, 0], [480, EAVE - 8]);
  dash([-36, EAVE - 12], [206, PEAK - 12]);
  dash([516, EAVE - 12], [274, PEAK - 12]);
  dash([208, PEAK - 6], [208, 380]);
  dash([272, PEAK - 6], [272, 380]);
  dash([204, 386], tip);
  dash([276, 386], tip);
  dash([204, 386], [276, 386]);
  dash([PORCH.x0 - 6, PORCH.eave - 6], [240, PORCH.peak], [PORCH.x1 + 6, PORCH.eave - 6]);
  dash([PORCH.x0 + 10, PORCH.eave - 10], [PORCH.x1 - 10, PORCH.eave - 10]);
  for (const x of [119, 361]) dash([x, 0], [x, PORCH.eave - 14]);
  dash([198, 52], [198, 160], [282, 160], [282, 52]);
  return p;
}

/** 1977: "a fellowship hall was added". Set back, behind the church's far side. */
export function hall() {
  const p = new Part('hall', 1977);
  p.back(rect(0, 0, 320, 118), [
    [-10, 111],
    [340, 111],
    [306, 178],
    [-10, 178],
  ]);
  const holes = [60, 124, 188].map((x) => rect(x, 48.8, x + 36, 95));
  holes.push(rect(248, 0, 288, 82.8));
  p.lay({ shape: rect(0, 0, 320, 112), holes, h: 12.2, l: 31, deck: WALL });
  p.lay({
    shape: [
      [-10, 119],
      [340, 119],
      [306, 178],
      [-10, 178],
    ],
    h: 11.8,
    l: 25,
    deck: ROOF,
  });
  p.along({ from: [-10, 111], to: [340, 111], t: 7, l: 44, deck: WHITE });
  for (const x of [60, 124, 188]) windowAt(p, x, 48.8, x + 36, 95);
  p.along({ from: [253, 2], to: [253, 84], t: 5, l: 28, deck: WHITE });
  p.along({ from: [288, 2], to: [288, 84], t: 5, l: 28, deck: WHITE });
  p.along({ from: [254, 79], to: [282, 79], t: 5, l: 18, deck: WHITE });
  p.lay({ shape: rect(255, 2, 281, 77), h: 18.6, l: 13, deck: DARK, vary: 0 });
  return p;
}

/**
 * 1987: "the beautiful ten-acre property". The first acre is the plot the church stands on; these
 * are the other nine, laid out on lines that run back to one point behind the church. Each carries
 * the corner its flag stands on. Measured from the church's left wall.
 */
const FAR = { x: 270, y: 380 };
const back = (x, y) => FAR.x + (x - FAR.x) * (1 - y / FAR.y);
const field = (x0, x1, y0, y1) => [
  [back(x0, y0), y0],
  [back(x1, y0), y0],
  [back(x1, y1), y1],
  [back(x0, y1), y1],
];
const LEFT = [
  [-390, -126],
  [-660, -406],
  [-930, -676],
];
const RIGHT = [
  [666, 900],
  [916, 1150],
];
export const FIELDS = [
  ...LEFT.map(([a, b]) => ({ shape: field(a, b, 0, 92), flag: [a, 0] })),
  ...LEFT.map(([a, b]) => ({ shape: field(a, b, 99, 142), flag: [back(a, 99), 99] })),
  ...RIGHT.map(([a, b]) => ({ shape: field(a, b, 0, 92), flag: [b - 24, 0] })),
  { shape: field(...RIGHT[1], 99, 142), flag: [back(RIGHT[1][1] - 24, 99), 99] },
];
export function fields() {
  const p = new Part('fields', 1987);
  p.back(...FIELDS.map((f) => f.shape));
  const decks = [
    [
      ['S', 0.72],
      ['P', 0.28],
    ],
    [
      ['C', 0.72],
      ['S', 0.28],
    ],
    [
      ['P', 0.74],
      ['S', 0.26],
    ],
    [
      ['C', 0.9],
      ['L', 0.1],
    ],
  ];
  FIELDS.forEach(({ shape }, i) =>
    p.lay({
      shape,
      h: 8.2,
      l: 30 + (i % 3) * 8,
      j: 2,
      deck: decks[[2, 1, 0, 1, 2, 3, 1, 2, 0][i]],
    }),
  );
  return p;
}
export function fieldTrees() {
  const p = new Part('field-trees', 1988);
  for (const [x, y, w] of [
    [1010, 134, 118],
    [1092, 122, 88],
    [-250, 138, 84],
    [-690, 128, 132],
    [-600, 136, 92],
  ]) {
    const q = tree(new Part('t', 700 + x), 0, {
      trunk: w * 0.42,
      w,
      t: Math.max(6, w * 0.085),
      h: 10.5,
      l: 22,
    });
    const move = (pts) => pts.map(([a, c]) => [a + x, c + y]);
    for (const b of q.bricks) p.bricks.push({ ...b, pts: move(b.pts) });
    p.back(...q.backs.map(move));
  }
  return p;
}

/** 1987: a flag on every acre, like the ones that marked out the first. Ten of them. */
export function flags() {
  const p = new Part('flags', 1989);
  for (const [x, y] of [[-110, 0], ...FIELDS.map((f) => f.flag)]) {
    const s = 1 - y / FAR.y;
    p.along({ from: [x + 14, y + 2], to: [x + 14, y + 2 + 62 * s], t: 7 * s, l: 21, deck: DARK });
    p.piece('L', [
      [x + 15, y + 2 + 62 * s],
      [x + 15 + 38 * s, y + 2 + 50 * s],
      [x + 15, y + 2 + 38 * s],
    ]);
  }
  return p;
}

/** Today: "a tall red cross stands beside our sign by the road". From the photo of the sign. */
export function sign() {
  const p = new Part('sign', 2027);
  p.back(rect(0, 0, 176, 40), rect(6, 52, 170, 112), rect(6, 120, 170, 150));
  p.lay({ shape: rect(0, 0, 176, 32), h: 10.8, l: 27, deck: WALL });
  p.along({ from: [-4, 33], to: [180, 33], t: 7, l: 46, deck: WHITE });
  p.along({ from: [20, 42], to: [20, 156], t: 7, l: 40, deck: TIMBER });
  p.along({ from: [163, 42], to: [163, 156], t: 7, l: 40, deck: TIMBER });
  // AUBURN BAPTIST CHURCH, as three bars.
  const bars = [
    [22, 62],
    [69, 115],
    [122, 154],
  ].map(([a, b]) => rect(a, 130, b, 140));
  p.lay({ shape: rect(6, 120, 170, 150), holes: bars, h: 10, l: 50, deck: BOARD });
  bars.forEach((r) => p.lay({ shape: r, h: 20, l: 9.6, j: 1.6, deck: DARK, vary: 0.35 }));
  const rows = [
    [18, 78, 96],
    [18, 74, 84],
    [18, 80, 72],
    [98, 156, 96],
    [98, 148, 84],
    [58, 120, 60],
  ].map(([a, b, y]) => rect(a, y, b, y + 6));
  p.lay({ shape: rect(6, 52, 170, 112), holes: rows, h: 12, l: 46, deck: BOARD });
  rows.forEach((r) => p.lay({ shape: r, h: 20, l: 10, j: 1.8, deck: TIMBER, vary: 0.5 }));
  return p;
}
export function cross() {
  const p = new Part('cross', 1031);
  const red = [
    ['L', 0.72],
    ['B', 0.28],
  ];
  p.lay({
    shape: [rect(-8, 0, 8, 196), rect(-46, 198, 46, 214), rect(-8, 216, 8, 268)],
    h: 18,
    l: 31,
    deck: red,
  });
  return p;
}
/** Today: "A ramp runs from the parking lot up to the front doors." From the photo. */
export function ramp() {
  const p = new Part('ramp', 1999);
  p.back([
    [-26, 0],
    [586, 0],
    [586, 50],
    [-26, 6],
  ]);
  p.lay({
    shape: [
      [-26, 0],
      [586, 0],
      [586, 46],
      [-26, 3],
    ],
    h: 8.2,
    l: 15,
    j: 2.4,
    deck: [
      ['P', 0.55],
      ['S', 0.45],
    ],
  });
  p.along({ from: [-30, 5], to: [590, 48], t: 6, l: 44, deck: TIMBER });
  railing(p, [-22, 11], [586, 54], { high: 36, step: 13.5 });
  for (const x of [-26, 130, 284, 438, 584]) {
    const y = 11 + ((x + 22) * 43) / 608;
    p.along({ from: [x + 7, y], to: [x + 7, y + 44], t: 7, l: 60, deck: WHITE });
  }
  return p;
}

// ── What is always there: the country road, the sod, the far trees, the clouds. They repeat. ──
export const TILE = 1400;
const tile = (name, seed) => Object.assign(new Part(name, seed), { tile: TILE });
export function ground() {
  const p = tile('ground', 14);
  const sod = () =>
    p.pick([
      ['S', 0.5],
      ['C', 0.4],
      ['P', 0.1],
    ]);
  const verge = () =>
    p.pick([
      ['P', 0.6],
      ['H', 0.4],
    ]);
  p.course({ w: 50, y0: -11, y1: -1, offset: 0.3, tone: sod });
  p.course({ w: 44, y0: -23, y1: -13.4, offset: 0.75, tone: verge });
  p.course({ w: 44, y0: -35, y1: -25.4, offset: 0.2, tone: verge });
  return p;
}
export function road() {
  const p = tile('road', 15);
  for (let row = 0; row < 3; row++)
    p.course({
      w: 40,
      y0: -row * 11 - 10,
      y1: -row * 11,
      offset: [0.1, 0.6, 0.15][row],
      tone: (i) => (row === 1 && i % 5 < 2 ? 'S' : p.pick(DARK)),
    });
  return p;
}
/** The land behind: pale fields, and the trees along the far side of them. */
export function farLand() {
  const width = TILE;
  const p = tile('far-land', 16);
  const rnd = p.rnd;
  const crowns = [];
  for (let x = 6; x < width - 80;) {
    const rx = 36 + rnd() * 42;
    const ry = 30 + rnd() * 34;
    crowns.push(oval(Math.min(x + rx, width - rx - 4), 74 + ry * 0.45, rx, ry));
    x += rx * 1.35;
  }
  p.lay({
    shape: crowns.map((c) => c.map(([x, y]) => [x, Math.max(y, 76)])),
    union: true,
    h: 11.6,
    l: 32,
    from: 76,
    deck: [
      ['H', 0.62],
      ['G', 0.38],
    ],
  });
  for (let row = 0; row < 6; row++)
    p.course({
      w: 58 - row * 3,
      y0: row * 12.6 + 0.6,
      y1: row * 12.6 + 10.6,
      offset: (row * 0.38 + 0.1) % 1,
      tone: () =>
        p.pick([
          ['G', 0.66],
          ['H', 0.34],
        ]),
    });
  return p;
}
function cloud(name, seed, s) {
  const p = new Part(name, seed);
  const flat = (o) => o.map(([x, y]) => [x * s, Math.max(y, 0) * s]);
  p.lay({
    shape: [
      oval(48, 6, 48, 32),
      oval(112, 16, 58, 56),
      oval(176, 10, 40, 44),
      oval(214, 2, 40, 24),
    ].map(flat),
    union: true,
    h: 12,
    l: 31,
    from: 0,
    deck: [
      ['G', 0.66],
      ['H', 0.34],
    ],
  });
  return p;
}
export const cloudBig = () => cloud('cloud-big', 31, 1);
export const cloudSmall = () => cloud('cloud-small', 47, 0.7);

/** Every part, by the name its file takes (src/assets/brand/history/<name>.svg). */
export const PARTS = {
  'cloud-big': cloudBig,
  'cloud-small': cloudSmall,
  'far-land': farLand,
  ground,
  road,
  home,
  'home-tree': homeTree,
  ninety,
  rented,
  smoke,
  paper,
  plot,
  stakes,
  outline,
  basement,
  walls,
  steeple,
  roof,
  porch,
  steps,
  hall,
  fields,
  'field-trees': fieldTrees,
  flags,
  ramp,
  cross,
  sign,
};
