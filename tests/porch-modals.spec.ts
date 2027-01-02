// =============================================================================
// The porch modals (2026-12-13): the watch room, the quick panel, a person's story, the photo
// viewer's Back button, and the cursor label. Drives /styleguide/modals/ (src/pages/styleguide/
// modals.astro), fixed sermons, events, people and photos. The photos are fake Sanity references,
// so every request to the Sanity CDN is answered with the local fixture picture.
//
// What it pins, for each modal: the opener is a real link (or, for a person, nothing) without
// JavaScript; a click opens a native dialog named by its title and writes ?open= to the
// address; Escape closes it and focus goes back to the opener; the browser's Back button closes it
// and stays on the page; a click on the dimmed surround closes it; axe passes with it open at 375
// and 1280; at 320 nothing scrolls sideways. And the cursor label: beside the pointer on a desktop
// mouse, aria-hidden, never hiding the cursor, and absent under reduced motion.
// Docs: docs/agent/modals.md.
// =============================================================================
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Page, type Locator } from './fixtures';

const ROUTE = '/styleguide/modals/';
const FIXTURE = join(process.cwd(), 'tests', 'visual', 'fixtures', 'layout-hero.jpg');

async function load(page: Page) {
  await page.route('**/cdn.sanity.io/**', (route) =>
    route.fulfill({ path: FIXTURE, contentType: 'image/jpeg' }),
  );
  // The YouTube player is never fetched in a test.
  await page.route('**/www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ body: '<!doctype html><title>player</title>', contentType: 'text/html' }),
  );
  await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  // The flow layer rebuilds headings into line spans once the fonts are in (src/scripts/flow.ts); a
  // click in that moment lands on the rebuilt heading's parent. Wait it out.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
}

interface Case {
  name: string;
  opener: (page: Page) => Locator;
  /** The dialog's accessible name. */
  title: RegExp;
  /** The ?open= value written while it is open. */
  hash: RegExp;
}

const CASES: Case[] = [
  {
    name: 'sermon (watch room)',
    opener: (p) => p.locator('.ss-feature__link'),
    title: /\S/,
    hash: /[?&]open=watch-/,
  },
  {
    name: 'sermon in a list',
    opener: (p) => p.locator('[data-fx-sermon-list] a[data-porch-open]').first(),
    title: /\S/,
    hash: /[?&]open=watch-/,
  },
  {
    name: 'event (quick panel)',
    opener: (p) => p.locator('.cb-event__link[data-porch-open]').first(),
    title: /Christmas supper/,
    hash: /[?&]open=event-/,
  },
  {
    name: 'event in This week',
    opener: (p) => p.locator('.week-list__link[data-porch-open]').first(),
    title: /Church workday/,
    hash: /[?&]open=event-/,
  },
  {
    name: 'person (their story)',
    opener: (p) => p.getByRole('button', { name: 'Read Daniel Reed’s story' }),
    title: /Daniel Reed/,
    hash: /[?&]open=person-fx-story-1/,
  },
];

const openDialog = (page: Page) => page.locator('dialog.porch-modal[open]');

for (const c of CASES) {
  test.describe(c.name, () => {
    test('opens a named dialog, and Escape closes it with focus back on the opener', async ({
      page,
    }) => {
      await load(page);
      const opener = c.opener(page);
      await opener.click();
      const dialog = page.getByRole('dialog', { name: c.title });
      await expect(dialog).toBeVisible();
      // Where the page sat while the window was open: closing must come back to it.
      const scrolled = await page.evaluate(() => scrollY);
      await expect(page).toHaveURL(c.hash);
      // The close button is a real 44px target and has focus.
      const close = dialog.getByRole('button', { name: 'Close' });
      await expect(close).toBeFocused();
      const box = await close.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      // The page behind does not scroll.
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe(
        'hidden',
      );
      await page.keyboard.press('Escape');
      await expect(openDialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      // Closing returns to the same place on the page.
      expect(Math.abs((await page.evaluate(() => scrollY)) - scrolled)).toBeLessThan(2);
      await expect(page).not.toHaveURL(c.hash);
      await expect(page).toHaveURL(new RegExp(`${ROUTE}$`));
    });

    test('the Back button closes it and stays on the page', async ({ page }) => {
      await load(page);
      await c.opener(page).click();
      await expect(openDialog(page)).toHaveCount(1);
      await page.goBack();
      await expect(openDialog(page)).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(`${ROUTE}$`));
      await expect(c.opener(page)).toBeVisible();
      await expect(c.opener(page)).toBeFocused();
    });
  });
}

