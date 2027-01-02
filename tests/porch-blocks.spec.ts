// FBC Auburn only (not a canonical copy): the "Letters from the porch" groups 3 and 4 page openers on the
// /styleguide/sections/ wall (2026-12-13): Leadership (portraits first, then names with no picture, and
// a long note that opens where it is; its three states are on /styleguide/leadership/), Pastoral care
// (one answer open at a time), Events (the week strip pins a day) and Bulletin (the tri-fold's corners,
// and the order line lit on a Sunday morning). Each works by keyboard, shows everything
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

async function openWall(page: Page, query = ''): Promise<void> {
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  await page.goto(WALL + query, { waitUntil: 'domcontentloaded' });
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
  test('Leadership: whoever has a photo stands first, and everybody else is a name', async ({
    page,
  }) => {
    await openWall(page);
    const letter = block(page, 'leaderLetterSection');
    await expect(letter.locator('.ll-sign__name')).toHaveText('Jacob Wysong');
    // The title comes before the person who writes, on a phone too.
    const order = await letter.evaluate((el) =>
      [...el.querySelectorAll('.ll-title, .ll-from__name, .ll-paper')].map((x) => x.classList[0]),
    );
    expect(order).toEqual(['ll-title', 'll-from__name', 'll-paper']);
    // He has the top of the page, so he is not listed again. Tim has a photo, so he moves up.
    const rows = letter.locator('[data-person-row]');
    await expect(rows.getByRole('heading')).toHaveText([
      'Brother Tim Wisecup',
      'Dr. Roger Sheldon',
      'Karen York',
      'Mary Jones',
    ]);
    await expect(rows.nth(0).getByRole('img', { name: 'Brother Tim Wisecup' })).toBeVisible();
    // No photo, no picture: nothing is drawn in its place.
    for (const i of [1, 2, 3]) await expect(rows.nth(i).locator('img, svg')).toHaveCount(0);
    // A short note is simply there; a long one shows its first sentence and opens by keyboard.
    await expect(rows.nth(0).locator('details')).toHaveCount(0);
    await expect(rows.nth(0)).toContainText('Ask Tim about Life Groups');
    const more = rows.nth(3).locator('summary');
    await expect(rows.nth(3).getByText('She keeps crayons')).toBeHidden();
    await more.focus();
    await page.keyboard.press('Enter');
    await expect(rows.nth(3).getByText('She keeps crayons')).toBeVisible();
    await expect(rows.nth(3).getByText('A second paragraph')).toBeVisible();
    await expect(more).toBeFocused();
  });

  test('Leadership: portraits of one size that fill their rows, or no picture at all', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/styleguide/leadership/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const all = page.locator('#portraits');
    const boxes = await all.locator('.ll-face .ll-pic').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) };
      }),
    );
    expect(boxes).toHaveLength(7);
    expect(new Set(boxes.map((x) => `${x.w}x${x.h}`)).size, 'one size').toBe(1);
    expect(boxes[0].h / boxes[0].w).toBeCloseTo(1.25, 1);
    // Beside the heading stand three, and under them four: both rows end at the page's edge.
    const edge = await all
      .locator('.ll-people')
      .evaluate((el) => Math.round(el.getBoundingClientRect().right));
    expect([boxes[2].right, boxes[6].right]).toEqual([edge, edge]);
    await expect(all.locator('.ll-names')).toHaveCount(0);
    // The pastor's is the largest.
    const his = await all.locator('.ll-from .ll-pic').boundingBox();
    expect(his?.width ?? 0).toBeGreaterThan(boxes[0].w * 1.5);

    // Nobody has one yet: the stamp on the letter is the only picture.
    const none = page.locator('#names');
    await expect(none.locator('.ll-stamp img')).toHaveCount(1);
    await expect(none.locator('img')).toHaveCount(1);
    await expect(none.locator('.ll-name')).toHaveCount(7);
    await expect(none.locator('.ll-names img, .ll-names svg')).toHaveCount(0);

    // Some have one: they come first, both lists in the Studio's order.
    await expect(page.locator('#some [data-person-row]').getByRole('heading')).toHaveText([
      'Name of a deacon',
      'Name of a leader',
      'Name of a treasurer',
      'Name of an elder',
      'Name of a worship leader',
      'Name of a pianist',
      'Name of a teacher',
    ]);

    // One at a time: three versions of one section never share a page.
    for (const state of ['#portraits', '#names', '#some']) {
      const results = await new AxeBuilder({ page }).include(state).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    }
    for (const width of [320, 768]) {
      await page.setViewportSize({ width, height: 900 });
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(over, `no sideways scroll at ${width}`).toBeLessThanOrEqual(0);
    }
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
    // The strip opens on the first week with something on, which is not always this week, so walk
    // back to this week before looking for today.
    const earlier = board.getByRole('button', { name: 'Earlier week' });
    for (let i = 0; i < 6 && (await earlier.isEnabled()); i++) await earlier.click();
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
    await expect(letter.getByText('Ask Tim about Life Groups')).toBeVisible();
    await letter.getByText('More about Mary').click();
    await expect(letter.getByText('She keeps crayons')).toBeVisible();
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

  test('axe finds nothing with a long note open', async ({ page }) => {
    await openWall(page);
    await block(page, 'leaderLetterSection').getByText('More about Mary').click();
    const results = await new AxeBuilder({ page }).include('.ll-people').analyze();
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

// Group 4 (2026-12-13): What we believe (the reading column), Ministries
// (tabs by stage), Sermons (the shelf), News and notes (the ledger), Christmas (the cards) and Plan
// your visit (the widening photo).
const TYPES4 = [
  'gospelColumnSection',
  'stageTabsSection',
  'sermonShelfSection',
  'notesLedgerSection',
  'christmasCardsSection',
  'wideningHeroSection',
];

test.describe('porch page openers, group 4', () => {
  test('What we believe: the column holds the line that matters most and who said it', async ({
    page,
  }) => {
    await openWall(page);
    const col = block(page, 'gospelColumnSection');
    await expect(col.locator('.gc-col-title')).toHaveText('The gospel, first');
    await expect(col.locator('.gc-highlight')).toContainText('clean up your life');
    await expect(col.locator('.gc-lines p')).toHaveCount(2);
    await expect(col.locator('.gc-by')).toHaveText('Pastor Jacob');
  });

  test('Ministries: a tab shows its stage, and the arrow keys move along the row', async ({
    page,
  }) => {
    await openWall(page);
    const st = block(page, 'stageTabsSection');
    const tabs = st.getByRole('tab');
    await expect(tabs).toHaveCount(3);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(st.getByRole('tabpanel')).toContainText('Plan your visit');
    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(st.getByRole('tabpanel')).toContainText('wiggles are fine');
    await expect(st.getByRole('link', { name: /Kids/ })).toHaveAttribute(
      'href',
      '/ministries/#fyp-kids',
    );
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toBeFocused();
    await expect(st.getByRole('tabpanel')).toContainText('Prayer');
    await page.keyboard.press('Home');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  });

  test('Sermons: the newest sits large, and a series pill filters the list', async ({ page }) => {
    await openWall(page);
    const shelf = block(page, 'sermonShelfSection');
    await expect(shelf.locator('.ss-feature .ss-tag')).toHaveText('Newest');
    const rows = shelf.locator('[data-shelf-row]');
    const all = await rows.count();
    expect(all).toBeGreaterThan(3);
    await expect(shelf.locator('[data-shelf-count]')).toHaveText(String(all));
    const pill = shelf.locator('[data-shelf-pill]').nth(1);
    const slug = await pill.getAttribute('data-shelf-pill');
    await pill.click();
    await expect(pill).toHaveAttribute('aria-pressed', 'true');
    const shown = shelf.locator('[data-shelf-row]:visible');
    const n = await shown.count();
    expect(n).toBeLessThan(all);
    for (const r of await shown.all()) await expect(r).toHaveAttribute('data-series', slug ?? '');
    await expect(shelf.locator('[data-shelf-count]')).toHaveText(String(n));
    expect(new URL(page.url()).searchParams.get('series')).toBe(slug);
    await shelf.getByRole('button', { name: 'All' }).click();
    await expect(shelf.locator('[data-shelf-row]:visible')).toHaveCount(all);
  });

  test('News and notes: the newest note leads, with its title linked', async ({ page }) => {
    await openWall(page);
    const notes = block(page, 'notesLedgerSection');
    const lead = notes.locator('.nl-lead');
    if ((await lead.count()) === 0) {
      await expect(notes.locator('.nl-empty')).toBeVisible();
      return;
    }
    await expect(lead.locator('.nl-lead__title a')).toHaveAttribute('href', /^\/journal\/.+\/$/);
  });

  test('Christmas: a card per service, the date by hand, photos taking turns', async ({ page }) => {
    await openWall(page);
    const xmas = block(page, 'christmasCardsSection');
    await expect(xmas.locator('.xc-script')).toHaveText('Christmas');
    const cards = xmas.locator('.xc-card');
    await expect(cards).toHaveCount(2);
    await expect(cards.first().locator('.xc-date')).toHaveText(/^December \d+$|^January \d+$/);
    await expect(cards.first().locator('.xc-when')).toContainText('11 am');
    await expect(cards.nth(1)).toHaveClass(/xc-card--flip/);
    await expect(cards.first()).not.toHaveClass(/xc-card--flip/);
  });

  test('Plan your visit: the title over the photo, the buttons and the times under it', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await openWall(page);
    const hero = block(page, 'wideningHeroSection');
    await expect(hero.locator('.wh-title')).toHaveText('Plan your visit');
    await expect(hero.locator('.wh-actions a')).toHaveCount(2);
    await expect(hero.locator('.times-band')).toBeVisible();
    // Reduced motion: no widening, the photo at its end width.
    const anim = await hero.locator('.wh-frame').evaluate((f) => getComputedStyle(f).animationName);
    expect(anim).toBe('none');
    // The buttons are not under the times band.
    const btn = await hero.locator('.wh-actions').boundingBox();
    const band = await hero.locator('.times-band').boundingBox();
    expect((btn?.y ?? 0) + (btn?.height ?? 0)).toBeLessThanOrEqual(band?.y ?? 0);
  });

  test('without JavaScript every stage and sermon shows', async ({ browser }) => {
    const page = await noScript(browser);
    const st = block(page, 'stageTabsSection');
    await expect(st.locator('[data-stage-tabs]')).toBeHidden();
    for (const p of await st.locator('[data-stage-panel]').all()) await expect(p).toBeVisible();
    const shelf = block(page, 'sermonShelfSection');
    await expect(shelf.locator('[data-shelf-pills]')).toBeHidden();
    for (const r of await shelf.locator('[data-shelf-row]').all()) await expect(r).toBeVisible();
    await page.context().close();
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing in the six blocks at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openWall(page);
      let axe = new AxeBuilder({ page });
      for (const t of TYPES4) axe = axe.include(`[data-builder-block="${t}"]`);
      const results = await axe.analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }

  test('no horizontal scroll at 320px, the group 4 blocks included', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openWall(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const t of TYPES4) {
      const wide = await block(page, t).evaluate((root) =>
        [...root.querySelectorAll('*')].some((el) => el.getBoundingClientRect().right > 321),
      );
      expect(wide, t).toBe(false);
    }
  });
});

// Next steps, drawn (PathToTheDoor.astro, 2027-01-02): the answers and the drawing are one choice.
test.describe('the path to the church door', () => {
  const block = (page: Page) => page.locator('[data-builder-block="stonePathSection"]').first();
  const standing = (page: Page) => block(page).locator('[data-path-who]').getAttribute('transform');

  test('choosing an answer walks to its stop, and pressing a stop chooses the answer', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openWall(page);
    await expect(block(page)).toHaveAttribute('data-path-ready', '1');
    const start = await standing(page);

    const answer = block(page).getByRole('button', { name: 'I have trusted Jesus' });
    await answer.click();
    await expect(answer).toHaveAttribute('aria-pressed', 'true');
    await expect(block(page).locator('[aria-current="step"]')).toContainText('Be baptized');
    await expect(block(page).locator('.walkup__stop.is-here .walkup__name')).toHaveText(
      /Be baptized/,
    );
    // The steps under it are the same path: the one before the answer is behind you.
    await expect(block(page).locator('.pt-stone.is-past')).toHaveCount(1);
    // He has arrived when he stops moving, and that is not where he set out from.
    await expect.poll(() => standing(page)).not.toBe(start);

    // The third stop itself: the answer that goes with it is pressed, the other let go.
    await block(page).locator('[data-path-stop]').nth(2).locator('.walkup__n').click();
    await expect(answer).toHaveAttribute('aria-pressed', 'false');
    await expect(block(page).locator('[aria-current="step"]')).toContainText('Become a member');

    // Pressed again it lets go, and he goes back to the near end.
    await block(page).locator('[data-path-stop]').nth(2).locator('.walkup__n').click();
    await expect(block(page).locator('[aria-current="step"]')).toHaveCount(0);
    await expect(block(page).locator('.pt-stone.is-past')).toHaveCount(0);
    await expect.poll(() => standing(page)).toBe(start);
  });

  test('a phone leaves the drawing out and still goes to the step', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await openWall(page);
    await expect(block(page)).toHaveAttribute('data-path-ready', '1');
    await expect(block(page).locator('[data-path-drawing]')).toBeHidden();
    await block(page).getByRole('button', { name: 'I have trusted Jesus' }).click();
    await expect(block(page).locator('[aria-current="step"]')).toBeInViewport();
  });
});
