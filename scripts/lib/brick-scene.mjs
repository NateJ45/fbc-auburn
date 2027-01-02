// Safe to edit by hand
// Lays brick in any shape, for the big drawings (the history on About, scripts/gen-history-scene.mjs). The small brick pictures
// (src/assets/brand/stone-icon-*.svg) were traced from artwork; these are built: a wall is a shape,
// a course height and a brick length, and the bricks are laid in running bond from the ground up,
// cut at the edges of the shape and round its doors and windows, the way a mason would.
//
// Same five colours and the same finish as the icons: chipped edges, a darker rim, dark specks.
// The finish is baked into the paths, so the browser has no filter to run.
//
// x runs right and y runs UP from the ground, in drawing units (about one CSS pixel on a laptop).
// Everything is seeded, so the same inputs give byte-identical files.
import { lcg } from './stone-mosaic.mjs';

/** The colours of the brick pictures. C and P are the site's own clay and a paler sand. */
export const TONE = {
  K: '#33170E', // roofs, doors, iron
  M: '#6B3A26', // timber, basement block
  B: '#8E3519', // brick
  L: '#B5503A', // light brick
  C: '#D9A58A', // clay
  S: '#E3BFA6', // sand: everything that is white in real life
  P: '#F0DFD0', // pale sand
  G: '#EFE3D6', // far away
  H: '#E9DACA', // far away, a little nearer
};
const shade = (hex, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
/** The rim each colour is printed with: the squeezed ink at a linocut edge. The pale ones are warm. */
const RIM = {
  ...Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, shade(v, 0.74)])),
  C: '#B98464',
  S: '#C49C80',
  P: '#D6BBA4',
  G: '#E5D5C5',
  H: '#DECBB8',
};
/** What shows between the bricks: the paper of the page (--porch-ground), so nothing behind does. */
const MORTAR = '#FBF6EF';

/** The left and right edge of a convex shape at height y, or null above and below it. */
function spanAt(poly, y) {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i];
    const [x1, y1] = poly[(i + 1) % poly.length];
    if (y < Math.min(y0, y1) - 1e-6 || y > Math.max(y0, y1) + 1e-6) continue;
    if (Math.abs(y1 - y0) < 1e-6) {
      lo = Math.min(lo, x0, x1);
      hi = Math.max(hi, x0, x1);
    } else {
      const x = x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
      lo = Math.min(lo, x);
      hi = Math.max(hi, x);
    }
  }
  return lo <= hi ? [lo, hi] : null;
}
/** Stretches of one course that touch, joined into one. */
function merge(pieces) {
  const out = [];
  for (const p of pieces.sort((a, b) => a.lb + a.lt - b.lb - b.lt)) {
    const last = out[out.length - 1];
    if (last && (p.lb + p.lt) / 2 <= (last.rb + last.rt) / 2 + 2) {
      if (p.rb + p.rt > last.rb + last.rt) Object.assign(last, { rb: p.rb, rt: p.rt });
    } else out.push({ ...p });
  }
  return out;
}
const rangeY = (poly) => [Math.min(...poly.map((p) => p[1])), Math.max(...poly.map((p) => p[1]))];

export const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
export const oval = (cx, cy, rx, ry, n = 28) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });

/** One part of the drawing: bricks in laying order, then out as one small SVG. */
export class Part {
  constructor(name, seed) {
    this.name = name;
    this.rnd = lcg(seed);
    this.bricks = [];
    this.backs = [];
    /** Set for a strip that repeats sideways: its width. */
    this.tile = 0;
  }

  /** Mortar behind the bricks: an outline filled with the page's own paper. */
  back(...shapes) {
    this.backs.push(...shapes);
    return this;
  }

  /**
   * Pieces that move by themselves when the picture is first shown, like a mailbox flag going up:
   * everything laid by draw() turns from `from` degrees to its place about the point `about`. The
   * motion is CSS inside the file, so it runs in an <img>, needs no script, and is not there for
   * somebody who asked for less motion. One moving group in a picture.
   */
  turns({ about, from, after = 0, takes = 1 }, draw) {
    const first = this.bricks.length;
    draw();
    for (const b of this.bricks.slice(first)) b.turns = true;
    this.turn = { about, from, after, takes };
    return this;
  }

  pick(deck) {
    let t = this.rnd();
    for (const [tone, p] of deck) if ((t -= p) <= 0) return tone;
    return deck[0][0];
  }

