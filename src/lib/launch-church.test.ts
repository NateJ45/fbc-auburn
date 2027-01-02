// The church's half of `npm run launch:check` (launch-church.ts): what is read, and what stops launch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { churchLines, churchOk, homeTop, ownEvents, pageOf, type Doc } from './launch-church.ts';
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

test('a stand-in at the top of Home stops the launch; one behind the first message does not', () => {
  const docs = finished();
  const [hero, watch] = docs[0].pageBuilder as Doc[];
  hero.backgroundImage = photo('image-stock');
  watch.image = photo('image-stock');
  assert.deepEqual(stops(docs), ['home photo']);
  // That card stays off the page until there is a message, and by then no stand-in is drawn.
  assert.deepEqual(names(docs), ['home photo']);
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
  const clip = { _id: 'file-stock', originalFilename: 'stand-in-pews.mp4' };
  const library = [...pictures, clip];
  const still = { backgroundImage: photo('image-own') };
  const film = { backgroundVideo: file('file-own') };
  const ways: [Doc, string, RegExp][] = [
    [still, 'photo', /shows the church's own photo/],
    [film, 'clip', /plays the church's own clip/],
    [{ ...still, backgroundVideoPhone: file('file-own') }, 'clip', /clip/],
    // Launch takes the stand-in away, and the church's own stays.
    [{ ...film, backgroundImage: photo('image-stock') }, 'clip', /clip/],
    [{ ...still, backgroundVideo: file('file-stock') }, 'photo', /photo/],
  ];
  for (const [hero, shows, says] of ways) {
    const docs = withTop(hero);
    assert.equal(homeTop(docs, library), shows);
    assert.deepEqual(churchLines(docs, library), [], shows);
    assert.match(churchOk(docs, library, [])[0], says);
  }
  assert.equal(homeTop(withTop({ backgroundVideo: file('file-stock') }), library), 'stand-in');
});

test('until then the launch stops, and the line says what a visitor would meet', () => {
  const line = (hero: Doc, ...pages: PagePhotos[]) =>
    churchLines(withTop(hero), pictures, 0, pages)[0];
  for (const hero of [{ backgroundImage: photo('image-stock') }, {}]) {
    const now = line(hero, seen('/', {}));
    assert.deepEqual([now.name, now.stops], ['home photo', true]);
    assert.match(
      now.where,
      /^Home \(\/\)\. A stand-in holds the place today\. At launch it goes, and/,
    );
    assert.ok(!churchOk(withTop(hero), pictures, [now]).join().includes('top of Home'));
  }
  // With nothing there at all, or a stand-in further down, it says nothing about the top today.
  const bare = 'Home (/). The welcome stands on plain brown.';
  assert.equal(line({}).where, bare);
  assert.equal(line({}, seen('/', { place: 'Last Sunday' })).where, bare);
});

/** A page of the site, and the pictures on it. */
const seen = (path: string, ...photos: Partial<Photo>[]): PagePhotos => ({
  path,
  photos: photos.map((p) => ({ standIn: true, place: '', wanted: '', ...p })),
});

test('every stand-in stops the launch, and is named by page and place', () => {
  const pages = [
    seen('/', { standIn: false }, { place: 'A place to belong' }),
    seen(
      '/give/',
      { place: 'By mail', wanted: 'The mailbox' },
      { place: 'In person', wanted: 'You with a coffee' },
      { standIn: false, place: 'Online' },
    ),
    seen('/new/', {}),
  ];
  const lines = churchLines(finished(), pictures, 0, pages);
  assert.deepEqual(
    lines.map((l) => [l.name, l.stops]),
    [['stand-ins', true]],
  );
  assert.match(lines[0].what, /^4 pictures are stand-ins\. At launch they go, and the words close/);
  assert.deepEqual(lines[0].where.split('\n'), [
    'Home, "A place to belong".',
    'Give, "By mail": The mailbox.',
    'Give, "In person": Jacob with a coffee.',
    '/new/, the top.',
  ]);
  assert.ok(!churchOk(finished(), pictures, lines).join().includes('Every picture'));
});

test('the top of Home has a line of its own, so the rest are "more"', () => {
  const docs = withTop({ backgroundImage: photo('image-stock') });
  const more = (...photos: Partial<Photo>[]) =>
    churchLines(docs, pictures, 0, [seen('/', {}, ...photos)]).map((l) => l.what)[1];
  assert.equal(more(), undefined);
  assert.match(more({ place: 'A' }), /^1 more picture is a stand-in\. At launch it goes, and/);
  assert.match(more({ place: 'A' }, { place: 'B' }), /^2 more pictures are stand-ins\./);
  // Under the church's own clip a stand-in is only the still, so it is one of the rest.
  const own = { backgroundVideo: file('file-own'), backgroundImage: photo('image-stock') };
  const [line] = churchLines(withTop(own), pictures, 0, [seen('/', {})]);
  assert.deepEqual([line.name, line.where], ['stand-ins', 'Home, the top.']);
});

// The site opens with the notes off, so a note, a box or a sign never stands between a visitor and
// a stand-in (2027-01-02: this list once said that one did).
test('no line says that a note or a sign hides something from visitors', () => {
  const docs = withTop({ backgroundImage: photo('image-stock') });
  const lines = churchLines(docs, pictures, 3, [seen('/', {}), seen('/give/', {})]);
  assert.deepEqual(
    lines.map((l) => l.name),
    ['home photo', 'stand-ins', 'questions'],
  );
  for (const l of lines)
    assert.doesNotMatch(`${l.what} ${l.where}`, /photo needed|\bsign\b|covers/i, l.name);
});

test('a section hidden in the Studio is not on the site, so nothing in it is counted', () => {
  const docs = finished();
  docs[1].pageBuilder = [{ _type: 'textSection', hidden: true, body: '[Jacob: which address?]' }];
  assert.deepEqual(names(docs), []);
  const [hero, ...rest] = docs[0].pageBuilder as Doc[];
  docs[0].pageBuilder = [{ ...hero, hidden: true }, ...rest];
  assert.equal(homeTop(docs, pictures), 'nothing');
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
