// Safe to edit by hand
// The small brick pictures that can stand over a column of words (About: "Ask around Auburn").
// Drawn with the same library and the same few colours as the history (brick-scene.mjs), at most
// 304 wide and 182 high, all standing on one ground line at y = 0, so a row of them makes a street.
// Draw only what the church's own words say: the note beside each picture quotes them. No people.
// scripts/gen-brick-pictures.mjs writes them to src/assets/brand/pictures/.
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
const PAPER = [
  ['P', 0.7],
  ['S', 0.3],
];
const PALE = [
  ['S', 0.72],
  ['P', 0.28],
];
const CLAY = [
  ['C', 0.74],
  ['S', 0.26],
];

/** Every picture has the same frame, with its drawing in the middle and its feet on the same line. */
export const FRAME = { width: 308, below: 2, above: 182 };
export function framed(part) {
  const b = part.box();
  const left = Math.round((b.x0 + b.x1 - FRAME.width) / 2);
  part.box = () => ({ x0: left, x1: left + FRAME.width, y0: -FRAME.below, y1: FRAME.above });
  return part;
}

/** Puts another part into this one, moved and scaled, so a drawing can be used again small. */
function place(p, part, { x = 0, y = 0, k = 1 } = {}) {
  const move = (pts) => pts.map(([a, b]) => [a * k + x, b * k + y]);
  for (const b of part.bricks) p.bricks.push({ ...b, pts: move(b.pts) });
  p.back(...part.backs.map(move));
  return p;
}

/**
 * A coat on a hanger: two fronts with the opening between them, a collar, and two sleeves that hang
 * clear of the sides. x is its middle, top the height of its shoulders.
 */
function coat(p, x, top, { deck, trim, w = 52, long = 84, buttons = 'P' }) {
  const hem = top - long;
  const half = w * 0.33;
  for (const d of [-1, 1]) {
    // The front, flared a little to the hem.
    p.lay({
      shape: [
        [x + d * 1.3, hem],
        [x + d * (half + 3), hem],
        [x + d * half, top - 9],
        [x + d * (half - 5), top - 2],
        [x + d * 5, top + 1],
        [x + d * 1.3, top - 12],
      ],
      h: 10.5,
      l: 17,
      j: 2,
      shift: d > 0 ? 8 : 0,
      deck,
    });
    // The sleeve, from the shoulder out and down, with a cuff.
    const a = [x + d * (half + 1), top - 7];
    const b = [x + d * (half + 9.5), top - long * 0.72];
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 0; i < 5; i++) {
      const [x0, y0] = at(i / 5);
      const [x1, y1] = at((i + 0.86) / 5);
      const t = 9.2 - i * 0.2;
      p.piece(i === 4 ? trim : p.pick(deck), [
        [x0 + d * (i ? 1.6 : 0.6), y0 + (i ? 0 : 1)],
        [x0 + d * (i ? t + 1.2 : t - 2), y0 - (i ? 2.4 : 3.4)],
        [x1 + d * (t + 1.2), y1 - 2.4],
        [x1 + d * 1.6, y1],
      ]);
    }
    // The collar.
    p.piece(trim, [
      [x + d * 0.8, top - 15],
      [x + d * 10, top - 1],
      [x + d * 7, top + 6],
      [x + d * 1.5, top + 2],
    ]);
  }
  for (let i = 0; i < 3; i++) p.piece(buttons, oval(x + 4.6, top - 27 - i * 16, 1.9, 1.9, 7));
  // The hook over the rail.
  p.along({ from: [x + 1.5, top + 7], to: [x + 1.5, top + 17], t: 3, l: 30, deck: IRON });
}

