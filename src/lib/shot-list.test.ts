// The shot list (src/data/shot-list.ts): which picture slots still wait for the church's own photo, and
// what stands in for it until then.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as shots from '../data/shot-list.ts';
import { shotsForPage, standInFor } from '../data/shot-list.ts';
import { isStandInPhoto } from './stand-in.ts';

// Asked as before launch, so these pass on both sides of launch day (RUNBOOK.md, "Launch day").
const shotFor = (path: string, heading: string | undefined, index: number, img: unknown) =>
  shots.shotFor(path, heading, index, img, true);
const journalCoverShot = (img: unknown) => shots.journalCoverShot(img, true);

const facebook = { asset: { originalFilename: 'fbca-fb-70.jpg' } };
const unsplash = { asset: { originalFilename: 'x.jpg', source: { name: 'unsplash' } } };
const standIn = { asset: { originalFilename: 'stand-in-hero.jpg' } };
const own = { asset: { originalFilename: 'IMG_2041.jpg' } };

test('stand-ins are the Facebook, Unsplash and stand-in- uploads only', () => {
  assert.equal(isStandInPhoto(facebook), true);
  assert.equal(isStandInPhoto(unsplash), true);
  assert.equal(isStandInPhoto(standIn), true);
  assert.equal(isStandInPhoto(own), false);
  assert.equal(isStandInPhoto(null), false);
  assert.equal(isStandInPhoto({}), false);
});

test('a listed slot asks for its shot while empty or a stand-in, and yields to a real photo', () => {
  assert.ok(shotFor('/', 'A place to belong', 0, facebook));
  assert.ok(shotFor('/', 'A place to belong', 2, null));
  assert.equal(shotFor('/', 'A place to belong', 0, own), null);
  assert.ok(shotFor('/leadership', 'Jacob Wysong', 0, undefined), 'path without a trailing slash');
});

test('the draft preview finds the same shots as the live page (2026-10-26)', () => {
  // A heading in the preview carries a stega run of zero-width characters.
  const zw = (...codes: number[]) => String.fromCharCode(...codes);
  const stega =
    'A place to belong' +
    zw(0x200b, 0x200b, 0x200b, 0x200b) +
    zw(0x200c, 0x200d, 0xfeff, 0x200b).repeat(6);
  assert.deepEqual(
    shotFor('/preview/', stega, 0, facebook),
    shotFor('/', 'A place to belong', 0, facebook),
  );
  assert.ok(shotFor('/preview/leadership/', 'Jacob Wysong', 0, undefined));
  assert.deepEqual(shotsForPage('/preview/'), shotsForPage('/'));
  assert.ok(shotsForPage('/preview/').length > 0);
});

test('after launch no slot asks for anything, whatever is in it', () => {
  assert.equal(shots.shotFor('/', 'A place to belong', 0, facebook, false), null);
  assert.equal(shots.shotFor('/', 'A place to belong', 2, null, false), null);
  assert.equal(shots.journalCoverShot(facebook, false), null);
});

test('an unlisted slot asks for nothing while it is empty or holds a photo of the church', () => {
  for (const img of [null, undefined, own]) {
    assert.equal(shotFor('/', 'Some new block', 0, img), null);
    assert.equal(shotFor('/', undefined, 0, img), null);
    assert.equal(shotFor('/', 'A place to belong', 9, img), null);
  }
});

test('a stand-in in an unlisted slot is asked about by its heading, so it is never unlabelled', () => {
  assert.equal(shotFor('/', 'Some new block', 0, standIn)?.title, 'Some new block');
  assert.ok(shotFor('/', undefined, 0, unsplash)?.title);
});

test('a picture slot draws the church’s photo, else a stand-in, and closes when there is neither', () => {
  const slot = (img: unknown, active: boolean, heading = 'Where your kids will be', index = 2) => {
    const { shot, drawn } = shots.slotFor('/plan-your-visit/', heading, index, img, active);
    return [Boolean(shot), drawn];
  };
  // Before launch: [is a photo still asked for, is there a picture to draw].
  assert.deepEqual(slot(null, true), [true, true], 'the example');
  assert.deepEqual(slot(standIn, true), [true, true], 'the one saved in the Studio');
  assert.deepEqual(slot(own, true), [false, true]);
  // A fifth time is not on the list: nothing to show until somebody adds a picture.
  assert.deepEqual(slot(null, true, undefined, 4), [false, false]);
  assert.deepEqual(slot(standIn, true, undefined, 4), [true, true], 'never unlabelled');
  // After launch the stand-ins are gone from every answer (withoutStandIns), so the slot closes.
  assert.deepEqual(slot(null, false), [false, false]);
  assert.deepEqual(slot(own, false), [false, true]);
});

test('each time in "Where your kids will be" and the top of Ministries has a shot and an example', () => {
  for (let i = 0; i < 4; i++) {
    const shot = shotFor('/plan-your-visit/', 'Where your kids will be', i, null);
    assert.match(
      shot?.detail ?? '',
      /No child’s face without a signed form|no child’s face without a signed form/,
    );
    assert.ok(standInFor(shot!, null));
  }
  assert.ok(standInFor(shotFor('/ministries/', 'hero', 0, null)!, null));
  // A page whose opening is not on the list is named for what it is, not for the slot's own name.
  assert.equal(
    shotFor('/beliefs/', 'hero', 0, standIn)?.title,
    'The photograph at the top of this page',
  );
});

test('a stand-in saved in the Studio comes before the example, and a person has neither', () => {
  const kids = shotFor('/ministries/', 'Kids', 0, null)!;
  assert.equal(standInFor(kids, standIn), 'saved');
  assert.equal(standInFor(kids, null), 'example');
  assert.equal(standInFor({ ...kids, example: undefined }, null), null);
  for (const img of [null, standIn, unsplash]) {
    const jacob = shotFor('/leadership/', 'Jacob Wysong', 0, img)!;
    assert.equal(standInFor(jacob, img), null);
    const coffee = shotFor('/ministries/', 'Coffee with the pastor', 0, img)!;
    assert.equal(standInFor(coffee, img), null);
  }
});

test('Home lists the hero, the four walk steps, the three Who we are photos, Last Sunday, Meet Pastor Jacob and the kids', () => {
  assert.equal(shotsForPage('/').length, 11);
  assert.equal(shotsForPage('/no-such-page/').length, 0);
});

test('a post cover asks only while it is a stand-in; an empty cover stays empty', () => {
  assert.ok(journalCoverShot(facebook));
  assert.equal(journalCoverShot(own), null);
  assert.equal(journalCoverShot(null), null);
});

test('no em-dashes in what visitors and Jacob read', () => {
  for (const s of [
    '/',
    '/about/',
    '/plan-your-visit/',
    '/ministries/',
    '/what-we-believe/',
    '/leadership/',
  ].flatMap(shotsForPage)) {
    assert.ok(!/\u2014/.test(s.title + s.detail), s.title);
  }
});
