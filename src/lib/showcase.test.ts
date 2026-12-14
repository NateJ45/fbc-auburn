// Safe to edit by hand
// scaffold-file: porch-pages
// The big statement's logic (src/lib/showcase.ts).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SHOWCASE_FLOOR,
  SHOWCASE_LINE_STAGGER,
  SHOWCASE_WORD_DURATION,
  SHOWCASE_WORD_STAGGER,
  showcaseInk,
  showcaseProgress,
  showcaseSize,
  showcaseTimeline,
  showcaseWords,
} from './showcase.ts';

describe('showcaseWords', () => {
  it('splits on any run of white space and trims', () => {
    assert.deepEqual(showcaseWords('  To know   Christ,\nto make Him known '), [
      'To',
      'know',
      'Christ,',
      'to',
      'make',
      'Him',
      'known',
    ]);
  });
  it('is empty for nothing, and strips the stega payload', () => {
    assert.deepEqual(showcaseWords(undefined), []);
    assert.deepEqual(showcaseWords('   '), []);
    assert.deepEqual(showcaseWords('Welcome​‌'), ['Welcome']);
  });
});

describe('showcaseSize', () => {
  it('steps a long line down a size', () => {
    assert.equal(showcaseSize('Come as you are.'), 'short');
    assert.equal(showcaseSize('x'.repeat(101)), 'long');
    assert.equal(showcaseSize(null), 'short');
  });
});

describe('showcaseTimeline', () => {
  it('starts each rendered line a beat after the one above, each word a smaller beat', () => {
    const { starts, total } = showcaseTimeline([0, 0, 0, 40, 40, 80]);
    const L = SHOWCASE_LINE_STAGGER;
    const W = SHOWCASE_WORD_STAGGER;
    const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
    [0, W, 2 * W, L, L + W, 2 * L].forEach((v, i) => near(starts[i], v));
    near(total, Math.max(2 * W, L + W, 2 * L) + SHOWCASE_WORD_DURATION);
  });
  it('is empty for no words', () => {
    assert.deepEqual(showcaseTimeline([]), { starts: [], total: 0 });
  });
});

describe('showcaseInk', () => {
  it('holds the floor before a word starts and full ink once it is done', () => {
    assert.equal(showcaseInk(0, 0.5, 2), SHOWCASE_FLOOR);
    assert.equal(showcaseInk(1, 0.5, 2), 1);
    const mid = showcaseInk(0.5, 0.75, 2); // t = 1: half-way through its 0.5
    assert.ok(mid > SHOWCASE_FLOOR && mid < 1);
  });
  it('never drops below the floor, whatever the progress', () => {
    for (const p of [-1, 0, 0.3, 2]) assert.ok(showcaseInk(p, 0.2, 1) >= SHOWCASE_FLOOR);
  });
  it('is full ink with no timeline', () => {
    assert.equal(showcaseInk(0, 0, 0), 1);
  });
});

describe('showcaseProgress', () => {
  it('runs from the top at the window bottom to the middle at 40% down', () => {
    assert.equal(showcaseProgress(800, 200, 800), 0);
    assert.equal(showcaseProgress(900, 200, 800), 0);
    // middle at 40%: top = 320 - 100 = 220
    assert.equal(showcaseProgress(220, 200, 800), 1);
    assert.equal(showcaseProgress(0, 200, 800), 1);
    const half = showcaseProgress(510, 200, 800);
    assert.ok(Math.abs(half - 0.5) < 1e-9);
  });
});
