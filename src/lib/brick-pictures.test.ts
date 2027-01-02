import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BRICK_PICTURES, brickPicture, wallBrick } from './brick-pictures.ts';

describe('the small brick pictures', () => {
  it('has a drawing for every picture the Studio offers', () => {
    for (const { value } of BRICK_PICTURES)
      assert.ok(existsSync(`src/assets/brand/pictures/${value}.svg`), value);
  });
  it('ignores a picture nobody offers any more', () => {
    assert.equal(brickPicture('gifts'), 'gifts');
    assert.equal(brickPicture('balloons'), null);
    assert.equal(brickPicture(undefined), null);
  });
});

describe('the brick wall', () => {
  // Every course of the wall is full: its bricks and its plain piece add up to 24 units.
  const units = (count: number) => {
    const rows = new Map<number, number>();
    for (let i = 0; i < count; i++) {
      const b = wallBrick(i, count);
      const [from, to] = b.col.split(' / ').map(Number);
      const w = to - from;
      rows.set(b.row, (rows.get(b.row) ?? 0) + w + (b.stub ? Math.round(b.stub.share * w) : 0));
    }
    return [...rows.values()];
  };
  it('fills every course, for two to five columns', () => {
    assert.deepEqual(units(2), [24]);
    assert.deepEqual(units(3), [24, 24]);
    assert.deepEqual(units(4), [24, 24]);
    assert.deepEqual(units(5), [24, 24, 24]);
  });
  it('gives the one left over a long brick, and no joint sits over another', () => {
    assert.equal(wallBrick(4, 5).long, true);
    assert.equal(wallBrick(3, 4).long, false);
    const joints = [0, 2].map((i) => Number(wallBrick(i, 4).col.split(' / ')[1]));
    assert.notEqual(joints[0], joints[1]);
  });
});
