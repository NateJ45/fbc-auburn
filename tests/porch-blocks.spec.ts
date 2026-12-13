// FBC Auburn only (not a canonical copy): the "Letters from the porch" group 3 page openers on the
// /styleguide/sections/ wall (2026-12-13): Leadership (a face opens that person's note), Pastoral
// care (one answer open at a time), Events (the week strip pins a day) and Bulletin (the tri-fold's
// corners, and the order line lit on a Sunday morning). Each works by keyboard, shows everything
// without JavaScript, has no axe findings at 375 and 1280 and does not scroll sideways at 320.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Browser, Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const IMAGE = 'tests/visual/fixtures/layout-hero.jpg';
const TYPES = [
  'leaderLetterSection',
  'careChooserSection',
  'noticeboardSection',
  'bulletinFoldSection',
];

async function openWall(page: Page): Promise<void> {
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await settle(page);
}

async function noScript(browser: Browser): Promise<Page> {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  return page;
}

const block = (page: Page, type: string) => page.locator(`[data-builder-block="${type}"]`).first();

test.describe('porch page openers, group 3', () => {
  test('Leadership: a face opens its note, Esc closes it and focus goes back', async ({ page }) => {
    await openWall(page);
    const letter = block(page, 'leaderLetterSection');
    await expect(letter.locator('.ll-sign__name')).toHaveText('Jacob Wysong');
    // With script the notes wait behind their faces.
    await expect(letter.locator('[data-letter-note]').first()).toBeHidden();
    const face = letter.getByRole('button', { name: 'Read Tim’s note' });
    await face.focus();
    await page.keyboard.press('Enter');
    const panel = letter.getByRole('dialog');
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-letter-name]')).toHaveText('Brother Tim Wisecup');
    await expect(panel).toContainText('Ask Tim about Life Groups');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(face).toBeFocused();
    // The close button does the same.
    await face.click();
    await panel.getByRole('button', { name: 'Close' }).click();
    await expect(panel).toBeHidden();
    await expect(face).toBeFocused();
  });

  test('Pastoral care: one answer open at a time, the first to start', async ({ page }) => {
    await openWall(page);
    const care = block(page, 'careChooserSection');
    const rows = care.locator('[data-care-row]');
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0)).toHaveAttribute('aria-expanded', 'true');
    await expect(care.locator('[data-care-answer]').nth(0)).toBeVisible();
    await expect(care.locator('[data-care-answer]').nth(1)).toBeHidden();
    await rows.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(rows.nth(1)).toHaveAttribute('aria-expanded', 'true');
    await expect(rows.nth(0)).toHaveAttribute('aria-expanded', 'false');
    await expect(care.locator('[data-care-answer]').nth(1)).toBeVisible();
    await expect(care.locator('[data-care-answer]').nth(0)).toBeHidden();
    // The night card calls a real number.
    await expect(care.locator('.cc-night a[href^="tel:"]').first()).toBeVisible();
  });

  test('Events: the week strip shows a week and pins a day', async ({ page }) => {
    await openWall(page);
    const board = block(page, 'noticeboardSection');
    const strip = board.locator('[data-board-strip]');
    await expect(strip).toBeVisible();
    await expect(board.locator('.nb-day')).toHaveCount(7);
    await expect(board.locator('.nb-day.is-today')).toHaveCount(1);
    // Walk forward to the first week with something on, then pin that day.
    const next = board.getByRole('button', { name: 'Later week' });
    for (let i = 0; i < 6 && (await board.locator('.nb-day.has-events').count()) === 0; i++) {
      await next.click();
    }
    const day = board.locator('.nb-day.has-events').first();
    const iso = await day.getAttribute('data-day');
    await day.click();
    await expect(day).toHaveAttribute('aria-pressed', 'true');
    const pinned = board.locator(`[data-board-row][data-date="${iso}"]`).first();
    await expect(pinned).toHaveClass(/is-pinned/);
    // Every row shown sits in the strip's week.
    const week = await board
      .locator('.nb-day')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.day));
    const shown = await board
      .locator('[data-board-row]:visible')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.date));
    expect(shown.every((d) => week.includes(d))).toBe(true);
    await day.click();
    await expect(day).toHaveAttribute('aria-pressed', 'false');
  });

  test('Bulletin: one panel open at a time from 64rem, all stacked on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openWall(page);
    const fold = block(page, 'bulletinFoldSection');
    const body = (key: string) => fold.locator(`[data-fold-panel="${key}"] .bf-panel__body`);
    await expect(body('order')).toBeVisible();
    await expect(body('front')).toBeHidden();
    const toggle = fold.locator('[data-fold-toggle="front"]');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(body('front')).toBeVisible();
    await expect(body('order')).toBeHidden();
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(toggle).toBeHidden();
    for (const key of ['front', 'order', 'earlier']) await expect(body(key)).toBeVisible();
  });

  test('Bulletin: the order line happening now is lit on a Sunday morning', async ({ page }) => {
    await openWall(page);
    const minutes = await block(page, 'bulletinFoldSection')
      .locator('[data-fold-line][data-minutes]')
      .first()
      .getAttribute('data-minutes');
    expect(minutes).not.toBeNull();
    // Sunday, December 20, 2026, five minutes after that line starts (Eastern time, UTC-5).
    const at = new Date(Date.UTC(2026, 11, 20, 5, Number(minutes) + 5));
    const lit = await page.context().newPage();
    await lit.clock.install({ time: at });
    await openWall(lit);
    const now = block(lit, 'bulletinFoldSection').locator('.bf-line.is-now');
    await expect(now).toHaveCount(1);
    await expect(now.getByText('Now')).toBeVisible();
    await expect(now).toHaveAttribute('aria-current', 'time');
    // On a Tuesday nothing is lit.
    const tue = await page.context().newPage();
    await tue.clock.install({ time: new Date(Date.UTC(2026, 11, 22, 16, 0)) });
    await openWall(tue);
    await expect(block(tue, 'bulletinFoldSection').locator('.bf-line.is-now')).toHaveCount(0);
  });

  test('without JavaScript every note, answer, event and panel shows', async ({ browser }) => {
    const page = await noScript(browser);
    const letter = block(page, 'leaderLetterSection');
    await expect(letter.locator('[data-letter-open]').first()).toBeHidden();
    await expect(letter.locator('[data-letter-note]').first()).toBeVisible();
    const care = block(page, 'careChooserSection');
    await expect(care.locator('[data-care-row]').first()).toBeHidden();
    for (const a of await care.locator('[data-care-answer]').all()) await expect(a).toBeVisible();
    const board = block(page, 'noticeboardSection');
    await expect(board.locator('[data-board-strip]')).toBeHidden();
    await expect(board.locator('[data-board-row]').first()).toBeVisible();
    const fold = block(page, 'bulletinFoldSection');
    await expect(fold.locator('[data-fold-toggle]').first()).toBeHidden();
    for (const b of await fold.locator('.bf-panel__body').all()) await expect(b).toBeVisible();
    await page.context().close();
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing in the four blocks at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openWall(page);
      let axe = new AxeBuilder({ page });
      for (const t of TYPES) axe = axe.include(`[data-builder-block="${t}"]`);
      const results = await axe.analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }

  test('axe finds nothing with a note open', async ({ page }) => {
    await openWall(page);
    const letter = block(page, 'leaderLetterSection');
    await letter.getByRole('button', { name: 'Read Jacob’s note' }).click();
    await expect(letter.getByRole('dialog')).toBeVisible();
    const results = await new AxeBuilder({ page }).include('[data-letter-panel]').analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  });

  test('no horizontal scroll at 320px, the blocks included', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openWall(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const t of TYPES) {
      const wide = await block(page, t).evaluate((root) =>
        [...root.querySelectorAll('*')].some((el) => el.getBoundingClientRect().right > 321),
      );
      expect(wide, t).toBe(false);
    }
  });
});
