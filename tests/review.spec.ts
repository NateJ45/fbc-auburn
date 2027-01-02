import { test, expect, type Page } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { CLIENT_NOTES_ACTIVE } from '../src/data/client-notes';
import { REVIEW } from '../src/data/review';
import { reviewRows, UNSURE, type ReviewState } from '../src/lib/review';
import { settle } from './helpers';

// =============================================================================
// The pastor's review page (/review/, 2027-01-01)
// =============================================================================
// One page where he looks the site over, answers what only he can, approves the design and opens
// one email with all of it, from his own phone. What is pinned here is what would cost him his
// answers or the church its privacy: the page is there only before launch and nothing public leads
// to it; an answer survives closing the tab; the phone's Back button walks the steps; and the email
// says what he said. The rules themselves are unit-tested in src/lib/review.test.ts.
//
// After launch the first test checks that the page is gone, and the rest skip themselves.
// =============================================================================

const ROWS = reviewRows(REVIEW);
const first = REVIEW.questions[0]!;
const step = (page: Page, id: string) => page.locator(`[data-rv-step="${id}"]`);
const row = (page: Page, path: string) => page.locator(`[data-rv-page="${path}"]`);
const count = (page: Page) => page.locator('[data-rv-count]');
const good = (rows: typeof ROWS) =>
  Object.fromEntries(rows.map((r) => [r.path, { good: true as const }]));

/** Puts answers on the phone, as if he had given them on an earlier visit. */
const saved = (page: Page, state: Partial<ReviewState>) =>
  page.evaluate((s) => {
    const key = Object.keys(localStorage).find((k) => k.endsWith('-review-v1'))!;
    localStorage.setItem(key, JSON.stringify(s));
  }, state);

/**
 * On to another page by a link in the site's own footer, so through its page changes. By Enter, not by
 * a press: pictures still arriving can move the footer between the aim and the click.
 */
async function wander(page: Page, path: string) {
  await page.locator(`.site-footer a[href="${path}"]:visible`).first().press('Enter');
  await page.waitForURL((url) => url.pathname === path);
}

/** The scripts this tab has fetched that hold the questions, his answers or the bar. */
function reviewScripts(page: Page) {
  const asked: Promise<string>[] = [];
  page.on('response', (answer) => {
    if (!/\.[jt]s(\?|$)/.test(answer.url())) return;
    asked.push(
      answer.text().then(
        (code) => (/review-v1|data-rvb-/.test(code) ? answer.url() : ''),
        () => '',
      ),
    );
  });
  return async () => (await Promise.all(asked)).filter(Boolean);
}

test.use({ viewport: { width: 375, height: 740 } });

