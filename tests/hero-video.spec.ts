// FBC Auburn only (not a canonical copy): the Home hero's background video (2026-10-25).
// Drives /styleguide/home-hero/ (src/pages/styleguide/home-hero.astro), Home's hero with fixed
// data and a clip set, and Home itself, which has no clip in the CI snapshot. The rules are in
// src/lib/hero-video.ts (unit tested there); this checks the page keeps them:
//   - reduced motion: the still photo, and no <video> at all (nothing is downloaded);
//   - otherwise: the photo paints first and is the clip's poster, the clip is muted, has no
//     controls and takes no clicks, and the Pause button is a real, keyboard-reachable toggle;
//   - Home before launch: the shot request's stock example clip plays the same way (reduced motion:
//     still) with a small label that says it is a stand-in. After launch those tests skip, and one
//     checks that no example is left on Home;
//   - phones get the 640px copy and never request the full clip; a slow link keeps the still;
//   - phones get a tall cut of the photo, sharp enough for a 3x screen, and only that one file.
// Playback itself is not asserted: Playwright's browsers differ on H.264.
import { test, expect, type Page } from '@playwright/test';
import { join } from 'node:path';
import { CLIENT_NOTES_ACTIVE } from '../src/data/client-notes';

const ROUTE = '/styleguide/home-hero/';
const FIXTURE = join(process.cwd(), 'tests', 'visual', 'fixtures', 'layout-hero.jpg');

async function load(page: Page) {
  await page.route('**/cdn.sanity.io/**', (route) =>
    route.fulfill({ path: FIXTURE, contentType: 'image/jpeg' }),
  );
  await page.goto(ROUTE, { waitUntil: 'load' });
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the hero shows the still photo and no video', async ({ page }) => {
    await load(page);
    await expect(page.locator('.hb-photo img').first()).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('.hb-hero video')).toHaveCount(0);
    await expect(page.locator('[data-hero-video-toggle]')).toBeHidden();
  });
});

// A phone used to get the whole wide photo at the width of its screen and stretch it over the tall
// opening, so it looked soft (2027-01-02, src/lib/phone-cut.ts).
test.describe('on a phone with a sharp screen', () => {
  test.use({
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });

  test('the photo is a tall cut as sharp as the photo has, and the only copy fetched', async ({
    page,
  }) => {
    const asked: URL[] = [];
    page.on('request', (r) => {
      if (r.url().includes('01234567-')) asked.push(new URL(r.url()));
    });
    await load(page);
    await expect(page.locator('.hb-photo img')).toBeVisible();
    expect(asked, 'one copy of the photo').toHaveLength(1);
    const size = asked[0]!.searchParams;
    // The photo is 2400 by 1195: the cut has its whole height, so nothing sharper can be sent.
    expect([size.get('w'), size.get('h')]).toEqual(['672', '1195']);
  });
});

test.describe('by default', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the photo is the poster, and the clip is silent and untouchable', async ({ page }) => {
    await load(page);
    const still = page.locator('.hb-photo img').first();
    await expect(still).toBeVisible();
    const clip = page.locator('.hb-hero video');
    await expect(clip).toHaveCount(1);
    const stillSrc = await still.evaluate((img) => (img as HTMLImageElement).currentSrc);
    const facts = await clip.evaluate((v) => {
      const el = v as HTMLVideoElement;
      return {
        poster: el.poster,
        muted: el.muted,
        controls: el.controls,
        loop: el.loop,
        playsInline: el.playsInline,
        hidden: el.getAttribute('aria-hidden'),
        pointer: getComputedStyle(el).pointerEvents,
        source: el.querySelector('source')?.getAttribute('src'),
      };
    });
    expect(facts.poster).toBe(stillSrc);
    expect(facts).toMatchObject({
      muted: true,
      controls: false,
      loop: true,
      playsInline: true,
      hidden: 'true',
      pointer: 'none',
      source: '/shot-examples/sermon.mp4',
    });
  });

  test('the Pause button is reachable by keyboard and toggles the clip', async ({ page }) => {
    await load(page);
    const toggle = page.locator('[data-hero-video-toggle]');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveText(/Pause video/);
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveText(/Play video/);
    expect(
      await page.locator('.hb-hero video').evaluate((v) => (v as HTMLVideoElement).paused),
    ).toBe(true);
    // The choice is remembered on this device.
    await page.reload({ waitUntil: 'load' });
    await expect(page.locator('[data-hero-video-toggle]')).toHaveAttribute('aria-pressed', 'true');
  });

  // Chrome pauses a muted video in a hidden tab and does not always resume it, so a Home opened in
  // a background tab kept the still photo. Counting play() calls, not playback (codecs differ).
  test('the clip starts again when a background tab comes to the front', async ({ page }) => {
    await load(page);
    await expect(page.locator('.hb-hero video')).toHaveCount(1);
    const calls = await page.evaluate(async () => {
      const v = document.querySelector('.hb-hero video') as HTMLVideoElement;
      v.pause();
      let n = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        n += 1;
        return play.call(this);
      };
      document.dispatchEvent(new Event('visibilitychange'));
      await new Promise((r) => setTimeout(r, 50));
      HTMLMediaElement.prototype.play = play;
      return n;
    });
    expect(calls).toBe(1);
  });
});

