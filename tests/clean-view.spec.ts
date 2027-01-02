import { test, expect } from './fixtures';

// =============================================================================
// The clean view of the pre-launch notes (ClientNotes.astro, 2026-11-09)
// =============================================================================
// While the notes layer is on, the clean view hides everything the layer adds: the yellow
// highlights and their brackets, the "[Jacob: ...]" asks, the "To confirm" tags and the photo
// request notes. Since 2026-12-06 the clean view is the DEFAULT, with no "Show notes" button, so a
// visitor to the preview sees the site and not the to-do list. A ?notes=1 link opens the notes; the
// panel's "See it as a visitor would" (or ?clean=1) chooses the clean view on purpose and brings
// "Show notes" back. The choice follows the visitor from page to page. Also pinned: with the notes
// showing, Home's welcome and its first button sit in a laptop's first screen.
//
// The layer goes at launch (CLIENT_NOTES_ON), and these tests skip themselves then.
// NOT PORTABLE: Auburn's own fork of the notes layer.
// =============================================================================

const layerOn = async (page: import('@playwright/test').Page) =>
  (await page.locator('details.fj').count()) > 0;

const nothingMarked = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const seen = (el: Element) => el.getClientRects().length > 0;
    return {
      marks: [
        ...document.querySelectorAll(
          '.fj-edge, .fj-mark--ask, .shot__note, .shot--tag, .shot__example, .shot__body, [data-not-confirmed], [data-unconfirmed]',
        ),
      ].filter(seen).length,
      brackets: /\[(Placeholder|Jacob):/.test(document.querySelector('main')?.innerText ?? ''),
    };
  });

test.describe('clean view', () => {
  test('a first visit sees the clean site, with no notes and no Show notes button', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'load' });
    test.skip(!(await layerOn(page)), 'The notes layer is off (launched).');

    await expect(page.locator('html')).toHaveAttribute('data-clean-view', '');
    await expect(page.locator('html')).toHaveAttribute('data-clean-default', '');
    await expect(page.locator('details.fj')).toBeHidden();
    await expect(page.locator('.fj-back')).toBeHidden();
    expect(await nothingMarked(page)).toEqual({ marks: 0, brackets: false });
  });

  // 2027-01-01: a stock photo (a stranger, somebody else's classroom) or a "Photo needed" box never
  // stands in for this church in front of a visitor. The slot draws a brick drawing instead.
  test('a visitor sees a brick drawing where a photo is missing, never the stock example', async ({
    page,
  }) => {
    await page.goto('/ministries/', { waitUntil: 'load' });
    test.skip(!(await layerOn(page)), 'The notes layer is off (launched).');
    expect(await nothingMarked(page)).toEqual({ marks: 0, brackets: false });
    await expect(page.locator('.fyp-card__pic .stone-icon').first()).toBeVisible();
    await page.goto('/ministries/?notes=1', { waitUntil: 'load' });
    await expect(page.locator('.shot').first()).toBeVisible();
  });

  // Published pages hold no bracketed note (src/lib/unfinished.ts), so the highlighter is fetched only
  // if one turns up. This one turns up after the page has loaded, as an island's words would.
  test('a bracketed note that turns up is drawn as a note, and a visitor never sees it', async ({
    page,
  }) => {
    await page.goto('/privacy/?notes=1', { waitUntil: 'load' });
    test.skip(!(await layerOn(page)), 'The notes layer is off (launched).');
    const words = page.locator('main p:not(.hb-label)').first();
    await words.evaluate((p) => {
      p.textContent = 'Doors open at nine [Jacob: is that right?][Placeholder: and coffee is on].';
    });
    await expect(words.locator('.fj-mark--ask')).toBeVisible();
    await expect(words.locator('.fj-edge').first()).toBeVisible();
    await page.locator('details.fj summary').click();
    await page.locator('[data-clean-view="on"]').click();
    await expect(words).toHaveText('Doors open at nine and coffee is on.', { useInnerText: true });
    expect(await nothingMarked(page)).toEqual({ marks: 0, brackets: false });
  });

  test('a ?notes=1 link opens the notes, and they follow to the next page', async ({ page }) => {
    await page.goto('/?notes=1', { waitUntil: 'load' });
    test.skip(!(await layerOn(page)), 'The notes layer is off (launched).');

    await expect(page.locator('html')).not.toHaveAttribute('data-clean-view', '');
    await expect(page.locator('details.fj')).toBeVisible();

    await page.goto('/about/', { waitUntil: 'load' });
    await expect(page.locator('html')).not.toHaveAttribute('data-clean-view', '');
    await expect(page.locator('details.fj')).toBeVisible();
  });

  test('choosing the clean view brings Show notes, which restores the notes', async ({ page }) => {
    await page.goto('/?notes=1', { waitUntil: 'load' });
    test.skip(!(await layerOn(page)), 'The notes layer is off (launched).');

    await page.locator('.fj__pill').click();
    await page.locator('.fj__clean-btn').click();
    await expect(page.locator('html')).toHaveAttribute('data-clean-view', '');
    await expect(page.locator('html')).not.toHaveAttribute('data-clean-default', '');
    await expect(page.locator('.fj-back')).toBeVisible();
    expect(await nothingMarked(page)).toEqual({ marks: 0, brackets: false });

    await page.goto('/about/', { waitUntil: 'load' });
    await expect(page.locator('.fj-back')).toBeVisible();
    await page.locator('.fj-back').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-clean-view', '');
    await expect(page.locator('details.fj')).toBeVisible();
  });

  test('with the notes showing, the welcome and its button fit a laptop screen', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?notes=1', { waitUntil: 'load' });
    test.skip(!(await layerOn(page)), 'The notes layer is off (launched).');

    const heading = await page.locator('.hb-hero h1').boundingBox();
    const button = await page.locator('.hb-hero__copy a').first().boundingBox();
    expect(heading && heading.y + heading.height).toBeLessThanOrEqual(800);
    // The button starts on the first screen (its foot has about 15px to spare with the site's own
    // fonts, which a runner's fallback fonts could use up, so the top is what is pinned).
    expect(button && button.y).toBeLessThan(800);
  });

  test('while the Live now strip shows, the welcome button still starts on a laptop screen', async ({
    page,
  }) => {
    // The strip only shows during Sunday worship, so this test reveals it itself; before the
    // hero gave its height back, every Sunday-morning run failed the test above (2026-12-06).
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?notes=1', { waitUntil: 'load' });
    const banner = page.locator('.live-banner');
    test.skip((await banner.count()) === 0, 'No live stream link in Church facts.');
    await banner.evaluate((el) => el.removeAttribute('hidden'));
    await expect(banner).toBeVisible();
    const button = await page.locator('.hb-hero__copy a').first().boundingBox();
    expect(button && button.y).toBeLessThan(800);
  });
});