test('the page is there only before launch, and nothing public leads to it', async ({
  page,
  request,
}) => {
  const answer = await request.get('/review/');
  expect(answer.status()).toBe(CLIENT_NOTES_ACTIVE ? 200 : 404);
  const index = await (await request.get('/sitemap-index.xml')).text();
  for (const [, map] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const urls = await (await request.get(new URL(map!).pathname)).text();
    expect(urls).not.toContain('/review');
  }
  await page.goto('/');
  const links = page.locator('a[href*="/review/"]:not(.fj a):not(.rvb a)');
  await expect(links).toHaveCount(0);
  await expect(page.locator('.rvb')).toBeHidden();
  if (!CLIENT_NOTES_ACTIVE) return;
  await page.goto('/review/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('main')).toHaveAttribute('data-pagefind-ignore', 'all');
  await expect(page.locator('.site-header')).toBeHidden();
});

// It is his page, so he alone pays for it: the bar's code once went to every visitor on every page
// (15 KB, 2027-01-02).
test('a visitor downloads none of it, on the first page or the next', async ({ page }) => {
  const fetched = reviewScripts(page);
  await page.goto('/');
  await wander(page, '/about/');
  await settle(page);
  expect(await fetched()).toEqual([]);
  if (!CLIENT_NOTES_ACTIVE) return;
  await page.goto('/review/');
  await settle(page);
  expect(await fetched(), 'and this test would have seen it').not.toEqual([]);
});

test.describe('before launch', () => {
  test.skip(!CLIENT_NOTES_ACTIVE, 'Launched: the page is gone.');

  test('he opens a page, says it looks good there, and comes back to his place', async ({
    page,
  }) => {
    await page.goto('/review/');
    await page.getByRole('link', { name: /^Start/ }).click();
    await expect(page).toHaveURL(/#pages$/);
    const [home, visit, belief] = ROWS as [(typeof ROWS)[0], (typeof ROWS)[0], (typeof ROWS)[0]];
    await expect(row(page, home.path)).toHaveAttribute('open', '');

    await page.getByRole('link', { name: `Open ${home.name}` }).click();
    await page.waitForURL((url) => url.pathname === home.path);
    await page.locator('.rvb').getByRole('link', { name: 'Looks good' }).click();
    await page.waitForURL(/\/review\/#pages$/);
    await expect(row(page, home.path)).toContainText('Looks good');
    await expect(row(page, visit.path)).toHaveAttribute('open', '');
    // All of that row is in front of him, buttons included, not under the strip at the foot.
    const foot = (await page.locator('[data-rv-foot]').boundingBox())!;
    const buttons = (await row(page, visit.path).locator('[data-rv-change]').boundingBox())!;
    expect(buttons.y).toBeGreaterThan(0);
    expect(buttons.y + buttons.height).toBeLessThan(foot.y);
    await expect(count(page)).toHaveText(/^1 of /);

    // The same answers from the list itself: one tap for good, one box for a change.
    await row(page, visit.path).getByRole('button', { name: 'Change something' }).click();
    await expect(row(page, visit.path).getByLabel('What should change?')).toBeFocused();
    await expect(count(page)).toHaveText(/^1 of /);
    await page.keyboard.type('The van, too');
    await expect(count(page)).toHaveText(/^2 of /);
    await row(page, visit.path).getByRole('button', { name: 'Keep this' }).click();
    await expect(row(page, belief.path)).toHaveAttribute('open', '');
    await expect(row(page, visit.path)).not.toHaveAttribute('open', '');
    await expect(page.locator('[data-rv-next]')).toHaveText('Skip to the questions');
    await row(page, belief.path).getByRole('button', { name: belief.good! }).click();
    await expect(row(page, belief.path)).toContainText('Approved');
  });

  test('after the last page, the button to the questions takes over', async ({ page }) => {
    const last = ROWS.at(-1)!;
    await page.goto('/review/');
    await saved(page, { pages: good(ROWS.slice(0, -1)) });
    await page.goto('/review/#pages');
    await page.reload();
    const onward = page.locator('[data-rv-next]');
    await expect(onward).toHaveText('Skip to the questions');
    await row(page, last.path).getByRole('button', { name: 'Change something' }).click();
    await row(page, last.path).getByLabel('What should change?').fill('One word');
    await row(page, last.path).getByRole('button', { name: 'Keep this' }).click();
    await expect(row(page, last.path)).not.toHaveAttribute('open', '');
    await expect(onward).toHaveText('On to the questions');
    await expect(onward).toBeFocused();
  });

  test('closing the tab half way loses nothing, and Carry on goes to the next thing', async ({
    page,
    context,
  }) => {
    await page.goto('/review/');
    await saved(page, { pages: good(ROWS) });
    await page.goto('/review/#q-stairs');
    await page.reload();
    await page.getByLabel('About how many').fill('12');
    await page.close();

    const again = await context.newPage();
    await again.goto('/review/');
    await expect(count(again)).toHaveText(new RegExp(`^${ROWS.length + 1} of `));
    await expect(again.getByRole('heading', { name: /^Welcome back/ })).toBeVisible();
    await again.getByRole('link', { name: 'Carry on' }).click();
    await expect(again).toHaveURL(new RegExp(`#q-${first.id}$`));
    await expect(again.getByText(first.ask)).toBeFocused();
    await again.goto('/review/#q-stairs');
    await expect(again.getByLabel('About how many')).toHaveValue('12');
  });

  test('the church’s mark is laid as he goes, and the last brick waits for his approval', async ({
    page,
  }) => {
    await page.goto('/review/');
    const bricks = page.locator('[data-rv-brick]');
    const laid = page.locator('[data-rv-brick][data-laid]');
    await expect(laid).toHaveCount(0);
    await saved(page, {
      pages: good(ROWS),
      answers: Object.fromEntries(REVIEW.questions.map((q) => [q.id, { pick: UNSURE }])),
    });
    await page.reload();
    const all = await bricks.count();
    expect(await laid.count()).toBeGreaterThan(all / 2);
    expect(await laid.count()).toBeLessThan(all);
    await page.getByRole('link', { name: 'Carry on' }).click();
    await expect(page).toHaveURL(/#send$/);
    await page.getByRole('radio', { name: 'Yes, I approve the design' }).check();
    await expect(laid).toHaveCount(all);
    await expect(count(page)).toHaveText(/^All /);
    await expect(page.locator('[data-rv-left]')).toBeHidden();
  });

  test('with one question left, the last step says so and leads to it', async ({ page }) => {
    await page.goto('/review/');
    const [missed, ...rest] = [...REVIEW.questions].reverse();
    await saved(page, {
      pages: good(ROWS),
      answers: Object.fromEntries(rest.map((q) => [q.id, { pick: UNSURE }])),
    });
    await page.goto('/review/#send');
    await page.reload();
    await expect(page.locator('[data-rv-left]')).toContainText('Still blank: 1 question.');
    await page.getByRole('link', { name: 'Go back to it' }).click();
    await expect(page.getByText(missed!.ask)).toBeVisible();
  });

  test('the phone’s Back button walks back through the steps', async ({ page }) => {
    await page.goto('/review/');
    await page.getByRole('link', { name: /Answer a few questions/ }).click();
    await expect(page.getByText(first.ask)).toBeVisible();
    await page.getByRole('link', { name: 'Next' }).click();
    await expect(page.getByText(REVIEW.questions[1]!.ask)).toBeVisible();
    await page.goBack();
    await expect(page.getByText(first.ask)).toBeVisible();
    await expect(page.getByText(REVIEW.questions[1]!.ask)).toBeHidden();
  });

  test('the email holds what he said, and a long one is pasted', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`/review/#q-${first.id}`);
    await page.locator(`[data-rv-q="${first.id}"]`).getByLabel(first.options![1]!.label).check();
    await page.getByLabel(first.options![1]!.box!).fill('Make the cross bigger');
    await page.goto('/review/#send');
    await page.getByRole('radio', { name: /^Yes, once the changes/ }).check();

    const open = page.locator('[data-rv-send]');
    await expect(page.locator('[data-rv-left]')).toContainText(`${ROWS.length} pages`);
    await page.getByText('Read the email first').click();
    await expect(page.locator('[data-rv-email]')).toContainText('Make the cross bigger');
    await page.goto(`/review/#q-${first.id}`);
    await page.getByLabel(first.options![1]!.box!).fill('Bigger. '.repeat(400));
    await page.goto('/review/#send');
    await open.click();
    await expect(page.locator('[data-rv-sent]')).toContainText('answers are copied');
    await expect(open).toHaveText('Open the email and paste');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('Yes, once the changes I asked for are made.');
    expect(copied).toContain('The logo: Change something: Bigger.');
  });

  for (const at of ['start', 'pages', `q-${first.id}`, 'q-children-945', 'photos', 'send']) {
    test(`${at}: no axe violations, and it fits a 320px phone`, async ({ page }) => {
      await page.goto(`/review/#${at}`);
      await settle(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
        [],
      );
      await page.setViewportSize({ width: 320, height: 640 });
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(wide).toBeLessThanOrEqual(320);
    });
  }

  test('the bar on a page he opened fits, and is accessible', async ({ page }) => {
    await page.goto('/review/#pages');
    await page.getByRole('link', { name: `Open ${ROWS[0]!.name}` }).click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.getByRole('button', { name: 'Change something' }).click();
    await page.getByLabel('What should change on this page?').fill('A bigger welcome');
    const { violations } = await new AxeBuilder({ page }).include('.rvb').analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
    await page.getByRole('link', { name: 'Keep this and go back' }).click();
    await expect(row(page, '/')).toContainText('Change noted');
  });

  test('the bar stays with him when he wanders on to other pages', async ({ page }) => {
    await page.goto('/review/#pages');
    await page.getByRole('link', { name: `Open ${ROWS[0]!.name}` }).click();
    await page.waitForURL((url) => url.pathname === ROWS[0]!.path);
    const bar = page.locator('.rvb');
    await expect(bar).toContainText(ROWS[0]!.name);
    for (const path of ['/about/', '/give/']) {
      await wander(page, path);
      await expect(bar).toBeVisible();
      await expect(bar).toContainText(ROWS.find((r) => r.path === path)!.name);
    }
    await bar.getByRole('link', { name: 'Looks good' }).click();
    await expect(row(page, '/give/')).toContainText('Looks good');
  });

  test('it can all be done from a keyboard, and nothing moves when motion is turned down', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/review/#q-${first.id}`);
    await page.locator(`[data-rv-q="${first.id}"] input`).first().focus();
    await page.keyboard.press('Space');
    await expect(count(page)).toHaveText(/^1 of /);
    const moving = await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running').length,
    );
    expect(moving).toBe(0);
    await page.keyboard.press('ArrowDown');
    await expect(
      page.locator(`[data-rv-q="${first.id}"]`).getByLabel(first.options![1]!.label),
    ).toBeChecked();
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(first.options![1]!.box!)).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Next' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByText(REVIEW.questions[1]!.ask)).toBeFocused();
    await expect(step(page, 'questions')).toBeVisible();
  });
});
