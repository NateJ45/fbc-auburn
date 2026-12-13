// The "This Sunday" board's logic (src/lib/sunday-board.ts): every row is worked out from
// the documents, drafts are found and checked, and nothing is a stored tick.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBoard,
  draftNeeds,
  noticeActiveOn,
  versionsOf,
  type BoardData,
  type SermonRead,
  addressChanged,
} from './sunday-board.ts';

// Friday 2026-12-11, 10 am church time (15:00 UTC): the coming Sunday is the 13th.
const NOW = new Date('2026-12-11T15:00:00Z');
const SUNDAY = '2026-12-13';

const SETTINGS = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  serviceTimes: [
    { _key: 'a', label: 'Sunday School', day: 'Sunday', time: '9:45 am', confirmed: true },
    { _key: 'b', label: 'Worship', day: 'Sunday', time: '11:00 am', confirmed: true },
  ],
  liveStreamUrl: 'https://www.facebook.com/fbcauburn/live',
};

const empty = (over: Partial<BoardData> = {}): BoardData => ({
  settings: [SETTINGS],
  sermons: [],
  bulletins: [],
  notices: [],
  events: [],
  ...over,
});

const sermon = (over: Partial<SermonRead> = {}): SermonRead => ({
  _id: 's1',
  _type: 'sermon',
  title: 'The Word Became Flesh',
  date: SUNDAY,
  passage: 'John 1:1-18',
  slug: 'the-word-2026-12-13',
  ...over,
});

const row = (data: BoardData, key: string) =>
  buildBoard(data, NOW).rows.find((r) => r.key === key)!;

describe('versionsOf', () => {
  it('pairs a draft with its published copy and prefers the draft', () => {
    const [v] = versionsOf([
      { _id: 'drafts.x', _type: 'sermon', title: 'New' } as SermonRead,
      { _id: 'x', _type: 'sermon', title: 'Old' } as SermonRead,
    ]);
    assert.equal(v.id, 'x');
    assert.equal(v.current.title, 'New');
    assert.ok(v.draft && v.published);
  });
});

describe('the header', () => {
  it('names the coming Sunday and its gatherings', () => {
    const b = buildBoard(empty(), NOW);
    assert.equal(b.sunday?.date, SUNDAY);
    assert.deepEqual(
      b.gatherings.map((g) => g.time),
      ['9:45 am', '11:00 am'],
    );
  });
  it('shows a changed Sunday', () => {
    const b = buildBoard(
      empty({
        settings: [
          {
            ...SETTINGS,
            timeChanges: [
              { _key: 'c', date: SUNDAY, change: 'time', service: 'Worship', time: '10:30 am' },
            ],
          },
        ],
      }),
      NOW,
    );
    assert.equal(b.sunday?.changed, true);
    assert.equal(b.gatherings.find((g) => g.label === 'Worship')?.note, 'was 11:00 am');
    assert.equal(
      row(
        empty({
          settings: b.facts
            ? [
                {
                  ...SETTINGS,
                  timeChanges: [
                    {
                      _key: 'c',
                      date: SUNDAY,
                      change: 'time',
                      service: 'Worship',
                      time: '10:30 am',
                    },
                  ],
                },
              ]
            : [],
        }),
        'times',
      ).state,
      'done',
    );
  });
  it('uses the draft of Site settings when there is one', () => {
    const b = buildBoard(
      empty({
        settings: [SETTINGS, { ...SETTINGS, _id: 'drafts.siteSettings', liveStreamUrl: null }],
      }),
      NOW,
    );
    assert.equal(b.rows.find((r) => r.key === 'live')?.state, 'todo');
  });
});

