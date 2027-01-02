// FBC Auburn only (not a canonical copy): an invitation, from the member's phone to the friend's
// (2027-01-02). /invite/ makes a card and a message; /come/ and /come/wednesday/ greet the friend by the
// name in the link. The name may travel only after the # in the address, is shown as plain text, and
// is never counted. The rules themselves are unit tested (src/lib/invite*.test.ts); this is the real
// pages in a real browser.
import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { settle } from './helpers';
import type { Page } from '@playwright/test';

const PHONE =
  'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

async function openMaker(page: Page): Promise<void> {
  await page.goto('/invite/', { waitUntil: 'domcontentloaded' });
  // The card is drawn once its lettering and the church are in.
  await expect(page.locator('[data-invite-card]')).toHaveAttribute('data-drawn', 'true', {
    timeout: 15_000,
  });
}

/** What the text message would say. */
const message = async (page: Page): Promise<string> => {
  const href = await page.getByRole('link', { name: 'Send by text' }).getAttribute('href');
  expect(href).toMatch(/^sms:\?&body=/);
  return decodeURIComponent(href!.slice('sms:?&body='.length));
};

test.describe('the member’s phone', () => {
  test.use({ userAgent: PHONE, viewport: { width: 390, height: 844 }, hasTouch: true });

  test('this Sunday is ready to send; a name and another day change the card and the message', async ({
    page,
  }) => {
    await openMaker(page);
    await expect(page.getByRole('radio', { name: 'This Sunday' })).toBeChecked();
    const first = await message(page);
    expect(first).toMatch(/Sunday, \w+ \d+, 11:00 am/);
    expect(first).toContain('4241 Hamilton-Scipio Road');
    expect(first).toMatch(/\/come\/$/);

    await page.getByLabel('Your first name').fill("Ruth O'Dell");
    await expect(page.locator('[data-invite-card]')).toHaveAttribute('alt', /From Ruth O’Dell/);
    expect(await message(page)).toMatch(/\/come\/#from=Ruth%20O%27Dell$/);

    await page.getByRole('radio', { name: 'Wednesday night' }).check();
    await expect(page.locator('[data-invite-card]')).toHaveAttribute('alt', /Wednesday, \w+ \d+/);
    expect(await message(page)).toMatch(/\/come\/wednesday\/#from=Ruth%20O%27Dell$/);
  });

  test('samples are never offered', async ({ page }) => {
    await openMaker(page);
    await expect(page.getByRole('radio')).toHaveCount(2);
  });

  test('a press says what happened, under the button, and is counted without the name', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.addInitScript(() => {
      const sent: unknown[] = [];
      Object.assign(window, { sent, gtag: (...a: unknown[]) => sent.push(a) });
    });
    await openMaker(page);
    await page.getByLabel('Your first name').fill('Ruth');
    await page.getByRole('button', { name: 'Copy the words' }).click();
    await expect(page.getByRole('button', { name: 'Copy the words' }).locator('+ *')).toHaveText(
      /^Copied\./,
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('#from=Ruth');
    expect(JSON.stringify(await page.evaluate(() => (window as never)['sent']))).not.toContain(
      'Ruth',
    );
  });

  test('the sheet to print holds four cards, and goes away after', async ({ page }) => {
    await page.addInitScript(() => (window.print = () => {}));
    await openMaker(page);
    await page.getByRole('button', { name: 'Print four to a page' }).click();
    await expect(page.locator('.im-sheet img')).toHaveCount(4);
    // The page listens for the end of printing only once the four pictures are decoded: this class goes
    // on right before the print window opens, so an "afterprint" sent sooner went unheard (2027-01-02).
    await expect(page.locator('html')).toHaveClass(/im-printing/);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('.im-sheet')).toHaveCount(0);
  });

  test('without JavaScript this Sunday can still be sent', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/invite/', { waitUntil: 'domcontentloaded' });
    expect(await message(page)).toMatch(/What to expect: https?:\/\/\S+\/come\/$/);
    await context.close();
  });
});

test.describe('the friend’s page', () => {
  test('greets with the name, and takes it out of the address', async ({ page }) => {
    await page.goto('/come/#from=Ruth', { waitUntil: 'domcontentloaded' });
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Ruth would love to see you this Sunday.');
    expect(page.url()).toMatch(/\/come\/$/);
    await expect(page.locator('main')).toContainText('11:00 am');
    await expect(page.locator('main')).toContainText('4241 Hamilton-Scipio Road');
    // A refresh still knows who asked.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(h1).toHaveText('Ruth would love to see you this Sunday.');
  });

  test('Wednesday has a page of its own', async ({ page }) => {
    await page.goto('/come/wednesday/#from=Ruth', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Ruth would love to see you Wednesday night.',
    );
    await expect(page.locator('main')).toContainText('6:00 pm');
  });

  test('anything that is not a short plain name is left out', async ({ page }) => {
    for (const bad of [
      '',
      '%3Cimg%20src%3Dx%20onerror%3D%22window.hurt%3D1%22%3E',
      'https%3A%2F%2Fexample.com',
      'Call%20555%200100',
      'A%20very%20long%20name%20that%20goes%20on',
      '%E0%A4%A',
    ]) {
      await page.goto('about:blank');
      await page.goto('/come/#from=' + bad, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('You’re invited.');
      expect(page.url(), bad).toMatch(/\/come\/$/);
    }
    expect(await page.evaluate(() => 'hurt' in window)).toBe(false);
  });

  test('stays out of search', async ({ page, request }) => {
    for (const path of ['/come/', '/come/wednesday/']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
        'content',
        /noindex/,
      );
    }
    const map = await request.get('/sitemap-0.xml');
    if (map.ok()) expect(await map.text()).not.toContain('/come/');
  });
});

for (const path of ['/invite/', '/come/#from=Ruth', '/come/wednesday/']) {
  test(`${path} has no accessibility findings and never scrolls sideways`, async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      await page.goto('about:blank');
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await settle(page);
      const { violations } = await new AxeBuilder({ page }).include('main').analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
        `${width}`,
      ).toEqual([]);
    }
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
}