/** "Coats, food and hygiene supplies. We hand them out before the cold weather comes." */
export function coats() {
  const p = new Part('coats', 411);
  const rail = 150;
  for (const x of [2, 162]) {
    p.along({ from: [x + 3.5, 7], to: [x + 3.5, rail - 1], t: 7, l: 25, deck: TIMBER });
    p.along({ from: [x - 13, 0], to: [x + 13, 0], t: 6, l: 34, deck: IRON });
  }
  p.along({ from: [-9, rail], to: [173, rail], t: 7.5, l: 27, deck: TIMBER });
  coat(p, 44, rail - 17, { deck: RED, trim: 'K', w: 56, long: 104 });
  coat(p, 121, rail - 17, {
    deck: [
      ['M', 0.6],
      ['K', 0.4],
    ],
    trim: 'C',
    w: 50,
    long: 80,
  });
  // The table.
  const top = 58;
  p.along({ from: [183, top - 9], to: [286, top - 9], t: 8, l: 27, deck: TIMBER });
  p.along({ from: [196, 0], to: [196, top - 11], t: 7, l: 24, deck: IRON });
  p.along({ from: [281, 0], to: [281, top - 11], t: 7, l: 24, deck: IRON });
  // A box of food: two tins and a loaf showing over the front.
  const tin = (x, h, label) => {
    p.piece('S', rect(x, top + 26, x + 14, top + h - 12));
    p.piece(label, rect(x, top + h - 11, x + 14, top + h - 3.4));
    p.piece('S', rect(x, top + h - 2.4, x + 14, top + h));
  };
  tin(189, 48, 'L');
  tin(205, 42, 'K');
  p.lay({ shape: oval(229, top + 32, 9.5, 17, 18), h: 7.6, l: 24, j: 1.8, deck: CLAY });
  p.back(rect(184, top, 243, top + 32));
  p.lay({ shape: rect(184, top, 243, top + 31), h: 10.6, l: 23, j: 2.2, deck: RED });
  // Soap in a pump bottle, and a bar of it.
  p.lay({ shape: rect(249, top, 264, top + 27), h: 9, l: 40, j: 1.8, deck: PAPER, vary: 0 });
  p.piece('C', [
    [250, top + 27],
    [263, top + 27],
    [259, top + 32.5],
    [254, top + 32.5],
  ]);
  p.piece('K', rect(255, top + 33.6, 258.4, top + 40));
  p.piece('K', rect(247.5, top + 41, 261, top + 45.4));
  p.piece('S', rect(268, top, 285, top + 9));
  p.piece('C', rect(269.5, top + 10.6, 283.5, top + 18.6));
  return p;
}

/**
 * "Christmas gifts. Gathered for the children in our church family (one year, 35 children in 16
 * families)." One wrapped gift for each child that year: thirty-five, stacked like a wall.
 * scripts/lib/brick-pictures.test.mjs counts them.
 */
export const GIFT_ROWS = [8, 7, 7, 6, 4, 3];
export function gifts() {
  const p = new Part('gifts', 35);
  // Paper, lid and ribbon.
  const wraps = [
    ['B', 'L', 'P'],
    ['P', 'S', 'B'],
    ['K', 'M', 'C'],
    ['L', 'B', 'S'],
    ['S', 'P', 'K'],
    ['M', 'K', 'P'],
    ['C', 'S', 'B'],
  ];
  const w = 33;
  const h = 27;
  p.count = 0;
  GIFT_ROWS.forEach((count, row) => {
    const lean = [0, -3, 5, -2, 4, -1][row];
    const x0 = 134 + lean - (count * w) / 2;
    const up = GIFT_ROWS[row + 1] ?? 0;
    const upAt = 134 + ([0, -3, 5, -2, 4, -1][row + 1] ?? 0);
    for (let i = 0; i < count; i++) {
      const [paper, lid, ribbon] = wraps[(i * 3 + row * 2) % wraps.length];
      const y = row * h;
      const a = x0 + i * w + 1.4;
      const b = a + w - 2.8;
      const mid = (a + b) / 2 + (p.rnd() - 0.5) * 6;
      const top = y + h - 1.6;
      p.piece(paper, rect(a + 1.5, y, mid - 3.3, top - 8.4));
      p.piece(paper, rect(mid + 3.3, y, b - 1.5, top - 8.4));
      p.piece(lid, rect(a, top - 7, mid - 3.3, top));
      p.piece(lid, rect(mid + 3.3, top - 7, b, top));
      p.piece(ribbon, rect(mid - 2.2, y, mid + 2.2, top));
      p.count++;
      // A bow on every gift with nothing standing on it.
      if (Math.abs(mid - upAt) < (up * w) / 2 + 6) continue;
      const bow = ribbon === 'P' || ribbon === 'S' ? 'L' : ribbon;
      for (const d of [-1, 1])
        p.piece(bow, [
          [mid + d * 0.6, top + 1],
          [mid + d * 9.5, top + 11],
          [mid + d * 12, top + 2.5],
        ]);
    }
  });
  return p;
}