describe('the sermon row', () => {
  it('is todo with no sermon for that Sunday', () => {
    assert.equal(row(empty(), 'sermon').state, 'todo');
    assert.equal(
      row(empty({ sermons: [sermon({ _id: 'z', date: '2026-12-06' })] }), 'sermon').state,
      'todo',
    );
  });
  it('is a draft when saved but not published', () => {
    assert.equal(row(empty({ sermons: [sermon({ _id: 'drafts.s1' })] }), 'sermon').state, 'draft');
  });
  it('is a draft when published without a passage', () => {
    const r = row(empty({ sermons: [sermon({ passage: '' })] }), 'sermon');
    assert.equal(r.state, 'draft');
    assert.match(r.headline, /passage/);
  });
  it('is done once published with a title and passage, and mentions pending changes', () => {
    assert.equal(row(empty({ sermons: [sermon()] }), 'sermon').state, 'done');
    const r = row(empty({ sermons: [sermon(), sermon({ _id: 'drafts.s1' })] }), 'sermon');
    assert.equal(r.state, 'done');
    assert.match(r.detail, /not published/);
  });
});

describe('the bulletin row', () => {
  const b = (over = {}) => ({
    _id: 'b1',
    _type: 'download',
    title: 'Bulletin for December 13',
    category: 'bulletin',
    date: SUNDAY,
    hasFile: true,
    ...over,
  });
  it('is todo with none, and ignores other kinds and other weeks', () => {
    assert.equal(row(empty(), 'bulletin').state, 'todo');
    assert.equal(row(empty({ bulletins: [b({ category: 'form' })] }), 'bulletin').state, 'todo');
    assert.equal(row(empty({ bulletins: [b({ date: '2026-12-06' })] }), 'bulletin').state, 'todo');
  });
  it('accepts a bulletin dated earlier in the week', () => {
    assert.equal(row(empty({ bulletins: [b({ date: '2026-12-11' })] }), 'bulletin').state, 'done');
  });
  it('is a draft with no file, or unpublished', () => {
    assert.equal(row(empty({ bulletins: [b({ hasFile: false })] }), 'bulletin').state, 'draft');
    assert.equal(row(empty({ bulletins: [b({ _id: 'drafts.b1' })] }), 'bulletin').state, 'draft');
  });
  it('is done once published with a file', () => {
    assert.equal(row(empty({ bulletins: [b()] }), 'bulletin').state, 'done');
  });
});

describe('notices', () => {
  const n = (over = {}) => ({
    _id: 'n1',
    _type: 'announcement',
    internalTitle: 'x',
    message: 'Snow plan: check the website.',
    enabled: true,
    ...over,
  });
  it('checks the dates on the church calendar and the switch', () => {
    assert.ok(noticeActiveOn(n(), SUNDAY));
    assert.ok(!noticeActiveOn(n({ enabled: false }), SUNDAY));
    assert.ok(!noticeActiveOn(n({ endDate: '2026-12-10T23:00:00Z' }), SUNDAY));
    assert.ok(!noticeActiveOn(n({ startDate: '2026-12-20T15:00:00Z' }), SUNDAY));
    assert.ok(
      noticeActiveOn(
        n({ startDate: '2026-12-01T15:00:00Z', endDate: '2026-12-14T04:00:00Z' }),
        SUNDAY,
      ),
    );
  });
  it('is calm when there are none (optional), done when showing, draft when unpublished', () => {
    const none = row(empty(), 'notices');
    assert.equal(none.state, 'none');
    assert.equal(none.optional, true);
    assert.equal(row(empty({ notices: [n()] }), 'notices').state, 'done');
    assert.equal(row(empty({ notices: [n({ _id: 'drafts.n1' })] }), 'notices').state, 'draft');
  });
});

describe('events this week', () => {
  const e = (over = {}) => ({
    _id: 'e1',
    _type: 'event',
    title: 'Christmas cantata',
    slug: 'cantata',
    start: '2026-12-12T00:00:00Z', // Friday 7 pm church time
    ...over,
  });
  it('is none with nothing in the week', () => {
    assert.equal(row(empty(), 'events').state, 'none');
    assert.equal(
      row(empty({ events: [e({ start: '2026-12-30T00:00:00Z' })] }), 'events').state,
      'none',
    );
  });
  it('counts an event in the window, and a repeating one', () => {
    assert.equal(row(empty({ events: [e()] }), 'events').state, 'done');
    const weekly = e({
      _id: 'e2',
      title: 'Saturday men’s breakfast',
      start: '2026-11-07T14:00:00Z',
      repeats: 'weekly',
    });
    const r = row(empty({ events: [weekly] }), 'events');
    assert.equal(r.state, 'done');
    assert.match(r.detail, /men’s breakfast/);
  });
  it('flags an unpublished one', () => {
    assert.equal(row(empty({ events: [e({ _id: 'drafts.e1' })] }), 'events').state, 'draft');
  });
});

