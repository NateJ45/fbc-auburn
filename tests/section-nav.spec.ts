import { test, expect } from './fixtures';

// =============================================================================
// Sticky section nav and copy-link headings (2026-12-13)
// =============================================================================
// OnThisPage.astro (the chip row under 1024px, the rail above), HeadingLinks.astro (the copy-link
// control, the toast, landing on an anchor) and FaqAccordion.tsx (a question's anchor opens it).
// Pinned on What we believe, a long page with beliefs and an FAQ, from the CI snapshot.
// =============================================================================

const ROUTE = '/what-we-believe/';

test.describe('Section chip row (phones)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('sticks under the header, follows the scroll, and a tap jumps', async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'load' });
    const bar = page.locator('[data-otp-bar]');
    await expect(bar).toBeVisible();
    const chips = bar.locator('[data-otp-link]');
    expect(await chips.count()).toBeGreaterThanOrEqual(3);

    // Scroll well down: the row stays pinned near the top of the screen.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.5));
    await page.waitForTimeout(500);
    const top = await bar.evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);
    expect(top).toBeLessThan(120);
    // Some chip is now current.
    await expect(bar.locator('[aria-current="location"]')).toHaveCount(1);

    // A tap on the last chip lands its heading below the header and the row, and marks it.
    const last = chips.last();
    const id = await last.getAttribute('data-otp-link');
    await last.click();
    await page.waitForTimeout(800);
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    const heading = page.locator(`[id="${id}"]`);
    const box = await heading.evaluate((el) => el.getBoundingClientRect().top);
    const barBottom = await bar.evaluate((el) => el.getBoundingClientRect().bottom);
    expect(box).toBeGreaterThanOrEqual(barBottom - 1);
    await expect(last).toHaveAttribute('aria-current', 'location');

    // Back at the top no chip is current, and the row shows its first one again.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar.locator('[aria-current="location"]')).toHaveCount(0);
    await expect.poll(() => bar.evaluate((el) => el.scrollLeft)).toBe(0);
  });

  test('no sideways scroll at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(ROUTE, { waitUntil: 'load' });
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(over).toBe(false);
  });

  test('is not drawn on Prayer', async ({ page }) => {
    await page.goto('/prayer/', { waitUntil: 'load' });
    await expect(page.locator('[data-otp]')).toHaveCount(0);
  });
});

test.describe('Copy-link headings', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('copies the address with the anchor and says so', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only here');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(ROUTE, { waitUntil: 'load' });
    const heading = page.locator('main h2[id]:has(.hlink)').nth(1);
    const id = await heading.getAttribute('id');
    await heading.hover();
    const btn = heading.locator('.hlink');
    await expect(btn).toHaveCSS('opacity', '1');
    await btn.click();
    await expect(page.locator('[data-hlink-toast]')).toHaveText('Link copied');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toMatch(new RegExp(`${ROUTE}#${id}$`));
  });

  test('a link to a heading lands below the header and glows', async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'load' });
    const id = await page.locator('main h2[id]:has(.hlink)').nth(3).getAttribute('id');
    await page.goto(`${ROUTE}#${id}`, { waitUntil: 'load' });
    const heading = page.locator(`[id="${id}"]`);
    await expect(heading).toHaveClass(/hlink-target/);
    await page.waitForTimeout(400);
    const top = await heading.evaluate((el) => el.getBoundingClientRect().top);
    const headerBottom = await page
      .locator('.site-header')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    expect(top).toBeGreaterThanOrEqual(Math.max(0, headerBottom) - 1);
    expect(top).toBeLessThan(400);
  });

  test('a link to an FAQ question opens it', async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'load' });
    const q = page
      .locator('h3[data-heading-link][id]')
      .filter({ has: page.locator('button[aria-expanded]') });
    test.skip((await q.count()) === 0, 'no FAQ on the page');
    const id = await q.first().getAttribute('id');
    await page.goto(`${ROUTE}#${id}`, { waitUntil: 'load' });
    await expect(page.locator(`[id="${id}"] button[aria-expanded]`)).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
