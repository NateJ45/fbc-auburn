// FBC Auburn only (not a canonical copy): chip-first forms and the illustrated 404 (2026-12-13).
//
// Forms: a "choose one" question is radio chips, "tick any" checkbox chips and a yes/no box a toggle
// chip, all real inputs that post the same values the dropdown and boxes did. A sent form gives way
// to the drawn check over its own success line. With JavaScript off a church form still posts
// (plain form post to /api/form/), and the redirect back to #<the thank-you> shows it. Nothing here
// reaches a real endpoint: every post is answered by page.route, the way church-blocks.spec.ts does.
//
// 404: "4, the mark, 4", the plain title, the site search and the three ways back; axe at 375 and
// 1280; no sideways scroll at 320.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page, Route } from '@playwright/test';

const WALL = '/styleguide/sections/';
const IMAGE = 'tests/visual/fixtures/layout-hero.jpg';

const formReady = (r: Route) =>
  r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ready: true }) });

async function openWall(page: Page): Promise<void> {
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await settle(page);
}

const formBlock = (page: Page) => page.locator('[data-church-block="formSection"]');
const prayer = (page: Page) => page.locator('[data-builder-block="prayerNoteSection"]').first();

test.describe('chip-first forms', () => {
  test('the Form block: chips post the chosen values, then the drawn check shows', async ({
    page,
  }) => {
    const seen: { body?: { answers?: unknown[] } } = {};
    await page.route('**/api/form/**', (r) => {
      if (r.request().method() !== 'POST') return formReady(r);
      seen.body = r.request().postDataJSON();
      return r.fulfill({ contentType: 'application/json', body: '{"ok":true}' });
    });
    await openWall(page);
    const form = formBlock(page);
    const choose = form.getByRole('group', { name: 'Which would you like to help with?' });
    await expect(choose.getByRole('radio')).toHaveCount(3);
    await expect(form.locator('select')).toHaveCount(0);

    // Nothing chosen: the group's own words, and focus on its first chip.
    await form.getByLabel('Your name').fill('Test visitor');
    await form.getByLabel('Your email').fill('test@example.org');
    await form.getByRole('button', { name: 'Sign me up' }).click();
    await expect(choose.getByText('Please choose one.')).toBeVisible();
    await expect(choose.getByRole('radio', { name: 'Greeting' })).toBeFocused();

    // Each chip is a 44px target.
    const box = await choose.locator('.chip__face').first().boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

    await choose.getByRole('radio', { name: 'Kitchen' }).check();
    await form.getByRole('checkbox', { name: 'I am over 18' }).check();
    const ticks = form.getByRole('group', { name: /Which Sundays could you help\?/ });
    await ticks.getByRole('checkbox', { name: 'First Sunday' }).check();
    await ticks.getByRole('checkbox', { name: 'Third Sunday' }).check();
    await form.getByRole('button', { name: 'Sign me up' }).click();

    const done = form.locator('[data-cb-done]');
    await expect(done).toBeVisible();
    await expect(done).toHaveAttribute('role', 'status');
    await expect(done.locator('.form-sent__tick')).toHaveCount(1);
    await expect(form.locator('form[data-cb-form]')).toBeHidden();
    expect(seen.body?.answers?.[0]).toBe('Kitchen');
    expect(seen.body?.answers?.[3]).toBe(true);
    expect(seen.body?.answers?.[4]).toEqual(['First Sunday', 'Third Sunday']);
  });

  test('the Prayer note: a toggle chip lights its step and posts true', async ({ page }) => {
    const seen: { body?: { answers?: unknown[]; anonymous?: boolean } } = {};
    await page.route('**/api/form/**', (r) => {
      if (r.request().method() !== 'POST') return formReady(r);
      seen.body = r.request().postDataJSON();
      return r.fulfill({ contentType: 'application/json', body: '{"ok":true}' });
    });
    await openWall(page);
    const note = prayer(page);
    const share = note.getByRole('checkbox', { name: 'You may share this with the church family' });
    const step = note.locator('[data-pp-step="1"]').first();
    await expect(step).toHaveClass(/is-off/);
    await share.check();
    await expect(step).not.toHaveClass(/is-off/);
    await note.getByRole('textbox', { name: /Your prayer request/ }).fill('Please pray for rain.');
    await note.getByRole('button', { name: /send|pray/i }).click();
    await expect(note.locator('[data-cb-done]')).toBeVisible();
    expect(seen.body?.answers?.[0]).toBe('Please pray for rain.');
    expect(seen.body?.answers?.[1]).toBe(true);
    expect(seen.body?.anonymous).toBe(true);
  });

  test('with reduced motion the check is drawn already', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/api/form/**', (r) =>
      r.request().method() !== 'POST'
        ? formReady(r)
        : r.fulfill({ contentType: 'application/json', body: '{"ok":true}' }),
    );
    await openWall(page);
    const note = prayer(page);
    await note.getByRole('textbox', { name: /Your prayer request/ }).fill('Thanks.');
    await note.getByRole('button', { name: /send|pray/i }).click();
    const tick = note.locator('.form-sent__tick');
    await expect(tick).toBeVisible();
    expect(await tick.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  });

  test('without JavaScript a church form still posts its chips and shows the thank-you', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.route('**/cdn.sanity.io/**', (r) =>
      r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
    );
    let posted = '';
    await page.route('**/api/form/', async (r) => {
      posted = r.request().postData() ?? '';
      const sent = new URLSearchParams(posted).get('sentId');
      // What /api/form/ does with a plain post: a 303 back to the page at the thank-you.
      return r.fulfill({ status: 303, headers: { location: `${WALL}#${sent}` } });
    });
    await page.goto(WALL, { waitUntil: 'domcontentloaded' });
    const form = formBlock(page);
    await expect(form.locator('form[data-cb-form]')).toBeVisible();
    await expect(form.locator('noscript')).toHaveCount(0);
    await form.getByLabel('Your name').fill('Test visitor');
    await form.getByLabel('Your email').fill('test@example.org');
    await form.getByRole('radio', { name: 'Children' }).check();
    await form.getByRole('checkbox', { name: 'Second Sunday' }).check();
    await form.getByRole('button', { name: 'Sign me up' }).click();
    await expect(form.locator('[data-cb-done]')).toBeVisible();
    await expect(form.locator('form[data-cb-form]')).toBeHidden();
    const fields = new URLSearchParams(posted);
    expect(fields.get('formId')).toBeTruthy();
    expect(fields.get('q0')).toBe('Children');
    expect(fields.getAll('q4')).toEqual(['Second Sunday']);
    expect(fields.get('name')).toBe('Test visitor');
    await context.close();
  });

  test('the Contact form: "What is this about?" is chips, and the choice is in the message', async ({
    page,
  }) => {
    let message = '';
    await page.route('**/api/contact/**', (r) => {
      message = (r.request().postDataJSON() as { message?: string }).message ?? '';
      return r.fulfill({ contentType: 'application/json', body: '{"ok":true,"success":true}' });
    });
    await page.goto('/contact/', { waitUntil: 'domcontentloaded' });
    const write = page.locator('#write');
    await write.scrollIntoViewIfNeeded();
    const group = write.locator('fieldset.chip-field').first();
    test.skip((await group.count()) === 0, 'this build has no "choose one" contact question');
    await expect(write.locator('form select')).toHaveCount(0);
    const first = group.getByRole('radio').first();
    const choice = (await first.getAttribute('value')) ?? '';
    await first.check();
    await write.getByLabel(/^Name/).fill('Test visitor');
    await write.getByLabel(/^Email/).fill('test@example.org');
    for (const box of await write.locator('textarea').all()) await box.fill('Hello there.');
    await write.getByRole('button', { name: 'Send message' }).click();
    const done = write.getByRole('status').filter({ hasText: 'on its way' });
    await expect(done).toBeVisible();
    await expect(done.locator('.form-sent__tick')).toHaveCount(1);
    expect(message).toContain(choice);
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing in the chip forms at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route('**/api/form/**', formReady);
      await openWall(page);
      const results = await new AxeBuilder({ page })
        .include('[data-church-block="formSection"]')
        .include('[data-builder-block="prayerNoteSection"]')
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
});

