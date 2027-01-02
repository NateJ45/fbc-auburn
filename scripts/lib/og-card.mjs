// Safe to edit by hand
// The FBC Auburn share card (Open Graph image): one 1200x630 card per page (a JPEG drawn at build
// time), in the church's own brand. Site-specific on purpose: scripts/lib/render-og.mjs is the
// starter's PORTABLE generic card and is not called here. The starter's PORTABLE
// scripts/build-og-cards.mjs (PORTS.md card 169) imports cardHtml, renderHtml and closeCards from
// this file, so keep those three exports and their shapes.
//
// USE IT FROM ANY GENERATOR (pages, journal posts, sermons, series):
//
//   import { renderCard, closeCards } from './lib/og-card.mjs';
//   await renderCard({ title: 'Plan your visit', outPath: '/abs/public/og/plan-your-visit.png' });
//   await renderCard({ title: 'The Sermon on the Mount', kicker: 'Sermon series', outPath });
//   await renderCard({ title: 'Living hope', kicker: '12 October 2026', outPath });
//   await closeCards(); // once, at the end: the shared browser keeps the process alive otherwise
//
//   title   the page title, from data (Sanity), never hard-coded. Up to about 70 characters reads
//           well: the type steps down from 104px to 50px and wraps to four lines at most.
//   kicker  optional small line above the title (a date, "Sermon series", "News and notes"), left
//           out when it only says the title again (Ministries read "Ministries, Ministries"). Lines
//           after the first are FACTS and stand on the road: when, then where
//           ('\nSundays 9:45 and 11:00 am\n4241 Hamilton-Scipio Road, Hamilton'). src/lib/share-card.ts
//           writes them, and a "when" of 6 pm or later draws the evening card with the lights on.
//   home    true draws the home card instead: the church's full name as the title
//           and `title` as the line under it (the Site settings tagline).
//   brand   optional { name, place } for the lockup; defaults to the church's name.
//
// DETERMINISTIC: no clock, no randomness (the bricks are drawn once, church-scene.mjs), fonts come
// from src/assets/fonts, and the PNG is written only when its bytes change, so re-running the
// generators leaves git clean unless a title or the design changed.
//
// The design (2027-01-02, one family with the invitation at /invite/; the navy "night" card of
// 2026-10-24 went with the navy brand): the church itself, brick by brick, on the cream ground or at
// night, standing on a brown road. The words stand in the sky in Young Serif, and the road carries
// when and where. Made to be read at 300px wide, which is how a text message shows it: nothing is
// set under 30px (8px there). DESIGN.md, "The church itself".
//
// BUILD TIME (2026-10-26). scripts/build-og-cards.mjs draws every page's card during
// `npm run build` through cardHtml() + renderHtml() below, caching each by a hash of its HTML, so
// only a new or changed card launches a browser. Playwright is already a devDependency (the test
// suite). getBrowser() tries Playwright's own Chromium first, then the machine's Chrome or Edge,
// which is what a GitHub runner has (no download step needed).
//
// `mark` (optional): a data: URI for the church's icon from Site settings (`siteIcon`). Left out,
// the card uses the brand kit's mark.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOORS, ROAD_FOOT, churchSvg } from './church-scene.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** The sky and the words in it, by day and by night. The road is brown in both. */
const LIGHT = {
  morning: { sky: '#FBF6EF', title: '#2B130B', accent: '#8E3519', quiet: '#6B5246' },
  evening: { sky: '#1F0D07', title: '#FFFFFF', accent: '#E0B65F', quiet: '#E3BFA6' },
};
const ROAD = { ground: '#33170E', when: '#FFFFFF', where: '#E3BFA6' };
const b64 = (rel) => readFileSync(resolve(root, rel)).toString('base64');
const FONTS = {
  serif: b64('src/assets/fonts/young-serif-latin-400.woff2'),
  sans: b64('src/assets/fonts/familjen-grotesk-latin-wght.woff2'),
};
const mark64 = (name) => `data:image/svg+xml;base64,${b64(`src/assets/brand/${name}.svg`)}`;
const MARK = {
  morning: mark64('fbc-auburn-icon-full-color'),
  evening: mark64('fbc-auburn-icon-white'),
};

