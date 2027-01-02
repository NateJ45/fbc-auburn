import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHONE_SIZES, phoneCut } from './phone-cut.ts';

/** How wide the cut is drawn on a screen, which the browser works out from PHONE_SIZES. */
const drawnOn = (w: number, h: number) => {
  const [, tall] = /^max\(100vw, ([\d.]+)vh\)$/.exec(PHONE_SIZES)!;
  return Math.max(w, (h * Number(tall)) / 100);
};
/** The size a browser takes at a pixel density. */
const taken = (sizes: number[][], drawn: number, dpr: number) =>
  sizes.find(([w]) => w >= drawn * dpr) ?? sizes.at(-1)!;

test('Home on a phone: a wide photo is sharp, and only the tall piece that is seen is sent', () => {
  // The photo behind the welcome, 2400 by 1195, on a 390 by 844 screen at 3x: it was 0.7.
  const drawn = drawnOn(390, 844);
  const [width, height] = taken(phoneCut({ width: 2400, height: 1195 }).sizes, drawn, 3);
  assert.ok(width / drawn >= 1.3, `${width / drawn} file pixels for each pixel it is drawn at`);
  assert.ok(height > width, 'a portrait cut');
  // A bigger photo is no heavier: the largest cut is 800 wide.
  assert.equal(taken(phoneCut({ width: 6000, height: 4000 }).sizes, drawn, 3)[0], 800);
});

test('the phone shows the same part of the photo as it would of the whole', () => {
  const photo = { width: 2400, height: 1195 };
  for (const x of [0, 0.2, 0.5, 1]) {
    const cut = phoneCut({ ...photo, hotspot: { x, y: 0.45 } });
    // Where the left edge of a 390 by 844 screen falls on the photo, in the photo's pixels.
    const seen = (390 / 844) * photo.height;
    const ofTheWhole = x * (photo.width - seen);
    const ofTheCut = cut.left + x * (cut.width - seen);
    assert.ok(Math.abs(ofTheWhole - ofTheCut) < 2, `at ${x}: ${ofTheWhole} and ${ofTheCut}`);
  }
});

test('the cut stays inside the photo and inside the crop an editor made', () => {
  for (const photo of [
    { width: 2400, height: 1195, hotspot: { x: 1, y: 1 } },
    { width: 500, height: 2000, hotspot: { x: 0, y: 1 } },
    { width: 1000, height: 800, crop: { left: 0.5, top: 0.25 }, hotspot: { x: 0, y: 0 } },
  ]) {
    const cut = phoneCut(photo);
    assert.ok(cut.left + cut.width <= photo.width && cut.top + cut.height <= photo.height);
    assert.ok(cut.left >= photo.width * (photo.crop?.left ?? 0) - 1);
    assert.ok(cut.top >= photo.height * (photo.crop?.top ?? 0) - 1);
    for (const [w] of cut.sizes) assert.ok(w <= cut.width, 'never larger than the photo has');
  }
});
