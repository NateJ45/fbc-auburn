// What the small brick pictures keep with the church's own words (brick-pictures.mjs).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FRAME, GIFT_ROWS, PICTURES, gifts } from './brick-pictures.mjs';

describe('the small brick pictures', () => {
  it('stacks thirty-five gifts: "one year, 35 children in 16 families"', () => {
    assert.equal(
      GIFT_ROWS.reduce((a, n) => a + n, 0),
      35,
    );
    assert.equal(gifts().count, 35);
  });
  it('fits every drawing in the one frame, standing on the ground', () => {
    for (const [name, build] of Object.entries(PICTURES)) {
      const b = build().box();
      assert.ok(b.x1 - b.x0 <= FRAME.width, `${name} is ${b.x1 - b.x0} wide`);
      assert.ok(b.y1 <= FRAME.above, `${name} is ${b.y1} high`);
      assert.ok(b.y0 >= -FRAME.below - 1, `${name} goes below the ground`);
    }
  });
});
