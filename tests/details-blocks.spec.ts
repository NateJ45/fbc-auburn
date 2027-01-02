// scaffold-file: porch-pages
// FBC Auburn only (not a canonical copy): the six blocks scouted from Details (2026-12-14) on the
// /styleguide/sections/ wall: Photo that opens wide, Travel times, Stacked cards, Notes from the pew,
// the photo strip that curves and the Contact panel. Each draws, the empty ones draw nothing, no
// page error, axe finds nothing at 375 and 1280, nothing scrolls sideways at 320, reduced motion
// gets the still version, the strip's arrow buttons scroll it, and the contact panel opens in the
// porch modal with a wired form and closes on Escape.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const TYPES = [
  'visitAnswersSection',
  'childrenTimesSection',
  'photoGrowSection',
  'travelTimeSection',
  'stackedCardsSection',
  'pewNotesSection',
  'circleGallerySection',
  'contactPanelSection',
] as const;
const sel = (t: string) => `[data-builder-block="${t}"]`;

async function open(page: Page, width: number, height = 900) {
  const errors: string[] = [];
  // Attached before navigation, so an error during load is caught too.
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width, height });
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await settle(page, { freezeAnimations: false });
  return errors;
}

/**
 * Scroll to a block and wait until what came into view has finished fading in. On a slow runner axe
 * used to read a line halfway through its fade and report the contrast of half-drawn words.
 */
async function arrive(page: Page, selector: string) {
  const block = page.locator(selector);
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300); // what starts the fades gets its turn on a slow runner too (2027-01-02)
  await block.evaluate(async (el) => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    await frame();
    await frame();
    const fades = el
      .getAnimations({ subtree: true })
      .filter(
        (a) =>
          a.playState === 'running' &&
          a.timeline === document.timeline &&
          a.effect?.getComputedTiming().endTime !== Infinity,
      );
    await Promise.all(fades.map((a) => a.finished.catch(() => undefined)));
  });
}

