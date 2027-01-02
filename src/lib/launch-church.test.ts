// The church's half of `npm run launch:check` (launch-church.ts): what is read, and what stops launch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  churchLines,
  churchOk,
  ownEvents,
  pageOf,
  stockPhotos,
  type Doc,
} from './launch-church.ts';

const stock = { _id: 'image-stock', originalFilename: 'x.jpg', source: { name: 'unsplash' } };
const own = { _id: 'image-own', originalFilename: 'IMG_2041.jpg' };
const pictures = [stock, own];
const photo = (id: string) => ({ _type: 'image', asset: { _ref: id } });
const slug = (current: string) => ({ current });

/** A church with everything in place. */
const finished = (): Doc[] => [
  {
    _id: 'homePage',
    _type: 'homePage',
    pageBuilder: [
      { _type: 'heroSection', heading: 'Welcome', backgroundImage: photo('image-own') },
      { _type: 'watchSection', heading: 'Last Sunday', image: photo('image-own') },
    ],
  },
  { _id: 'p', _type: 'page', title: 'Give', slug: slug('give'), pageBuilder: [{ _type: 'x' }] },
  { _id: 'e', _type: 'event', title: 'Chili supper', slug: slug('chili') },
  { _id: 'n', _type: 'journalEntry', title: 'Our new website', slug: slug('new') },
  { _id: 's', _type: 'sermon', title: 'John 3', slug: slug('john-3') },
  { _id: 'd', _type: 'download', title: 'January 3', category: 'bulletin' },
  { _id: 'j', _type: 'person', name: 'Jacob', photo: photo('image-own') },
];
const names = (docs: Doc[], questions = 0) =>
  churchLines(docs, pictures, questions).map((l) => l.name);
const stops = (docs: Doc[]) =>
  churchLines(docs, pictures)
    .filter((l) => l.stops)
    .map((l) => l.name);

test('a finished church has nothing left', () => {
  assert.deepEqual(churchLines(finished(), pictures), []);
  assert.equal(churchOk(finished(), []).length, 4);
});

test('samples stop the launch, by name, and never count as the church’s own', () => {
  const docs = [
    ...finished().filter((d) => d._id !== 'e' && d._id !== 'n'),
    { _id: 'sample-vbs', _type: 'event', title: 'Bible School', slug: slug('vbs') },
    { _id: 'sample-pantry', _type: 'journalEntry', title: 'The pantry', slug: slug('pantry') },
  ];
  assert.deepEqual(stops(docs), ['sample events', 'sample posts']);
  assert.deepEqual(names(docs), ['sample events', 'sample posts', 'events', 'news']);
  assert.equal(ownEvents(docs).length, 0);
  const line = churchLines(docs, pictures)[0];
  assert.match(line.what, /^1 made-up event is on the calendar/);
  assert.match(line.where, /Bible School/);
  // One command takes both down, so it is printed once.
  assert.deepEqual(
    churchLines(docs, pictures).map((l) => Boolean(l.run)),
    [true, false, false, false],
  );
});

test('a sample of any other kind stops the launch too', () => {
  const extra = { _id: 'sample-notice', _type: 'announcement', title: 'Snow day' };
  assert.deepEqual(stops([...finished(), extra]), ['sample others']);
});

test('a stock photo at the top of Home stops the launch; one behind the first message does not', () => {
  const docs = finished();
  const [hero, watch] = docs[0].pageBuilder as Doc[];
  hero.backgroundImage = photo('image-stock');
  watch.image = photo('image-stock');
  assert.deepEqual(stops(docs), ['home photo']);
  assert.deepEqual(names(docs), ['home photo', 'message photo']);
});

test('a stock photo on another page stops the launch, and is named by its page', () => {
  const docs = finished();
  docs[1].pageBuilder = [{ _type: 'textSection', heading: 'By mail', image: photo('image-stock') }];
  assert.deepEqual(stops(docs), ['photo on /give/']);
  assert.match(churchLines(docs, pictures)[0].what, /"By mail" on Give/);
});

