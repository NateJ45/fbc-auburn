import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FRONT,
  WINDOWS_MAX,
  WINDOWS_MIN,
  groupWindows,
  leaves,
  roomsAtDusk,
  treeline,
  windowsAt,
} from './church-front.ts';

const group = (title: string, more = {}) => ({
  title,
  cards: [{ title: `${title} card` }],
  ...more,
});
const SIX = ['Kids', 'Every age', 'Adults', 'Serve', 'Care', 'New here'];

test('six groups take the windows the building has: four along the side, one each side of the porch', () => {
  const at = windowsAt(6);
  assert.equal(at.filter((x) => x < FRONT.corner).length, 4);
  assert.deepEqual(
    at.slice(-2).map((x) => x - FRONT.door),
    [-109, 109],
  );
});

test('however many groups there are, no window touches another, a corner or the porch', () => {
  const half = FRONT.window.width / 2;
  for (let n = WINDOWS_MIN; n <= WINDOWS_MAX; n++) {
    const at = windowsAt(n);
    assert.equal(at.length, n);
    at.forEach((x, i) => {
      const [from, to] =
        x < FRONT.corner ? [FRONT.left, FRONT.corner] : [FRONT.corner, FRONT.right];
      assert.ok(
        x - half > from + 6 && x + half < to - 6,
        `${n} groups: window ${i + 1} is off its wall`,
      );
      if (i)
        assert.ok(x - at[i - 1] > FRONT.window.width + 2, `${n} groups: windows ${i} and ${i + 1}`);
    });
    for (const x of at.slice(-2)) assert.ok(Math.abs(x - FRONT.door) - half > 74 + 6);
  }
});

test('a window goes to its group, by the anchor the section gives it', () => {
  const windows = groupWindows([
    group('Kids & youth', { windowScene: 'children' }),
    group('Care'),
    group('Care'),
  ]);
  assert.deepEqual(windows, [
    { id: 'kids-and-youth', title: 'Kids & youth', scene: 'children' },
    { id: 'care', title: 'Care', scene: 'people' },
    { id: 'care-2', title: 'Care', scene: 'people' },
  ]);
});

test('no church when the groups do not fit it, and two people in a window nobody has chosen for', () => {
  assert.deepEqual(groupWindows(null), []);
  assert.deepEqual(groupWindows(SIX.slice(0, 2).map((t) => group(t))), []);
  assert.deepEqual(groupWindows([...SIX, 'Seven', 'Eight'].map((t) => group(t))), []);
  const [first] = groupWindows(SIX.map((t) => group(t, { windowScene: 'a dragon' })));
  assert.equal(first.scene, 'people');
});

test('a tree is the same tree in every build, and keeps only the leaves that can be seen', () => {
  const tree = (seen: (x: number, y: number) => boolean) =>
    leaves([100, 200], 1, 7, [[0, -100, 30]], seen);
  const whole = tree(() => true);
  assert.deepEqual(
    whole,
    tree(() => true),
  );
  assert.ok(whole.every((d) => d.startsWith('M')));
  const half = tree((x) => x > 100);
  assert.ok(half.join('').length < whole.join('').length * 0.7);
  assert.deepEqual(
    tree(() => false),
    ['', '', '', '', ''],
  );
});

test('at dusk every lit room is a group the church has, in the same window as on Ministries', () => {
  const groups = SIX.map((t) => group(t, { windowScene: 'coffee' }));
  assert.deepEqual(roomsAtDusk(groups), groupWindows(groups));
  // No group is made up: with none to show, the lights are on and nobody is in the windows.
  for (const none of [null, [], [group('Kids')]]) {
    const rooms = roomsAtDusk(none);
    assert.equal(rooms.length, 6);
    assert.ok(rooms.every((r) => r.scene === 'empty' && r.title === ''));
  }
});

test('the far trees come out the length they were asked for, so the next length joins on', () => {
  for (const [width, seed] of [
    [430, 5],
    [860, 11],
    [700, 3],
  ]) {
    const path = treeline(width, seed, 16, 34);
    assert.equal(path, treeline(width, seed, 16, 34));
    const crowns = [...path.matchAll(/a[\d.]+ (\d+) 0 0 1 (\d+) 0/g)];
    assert.equal(
      crowns.reduce((sum, [, , w]) => sum + Number(w), 0),
      width,
    );
    assert.ok(crowns.every(([, h, w]) => Number(h) >= 16 && Number(h) <= 34 && Number(w) >= 20));
  }
});
