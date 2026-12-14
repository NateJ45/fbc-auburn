import { test, expect, type Page } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

// =============================================================================
// The desktop menu panel (2026-12-13, after the Details reference "Plasma")
// =============================================================================
// Header.astro renders each menu group as a <details> with its links in the server HTML (repo
// rule 4). With the script the panels act as one shared card: hover opens it under the label,
// moving to another label slides it across, the keyboard opens it with Enter and walks the rows
// with the arrows, Escape closes it and puts focus back on the label. With no script the links are
// still there and a click on the label opens them.
//
// Chromium only (the default project). NOT PORTABLE: the menu is this site's.
// =============================================================================

const groups = (page: Page) => page.locator('.site-nav__group');

/** The open panel's centre and its label's centre, in page pixels. */
async function centres(page: Page, index: number) {
  return page.evaluate((i) => {
    const g = document.querySelectorAll('.site-nav__group')[i];
    const p = g.querySelector('.nav-panel')!.getBoundingClientRect();
    const s = g.querySelector('summary')!.getBoundingClientRect();
    return { panel: p.left + p.width / 2, label: s.left + s.width / 2, left: p.left };
  }, index);
}

test.describe('Desktop menu panel', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/about/');
    await expect(page.locator('.site-nav[data-enhanced]')).toHaveCount(1);
  });

  test('hover opens the panel under its label, first row highlighted', async ({ page }) => {
    const first = groups(page).first();
    await first.locator('summary').hover();
    await expect(first).toHaveAttribute('open', '');
    const panel = first.locator('.nav-panel');
    await expect(panel).toBeVisible();
    await expect(panel.locator('.nav-panel__row').first()).toHaveAttribute('data-active', '');
    // Every row has a name and a short line under it.
    const rows = panel.locator('.nav-panel__row');
    const n = await rows.count();
    expect(n).toBeGreaterThan(1);
    for (let i = 0; i < n; i++) {
      await expect(rows.nth(i).locator('b')).not.toBeEmpty();
      await expect(rows.nth(i).locator('span')).not.toBeEmpty();
    }
    // Moving the pointer onto a row moves the highlight, and the panel stays open across the gap.
    await rows.nth(1).hover();
    await expect(rows.nth(1)).toHaveAttribute('data-active', '');
    await expect(rows.first()).not.toHaveAttribute('data-active', '');
    // Leaving closes it (180ms later).
    await page.mouse.move(640, 700);
    await expect(first).not.toHaveAttribute('open', '');
  });

  test('the panel moves from one group to the next', async ({ page }) => {
    const count = await groups(page).count();
    expect(count).toBeGreaterThan(1);
    await groups(page).nth(0).locator('summary').hover();
    await page.waitForTimeout(400);
    const a = await centres(page, 0);
    await groups(page).nth(1).locator('summary').hover();
    await expect(groups(page).nth(0)).not.toHaveAttribute('open', '');
    await expect(groups(page).nth(1)).toHaveAttribute('open', '');
    // It starts where the old panel was, then slides to the new label.
    const start = await centres(page, 1);
    expect(Math.abs(start.left - a.left)).toBeLessThan(40);
    await page.waitForTimeout(400);
    const b = await centres(page, 1);
    expect(Math.abs(b.panel - b.label)).toBeLessThan(2);
    expect(b.panel).toBeGreaterThan(a.panel);
  });

  test('keyboard: Enter opens, arrows walk the rows, Escape closes to the label', async ({
    page,
  }) => {
    const first = groups(page).first();
    const summary = first.locator('summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    const rows = first.locator('.nav-panel__row');
    await page.keyboard.press('ArrowDown');
    await expect(rows.first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(rows.nth(1)).toBeFocused();
    await expect(rows.nth(1)).toHaveAttribute('data-active', '');
    await page.keyboard.press('ArrowUp');
    await expect(rows.first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(first).not.toHaveAttribute('open', '');
    await expect(summary).toBeFocused();
    // Enter again toggles it open, Enter once more shut.
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(first).not.toHaveAttribute('open', '');
  });

  test('no accessibility violations with a panel open', async ({ page }) => {
    await groups(page).first().locator('summary').hover();
    await page.waitForTimeout(400);
    const results = await new AxeBuilder({ page })
      .include('.site-header')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe('Desktop menu with no script', () => {
  test.use({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });

  test('every menu link is in the HTML and a click on the label shows them', async ({ page }) => {
    await page.goto('/about/');
    const rows = page.locator('.site-nav .nav-panel__row');
    expect(await rows.count()).toBeGreaterThan(4);
    for (const href of await rows.evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
      expect(href).toBeTruthy();
    }
    const first = groups(page).first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
    await expect(first.locator('.nav-panel__row').first()).toBeVisible();
  });
});
