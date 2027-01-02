// The counts the history drawing keeps with the church's own words (history-parts.mjs), and the
// brick-laying itself (brick-scene.mjs).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Part, rect } from './brick-scene.mjs';
import { FIELDS, PARTS, flags, ninety } from './history-parts.mjs';

describe('the counts in the drawing', () => {
  it('lays ninety bricks in the front walk: "enrolling 90 children"', () => {
    assert.equal(ninety().bricks.length, 90);
  });
  it('draws ten acres: the first and nine more, each with a flag', () => {
    assert.equal(FIELDS.length, 9);
    const poles = new Set(
      flags()
        .bricks.filter((b) => b.tone === 'L')
        .map((b) => b.pts[0].join()),
    );
    assert.equal(poles.size, 10);
  });
});

describe('brick-laying', () => {
  const plain = [['B', 1]];
  it('keeps every brick inside its wall and out of the door', () => {
    const door = rect(40, 0, 60, 40);
    const wall = new Part('wall', 7).lay({
      shape: rect(0, 0, 120, 72),
      holes: [door],
      h: 12,
      l: 30,
      deck: plain,
    });
    assert.ok(wall.bricks.length > 15);
    for (const { pts } of wall.bricks) {
      for (const [x, y] of pts) assert.ok(x >= 0 && x <= 120 && y >= 0 && y <= 72);
      const mid = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]);
      assert.ok(!(mid[0] > 40 && mid[0] < 60 && mid[1] < 40), 'a brick in the doorway');
    }
  });
  it('gives the same drawing every time', () => {
    for (const [name, build] of Object.entries(PARTS))
      assert.equal(
        build().svg().svg,
        readFileSync(`src/assets/brand/history/${name}.svg`, 'utf8'),
        `${name}.svg is out of date: run npm run gen:history`,
      );
  });
});
