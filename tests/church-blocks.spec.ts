// FBC Auburn only (not a canonical copy): the church section library on the /styleguide/sections/
// wall (src/sanity/schemaTypes/churchSections.ts, 2026-10-18). Each block renders and behaves,
// the wall has no horizontal scroll at 320px, and axe finds nothing in the library's blocks.
//
// The wall's facts-fed blocks read Church facts, which differ between a build with the Sanity
// project (CI) and one without (a fresh clone). The checks below hold for both: the calendar
// buttons block is the one that may draw nothing (no calendar feed), and it is checked only when
// it is there.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page } from '@playwright/test';

const WALL = '/styleguide/sections/';
const IMAGE = 'tests/visual/fixtures/layout-hero.jpg';

const ALWAYS = [
  'serviceTimesSection',
  'mapSection',
  'beliefsSection',
  'timelineSection',
  'accordionSection',
  'tabsSection',
  'scriptureSection',
  'noticeSection',
  'countdownSection',
  'givingSection',
  'livestreamSection',
  'eventsSection',
  'newsletterSection',
  'progressSection',
  'affiliationsSection',
  'buttonRowSection',
  'contactCardSection',
  'columnsSection',
  'photoSection',
  'formSection',
];

async function openWall(page: Page, formReady = true): Promise<void> {
  await page.route('**/cdn.sanity.io/**', (r) =>
    r.fulfill({ path: IMAGE, contentType: 'image/jpeg' }),
  );
  // A static server has no /api/form/; answer the readiness check the way the Worker would.
  await page.route('**/api/form/**', (r) =>
    r.request().method() === 'GET'
      ? r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ready: formReady }) })
      : r.fulfill({ contentType: 'application/json', body: '{"ok":true}' }),
  );
  await page.goto(WALL, { waitUntil: 'domcontentloaded' });
  await settle(page);
}

// Three maps: towns on the drawing, no ways in, and towns the drawing does not have. Three rows of
// columns: plain, with drawings, and as a brick wall.
const EXAMPLES: Record<string, number> = { mapSection: 3, columnsSection: 3 };

const block = (page: Page, type: string) => page.locator(`[data-church-block="${type}"]`);

