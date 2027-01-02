// scaffold-file: porch-pages
// The drawn path on Next steps: stops in order, on the path, and no name over another name or off the sheet.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PATH_LENGTH, nameLines, pointAt, stopsAlong } from './path-drawing.ts';

const LETTER = 9.6; // a letter of Young Serif at 19px, on the wide side
const box = (along: number, name: string) => {
  const p = pointAt(along);
  const lines = nameLines(name);
  const w = Math.max(...lines.map((l) => l.length)) * LETTER;
  const h = lines.length * 21;
  if (p.bend === 'right') return { l: p.x - 28 - w, r: p.x - 28, t: p.y - h / 2, b: p.y + h / 2 };
  if (p.bend === 'left') return { l: p.x + 28, r: p.x + 28 + w, t: p.y - h / 2, b: p.y + h / 2 };
  return { l: p.x - w / 2, r: p.x + w / 2, t: p.y + 24, b: p.y + 24 + h };
};

describe('the path to the church door', () => {
  it('starts at one end, finishes at the door, and never jumps', () => {
    assert.deepEqual(pointAt(0), { x: 44, y: 340, bend: null });
    assert.deepEqual(pointAt(PATH_LENGTH), { x: 590, y: 76, bend: null });
    let last = pointAt(0);
    for (let d = 2; d <= PATH_LENGTH; d += 2) {
      const p = pointAt(d);
      assert.ok(Math.hypot(p.x - last.x, p.y - last.y) < 2.3, `a jump at ${d}`);
      last = p;
    }
  });
  it('gives every number of steps the Studio allows its own clear spot', () => {
    for (let n = 2; n <= 7; n++) {
      const stops = stopsAlong(n);
      assert.equal(stops.length, n);
      assert.ok(stops[0] > 100 && stops[n - 1] < PATH_LENGTH - 130, `${n}: room at both ends`);
      const boxes = stops.map((d) => box(d, 'Find a place to serve'));
      boxes.forEach((a, i) => {
        assert.ok(a.l >= 0 && a.r <= 640, `${n}: name ${i + 1} is off the sheet`);
        for (const b of boxes.slice(i + 1))
          assert.ok(a.r < b.l || b.r < a.l || a.b < b.t || b.b < a.t, `${n}: two names touch`);
      });
    }
  });
  it('breaks a long name once, near its middle', () => {
    assert.deepEqual(nameLines('Know Jesus'), ['Know Jesus']);
    assert.deepEqual(nameLines('Become a member'), ['Become a member']);
    assert.deepEqual(nameLines('Find a place to serve'), ['Find a place', 'to serve']);
    assert.deepEqual(nameLines('Extraordinarilylong'), ['Extraordinarilylong']);
  });
});
