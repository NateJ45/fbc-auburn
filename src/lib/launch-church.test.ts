// The church's half of `npm run launch:check` (launch-church.ts): what is read, and what stops launch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  churchLines,
  churchOk,
  homeTop,
  ownEvents,
  pageOf,
  savedStandIns,
  type Doc,
} from './launch-church.ts';
import type { PagePhotos, Photo } from './launch-pictures.ts';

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
  const fine = churchOk(finished(), pictures, []);
  assert.equal(fine.length, 5);
  assert.ok(fine.includes("Every picture on the site is the church's own"));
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

test('the top of Home has one answer, the church’s own photo or clip', () => {
  const ways: [Doc, string, RegExp][] = [
    [{ backgroundImage: photo('image-own') }, 'photo', /the church's own photo/],
    [{ backgroundVideo: file('file-own') }, 'clip', /the church's own clip/],
    [
      { backgroundVideoPhone: file('file-own'), backgroundImage: photo('image-own') },
      'clip',
      /clip/,
    ],
  ];
  for (const [hero, shows, says] of ways) {
    const docs = withTop(hero);
    assert.equal(homeTop(docs, pictures).shows, shows);
    assert.deepEqual(stops(docs), [], shows);
    assert.match(churchOk(docs, pictures, [])[0], says);
  }
});

test('with nothing at the top of Home the launch stops, and Nathan may accept it', () => {
  const docs = withTop({});
  const [line] = churchLines(docs, pictures);
  assert.deepEqual([line.name, line.stops, line.firm], ['home photo', true, undefined]);
  assert.match(line.where, /^Home \(\/\)\. The welcome stands on plain brown\.$/);
  assert.ok(!churchOk(docs, pictures, [line]).join().includes('top of Home'));
});

test('a stand-in at the top of Home is never let through, and cannot be accepted', () => {
  const stuck: [Doc, RegExp][] = [
    [{ backgroundImage: photo('image-stock') }, /^Home \(\/\)\. The stand-in saved in the Studio/],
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
    assert.ok(!churchOk(docs, pictures, [line]).join().includes('top of Home'));
  }
  const clip = { _id: 'file-stock', originalFilename: 'stand-in-pews.mp4' };
  const docs = withTop({ backgroundVideo: file('file-stock') });
  assert.equal(homeTop(docs, [...pictures, clip]).shows, 'stock');
});

/** A page of the site, and the pictures on it. */
const seen = (path: string, ...photos: Partial<Photo>[]): PagePhotos => ({
  path,
  photos: photos.map((p) => ({ kind: 'example', place: '', wanted: '', ...p })),
});

test('the top of Home says what everybody sees today, and what launch puts in its place', () => {
  const line = (hero: Doc, ...pages: PagePhotos[]) =>
    churchLines(withTop(hero), pictures, 0, pages)[0];
  const stock = { backgroundImage: photo('image-stock') };
  assert.match(
    line(stock, seen('/', {})).where,
    /Everybody sees an example .* today\. At launch it goes, and the stand-in saved in the Studio is/,
  );
  assert.match(line({}, seen('/', {})).where, /At launch it goes, and the welcome stands on plain/);
  // An example further down Home says nothing about the top.
  assert.doesNotMatch(line(stock, seen('/', { place: 'Last Sunday' })).where, /today/);
});

test('a place with only an example stops the launch, by page and place, and may be accepted', () => {
  const pages = [
    seen('/', {}, { kind: 'own', place: 'A place to belong' }),
    seen(
      '/give/',
      { place: 'By mail', wanted: 'The mailbox' },
      { place: 'In person', wanted: 'You with a coffee' },
      { kind: 'own', place: 'Online' },
    ),
    seen('/new/', {}),
  ];
  const lines = churchLines(finished(), pictures, 0, pages);
  assert.deepEqual(
    lines.map((l) => [l.name, l.stops, l.firm]),
    [['empty pictures', true, undefined]],
  );
  assert.match(lines[0].what, /^3 places have no picture of the church's own yet\./);
  assert.deepEqual(lines[0].where.split('\n'), [
    'Give, "By mail": The mailbox.',
    'Give, "In person": Jacob with a coffee.',
    '/new/, the top.',
  ]);
  assert.match(
    churchLines(finished(), pictures, 0, [seen('/new/', {})])[0].what,
    /^1 place has no picture .* At launch it closes, and the words take its place\.$/,
  );
  assert.ok(!churchOk(finished(), pictures, lines).join().includes('Every picture'));
});

// The site opens with the notes off, so a note, a box or a sign never stands between a visitor and
// a stand-in (2027-01-02: this list once said that one did).
test('no line says that a note or a sign hides something from visitors', () => {
  const docs = withTop({ backgroundImage: photo('image-stock') });
  docs.push({
    _id: 'page-extra',
    _type: 'page',
    title: 'Extra',
    slug: { current: 'extra' },
    pageBuilder: [{ _type: 'imageText', heading: 'Us', image: photo('image-stock') }],
  });
  const lines = churchLines(docs, pictures, 3, [seen('/', {}), seen('/give/', {})]);
  assert.deepEqual(
    lines.map((l) => l.name),
    ['home photo', 'saved stand-ins', 'empty pictures', 'questions'],
  );
  for (const l of lines)
    assert.doesNotMatch(`${l.what} ${l.where}`, /photo needed|\bsign\b|covers/i, l.name);
});

test('a section hidden in the Studio is not on the site, so its picture is not counted', () => {
  const docs = finished();
  docs[1].pageBuilder = [{ _type: 'textSection', hidden: true, image: photo('image-stock') }];
  assert.deepEqual(names(docs), []);
  const [hero, ...rest] = withTop({ backgroundImage: photo('image-stock') })[0]
    .pageBuilder as Doc[];
  docs[0].pageBuilder = [{ ...hero, hidden: true }, ...rest];
  assert.equal(homeTop(docs, pictures).shows, 'nothing');
});

test('a stand-in saved on any other page stops the launch, cannot be accepted, and is named', () => {
  const docs = finished();
  docs[1].pageBuilder = [
    { _type: 'heroSection', heading: 'Give', backgroundImage: photo('image-stock') },
    {
      _type: 'cardsSection',
      heading: 'Ways to give',
      cards: [
        { _type: 'card', title: 'By mail', image: photo('image-stock') },
        { _type: 'card', title: 'In person', image: photo('image-own') },
      ],
    },
    { _type: 'textSection', heading: 'Our story', video: file('file-stock') },
  ];
  const clip = { _id: 'file-stock', originalFilename: 'stand-in-pews.mp4' };
  const [line, ...others] = churchLines(docs, [...pictures, clip]);
  assert.deepEqual([line.name, line.stops, line.firm], ['saved stand-ins', true, true]);
  assert.match(line.what, /^3 stand-ins saved in the Studio would still be on the site after/);
  assert.deepEqual(line.where.split('\n'), [
    'Give, the top: x.jpg.',
    'Give, "By mail": x.jpg.',
    'Give, "Our story": stand-in-pews.mp4.',
  ]);
  assert.deepEqual(others, []);
});

test('the page has the last word: a stand-in from a document with no page of its own counts too', () => {
  const docs = finished();
  docs.push({ _id: 'g', _type: 'person', name: 'A deacon', photo: photo('image-stock') });
  assert.deepEqual(names(docs), []);
  const saved = (path: string, place: string) => seen(path, { kind: 'saved', place });
  const lines = (...pages: PagePhotos[]) => churchLines(docs, pictures, 0, pages);
  const [line] = lines(saved('/leadership/', 'Our deacons'), seen('/', { kind: 'saved' }));
  assert.deepEqual([line.name, line.firm], ['saved stand-ins', true]);
  assert.equal(line.where, '/leadership/, "Our deacons".');
  // One that the document and the page both show is named once, with its file.
  docs[1].pageBuilder = [{ _type: 'textSection', heading: 'By mail', image: photo('image-stock') }];
  assert.equal(lines(saved('/give/', 'By mail'))[0].where, 'Give, "By mail": x.jpg.');
  // The card for the first message, once a message is up and uses its photo.
  const home = finished();
  (home[0].pageBuilder as Doc[])[1].image = photo('image-stock');
  assert.deepEqual(
    churchLines(home, pictures, 0, [saved('/', 'Last Sunday')]).map((l) => l.name),
    ['saved stand-ins', 'message photo'],
  );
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
  assert.deepEqual(savedStandIns(docs, pictures), []);
});

test('a page with nothing on it stops the launch, unless it is put away', () => {
  const empty = { _id: 'w', _type: 'page', title: 'Watch', slug: slug('watch'), pageBuilder: [] };
  assert.deepEqual(stops([...finished(), empty]), ['empty page /watch/']);
  const away = [...finished(), { ...empty, archived: true }];
  assert.deepEqual(stops(away), []);
  assert.match(churchOk(away, pictures, []).join(), /nobody sees them: Watch/);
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
