import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { initialsOf } from './people.ts';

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
