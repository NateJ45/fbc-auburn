// Safe to edit by hand
// scaffold-file: porch-pages
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  childrenDays,
  directionsUrl,
  drawableCards,
  drawablePhotos,
  drawableStops,
  drawsNothing,
  GALLERY_MAX,
  panelButtonLabel,
  weekRooms,
  STACK_MAX,
  TRAVEL_MAX,
  travelUnit,
  visitAnswerRows,
  withoutEmptyDetails,
  mapTown,
  waySteps,
} from './details-blocks.ts';

const photo = { asset: { _ref: 'image-abc-10x10-jpg' }, alt: 'x' };

describe('travel stops', () => {
  it('needs a place and whole minutes from 1 to 240', () => {
    const rows = drawableStops([
      { place: 'Fairfield', minutes: 12 },
      { place: '', minutes: 5 },
      { place: 'Nowhere' },
      { place: 'Too far', minutes: 241 },
      { place: 'Zero', minutes: 0 },
      { place: 'Not a number', minutes: Number.NaN },
    ]);
    assert.deepEqual(
      rows.map((r) => r.place),
      ['Fairfield'],
    );
  });
  it('keeps at most six', () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ place: `P${i}`, minutes: i + 1 }));
    assert.equal(drawableStops(many).length, TRAVEL_MAX);
  });
  it('says drive unless the mode is walk', () => {
    assert.equal(travelUnit('walk'), 'min walk');
    assert.equal(travelUnit('drive'), 'min drive');
    assert.equal(travelUnit(undefined), 'min drive');
  });
  it('builds a directions link from the typed place, and none without an address', () => {
    const url = directionsUrl('Fairfield, OH', '1 Test Road, Hamilton, OH', 'walk');
    assert.ok(url?.startsWith('https://www.google.com/maps/dir/?'));
    const p = new URL(url ?? '').searchParams;
    assert.equal(p.get('origin'), 'Fairfield, OH');
    assert.equal(p.get('destination'), '1 Test Road, Hamilton, OH');
    assert.equal(p.get('travelmode'), 'walking');
    assert.equal(directionsUrl('Fairfield', ''), null);
    assert.equal(directionsUrl('', '1 Test Road'), null);
  });
});

describe('cards and photos', () => {
  it('a card needs a title, and at most eight', () => {
    assert.equal(drawableCards([{ title: ' ' }, { text: 'no title' }]).length, 0);
    const many = Array.from({ length: 12 }, (_, i) => ({ title: `T${i}` }));
    assert.equal(drawableCards(many).length, STACK_MAX);
  });
  it('a gallery photo needs a picture, and at most sixteen', () => {
    assert.equal(drawablePhotos([{ alt: 'no asset' }, null]).length, 0);
    assert.equal(drawablePhotos(Array.from({ length: 30 }, () => photo)).length, GALLERY_MAX);
  });
});

describe('what to know before Sunday', () => {
  const kids = { question: 'What about my kids?', answer: 'They are welcome.' };
  const park = { question: 'Where do I park?', answer: 'In front.', detail: ' The lot. ' };
  const facts = { times: 'Worship 11:00', place: '1 Main St' };
  it('puts the times second, after the answer about children', () => {
    const rows = visitAnswerRows({ rows: [kids, park] }, facts);
    assert.deepEqual(
      rows.map((r) => r.question),
      ['What about my kids?', 'When is it?', 'Where do I park?'],
    );
    assert.equal(rows[1].answer, 'Worship 11:00');
    assert.match(rows[1].detail, /1 Main St/);
    assert.equal(rows[1].when, true);
  });
  it('leaves the times out when switched off or when none are on file', () => {
    assert.equal(visitAnswerRows({ rows: [kids], showTimes: false }, facts).length, 1);
    assert.equal(visitAnswerRows({ rows: [kids] }, { times: '', place: '' }).length, 1);
  });
  it('drops a half-written answer, and draws nothing without one whole answer', () => {
    assert.equal(visitAnswerRows({ rows: [{ question: 'Only asked' }] }, facts).length, 0);
    assert.equal(drawsNothing({ _type: 'visitAnswersSection', rows: null }), true);
    assert.equal(drawsNothing({ _type: 'visitAnswersSection', rows: [kids] }), false);
  });
});

describe('empty blocks', () => {
  it('draw nothing and are dropped', () => {
    assert.equal(drawsNothing({ _type: 'photoGrowSection', image: {} }), true);
    assert.equal(drawsNothing({ _type: 'photoGrowSection', image: photo }), false);
    assert.equal(drawsNothing({ _type: 'travelTimeSection', items: [] }), true);
    assert.equal(drawsNothing({ _type: 'stackedCardsSection' }), true);
    assert.equal(drawsNothing({ _type: 'pewNotesSection', items: [{ quote: 'q' }] }), true);
    assert.equal(
      drawsNothing({ _type: 'pewNotesSection', items: [{ quote: 'q', name: 'Ann' }] }),
      false,
    );
    assert.equal(drawsNothing({ _type: 'circleGallerySection', images: [] }), true);
    assert.equal(drawsNothing({ _type: 'contactPanelSection' }), true);
    assert.equal(drawsNothing({ _type: 'contactPanelSection', form: { _id: 'f' } }), false);
    assert.equal(drawsNothing({ _type: 'heroSection' }), false);
  });
  it('withoutEmptyDetails keeps every other block', () => {
    const list = [{ _type: 'heroSection' }, { _type: 'travelTimeSection' }];
    assert.deepEqual(withoutEmptyDetails(list), [{ _type: 'heroSection' }]);
  });
  it('the panel button reads Get in touch by default', () => {
    assert.equal(panelButtonLabel(''), 'Get in touch');
    assert.equal(panelButtonLabel('Write to us'), 'Write to us');
  });
});

