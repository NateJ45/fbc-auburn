// Safe to edit by hand
// =============================================================================
// shoot-section-thumbnails.mjs - pictures for the Add a section dialog
// =============================================================================
// The authoring kit (PORTS.md card 109). The page builder's insert menu opens
// on a grid of pictures, one per block type, so an editor picks "the one that
// looks like that" instead of decoding names like "Image text". The pictures
// are shot here from /styleguide/sections/ (src/pages/styleguide/sections.astro,
// every block with fixed data, drawn by the real SectionRenderer in this site's
// brand) into public/section-thumbnails/<type>.webp, which the Studio loads from
// the site's own origin (sectionThumbnailPath in src/lib/section-picker.ts). The
// Add a section dialog, the section list's card rows and Sanity's own insert menu
// (still opened by the live preview's in-canvas control) all use them.
//
// Run it after a reskin, or after adding a block (src/lib/authoring.test.ts
// fails until the new block has a picture):
//
//   npm run build
//   npm run thumbnails
//
// It serves the BUILT site (dist/client) itself on a free port, uncompressed,
// so build first. `--url http://localhost:4321` points it at a server you are
// already running instead. Light theme only: the Studio picker is a chooser,
// not a design review. Each picture is the top of the block at a 1200px desktop
// width, shot at full size and saved as a 960 by 640 WebP (the dialog's 3:2
// card, sharp on a 2x screen; the Studio editing plan, 2026-12-12). A block
// shorter than that makes a shorter picture.
//
// Images in the fixtures are fake Sanity references. Every request to the
// Sanity CDN is answered with one of the example church photos in
// public/shot-examples/ (Unsplash, see CREDITS.md there), picked by the image's
// id so a gallery shows different photos, and the video stand-in shows the
// sermon poster. If that folder is gone (it is pre-launch only), the shots fall
// back to tests/visual/fixtures/layout-hero.jpg and a plain panel. Either way the
// shots need no network and no Sanity project.
// =============================================================================

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'public', 'section-thumbnails');
const FIXTURE = join(ROOT, 'tests', 'visual', 'fixtures', 'layout-hero.jpg');
const WIDTH = 1200;
const HEIGHT = 800;
/** The saved picture: 960 wide, WebP. Check the folder's size after a reshoot (about 1 MB). */
const OUT_WIDTH = 960;
const QUALITY = 74;

// Real-looking photos for the fake image references (see the header).
const EXAMPLES = join(ROOT, 'public', 'shot-examples');
const PHOTOS = [
  'worship-wide-800.webp',
  'church-family-800.webp',
  'after-service-800.webp',
  'bible-study-800.webp',
  'front-door-800.webp',
  'preaching-800.webp',
  'nursery-800.webp',
  'food-pantry-800.webp',
  'baptism-800.webp',
  'hero-800.webp',
]
  .map((f) => join(EXAMPLES, f))
  .filter((f) => existsSync(f));
const POSTER = join(EXAMPLES, 'sermon-poster.webp');
/** What stands in for a YouTube video's own picture: the front of the sanctuary, drawn in brick. */
const STILL = join(ROOT, 'src', 'assets', 'brand', 'sanctuary.svg');

/**
 * Which photo a Sanity image request gets. Every fixture on the wall points at the same fake
 * image, so the page's images are numbered in document order first (`ph=<n>`, added below)
 * and the number picks the photo: a gallery shows different photos, the same on every run.
 */
function photoFor(url) {
  if (PHOTOS.length === 0) return { path: FIXTURE, contentType: 'image/jpeg' };
  const n = Number(new URL(url).searchParams.get('ph') ?? 0) || 0;
  return { path: PHOTOS[n % PHOTOS.length], contentType: 'image/webp' };
}

