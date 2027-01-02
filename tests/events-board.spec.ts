// FBC Auburn only (not a canonical copy): the Events noticeboard's date column, its List / Month
// control and the quick panel its rows open (2026-12-14), on the /styleguide/sections/ wall (whose
// noticeboard borrows the local fixture's events when the dataset has none). Every day the church
// meets is marked and gives its times (2027-01-01). Keyboard, Back, no script, axe, and no sideways
// scroll at 320, 375 and 1280.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Browser, Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const IMAGE = 'tests/visual/fixtures/layout-hero.jpg';
const board = (page: Page) => page.locator('[data-builder-block="noticeboardSection"]').first();

async function openWall(page: Page, errors: string[] = []): Promise<void> {
  // The listener goes on before navigation, so an error during load is caught.
  // The wall's own sandboxed preview frames cannot read localStorage; that is the wall, not the block.
  page.on('pageerror', (e) => {
    if (!/sandboxed/.test(e.message)) errors.push(e.message);
  });
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await settle(page);
}

async function toMonth(page: Page): Promise<void> {
  const month = board(page).getByRole('button', { name: 'Month', exact: true });
  await month.focus();
  await page.keyboard.press('Enter');
  await expect(month).toHaveAttribute('aria-pressed', 'true');
}

/** The month opens on the next day the church meets; this presses a day with an event on it. */
async function toMonthEvent(page: Page): Promise<void> {
  await toMonth(page);
  const b = board(page);
  for (let i = 0; i < 2 && (await b.locator('.nb-cell.has-events').count()) === 0; i++) {
    await b.getByRole('button', { name: 'Later month' }).click();
  }
  await b.locator('.nb-cell.has-events').first().click();
}