/** "Movie nights on the lawn. Free, with pizza, popcorn and a bounce house." */
export function movie() {
  const p = new Part('movie', 77);
  // The screen on its two posts.
  p.along({ from: [22, 0], to: [22, 60], t: 8, l: 24, deck: IRON });
  p.along({ from: [152, 0], to: [152, 60], t: 8, l: 24, deck: IRON });
  p.back(rect(0, 60, 166, 172));
  p.along({ from: [0, 60], to: [166, 60], t: 8, l: 26, deck: IRON });
  p.along({ from: [0, 164], to: [166, 164], t: 8, l: 26, deck: IRON });
  p.along({ from: [8, 70], to: [8, 162], t: 8, l: 26, deck: IRON });
  p.along({ from: [166, 70], to: [166, 162], t: 8, l: 26, deck: IRON });
  // The countdown before the film: a ring, and the 3.
  const C = [83, 116];
  p.lay({
    shape: rect(11, 70.5, 155, 161.5),
    holes: [oval(...C, 37, 37, 30)],
    h: 11.4,
    l: 29,
    deck: PAPER,
  });
  const arc = (r0, r1, n, gap, tone) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const b = ((i + 1 - gap) / n) * Math.PI * 2;
      const at = (t, r) => [C[0] + Math.cos(t) * r, C[1] + Math.sin(t) * r];
      p.piece(tone(i), [
        at(a, r1),
        at((a + b) / 2, r1 + 0.6),
        at(b, r1),
        at(b, r0),
        at((a + b) / 2, r0 + 0.4),
        at(a, r0),
      ]);
    }
  };
  arc(28.5, 35, 16, 0.15, (i) => (i % 3 ? 'L' : 'B'));
  for (const r of [
    rect(70, 131, 95, 138),
    rect(88, 121, 95, 129.6),
    rect(75, 112.6, 95, 119.4),
    rect(88, 102.6, 95, 111.2),
    rect(70, 94, 95, 101),
  ])
    p.piece('K', r);
  // Lights on a string, from the screen to the castle's far tower.
  const a = [168, 168];
  const b = [264, 114];
  const at = (t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * 12,
  ];
  for (let i = 0; i < 7; i++)
    p.along({ from: at(i / 7), to: at((i + 0.95) / 7), t: 2, l: 200, deck: TIMBER });
  for (const t of [0.14, 0.33, 0.52, 0.71]) {
    const [x, y] = at(t);
    p.piece('C', oval(x, y - 6, 4, 5, 9));
  }
  // The bounce house: a castle with two towers, striped, and a way in.
  const stripe = (x0, x1, y0, y1, tones) =>
    tones.forEach((tone, i) => {
      const step = (x1 - x0) / tones.length;
      p.lay({
        shape: rect(x0 + step * i + 0.8, y0, x0 + step * (i + 1) - 0.8, y1),
        h: 11,
        l: 40,
        j: 2,
        deck: [[tone, 1]],
        vary: 0,
      });
    });
  stripe(198, 254, 44, 66, ['L', 'S', 'L', 'S']);
  p.lay({ shape: rect(212, 13, 240, 42), h: 9.6, l: 15, j: 2, deck: IRON });
  stripe(198, 211, 13, 43, ['S']);
  stripe(241, 254, 13, 43, ['L']);
  stripe(180, 197, 0, 84, ['L', 'S']);
  stripe(255, 272, 0, 84, ['S', 'L']);
  p.lay({ shape: rect(198, 0, 254, 11), h: 11, l: 19, j: 2, deck: RED });
  for (const x of [188.5, 263.5])
    p.lay({
      shape: [
        [x - 12, 85],
        [x + 12, 85],
        [x + 1, 111],
        [x - 1, 111],
      ],
      h: 8.8,
      l: 15,
      j: 2,
      deck: IRON,
    });
  for (const x of [205, 219, 233, 247]) p.piece('L', rect(x - 4.6, 67, x + 4.6, 74));
  // Popcorn, in front of the screen.
  for (const x of [56, 92]) {
    for (let i = 0; i < 4; i++) {
      const lo = (t) => x + 5 + 22 * t;
      const hi = (t) => x + 32 * t;
      p.piece(i % 2 ? 'P' : 'B', [
        [lo(i / 4) + 0.6, 0],
        [lo((i + 1) / 4) - 0.6, 0],
        [hi((i + 1) / 4) - 0.6, 30],
        [hi(i / 4) + 0.6, 30],
      ]);
    }
    for (const [dx, dy, r, tone] of [
      [5, 35, 6, 'P'],
      [16, 36, 6.6, 'S'],
      [27, 35, 6, 'P'],
      [10.5, 45, 6, 'S'],
      [21.5, 45, 6, 'P'],
    ])
      p.piece(tone, oval(x + dx, dy, r, r * 0.92, 9));
  }
  return p;
}

