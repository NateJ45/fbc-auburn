// Pins which words get the two word reveals (src/lib/text-reveal.ts) and their timing maths.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { inkRange, isScriptureRef, looksLikeVerse, riseStagger } from './text-reveal.ts';

describe('isScriptureRef', () => {
  it('knows a Bible reference', () => {
    for (const ref of [
      'Psalm 126:3 (LSB)',
      'Romans 10:9',
      '1 John 4:19',
      'Matt. 11:28',
      '— John 3:16',
    ]) {
      assert.equal(isScriptureRef(ref), true, ref);
    }
  });
  it('leaves a person or a time alone', () => {
    for (const who of ['Pastor Jacob', 'Jacob Wysong, pastor', 'Sunday at 10:30', '', undefined]) {
      assert.equal(isScriptureRef(who), false, String(who));
    }
  });
});

describe('looksLikeVerse', () => {
  it('finds a quoted verse with its reference after it', () => {
    assert.equal(
      looksLikeVerse(
        '“If you confess with your mouth Jesus as Lord, and believe in your heart that God raised Him from the dead, you will be saved.” Romans 10:9 (LSB)',
      ),
      true,
    );
  });
  it('ignores a quote with no reference, and a paragraph that only mentions one', () => {
    assert.equal(looksLikeVerse('“Come as you are.” Pastor Jacob'), false);
    assert.equal(looksLikeVerse('We read Romans 10:9 together on Sunday.'), false);
    assert.equal(looksLikeVerse(''), false);
  });
});

describe('riseStagger', () => {
  it('is the Vault 30ms for a short line', () => {
    assert.equal(riseStagger(10), 30);
  });
  it('never takes more than 900ms from the first word to the last', () => {
    assert.ok(riseStagger(120) * 119 <= 900.001);
    assert.equal(riseStagger(1), 0);
  });
});

describe('inkRange', () => {
  it('runs every word inside 12% to 52% of the crossing, in order', () => {
    const n = 24;
    let last = -1;
    for (let i = 0; i < n; i++) {
      const { start, end } = inkRange(i, n);
      assert.ok(start >= 12 && end <= 52.01, `${i}: ${start}-${end}`);
      assert.ok(start > last);
      assert.ok(end > start);
      last = start;
    }
  });
  it('handles a one-word verse', () => {
    const { start, end } = inkRange(0, 1);
    assert.equal(start, 12);
    assert.ok(end > start && end <= 52);
  });
});
