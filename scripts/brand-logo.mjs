// Safe to edit by hand
//
// Builds the First Baptist Church of Auburn logo set and copies the site's files into place.
//
// The mark (picked 2026-12-13) is drawn by code, not traced: a round wall of worn brick with a
// flowing cross cut through it. scripts/lib/auburn-mark.mjs is the master; change it there, then
// run `npm run logo`. The name is set one way everywhere: small caps "FIRST BAPTIST CHURCH OF"
// over a large "Auburn", in Young Serif, with the mark on the left (or above, stacked).
//
// Outputs (deterministic; a file is rewritten only when its bytes change):
//   brand/logo/mark.svg                     the full mark (grain and flecks), about 64 px and up
//   brand/logo/mark-small.svg               the same bricks, flat, under about 64 px
//   brand/logo/mark-mono.svg                one colour (ink): print, stamps, embroidery
//   brand/logo/mark-reversed.svg            one colour (cream), for dark grounds
//   brand/logo/mark-tiny.svg                a solid disc, the cross cut through its edge: 32 px and under
//   brand/logo/favicon.svg                  the tiny mark on an opaque cream plate, square
//   brand/logo/lockup-horizontal.svg        small mark + name (the site header)
//   brand/logo/lockup-horizontal-print.svg  full mark + name (letterhead, signs, print)
//   brand/logo/lockup-horizontal-mono.svg   one colour (ink)
//   brand/logo/lockup-horizontal-reversed.svg  on the dark ground
//   brand/logo/lockup-stacked.svg           full mark above the name
//   brand/logo/lockup-stacked-reversed.svg  on the dark ground
//   site copies: src/assets/logo-light.svg, src/assets/logo-dark.svg,
//     src/assets/brand/fbc-auburn-icon-full-color.svg, src/assets/brand/fbc-auburn-icon-white.svg,
//     src/assets/brand/mark-print.png (the large slots' raster), public/favicon.svg,
//     public/studio-banner/mark.svg, public/studio-banner/mark-tiny.svg
// After it runs: npm run gen:mark, npm run favicon -- --force-maskable, npm run og,
// node scripts/build-email-assets.mjs (see brand/logo/README.md).
//
// The words are Young Serif (the site's display face) as outlines via fontkitten, so nothing here
// needs a font installed.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { create as createFont } from 'fontkitten';
import sharp from 'sharp';
import { BRICK, CREAM, INK, SUBDARK, tinyMark, wallMark } from './lib/auburn-mark.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The dark ground the reversed lockups sit on (the Studio's bar and the ink footer).
const DARK_GROUND = INK;
const n2 = (v) => Number(v.toFixed(2));

const TITLE = 'First Baptist Church of Auburn';
const doc = ([w, h], body, title = TITLE) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}"><title>${title}</title>${body}</svg>\n`;
// Every mark is drawn in a 1000 x 1000 square.
const markDoc = (body) => doc([1000, 1000], body);
// A mark placed inside another drawing, d wide and tall.
const place = (body, x, y, d) =>
  `<svg x="${n2(x)}" y="${n2(y)}" width="${n2(d)}" height="${n2(d)}" viewBox="0 0 1000 1000">${body}</svg>`;

const MARK = {
  full: wallMark(),
  small: wallMark({ detail: false }),
  ink: wallMark({ mono: INK }),
  cream: wallMark({ mono: CREAM }),
  tiny: tinyMark({ disc: BRICK }),
};

// ---- Young Serif outlines -------------------------------------------------------------------
const font = createFont(
  fs.readFileSync(
    path.join(root, 'node_modules/@fontsource/young-serif/files/young-serif-latin-400-normal.woff'),
  ),
);
const UPM = font.unitsPerEm;
const CAP = font.capHeight / UPM;
function glyphRun(text, size, tracking = 0) {
  const sc = size / UPM;
  let x = 0;
  const glyphs = [];
  for (const ch of text) {
    const g = font.glyphForCodePoint(ch.codePointAt(0));
    const adv = g.advanceWidth * sc;
    glyphs.push({ d: ch === ' ' ? '' : g.path.scale(sc, -sc).toSVG(), x, adv });
    x += adv + tracking * size;
  }
  return { glyphs, width: x - tracking * size };
}
function textPath(text, size, tracking, x, y, fill) {
  const run = glyphRun(text, size, tracking);
  const svg = run.glyphs
    .filter((g) => g.d)
    .map((g) => `<path transform="translate(${n2(x + g.x)} ${n2(y)})" d="${g.d}" fill="${fill}"/>`)
    .join('');
  return { svg, width: run.width };
}

// ---- The name -------------------------------------------------------------------------------
// "Auburn" leads: the small caps are tracked out and sized to sit exactly over it.
const LEAD = 'FIRST BAPTIST CHURCH OF';
const PLACE = 'Auburn';
function words({ ink, sub }) {
  const S = 190;
  const w = glyphRun(PLACE, S).width;
  const t1 = 0.14;
  const s1 = (w - 12) / glyphRun(LEAD, 1, t1).width;
  const y0 = s1 * CAP;
  const y1 = y0 + 28 + S * CAP;
  return {
    svg: textPath(LEAD, s1, t1, 6, y0, sub).svg + textPath(PLACE, S, 0, 0, y1, ink).svg,
    w,
    h: y1 + 4,
  };
}

