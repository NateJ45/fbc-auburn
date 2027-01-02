// What counts as a stand-in, and that none of them is left after launch (src/lib/stand-in.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isStandInClip, isStandInPhoto, isStockPhoto, withoutStandIns } from './stand-in.ts';

const photo = (originalFilename: string, source?: string) => ({
  _type: 'image',
  alt: 'People at a table',
  asset: { originalFilename, source: source ? { name: source } : null, url: 'https://x/y.jpg' },
});
const clip = (originalFilename: string) => ({
  url: 'https://x/y.mp4',
  mimeType: 'video/mp4',
  originalFilename,
});

test('a stand-in clip is named like one, as a photo is', () => {
  assert.equal(isStandInClip(clip('stand-in-clip-candle.mp4')), true);
  assert.equal(isStandInClip(clip('wednesday-dinner.mp4')), false);
  assert.equal(isStandInClip({ originalFilename: null }), false);
  assert.equal(isStandInClip(null), false);
});

test('only the stock pictures count as stock; a chosen stand-in does not', () => {
  assert.equal(isStockPhoto(photo('a.jpg', 'unsplash')), true);
  assert.equal(isStockPhoto(photo('stand-in-piano.jpg')), false);
  assert.equal(isStandInPhoto(photo('stand-in-piano.jpg')), true);
});

test('after launch every stand-in is gone from an answer, and nothing else is touched', () => {
  const page = {
    title: 'Ministries',
    count: 0,
    hero: {
      heading: 'Find your place',
      image: photo('stand-in-table.jpg'),
      backgroundVideo: clip('stand-in-clip-piano.mp4'),
      backgroundVideoPhone: clip('front-door.mp4'),
    },
    cards: [
      { title: 'Kids', image: photo('a.jpg', 'unsplash') },
      { title: 'Youth', image: photo('fbca-church-hall.jpg'), tags: ['kids', null] },
      { title: 'Prayer', image: null },
    ],
  };
  assert.deepEqual(withoutStandIns(page), {
    title: 'Ministries',
    count: 0,
    hero: {
      heading: 'Find your place',
      image: null,
      backgroundVideo: null,
      backgroundVideoPhone: clip('front-door.mp4'),
    },
    cards: [
      { title: 'Kids', image: null },
      { title: 'Youth', image: photo('fbca-church-hall.jpg'), tags: ['kids', null] },
      { title: 'Prayer', image: null },
    ],
  });
  assert.equal(withoutStandIns(null), null);
  assert.equal(withoutStandIns('words'), 'words');
});