/** "The tall red cross. It stands beside our sign." From the photo of the sign by the road. */
export function crossAndSign() {
  const p = new Part('cross-and-sign', 1031);
  place(p, cross(), { x: 52, k: 0.66 });
  const x0 = 116;
  const x1 = 262;
  // A low brick wall with a capping.
  p.lay({ shape: rect(x0, 0, x1, 30), h: 10.2, l: 25, deck: RED });
  p.along({ from: [x0 - 4, 31], to: [x1 + 4, 31], t: 6.5, l: 40, deck: [['S', 1]] });
  // The frame, with the church's name along the top and the letter board under it.
  p.back(rect(x0 + 6, 40, x1 - 6, 136));
  for (const x of [x0 + 12, x1 - 5])
    p.along({ from: [x, 39], to: [x, 142], t: 7, l: 35, deck: TIMBER });
  p.along({ from: [x0 + 14, 135], to: [x1 - 14, 135], t: 7, l: 30, deck: TIMBER });
  p.along({ from: [x0 + 14, 107], to: [x1 - 14, 107], t: 5, l: 30, deck: TIMBER });
  p.along({ from: [x0 + 14, 39], to: [x1 - 14, 39], t: 5, l: 30, deck: TIMBER });
  const line = (tone, y, h, ...runs) => {
    for (const [a, b] of runs) p.piece(tone, rect(x0 + a, y, x0 + b, y + h));
  };
  // AUBURN BAPTIST CHURCH.
  line('K', 119, 9.5, [20, 54], [60, 94], [100, 126]);
  // SUNDAY and WEDNESDAY, two columns of times, and the line for the pastor.
  line('M', 94, 7, [24, 62], [82, 122]);
  line('K', 82, 6.5, [20, 47], [53, 66]);
  line('K', 82, 6.5, [80, 108], [114, 126]);
  line('K', 70, 6.5, [20, 47], [53, 66]);
  line('K', 70, 6.5, [80, 100], [114, 126]);
  line('B', 52, 7, [38, 66], [72, 108]);
  return p;
}

/** The pavement they all stand on: a strip that repeats sideways. */
export function street() {
  const p = new Part('street', 96);
  p.tile = 960;
  const pick = (deck) => () => p.pick(deck);
  p.course({
    w: 30,
    y0: -9,
    y1: -1,
    tone: pick([
      ['S', 0.6],
      ['C', 0.4],
    ]),
  });
  p.course({
    w: 30,
    y0: -19,
    y1: -11,
    offset: 0.5,
    tone: pick([
      ['K', 0.7],
      ['M', 0.3],
    ]),
  });
  return p;
}

/** The church itself: the stamp on the letter on Leadership (LeaderLetterBlock.astro). */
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

export const PICTURES = {
  coats,
  gifts,
  movie,
  'cross-and-sign': crossAndSign,
  church,
};
