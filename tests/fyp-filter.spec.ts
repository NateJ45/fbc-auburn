import { test, expect } from './fixtures';

// =============================================================================
// Find your place filter chips (FindYourPlace.astro, src/lib/fyp-filter.ts, 2026-11-09)
// =============================================================================
// The /styleguide/sections/ fixture tags its cards, so the chips are pinned there (the live
// Ministries cards are untagged until the pastor tags them, and then no chip row shows). Pinned:
// chips only for tags in use, aria-pressed, hiding and collapsing (index entries too), the live
// region, keyboard use, All resetting, no motion under reduced motion, no sideways scroll at 320px,
// and no chips without JavaScript.
// =============================================================================

const ROUTE = '/styleguide/sections/';
const fyp = (page: import('@playwright/test').Page) =>
  page.locator('[data-fyp]').filter({ has: page.locator('[data-fyp-filter]') });

test.describe('Find your place filter', () => {
  test('a chip hides the other cards, collapses empty groups, and All resets', async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'load' });
    const root = fyp(page).first();
    test.skip((await root.count()) === 0, 'no tagged Find your place block on the styleguide');
    const filter = root.locator('[data-fyp-filter]');
    await expect(filter).toBeVisible();
    // One chip per tag in use, in the fixed order, after All.
    await expect(filter.locator('[data-fyp-chip]')).toHaveText([
      'All',
      'Kids',
      'Students',
      'Adults',
      'Families',
      'Sunday',
      'Weeknight',
    ]);
    const cards = root.locator('[data-fyp-card]');
    const total = await cards.count();

    await filter.getByRole('button', { name: 'Kids' }).click();
    await expect(filter.getByRole('button', { name: 'Kids' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(filter.getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(root.locator('[data-fyp-card]:visible')).toHaveCount(1);
    await expect(root.locator('[data-fyp-status]')).toHaveText('1 ministry');
    // Only the Kids and youth group is left, and its index entry is the only one showing.
    await expect(root.locator('[data-fyp-group]:visible')).toHaveCount(1);
    await expect(root.locator('[data-fyp-group]:visible')).toHaveAttribute('id', 'kids-and-youth');
    await expect(root.locator('[data-fyp-index] li:visible')).toHaveCount(1);

    // Keyboard: Tab back to All and press Space.
    await filter.getByRole('button', { name: 'All' }).focus();
    await page.keyboard.press('Space');
    await expect(root.locator('[data-fyp-card]:visible')).toHaveCount(total);
    await expect(root.locator('[data-fyp-status]')).toHaveText(`${total} ministries`);
    await expect(root.locator('[data-fyp-index] li:visible')).toHaveCount(3);
  });

  test('no glide under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ROUTE, { waitUntil: 'load' });
    const root = fyp(page).first();
    test.skip((await root.count()) === 0, 'no tagged Find your place block on the styleguide');
    await root.locator('[data-fyp-filter]').getByRole('button', { name: 'Sunday' }).click();
    const running = await root.evaluate((el) =>
      [...el.querySelectorAll('[data-fyp-card]')].reduce((n, c) => n + c.getAnimations().length, 0),
    );
    expect(running).toBe(0);
  });

  test('the chips wrap at 320px with no sideways page scroll', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(ROUTE, { waitUntil: 'load' });
    const root = fyp(page).first();
    test.skip((await root.count()) === 0, 'no tagged Find your place block on the styleguide');
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(over).toBeLessThanOrEqual(0);
    const chipsRight = await root
      .locator('[data-fyp-chip]')
      .evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().right)));
    expect(chipsRight).toBeLessThanOrEqual(320);
  });
});

test.describe('Find your place filter without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('no chips, every card shows', async ({ page }) => {
    await page.goto(ROUTE, { waitUntil: 'load' });
    const filter = page.locator('[data-fyp-filter]').first();
    test.skip((await filter.count()) === 0, 'no tagged Find your place block on the styleguide');
    await expect(filter).toBeHidden();
    const root = fyp(page).first();
    const cards = root.locator('[data-fyp-card]');
    await expect(root.locator('[data-fyp-card]:visible')).toHaveCount(await cards.count());
  });
});

// The church at the top of a page with groups (ChurchWindows.astro, 2027-01-02): one window and one
// name for each, both of them the same link.
test.describe('the church with a window for each group', () => {
  test.use({ reducedMotion: 'reduce' });
  const church = (page: import('@playwright/test').Page) =>
    page.locator('[data-window-checks]').getByRole('navigation', { name: 'Choose a group' });
  const glass = (page: import('@playwright/test').Page, n: number) =>
    church(page)
      .locator(`.cw-win--${n} .cw-glass`)
      .evaluate((el) => getComputedStyle(el).fill);

  test('a name lights its own window, and pressing a window goes to the group', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(ROUTE, { waitUntil: 'load' });
    await church(page).scrollIntoViewIfNeeded();
    await expect(church(page).getByRole('link')).toHaveText([
      'Newcomers',
      'All together',
      'Small ones',
      'Grown up',
      'Lend a hand',
      'In hard times',
    ]);
    const lit = await glass(page, 1);
    expect(await glass(page, 3)).toBe(lit);

    await church(page).getByRole('link', { name: 'Small ones' }).focus();
    await expect.poll(() => glass(page, 1)).not.toBe(lit);
    expect(await glass(page, 3)).toBe(lit);

    // The window itself, well above its name.
    const box = (await church(page).locator('.cw-win--5').boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page).toHaveURL(/#lend-a-hand$/);
    await expect(page.locator('#lend-a-hand')).toBeInViewport();
    // Arriving at a group leaves its light on, and only its light.
    await page.mouse.move(2, 2);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await expect.poll(() => glass(page, 5)).toBe(lit);
    await expect.poll(() => glass(page, 3)).not.toBe(lit);
  });

  test('on a phone it is a picture: no names to read small, and nothing wider than the screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(ROUTE, { waitUntil: 'load' });
    await expect(page.locator('[data-window-checks] .cw svg').first()).toBeVisible();
    await expect(church(page).getByRole('link')).toHaveCount(0);
    const wide = await page
      .locator('[data-window-checks]')
      .evaluate((el) => el.scrollWidth - document.documentElement.clientWidth);
    expect(wide).toBeLessThanOrEqual(0);
  });
});
