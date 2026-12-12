// FBC Auburn only (not a canonical copy): the planner's step-by-step flow and the Next steps rows
// (UX upgrade, PR C, 2026-12-06). The planner draws rows for the chosen party, a summary and one
// hand-off button. Since 2026-12-12 no page carries it (Home and Plan your visit tell the morning
// once, in This week and Walk in with us), so it is tested on the styleguide; the hand-off link carries
// `?party=` to the RSVP section, which echoes it; and on a phone Next steps' rows hold their words
// behind a disclosure. The height ceilings are the PR's targets, with a little room.
import { test, expect } from './fixtures';
import { settle } from './helpers';

const PHONE = { width: 375, height: 812 };

async function plannerHeight(page: import('@playwright/test').Page): Promise<number> {
  return page.evaluate(
    () =>
      document.querySelector<HTMLElement>('[data-planner]')?.getBoundingClientRect().height ?? 0,
  );
}

test.describe('planner steps', () => {
  test.use({ viewport: PHONE });

  test('The planner: chips filter the rows, the summary and the hand-off link follow', async ({
    page,
  }) => {
    await page.goto('/styleguide/sections/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const root = page.locator('[data-planner]');
    await expect(root.locator('[data-planner-chips]')).toBeVisible();
    const coming = root.locator('[data-planner-coming]');
    await expect(coming).toHaveText(/Tell us you are coming/);
    // Default party: grown-ups and kids. The nursery and teen rows are hidden.
    await expect(coming).toHaveAttribute('href', '/plan-your-visit/?party=grownups,kids#coming');
    await expect(root.locator('[data-planner-row="baby"]')).toBeHidden();
    await expect(root.locator('[data-planner-row="kids"]').first()).toBeVisible();
    const before = await root.locator('[data-planner-summary]').innerText();
    await root.locator('[data-planner-chip="baby"]').click();
    await expect(root.locator('[data-planner-row="baby"]')).toBeVisible();
    await expect(coming).toHaveAttribute(
      'href',
      '/plan-your-visit/?party=grownups,baby,kids#coming',
    );
    expect(await root.locator('[data-planner-summary]').innerText()).not.toBe(before);
    // Kids off: back to grown-ups and a baby.
    await root.locator('[data-planner-chip="kids"]').click();
    await expect(root.locator('[data-planner-row="kids"]').first()).toBeHidden();
    await expect(coming).toHaveAttribute('href', '/plan-your-visit/?party=grownups,baby#coming');
  });

  test('The planner: a note opens behind a disclosure on a phone', async ({ page }) => {
    await page.goto('/styleguide/sections/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const more = page.locator('[data-planner] .planner__more').first();
    await expect(more.locator('p')).toBeHidden();
    await more.locator('summary').click();
    await expect(more.locator('p')).toBeVisible();
  });

  test('the planner stays short on a phone, and neither Home nor Plan your visit carries one', async ({
    page,
  }) => {
    await page.goto('/styleguide/sections/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    expect(await plannerHeight(page)).toBeGreaterThan(0);
    expect(await plannerHeight(page)).toBeLessThan(900);
    // Plan your visit folded the planner into Walk in with us on 2026-12-12: one timeline, with
    // Life Groups as an optional step.
    await page.goto('/plan-your-visit/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    await expect(page.locator('[data-planner]')).toHaveCount(0);
    await expect(page.getByText('Life Groups, if you would like')).toBeVisible();
    // Home lost its compact planner the same day: the hero and the This week band already give
    // Sunday's two times.
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    await expect(page.locator('[data-planner]')).toHaveCount(0);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(total).toBeLessThan(9000);
  });
});

test.describe('RSVP hand-off', () => {
  test('?party= is echoed in the Tell us you are coming section; no param, no line', async ({
    page,
  }) => {
    await page.goto('/plan-your-visit/?party=grownups,baby#coming', {
      waitUntil: 'domcontentloaded',
    });
    await settle(page);
    const echo = page.locator('[data-rsvp-party]');
    await expect(echo).toBeVisible();
    await expect(echo).toHaveText('You told us: grown-ups, a toddler');

    await page.goto('/plan-your-visit/?party=<b>x</b>', { waitUntil: 'domcontentloaded' });
    await settle(page);
    await expect(page.locator('[data-rsvp-party]')).toBeHidden();

    await page.goto('/plan-your-visit/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    await expect(page.locator('[data-rsvp-party]')).toBeHidden();
  });
});

test.describe('Next steps rows', () => {
  test('on a phone the rows keep their words behind a disclosure and the section is short', async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/next-steps/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const rail = page.locator('.steps-rail');
    const first = rail.locator('.rail__step').first();
    await expect(first.locator('.rail__text')).toBeHidden();
    await expect(first.locator('.rail__more-text')).toBeHidden();
    await first.locator('.rail__more summary').click();
    await expect(first.locator('.rail__more-text')).toBeVisible();
    // The action stays visible without opening anything.
    await expect(rail.locator('.rail__link').first()).toBeVisible();
    const h = await rail.evaluate((el) => el.getBoundingClientRect().height);
    expect(h).toBeLessThan(1400);
  });

  test('on a desktop the words show open and the disclosure is gone', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/next-steps/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const first = page.locator('.steps-rail .rail__step').first();
    await expect(first.locator('.rail__text')).toBeVisible();
    await expect(first.locator('.rail__more')).toBeHidden();
  });
});