test.describe('church section library', () => {
  test('every block renders on the wall', async ({ page }) => {
    await openWall(page);
    for (const type of ALWAYS) {
      await expect(block(page, type), type).toHaveCount(EXAMPLES[type] ?? 1);
    }
  });

  test('columns with drawings stand on one street; a phone walks along it (2027-01-02)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openWall(page);
    const street = page.locator('.cb-street');
    // The pictures share a ground line, and the words under them start level.
    const lines = () =>
      street.evaluate((el) => {
        const round = (n: number) => Math.round(n);
        const cols = [...el.querySelectorAll('.cb-col')];
        const spread = (of: (c: Element) => number) => {
          const all = cols.map((c) => round(of(c)));
          return Math.max(...all) - Math.min(...all);
        };
        return {
          ground: spread((c) => c.querySelector('img')!.getBoundingClientRect().bottom),
          title: spread((c) => c.querySelector('.cb-title')!.getBoundingClientRect().top),
          words: spread((c) => c.querySelector('.cb-prose p')!.getBoundingClientRect().top),
        };
      });
    expect(await lines()).toEqual({ ground: 0, title: 0, words: 0 });
    await expect(street).not.toHaveAttribute('tabindex');

    await page.setViewportSize({ width: 375, height: 800 });
    await expect(street).toHaveAttribute('tabindex', '0');
    expect(await lines()).toEqual({ ground: 0, title: 0, words: 0 });
    // The second picture is already in sight, and the arrow keys walk the row.
    const second = await street.locator('.cb-col').nth(1).boundingBox();
    expect(second!.x).toBeLessThan(375 - 24);
    await street.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => street.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test('columns as a brick wall: no brick covers another, the words stay inside (2027-01-02)', async ({
    page,
  }) => {
    for (const width of [1280, 768, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await openWall(page);
      const faults = await page.locator('.cb-wall').evaluate((wall) => {
        const out: string[] = [];
        const bricks = [...wall.querySelectorAll('.cb-wall__brick')];
        const boxes = bricks.map((b) => b.getBoundingClientRect());
        boxes.forEach((a, i) => {
          for (const b of boxes.slice(i + 1))
            if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
              out.push(`brick ${i + 1} lies over another`);
          for (const words of bricks[i].querySelectorAll('.cb-title, .cb-prose > *')) {
            const w = words.getBoundingClientRect();
            if (w.top < a.top || w.bottom > a.bottom || w.left < a.left || w.right > a.right)
              out.push(`words leave brick ${i + 1}`);
          }
        });
        return out;
      });
      expect(faults, `at ${width}px`).toEqual([]);
    }
  });

  test('a large quotation is set tight, not at the reading line height (2027-01-02)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openWall(page);
    const loose = await page.locator('.statement__words p').evaluateAll((all) =>
      all
        .map((p) => {
          const s = getComputedStyle(p);
          return {
            size: parseFloat(s.fontSize),
            ratio: parseFloat(s.lineHeight) / parseFloat(s.fontSize),
          };
        })
        .filter((p) => p.size > 40 && p.ratio > 1.2),
    );
    expect(loose).toEqual([]);
  });

  test('fold-out answers open, tabs switch, and the verse links to BibleGateway', async ({
    page,
  }) => {
    await openWall(page);
    const acc = block(page, 'accordionSection');
    const first = acc.locator('details').first();
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');

    const tabs = block(page, 'tabsSection');
    const buttons = tabs.getByRole('tab');
    await expect(buttons).toHaveCount(3);
    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.getByRole('tabpanel')).toHaveCount(1);
    await buttons.nth(1).press('ArrowRight');
    await expect(buttons.nth(2)).toBeFocused();

    const ref = block(page, 'scriptureSection').getByRole('link');
    await expect(ref).toHaveAttribute(
      'href',
      /biblegateway\.com\/passage\/\?search=Psalm%2046%3A1&version=CSB/,
    );
  });

  test('dated blocks: the notice shows, the countdown counts, the progress bar reads', async ({
    page,
  }) => {
    await openWall(page);
    await expect(block(page, 'noticeSection')).toContainText('Urgent');
    const days = block(page, 'countdownSection').locator('[data-days]');
    await expect(days).toBeVisible();
    expect(Number(await days.textContent())).toBeGreaterThan(0);
    const bar = block(page, 'progressSection').getByRole('progressbar');
    await expect(bar).toHaveAttribute('aria-valuenow', '36');
    await expect(block(page, 'progressSection')).toContainText('$18,250');
  });

  // 2027-01-02: the drawing of the church's own sign beside the Contact form (ChurchSign.astro).
  test('the sign beside the Contact form answers the choice, and says thank you by name', async ({
    page,
  }) => {
    await page.route('**/api/contact/**', (r) =>
      r.fulfill({ contentType: 'application/json', body: '{"ok":true,"success":true}' }),
    );
    await openWall(page);
    const form = page.locator('#write');
    const sign = form.locator('[data-church-sign]');
    await sign.scrollIntoViewIfNeeded();
    await expect(sign.locator('.csign__row')).toHaveText(['COME AND', 'SAY HELLO']);
    await form.getByRole('radio', { name: 'I am planning to visit' }).check();
    await expect(sign.locator('.csign__row')).toHaveText(['SEE YOU', 'SUNDAY']);
    await form.getByLabel(/^Name/).fill('Maria Lopez');
    await form.getByLabel(/^Email/).fill('maria@example.org');
    await form.getByLabel(/^Your message/).fill('We would love to come.');
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(sign.locator('.csign__row')).toHaveText(['THANK YOU', 'MARIA']);
  });

  test('the live stream video loads only when played', async ({ page }) => {
    await page.route(/youtube-nocookie\.com\/embed/, (r) =>
      r.fulfill({ contentType: 'text/html', body: '<html><body>stand-in</body></html>' }),
    );
    await openWall(page);
    const live = block(page, 'livestreamSection');
    await expect(live.locator('iframe')).toHaveCount(0);
    await live.getByRole('button', { name: /Play the video/ }).click();
    await expect(live.locator('iframe')).toHaveCount(1);
  });

  test('Give: the address for the envelope is copied, or selected when it cannot be', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const held = window as unknown as { copied?: string; refuse?: boolean };
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (words: string) => {
            if (held.refuse) throw new Error('not allowed');
            held.copied = words;
          },
        },
      });
    });
    await page.goto(WALL);
    const mail = page.locator('[data-church-block="givingSection"] li', {
      has: page.locator('address'),
    });
    const address = (await mail.first().locator('address').innerText()).trim();
    const copy = mail.first().getByRole('button', { name: 'Copy the address' });
    await copy.click();
    await expect(mail.first().getByRole('button')).toHaveText('Copied');
    expect(await page.evaluate(() => (window as unknown as { copied?: string }).copied)).toBe(
      address,
    );
    await expect(copy).toBeVisible({ timeout: 5000 });
    await page.evaluate(() => ((window as unknown as { refuse?: boolean }).refuse = true));
    await copy.click();
    await expect(mail.first().getByRole('button')).toHaveText('Press and hold to copy it');
    expect((await page.evaluate(() => getSelection()?.toString() ?? '')).trim()).toBe(address);
  });

  test('the form checks required answers, then sends', async ({ page }) => {
    await openWall(page);
    const form = block(page, 'formSection');
    await form.getByRole('button', { name: 'Sign me up' }).click();
    await expect(form.getByText('Please tell us your name.')).toBeVisible();
    await form.getByLabel('Your name').fill('Test visitor');
    await form.getByLabel('Your email').fill('test@example.org');
    await form
      .getByRole('group', { name: 'Which would you like to help with?' })
      .getByRole('radio', { name: 'Kitchen' })
      .check();
    await form.getByRole('button', { name: 'Sign me up' }).click();
    await expect(form.locator('[data-cb-done]')).toBeVisible();
  });

  test('a date and "tick any that apply" are labelled and post their answers (2026-10-26)', async ({
    page,
  }) => {
    await openWall(page);
    const seen: { body?: { answers?: unknown[] } } = {};
    await page.route('**/api/form/', (r) => {
      if (r.request().method() === 'POST') seen.body = r.request().postDataJSON();
      return r.fulfill({ contentType: 'application/json', body: '{"ok":true}' });
    });
    const form = block(page, 'formSection');
    // The tick list is a group named by its question, with a box per choice.
    const ticks = form.getByRole('group', { name: /Which Sundays could you help\?/ });
    await expect(ticks.getByRole('checkbox')).toHaveCount(4);
    await ticks.getByLabel('Second Sunday').check();
    await ticks.getByLabel('Fourth Sunday').check();
    // The date box is a real date input, with today as its earliest day.
    const date = form.getByLabel(/When could you start\?/);
    await expect(date).toHaveAttribute('type', 'date');
    await expect(date).toHaveAttribute('min', /^\d{4}-\d{2}-\d{2}$/);
    await date.fill('2099-01-04');
    await form.getByLabel('Your name').fill('Test visitor');
    await form.getByLabel('Your email').fill('test@example.org');
    await form
      .getByRole('group', { name: 'Which would you like to help with?' })
      .getByRole('radio', { name: 'Kitchen' })
      .check();
    await form.getByRole('button', { name: 'Sign me up' }).click();
    await expect(form.locator('[data-cb-done]')).toBeVisible();
    expect(seen.body?.answers?.[4]).toEqual(['Second Sunday', 'Fourth Sunday']);
    expect(seen.body?.answers?.[5]).toBe('2099-01-04');
  });

  test('the form says "email us instead" while forms cannot be delivered', async ({ page }) => {
    await openWall(page, false);
    const form = block(page, 'formSection');
    await expect(form.locator('[data-cb-unavailable]')).toBeVisible();
    await expect(form.locator('form')).toBeHidden();
  });

  test('calendar buttons, when the church has a calendar feed, point at the feed', async ({
    page,
  }) => {
    await openWall(page);
    const sub = block(page, 'calendarSubscribeSection');
    if ((await sub.count()) === 0) return;
    await expect(sub.getByRole('link', { name: /Google Calendar/ })).toHaveAttribute(
      'href',
      /calendar\.google\.com\/calendar\/r\?cid=webcal/,
    );
    await expect(sub.getByRole('link', { name: 'Apple Calendar' })).toHaveAttribute(
      'href',
      /^webcal:\/\//,
    );
  });

  test('no horizontal scroll at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openWall(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('axe finds nothing in the library blocks', async ({ page }) => {
    await openWall(page);
    const results = await new AxeBuilder({ page }).include('[data-church-block]').analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  });
});
