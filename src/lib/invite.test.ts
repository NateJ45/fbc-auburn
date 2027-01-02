// The invitation's words, link and days. The friend's half of the name rule is invite-greeting.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COME_PATH,
  COME_WEDNESDAY_PATH,
  INVITE_WORDS,
  WELCOME_WORDS,
  datedWords,
  emailHref,
  factLines,
  hasMessages,
  inviteLink,
  inviteMessage,
  inviteName,
  nextDay,
  textHref,
  typedName,
  whenLine,
} from './invite.ts';
import { atFrontDoors, friendAnswers, inviteChoices, inviteDays } from './invite-days.ts';
import { resolveChurchFacts } from './church-facts.ts';
import type { RawChurchFacts } from './church-facts.ts';
import { toCalendarEvents } from './sanity-events.ts';

// The shape Church facts has in the Studio. Made-up street, so nothing here reads as the real one.
const SETTINGS = {
  churchAddress: {
    street: '1 Main St',
    city: 'Hamilton',
    state: 'OH',
    zip: '45013',
    confirmed: true,
  },
  serviceTimes: [
    { _key: 'lg', label: 'Life Groups', day: 'sunday', time: '09:45', confirmed: true },
    {
      _key: 'w',
      label: 'Worship',
      day: 'sunday',
      time: '11:00',
      note: 'about an hour',
      confirmed: true,
    },
    { _key: 'd', label: 'Free dinner', day: 'wednesday', time: '18:00', confirmed: true },
    {
      _key: 'b',
      label: 'Bible study',
      day: 'wednesday',
      time: '18:30',
      homeTime: '19:00',
      confirmed: true,
    },
  ],
} as unknown as RawChurchFacts;
const facts = resolveChurchFacts(SETTINGS);
const church = 'First Baptist Church of Auburn';
// Saturday, January 2, 2027, noon in Hamilton.
const SATURDAY = new Date('2027-01-02T17:00:00Z');
const choices = (now = SATURDAY, over: Partial<Parameters<typeof inviteChoices>[0]> = {}) =>
  inviteChoices({ facts, events: null, now, churchName: church, ...over });

test('this Sunday is first and Wednesday night second, with the days and times from Church facts', () => {
  const [sunday, wednesday, ...rest] = choices();
  assert.equal(rest.length, 0, 'no events, nothing else offered');
  assert.equal(sunday.label, 'This Sunday');
  assert.equal(sunday.path, COME_PATH);
  assert.equal(whenLine(sunday.days[0]), 'Sunday, January 3, 11:00 am');
  assert.deepEqual(sunday.place, [church, '1 Main St, Hamilton']);
  assert.equal(wednesday.path, COME_WEDNESDAY_PATH);
  assert.equal(whenLine(wednesday.days[0]), 'Wednesday, January 6, 6:00 pm');
  assert.deepEqual(wednesday.days[0].plan, ['Free dinner', 'then Bible study at 6:30 pm']);
});

test('once worship has started, the invitation is for next Sunday; a friend still sees today', () => {
  const [sunday] = choices();
  const during = new Date('2027-01-03T16:20:00Z'); // 11:20 am in Hamilton
  assert.equal(nextDay(sunday.days, during)?.day, 'Sunday, January 10');
  assert.equal(nextDay(sunday.days, during, 'over')?.day, 'Sunday, January 3');
  assert.equal(
    nextDay(sunday.days, new Date('2027-01-03T18:00:00Z'), 'over')?.day,
    'Sunday, January 10',
  );
  assert.equal(nextDay([], during), null);
});