test('a picture on a sample, or on a page put away, is not counted', () => {
  const docs: Doc[] = [
    { _id: 'sample-a', _type: 'event', title: 'A', slug: slug('a'), image: photo('image-stock') },
    {
      _id: 'x',
      _type: 'page',
      title: 'X',
      slug: slug('x'),
      archived: true,
      i: photo('image-stock'),
    },
  ];
  assert.deepEqual(stockPhotos(docs, pictures), []);
});

test('a page with nothing on it stops the launch, unless it is put away', () => {
  const empty = { _id: 'w', _type: 'page', title: 'Watch', slug: slug('watch'), pageBuilder: [] };
  assert.deepEqual(stops([...finished(), empty]), ['empty page /watch/']);
  const away = [...finished(), { ...empty, archived: true }];
  assert.deepEqual(stops(away), []);
  assert.match(churchOk(away, []).join(), /nobody sees them: Watch/);
});

test('a note in square brackets is listed but does not stop the launch: visitors never see it', () => {
  const docs = finished();
  docs[1].pageBuilder = [{ _type: 'textSection', body: 'Mail it to [Jacob: which address?]' }];
  assert.deepEqual(names(docs), ['notes on /give/']);
  assert.deepEqual(stops(docs), []);
  // The example sermon is named by its note. The "no message yet" line covers it.
  const example = { _id: 's', _type: 'sermon', title: '[Jacob: example]', slug: slug('x') };
  assert.deepEqual(names([...finished().filter((d) => d._id !== 's'), example]), ['sermons']);
});

test('cancelled events, drafts and put-away ones are not the church’s own', () => {
  const docs: Doc[] = [
    { _id: 'a', _type: 'event', title: 'Off', cancelled: true },
    { _id: 'drafts.b', _type: 'event', title: 'Draft' },
    { _id: 'c', _type: 'event', title: 'Old', archived: true },
    { _id: 'd', _type: 'event' },
  ];
  assert.equal(ownEvents(docs).length, 0);
});

test('with no message yet, the line quotes what the Sermons page tells a visitor', () => {
  const sermons = {
    _id: 'sermonsPage',
    _type: 'sermonsPage',
    pageBuilder: [{ _type: 'watchCinemaSection', fallback: 'Come back on Monday.' }],
  };
  const docs = [...finished().filter((d) => d._id !== 's'), sermons];
  const [line] = churchLines(docs, pictures);
  assert.equal(line.name, 'sermons');
  assert.match(line.where, /tells visitors: "Come back on Monday\."/);
});

test('with no post yet, the line quotes what News and notes tells a visitor', () => {
  const journal = {
    _id: 'journalPage',
    _type: 'journalPage',
    pageBuilder: [
      { _type: 'notesLedgerSection', hidden: true, emptyText: 'An old section.' },
      { _type: 'notesLedgerSection', emptyText: 'News is on its way.' },
    ],
  };
  const docs = [...finished().filter((d) => d._type !== 'journalEntry'), journal];
  const line = churchLines(docs, pictures).find((l) => l.name === 'news');
  assert.match(line?.where ?? '', /once the samples go: "News is on its way\."/);
});

test('open questions are counted, and one is "is"', () => {
  assert.deepEqual(names(finished(), 1), ['questions']);
  assert.match(churchLines(finished(), pictures, 1)[0].what, /^1 question for Jacob is still/);
  assert.match(churchLines(finished(), pictures, 15)[0].what, /^15 questions for Jacob are still/);
});

test('every line says what, where and what to do, in plain sentences', () => {
  for (const l of churchLines([{ _id: 'homePage', _type: 'homePage' }], pictures, 2)) {
    for (const s of [l.what, l.where, l.todo]) {
      assert.match(s, /\.[")]?$/, s);
      assert.doesNotMatch(s, /—/, s);
    }
  }
});

test('a document knows its own page', () => {
  assert.deepEqual(pageOf(finished()[0]), { name: 'Home', path: '/' });
  assert.equal(pageOf(finished()[1])?.path, '/give/');
  assert.equal(pageOf({ _id: 'd', _type: 'download', title: 'x' }), null);
});
