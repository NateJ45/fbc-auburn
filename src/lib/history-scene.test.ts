// The history drawing on About (history-scene.ts): each part comes with its own year, whatever the
// Studio's list holds, and the drawing ends finished.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { HISTORY_PARTS } from './history-parts.generated.ts';
import { SCENE, TODAY, historyStops, isUp, partBox, viewOf } from './history-scene.ts';

/** The parts that come and go, as they stand in a year. */
const standing = (year: number): string[] =>
  SCENE.filter((p) => (p.from ?? p.to) !== undefined && isUp(p, year)).map((p) => p.part);

describe('history drawing', () => {
  it('adds what each year of the story names, and nothing before its time', () => {
    assert.deepEqual(standing(1957), ['home-tree', 'home', 'ninety']);
    assert.ok(standing(1958).includes('rented'));
    assert.ok(!standing(1958).includes('paper'));
    assert.ok(standing(1959).includes('paper'));
    assert.ok(standing(1960).includes('stakes'));
    assert.ok(standing(1960).includes('outline'));
    assert.ok(!standing(1960).some((p) => ['basement', 'walls', 'steeple'].includes(p)));
    // The basement was begun in 1961 and the first service held in 1963: one stop, whichever of
    // the two years heads it.
    for (const year of [1961, 1963]) assert.ok(standing(year).includes('steeple'));
    assert.ok(!standing(1963).includes('hall'));
    assert.ok(standing(1977).includes('hall'));
    assert.ok(!standing(1977).includes('fields'));
    assert.ok(standing(1987).includes('flags'));
  });

  it('keeps what the page says of the building today for today, not for 1987', () => {
    for (const part of ['ramp', 'cross', 'sign']) {
      assert.ok(!standing(1987).includes(part), part);
      assert.ok(standing(TODAY).includes(part), part);
    }
    // No flags, no stakes and no steps under the ramp in the finished drawing.
    for (const part of ['flags', 'stakes', 'outline', 'steps', 'home', 'rented'])
      assert.ok(!standing(TODAY).includes(part), part);
  });

  it('goes by the year, so the Studio list can change', () => {
    const stops = historyStops(['1957', '1963', 'About 2005', 'The early years'], true);
    assert.deepEqual(
      stops.map((s) => s.year),
      [1957, 1963, 2005, 2005, TODAY],
    );
    // A year nobody drew shows the church as the year before it left it.
    assert.deepEqual(viewOf(2005), viewOf(1987));
    assert.ok(standing(2005).includes('hall'));
    assert.equal(stops.at(-1)?.label, 'Today');
    assert.equal(historyStops(['1957', '1958'], false).length, 2);
    assert.deepEqual(historyStops([], false), []);
  });

  it('holds the church longer than any other year', () => {
    assert.ok((viewOf(1963).hold ?? 1) > 1);
    for (const year of [1957, 1958, 1959, 1960, 1977, 1987, TODAY])
      assert.equal(viewOf(year).hold, undefined, String(year));
  });

  it('opens the picture to the full width only for the ten acres', () => {
    const open = historyStops(['1957', '1958', '1959', '1960', '1963', '1977', '1987'], true)
      .filter((s) => s.open)
      .map((s) => s.label);
    assert.deepEqual(open, ['1987']);
  });

  it('has a file and a box for every part it places', () => {
    for (const p of SCENE) {
      const file = new URL(`../assets/brand/history/${p.part}.svg`, import.meta.url);
      assert.ok(existsSync(file), `${p.part}.svg`);
      const { w, h } = partBox(p);
      const head = readFileSync(file, 'utf8').slice(0, 200);
      assert.ok(head.includes(`width="${w}" height="${h}"`), `${p.part}: run npm run gen:history`);
    }
    const placed = new Set<string>(SCENE.map((p) => p.part));
    assert.deepEqual(
      Object.keys(HISTORY_PARTS).filter((p) => !placed.has(p)),
      [],
    );
  });
});
