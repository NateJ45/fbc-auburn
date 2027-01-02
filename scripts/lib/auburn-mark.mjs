// Safe to edit by hand
//
// The First Baptist Church of Auburn mark, drawn by code (picked 2026-12-13).
//
// A round wall of worn brick with a cross cut through it: the upright is a path that curls in
// from the lower left and runs straight up, the crossbar arches over it, and both run to the
// edge of the wall. The bricks beside the cut are reshaped to meet it (a short stub joins its
// neighbour, a thin strip is taken up by a taller brick, and no brick grows past about one and
// a tenth of a normal one), and a thin even line of mortar follows the cut.
//
// This file is the master. Nothing here is traced artwork: change a number, run `npm run logo`,
// and every logo file, site copy, favicon source and the brick-laying animation follow.
// The drawing is seeded, so the same numbers always give the same bytes.
//
//   wallMark()                 the full mark (grain, flecks, brick shadows): about 64 px and up
//   wallMark({ detail:false }) the same bricks, flat: under about 64 px
//   wallMark({ mono })         one colour, for print, stamps and embroidery
//   tinyMark()                 a solid disc with a heavier cross cut right through its edge:
//                              32 px and under (favicons, avatars)
// Each returns the inside of a 1000 x 1000 drawing (no <svg> wrapper).

export const BRICK = '#8E3519';
export const INK = '#2B130B';
export const CREAM = '#FBF6EF';
export const DARK = '#33170E';
/** The small caps on the dark ground. */
export const SUBDARK = '#E3BFA6';
const n = (v) => Math.round(v * 100) / 100;

// ---- seeded random ----------------------------------------------------------------------------
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MORTAR = '#DBC9B4';
const SHADES = [
  '#8E3519',
  '#8E3519',
  '#96391B',
  '#84301A',
  '#9B4122',
  '#7C2C17',
  '#A24B2B',
  '#893420',
];
const shade = (hex, k) => {
  const v = [1, 3, 5].map((i) =>
    Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))),
  );
  return '#' + v.map((c) => c.toString(16).padStart(2, '0')).join('');
};
function fleck(cx, cy, r, rand) {
  const k = 5 + Math.floor(rand() * 3);
  const pts = [];
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2 + rand() * 0.6;
    const rr = r * (0.55 + rand() * 0.7);
    pts.push([cx + rr * Math.cos(a) * (1 + rand() * 0.8), cy + rr * Math.sin(a)]);
  }
  return 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';
}
function brickPts(xin, x1, y0, y1, rand, wear, cut, fine = false) {
  const pts = [];
  const cn = (isCut) =>
    isCut ? 2 + rand() * 2 : rand() < 0.22 * wear ? 12 + rand() * 18 : 3 + rand() * 6;
  const c = [cn(cut), cn(false), cn(false), cn(cut)]; // tl tr br bl
  const wob = () => (rand() - 0.5) * 4.2 * wear;
  const run = (ax, ay, bx, by, nx, ny) => {
    const len = Math.hypot(bx - ax, by - ay);
    const k = Math.max(2, Math.round(len / (fine && ny !== 0 ? 9 : 34)));
    for (let i = 0; i <= k; i++) {
      const t = i / k;
      let o = wob();
      if (i > 0 && i < k && rand() < (fine && ny !== 0 ? 0.012 : 0.05) * wear) o -= 5 + rand() * 6;
      pts.push([ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o]);
    }
  };
  run(xin(y0) + c[0], y0, x1 - c[1], y0, 0, -1);
  if (c[1] > 11) pts.push([x1 - c[1] * 0.35, y0 + c[1] * 0.3]);
  run(x1, y0 + c[1], x1, y1 - c[2], 1, 0);
  if (c[2] > 11) pts.push([x1 - c[2] * 0.3, y1 - c[2] * 0.4]);
  run(x1 - c[2], y1, xin(y1) + c[3], y1, 0, 1);
  // the inner end, bottom to top: a sawn face is straighter than a worn one, with a few small nicks
  const n4 = 7;
  for (let i = 0; i <= n4; i++) {
    const y = y1 - c[3] - ((y1 - y0 - c[3] - c[0]) * i) / n4;
    let o = cut ? (rand() - 0.5) * 1.6 * wear : wob();
    if (cut && rand() < 0.12 * wear) o += 2.5 + rand() * 3;
    pts.push([xin(y) + o, y]);
  }
  return pts;
}
/**
 * The tiny mark: a solid disc with a heavier cross cut right through it, so the disc becomes four
 * pieces and whatever is behind shows as the cross. 32 px and under.
 */
