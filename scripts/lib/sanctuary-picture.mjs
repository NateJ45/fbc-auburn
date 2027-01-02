// Safe to edit by hand
// The front of the sanctuary in brick, 16 by 9, for the screen on the Sermons page while there is no
// sermon to show on it (WatchCinemaBlock.astro). Drawn from the church's own photo of the room, so it
// is what somebody watching from home will see: the oak frame round the baptistry, the two flags, the
// pulpit, and the communion table in front. Same library and colours as the small pictures
// (brick-pictures.mjs), laid in layers from the back of the room to the front. Nothing is in it that
// is not in the photo, except that the Bible on the pulpit is open.
import { Part, rect } from './brick-scene.mjs';

export const SANCTUARY = { width: 640, height: 360 };
/** How the file is printed: half a unit is finer than a screen shows, and keeps it under 30 KB. */
export const FINISH = { rough: 1.1, rim: 1, specks: 0.5, scale: 2 };
/** The letters carved on the table in the room: IN REMEMBRANCE OF ME, one brick for each. */
export const CARVED = [2, 11, 2, 2];
const { width: W, height: H } = SANCTUARY;
/** Where the wall meets the platform. */
const FLOOR = 66;

const OAK = [
  ['C', 0.8],
  ['S', 0.2],
];
const IRON = [['K', 1]];

/** The wall, the oak rail along the top of it, the skirting board and the carpet. */
function room() {
  const p = new Part('room', 411);
  p.back(rect(0, 0, W, H));
  p.lay({
    shape: rect(0, FLOOR + 13, W, H - 15),
    h: 21,
    l: 62,
    j: 2.2,
    deck: [
      ['G', 0.62],
      ['H', 0.38],
    ],
  });
  p.lay({ shape: rect(0, H - 13, W, H), h: 13, l: 58, j: 2.2, deck: OAK });
  p.lay({ shape: rect(0, FLOOR, W, FLOOR + 11), h: 11, l: 52, j: 2.2, deck: OAK });
  p.lay({
    shape: rect(0, 0, W, FLOOR - 2),
    h: 16,
    l: 74,
    j: 2,
    deck: [
      ['M', 0.86],
      ['K', 0.14],
    ],
  });
  return p;
}

/** The baptistry: its back wall, the water, the oak steps at its corners, and the frame round it. */
function baptistry() {
  const p = new Part('baptistry', 412);
  p.back(rect(182, FLOOR, 458, 302));
  p.lay({ shape: rect(212, 153, 428, 300), h: 16.4, l: 54, j: 2, deck: [['S', 1]] });
  // Water: long courses that ripple.
  for (let k = 0; k < 5; k++) {
    const y = 90 + k * 12.4;
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = 212 + (216 / n) * i;
      const b = 212 + (216 / n) * (i + 1) - 2;
      const wave = (x) => Math.sin((x / 216) * Math.PI * 6 + k * 1.3) * 1.7;
      p.piece((i * 2 + k) % 5 ? 'M' : 'B', [
        [a, y + wave(a)],
        [(a + b) / 2, y + wave((a + b) / 2)],
        [b, y + wave(b)],
        [b, y + 10.2 + wave(b)],
        [(a + b) / 2, y + 10.2 + wave((a + b) / 2)],
        [a, y + 10.2 + wave(a)],
      ]);
    }
  }
  return p;
}
function baptistryFront() {
  const p = new Part('baptistry-front', 413);
  const steps = [rect(212, FLOOR, 428, 88), rect(212, 88, 246, 126), rect(394, 88, 428, 126)];
  p.back(...steps);
  p.lay({ shape: steps, union: true, from: FLOOR, h: 12, l: 36, j: 2, deck: OAK });
  for (const a of [184, 430]) {
    p.back(rect(a, FLOOR, a + 26, 300));
    p.lay({ shape: rect(a, FLOOR, a + 26, FLOOR + 12), h: 12, l: 40, j: 2, deck: [['M', 1]] });
    for (const x of [a, a + 9, a + 18])
      p.along({
        from: [x + 7.6, FLOOR + 14],
        to: [x + 7.6, 298],
        t: 7.6,
        l: 46,
        deck: x === a + 9 ? [['S', 1]] : [['C', 1]],
      });
  }
  p.back(rect(179, 299, 461, 312), rect(172, 312, 468, 324));
  p.lay({ shape: rect(180, 300, 460, 311), h: 11, l: 44, j: 2, deck: [['M', 1]] });
  p.lay({ shape: rect(173, 313, 467, 323), h: 10, l: 50, j: 2, deck: OAK });
  return p;
}

/**
 * A flag on its pole, hanging in folds: strips side by side that fall from the top corner, each a
 * little lower than the one before, with gold fringe along the ends.
 */
