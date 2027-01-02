// FBC Auburn only (not a canonical copy): date-led events, rows in place of card stacks, and the
// Give page's ways (UX upgrade, PR D, 2026-12-06). Heights are measured at 375px; the ceilings are
// the PR's targets with a little room, so a card stack creeping back fails here.
import { test, expect } from './fixtures';
import { settle } from './helpers';

const PHONE = { width: 375, height: 812 };

test.describe('rows instead of card stacks', () => {
  test.use({ viewport: PHONE });

  test('/ministries/: every ministry is one short row, the page stays under 7,100px', async ({
    page,
  }) => {
    await page.goto('/ministries/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const cards = page.locator('[data-fyp-card]');
    expect(await cards.count()).toBeGreaterThan(8);
    const tallestIn = (sel: string) =>
      page
        .locator(sel)
        .evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().height)));
    const [first, later] = [
      '[data-fyp-group]:first-of-type',
      '[data-fyp-group] ~ [data-fyp-group]',
    ];
    expect(await tallestIn(`${later} [data-fyp-card]`)).toBeLessThan(110);
    // The group the page leads with reads in full, each row beside its drawing (2027-01-01); the
    // rest keep one short line. "More" is for wider screens; each row still has its link.
    expect(await tallestIn(`${first} [data-fyp-card]`)).toBeLessThan(300);
    await expect(page.locator(`${first} .fyp-card__pic`).first()).toBeVisible();
    await expect(page.locator(`${later} .fyp-card__pic`).first()).toBeHidden();
    await expect(page.locator('.fyp-card__link').first()).toBeVisible();
    // 5,500px until 2026-12-12, when "Serving our neighbors" became Pastor Jacob's own text
    // (about 1,390px at 390px wide, some 530px more). 6,200px until the content-led design of the
    // same day added the Wednesday night times here and the big Sunday times in the footer.
    // The rows above are what this guards.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height).toBeLessThan(7100);
  });

  test('/pastoral-care/: the "what do you need?" panel lands on a card and opens it', async ({
    page,
  }) => {
    await page.goto('/pastoral-care/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const panel = page.locator('[data-card-chooser]');
    await expect(panel).toBeVisible();
    await expect(panel.locator('p')).toHaveText('What do you need?');
    const links = panel.locator('a');
    expect(await links.count()).toBeGreaterThanOrEqual(4);
    // Every link points at a card that exists.
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    for (const href of hrefs) expect(await page.locator(href).count()).toBe(1);
    // Choosing one opens that card's words (a phone shows them behind "More").
    await links.nth(2).click();
    const card = page.locator(hrefs[2]);
    await expect(card.locator('details')).toHaveJSProperty('open', true);
    await expect(card.locator('details .icon-card__body')).toBeVisible();
  });

  test('/christmas/: the photo cards are short rows', async ({ page }) => {
    await page.goto('/christmas/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const rows = page.locator('.pcard');
    expect(await rows.count()).toBeGreaterThan(1);
    const tallest = await rows.evaluateAll((els) =>
      Math.max(...els.map((e) => e.getBoundingClientRect().height)),
    );
    expect(tallest).toBeLessThan(200);
  });
});

test.describe('events, date first', () => {
  test.use({ viewport: PHONE });

  test('/events/: dated rows lead with a date tile, or a warm empty state names the Sunday times', async ({
    page,
  }) => {
    await page.goto('/events/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const rows = page.locator('.cb-event');
    if ((await rows.count()) > 0) {
      const first = rows.first();
      await expect(first.locator('.cb-event__month')).toBeVisible();
      await expect(first.locator('.cb-event__day')).toBeVisible();
      await expect(first.locator('.cb-event__link')).toHaveAttribute('href', /^\/contact\/\?/);
    } else {
      const empty = page.locator('.cb-empty--events');
      await expect(empty).toBeVisible();
      await expect(empty).toContainText('Nothing on the calendar right now.');
      // The times come from Church facts, never typed in the component.
      await expect(empty.locator('.cb-empty__line')).toContainText(/Sundays?/);
      await expect(empty.getByRole('link', { name: 'Plan your visit' })).toHaveAttribute(
        'href',
        '/plan-your-visit/',
      );
    }
  });
});

test.describe('give', () => {
  test('/give/: each way to give ends in one action, and none names an amount or a provider', async ({
    page,
  }) => {
    await page.goto('/give/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const cells = page.locator('.cb-board__cell');
    expect(await cells.count()).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < (await cells.count()); i++) {
      // A link, or the button that copies the address for the envelope (2027-01-02).
      expect(await cells.nth(i).locator('.cb-way__action :is(a, button)').count()).toBe(1);
    }
    expect(await page.locator('.cb-board').innerText()).not.toMatch(/\$\d/);
  });
});