test('a Sunday that is called off is never offered, and the words name the date', () => {
  const off = resolveChurchFacts({
    ...SETTINGS,
    timeChanges: [
      {
        _key: 'snow',
        date: '2027-01-03',
        change: 'cancelled',
        service: 'Worship',
        note: 'The roads are icy',
      },
      { _key: 'snow2', date: '2027-01-03', change: 'cancelled', service: 'Life Groups' },
    ],
  } as unknown as RawChurchFacts);
  const days = inviteDays(off, 0, SATURDAY);
  assert.equal(days[0].day, 'Sunday, January 10');
  assert.equal(days[0].usual, false);
  assert.equal(days[0].missed, 'There is no service on Sunday, January 3. The roads are icy.');
  assert.equal(days[1].usual, true);
  assert.equal(days[1].missed, '');
  assert.equal(
    datedWords('Come with me this Sunday.', days[0]),
    'Come with me on Sunday, January 10.',
  );
  assert.equal(datedWords('Come with me this Sunday.', days[1]), 'Come with me this Sunday.');
});

test('a changed time is the one on the invitation', () => {
  const moved = resolveChurchFacts({
    ...SETTINGS,
    timeChanges: [
      { _key: 'm', date: '2027-01-03', change: 'time', service: 'Worship', time: '10:30' },
    ],
  } as unknown as RawChurchFacts);
  const [day] = inviteDays(moved, 0, SATURDAY);
  assert.equal(whenLine(day), 'Sunday, January 3, 10:30 am');
  assert.equal(day.change, 'Worship at 10:30 am instead of 11:00 am.');
});

test('a real event is offered with its own page; a sample, a cancelled or a past one never is', () => {
  const doc = (over: object) => ({
    _id: 'event-soup',
    title: 'Soup supper',
    slug: 'soup-supper',
    start: '2027-01-16T22:00:00Z',
    end: '2027-01-17T00:00:00Z',
    ...over,
  });
  const events = toCalendarEvents([
    doc({}),
    doc({ _id: 'sample-event-tea', title: 'Made up tea', slug: 'tea' }),
    doc({ _id: 'event-off', title: 'Called off', slug: 'off', cancelled: true }),
    doc({
      _id: 'event-old',
      title: 'Long ago',
      slug: 'old',
      start: '2026-01-16T22:00:00Z',
      end: null,
    }),
    doc({ _id: 'event-hall', title: 'In the hall', slug: 'hall', location: 'Fellowship Hall' }),
    doc({ _id: 'event-away', title: 'Away', slug: 'away', location: 'Hueston Woods State Park' }),
    doc({
      _id: 'event-carols',
      title: 'Carols',
      slug: 'carols',
      start: '2027-01-17T00:00:00Z',
      end: null,
    }),
  ] as never);
  const offered = choices(SATURDAY, { events }).filter((c) => c.kind === 'event');
  assert.deepEqual(offered.map((c) => c.id).sort(), ['away', 'carols', 'hall', 'soup-supper']);
  const by = (id: string) => offered.find((c) => c.id === id)!;
  const soup = by('soup-supper');
  assert.equal(soup.path, '/events/soup-supper/');
  assert.equal(whenLine(soup.days[0]), 'Saturday, January 16, 5:00 pm');
  assert.deepEqual(soup.place, [church, '1 Main St, Hamilton']);
  assert.equal(soup.look, 'event');
  assert.equal(by('carols').look, 'evening', 'at seven the card has its lights on');
  assert.deepEqual(by('hall').place, ['Fellowship Hall', church, '1 Main St, Hamilton']);
  assert.deepEqual(
    by('away').place,
    ['Hueston Woods State Park'],
    'never the church’s address for a place elsewhere',
  );
});

test('the friend’s page uses the answers from Plan your visit, and never a Sunday one on a Wednesday', () => {
  const rows = [
    { question: 'What about my kids?', answer: 'They are welcome.' },
    {
      question: 'Where do I park and go in?',
      answer: 'In front.',
      detail: 'Up to the front doors.',
    },
    { question: 'What do I wear?', answer: 'Whatever you like.' },
    { question: 'Is there something midweek?', answer: 'Yes, every Wednesday night.' },
    { question: 'Half filled', answer: '' },
  ];
  const sunday = friendAnswers(rows);
  assert.deepEqual(
    sunday.map((r) => r.question),
    ['Where do I park and go in?', 'What about my kids?', 'What do I wear?'],
  );
  assert.equal(atFrontDoors(sunday), true);
  assert.equal(atFrontDoors(friendAnswers([{ ...rows[1], detail: 'The side door.' }])), false);
  assert.deepEqual(
    friendAnswers(rows, true).map((r) => r.question),
    ['What do I wear?'],
    'nothing is claimed about the door on a Wednesday until the church types it',
  );
  assert.equal(friendAnswers(rows, true, 'By the kitchen.')[0].answer, 'By the kitchen.');
  assert.deepEqual(friendAnswers(null), []);
});