test.describe('the 404 page', () => {
  test('renders the mark between two fours, the title, the search and three ways back', async ({
    page,
  }) => {
    await page.goto('/404.html', { waitUntil: 'domcontentloaded' });
    const lost = page.locator('[data-page-not-found]');
    await expect(lost.locator('[data-lost-art]')).toHaveAttribute('aria-hidden', 'true');
    await expect(lost.locator('.lost__mark')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const search = page.getByRole('search');
    await expect(search).toHaveAttribute('action', '/search/');
    await expect(search.getByRole('searchbox', { name: 'Search the site' })).toBeVisible();
    const ways = page.getByRole('list', { name: 'Pages people often look for' }).getByRole('link');
    await expect(ways).toHaveCount(3);
    await expect(ways.nth(0)).toHaveAttribute('href', '/plan-your-visit/');
    await expect(ways.nth(1)).toHaveAttribute('href', '/sermons/');
    await expect(ways.nth(2)).toHaveAttribute('href', /^\//);
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing on the 404 at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/404.html', { waitUntil: 'domcontentloaded' });
      await settle(page);
      const results = await new AxeBuilder({ page }).include('main').analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }

  test('no horizontal scroll at 320px, on the 404 and the form wall', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const path of ['/404.html', WALL]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await settle(page);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(over, path).toBeLessThanOrEqual(0);
    }
  });
});