/** Home can open on the church at dusk instead (home-dusk.spec.ts): then it has no film to check. */
async function openHome(page: Page) {
  await page.goto('/', { waitUntil: 'load' });
  const drawn = (await page.locator('.hb-dusk').count()) > 0;
  test.skip(drawn, 'Home opens on the church at dusk, not on a photo or a film');
}

// Before launch Home has no uploaded clip, so the hero's shot request plays its stock example
// (shot-list.ts, hero-pews.mp4) over the example photo, by the same rules as a real upload.
const LAUNCHED = 'Launched: Home asks for no photo, so it shows no example.';

test('Home after launch shows none of the stock examples', async ({ page }) => {
  test.skip(CLIENT_NOTES_ACTIVE, 'Before launch the example is what Home shows.');
  await page.goto('/', { waitUntil: 'load' });
  expect(await page.content()).not.toContain('/shot-examples/');
});

test.describe('Home before launch', () => {
  test.skip(!CLIENT_NOTES_ACTIVE, LAUNCHED);
  test.use({ reducedMotion: 'no-preference' });

  test('plays the example clip over the example photo, with the Pause button', async ({ page }) => {
    await openHome(page);
    const hero = page.locator('.hb-hero');
    await expect(hero).toHaveAttribute('data-hero-video', '/shot-examples/hero-pews.mp4');
    await expect(hero.locator('video')).toHaveCount(1);
    const still = await hero
      .locator('.hb-photo img')
      .first()
      .evaluate((img) => (img as HTMLImageElement).currentSrc);
    expect(still).toContain('/shot-examples/hero');
    expect(await hero.locator('video').evaluate((v) => (v as HTMLVideoElement).poster)).toBe(still);
    await expect(page.locator('[data-hero-video-toggle]')).toBeVisible();
  });

  test('the stand-in label is under the header and clear of the Pause button', async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await openHome(page);
      const label = (await page.locator('.hb-hero [data-stand-in]').boundingBox())!;
      const bar = (await page.locator('.site-header').boundingBox())!;
      const pause = (await page.locator('[data-hero-video-toggle]').boundingBox())!;
      expect(label.y).toBeGreaterThanOrEqual(bar.y + bar.height);
      expect(
        label.y >= pause.y + pause.height || label.y + label.height <= pause.y,
        `at ${width}px the label and the button stand in one row`,
      ).toBe(true);
    }
  });
});

// Phones get the small copy (2026-10-26): about 270 KB at 640px, not the 1 MB 1280px clip. The
// script picks it before building the <video>, so the big file is never requested.
test.describe('Home before launch, on a phone', () => {
  test.skip(!CLIENT_NOTES_ACTIVE, LAUNCHED);
  test.use({ reducedMotion: 'no-preference', viewport: { width: 375, height: 812 } });

  test('plays the phone copy and never asks for the full clip', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => {
      if (r.url().endsWith('.mp4')) asked.push(new URL(r.url()).pathname);
    });
    await openHome(page);
    const hero = page.locator('.hb-hero');
    await expect(hero).toHaveAttribute('data-hero-video-phone', '/shot-examples/hero-pews-640.mp4');
    await expect(hero.locator('video source')).toHaveAttribute(
      'src',
      '/shot-examples/hero-pews-640.mp4',
    );
    await page.waitForTimeout(500);
    expect(asked).not.toContain('/shot-examples/hero-pews.mp4');
  });

  test('keeps the still on a slow link', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        get: () => ({ effectiveType: '4g', downlink: 0.4, saveData: false }),
      });
    });
    await openHome(page);
    await expect(page.locator('.hb-photo img').first()).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('.hb-hero video')).toHaveCount(0);
  });
});

test.describe('Home before launch, reduced motion', () => {
  test.skip(!CLIENT_NOTES_ACTIVE, LAUNCHED);
  test.use({ reducedMotion: 'reduce' });

  test('keeps the example photo and adds no video', async ({ page }) => {
    await openHome(page);
    await expect(page.locator('.hb-photo img').first()).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('.hb-hero video')).toHaveCount(0);
    await expect(page.locator('[data-hero-video-toggle]')).toBeHidden();
  });
});