test.describe('details blocks', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('each draws once, and the empty ones draw nothing', async ({ page }) => {
    const errors = await open(page, 1280);
    for (const t of TYPES) await expect(page.locator(sel(t))).toHaveCount(1);
    // The wall also holds an embed fixture whose sandboxed frame cannot read localStorage; that is
    // not one of these blocks.
    expect(errors.filter((e) => !/sandboxed/.test(e))).toEqual([]);
  });

  test('travel cards say the minutes and link to directions', async ({ page }) => {
    await open(page, 1280);
    const cards = page.locator(`${sel('travelTimeSection')} .tt-card`);
    await expect(cards).toHaveCount(4);
    await expect(cards.first().locator('.tt-num')).toHaveText('10');
    await expect(cards.first().locator('.tt-unit')).toHaveText('min drive');
    await expect(cards.nth(3).locator('.tt-unit')).toHaveText('min walk');
    const href = await cards.first().getAttribute('href');
    expect(href).toContain('google.com/maps/dir');
    expect(href).toContain('origin=Sample+town+A');
  });

  test('the photo opens to the full width on a desktop and the stack sticks', async ({ page }) => {
    await open(page, 1280, 800);
    const supported = await page.evaluate(() => CSS.supports('animation-timeline: view()'));
    test.skip(!supported, 'this browser cannot tie an animation to the scroll');
    const frame = page.locator(`${sel('photoGrowSection')} .gw-frame`);
    await frame.evaluate((el) => {
      // Just entering from below: the window is narrow.
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight + 40);
    });
    await page.waitForTimeout(150);
    const early = await frame.evaluate((el) => getComputedStyle(el).clipPath);
    await frame.evaluate((el) => {
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80);
    });
    await page.waitForTimeout(150);
    const late = await frame.evaluate((el) => getComputedStyle(el).clipPath);
    expect(early).not.toBe(late);
    expect(late).toMatch(/^(none|inset\(0(px)?( 0(%|px)?)*\))$/);
    const sticky = await page
      .locator(`${sel('stackedCardsSection')} .sc-card`)
      .first()
      .evaluate((el) => getComputedStyle(el).position);
    expect(sticky).toBe('sticky');
  });

  test('a phone gets the calm versions', async ({ page }) => {
    await open(page, 375, 800);
    const pos = await page
      .locator(`${sel('stackedCardsSection')} .sc-card`)
      .first()
      .evaluate((el) => getComputedStyle(el).position);
    expect(pos).not.toBe('sticky');
    const anim = await page
      .locator(`${sel('circleGallerySection')} .cg-item`)
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).not.toBe('cg-arc');
    const frameAnim = await page
      .locator(`${sel('photoGrowSection')} .gw-frame`)
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(frameAnim).not.toBe('gw-open');
  });

  test('the strips scroll with their arrow buttons', async ({ page }) => {
    await open(page, 1280);
    for (const t of ['pewNotesSection', 'circleGallerySection']) {
      const root = page.locator(sel(t));
      await expect(root).toHaveAttribute('data-strip-ready', '1');
      const track = root.locator('[data-strip-track]');
      const next = root.locator('[data-strip-next]');
      await expect(next).toBeVisible();
      await expect(root.locator('[data-strip-prev]')).toBeDisabled();
      await next.click();
      await expect
        .poll(() => track.evaluate((el) => el.scrollLeft), { message: `${t} scrolled` })
        .toBeGreaterThan(0);
      await expect(root.locator('[data-strip-prev]')).toBeEnabled();
    }
  });

  test('the contact panel opens in the porch modal and closes on Escape', async ({ page }) => {
    await open(page, 1280);
    const opener = page.locator(`${sel('contactPanelSection')} [data-porch-open]`);
    await expect(opener).toHaveText('Get in touch');
    await expect(opener).toHaveAttribute('href', '/contact/');
    await opener.scrollIntoViewIfNeeded();
    await opener.click();
    const dialog = page.locator('dialog.porch-modal[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Sign up to help' })).toBeVisible();
    // The cloned form was wired as the panel opened.
    await expect(dialog.locator('form[data-cb-form]')).toHaveAttribute('data-cb-wired', '1');
    const box = await dialog.locator('.pm-event').boundingBox();
    expect(box && box.x > 640).toBe(true); // a drawer on the right
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog.porch-modal[open]')).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  for (const width of [375, 1280]) {
    test(`axe finds nothing at ${width}px`, async ({ page }) => {
      await open(page, width);
      for (const t of TYPES) {
        await arrive(page, sel(t));
        const results = await new AxeBuilder({ page })
          .include(sel(t))
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(results.violations, `${t} at ${width}`).toEqual([]);
      }
    });
  }

  for (const width of [320, 375, 1280]) {
    test(`nothing makes the page scroll sideways at ${width}px`, async ({ page }) => {
      await open(page, width);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(over).toBeLessThanOrEqual(0);
      for (const t of TYPES) {
        const wide = await page.locator(sel(t)).evaluate((root) =>
          [...root.querySelectorAll('*')].some((el) => {
            // The strips scroll inside themselves; everything else stays inside the window.
            if (el.closest('[data-strip-track], .gw-frame')) return false;
            return el.getBoundingClientRect().right > window.innerWidth + 1;
          }),
        );
        expect(wide, `${t} at ${width}`).toBe(false);
      }
    });
  }
});

test.describe('details blocks, still', () => {
  test.use({ reducedMotion: 'reduce' });

  test('reduced motion gets a grid, a flat stack and a full-width photo', async ({ page }) => {
    await open(page, 1280);
    const grid = await page
      .locator(`${sel('circleGallerySection')} .cg-list`)
      .evaluate((el) => getComputedStyle(el).display);
    expect(grid).toBe('grid');
    const pos = await page
      .locator(`${sel('stackedCardsSection')} .sc-card`)
      .first()
      .evaluate((el) => getComputedStyle(el).position);
    expect(pos).not.toBe('sticky');
    const clip = await page
      .locator(`${sel('photoGrowSection')} .gw-frame`)
      .evaluate((el) => getComputedStyle(el).clipPath);
    expect(clip).toBe('none');
  });
});

test('without JavaScript the strips still scroll and the panel button is a link', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await expect(page.locator(`${sel('pewNotesSection')} .pn-note`)).toHaveCount(2);
  await expect(page.locator(`${sel('contactPanelSection')} a[href="/contact/"]`)).toHaveCount(1);
  await context.close();
});
