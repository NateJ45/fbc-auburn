// Home's first screen on a laptop (2027-01-01). Two faults a screenshot of the whole page never
// showed: the hero's buttons stayed at opacity 0 until the visitor scrolled, and the see-through
// header kept its white words while the cream page was already under them.
import { test, expect } from './fixtures';

test.describe('the front door', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('both hero buttons show without a scroll', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    for (const button of await page.locator('.hb-actions > a').all()) {
      await expect(button).toHaveCSS('opacity', '1');
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('the header takes its own ground once the page is under it', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const header = page.locator('.site-header');
    await expect(header).toHaveAttribute('data-over-hero', '');
    // Scroll until the section that rises over the pinned hero is under the bar.
    await page.evaluate(() => {
      const next = document.querySelector('.hb-hero-wrap ~ section');
      window.scrollBy({
        top: (next?.getBoundingClientRect().top ?? 900) - 10,
        behavior: 'instant',
      });
    });
    await expect(header).not.toHaveAttribute('data-over-hero', '');
  });
});

// 2027-01-02: a line of Sunday times, hidden for months, still took its room in Home's header. It
// pushed the logo off the page's left edge, and from 1440px up the menu touched it.
for (const width of [1280, 1440, 1920]) {
  test(`the logo lines up with the page and keeps clear of the menu at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/contact/']) {
      await page.goto(path, { waitUntil: 'load' });
      const at = await page.evaluate(() => {
        const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
        const logo = [...document.querySelectorAll('.site-header__logo')]
          .map((el) => el.getBoundingClientRect())
          .find((r) => r.width > 0)!;
        const words = document.querySelector('.hb-h1')?.getBoundingClientRect().left;
        return { left: logo.left, right: logo.right, menu: box('.site-nav').left, words };
      });
      expect(at.menu - at.right, `${path}: room between the logo and the menu`).toBeGreaterThan(40);
      if (path === '/') expect(Math.abs(at.left - at.words!)).toBeLessThan(2);
    }
  });
}

test('on a phone the welcome goes in under the bar, not through the logo', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'load' });
  const ground = () =>
    page.evaluate(
      () => getComputedStyle(document.querySelector('.site-header')!, '::before').opacity,
    );
  expect(await ground()).toBe('0');
  await page.evaluate(() => window.scrollTo({ top: 420, behavior: 'instant' }));
  await expect.poll(ground).toBe('1');
});