test('a click on the dimmed surround closes the event panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await load(page);
  await page.locator('.cb-event__link[data-porch-open]').first().click();
  await expect(openDialog(page)).toHaveCount(1);
  await page.mouse.click(40, 400);
  await expect(openDialog(page)).toHaveCount(0);
});

test('Tab stays inside the open dialog', async ({ page }) => {
  await load(page);
  await page.locator('.cb-event__link[data-porch-open]').first().click();
  const dialog = openDialog(page);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
});

test('the event panel offers the sign-up and the full event page', async ({ page }) => {
  await load(page);
  await page.locator('.cb-event__link[data-porch-open]').first().click();
  const dialog = openDialog(page);
  await expect(dialog.getByRole('link', { name: /Sign up/ })).toHaveAttribute(
    'href',
    'https://example.com/supper',
  );
  await expect(dialog.getByRole('link', { name: /See the full event page/ })).toHaveAttribute(
    'href',
    '/events/christmas-supper/',
  );
});

test('closing the watch room throws the player away', async ({ page }) => {
  await load(page);
  await page.locator('.ss-feature__link').click();
  await expect(openDialog(page).locator('iframe, audio')).not.toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.porch-modal iframe, dialog.porch-modal audio')).toHaveCount(0);
});

// A recording plays in the window on the site's own controls (src/scripts/sermon-listen.ts). The
// stand-in sound file does not exist, so a silent one is served in its place.
test('a recording can be played, moved along and heard again by keyboard', async ({ page }) => {
  const seconds = 120;
  const sound = Buffer.alloc(44 + seconds * 8000, 128);
  sound.write('RIFF', 0);
  sound.writeUInt32LE(36 + seconds * 8000, 4);
  sound.write('WAVEfmt ', 8);
  [16, 0x10001, 8000, 8000, 0x80001].forEach((n, i) => sound.writeUInt32LE(n, 16 + i * 4));
  sound.write('data', 36);
  sound.writeUInt32LE(seconds * 8000, 40);
  await load(page);
  // After load(), whose own answer for Sanity's file host is a picture.
  await page.route('**/*.mp3*', (r) =>
    r.fulfill({ body: sound, headers: { 'content-type': 'audio/wav', 'accept-ranges': 'bytes' } }),
  );
  const row = page.locator('[data-shelf-row]:visible a', { hasText: 'Praying the Lord' });
  await row.focus();
  await page.keyboard.press('Enter');
  const dialog = openDialog(page);
  const line = dialog.getByRole('slider', { name: 'Place in the sermon' });
  await expect(line).toBeVisible();
  // Tab reaches the line (the window keeps the Tab key inside, and used to skip form fields).
  for (const name of ['Play', 'Back 15 seconds', 'On 30 seconds']) {
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name, exact: true })).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(line).toBeFocused();
  await dialog.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  // A place is kept from half a minute in, so go on a whole one.
  await dialog.getByRole('button', { name: 'On 30 seconds' }).click();
  await dialog.getByRole('button', { name: 'On 30 seconds' }).click();
  await expect.poll(async () => Number(await line.inputValue())).toBeGreaterThanOrEqual(60);
  await dialog.getByRole('button', { name: 'Pause', exact: true }).click();
  // Opened again, it goes on from where it was stopped.
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.porch-modal audio')).toHaveCount(0);
  await row.click();
  await expect(openDialog(page).getByText(/^You stopped at 1:0\d/)).toBeVisible();
});

test('a person with neither a story nor a photo has no button', async ({ page }) => {
  await load(page);
  const plain = page.locator('[data-person-card]', { hasText: 'Sam Carter' });
  await expect(plain.locator('button')).toHaveCount(0);
});

