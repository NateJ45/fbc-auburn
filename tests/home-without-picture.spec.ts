// FBC Auburn only (not a canonical copy): Home's opening with no picture in it (2027-01-02).
//
// Launch takes every stand-in away (src/lib/stand-in.ts). Until the church's own photo or clip is in, the
// welcome then stands on plain dark brown, and the menu over it stays white. Here the picture is taken out
// in the browser, so a change that would make the menu hard to read on launch day shows up before it.
import { test, expect } from './fixtures';
import { settle } from './helpers';

for (const width of [375, 1280]) {
  test(`Home without a picture: the menu still reads at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/', { waitUntil: 'load' });
    await settle(page);
    const words = await page.evaluate(() => {
      const opening = document.querySelector('.hb-hero')!;
      opening.querySelectorAll('img, video, [data-stand-in]').forEach((el) => el.remove());

      const rgba = (colour: string) => (colour.match(/[\d.]+/g) ?? []).map(Number);
      const light = (colour: string) => {
        const [r, g, b] = rgba(colour).map((v) =>
          v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
        );
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const solid = (el: Element) => {
        const colour = getComputedStyle(el).backgroundColor;
        return colour.startsWith('rgb(') ? colour : '';
      };
      return [...document.querySelectorAll<HTMLElement>('.site-header :is(a, summary, button)')]
        .filter((el) => el.checkVisibility() && el.innerText.trim())
        .map((el) => {
          const box = el.getBoundingClientRect();
          // What lies under the word, from the top down, until something is painted solid.
          const under = document
            .elementsFromPoint(box.left + box.width / 2, box.top + box.height / 2)
            .map(solid)
            .find(Boolean);
          const [a, b] = [light(getComputedStyle(el).color), light(under ?? 'rgb(255, 255, 255)')];
          const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          return { word: el.innerText.trim(), under, ratio };
        });
    });
    expect(words.length).toBeGreaterThan(0);
    expect(words.filter((w) => w.ratio < 4.5)).toEqual([]);
  });
}
