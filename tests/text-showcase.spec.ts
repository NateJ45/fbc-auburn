// scaffold-file: porch-pages
// FBC Auburn only (not a canonical copy): the big statement (textShowcaseSection, 2026-12-13) on the
// /styleguide/sections/ wall. The words ink in with the scroll (opacity only, never below 0.5), the
// whole line is in the HTML without script, reduced motion shows it still and complete, a screen
// reader meets it once, the layout never shifts, axe finds nothing at 375 and 1280, and nothing
// scrolls sideways at 320.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const LINE = 'Together we seek to know Christ, make Him known, and glorify God in all that we do.';
const SEL = '[data-builder-block="textShowcaseSection"]';

const opacities = (page: Page) =>
  page
    .locator(SEL)
    .first()
    .evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>('.ts-w')].map((w) =>
        Number(getComputedStyle(w).opacity),
      ),
    );

/** Scroll so the statement's top sits `fraction` of the way down the window. */
async function scrollLineTo(page: Page, fraction: number): Promise<void> {
  await page
    .locator(SEL)
    .first()
    .evaluate((root, f) => {
      const line = root.querySelector('.ts-line') as HTMLElement;
      const top = line.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * f);
    }, fraction);
  // Two frames: the scroll event, then the painted opacities.
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))),
  );
}

test.describe('big statement', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the words ink in with the scroll, and nothing moves', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await settle(page);
    // The script runs on astro:page-load; under a loaded machine that can come after settle.
    await expect(page.locator(SEL).first()).toHaveAttribute('data-showcase-ready', '1');
    const box0 = await page.locator(`${SEL} .ts-line`).first().boundingBox();

    // Just above the window's bottom edge: still soft brown, never fainter than the floor.
    await scrollLineTo(page, 1.02);
    await expect.poll(async () => Math.max(...(await opacities(page)))).toBeLessThan(1);
    const before = await opacities(page);
    expect(before.length).toBe(17);
    for (const o of before) expect(o).toBeGreaterThanOrEqual(0.5);
    expect(Math.max(...before)).toBeLessThan(1);

    // Half-way: the first line is further on than the last.
    await scrollLineTo(page, 0.6);
    await expect
      .poll(async () => {
        const mid = await opacities(page);
        return mid[0] > mid[mid.length - 1];
      })
      .toBe(true);

    // Middle well above 40% down: all full ink.
    await scrollLineTo(page, 0.05);
    await expect.poll(async () => Math.min(...(await opacities(page)))).toBe(1);

    // Opacity only: the line is the same size wherever the scroll is.
    const box1 = await page.locator(`${SEL} .ts-line`).first().boundingBox();
    expect(box1?.width).toBe(box0?.width);
    expect(box1?.height).toBe(box0?.height);
  });

  test('a screen reader meets the line once', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    const block = page.locator(SEL).first();
    await expect(block.locator('.sr-only')).toHaveText(LINE);
    await expect(block.locator('[aria-hidden="true"]:has(.ts-w)')).toHaveCount(1);
    await expect(block).toMatchAriaSnapshot(`- paragraph: ${LINE}`);
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing at ${width}px, dimmed or inked`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(WALL, { waitUntil: 'domcontentloaded' });
      await settle(page);
      for (const f of [0.9, 0.05]) {
        await scrollLineTo(page, f);
        const results = await new AxeBuilder({ page })
          .include(SEL)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(results.violations, `at ${f}`).toEqual([]);
      }
    });
  }

  test('nothing scrolls sideways at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await settle(page, { freezeAnimations: false });
    const wide = await page
      .locator(SEL)
      .first()
      .evaluate((root) =>
        [...root.querySelectorAll('*')].some((el) => el.getBoundingClientRect().right > 321),
      );
    expect(wide).toBe(false);
  });
});

test.describe('big statement, still', () => {
  test.use({ reducedMotion: 'reduce' });

  test('reduced motion shows every word at full ink', async ({ page }) => {
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await settle(page);
    for (const o of await opacities(page)) expect(o).toBe(1);
  });
});

test('without JavaScript the whole line is there at full ink', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator(`${SEL} .sr-only`).first()).toHaveText(LINE);
  for (const o of await opacities(page)) expect(o).toBe(1);
  await context.close();
});