export function tinyMark({ disc = BRICK, id = 'at' } = {}) {
  const w = 62;
  const wS = (t) =>
    t < 0.5 ? w + 250 * Math.pow(1 - t / 0.5, 2.2) : w + 14 * Math.pow((t - 0.5) / 0.5, 1.5);
  const wB = (t) => w - 2 + 50 * Math.pow(Math.abs(2 * t - 1), 1.7);
  const dS = ribbon([-330, 560], [140, 240], [140, -560], wS),
    dB = ribbon([-580, -80], [60, -280], [580, -50], wB);
  return `<g transform="translate(500 500)"><mask id="${id}" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000"><circle r="480" fill="#fff"/><path d="${dS}" fill="#000"/><path d="${dB}" fill="#000"/></mask><circle r="480" fill="${disc}" mask="url(#${id})"/></g>`;
}
function ribbon(P0, C, P2, wFn, steps = 60) {
  const L = [],
    Rr = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      u = 1 - t;
    const x = u * u * P0[0] + 2 * u * t * C[0] + t * t * P2[0];
    const y = u * u * P0[1] + 2 * u * t * C[1] + t * t * P2[1];
    const dx = 2 * u * (C[0] - P0[0]) + 2 * t * (P2[0] - C[0]);
    const dy = 2 * u * (C[1] - P0[1]) + 2 * t * (P2[1] - C[1]);
    const m = Math.hypot(dx, dy),
      w = wFn(t);
    L.push([x - (dy / m) * w, y + (dx / m) * w]);
    Rr.push([x + (dy / m) * w, y - (dx / m) * w]);
  }
  return 'M' + [...L, ...Rr.reverse()].map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';
}
/**
 * The mark. Returns its drawing and, for the brick-laying animation, each brick's outline in the
 * drawing's own 1000 x 1000 space with the course it sits in (0 is the top course).
 * @returns {{ svg: string, bricks: { pts: number[][], course: number }[] }}
 */