test.describe('Events noticeboard: date column, month view, quick panel', () => {
  test('each row leads with weekday, big day number and month, then its times', async ({
    page,
  }) => {
    await openWall(page);
    const weekly = board(page).locator('.nb-row--weekly:visible').first();
    const event = board(page).locator('.nb-row:not(.nb-row--weekly)').first();
    for (const row of [weekly, event]) {
      await expect(row.locator('.nb-row__wd')).toHaveText(/^[A-Z][a-z]{2}$/);
      await expect(row.locator('.nb-row__day')).toHaveText(/^\d{1,2}$/);
      await expect(row.locator('.nb-row__mo')).toHaveText(/^[A-Z][a-z]{2}$/);
      await expect(row.locator('.nb-row__title')).not.toBeEmpty();
      await expect(row.locator('.nb-row__where')).not.toBeEmpty();
    }
    await expect(weekly.locator('.nb-slot__time').first()).toHaveText(/\d:\d\d [ap]m/);
    await expect(event.locator('.nb-row__time')).not.toBeEmpty();
  });

  // Until 2027-01-01 only the events were marked, and the month read as a church with no Sunday.
  test('the month marks every day the church meets, and a press gives its times', async ({
    page,
  }) => {
    await openWall(page);
    const b = board(page);
    const weekdayOf = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
    const meets = new Set(
      (
        await b
          .locator('.nb-row--weekly')
          .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.date ?? ''))
      ).map(weekdayOf),
    );
    expect(meets.has(0)).toBe(true);
    await toMonth(page);
    await b.getByRole('button', { name: 'Later month' }).click();
    const cells = await b.locator('.nb-cell').evaluateAll((els) =>
      els.map((el) => ({
        day: (el as HTMLElement).dataset.day ?? '',
        weekly: el.classList.contains('has-weekly'),
        open: !(el as HTMLButtonElement).disabled,
      })),
    );
    const due = cells.filter((c) => meets.has(weekdayOf(c.day)));
    expect(due.length).toBeGreaterThan(3);
    expect(due.filter((c) => !c.weekly || !c.open)).toEqual([]);
    const sunday = due.filter((c) => weekdayOf(c.day) === 0).pop()!;
    const cell = b.locator(`.nb-cell[data-day="${sunday.day}"]`);
    await expect(cell).toContainText(/every week at \d/);
    await cell.click();
    await expect(b.locator('[data-month-day]')).toHaveText(/^Sunday, /);
    const row = b.locator('.nb-row--weekly:visible');
    await expect(row).toHaveCount(1);
    await expect(row.locator('.nb-row__title')).toHaveText('Every Sunday');
    await expect(row.locator('.nb-slot__time').first()).toBeVisible();
  });

  test('an event is added on its own; the buttons under the board say "the whole calendar"', async ({
    page,
  }) => {
    await openWall(page);
    const b = board(page);
    const add = b.locator('.nb-row [data-add-event]').first();
    const date = await add.evaluate(
      (el) => (el.closest('[data-board-row]') as HTMLElement).dataset.date,
    );
    for (let i = 0; i < 6 && !(await add.isVisible()); i++) {
      await b.getByRole('button', { name: 'Later week' }).click();
    }
    await expect(add, `the event on ${date}`).toBeVisible();
    await expect(add.getByRole('link')).toHaveCount(0);
    await add.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(add.getByRole('link', { name: 'Apple Calendar or Outlook' })).toHaveAttribute(
      'href',
      /^\/events\/[^/]+\.ics$/,
    );
    const google = await add.getByRole('link', { name: /Google Calendar/ }).getAttribute('href');
    expect(google).toContain('action=TEMPLATE');
    // The link it keeps is on the address the visitor is on, not the build's.
    expect(new URL(google!).searchParams.get('details')).toContain(new URL(page.url()).host);
    await expect(b.getByText('The whole church calendar')).toBeVisible();
    await expect(
      b.getByRole('group', { name: 'Follow the whole church calendar' }).getByRole('link'),
    ).toHaveCount(3);
  });

  test('the List / Month control works by keyboard, and a pressed day shows its events', async ({
    page,
  }) => {
    const errors: string[] = [];
    await openWall(page, errors);
    const b = board(page);
    const list = b.getByRole('button', { name: 'List', exact: true });
    await expect(list).toHaveAttribute('aria-pressed', 'true');
    await expect(b.locator('[data-board-strip]')).toBeVisible();
    await expect(b.locator('[data-board-month]')).toBeHidden();
    await toMonth(page);
    await expect(b.locator('[data-board-month]')).toBeVisible();
    await expect(b.locator('[data-board-strip]')).toBeHidden();
    // The grid lists seven weekday heads; the day it lands on shows only its own rows.
    await expect(b.locator('.nb-grid__table th')).toHaveCount(7);
    const pressed = b.locator('.nb-cell[aria-pressed="true"]');
    await expect(pressed).toHaveCount(1);
    const iso = await pressed.getAttribute('data-day');
    const shown = await b
      .locator('[data-board-row]:visible')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.date));
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.every((d) => d === iso)).toBe(true);
    // Another day with something on: the keyboard stays on it, and the rows follow.
    const other = b.locator(`.nb-cell.has-events:not([data-day="${iso}"])`).first();
    if (await other.count()) {
      const otherIso = await other.getAttribute('data-day');
      await other.focus();
      await page.keyboard.press('Enter');
      await expect(b.locator(`.nb-cell[data-day="${otherIso}"]`)).toBeFocused();
      await expect(b.locator(`[data-board-row][data-date="${otherIso}"]`).first()).toBeVisible();
      await expect(b.locator(`[data-board-row][data-date="${iso}"]`).first()).toBeHidden();
    }
    // A day with nothing on cannot be pressed.
    await expect(b.locator('.nb-cell:not(.has-events):not(.has-weekly)').first()).toBeDisabled();
    // Back to the list.
    await list.focus();
    await page.keyboard.press('Space');
    await expect(b.locator('[data-board-strip]')).toBeVisible();
    await expect(b.locator('[data-board-month]')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('the month steps forward and back and stops at the ends', async ({ page }) => {
    await openWall(page);
    const b = board(page);
    await toMonth(page);
    const prev = b.getByRole('button', { name: 'Earlier month' });
    const next = b.getByRole('button', { name: 'Later month' });
    await expect(prev).toBeDisabled();
    const first = await b.locator('[data-month-label]').textContent();
    if (await next.isEnabled()) {
      await next.click();
      await expect(b.locator('[data-month-label]')).not.toHaveText(first ?? '');
      await expect(prev).toBeEnabled();
      await prev.click();
      await expect(b.locator('[data-month-label]')).toHaveText(first ?? '');
    }
  });

  test('a row opens the quick panel, Back closes it, a modified click does not', async ({
    page,
  }) => {
    const errors: string[] = [];
    await openWall(page, errors);
    const link = board(page).locator('.nb-row__link[data-porch-open]:visible').first();
    await expect(link).toHaveAttribute('href', /^\/events\/.+\/$/);
    await link.click();
    const dialog = page.locator('dialog.porch-modal[open]');
    await expect(dialog).toHaveCount(1);
    await expect(dialog.locator('.pm-event')).toBeVisible();
    expect(page.url()).toMatch(/[?&]open=event-/);
    await page.goBack();
    await expect(dialog).toHaveCount(0);
    expect(page.url()).not.toMatch(/open=event-/);
    // The same row opens from the month view too.
    await toMonthEvent(page);
    await board(page).locator('.nb-row__link[data-porch-open]:visible').first().click();
    await expect(dialog).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    // Ctrl-click leaves the browser to open the page.
    const [popup] = await Promise.all([
      page.context().waitForEvent('page'),
      board(page)
        .locator('.nb-row__link[data-porch-open]:visible')
        .first()
        .click({
          modifiers: ['Control'],
        }),
    ]);
    expect(popup.url()).toMatch(/\/events\//);
    await popup.close();
    expect(errors).toEqual([]);
  });

  test('without JavaScript the control hides and every week of rows shows', async ({
    browser,
  }: {
    browser: Browser;
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.route('**/cdn.sanity.io/**', (r) =>
      r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
    );
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    await expect(board(page).locator('[data-board-view]')).toBeHidden();
    await expect(board(page).locator('[data-board-month]')).toBeHidden();
    await expect(board(page).locator('[data-board-row]').first()).toBeVisible();
    await expect(board(page).locator('.nb-row__link').first()).toHaveAttribute(
      'href',
      /\/events\//,
    );
    // Each weekly gathering once, not six weeks of them.
    const titles = await board(page)
      .locator('.nb-row--weekly:visible .nb-row__title')
      .allTextContents();
    expect(titles.length).toBeGreaterThan(0);
    expect(new Set(titles).size).toBe(titles.length);
    await context.close();
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing in the board at ${width}px, list, month and panel`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openWall(page);
      const scan = async () => {
        const r = await new AxeBuilder({ page })
          .include('[data-builder-block="noticeboardSection"]')
          .analyze();
        return r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
      };
      expect(await scan()).toEqual([]);
      await toMonth(page);
      expect(await scan()).toEqual([]);
      await toMonthEvent(page);
      expect(await scan()).toEqual([]);
      await board(page).locator('.nb-row__link[data-porch-open]:visible').first().click();
      const r = await new AxeBuilder({ page }).include('dialog.porch-modal[open]').analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }

  for (const width of [320, 375, 1280]) {
    test(`no sideways scroll at ${width}px in list or month view`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openWall(page);
      const over = () =>
        page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(await over()).toBeLessThanOrEqual(0);
      await toMonth(page);
      expect(await over()).toBeLessThanOrEqual(0);
      const wide = await board(page).evaluate((root) =>
        [...root.querySelectorAll('*')].some(
          (el) => el.getBoundingClientRect().right > window.innerWidth + 1,
        ),
      );
      expect(wide).toBe(false);
    });
  }
});
