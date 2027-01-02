// What stands behind Home's welcome (the Studio's choice on the Opening banner): a photo or a film, or
// the church at dusk (home/ChurchAtDusk.astro). The drawing is checked on /styleguide/home-dusk/, which
// has fixed words and a photo and film it must not use, so these hold whichever one Home shows today.
import sharp from 'sharp';
import { test, expect, type Page } from './fixtures';

const DUSK = '/styleguide/home-dusk/';
const FILM = '/styleguide/home-hero/';

test.describe('each choice draws its own opening', () => {
  test('the church at dusk: the drawing and the words, and no photo or film is fetched', async ({
    page,
  }) => {
    const films: string[] = [];
    page.on('request', (r) => {
      if (/\.(mp4|webm)(\?|$)/.test(r.url())) films.push(r.url());
    });
    await page.goto(DUSK, { waitUntil: 'load' });
    const hero = page.locator('.hb-hero');
    await expect(hero.locator('.hb-dusk svg').first()).toBeVisible();
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText('Come as you are.');
    await expect(hero.locator('.hb-actions > a')).toHaveCount(2);
    await expect(hero).toHaveAttribute('data-photo', 'no');
    for (const none of ['img', 'video', '.hb-hero__shot'])
      await expect(hero.locator(none)).toHaveCount(0);
    await page.waitForTimeout(600);
    expect(films).toEqual([]);
  });

  test('a photo or a film: no drawing', async ({ page }) => {
    await page.goto(FILM, { waitUntil: 'load' });
    await expect(page.locator('.hb-hero')).toHaveAttribute('data-photo', 'yes');
    await expect(page.locator('.hb-dusk')).toHaveCount(0);
  });

  test('Home itself never draws both', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    const drawn = await page.locator('.hb-hero .hb-dusk').count();
    if (drawn) await expect(page.locator('.hb-hero')).toHaveAttribute('data-photo', 'no');
    expect(drawn).toBeLessThanOrEqual(1);
  });
});

test('every lit window is a group on Ministries, in the same order', async ({ page }) => {
  const rooms = (path: string) =>
    page
      .goto(path, { waitUntil: 'load' })
      .then(() =>
        page.locator('.cw-scene').evaluateAll((all) => all.map((g) => g.innerHTML.trim())),
      );
  const onMinistries = await rooms('/ministries/');
  const names = await page.locator('.cw li').count();
  test.skip(names === 0, 'Ministries has no groups the building can hold');
  expect(onMinistries).toHaveLength(names);
  expect(await rooms(DUSK)).toEqual(onMinistries);
});

test.describe('the light comes on once, and the words stand still', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 800 } });

  test('a second and a half at most, and nothing a visitor reads or presses moves', async ({
    page,
  }) => {
    await page.goto(DUSK, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const seen = await page.evaluate(() => {
      const hero = document.querySelector('.hb-hero')!;
      const timed = hero
        .getAnimations({ subtree: true })
        .filter((a) => a.timeline instanceof DocumentTimeline);
      const where = () =>
        [...hero.querySelectorAll('.hb-h1, .hb-intro, .hb-actions > a, .hb-hero__card')].map(
          (e) => {
            const r = e.getBoundingClientRect();
            const o = getComputedStyle(e).opacity;
            return [r.left, r.top, r.width, r.height].map(Math.round).join(' ') + ' ' + o;
          },
        );
      const ends = timed.map((a) => Number(a.effect!.getComputedTiming().endTime));
      for (const a of timed) {
        a.pause();
        a.currentTime = 0;
      }
      const first = where();
      for (const a of timed) a.finish();
      return { first, last: where(), longest: Math.max(0, ...ends) };
    });
    expect(seen.first.length).toBeGreaterThanOrEqual(5);
    expect(seen.last).toEqual(seen.first);
    expect(seen.first.every((s) => s.endsWith(' 1'))).toBe(true);
    expect(seen.longest).toBeLessThanOrEqual(1500);
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the lights are simply on', async ({ page }) => {
    await page.goto(DUSK, { waitUntil: 'load' });
    const drawing = page.locator('.hb-dusk');
    expect(await drawing.evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
    await expect(drawing.locator('.dusk-light')).toHaveCSS('opacity', '1');
    for (const scene of await drawing.locator('.cw-scene').all())
      await expect(scene).toHaveCSS('opacity', '1');
  });
});

/** The five widths the drawing was checked by eye at, and the short laptop screen that is tightest. */
const SCREENS = [
  [320, 568],
  [375, 667],
  [768, 1024],
  [1024, 768],
  [1280, 720],
  [1920, 1080],
] as const;

/** The least contrast between each line of the welcome and the picture actually painted behind it, and where it is. */
async function worstContrast(page: Page): Promise<{ ratio: number; where: string }> {
  const lines = await page.evaluate(() => {
    const copy = document.querySelector('.hb-hero__copy')!;
    const out: { words: string; color: string; box: number[] }[] = [];
    const words = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const at = words.currentNode.parentElement!;
      if (!words.currentNode.textContent?.trim() || at.closest('.hb-dusk, .hb-actions')) continue;
      const text = document.createRange();
      text.selectNodeContents(words.currentNode);
      for (const r of text.getClientRects())
        out.push({
          words: words.currentNode.textContent.trim().slice(0, 30),
          color: getComputedStyle(at).color,
          box: [r.left, r.top, r.right, r.bottom],
        });
    }
    // The picture alone is painted for the measuring.
    const away = document.createElement('style');
    away.textContent = '.hb-hero__copy * { color: transparent !important; }';
    document.head.append(away);
    return out;
  });
  expect(lines.length).toBeGreaterThanOrEqual(3);
  const { data, info } = await sharp(await page.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const linear = (v: number) =>
    v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
  const light = ([r, g, b]: number[]) =>
    0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  const worst = { ratio: Infinity, where: '' };
  for (const { words, color, box } of lines) {
    const ink = light(color.match(/[\d.]+/g)!.map(Number));
    for (let y = Math.max(0, Math.floor(box[1])); y < Math.min(info.height, box[3]); y++)
      for (let x = Math.max(0, Math.floor(box[0])); x < Math.min(info.width, box[2]); x++) {
        const i = (y * info.width + x) * 3;
        const ground = light([data[i], data[i + 1], data[i + 2]]);
        const ratio = (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05);
        if (ratio < worst.ratio) {
          worst.ratio = ratio;
          worst.where = `"${words}" (${box.map(Math.round)}) at ${x},${y} on rgb ${[...data.subarray(i, i + 3)]}`;
        }
      }
  }
  return worst;
}

for (const [width, height] of SCREENS) {
  test(`${width} by ${height}: the steeple is clear of the menu, the button is on the first screen, and the words read where the light crosses them`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(DUSK, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const at = await page.evaluate(() => {
      const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
      return {
        bar: box('.site-header').bottom,
        tip: box('.hb-dusk .cw > svg').top,
        building: Object.values(box('.hb-dusk').toJSON()).map(Number).map(Math.round).join(' '),
        button: box('.hb-actions > a').bottom,
        over: document.documentElement.scrollWidth - window.innerWidth,
      };
    });
    expect(at.tip).toBeGreaterThanOrEqual(at.bar);
    expect(at.button).toBeLessThanOrEqual(height);
    expect(at.over).toBeLessThanOrEqual(0);
    const { ratio, where } = await worstContrast(page);
    expect(ratio, `${where}; the building ${at.building}`).toBeGreaterThanOrEqual(4.5);
  });
}
