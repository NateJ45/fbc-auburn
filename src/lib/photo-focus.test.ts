import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aimAt } from './photo-focus.ts';

const photo = (width: number, height: number, x: number, y: number, crop?: object) => ({
  asset: { metadata: { dimensions: { width, height } } },
  hotspot: { x, y },
  crop,
});
/** Where the focus point lands in the frame, 0 to 1, along the side that is cut. */
const lands = (p: ReturnType<typeof photo>, frame: number, point: number, side: 'x' | 'y') => {
  const { width, height } = p.asset.metadata.dimensions;
  const room = side === 'y' ? frame / (width / height) : width / height / frame;
  return point * room - p.hotspot[side] * (room - 1);
};

test('a face near the top of a tall photo stays in a wide frame', () => {
  const tall = photo(1331, 1774, 0.6, 0.07);
  const aimed = aimAt(tall, 1, 1.5);
  assert.equal(aimed.hotspot.y, 0, 'the top edge of the photo is the top edge of the frame');
  for (const frame of [1, 4 / 3, 1.5]) {
    const at = lands(aimed, frame, 0.07, 'y');
    assert.ok(at > 0.05 && at < 0.2, `in a frame of ${frame} the face is at ${at}`);
  }
});

test('a focus point with room on both sides comes to the middle of the frame', () => {
  assert.equal(lands(aimAt(photo(1000, 2000, 0.5, 0.4), 1), 1, 0.4, 'y').toFixed(3), '0.500');
  assert.equal(lands(aimAt(photo(2000, 1000, 0.3, 0.5), 1), 1, 0.3, 'x').toFixed(3), '0.500');
});

test('the middle stays the middle, and a photo of the shape of its frame is left alone', () => {
  assert.deepEqual(aimAt(photo(1600, 1200, 0.5, 0.5), 1, 1.5).hotspot, { x: 0.5, y: 0.5 });
  assert.deepEqual(aimAt(photo(1500, 1000, 0.2, 0.9), 1.5).hotspot, { x: 0.2, y: 0.9 });
});

test('the crop an editor made is counted: the point is measured inside what is left', () => {
  // The top half is cut away, so a face at 60% of the whole is at 20% of what is left.
  const { hotspot } = aimAt(photo(1000, 4000, 0.5, 0.6, { top: 0.5 }), 1);
  assert.equal(hotspot.y.toFixed(3), '0.000');
});

test('a photo with no circle, or of unknown size, is returned as it came', () => {
  const bare = { asset: { _ref: 'image-x' }, hotspot: { x: 0.2, y: 0.2 } };
  assert.equal(aimAt(bare, 1), bare);
  const none = { asset: { metadata: { dimensions: { width: 10, height: 20 } } } };
  assert.equal(aimAt(none, 1), none);
});
