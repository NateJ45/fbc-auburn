// FBC Auburn only (not a canonical copy): About's band of years, sideways (2026-12-13; Details,
// Red Dot). On a desktop with a mouse the stage pins and the strip of years travels sideways as the
// page scrolls down, by a CSS view timeline (porch.css, "The sideways band"); the page's own
// scrolling is untouched. A phone, reduced motion and ?still keep the band as it was. Nothing
// scrolls sideways at any width, a focused year is brought into the stage, and axe finds nothing.
// Runs on the /styleguide/sections/ wall, which carries the block with four years from the snapshot.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const IMAGE = 'tests/visual/fixtures/layout-hero.jpg';
const BAND = '[data-builder-block="yearsBandSection"]';

async function open(page: Page, query = ''): Promise<void> {
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  await page.goto(WALL + query, { waitUntil: 'domcontentloaded' });
  // The travel is an animation, so it must not be frozen here.
  await settle(page, { freezeAnimations: false });
}

/** The track's page top and height, and the most the strip can travel. */
async function measure(page: Page) {
  return page
    .locator(BAND)
    .first()
    .evaluate((root) => {
      const track = root.querySelector('[data-years-track]') as HTMLElement;
      const stage = root.querySelector('[data-years-stage]') as HTMLElement;
      const strip = root.querySelector('[data-years-strip]') as HTMLElement;
      const r = track.getBoundingClientRect();
      return {
        top: r.top + window.scrollY,
        height: r.height,
        reach: strip.offsetWidth - stage.clientWidth,
      };
    });
}

const shift = (page: Page) =>
  page
    .locator(`${BAND} [data-years-strip]`)
    .first()
    .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);

async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))));
}

test.describe('About: the band of years runs sideways on a computer', () => {
  test('desktop: scrolling down moves the years sideways, start to end', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const band = page.locator(BAND).first();
    await expect(band).toHaveClass(/is-sideways/);
    await expect(band).not.toHaveClass(/is-band/);
    const m = await measure(page);
    expect(m.reach).toBeGreaterThan(200);

    await scrollTo(page, m.top - 400);
    expect(Math.abs(await shift(page))).toBeLessThan(1);
    // Halfway through the pinned stretch the strip is about halfway along.
    const pin = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-clear')),
    );
    const start = m.top - pin * 16;
    const end = m.top + m.height - 900;
    await scrollTo(page, (start + end) / 2);
    const mid = await shift(page);
    expect(mid).toBeLessThan(-m.reach * 0.35);
    expect(mid).toBeGreaterThan(-m.reach * 0.65);
    // The stage is pinned: its top stays under the header while the page moves.
    const stageTop = await band
      .locator('[data-years-stage]')
      .evaluate((s) => s.getBoundingClientRect().top);
    expect(Math.abs(stageTop - pin * 16)).toBeLessThan(2);
    await scrollTo(page, end + 200);
    expect(Math.abs((await shift(page)) + m.reach)).toBeLessThan(2);
    // The last year ends inside the stage.
    const inside = await band.evaluate((root) => {
      const stage = root.querySelector('[data-years-stage]')!.getBoundingClientRect();
      const years = root.querySelectorAll('[data-year]');
      const last = years[years.length - 1].getBoundingClientRect();
      return last.right <= stage.right + 1 && last.left >= stage.left - 1;
    });
    expect(inside).toBe(true);
  });

  test('keyboard: a focused year is brought into the stage, in order', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const band = page.locator(BAND).first();
    await expect(band).toHaveClass(/is-sideways/);
    const years = band.locator('[data-year]');
    const n = await years.count();
    for (let i = 0; i < n; i++) await expect(years.nth(i)).toHaveAttribute('tabindex', '0');
    await scrollTo(page, (await measure(page)).top - 400);
    // Tab from the first year to the last, the way a keyboard user walks the band.
    await years.first().focus();
    for (let i = 1; i < n; i++) await page.keyboard.press('Tab');
    await expect(years.last()).toBeFocused();
    await expect
      .poll(() =>
        band.evaluate((root) => {
          const stage = root.querySelector('[data-years-stage]')!.getBoundingClientRect();
          const years = root.querySelectorAll('[data-year]');
          const r = years[years.length - 1].getBoundingClientRect();
          return r.left >= stage.left - 1 && r.right <= stage.right + 1 && r.top >= 0;
        }),
      )
      .toBe(true);
  });

  test('phone: the band is the plain list, with no travel and no tab stops', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await open(page);
    const band = page.locator(BAND).first();
    await expect(band).not.toHaveClass(/is-sideways|is-band/);
    expect(
      await band.locator('[data-years-strip]').evaluate((el) => getComputedStyle(el).animationName),
    ).toBe('none');
    await expect(band.locator('[data-year][tabindex]')).toHaveCount(0);
    for (const s of await band.locator('.yb-year__story').all()) await expect(s).toBeVisible();
  });

  test('reduced motion: no sideways travel, every year shows', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const band = page.locator(BAND).first();
    await expect(band).not.toHaveClass(/is-sideways|is-band/);
    const m = await measure(page);
    await scrollTo(page, m.top + 200);
    expect(await shift(page)).toBe(0);
    for (const s of await band.locator('.yb-year__story').all()) await expect(s).toBeVisible();
  });

  for (const width of [320, 375, 768, 1024, 1280, 1440]) {
    test(`nothing scrolls sideways at ${width}px, anywhere along the band`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const m = await measure(page);
      for (const y of [m.top - 300, m.top + m.height * 0.3, m.top + m.height * 0.7]) {
        await scrollTo(page, y);
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(over, `scroll ${Math.round(y)}`).toBeLessThanOrEqual(0);
      }
    });
  }

  test('axe: no findings on the sideways band', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    const m = await measure(page);
    await scrollTo(page, m.top + m.height * 0.4);
    const results = await new AxeBuilder({ page }).include(BAND).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  });
});
