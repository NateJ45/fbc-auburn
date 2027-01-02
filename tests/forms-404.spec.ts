// FBC Auburn only (not a canonical copy): chip-first forms and the illustrated 404 (2026-12-13).
//
// Forms: a "choose one" question is radio chips, "tick any" checkbox chips and a yes/no box a toggle
// chip, all real inputs that post the same values the dropdown and boxes did. A sent form gives way
// to the drawn check over its own success line. With JavaScript off a church form still posts
// (plain form post to /api/form/), and the redirect back to #<the thank-you> shows it. Nothing here
// reaches a real endpoint: every post is answered by page.route, the way church-blocks.spec.ts does.
//
// 404: the church's sign (it answers what is pointed at), the plain title, the site search and the three ways back; axe at 375 and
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
    // The form was long and the thank-you is short: it takes focus, in view.
    await expect(done).toBeFocused();
    await expect(done).toBeInViewport();
    expect(message).toContain(choice);
  });

  // 2027-01-02: a link that fills in part of the form ("Write to the church" on Pastoral care) opened
  // Contact at the top, and on a phone the form is two screens further down.
  test.describe('a link that fills in part of the Contact form', () => {
    test.use({ viewport: { width: 375, height: 812 } });
    const formTop = (page: Page) =>
      page.locator('#write').evaluate((el) => el.getBoundingClientRect().top);

    test('opens at the form, and leaves focus alone', async ({ page }) => {
      await page.goto('/contact/?topic=question&about=Music', { waitUntil: 'load' });
      await settle(page);
      expect(Math.abs(await formTop(page))).toBeLessThan(120);
      // Its own name and its first question, whatever the editor has put first.
      const form = page.locator('#write');
      await expect(form.getByRole('heading').first()).toBeInViewport();
      await expect(
        form.locator('form').locator('input:not([tabindex="-1"]), textarea').first(),
      ).toBeInViewport();
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    });

    test('opens at the form when it is followed from another page, and Back finds the place left', async ({
      page,
    }) => {
      await page.goto('/privacy/', { waitUntil: 'load' });
      const follow = (href: string) =>
        page.evaluate((to) => {
          const link = Object.assign(document.createElement('a'), { href: to, textContent: to });
          document.querySelector('main')!.append(link);
          link.click();
        }, href);
      await follow('/contact/?topic=question');
      await expect(page).toHaveURL(/\/contact\/\?topic=question#write$/);
      await settle(page);
      expect(Math.abs(await formTop(page))).toBeLessThan(120);

      await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
      await page.waitForTimeout(300);
      const left = await formTop(page);
      await follow('/privacy/');
      await expect(page).toHaveURL(/\/privacy\/$/);
      await settle(page);
      await page.goBack();
      await expect(page).toHaveURL(/\/contact\//);
      await expect(page.locator('#write')).toBeVisible();
      // The form is where it was on the screen, give or take a picture still loading above it.
      await expect.poll(async () => Math.abs((await formTop(page)) - left)).toBeLessThan(60);
    });

    test('the Contact page on its own still opens at the top', async ({ page }) => {
      await page.goto('/contact/', { waitUntil: 'load' });
      await settle(page);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      expect(new URL(page.url()).hash).toBe('');
    });
  });

  // 2027-01-01: "About For Pastor Jacob: " used to be typed into the message box, and a message that
  // did not send said so at the top of the form, off the screen.
  test('the Contact form: who it is for is a line, and a failed send is answered by the button', async ({
    page,
  }) => {
    const sent: string[] = [];
    let up = false;
    await page.route('**/api/contact/**', (r) => {
      if (!up) return r.abort();
      sent.push((r.request().postDataJSON() as { message?: string }).message ?? '');
      return r.fulfill({ contentType: 'application/json', body: '{"ok":true,"success":true}' });
    });
    await page.goto('/contact/?topic=question&about=For%20Pastor%20Jacob', {
      waitUntil: 'domcontentloaded',
    });
    const write = page.locator('#write');
    await write.scrollIntoViewIfNeeded();
    await expect(write.locator('.form-about')).toContainText('For: Pastor Jacob');
    const box = write.locator('textarea').last();
    await expect(box).toHaveValue('');
    const first = write.locator('fieldset.chip-field').first().getByRole('radio').first();
    if (await first.count()) await first.check();
    await write.getByLabel(/^Name/).fill('Test visitor');
    await write.getByLabel(/^Email/).fill('test@example.org');
    await box.fill('Hello there.');
    const button = write.getByRole('button', { name: 'Send message' });
    await button.click();

    const trouble = write.getByRole('alert').filter({ hasText: 'did not send' });
    await expect(trouble).toBeInViewport();
    await expect(trouble).toContainText('What you wrote is still here');
    // Both read at one moment: the page is still scrolling to the answer (2027-01-02).
    const gap = await trouble.evaluate(
      (answer, send) => send!.getBoundingClientRect().top - answer.getBoundingClientRect().bottom,
      await button.elementHandle(),
    );
    expect(Math.abs(gap)).toBeLessThan(60);
    await expect(box).toHaveValue('Hello there.');

    up = true;
    await button.click();
    await expect(write.getByRole('status').filter({ hasText: 'on its way' })).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0].split('\n')[0]).toBe('For: Pastor Jacob');
  });

  test('the Contact form keeps what was typed before its script woke up', async ({ page }) => {
    // A slow phone: the form's own script arrives late.
    let wake = () => {};
    const asleep = new Promise<void>((done) => (wake = done));
    await page.route(/\/ContactForm\.(tsx|[\w-]+\.js)/, async (r) => {
      await asleep;
      await r.continue();
    });
    await page.goto('/contact/', { waitUntil: 'domcontentloaded' });
    const write = page.locator('#write');
    await write.scrollIntoViewIfNeeded();
    const chip = write.locator('fieldset.chip-field').first().getByRole('radio').first();
    await write.getByLabel(/^Name/).fill('Test visitor');
    await write.locator('textarea').last().fill('Hello there.');
    if (await chip.count()) await chip.check();
    wake();
    await expect(write.locator('astro-island[ssr]')).toHaveCount(0);
    await write.getByLabel(/^Email/).fill('test@example.org');
    await expect(write.getByLabel(/^Name/)).toHaveValue('Test visitor');
    await expect(write.locator('textarea').last()).toHaveValue('Hello there.');
    if (await chip.count()) await expect(chip).toBeChecked();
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
  test('renders the sign, the title, the search and three ways back', async ({ page }) => {
    await page.goto('/404.html', { waitUntil: 'domcontentloaded' });
    const lost = page.locator('[data-page-not-found]');
    const sign = lost.locator('[data-church-sign]');
    await expect(sign).toHaveAttribute('aria-hidden', 'true');
    await expect(sign.locator('.csign__row')).toHaveText(['LOST?', 'WE CAN HELP']);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const search = page.getByRole('search');
    await expect(search).toHaveAttribute('action', '/search/');
    await expect(search.getByRole('searchbox', { name: 'Search the site' })).toBeVisible();
    const ways = page.getByRole('list', { name: 'Pages people often look for' }).getByRole('link');
    await expect(ways).toHaveCount(3);
    await expect(ways.nth(0)).toHaveAttribute('href', '/plan-your-visit/');
    await expect(ways.nth(1)).toHaveAttribute('href', '/sermons/');
    await expect(ways.nth(2)).toHaveAttribute('href', /^\//);
    // The sign answers a way back that is pointed at or reached with the keyboard, then goes back.
    await ways.nth(0).hover();
    await expect(sign.locator('.csign__row')).toHaveText(['SEE YOU', 'SUNDAY']);
    await page.getByRole('heading', { level: 1 }).hover();
    await expect(sign.locator('.csign__row')).toHaveText(['LOST?', 'WE CAN HELP']);
    await ways.nth(2).focus();
    await expect(sign.locator('.csign__row')).toHaveText(['WELCOME', 'HOME']);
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