/** What a video or embed frame shows in a thumbnail: the sermon poster (or a dark panel), a play mark. */
const standIn = (poster) =>
  '<html><body style="margin:0;height:100vh;display:grid;place-items:center;background:#3a3f47' +
  (poster ? ` url(${poster}) center/cover` : '') +
  '">' +
  '<svg width="96" height="96" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="rgba(0,0,0,.45)"/>' +
  '<path d="M9.5 7v10l8-5z" fill="#fff"/></svg>' +
  '</body></html>';
const argUrl = process.argv.includes('--url')
  ? process.argv[process.argv.indexOf('--url') + 1]
  : null;
// `--only heroSection` reshoots one block. A block that fills itself from live data and has
// nothing to show (the calendar buttons, with no upcoming events) is skipped, and its old
// picture stays.
const only = process.argv.includes('--only')
  ? process.argv[process.argv.indexOf('--only') + 1]
  : null;

async function waitFor(url, ms = 30_000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Nothing answered at ${url} within ${ms / 1000}s`);
}

/** A tiny uncompressed static server for dist/client, closed when the run ends. */
function serveDist(dir) {
  const types = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
    '.json': 'application/json',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
  };
  return createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    let file = resolve(dir, `.${path}`);
    if (!file.startsWith(dir)) return res.writeHead(403).end();
    if (path.endsWith('/')) file = join(file, 'index.html');
    try {
      const body = await readFile(file);
      // Access-Control-Allow-Origin: the Custom code block's sandboxed frame loads
      // the site fonts from an opaque origin, as public/_headers allows (card 121).
      res.writeHead(200, {
        'content-type': types[extname(file)] ?? 'application/octet-stream',
        'access-control-allow-origin': '*',
      });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
}

let server = null;
let base = argUrl;
if (!base) {
  const dist = join(ROOT, 'dist', 'client');
  if (!existsSync(join(dist, 'styleguide', 'sections', 'index.html'))) {
    console.error('No built /styleguide/sections/ page. Run `npm run build` first.');
    process.exit(1);
  }
  server = serveDist(dist);
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}`;
}