function flag(name, seed, x, dir, strips) {
  const p = new Part(name, seed);
  const top = 296;
  const w = 10.5;
  const edge = (i) => x + dir * (3.5 + i * w);
  const high = (i) => top - 4 - i * i * 2.6;
  const low = (i, fall) => high(i) - fall;
  p.back([
    [edge(0), high(0)],
    [edge(strips.length), high(strips.length)],
    [edge(strips.length) - dir * 2, low(strips.length - 1, strips.at(-1).fall)],
    [edge(0), low(0, strips[0].fall)],
  ]);
  strips.forEach(({ tone, fall, top: cap }, i) => {
    const a = edge(i) + dir * 0.7;
    const b = edge(i + 1) - dir * 0.7;
    const ya = low(i, fall);
    const yb = low(i, fall) + (i % 2 ? 7 : -7);
    const split = cap ? high(i) - cap : null;
    const body = (t, y0a, y0b, y1a, y1b) =>
      p.piece(t, [
        [a, y0a],
        [b, y0b],
        [b, y1b],
        [a, y1a],
      ]);
    if (split === null) body(tone, high(i), high(i + 1), ya, yb);
    else {
      body('K', high(i), high(i + 1), split, split - 2);
      body(tone, split - 1.6, split - 3.6, ya, yb);
    }
    body('C', ya - 1.4, yb - 1.4, ya - 6, yb - 6);
  });
  // The pole in front of the cloth, its stand, and the brass on top.
  p.along({ from: [x + 2.6, FLOOR - 8], to: [x + 2.6, top + 12], t: 5.2, l: 48, deck: IRON });
  p.piece('C', rect(x - 17, FLOOR - 16, x + 17, FLOOR - 9));
  p.piece('C', rect(x - 8, FLOOR - 8, x + 8, FLOOR - 3));
  return p;
}
function flags() {
  const ours = flag('flag-left', 414, 92, 1, [
    { tone: 'B', fall: 168, top: 92 },
    { tone: 'P', fall: 188, top: 84 },
    { tone: 'B', fall: 176, top: 70 },
    { tone: 'P', fall: 148 },
    { tone: 'B', fall: 112 },
  ]);
  for (const [x, y] of [
    [101, 270],
    [101, 238],
    [112, 254],
    [112, 222],
    [122, 232],
  ])
    ours.piece('P+', rect(x - 1.7, y - 1.7, x + 1.7, y + 1.7));
  ours.piece('C', rect(88, 308, 96, 316));
  const christian = flag('flag-right', 415, 548, -1, [
    { tone: 'P', fall: 172, top: 88 },
    { tone: 'S', fall: 190, top: 76 },
    { tone: 'P', fall: 180 },
    { tone: 'S', fall: 150 },
    { tone: 'P', fall: 114 },
  ]);
  christian.piece('L+', rect(536.4, 232, 540, 262));
  christian.piece('L+', rect(531.5, 246, 545, 250));
  christian.piece('C', rect(546.2, 308, 549.8, 324));
  christian.piece('C', rect(541, 314.5, 555, 318));
  return [ours, christian];
}

/** The pulpit: a clear one in the room, so it is drawn in the palest brick, with a Bible on it. */
function pulpit() {
  const p = new Part('pulpit', 416);
  p.back(rect(282, FLOOR - 6, 358, 216));
  for (const a of [282, 346])
    p.lay({ shape: rect(a, FLOOR - 6, a + 12, 214), h: 25, l: 40, j: 2, deck: [['C', 1]] });
  p.lay({ shape: rect(296, FLOOR - 6, 344, 214), h: 25, l: 46, j: 2, deck: [['P', 1]] });
  p.along({ from: [258, 216], to: [382, 216], t: 9, l: 32, deck: [['M', 1]] });
  p.back([
    [270, 228],
    [370, 228],
    [370, 262],
    [270, 262],
  ]);
  p.piece('K', [
    [268, 227],
    [372, 227],
    [374, 231],
    [266, 231],
  ]);
  for (const d of [-1, 1]) {
    p.piece('P', [
      [320 + d * 1.2, 232],
      [320 + d * 46, 234],
      [320 + d * 49, 259],
      [320 + d * 24, 264],
      [320 + d * 1.2, 257],
    ]);
    for (let i = 0; i < 3; i++)
      p.piece('M+', [
        [320 + d * 7, 251 - i * 6],
        [320 + d * 41, 252.8 - i * 6],
        [320 + d * 41, 254.8 - i * 6],
        [320 + d * 7, 253 - i * 6],
      ]);
  }
  return p;
}

/** The communion table in front of it all, with its line of carved words. */
function table() {
  const p = new Part('table', 417);
  p.back(rect(224, 70, 416, 104));
  p.along({ from: [212, 98], to: [428, 98], t: 10, l: 44, deck: OAK });
  p.piece('S', rect(224, 70, 416, 96));
  const gap = 1.4;
  const step = 164 / (CARVED.reduce((n, w) => n + w, 0) + (CARVED.length - 1) * gap);
  let x = 238;
  for (const letters of CARVED) {
    for (let i = 0; i < letters; i++)
      p.piece('M+', rect(x + i * step + 1.3, 78.5, x + (i + 1) * step - 1.3, 87.5));
    x += (letters + gap) * step;
  }
  for (const [a, b] of [
    [224, 242],
    [280, 292],
    [348, 360],
    [398, 416],
  ]) {
    p.back(rect(a, 5, b, 70));
    p.lay({ shape: rect(a, 5, b, 68), h: 21.4, l: 40, j: 2, deck: OAK });
  }
  for (const [a, b] of [
    [244, 278],
    [362, 396],
  ]) {
    p.back(rect(a, 41, b, 52));
    p.piece('C', rect(a, 42, b, 51));
  }
  return p;
}

/** The whole room as one SVG: every layer over the one behind it. */
export function sanctuary(finish = FINISH) {
  const { scale } = finish;
  let count = 0;
  const layers = [room(), baptistry(), baptistryFront(), ...flags(), pulpit(), table()].map(
    (part) => {
      const box = part.box();
      const drawn = part.svg(finish);
      count += drawn.count;
      const inner = drawn.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
      const dx = Math.round(box.x0 * scale);
      const dy = Math.round((H - box.y1) * scale);
      return dx || dy ? `<g transform="translate(${dx} ${dy})">${inner}</g>` : inner;
    },
  );
  return {
    count,
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * scale} ${H * scale}" width="${W}" height="${H}">` +
      `${layers.join('')}</svg>\n`,
  };
}
