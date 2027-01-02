// FBC Auburn only (not a canonical copy): the Events calendar (drawn again 2027-01-02) on the
// /styleguide/sections/ wall, whose noticeboard borrows the local fixture's events when the dataset
// has none. The week is a wall with a brick for each day; the month marks every day the church meets
// and a press gives its times; what comes after is a list by month; an event opens the quick panel.
// Keyboard, Back, no script, axe, and no sideways scroll at 320, 375 and 1280.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Browser, Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const IMAGE = 'tests/visual/fixtures/layout-hero.jpg';
const board = (page: Page) => page.locator('[data-builder-block="noticeboardSection"]').first();
const button = (page: Page, name: string) => board(page).getByRole('button', { name, exact: true });
/** The days of the wall that show, in order: '2027-01-03'. */
const shownDays = (page: Page) =>
  board(page)
    .locator('[data-board-day]:visible')
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.boardDay ?? ''));
const weekdayOf = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();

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
  await button(page, 'Month').focus();
  await page.keyboard.press('Enter');
  await expect(button(page, 'Month')).toHaveAttribute('aria-pressed', 'true');
}

/** The month opens on the next day the church meets; this presses a day with an event on it. */
async function toMonthEvent(page: Page): Promise<void> {
  await toMonth(page);
  const b = board(page);
  for (let i = 0; i < 2 && (await b.locator('.nb-cell.has-events').count()) === 0; i++) {
    await button(page, 'Later month').click();
  }
  await b.locator('.nb-cell.has-events').first().click();
}

/** Steps to the first week with one of the fixture's events in it, and returns that event's link. */
async function toEvent(page: Page) {
  const link = board(page).locator('.wk-name__link[data-porch-open]:visible');
  for (let i = 0; i < 6 && (await board(page).locator('.wk').locator(link).count()) === 0; i++) {
    await button(page, 'Later week').click();
  }
  return board(page).locator('.wk .wk-name__link[data-porch-open]:visible').first();
}

