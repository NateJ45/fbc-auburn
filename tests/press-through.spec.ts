import { test, expect, type Page } from './fixtures';

// =============================================================================
// A press while one page turns into the next (src/scripts/press-through.ts)
// =============================================================================
// The browser draws the change as pictures over the page, and they used to take every press for
// about three quarters of a second. The fade is made long here, so each press lands well inside it
// however slow the machine is.
// =============================================================================

const FADE_MS = 6000;

/** Follow a link to Plan your visit with a long fade, and wait until the new page is in place. */
async function changePage(page: Page, press?: { x: number; y: number }) {
  await page.evaluate((ms) => {
    const w = window as Window & { swappedAt?: number };
    w.swappedAt = undefined;
    document.addEventListener(
      'astro:after-swap',
      () => {
        document.documentElement.style.setProperty('--vt-in', `${ms}ms`);
        w.swappedAt = performance.now();
      },
      { once: true },
    );
  }, FADE_MS);
  if (press) await page.mouse.click(press.x, press.y);
  else
    await page.evaluate(() =>
      document.querySelector<HTMLAnchorElement>('a[href="/plan-your-visit/"]')!.click(),
    );
  // Past the moment the new page begins to show.
  await page.waitForFunction(() => {
    const at = (window as Window & { swappedAt?: number }).swappedAt;
    return at !== undefined && performance.now() - at > 400;
  });
  expect(await changing(page)).toBe(true);
}

const changing = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .some((a) =>
        (a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith('::view-transition'),
      ),
  );

async function middleOf(page: Page, selector: string) {
  const box = (await page.locator(selector).first().boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test.describe('A press during the page change', () => {
  test.use({
    viewport: { width: 1280, height: 800 },
    contextOptions: { reducedMotion: 'no-preference' },
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/about/');
    await page.waitForLoadState('load');
  });

  test('a press on the menu ends the fade and opens what was pressed', async ({ page }) => {
    const logo = await middleOf(page, 'header a[href="/"]');
    await changePage(page);
    await page.mouse.click(logo.x, logo.y);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('main h1').first()).toBeVisible();
  });

  test('a press anywhere shows the new page at once', async ({ page }) => {
    await changePage(page);
    await page.mouse.click(4, 400);
    await expect.poll(() => changing(page)).toBe(false);
    await expect(page).toHaveURL(/\/plan-your-visit\/$/);
  });

  test('one link, another, then the first again: every press counts', async ({ page }) => {
    // Each press lands while the page before it is still turning.
    const give = await middleOf(page, 'header a[href="/give/"]:visible');
    const logo = await middleOf(page, 'header a[href="/"]');
    await changePage(page, give);
    await expect(page).toHaveURL(/\/give\/$/);
    await changePage(page, logo);
    await expect(page).not.toHaveURL(/\/give\/$/);
    await changePage(page, give);
    await expect(page).toHaveURL(/\/give\/$/);
  });

  test('a second press on the same spot opens nothing on the new page', async ({ page }) => {
    // The logo's place, pressed twice: once to leave, once more while the next page comes in.
    const spot = await middleOf(page, 'header a[href="/"]');
    await page.evaluate(() => {
      document.querySelector('header a[href="/"]')!.setAttribute('href', '/plan-your-visit/');
    });
    await changePage(page, spot);
    await page.mouse.click(spot.x, spot.y);
    await expect.poll(() => changing(page)).toBe(false);
    // Long enough for a wrongly opened page to have arrived.
    await page.waitForTimeout(800);
    await expect(page).toHaveURL(/\/plan-your-visit\/$/);
  });
});