test.describe('photo viewer', () => {
  test('writes ?open=photo, and Back closes it', async ({ page }) => {
    await load(page);
    await page.locator('a[data-lightbox]').first().click();
    const viewer = page.locator('dialog.lightbox[open]');
    await expect(viewer).toBeVisible();
    await expect(page).toHaveURL(/[?&]open=photo$/);
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('.lightbox__count')).toHaveText('2 of 4');
    await page.goBack();
    await expect(page.locator('dialog.lightbox[open]')).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`${ROUTE}$`));
  });

  test('Escape closes it, takes ?open=photo off the address and gives focus back', async ({
    page,
  }) => {
    await load(page);
    const first = page.locator('a[data-lightbox]').first();
    await first.click();
    await expect(page.locator('dialog.lightbox[open]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.lightbox[open]')).toHaveCount(0);
    await expect(first).toBeFocused();
    await expect(page).toHaveURL(new RegExp(`${ROUTE}$`));
  });

  test('wears the porch paper, not the dark room', async ({ page }) => {
    await load(page);
    await page.locator('a[data-lightbox]').first().click();
    const viewer = page.locator('dialog.lightbox[open]');
    await expect(viewer).toBeVisible();
    await expect(viewer).toHaveCSS('background-color', 'rgb(251, 246, 239)');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every opener is the real link, and a person card has no dead button', async ({ page }) => {
    await load(page);
    await expect(page.locator('.ss-feature__link')).toHaveAttribute('href', /^\/sermons\/.+\/$/);
    await expect(page.locator('[data-fx-sermon-list] a[data-porch-open]').first()).toHaveAttribute(
      'href',
      /^\/sermons\/.+\/$/,
    );
    await expect(page.locator('.cb-event__link[data-porch-open]').first()).toHaveAttribute(
      'href',
      '/events/christmas-supper/',
    );
    await expect(page.locator('.week-list__link[data-porch-open]').first()).toHaveAttribute(
      'href',
      /^\/events\/.+\/$/,
    );
    await expect(page.locator('a[data-lightbox]').first()).toHaveAttribute(
      'href',
      /cdn\.sanity\.io/,
    );
    await expect(page.locator('.c-person__open').first()).toBeHidden();
  });
});

for (const width of [375, 1280]) {
  test(`axe passes with each modal open at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await load(page);
    for (const c of CASES) {
      await c.opener(page).click();
      await expect(openDialog(page)).toHaveCount(1);
      // Let the entrance finish so contrast is measured on the settled window.
      await page.waitForTimeout(1000);
      const results = await new AxeBuilder({ page })
        .include('dialog.porch-modal')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        // The YouTube player is a stand-in page here; its own contents are YouTube's.
        .exclude('iframe')
        .analyze();
      expect(
        results.violations.map((v) => `${c.name}: ${v.id} ${v.nodes.map((n) => n.target)}`),
      ).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(openDialog(page)).toHaveCount(0);
    }
  });
}

test('at 320px no open modal scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await load(page);
  for (const c of CASES) {
    await c.opener(page).click();
    await expect(openDialog(page)).toHaveCount(1);
    // Measure the settled window, after the entrance slide.
    await page.waitForTimeout(1200);
    const wide = await openDialog(page).evaluate((d) => {
      const body = d.querySelector('.porch-modal__body') as HTMLElement;
      return [...body.querySelectorAll('*')]
        .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
        .map((el) => el.className || el.tagName);
    });
    expect(wide, c.name).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.keyboard.press('Escape');
    await expect(openDialog(page)).toHaveCount(0);
  }
});

test.describe('the cursor label', () => {
  test('follows a desktop mouse beside the pointer, aria-hidden, the cursor kept', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await load(page);
    const link = page.locator('.ss-feature__link');
    await link.scrollIntoViewIfNeeded();
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.move(box.x + 40, box.y + 40);
    const label = page.locator('.porch-cursor');
    await expect(label).toHaveAttribute('aria-hidden', 'true');
    await expect(label).toHaveClass(/is-on/);
    await expect(label).toHaveText('Play');
    await expect(label).toHaveCSS('pointer-events', 'none');
    // The system cursor is never hidden.
    expect(await link.evaluate((el) => getComputedStyle(el).cursor)).not.toBe('none');
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe('none');
    // Off a target it goes away.
    await page.mouse.move(5, 5);
    await expect(label).not.toHaveClass(/is-on/);
  });

  test('stays away under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await load(page);
    const link = page.locator('.ss-feature__link');
    await link.scrollIntoViewIfNeeded();
    const box = (await link.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.move(box.x + 40, box.y + 40);
    await expect(page.locator('.porch-cursor.is-on')).toHaveCount(0);
  });

  test('reduced motion opens a modal with no entrance animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await load(page);
    await page.locator('.cb-event__link[data-porch-open]').first().click();
    const panel = openDialog(page).locator('.pm-event');
    await expect(panel).toHaveCSS('animation-name', 'none');
  });
});
