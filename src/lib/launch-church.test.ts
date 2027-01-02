// The church's half of `npm run launch:check` (launch-church.ts): what is read, and what stops launch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  churchLines,
  churchOk,
  homeTop,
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
  assert.equal(churchOk(finished(), [], homeTop(finished(), pictures)).length, 5);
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

/** Home with this at the top, and nothing else changed. */
const withTop = (hero: Doc): Doc[] => {
  const docs = finished();
  const [, ...rest] = docs[0].pageBuilder as Doc[];
  docs[0].pageBuilder = [{ _type: 'heroSection', heading: 'Welcome', ...hero }, ...rest];
  return docs;
};
const file = (id: string) => ({ _type: 'file', asset: { _ref: id } });

test('the top of Home has three ways out, and one plain line says which is in force', () => {
  const ways: [Doc, string, RegExp][] = [
    [{ backgroundImage: photo('image-own') }, 'photo', /the church's own photo/],
    [{ backgroundVideo: file('file-own') }, 'clip', /the church's own clip/],
    [
      { backgroundVideoPhone: file('file-own'), backgroundImage: photo('image-own') },
      'clip',
      /clip/,
    ],
    // The stock photo stays saved under the drawing, and nobody sees it.
    [{ scene: 'dusk', backgroundImage: photo('image-stock') }, 'dusk', /the church at dusk/],
    [{ scene: 'photo' }, 'nothing', /no picture/],
    [{}, 'nothing', /no picture/],
  ];
  for (const [hero, shows, says] of ways) {
    const docs = withTop(hero);
    const top = homeTop(docs, pictures);
    assert.equal(top.shows, shows);
    assert.deepEqual(stops(docs), [], shows);
    assert.match(churchOk(docs, [], top)[0], says);
  }
});

test('a stock photo at the top of Home is never let through, and cannot be accepted', () => {
  const stuck: [Doc, RegExp][] = [
    [{ backgroundImage: photo('image-stock') }, /Everybody sees the stock picture/],
    [{ scene: 'photo', backgroundImage: photo('image-stock') }, /Everybody sees the stock picture/],
    [
      { backgroundVideo: file('file-own'), backgroundImage: photo('image-stock') },
      /own clip plays over it/,
    ],
  ];
  for (const [hero, where] of stuck) {
    const docs = withTop(hero);
    const [line] = churchLines(docs, pictures);
    assert.deepEqual([line.name, line.stops, line.firm], ['home photo', true, true]);
    assert.match(line.where, where);
    assert.ok(!churchOk(docs, [line], homeTop(docs, pictures)).join().includes('top of Home'));
  }
  const clip = { _id: 'file-stock', originalFilename: 'stand-in-pews.mp4' };
  const docs = withTop({ backgroundVideo: file('file-stock') });
  assert.equal(homeTop(docs, [...pictures, clip]).shows, 'stock');
});

test('the top of Home says what everybody sees today, and what launch puts in its place', () => {
  const docs = withTop({ backgroundImage: photo('image-stock') });
  const top = homeTop(docs, pictures);
  const [today] = churchLines(docs, pictures, 0, { ...top, example: 'clip' });
  assert.match(today.where, /Today everybody sees an example clip of other people/);
  assert.match(today.where, /At launch .* the stock picture saved in the Studio takes its place/);
});

// The site opens with the notes off, so a note, a box or a sign never stands between a visitor and
// a stock photo (2027-01-02: this list once said that one did).
test('no line says that a note or a sign hides something from visitors', () => {
  const docs = withTop({ backgroundImage: photo('image-stock') });
  docs.push({
    _id: 'page-extra',
    _type: 'page',
    title: 'Extra',
    slug: { current: 'extra' },
    pageBuilder: [{ _type: 'imageText', heading: 'Us', image: photo('image-stock') }],
  });
  const lines = churchLines(docs, pictures, 3, { ...homeTop(docs, pictures), example: 'photo' });
  assert.ok(lines.some((l) => l.name === 'photo on /extra/'));
  for (const l of lines)
    assert.doesNotMatch(`${l.what} ${l.where}`, /photo needed|\bsign\b|covers/i, l.name);
});

test('the drawing is a way out only for a website that can draw it', () => {
  const docs = withTop({ scene: 'dusk', backgroundImage: photo('image-stock') });
  const old = homeTop(docs, pictures, false);
  assert.equal(old.shows, 'stock');
  assert.doesNotMatch(churchLines(docs, pictures, 0, old)[0].todo, /dusk/);
  const now = withTop({ backgroundImage: photo('image-stock') });
  assert.match(churchLines(now, pictures)[0].todo, /the drawing of the church at dusk/);
});

test('if the Studio offers the drawing, the website draws it under the same name', () => {
  const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
  assert.equal(
    read('src/sanity/schemaTypes/sections.ts').includes("value: 'dusk'"),
    read('src/components/home/HomeHero.astro').includes("scene === 'dusk'"),
  );
});

test('a section hidden in the Studio is not on the site, so its picture is not counted', () => {
  const docs = finished();
  docs[1].pageBuilder = [{ _type: 'textSection', hidden: true, image: photo('image-stock') }];
  assert.ok(!names(docs).includes('photo on /give/'));
  const [hero, ...rest] = withTop({ backgroundImage: photo('image-stock') })[0]
    .pageBuilder as Doc[];
  docs[0].pageBuilder = [{ ...hero, hidden: true }, ...rest];
  assert.equal(homeTop(docs, pictures).shows, 'nothing');
});

test('with the church at dusk behind the welcome, the photo saved under it stops nothing', () => {
  const docs = finished();
  const [hero] = docs[0].pageBuilder as Doc[];
  hero.backgroundImage = photo('image-stock');
  hero.scene = 'dusk';
  assert.deepEqual(stops(docs), []);
  // The choice is Home's: on any other page the photo is what the opening shows.
  docs[1].pageBuilder = [
    { _type: 'heroSection', scene: 'dusk', backgroundImage: photo('image-stock') },
  ];
  assert.deepEqual(stops(docs), ['photo on /give/']);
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
  assert.match(churchOk(away, [], homeTop(away, pictures)).join(), /nobody sees them: Watch/);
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
    pageBuilder: [
      { _type: 'watchCinemaSection', fallback: 'Come back on Monday.' },
      { _type: 'sermonShelfSection', emptyText: 'The shelf is empty.' },
    ],
  };
  const docs = [...finished().filter((d) => d._id !== 's'), sermons];
  const [line] = churchLines(docs, pictures);
  assert.equal(line.name, 'sermons');
  assert.match(line.where, /tells visitors: "Come back on Monday\." and "The shelf is empty\."$/);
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
  const where = (all: Doc[]) =>
    churchLines(all, pictures).find((l) => l.name === 'news')?.where ?? '';
  assert.match(where(docs), /^\/journal\/ tells visitors: "News is on its way\."/);
  // Made-up posts hide those words until they come down.
  const made = { _id: 'sample-post-1', _type: 'journalEntry', title: 'Made up' };
  assert.match(where([...docs, made]), /^Once the samples go, \/journal\/ tells visitors: "News/);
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