test.describe('Events: the week, the month, what is coming up, the quick panel', () => {
  test('the week has a brick for each of seven days, today first, with its times and a drawing', async ({
    page,
  }) => {
    await openWall(page);
    const b = board(page);
    const days = await shownDays(page);
    expect(days).toHaveLength(7);
    await expect(b.locator('[data-board-label]')).toHaveText('Next seven days');
    await expect(b.locator('[data-board-day]:visible').first()).toContainText('Today');
    // The church meets on a Sunday, and the wall says so once, in its place in the week.
    const sunday = b.locator(`[data-board-day="${days.find((d) => weekdayOf(d) === 0)}"]`);
    await expect(sunday.getByRole('heading', { name: 'Every Sunday' })).toHaveCount(1);
    await expect(sunday.locator('.wk-slot__time').first()).toHaveText(/\d:\d\d [ap]m/);
    await expect(sunday.locator('img')).not.toHaveCount(0);
    await expect(sunday.getByRole('link', { name: 'Plan your visit' })).toHaveAttribute(
      'href',
      '/plan-your-visit/',
    );
    // A screen reader hears the whole date; a day with nothing on is no heading.
    await expect(sunday.getByRole('heading').first()).toContainText(/Sunday, [A-Z][a-z]+ \d/);
    const quiet = b.locator('[data-board-day]:visible:not(.is-on)').first();
    await expect(quiet).toContainText(/: nothing on/);
    await expect(quiet.getByRole('heading')).toHaveCount(0);
  });

  test('the arrows step a week at a time and stop at the ends', async ({ page }) => {
    await openWall(page);
    const first = await shownDays(page);
    await expect(button(page, 'Earlier week')).toBeDisabled();
    for (let i = 0; i < 5; i++) await button(page, 'Later week').click();
    await expect(button(page, 'Later week')).toBeDisabled();
    // The button that was pressed went out, so the keyboard is on the other one.
    await expect(button(page, 'Earlier week')).toBeFocused();
    const last = await shownDays(page);
    expect(last).toHaveLength(7);
    expect(last[0] > first[6]).toBe(true);
    for (let i = 0; i < 5; i++) await button(page, 'Earlier week').click();
    expect(await shownDays(page)).toEqual(first);
  });

  test('what comes after the week is listed by month, each event once', async ({ page }) => {
    await openWall(page);
    const b = board(page);
    const rows = b.locator('.cu-row');
    expect(await rows.count()).toBeGreaterThan(0);
    await expect(b.locator('.cu-month__name').first()).toHaveText(/^[A-Z][a-z]+( \d{4})?$/);
    const titles = await rows.locator('.wk-name').allTextContents();
    expect(new Set(titles).size).toBe(titles.length);
    const monthly = rows.filter({ hasText: 'Ladies Bible study' });
    await expect(monthly).toContainText('First Tuesday of every month');
    await expect(monthly.locator('img')).toHaveCount(1);
  });

  // Until 2027-01-01 only the events were marked, and the month read as a church with no Sunday.
  test('the month marks every day the church meets, and a press gives its times', async ({
    page,
  }) => {
    await openWall(page);
    const b = board(page);
    const meets = new Set(
      (
        await b
          .locator('[data-board-day][data-weekly]')
          .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.boardDay ?? ''))
      ).map(weekdayOf),
    );
    expect(meets.has(0)).toBe(true);
    await toMonth(page);
    await button(page, 'Later month').click();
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
    // The same day of the wall, on a sheet of its own.
    expect(await shownDays(page)).toEqual([sunday.day]);
    const day = b.locator(`[data-board-day="${sunday.day}"]`);
    await expect(day.getByRole('heading', { name: 'Every Sunday' })).toBeVisible();
    await expect(day.locator('.wk-slot__time').first()).toBeVisible();
  });

  test('an event is added on its own; the buttons under the list say "the whole calendar"', async ({
    page,
  }) => {
    await openWall(page);
    const b = board(page);
    await toEvent(page);
    const add = b.locator('.wk [data-add-event]:visible').first();
    await expect(add).toBeVisible();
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

  test('a weekly day is added to a calendar in one file', async ({ page }) => {
    await openWall(page);
    const files = await board(page)
      .getByRole('link', { name: /^Add every [A-Z][a-z]+day to my calendar$/ })
      .evaluateAll((els) => [...new Set(els.map((a) => a.getAttribute('href') ?? ''))]);
    test.skip(files.length === 0, 'no service time is confirmed in this content');
    for (const href of files) {
      const body = await (await page.request.get(href)).text();
      expect(body, href).toContain('BEGIN:VCALENDAR');
      expect(body, href).toContain('RRULE:FREQ=WEEKLY');
    }
  });

  test('the Week and Month buttons work by keyboard, and a pressed day shows what is on', async ({
    page,
  }) => {
    const errors: string[] = [];
    await openWall(page, errors);
    const b = board(page);
    await expect(button(page, 'Week')).toHaveAttribute('aria-pressed', 'true');
    await expect(b.locator('[data-board-month]')).toBeHidden();
    await toMonth(page);
    await expect(b.locator('[data-board-month]')).toBeVisible();
    await expect(b.locator('.nb-grid__table th')).toHaveCount(7);
    const pressed = b.locator('.nb-cell[aria-pressed="true"]');
    await expect(pressed).toHaveCount(1);
    const iso = (await pressed.getAttribute('data-day')) ?? '';
    expect(await shownDays(page)).toEqual([iso]);
    // Another day with something on: the keyboard stays on it, and the day follows.
    const other = b.locator(`.nb-cell:enabled:not([data-day="${iso}"])`).first();
    const otherIso = (await other.getAttribute('data-day')) ?? '';
    await other.focus();
    await page.keyboard.press('Enter');
    await expect(b.locator(`.nb-cell[data-day="${otherIso}"]`)).toBeFocused();
    expect(await shownDays(page)).toEqual([otherIso]);
    // A day with nothing on cannot be pressed.
    await expect(b.locator('.nb-cell:not(.has-events):not(.has-weekly)').first()).toBeDisabled();
    // Back to the week.
    await button(page, 'Week').focus();
    await page.keyboard.press('Space');
    expect(await shownDays(page)).toHaveLength(7);
    await expect(b.locator('[data-board-month]')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('the month steps forward and back and stops at the ends', async ({ page }) => {
    await openWall(page);
    const label = board(page).locator('[data-board-label]');
    await toMonth(page);
    await expect(button(page, 'Earlier month')).toBeDisabled();
    const first = (await label.textContent()) ?? '';
    await button(page, 'Later month').click();
    await expect(label).not.toHaveText(first);
    await button(page, 'Earlier month').click();
    await expect(label).toHaveText(first);
  });

  test('an event opens the quick panel, Back closes it, a modified click does not', async ({
    page,
  }) => {
    const errors: string[] = [];
    await openWall(page, errors);
    const dialog = page.locator('dialog.porch-modal[open]');
    const link = await toEvent(page);
    await expect(link).toHaveAttribute('href', /^\/events\/.+\/$/);
    await link.click();
    await expect(dialog).toHaveCount(1);
    await expect(dialog.locator('.pm-event')).toBeVisible();
    expect(page.url()).toMatch(/[?&]open=event-/);
    await page.goBack();
    await expect(dialog).toHaveCount(0);
    expect(page.url()).not.toMatch(/open=event-/);
    // The same event opens from the month, and one further on from the list under it.
    await toMonthEvent(page);
    for (const where of ['.wk', '.cu']) {
      await board(page).locator(`${where} .wk-name__link[data-porch-open]:visible`).first().click();
      await expect(dialog).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
    }
    // Ctrl-click leaves the browser to open the page.
    const [popup] = await Promise.all([
      page.context().waitForEvent('page'),
      board(page)
        .locator('.wk .wk-name__link[data-porch-open]:visible')
        .first()
        .click({ modifiers: ['Control'] }),
    ]);
    expect(popup.url()).toMatch(/\/events\//);
    await popup.close();
    expect(errors).toEqual([]);
  });

  test('without JavaScript the week shows, the buttons do not, and every link works', async ({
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
    const b = board(page);
    await expect(b.locator('[data-board-view]')).toBeHidden();
    await expect(b.locator('[data-board-next]')).toBeHidden();
    await expect(b.locator('[data-board-month]')).toBeHidden();
    await expect(b.locator('[data-board-day]:visible')).toHaveCount(7);
    await expect(b.getByRole('heading', { name: 'Every Sunday' })).toHaveCount(1);
    await expect(b.locator('.cu .wk-name__link').first()).toHaveAttribute('href', /^\/events\//);
    await context.close();
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing at ${width}px in the week, the month and the panel`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openWall(page);
      const scan = async (where: string) => {
        const r = await new AxeBuilder({ page }).include(where).analyze();
        return r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
      };
      const all = '[data-builder-block="noticeboardSection"]';
      expect(await scan(all)).toEqual([]);
      await toMonthEvent(page);
      expect(await scan(all)).toEqual([]);
      await board(page).locator('.wk .wk-name__link[data-porch-open]:visible').first().click();
      expect(await scan('dialog.porch-modal[open]')).toEqual([]);
    });
  }

  for (const width of [320, 375, 1280]) {
    test(`no sideways scroll at ${width}px in the week or the month`, async ({ page }) => {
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

// The content the checks use has no events, so no event page is built for them: the day it shows
// (EventDay.astro) stands on the wall four times over instead.
test.describe('An event on its own page: its day', () => {
  const day = (page: Page, title: string) =>
    page.locator('[data-event-days]').getByRole('region', { name: title });

  test('one date has its drawing, its brick, the time, the place and what to do', async ({
    page,
  }) => {
    await openWall(page);
    const one = day(page, 'Church supper');
    await expect(one.getByRole('heading', { level: 2 })).toHaveText(
      /^[A-Z][a-z]+day, [A-Z][a-z]+ \d{1,2}$/,
    );
    await expect(one.locator('img')).toHaveCount(1);
    await expect(one.locator('.evp-time')).toHaveText(/^\d{1,2}:\d\d to \d{1,2}:\d\d [ap]m$/);
    await expect(one.getByText('The shelter at the park')).toBeVisible();
    await expect(one.getByRole('link', { name: 'Sign up' })).toBeVisible();
    await expect(one.getByRole('link', { name: /^Directions/ })).toHaveAttribute('href', /shelter/);
    await one.locator('[data-add-event] summary').focus();
    await page.keyboard.press('Enter');
    await expect(one.getByRole('link', { name: 'Apple Calendar or Outlook' })).toHaveAttribute(
      'href',
      '/events/church-supper.ics',
    );
  });

  test('a repeating event lists the dates after the next one', async ({ page }) => {
    await openWall(page);
    const monthly = day(page, 'Ladies Bible study');
    const later = monthly.getByRole('list', { name: 'And after that' }).getByRole('listitem');
    await expect(later).toHaveCount(5);
    await expect(later.first()).toHaveText(/^[A-Z][a-z]{2} \d{1,2}$/);
    await expect(monthly.locator('.evp-repeats')).toHaveText(
      /^(First|Second|Third|Fourth|Last) [A-Z][a-z]+day of every month$/,
    );
    await expect(monthly.getByRole('link', { name: 'Sign up' })).toHaveCount(0);
  });

  test('five days are five bricks, read out as first to last', async ({ page }) => {
    await openWall(page);
    const five = day(page, 'Vacation Bible School');
    await expect(five.locator('.wk-brick')).toHaveCount(5);
    const word = '[A-Z][a-z]+day, [A-Z][a-z]+ \\d{1,2}';
    await expect(
      five.getByRole('heading', { name: new RegExp(`^${word} to ${word}$`) }),
    ).toHaveCount(1);
    await expect(five.locator('.evp-time')).toHaveText(
      /^[A-Z][a-z]+ \d{1,2} to ([A-Z][a-z]+ )?\d{1,2}$/,
    );
  });

  test('a cancelled event says so, with nothing to draw and nothing to press', async ({ page }) => {
    await openWall(page);
    const off = day(page, 'Spring workday');
    await expect(off.locator('.evp-time')).toHaveText('Cancelled');
    await expect(off.locator('img')).toHaveCount(0);
    await expect(off.getByRole('link')).toHaveCount(0);
    await expect(off.locator('summary')).toHaveCount(0);
  });

  for (const width of [320, 1280]) {
    test(`axe finds nothing and nothing runs off the page at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openWall(page);
      const days = page.locator('[data-event-days]');
      await days.scrollIntoViewIfNeeded();
      const wide = await days.evaluate((root) =>
        [...root.querySelectorAll('*')]
          .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
          .map((el) => el.className),
      );
      expect(wide).toEqual([]);
      const r = await new AxeBuilder({ page }).include('[data-event-days]').analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }
});