  /**
   * Fill a shape with courses of brick.
   * shape: one convex outline, or several. holes: convex outlines left open (doors, windows).
   * union: several outlines laid as one mass, so the courses run on from one into the next.
   * h course height, l brick length, j joint, deck [[tone, share], ...], from: where course 0 sits.
   */
  lay({
    shape,
    union = false,
    holes = [],
    h = 12,
    l = 30,
    j = 2.6,
    deck,
    from,
    shift = 0,
    vary = 0.16,
  }) {
    const shapes = Array.isArray(shape[0][0]) ? shape : [shape];
    for (const polys of union ? [shapes] : shapes.map((p) => [p])) {
      const [minY, maxY] = rangeY(polys.flat());
      const base = from ?? minY;
      const first = Math.floor((minY - base) / h);
      for (let k = first; base + k * h < maxY - 1; k++) {
        const ya = Math.max(base + k * h, minY);
        const yb = Math.min(base + (k + 1) * h - j, maxY);
        if (yb - ya < Math.min(h * 0.28, 3)) continue;
        let pieces = [];
        for (const poly of polys) {
          const [p0, p1] = rangeY(poly);
          if (Math.min(yb, p1) - Math.max(ya, p0) < (yb - ya) * 0.5) continue;
          const a = spanAt(poly, Math.max(ya, p0));
          const b = spanAt(poly, Math.min(yb, p1));
          if (a && b) pieces.push({ lb: a[0], lt: b[0], rb: a[1], rt: b[1] });
        }
        pieces = merge(pieces);
        for (const hole of holes) {
          const [h0, h1] = rangeY(hole);
          if (h1 <= ya + 0.5 || h0 >= yb - 0.5) continue;
          const ha = spanAt(hole, Math.max(ya, h0));
          const hb = spanAt(hole, Math.min(yb, h1));
          if (!ha || !hb) continue;
          const next = [];
          for (const p of pieces) {
            const left = {
              ...p,
              rb: Math.min(p.rb, ha[0] - j),
              rt: Math.min(p.rt, hb[0] - j),
            };
            const right = {
              ...p,
              lb: Math.max(p.lb, ha[1] + j),
              lt: Math.max(p.lt, hb[1] + j),
            };
            if (Math.min(ha[1], hb[1]) <= Math.max(p.lb, p.lt)) next.push(p);
            else if (Math.max(ha[0], hb[0]) >= Math.min(p.rb, p.rt)) next.push(p);
            else next.push(left, right);
          }
          pieces = next;
        }
        for (const p of pieces) {
          const lo = (p.lb + p.lt) / 2;
          const hi = (p.rb + p.rt) / 2;
          if (hi - lo < Math.min(l * 0.16, 4)) continue;
          const cuts = [];
          const start = shift + (k % 2 ? l / 2 : 0);
          for (let n = Math.ceil((lo - start) / l); start + n * l < hi; n++) {
            const x = start + n * l + (this.rnd() - 0.5) * l * vary;
            if (x - lo > l * 0.34 && hi - x > l * 0.34) cuts.push(x);
          }
          const edge = [null, ...cuts, null];
          for (let i = 0; i < edge.length - 1; i++) {
            const L = edge[i];
            const R = edge[i + 1];
            this.bricks.push({
              tone: this.pick(deck),
              pts: [
                [L === null ? p.lb : L + j / 2, ya],
                [R === null ? p.rb : R - j / 2, ya],
                [R === null ? p.rt : R - j / 2, yb],
                [L === null ? p.lt : L + j / 2, yb],
              ],
            });
          }
        }
      }
    }
    return this;
  }

  /** Brick laid along a line: rafters, rails, posts, string. t is the thickness, l the length. */
  along({ from, to, t = 8, l = 30, j = 2.4, deck }) {
    const [x0, y0] = from;
    const [x1, y1] = to;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    const n = Math.max(1, Math.round(len / l));
    for (let i = 0; i < n; i++) {
      const a = (len * i) / n + (i ? j / 2 : 0);
      const b = (len * (i + 1)) / n - (i < n - 1 ? j / 2 : 0);
      const at = (d, side) => [x0 + ux * d - uy * side * t, y0 + uy * d + ux * side * t];
      this.bricks.push({
        tone: this.pick(deck),
        pts: [at(a, 0), at(b, 0), at(b, 1), at(a, 1)],
      });
    }
    return this;
  }

  /**
   * One course across a strip that repeats. A brick that runs off the right edge comes back in on
   * the left (svg() draws it twice), so the strip joins up with itself and no seam shows.
   */
  course({ w, y0, y1, offset = 0, tone }) {
    const n = Math.round(this.tile / w);
    const step = this.tile / n;
    for (let i = 0; i < n; i++) {
      const x = (i + offset) * step;
      this.bricks.push({ tone: tone(i), pts: rect(x + 1.3, y0, x + step - 1.3, y1) });
    }
    return this;
  }

  /** One piece with its own outline: a flag, a ribbon end, a knob. */
  piece(tone, pts) {
    this.bricks.push({ tone, pts });
    return this;
  }

  /** Puts another part into this one, moved and scaled, so a drawing can be used again small. */
  place(part, { x = 0, y = 0, k = 1 } = {}) {
    const move = (pts) => pts.map(([a, b]) => [a * k + x, b * k + y]);
    for (const b of part.bricks) this.bricks.push({ ...b, pts: move(b.pts) });
    return this.back(...part.backs.map(move));
  }

