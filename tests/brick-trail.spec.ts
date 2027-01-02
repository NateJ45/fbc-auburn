// The faint brick path behind the inner pages (src/scripts/brick-trail.ts, 2027-01-02): it is led
// round the words, so no brick may ever lie under a heading, a sentence or a control. It was a
// string of stepping stones that drifted under body text once (2026-10-17) and read as petals.
import { test, expect, type Page } from '@playwright/test';

/** Every corner of every brick that lies on a word or a control, as "x,y in <tag>". */
const onWords = (page: Page) =>
  page.evaluate(() => {
    const svg = document.querySelector('main > svg.bgpath')!;
    const box = svg.getBoundingClientRect();
    const words = [
      ...document.querySelectorAll(
        'main :is(h1, h2, h3, h4, p, li, a, button, input, textarea, select, blockquote)',
      ),
    ]
      .map((el) => ({ tag: el.tagName, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width && r.height);
    const hits: string[] = [];
    for (const path of svg.querySelectorAll('path')) {
      for (const m of path.getAttribute('d')!.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)) {
        const x = Number(m[1]) + box.left;
        const y = Number(m[2]) + box.top;
        const hit = words.find(({ r }) => x > r.left && x < r.right && y > r.top && y < r.bottom);
        if (hit) hits.push(`${Math.round(x)},${Math.round(y)} in ${hit.tag}`);
      }
    }
    return hits;
  });

for (const [path, width] of [
  ['/ministries/', 1280],
  ['/what-we-believe/', 1280],
  ['/ministries/', 768],
] as const) {
  test(`${path} at ${width}: the brick path goes round the words`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${path}?still`);
    await page.evaluate(() => document.fonts.ready);
    const svg = page.locator('main > svg.bgpath');
    await expect(svg).toBeAttached({ timeout: 15_000 });
    // Late pictures move the words; the path is laid again once the page has settled.
    await page.waitForTimeout(600);
    expect(await onWords(page)).toEqual([]);
    // With motion off it is all there at once, and it never makes the page wider.
    await expect(svg.locator('path:not(.in)')).toHaveCount(0);
    if (width > 1000) expect(await svg.locator('path').count()).toBeGreaterThan(8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

// Search is built in code, so it asks for no path whatever the content is; a phone has no room.
for (const [what, path, width] of [
  ['a page that does not ask for the path', '/search/', 1280],
  ['a phone', '/ministries/', 375],
] as const) {
  test(`${what} never fetches its script`, async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (r) => asked.push(r.url()));
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await page.waitForTimeout(2500);
    expect(asked.filter((u) => u.includes('brick-trail'))).toEqual([]);
    await expect(page.locator('main > svg.bgpath')).toHaveCount(0);
  });
}