test('the church’s own words win, and an empty box falls back', () => {
  const [sunday, wednesday] = choices(SATURDAY, {
    words: { sundayCard: 'Sit with me Sunday.', wednesdayCard: '' },
  });
  assert.equal(sunday.title, 'Sit with me Sunday.');
  assert.equal(wednesday.title, INVITE_WORDS.wednesdayCard);
});

test('the message: their words, the facts, and the link last', () => {
  const [sunday] = choices();
  const link = inviteLink('https://example.org/', sunday.path, 'Ruth');
  assert.equal(link, 'https://example.org/come/#from=Ruth');
  assert.equal(
    inviteMessage(' Hi! ', factLines(sunday, sunday.days[0]), link),
    [
      'Hi!',
      '',
      'Sunday, January 3, 11:00 am',
      church,
      '1 Main St, Hamilton',
      '',
      'What to expect: https://example.org/come/#from=Ruth',
    ].join('\n'),
  );
  assert.ok(inviteMessage('', ['a'], link).startsWith('a'), 'an emptied box leaves no blank lines');
});

test('the link carries a name only when it is one, and never breaks at an apostrophe', () => {
  assert.equal(inviteLink('https://example.org', '/come/'), 'https://example.org/come/');
  assert.equal(inviteLink('https://example.org', '/come/', '<b>'), 'https://example.org/come/');
  assert.equal(
    inviteLink('https://example.org', '/come/', "O'Brien"),
    'https://example.org/come/#from=O%27Brien',
  );
});

test('what someone types becomes a name the link can carry', () => {
  const cases: [string, string][] = [
    ['Ruth', 'Ruth'],
    [' ruth ', 'ruth'],
    ['Ruth & Jim', 'Ruth and Jim'],
    ['Ruth&Jim', 'Ruth and Jim'],
    ['Ruth/Jim', 'Ruth Jim'],
    ['Mr. Young', 'Mr Young'],
    ['Ruth 😀', 'Ruth'],
    ['<b>Ruth</b>', 'b Ruth b'],
    ['12', ''],
    ['', ''],
    ['Christopher-Alexander the Third', 'Christopher-Alexander th'],
  ];
  for (const [raw, name] of cases) {
    assert.equal(typedName(raw), name, raw);
    assert.equal(
      inviteName(typedName(raw)),
      name,
      'whatever is typed, the friend’s page accepts it',
    );
  }
});

test('the links that open a person’s own apps', () => {
  assert.equal(textHref('Hi & hello\nRuth'), 'sms:?&body=Hi%20%26%20hello%0ARuth');
  assert.match(emailHref('You’re invited', 'a b'), /^mailto:\?subject=.*&body=a%20b$/);
  assert.equal(hasMessages('Mozilla/5.0 (iPhone; CPU iPhone OS 20_0 like Mac OS X)'), true);
  assert.equal(hasMessages('Mozilla/5.0 (Linux; Android 16; Pixel 9)'), true);
  assert.equal(hasMessages('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), false);
});

test('the words on the site are a person’s: no em-dash, no shouting', () => {
  for (const [key, words] of Object.entries({ ...INVITE_WORDS, ...WELCOME_WORDS })) {
    assert.doesNotMatch(words, /[—–]/, key);
    assert.ok((words.match(/!/g) ?? []).length <= 1, key);
  }
});