  box() {
    const xs = this.bricks.flatMap((b) => b.pts.map((p) => p[0]));
    const ys = this.bricks.flatMap((b) => b.pts.map((p) => p[1]));
    return {
      x0: this.tile ? 0 : Math.floor(Math.min(...xs)) - 2,
      x1: this.tile || Math.ceil(Math.max(...xs)) + 2,
      y0: Math.floor(Math.min(...ys)) - 2,
      y1: Math.ceil(Math.max(...ys)) + 2,
    };
  }

  /** The chipped outline of one brick, as points. */
  chip(pts, rough) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[(i + 1) % pts.length];
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.min(4, Math.round(len / 11)));
      for (let s = 0; s < n; s++) {
        const t = s / n;
        const k = s === 0 ? rough * 1.25 : rough;
        out.push([
          x0 + (x1 - x0) * t + (this.rnd() - 0.5) * k,
          y0 + (y1 - y0) * t + (this.rnd() - 0.5) * k,
        ]);
      }
    }
    return out;
  }

  /** The part as an SVG: one path for each colour, its rim as the stroke, then the specks. */
  svg({ rough = 1.5, rim = 1.3, specks = 1.5, scale = 4, title } = {}) {
    const b = this.box();
    const W = b.x1 - b.x0;
    const H = b.y1 - b.y0;
    const q = ([x, y]) => [Math.round((x - b.x0) * scale), Math.round((b.y1 - y) * scale)];
    const path = (pts) => {
      let [px, py] = q(pts[0]);
      let d = `M${px} ${py}`;
      let first = true;
      for (const p of pts.slice(1)) {
        const [x, y] = q(p);
        if (x === px && y === py) continue;
        const dx = x - px;
        const dy = y - py;
        d += `${first ? 'l' : dx < 0 ? '' : ' '}${dx}${dy < 0 ? '' : ' '}${dy}`;
        first = false;
        px = x;
        py = y;
      }
      return d + 'z';
    };
    const mortar = this.backs.map((pts) => path(pts)).join('');
    const still = { byTone: new Map(), dust: '' };
    const moving = { byTone: new Map(), dust: '' };
    for (const brick of this.bricks) {
      const layer = brick.turns ? moving : still;
      const { byTone } = layer;
      const pts = this.chip(brick.pts, brick.rough ?? rough);
      byTone.set(brick.tone, (byTone.get(brick.tone) ?? '') + path(pts));
      const xs = brick.pts.map((p) => p[0]);
      if (this.tile && Math.max(...xs) > this.tile)
        byTone.set(
          brick.tone,
          byTone.get(brick.tone) + path(pts.map(([x, y]) => [x - this.tile, y])),
        );
      const ys = brick.pts.map((p) => p[1]);
      const w = Math.max(...xs) - Math.min(...xs);
      const h = Math.max(...ys) - Math.min(...ys);
      if (brick.tone === 'G' || brick.tone === 'H') continue;
      let n = specks * ((w * h) / 340);
      n = Math.floor(n) + (this.rnd() < n % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = Math.min(...xs) + w * (0.12 + this.rnd() * 0.76);
        const y = Math.min(...ys) + h * (0.18 + this.rnd() * 0.64);
        const s = 0.5 + this.rnd() * 0.9;
        layer.dust += path([
          [x, y],
          [x + s * 1.5, y + s * 0.4],
          [x + s * 0.7, y + s * 1.2],
        ]);
      }
    }
    // Pale first, dark last. A tone with a plus ('P+') is printed after all of those, on top:
    // chalk on a blackboard, a letter in a dark box.
    const plain = ['G', 'H', 'P', 'S', 'C', 'L', 'B', 'M', 'K'];
    const order = [...plain, ...plain.map((t) => t + '+')];
    const sw = Math.round(rim * scale);
    const print = ({ byTone, dust }) =>
      `<g stroke-width="${sw}" stroke-linejoin="round">` +
      order
        .filter((t) => byTone.has(t))
        .map((t) => `<path fill="${TONE[t[0]]}" stroke="${RIM[t[0]]}" d="${byTone.get(t)}"/>`)
        .join('') +
      `</g>` +
      (dust ? `<path fill="#000" fill-opacity=".22" d="${dust}"/>` : '');
    let turning = '';
    if (this.turn) {
      const { about, from, after, takes } = this.turn;
      const [ox, oy] = q(about);
      turning =
        `<style>@media (prefers-reduced-motion:no-preference){.t{transform-origin:${ox}px ${oy}px;` +
        `animation:t ${takes}s cubic-bezier(.3,1.7,.5,1) ${after}s both}` +
        `@keyframes t{from{transform:rotate(${from}deg)}}}</style><g class="t">${print(moving)}</g>`;
    }
    return {
      width: W,
      height: H,
      x: b.x0,
      y: b.y0,
      count: this.bricks.length,
      svg:
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * scale} ${H * scale}" width="${W}" height="${H}">` +
        (title ? `<title>${title}</title>` : '') +
        (mortar ? `<path fill="${MORTAR}" d="${mortar}"/>` : '') +
        print(still) +
        turning +
        `</svg>\n`,
    };
  }
}
