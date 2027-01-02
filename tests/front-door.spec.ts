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