// ---- Lockups --------------------------------------------------------------------------------
// Horizontal: the mark a little taller than the words, the words centred on it.
// `ground` puts the lockup on a filled ground with room round it (the reversed versions).
function horizontal(markBody, { ink = INK, sub = INK, ground = null } = {}) {
  const t = words({ ink, sub });
  const d = t.h * 1.22;
  const gap = d * 0.2;
  const pad = ground ? d * 0.14 : 0;
  const tx = pad + d + gap;
  const ty = pad + (d - t.h) / 2;
  const w = tx + t.w + pad;
  const h = d + 2 * pad;
  const bg = ground
    ? `<rect data-ground="" width="${n2(w)}" height="${n2(h)}" fill="${ground}"/>`
    : '';
  return {
    svg: doc(
      [w, h],
      bg +
        place(markBody, pad, pad, d) +
        `<g transform="translate(${n2(tx)} ${n2(ty)})">${t.svg}</g>`,
    ),
    // The words' box as x, y, width, height (the Studio navbar's svgView crop).
    text: [tx - 6, ty - 8, t.w + 12, t.h + 16],
    size: [w, h],
  };
}
// Stacked: the mark above the name, centred.
function stacked(markBody, { ink = INK, sub = INK, ground = null } = {}) {
  const t = words({ ink, sub });
  const d = Math.max(260, t.w * 0.62);
  const pad = ground ? d * 0.14 : 0;
  const w = Math.max(d, t.w) + 2 * pad;
  const h = d + 44 + t.h + 2 * pad;
  const bg = ground
    ? `<rect data-ground="" width="${n2(w)}" height="${n2(h)}" fill="${ground}"/>`
    : '';
  return doc(
    [w, h],
    bg +
      place(markBody, (w - d) / 2, pad, d) +
      `<g transform="translate(${n2((w - t.w) / 2)} ${n2(pad + d + 44)})">${t.svg}</g>`,
  );
}

// ---- The favicon ----------------------------------------------------------------------------
// The tiny mark on an opaque cream plate (phones put their own ground behind a see-through icon),
// with a little air so a rounded mask does not clip the disc.
const favicon = markDoc(
  `<rect width="1000" height="1000" fill="${CREAM}"/>` + place(MARK.tiny, 60, 60, 880),
);

// ---- Write ----------------------------------------------------------------------------------
const reversed = { ink: CREAM, sub: SUBDARK, ground: DARK_GROUND };
const lockupLight = horizontal(MARK.small);
const lockupDark = horizontal(MARK.small, reversed);
const files = {
  'brand/logo/mark.svg': markDoc(MARK.full),
  'brand/logo/mark-small.svg': markDoc(MARK.small),
  'brand/logo/mark-mono.svg': markDoc(MARK.ink),
  'brand/logo/mark-reversed.svg': markDoc(MARK.cream),
  'brand/logo/mark-tiny.svg': markDoc(MARK.tiny),
  'brand/logo/favicon.svg': favicon,
  'brand/logo/lockup-horizontal.svg': lockupLight.svg,
  'brand/logo/lockup-horizontal-print.svg': horizontal(MARK.full).svg,
  'brand/logo/lockup-horizontal-mono.svg': horizontal(MARK.ink).svg,
  'brand/logo/lockup-horizontal-reversed.svg': lockupDark.svg,
  'brand/logo/lockup-stacked.svg': stacked(MARK.full),
  'brand/logo/lockup-stacked-reversed.svg': stacked(MARK.full, reversed),
  // Site copies.
  'src/assets/logo-light.svg': lockupLight.svg,
  'src/assets/logo-dark.svg': lockupDark.svg,
  'src/assets/brand/fbc-auburn-icon-full-color.svg': markDoc(MARK.small),
  'src/assets/brand/fbc-auburn-icon-white.svg': markDoc(MARK.small),
  'public/favicon.svg': favicon,
  'public/studio-banner/mark.svg': markDoc(MARK.small),
  // The Studio's side rail draws its mark at 31 px, so it takes the tiny one.
  'public/studio-banner/mark-tiny.svg': markDoc(MARK.tiny),
};
let changed = 0;
for (const [rel, body] of Object.entries(files)) {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === body) continue;
  fs.writeFileSync(p, body);
  changed++;
}
// The large slots' raster: the full mark is about 300 KB as SVG, so the pages that show it large
// use a PNG of it (Astro turns it into WebP at build). 720 px wide covers 250 css px at 2.5x.
const png = path.join(root, 'src/assets/brand/mark-print.png');
const pngBuf = await sharp(Buffer.from(files['brand/logo/mark.svg']), { density: 200 })
  .resize(720)
  .png({ compressionLevel: 9 })
  .toBuffer();
if (!fs.existsSync(png) || !fs.readFileSync(png).equals(pngBuf)) {
  fs.writeFileSync(png, pngBuf);
  changed++;
}
console.log(changed ? `[logo] ${changed} file(s) written` : '[logo] already up to date');
console.log(
  `[logo] lockup is ${lockupLight.size.map(n2).join(' x ')} (${n2(lockupLight.size[0] / lockupLight.size[1])} to 1)`,
);
// The Studio navbar crops the dark lockup to its words (src/sanity/studioEdges.config.ts).
console.log(
  `[logo] dark lockup words crop (studioEdges view): ${lockupDark.text.map(n2).join(',')}; dark lockup is ${lockupDark.size.map(n2).join(' x ')}`,
);
