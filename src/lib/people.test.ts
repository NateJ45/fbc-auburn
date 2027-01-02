import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { initialsOf, noteParts, peoplePictures, pictureForRole } from './people.ts';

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

describe('what stands on a person’s line until there is a photo', () => {
  const at = (role: string) => pictureForRole(role);
  it('reads it from the role, the particular before the general', () => {
    assert.equal(at('Elder'), 'pulpit');
    assert.equal(at('Deacon'), 'workday');
    assert.equal(at('Children’s ministry and food pantry'), 'van');
    assert.equal(at('Worship leader'), 'music');
    assert.equal(at('Pianist'), 'piano');
    assert.equal(at('Treasurer and Sunday School teacher'), 'desk');
    assert.equal(at('Children’s Bible teacher'), 'blocks');
  });
  it('does not take "organizes" for an organ or "ministry" for a minister', () => {
    assert.equal(at('Organizes the workdays'), 'church');
    assert.equal(at('Ministry helper'), 'church');
    assert.equal(at('Organist'), 'piano');
  });
  it('draws the church for a role that says nothing it knows, or none at all', () => {
    assert.equal(at('Missionary'), 'church');
    assert.equal(pictureForRole(undefined), 'church');
  });
  it('gives two deacons two pictures, and a photo none', () => {
    const photo = { asset: {} };
    assert.deepEqual(
      peoplePictures([{ role: 'Deacon' }, { role: 'Deacon' }, { role: 'Elder', photo }]),
      ['workday', 'church', null],
    );
  });
  it('lets the Studio’s choice win, and keeps others off it', () => {
    assert.deepEqual(
      peoplePictures([{ role: 'Deacon' }, { role: 'Elder', art: 'workday' }, { art: 'balloons' }]),
      ['church', 'workday', 'church'],
    );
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
