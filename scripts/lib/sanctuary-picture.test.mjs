// The drawing on the Sermons page's screen (sanctuary-picture.mjs).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARVED, SANCTUARY, sanctuary } from './sanctuary-picture.mjs';

describe('the front of the sanctuary in brick', () => {
  const { svg } = sanctuary();
  it('is 16 by 9, the shape of the screen it fills', () => {
    assert.equal(SANCTUARY.width / SANCTUARY.height, 16 / 9);
    assert.match(svg, /viewBox="0 0 1280 720"/);
  });
  it('carves one brick for each letter of IN REMEMBRANCE OF ME', () => {
    assert.deepEqual(
      CARVED,
      'IN REMEMBRANCE OF ME'.split(' ').map((w) => w.length),
    );
  });
  it('is the file the page shows (run npm run gen:pictures after a change)', () => {
    const file = readFileSync('src/assets/brand/sanctuary.svg', 'utf8').replace(/\r\n/g, '\n');
    assert.equal(file, svg);
  });
});
