import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { headingSpans, initialsOf, noteParts } from './people.ts';

describe('initialsOf (the monogram on a people card with no photo)', () => {
  it('takes the first letter of the first and last name', () => {
    assert.equal(initialsOf('Jacob Wysong'), 'JW');
    assert.equal(initialsOf('Mary Anne Smith'), 'MS');
  });
  it('skips titles and punctuation', () => {
    assert.equal(initialsOf('Dr. Richard Rhodus'), 'RR');
    assert.equal(initialsOf('Pastor Jacob Wysong Jr.'), 'JW');
  });
  it('gives one letter for one name and upper-cases it', () => {
    assert.equal(initialsOf('kassie'), 'K');
  });
  it('gives nothing for an empty or title-only name', () => {
    assert.equal(initialsOf(''), '');
    assert.equal(initialsOf(null), '');
    assert.equal(initialsOf('Pastor'), '');
  });
});

describe('headingSpans (the heading fills the row the portraits start)', () => {
  const spans = (n: number) =>
    headingSpans(n)
      .split(';')
      .map((rule) => Number(rule.split(':')[1]));
  it('leaves no row short, two or four across', () => {
    for (let n = 1; n <= 16; n++) {
      const [two, four] = spans(n);
      assert.equal((n + two) % 2, 0, `${n} portraits, two across`);
      if (n % 4 !== 1) assert.equal((n + four) % 4, 0, `${n} portraits, four across`);
    }
  });
  it('gives seven one cell beside them, and eight a row above them', () => {
    assert.equal(headingSpans(7), '--h2:1;--h4:1');
    assert.equal(headingSpans(8), '--h2:2;--h4:4');
  });
  it('never leaves one face alone at the far end of the heading', () => {
    assert.equal(headingSpans(1), '--h2:1;--h4:1');
    assert.equal(headingSpans(5), '--h2:1;--h4:1');
  });
});

describe('a person’s note', () => {
  const long =
    'Dr. Sheldon has been an elder for years. ' + 'He teaches, and he visits. '.repeat(6).trim();
  it('shows a short one whole', () => {
    assert.equal(noteParts('Plays for the hymns on Sunday mornings.'), null);
    assert.equal(noteParts(undefined), null);
  });
  it('opens a long one after its first sentence, and "Dr." does not end it', () => {
    const parts = noteParts(long);
    assert.equal(parts?.first, 'Dr. Sheldon has been an elder for years.');
    assert.equal(parts?.rest.length, 1);
    assert.match(parts?.rest[0] ?? '', /^He teaches/);
  });
  it('keeps the paragraphs of the rest', () => {
    const parts = noteParts(`${long}\n\nA second paragraph.`);
    assert.deepEqual(parts?.rest.slice(1), ['A second paragraph.']);
  });
  it('leaves one long sentence alone', () => {
    assert.equal(noteParts('word '.repeat(60).trim() + '.'), null);
  });
});