describe('the live row', () => {
  it('is done with a live link and todo without one', () => {
    assert.equal(row(empty(), 'live').state, 'done');
    assert.equal(
      row(empty({ settings: [{ ...SETTINGS, liveStreamUrl: null }] }), 'live').state,
      'todo',
    );
  });
});

describe('what is left, and the drafts', () => {
  it('counts only the required rows that are not done', () => {
    assert.equal(buildBoard(empty(), NOW).left, 2); // sermon and bulletin
    const all = buildBoard(
      empty({
        sermons: [sermon()],
        bulletins: [
          {
            _id: 'b1',
            _type: 'download',
            category: 'bulletin',
            date: SUNDAY,
            title: 'B',
            hasFile: true,
          },
        ],
      }),
      NOW,
    );
    assert.equal(all.left, 0);
  });
  it('lists drafts with what they still need, and leaves scheduled ones alone', () => {
    const b = buildBoard(
      empty({
        sermons: [
          sermon({ _id: 'drafts.s1', slug: null }),
          sermon({ _id: 'drafts.s2', publishAt: '2026-12-12T12:00:00Z' }),
        ],
      }),
      NOW,
    );
    const a = b.drafts.find((d) => d.id === 's1')!;
    assert.match(a.problems.join(' '), /web address/);
    assert.equal(a.scheduled, false);
    assert.equal(b.drafts.find((d) => d.id === 's2')!.scheduled, true);
  });
  it('offers Church facts only when it has a draft, and marks it wide', () => {
    assert.equal(buildBoard(empty(), NOW).drafts.length, 0);
    const d = buildBoard(
      empty({ settings: [SETTINGS, { ...SETTINGS, _id: 'drafts.siteSettings' }] }),
      NOW,
    ).drafts;
    assert.equal(d.length, 1);
    assert.equal(d[0].wide, true);
    assert.equal(d[0].id, 'siteSettings');
  });
});

describe('draftNeeds', () => {
  it('reads each type', () => {
    assert.deepEqual(draftNeeds('announcement', { internalTitle: 'a', message: 'b' }), []);
    assert.deepEqual(draftNeeds('announcement', {}), ['an internal name', 'the message']);
    assert.ok(
      draftNeeds('download', { title: 'x', category: 'bulletin', date: SUNDAY }).includes(
        'the file',
      ),
    );
    assert.deepEqual(draftNeeds('siteSettings', {}), []);
  });
});

describe('addressChanged', () => {
  const pathFor = (_t: string, d: unknown) => {
    const slug = (d as { slug?: { current?: string } }).slug?.current;
    return slug ? `/sermons/${slug}/` : null;
  };
  const doc = (id: string, slug: string | null) =>
    ({ _id: id, _type: 'sermon', slug }) as SermonRead;
  it('is true only when a published copy exists and its path differs', () => {
    assert.equal(addressChanged('sermon', doc('x', 'a'), doc('drafts.x', 'b'), pathFor), true);
    assert.equal(addressChanged('sermon', doc('x', 'a'), doc('drafts.x', 'a'), pathFor), false);
    assert.equal(addressChanged('sermon', null, doc('drafts.x', 'b'), pathFor), false);
    assert.equal(addressChanged('sermon', doc('x', 'a'), doc('drafts.x', null), pathFor), false);
    assert.equal(addressChanged('sermon', doc('x', 'a'), doc('drafts.x', 'b')), false);
  });
  it('marks the draft item on the board', () => {
    const b = buildBoard(
      empty({ sermons: [sermon({ slug: 'old' }), sermon({ _id: 'drafts.s1', slug: 'new' })] }),
      NOW,
      pathFor,
    );
    assert.equal(b.drafts.find((d) => d.id === 's1')?.addressChanged, true);
  });
});