export function wallMarkParts({
  mono = null,
  detail = true,
  spec = null,
  seed = 41,
  wear = 0.9,
  w = 40,
  id = 'am',
} = {}) {
  const bricks = [];
  spec = spec || {
    stem: [
      [-300, 520],
      [130, 220],
      [130, -540],
    ],
    bar: [
      [-540, -90],
      [60, -260],
      [540, -60],
    ],
    foot: 230,
    barFlare: 44,
  };
  const R = 480,
    pitch = 96,
    P = 192,
    gap = 14,
    rev = 5;
  const rand = rng(seed);
  const foot = spec.foot ?? 110,
    barFlare = spec.barFlare ?? 14;
  const wS = (t) =>
    t < 0.5 ? w + foot * Math.pow(1 - t / 0.5, 2.2) : w + 12 * Math.pow((t - 0.5) / 0.5, 1.5);
  const wB = (t) => w - 2 + barFlare * Math.pow(Math.abs(2 * t - 1), 1.7);
  const line = ([P0, C, P2], wFn) => {
    const o = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200,
        u = 1 - t;
      o.push([
        u * u * P0[0] + 2 * u * t * C[0] + t * t * P2[0],
        u * u * P0[1] + 2 * u * t * C[1] + t * t * P2[1],
        wFn(t),
      ]);
    }
    return o;
  };
  const bands = [line(spec.stem, wS), line(spec.bar, wB)];
  const clear = (x, y) => {
    let m = 1e9;
    for (const b of bands)
      for (const s of b) {
        const d = Math.hypot(x - s[0], y - s[1]) - s[2];
        if (d < m) m = d;
      }
    return m;
  };
  const back = rev;
  const ok = (x, y) => clear(x, y) > back;
  const area = (p) => {
    let a = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      a += p[i][0] * q[1] - q[0] * p[i][1];
    }
    return Math.abs(a) / 2;
  };
  const inside = (p, x, y) => {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if (
        p[i][1] > y !== p[j][1] > y &&
        x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]
      )
        c = !c;
    }
    return c;
  };
  const draw = (p, col) => {
    const d = 'M' + p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';
    if (mono) return `<path d="${d}" fill="${mono}"/>`;
    if (!detail) return `<path d="${d}" fill="${col}"/>`;
    let o = `<path d="${d}" transform="translate(4 5)" fill="#7A6450" opacity="0.5"/><path d="${d}" fill="${col}" stroke="${shade(col, 0.8)}" stroke-width="2.5" stroke-linejoin="round"/>`;
    let x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    for (const [x, y] of p) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const nf = Math.round((area(p) / 14600) * (4 + rand() * 6));
    for (let k = 0, tries = 0; k < nf && tries < 60; tries++) {
      const fx = x0 + rand() * (x1 - x0),
        fy = y0 + rand() * (y1 - y0);
      if (
        !inside(p, fx, fy) ||
        !inside(p, fx + 7, fy) ||
        !inside(p, fx - 7, fy) ||
        !inside(p, fx, fy + 7) ||
        !inside(p, fx, fy - 7)
      )
        continue;
      const light = rand() < 0.6;
      o += `<path d="${fleck(fx, fy, 1.6 + rand() * 3.4, rand)}" fill="${light ? '#E9D9C6' : shade(col, 0.55)}" opacity="${light ? 0.75 : 0.8}"/>`;
      k++;
    }
    return o;
  };
  const pick = () => {
    let col = SHADES[Math.floor(rand() * SHADES.length)];
    const roll = rand();
    if (roll < 0.09) col = '#672415';
    else if (roll < 0.17) col = '#B05A38';
    return col;
  };
  let early = '',
    late = '';
  for (let i = 0; i < 10; i++) {
    const yTop = -R + i * pitch,
      yBot = yTop + pitch;
    const off = i % 2 === 0 ? P / 2 : 0;
    const cells = [];
    for (let a = -3 * P + off; a < R + 20; a += P) cells.push(a);
    // a short stub beside the opening joins its neighbour: the joint moves, the brick gets longer
    const noJoint = new Set();
    for (const a of cells) {
      const x0 = a + gap / 2,
        x1 = a + P - gap / 2;
      let allWall = true,
        L = 0,
        Rr = 0;
      for (const y of [yTop + gap / 2 + 4, (yTop + yBot) / 2, yBot - gap / 2 - 4]) {
        let l = 0,
          r = 0;
        for (let x = x0; x <= x1; x += 6) {
          if (ok(x, y)) l = x - x0 + 6;
          else break;
        }
        for (let x = x1; x >= x0; x -= 6) {
          if (ok(x, y)) r = x1 - x + 6;
          else break;
        }
        if (l < x1 - x0) allWall = false;
        L = Math.max(L, l);
        Rr = Math.max(Rr, r);
      }
      if (allWall) continue;
      if (L > 0 && L < 0.36 * P) noJoint.add(a);
      if (Rr > 0 && Rr < 0.36 * P) noJoint.add(a + P);
    }
    for (let c = 0; c < cells.length; c++) {
      const a = cells[c];
      let end = a + P;
      if (noJoint.has(end) && c + 1 < cells.length) {
        c++;
        end += P;
      }
      const emit = (ex0, ex1, canSplit) => {
        const sag = (rand() - 0.5) * 3;
        const bx0 = ex0 + gap / 2,
          bx1 = ex1 - gap / 2 + (rand() - 0.5) * 6;
        let y0 = yTop + gap / 2 + sag,
          y1 = yBot - gap / 2 + sag;
        // how much of this brick actually shows
        let v0 = 1e9,
          v1 = -1e9;
        for (const y of [y0 + 6, (y0 + y1) / 2, y1 - 6])
          for (let x = bx0; x <= bx1; x += 6)
            if (x * x + y * y < R * R && ok(x, y)) {
              v0 = Math.min(v0, x);
              v1 = Math.max(v1, x);
            }
        if (v1 < v0) {
          if (bx0 * bx0 > R * R && bx1 * bx1 > R * R && bx0 * bx1 > 0) return;
          v0 = v1 = bx0;
        }
        const halve = () => {
          const m = (v0 + v1) / 2;
          emit(ex0, m, false);
          emit(m, ex1, false);
        };
        // size cap: nothing longer than about one and a tenth bricks; a longer run becomes two even bricks
        if (canSplit && v1 - v0 > 1.1 * P) return halve();
        const col = pick();
        let near = false;
        for (let k = 0; k <= 12 && !near; k++) {
          const x = bx0 + ((bx1 - bx0) * k) / 12;
          if (clear(x, y0) < back + 22 || clear(x, y1) < back + 22) near = true;
        }
        let up = 0,
          dn = 0,
          ext = false;
        if (near) {
          for (let k = 0; k <= 6; k++) {
            const x = bx0 + 4 + ((bx1 - bx0 - 8) * k) / 6;
            if (ok(x, y0 + 8)) {
              let h = 0;
              for (let d = 4; d <= pitch; d += 5) {
                if (ok(x, y0 - d)) h = d;
                else break;
              }
              up = Math.max(up, h);
            }
            if (ok(x, y1 - 8)) {
              let h = 0;
              for (let d = 4; d <= pitch; d += 5) {
                if (ok(x, y1 + d)) h = d;
                else break;
              }
              dn = Math.max(dn, h);
            }
          }
          if (up > gap + 2 && up < 36) {
            y0 -= up + 8;
            ext = true;
          }
          if (dn > gap + 2 && dn < 36) {
            y1 += dn + 8;
            ext = true;
          }
        }
        // size cap: a brick that grew taller may not also be long
        if (ext && canSplit && v1 - v0 > 0.72 * P) return halve();
        const raw = brickPts(() => bx0, bx1, y0, y1, rand, near ? wear * 0.25 : wear, false);
        const svg = draw(raw, col);
        bricks.push({ pts: raw, course: i });
        if (ext) late += svg;
        else early += svg;
      };
      emit(a, end, true);
    }
  }
  const dS = ribbon(...spec.stem, wS),
    dB = ribbon(...spec.bar, wB);
  const k = 425 / 480;
  const box = `maskUnits="userSpaceOnUse" x="-500" y="-500" width="1000" height="1000"`;
  const hole = (grow) =>
    [dS, dB]
      .map(
        (d) =>
          `<path d="${d}" fill="#000"${grow ? ` stroke="#000" stroke-width="${grow * 2}" stroke-linejoin="round"` : ''}/>`,
      )
      .join('');
  let s2 = `<g transform="translate(500 500)">`;
  if (!mono) s2 += `<circle r="480" fill="${CREAM}"/>`;
  s2 += `<circle r="459" fill="none" stroke="${mono || BRICK}" stroke-width="16"/>`;
  s2 += `<g transform="scale(${k})"><mask id="${id}m" ${box}><circle r="480" fill="#fff"/>${hole(0)}</mask><mask id="${id}w" ${box}><circle r="480" fill="#fff"/>${hole(back)}</mask><clipPath id="${id}c"><circle r="480"/></clipPath>`;
  if (!mono) {
    let grain = '';
    if (detail) {
      const gr = rng(seed + 7);
      for (let q = 0; q < 1500; q++) {
        const ang = gr() * Math.PI * 2,
          rr = Math.sqrt(gr()) * 478;
        grain += `<path d="${fleck(Math.cos(ang) * rr, Math.sin(ang) * rr, 1 + gr() * 1.8, gr)}" fill="${gr() < 0.45 ? '#EFE3D3' : '#BFA98F'}" opacity="0.8"/>`;
      }
    }
    s2 += `<g mask="url(#${id}m)"><circle r="480" fill="${MORTAR}"/>${grain}</g>`;
  }
  s2 += `<g clip-path="url(#${id}c)"><g mask="url(#${id}w)">${early}${late}</g></g></g>`;
  const k2 = 425 / 480;
  return {
    svg: s2 + '</g>',
    bricks: bricks.map((b) => ({
      course: b.course,
      pts: b.pts.map(([x, y]) => [500 + x * k2, 500 + y * k2]),
    })),
    // The cross itself, as two shapes (the upright and the crossbar), in the same drawing.
    cross: [dS, dB].map((d) => d.replace(/-?\d+(\.\d+)?/g, (v) => String(500 + Number(v) * k2))),
  };
}
/** The mark's drawing alone. */
export const wallMark = (o = {}) => wallMarkParts(o).svg;
/** The wall's radius and centre in the 1000 x 1000 drawing (the bricks stop here; the ring is outside). */
export const WALL = { cx: 500, cy: 500, r: 425 };
