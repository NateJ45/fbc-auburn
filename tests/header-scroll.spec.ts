import { test, expect } from './fixtures';

// =============================================================================
// The header on scroll (UX upgrade PR B, 2026-12-06)
// =============================================================================
// The bar hides on a scroll down and comes back on a scroll up (BaseLayout.astro). Since PR B
// that includes Home on phones (Home keeps its bar from 64rem up, where its lockup swaps in and
// the Sunday walk's panels stick under it). Once scrolled the bar is frosted white
// (src/styles/auburn.css): the blur must survive the build's minifier, which keeps only the last
// of the two backdrop-filter spellings (vault gotcha), so it is read from the built page here.
// NOT PORTABLE: Auburn's own header.
// =============================================================================

const header = '.site-header';

test.describe('header on scroll', () => {
  test('phone Home: hides on a scroll down, returns on a scroll up', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'one engine is enough for the scroll logic');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/', { waitUntil: 'load' });

    await page.mouse.move(180, 400);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 300);
    await expect(page.locator(header)).toHaveAttribute('data-state', 'hidden');
    await expect(page.locator(header)).toHaveAttribute('data-scrolled', '');

    await page.mouse.wheel(0, -200);
    await expect(page.locator(header)).not.toHaveAttribute('data-state', 'hidden');
  });

  test('desktop Home keeps its bar on a scroll down', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'one engine is enough for the scroll logic');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'load' });

    await page.mouse.move(640, 400);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 300);
    await expect(page.locator(header)).toHaveAttribute('data-scrolled', '');
    await expect(page.locator(header)).not.toHaveAttribute('data-state', 'hidden');
  });

  test('the scrolled bar is frosted, and the blur sits on the header itself', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Chromium reads backdrop-filter unprefixed');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/about/', { waitUntil: 'load' });

    await page.mouse.move(640, 400);
    for (let i = 0; i < 3; i++) await page.mouse.wheel(0, 300);
    await expect(page.locator(header)).toHaveAttribute('data-scrolled', '');
    const look = await page.locator(header).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { blur: cs.backdropFilter, bg: cs.backgroundColor };
    });
    expect(look.blur).toContain('blur(14px)');
    // Translucent white, so the page shows faintly through.
    expect(look.bg).toMatch(/rgba\(255, 255, 255, 0\.9\)/);
  });
});
