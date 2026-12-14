// Safe to edit by hand
// The porch modals' decisions (src/lib/porch-modal.ts).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  followStep,
  indexFromCounter,
  modalHash,
  personOpensModal,
  stepDirection,
  storyParagraphs,
  trapIndex,
} from './porch-modal.ts';

const para = (text: string) => ({ _type: 'block', style: 'normal', children: [{ text }] });

describe('storyParagraphs', () => {
  it('joins each block into one paragraph and drops empty ones', () => {
    assert.deepEqual(
      storyParagraphs([
        para('Grew up in Hamilton.'),
        { _type: 'block', children: [{ text: 'Came to ' }, { text: 'Auburn  in 2010.' }] },
        para('   '),
      ]),
      ['Grew up in Hamilton.', 'Came to Auburn in 2010.'],
    );
  });
  it('is empty for nothing at all', () => {
    assert.deepEqual(storyParagraphs(null), []);
    assert.deepEqual(storyParagraphs(undefined), []);
  });
});

describe('personOpensModal', () => {
  it('opens for a story or a photo, never for the one-line bio alone', () => {
    assert.equal(personOpensModal({ story: [para('A longer story.')] }), true);
    assert.equal(personOpensModal({ photo: { asset: { _ref: 'image-1' } } }), true);
    assert.equal(personOpensModal({ story: [para(' ')] }), false);
    assert.equal(personOpensModal({ photo: null, story: null }), false);
    assert.equal(personOpensModal(null), false);
  });
});

describe('modalHash', () => {
  it('starts with the kind and keeps only safe characters', () => {
    assert.equal(modalHash('watch', 'Gospel of Mark, part 1'), 'watch-gospel-of-mark-part-1');
    assert.equal(modalHash('person', 'fx-person-0'), 'person-fx-person-0');
    assert.equal(modalHash('event', '***'), 'event');
  });
});

describe('stepDirection', () => {
  it('reads forward and back, and the wrap at the ends', () => {
    assert.equal(stepDirection(0, 1, 5), 1);
    assert.equal(stepDirection(3, 2, 5), -1);
    assert.equal(stepDirection(4, 0, 5), 1);
    assert.equal(stepDirection(0, 4, 5), -1);
  });
});

describe('indexFromCounter', () => {
  it('reads "3 of 8" and "3 / 8"', () => {
    assert.equal(indexFromCounter('3 of 8'), 2);
    assert.equal(indexFromCounter('3 / 8'), 2);
    assert.equal(indexFromCounter(''), null);
  });
});

describe('followStep', () => {
  it('closes part of the gap and settles on the target', () => {
    assert.equal(followStep(0, 100), 30);
    assert.equal(followStep(99.8, 100), 100);
  });
});

describe('trapIndex', () => {
  it('wraps both ways and starts at an end when focus is outside', () => {
    assert.equal(trapIndex(2, 3, false), 0);
    assert.equal(trapIndex(0, 3, true), 2);
    assert.equal(trapIndex(-1, 3, false), 0);
    assert.equal(trapIndex(-1, 3, true), 2);
    assert.equal(trapIndex(0, 0, false), -1);
  });
});
