import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';

// =============================================================================
// The "This Sunday" status chip on Plan your visit (SundayChip.astro, 2026-12-13)
// =============================================================================
// The HTML carries the plain next-worship line (no JavaScript needed, no shift); in a real
// browser the chip refines it on the church's clock (America/New_York). Automated browsers keep
// the built line unless the address says ?chip-clock, so the first-screen and visual checks do not
// move with the real time. The clock is pinned here with page.clock. NOT PORTABLE: Auburn's page.
// =============================================================================

const ROUTE = '/plan-your-visit/';

/** Worship's start (minutes) and date from what the page carries, so no time is typed here. */
async function worship(page: import('@playwright/test').Page) {
  const raw = await page.locator('[data-sunday-chip]').getAttribute('data-targets');
  const targets = JSON.parse(raw ?? '[]') as { date: string; start: number }[];
  return targets[0];
}

// The bar a phone keeps at the foot of this page (SundayBar.astro): its longer button once ran off a
// 320px screen.
test('the phone bar fits the narrowest phone and stays one button tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(ROUTE, { waitUntil: 'load' });
  await page.evaluate(() => window.scrollTo(0, 2500));
  const bar = page.locator('[data-sundaybar]');
  await expect(bar).toBeVisible();
  const button = (await bar.locator('.sundaybar__visit').boundingBox())!;
  expect(button.x + button.width).toBeLessThanOrEqual(304);
  expect(button.height).toBeLessThanOrEqual(46);
});

test.describe('Sunday chip', () => {
  test('the built line names worship and needs no script', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
    const chip = page.locator('[data-sunday-chip]');
    await expect(chip).toBeVisible();
    await expect(chip).toContainText(/^Worship Sunday at \d{1,2}:\d{2} [ap]m/);
    await expect(chip).not.toHaveAttribute('aria-live', /.*/);
    await ctx.close();
  });

  test('a weekday says the next service; Sunday morning counts down; worship says on now', async ({
    page,
  }) => {
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
    const { date, start } = await worship(page);
    const text = page.locator('[data-sunday-chip-text]');
    const chip = page.locator('[data-sunday-chip]');
    // The church's wall clock is Eastern; build the instant from that Sunday's date and offsets for
    // the two zones in use (EDT UTC-4 and EST UTC-5), picking whichever matches the date.
    const eastern = (minutesFromMidnight: number) => {
      for (const offset of [4, 5]) {
        const d = new Date(`${date}T00:00:00Z`);
        d.setUTCMinutes(minutesFromMidnight + offset * 60);
        const wall = new Intl.DateTimeFormat('en-US', {
          timeZone: 'America/New_York',
          hour: 'numeric',
          minute: 'numeric',
          hourCycle: 'h23',
        }).format(d);
        const [h, m] = wall.split(':').map(Number);
        if (h * 60 + m === ((minutesFromMidnight % 1440) + 1440) % 1440) return d;
      }
      throw new Error('no offset matched');
    };

    // Two days before: the plain next-service line.
    await page.clock.install({ time: eastern(start - 2 * 1440) });
    await page.goto(`${ROUTE}?chip-clock`, { waitUntil: 'domcontentloaded' });
    await settle(page);
    await expect(text).toHaveText(/^Worship Sunday at /);
    await expect(chip).toHaveAttribute('data-state', 'next');

    // Two hours before worship, on Sunday.
    await page.clock.setFixedTime(eastern(start - 120));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(text).toHaveText(/^Worship today at .*, starts in 2 h$/);
    await expect(chip).toHaveAttribute('data-state', 'today');

    // During worship: on now; the Watch live link shows only when the church has somewhere to watch.
    await page.clock.setFixedTime(eastern(start + 10));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(text).toHaveText('Worship is on now');
    await expect(chip).toHaveAttribute('data-state', 'on-now');
    const live = page.locator('[data-sunday-chip-live]');
    if ((await live.count()) > 0) await expect(live).toBeVisible();

    // After it: next week's line.
    await page.clock.setFixedTime(eastern(start + 100));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(text).toHaveText(/^Worship Sunday at /);
  });

  test('fits a 320px screen with no sideways scroll and no axe violations', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
    await settle(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
    const chipBox = await page.locator('[data-sunday-chip]').boundingBox();
    expect(chipBox!.x).toBeGreaterThanOrEqual(0);
    expect(chipBox!.x + chipBox!.width).toBeLessThanOrEqual(320);
    const results = await new AxeBuilder({ page })
      .include('[data-sunday-chip]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
