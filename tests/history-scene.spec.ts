// FBC Auburn only (not a canonical copy): About, our history in brick (2027-01-02,
// YearsBandBlock.astro). On a computer the stage pins and the church is built as the page scrolls;
// the years along the bottom are buttons. A phone, a short window, reduced motion, ?still and no
// JavaScript get the finished drawing once and the years as a list. What must hold: every word is
// readable at every size, the longest year ends above the road, nothing scrolls sideways, and axe
// finds nothing. Runs on the /styleguide/sections/ wall, which carries the church's longest words.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const BLOCK = '[data-builder-block="yearsBandSection"]';

async function open(page: Page, query = ''): Promise<void> {
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: 'tests/visual/fixtures/layout-hero.jpg', contentType: 'image/jpeg' }),
  );
  await page.goto(WALL + query, { waitUntil: 'domcontentloaded' });
  await settle(page);
}
const history = (page: Page) => page.locator(BLOCK).first();
const standing = (page: Page, part: string) =>
  history(page).locator(`.yb-part.is-up[src*="${part}"]`);

/** Whether the stage is pinned at this window, as porch.css decides it. */
const pinned = (page: Page) =>
  history(page)
    .locator('.yb-track')
    .evaluate((t) => getComputedStyle(t).getPropertyValue('--yb-pinned').trim() === '1');

test.describe('About: our history in brick', () => {
  test('a computer: the church goes up as the page scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    expect(await pinned(page)).toBe(true);
    const at = history(page).locator('.yb-date[aria-current="step"]');
    const track = await history(page)
      .locator('.yb-track')
      .evaluate((t) => ({
        top: t.getBoundingClientRect().top + scrollY,
        height: t.clientHeight,
      }));
    const to = (y: number) =>
      page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);

    await to(track.top - 100);
    await expect(at).toHaveText('1957');
    await expect(standing(page, 'home.')).toHaveCount(1);
    await expect(standing(page, 'walls')).toHaveCount(0);

    // Halfway through: the church stands and the home is gone.
    await to(track.top + track.height / 2 - 400);
    await expect(at).toHaveText('1963');
    await expect(history(page).locator('.yb-year.is-now')).toContainText('The first service');
    await expect(standing(page, 'walls')).toHaveCount(1);
    await expect(standing(page, 'home.')).toHaveCount(0);
    // The stage stays under the header while the page moves through it.
    const gap = await history(page)
      .locator('.yb-stage')
      .evaluate((s) => s.getBoundingClientRect().top - parseFloat(getComputedStyle(s).top));
    expect(Math.abs(gap)).toBeLessThan(2);

    await to(track.top + track.height - 800);
    await expect(at).toHaveText('Today');
    await expect(standing(page, 'sign')).toHaveCount(1);
    await expect(standing(page, 'flags')).toHaveCount(0);
  });

  test('a computer: a press or an arrow key goes to a year', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await open(page);
    const dates = history(page).getByRole('group', { name: 'Go to a year' });
    await dates.getByRole('button', { name: '1960' }).click();
    await expect(history(page).locator('.yb-year.is-now')).toContainText('James Hoover');
    await expect(standing(page, 'outline')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await expect(dates.getByRole('button', { name: '1963' })).toBeFocused();
    await expect(history(page).locator('.yb-year.is-now')).toContainText('The first service');
    await page.keyboard.press('End');
    await expect(history(page).locator('.yb-year.is-now')).toContainText('nineteen pastors');
    for (const b of await dates.getByRole('button').all())
      expect((await b.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  });

  for (const [width, height] of [
    [1280, 640],
    [1366, 641],
    [1024, 720],
    [1280, 740],
    [1024, 840],
  ]) {
    test(`${width}x${height}: the longest words end above the road`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      expect(await pinned(page)).toBe(true);
      const room = await history(page).evaluate((root) => {
        const road = root.querySelector('.yb-road')!.getBoundingClientRect().top;
        return [...root.querySelectorAll('.yb-year')].map((li) =>
          Math.round(road - li.lastElementChild!.getBoundingClientRect().bottom),
        );
      });
      for (const r of room) expect(r).toBeGreaterThan(8);
    });
  }

  for (const [name, width, height, query] of [
    ['a phone', 375, 800, ''],
    ['a short window', 1280, 560, ''],
    ['?still', 1280, 800, '?still'],
  ] as const) {
    test(`${name}: the finished drawing once, then every year as a list`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, query);
      expect(await pinned(page)).toBe(false);
      await expect(history(page).getByRole('img')).toBeVisible();
      await expect(history(page).locator('.yb-dates')).toBeHidden();
      for (const li of await history(page).locator('.yb-year').all())
        await expect(li).toBeVisible();
      // What is not in the finished drawing is not drawn, so it is never fetched either.
      await expect(history(page).locator('.yb-part[src*="rented"]')).toHaveCount(1);
      await expect(history(page).locator('.yb-part[src*="rented"]')).toBeHidden();
      await expect(history(page).locator('.yb-part[src*="walls"]')).toBeVisible();
    });
  }

  test('reduced motion and no JavaScript: the same list', async ({ browser }) => {
    for (const options of [{ reducedMotion: 'reduce' }, { javaScriptEnabled: false }] as const) {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        ...options,
      });
      const page = await context.newPage();
      await page.goto(WALL, { waitUntil: 'domcontentloaded' });
      expect(await pinned(page)).toBe(false);
      for (const li of await history(page).locator('.yb-year').all())
        await expect(li).toBeVisible();
      await context.close();
    }
  });

  test('nothing scrolls sideways at any width', async ({ page }) => {
    await open(page);
    for (const width of [320, 375, 768, 1024, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const wide = await history(page).evaluate((el) => {
        el.scrollIntoView({ behavior: 'instant' });
        return el.scrollWidth - el.clientWidth;
      });
      expect(wide, `${width}px`).toBeLessThanOrEqual(0);
    }
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      const { violations } = await new AxeBuilder({ page }).include(BLOCK).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }
});