try {
  await waitFor(`${base}/styleguide/sections/`);
  mkdirSync(OUT, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.route('**/cdn.sanity.io/**', (route) =>
    route.fulfill(photoFor(route.request().url())),
  );
  // The poster for the video stand-in, inline: the stand-in frame is on the video site's (https)
  // origin, which would refuse a picture from this plain-http server.
  const poster = existsSync(POSTER)
    ? `data:image/webp;base64,${(await readFile(POSTER)).toString('base64')}`
    : null;
  // Third-party frames (the video player, an embedded map or form) are not the
  // block's design and would need the network. Answer them with a plain
  // stand-in panel so the shot is offline and deterministic but still reads as
  // a frame. Anything else off-site is refused.
  // The Form block asks /api/form/ whether forms can be delivered and shows "email us instead"
  // when the answer is no; a static server has no endpoint, so answer yes to picture the form.
  await page.route('**/api/form/**', (route) =>
    route.fulfill({ contentType: 'application/json', body: '{"ready":true}' }),
  );
  await page.route(
    /youtube(-nocookie)?\.com\/embed|player\.vimeo\.com|embed\.example\.com/,
    (route) => route.fulfill({ contentType: 'text/html', body: standIn(poster) }),
  );
  await page.route('**/i.ytimg.com/**', (route) =>
    route.fulfill({ path: STILL, contentType: 'image/svg+xml' }),
  );

  await page.goto(`${base}/styleguide/sections/`, { waitUntil: 'networkidle' });
  // Number the Sanity images in document order (see photoFor), then let the new ones load.
  await page.evaluate(() => {
    const tag = (value, n) =>
      value.replace(
        /https:\/\/cdn\.sanity\.io\/[^\s,"')]+/g,
        (u) => `${u}${u.includes('?') ? '&' : '?'}ph=${n}`,
      );
    document.querySelectorAll('img, source').forEach((el, n) => {
      for (const attr of ['srcset', 'src']) {
        const v = el.getAttribute(attr);
        if (v && v.includes('cdn.sanity.io')) el.setAttribute(attr, tag(v, n));
      }
    });
  });
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  // Reveal-on-scroll styles start hidden; show everything as if scrolled to.
  await page.addStyleTag({
    content:
      '*,*::before,*::after{animation:none!important;transition:none!important}' +
      '[data-reveal],[data-animate],.reveal{opacity:1!important;transform:none!important}' +
      // The faint path is the page's, not the block's; the toolbar is `npm run dev`'s (--url).
      '.bgpath,astro-dev-toolbar{display:none!important}',
  });

  // The podcast prints the address the visitor is on, which here is this machine's: show the church's.
  await page.evaluate(() => {
    for (const a of document.querySelectorAll('[data-feed-address]'))
      a.textContent = `firstauburn.org${new URL(a.href).pathname}`;
  });

  // The header, the back-to-top button and anything else pinned to the window
  // would land on top of whichever block is being shot. Hide them, again after
  // every scroll, because some (back-to-top) only appear once the page moves.
  // A block's own sticky column (Leadership's) is part of its picture: it stands still instead.
  const hidePinned = () =>
    page.evaluate(() => {
      for (const el of document.querySelectorAll('body *')) {
        const pos = getComputedStyle(el).position;
        if (pos === 'sticky' && el.closest('[data-section-type]'))
          el.style.setProperty('position', 'static', 'important');
        else if (pos === 'fixed' || pos === 'sticky')
          el.style.setProperty('visibility', 'hidden', 'important');
      }
    });

  const types = await page.$$eval('[data-section-type]', (els) =>
    els.map((el) => el.getAttribute('data-section-type')),
  );
  let shot = 0;
  let total = 0;
  for (const type of types) {
    if (only && type !== only) continue;
    // .first(): a type can have two fixtures on the wall (Cards with stone icons does, a second
    // one for a test); the thumbnail is the first, and Playwright's strict mode would stop at two.
    const box = page.locator(`[data-section-type="${type}"]`).first();
    // Alone on the page: the wall is 60,000px tall and still settling, and a block measured under
    // all of it moved before its picture was taken.
    await box.evaluate((keep) => {
      for (const el of document.querySelectorAll('[data-section-type]'))
        el.style.display = el === keep || el.contains(keep) || keep.contains(el) ? '' : 'none';
    });
    await box.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await hidePinned();
    // Page coordinates (not viewport ones): a fullPage clip is measured from
    // the top of the document.
    const rect = await box.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { y: r.top + window.scrollY, height: r.height };
    });
    if (rect.height < 2) {
      console.warn(`  skip ${type}: it rendered nothing`);
      continue;
    }
    const file = join(OUT, `${type}.webp`);
    const png = await page.screenshot({
      type: 'png',
      // The top of the block, no taller than the grid's 3:2 tile. A shorter
      // block makes a shorter picture; the Studio letterboxes it, which is more
      // honest than showing the neighbouring block underneath.
      clip: { x: 0, y: rect.y, width: WIDTH, height: Math.min(HEIGHT, rect.height) },
      fullPage: true,
    });
    await sharp(png).resize({ width: OUT_WIDTH }).webp({ quality: QUALITY }).toFile(file);
    const bytes = statSync(file).size;
    if (bytes === 0) throw new Error(`${file} is empty`);
    // The JPEGs this script used to write (before 2026-12-12) go once a WebP replaces them.
    rmSync(join(OUT, `${type}.jpg`), { force: true });
    shot += 1;
    total += bytes;
    console.log(`  ${type}.webp  ${Math.round(bytes / 1024)} KB`);
  }
  await browser.close();
  console.log(
    `\nShot ${shot} of ${types.length} sections into public/section-thumbnails/ (${Math.round(total / 1024)} KB in all).`,
  );
} finally {
  if (server) server.close();
}