/** How big the church is drawn, where its doors stand across the card, and how tall the road is. */
const SCALE = 0.78;
const DOORS_AT = 945;
const ROAD_H = { plain: 92, facts: 168 };
const SCENE_TOP = 530;
const scenes = {};
/** The church, once by day and once at night. The sign and the cross would stand in the words' way. */
function scene(light) {
  scenes[light] ??= `data:image/svg+xml;base64,${Buffer.from(
    churchSvg({
      x0: DOORS.x - DOORS_AT / SCALE,
      x1: DOORS.x + (OG_WIDTH - DOORS_AT) / SCALE,
      y0: ROAD_FOOT,
      y1: SCENE_TOP,
      evening: light === 'evening',
      leave: ['sign', 'cross'],
    }),
  ).toString('base64')}`;
  return scenes[light];
}
const SCENE_H = Math.round((SCENE_TOP - ROAD_FOOT) * SCALE);

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Card text never carries an em or en dash (house rule for public copy): it becomes a colon. */
export const cleanText = (s) =>
  String(s ?? '')
    .replace(/\s*[—–]\s*/g, ': ')
    .replace(/\s+/g, ' ')
    .trim();

/** Six in the evening or later: the lights are on. */
const isEvening = (when) => {
  const m = /(\d{1,2}):\d\d pm/.exec(when ?? '');
  return !!m && Number(m[1]) >= 6 && Number(m[1]) < 12;
};

/**
 * The card as one self-contained HTML string (fonts, drawing and the mark inlined). Exported so
 * the build can hash it: the same HTML always draws the same picture.
 * @param {{ title: string, kicker?: string, home?: boolean,
 *   brand?: Partial<typeof DEFAULT_BRAND>, mark?: string }} opts
 * @returns {string}
 */