describe('mapTown', () => {
  const TOWNS = ['oxford', 'hamilton', 'fairfield'];
  it('finds the town however it is written', () => {
    assert.equal(mapTown('Hamilton', TOWNS), 'hamilton');
    assert.equal(mapTown('from Oxford, on 27', TOWNS), 'oxford');
  });
  it('draws no line for a town that is not on the map', () => {
    assert.equal(mapTown('Ross', TOWNS), undefined);
    assert.equal(mapTown('', TOWNS), undefined);
  });
});

describe('waySteps', () => {
  it('takes a line for each turn', () => {
    assert.deepEqual(waySteps('Take 129 west.\n\n  Turn right at the light. \nOn the left.'), [
      'Take 129 west.',
      'Turn right at the light.',
      'On the left.',
    ]);
  });
  it('cuts one pasted paragraph at its sentences, not at a decimal', () => {
    assert.deepEqual(waySteps('Take 27 south. Turn right. The church is 3.5 miles on the left.'), [
      'Take 27 south.',
      'Turn right.',
      'The church is 3.5 miles on the left.',
    ]);
  });
  it('has nothing to draw without words', () => {
    assert.deepEqual(waySteps(undefined), []);
    assert.deepEqual(waySteps(' \n '), []);
  });
});

// Where your kids will be, and the opened-up church (2027-01-01).
const WEEK = [
  {
    key: 'sunday-school',
    label: 'Life Groups (Sunday School for all ages)',
    day: 'sunday',
    minutes: 585,
  },
  { key: 'worship', label: 'Worship', day: 'sunday', minutes: 660 },
  { key: 'wednesday', label: 'Bible study for kids and adults', day: 'wednesday', minutes: 1110 },
  { key: 'youth', label: 'Free dinner for everyone', day: 'wednesday', minutes: 1080 },
].map((s) => ({ ...s, timeLabel: '', confirmed: true }));

describe('childrenDays', () => {
  it('takes the time and the day from Church facts, and keeps typed words under the day above', () => {
    const days = childrenDays(
      [
        { gathering: 'sunday-school', title: 'Life Groups', photo: { asset: { _id: 'a' } } },
        { gathering: 'worship', title: 'Worship' },
        { when: 'After worship' },
        { when: 'After worship', title: 'Kids', clip: { url: 'https://cdn.sanity.io/x.mp4' } },
        { gathering: 'youth', title: 'Dinner' },
      ],
      WEEK,
    );
    assert.deepEqual(
      days.map((d) => [d.name, d.times.map((t) => t.clock)]),
      [
        ['Sunday morning', ['9:45', '11:00', 'After worship']],
        ['Wednesday night', ['6:00']],
      ],
    );
    // Its picture, and its place in the shot list: a row with no title is not drawn and not counted.
    assert.deepEqual(
      days.flatMap((d) => d.times.map((t) => [t.index, Boolean(t.photo), Boolean(t.clip)])),
      [
        [0, true, false],
        [1, false, false],
        [2, false, true],
        [3, false, false],
      ],
    );
  });
  it('has a link only when both the words and the address are typed', () => {
    const row = { gathering: 'youth', title: 'Dinner', linkLabel: 'Need a ride?' };
    const link = (r: object) => childrenDays([r], WEEK)[0].times[0].link;
    assert.equal(link(row), null);
    assert.deepEqual(link({ ...row, linkHref: '/contact/' }), {
      label: 'Need a ride?',
      href: '/contact/',
    });
  });
  it('leaves out a row with no title, and draws nothing when every row is empty', () => {
    assert.deepEqual(childrenDays([{ gathering: 'worship' }, {}], WEEK), []);
    assert.equal(drawsNothing({ _type: 'childrenTimesSection', rows: [{}] }), true);
    assert.equal(drawsNothing({ _type: 'childrenTimesSection', rows: [{ title: 'Kids' }] }), false);
  });
});

describe('weekRooms', () => {
  it('has a room for each Sunday gathering and the first of the weeknight, without the brackets', () => {
    assert.deepEqual(
      weekRooms(WEEK).map((r) => [r.room, r.day, r.clock, r.name]),
      [
        ['class', 'Sunday', '9:45', 'Life Groups'],
        ['worship', 'Sunday', '11:00', 'Worship'],
        ['table', 'Wednesday', '6:00', 'Free dinner for everyone'],
      ],
    );
    assert.deepEqual(weekRooms([]), []);
  });
});
