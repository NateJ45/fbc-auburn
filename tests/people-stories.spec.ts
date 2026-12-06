// FBC Auburn only (not a canonical copy): UX upgrade PR E (2026-12-06). People cards with a
// monogram, the "Why I stayed" block (draws nothing without a story), the Contact details card
// above the form on a phone and beside it on a desktop, the warm empty states on Sermons and
// Bulletin, and the one keyboard ring. The wall fixtures carry the people and stories, so the
// checks do not depend on what is in the dataset.
import { test, expect } from './fixtures';
import { settle } from './helpers';

const PHONE = { width: 375, height: 812 };
const DESKTOP = { width: 1280, height: 900 };

test.describe('people cards and member stories (the sections wall)', () => {
  test.use({ viewport: PHONE });

  test('a person with no photo gets a monogram, never the old brick mark', async ({ page }) => {
    await page.goto('/styleguide/sections/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const blank = page.locator('[data-person-card] .c-photo--blank');
    expect(await blank.count()).toBeGreaterThan(0);
    for (const el of await blank.all()) {
      await expect(el.locator('.c-photo__mono')).toHaveText(/^[A-Z]{1,2}$/);
      expect(await el.locator('img').count()).toBe(0);
    }
  });

  test('on a phone a people card is one short row: small face beside the words', async ({
    page,
  }) => {
    await page.goto('/styleguide/sections/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const card = page.locator('[data-person-card]').first();
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    expect(box?.height ?? 999, 'a card is a short row, not a full portrait').toBeLessThan(260);
  });

  test('Why I stayed draws its stories, and nothing for an empty block', async ({ page }) => {
    await page.goto('/styleguide/sections/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const wall = page.locator('[data-section-type="memberStoriesSection"]');
    await expect(wall.locator('.mstory')).toHaveCount(3);
    await expect(wall.getByRole('heading', { level: 2, name: 'Why I stayed' })).toBeVisible();
    // The checks wall: an empty block and a story with no name draw nothing; one story is wide.
    const checks = page.locator(
      '[data-builder-checks] [data-builder-block="memberStoriesSection"]',
    );
    await expect(checks).toHaveCount(1);
    await expect(checks.locator('.mstory')).toHaveCount(1);
    await expect(checks.locator('.mstories--one')).toHaveCount(1);
    await expect(checks.getByRole('heading', { level: 2, name: 'In their words' })).toBeVisible();
  });
});

test.describe('Contact: the church details card', () => {
  test('on a phone the card sits above the form', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/contact/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const card = page.locator('[data-contact-card]');
    await expect(card).toBeVisible();
    const form = page.locator('main form').first();
    const cardBox = await card.boundingBox();
    const formBox = await form.boundingBox();
    expect(cardBox && formBox && cardBox.y + cardBox.height <= formBox.y + 1).toBe(true);
    // Times, address and phone are drawn from Church facts, never typed in the component.
    await expect(card).toContainText(/\d:\d\d (am|pm)/);
    await expect(card.locator('address')).toBeVisible();
    await expect(card.locator('a[href^="tel:"]').first()).toBeVisible();
  });

  test('on a desktop the card sits beside the form', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/contact/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const cardBox = await page.locator('[data-contact-card]').boundingBox();
    const formBox = await page.locator('main form').first().boundingBox();
    expect(cardBox && formBox && cardBox.x >= formBox.x + formBox.width - 1).toBe(true);
  });
});

test.describe('Sermons and Bulletin: the warm empty states', () => {
  test.use({ viewport: PHONE });

  test('/sermons/ with nothing posted says when to watch live, and the sermons list stays out of it', async ({
    page,
  }) => {
    await page.goto('/sermons/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const empty = page.locator('[data-sermon-empty]');
    // The dataset's only sermon is the pre-launch example, which the clean view hides.
    test.skip((await empty.count()) === 0, 'real sermons are posted: no empty state to see');
    await expect(empty.locator('[data-empty-watch]')).toContainText(/Watch live Sundays at \d/);
    await expect(page.locator('[data-placeholder-only]')).toBeHidden();
  });

  test('/bulletin/ with nothing posted says the same, with the ask-the-office line', async ({
    page,
  }) => {
    await page.goto('/bulletin/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const empty = page.locator('[data-empty-watch]');
    test.skip((await empty.count()) === 0, 'a bulletin is posted: no empty state to see');
    await expect(empty).toContainText('The first bulletin is not up yet.');
    await expect(empty).toContainText(/Watch live Sundays at \d/);
    await expect(empty.getByRole('link', { name: /ask the church office/ })).toBeVisible();
  });
});

test.describe('one keyboard ring', () => {
  test.use({ viewport: PHONE });

  const ring = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        style: s.outlineStyle,
        width: parseFloat(s.outlineWidth),
        offset: parseFloat(s.outlineOffset),
        shadow: s.boxShadow,
      };
    });

  test('a link, a button and a form field each get a 2px ring, 2px off', async ({ page }) => {
    await page.goto('/contact/', { waitUntil: 'domcontentloaded' });
    await settle(page);
    const seen = new Set<string>();
    for (const sel of [
      'main a[href]:visible',
      'main button:visible',
      'main form input:visible, main form select:visible, main form textarea:visible',
    ]) {
      const el = page.locator(sel).first();
      if ((await el.count()) === 0) continue;
      await el.scrollIntoViewIfNeeded();
      await page.keyboard.press('Tab'); // move into keyboard modality first
      await el.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
      await el.focus();
      const r = await ring(page);
      expect(r, sel).not.toBeNull();
      if (!r) continue;
      seen.add(r.tag);
      expect(r.style, `${sel}: a solid ring`).toBe('solid');
      expect(r.width, `${sel}: 2px wide`).toBe(2);
      expect(r.offset, `${sel}: 2px off`).toBe(2);
      expect(r.shadow, `${sel}: no second ring from a box-shadow`).toBe('none');
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  test('under reduced motion every reveal is already showing', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: PHONE, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/about/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    const state = await page.evaluate(() => ({
      motion: document.documentElement.classList.contains('motion'),
      hidden: [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
        (e) => getComputedStyle(e).opacity !== '1',
      ).length,
    }));
    expect(state.motion, 'the motion switch stays off').toBe(false);
    expect(state.hidden, 'no [data-reveal] block starts hidden').toBe(0);
    await ctx.close();
  });
});