export function cardHtml({ title, kicker, home = false, brand = {}, mark }) {
  brand = { ...DEFAULT_BRAND, ...brand };
  title = cleanText(title);
  const [label = '', when = '', where = ''] = String(kicker ?? '')
    .split('\n')
    .map(cleanText);
  const small = label.toLowerCase() === title.toLowerCase() ? '' : label;
  const light = isEvening(when) ? 'evening' : 'morning';
  const c = LIGHT[light];
  const road = when ? ROAD_H.facts : ROAD_H.plain;
  const name = `${brand.lead} ${brand.place}`;
  const markSrc = mark || MARK[light];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:YoungSerif;src:url(data:font/woff2;base64,${FONTS.serif}) format('woff2');font-display:block}
  @font-face{font-family:Familjen;src:url(data:font/woff2;base64,${FONTS.sans}) format('woff2');font-weight:400 700;font-display:block}
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:${OG_WIDTH}px;height:${OG_HEIGHT}px;overflow:hidden;background:${c.sky}}
  .card{position:relative;width:${OG_WIDTH}px;height:${OG_HEIGHT}px;overflow:hidden;background:${c.sky};color:${c.title};
    font-family:Familjen,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  .church{position:absolute;left:0;bottom:${road}px;width:${OG_WIDTH}px;height:${SCENE_H}px;display:block}
  .road{position:absolute;left:0;right:0;bottom:0;height:${road + 1}px;background:${ROAD.ground};padding:0 64px;
    display:flex;flex-direction:column;justify-content:center;gap:6px}
  .when{font-weight:600;font-size:52px;line-height:1.1;color:${ROAD.when};white-space:nowrap}
  .where{font-weight:500;font-size:34px;line-height:1.2;color:${ROAD.where};white-space:nowrap}
  .road>*{max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .lockup{position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:18px}
  .lockup img{width:72px;height:72px;display:block;object-fit:contain;border-radius:${mark ? '12px' : '0'}}
  .lockup span{font-family:YoungSerif,serif;font-size:33px;line-height:1.05;color:${c.title}}
  .body{position:absolute;left:64px;top:140px;width:624px;height:${OG_HEIGHT - road - 108 - 140}px;
    display:flex;flex-direction:column;justify-content:${when ? 'flex-start' : 'center'}}
  .kicker{font-weight:600;font-size:34px;line-height:1.15;color:${c.accent};margin-bottom:10px}
  .title,.name{font-family:YoungSerif,serif;line-height:1.04;letter-spacing:-.01em;text-wrap:balance;color:${c.title}}
  .name{font-size:70px}
  .tagline{font-family:Familjen,sans-serif;font-weight:500;line-height:1.2;text-wrap:balance;color:${c.quiet};margin-top:16px}
  </style></head><body><div class="card">
  <img class="church" src="${scene(light)}" alt="">
  <div class="lockup"><img src="${markSrc}" alt="">${home ? '' : `<span>${esc(name)}</span>`}</div>
  <div class="body">${
    home
      ? `<div class="name">${esc(name)}</div><div class="tagline" id="fit">${esc(title)}</div>`
      : `${small ? `<div class="kicker">${esc(small)}</div>` : ''}<div class="title" id="fit">${esc(title)}</div>`
  }</div>
  <div class="road">${
    when
      ? `<div class="when">${esc(when)}</div>${where ? `<div class="where">${esc(where)}</div>` : ''}`
      : `<div class="where">${esc(brand.home)}</div>`
  }</div>
  </div></body></html>`;
}

// ONE BROWSER FOR THE WHOLE RUN (launching chromium per card is minutes on a full site).
// Playwright's own Chromium when it is installed, else the machine's Chrome, else Edge. Throws
// when there is none, and the build falls back to og-default.png for that run.
let browser = null;
export async function getBrowser() {
  if (browser) return browser;
  const { chromium } = await import('playwright');
  const tries = [{}, { channel: 'chrome' }, { channel: 'msedge' }];
  let last;
  for (const opts of tries) {
    try {
      browser = await chromium.launch(opts);
      return browser;
    } catch (err) {
      last = err;
    }
  }
  const why = String(last?.message ?? last).split('\n')[0];
  throw new Error(`No browser to draw share cards with: ${why}`);
}

/** Close the shared browser. Call once at the end of a generator, or the process never exits. */
export async function closeCards() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

export const DEFAULT_BRAND = {
  lead: 'First Baptist Church of',
  place: 'Auburn',
  // What the road says on a page with no time of its own.
  home: 'Hamilton, Ohio',
};

/**
 * Draw a card's HTML (from cardHtml) to an image buffer: the title fitted, then a screenshot.
 * @param {string} html
 * @param {{ home?: boolean, type?: 'png' | 'jpeg', quality?: number }} [opts]
 * @returns {Promise<{ buffer: Buffer, size: number }>}
 */
export async function renderHtml(html, { home = false, type = 'png', quality = 86 } = {}) {
  const b = await getBrowser();
  const page = await b.newPage({
    viewport: { width: OG_WIDTH, height: OG_HEIGHT },
    deviceScaleFactor: 1,
  });
  try {
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    // The road's two lines never wrap: a long one is set smaller, down to a size that still reads
    // at 300px wide, and only then cut.
    await page.evaluate(() => {
      for (const [sel, min] of [
        ['.when', 40],
        ['.where', 28],
      ]) {
        const el = document.querySelector(sel);
        if (!el) continue;
        let px = parseFloat(getComputedStyle(el).fontSize);
        while (el.scrollWidth > el.clientWidth && px > min) el.style.fontSize = `${(px -= 2)}px`;
      }
    });
    // Fit the title: the largest size, in 2px steps, at which it fits its box in four lines or
    // fewer (two for the home tagline). Measured in the browser with the real font, so the result
    // is the same on every run.
    const size = await page.evaluate(
      ({ home: isHome }) => {
        const el = document.getElementById('fit');
        const body = el.parentElement;
        const box = { w: body.clientWidth, h: body.clientHeight };
        // Everything else in the column (the kicker, Home's name) takes its room first.
        const others = [...body.children].filter((c) => c !== el);
        const room = box.h - others.reduce((h, c) => h + c.offsetHeight + 16, 0);
        const [max, min, maxLines] = isHome ? [36, 30, 2] : [104, 50, 4];
        let s = max;
        for (; s > min; s -= 2) {
          el.style.fontSize = `${s}px`;
          const lh = parseFloat(getComputedStyle(el).lineHeight);
          const lines = Math.round(el.offsetHeight / lh);
          if (el.scrollWidth <= box.w && el.offsetHeight <= room && lines <= maxLines) break;
        }
        el.style.fontSize = `${s}px`;
        return s;
      },
      { home },
    );
    const buffer = await page.screenshot({ type, ...(type === 'jpeg' ? { quality } : {}) });
    return { buffer, size };
  } finally {
    await page.close();
  }
}

/**
 * Draw one share card and write it to `outPath` (PNG; .jpg also works) if its bytes changed.
 * Used by `npm run og` (og-default.png); the per-page cards go through build-og-cards.mjs.
 * @param {{ title: string, kicker?: string, home?: boolean, outPath: string,
 *   brand?: Partial<typeof DEFAULT_BRAND>, mark?: string }} opts
 * @returns {Promise<{ outPath: string, bytes: number, changed: boolean, size: number }>}
 */
export async function renderCard({ title, kicker, home = false, outPath, brand = {}, mark }) {
  if (!cleanText(title)) throw new Error(`renderCard: empty title for ${outPath}`);
  const html = cardHtml({ title, kicker, home, brand, mark });
  const type = /\.jpe?g$/i.test(outPath) ? 'jpeg' : 'png';
  const { buffer: buf, size } = await renderHtml(html, { home, type, quality: 88 });
  if (!existsSync(dirname(outPath))) mkdirSync(dirname(outPath), { recursive: true });
  const same = existsSync(outPath) && readFileSync(outPath).equals(buf);
  if (!same) writeFileSync(outPath, buf);
  return { outPath, bytes: buf.length, changed: !same, size };
}
