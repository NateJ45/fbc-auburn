// Safe to edit by hand
// scaffold-file: porch-pages
// The Letters from the porch blocks' logic (src/lib/porch.ts).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  boardDaySaid,
  boardWeek,
  boardWeekLabel,
  monthEnd,
  monthGrid,
  monthKeyOf,
  shiftMonth,
  careAnswers,
  clockHands,
  clockMinutes,
  countdownParts,
  findService,
  firstNameOf,
  initialsOf,
  letterParagraphs,
  litLine,
  ledgerRows,
  liveCountdownLabel,
  minutesUntilWorship,
  pathStones,
  porchDoors,
  prayerSteps,
  spineStops,
  spineTime,
  weekStartOf,
  christmasServices,
  litIndex,
  longDate,
  nextTab,
  seriesPills,
  yearMarks,
  yearSpan,
  type SpineService,
} from './porch.ts';

const SERVICES: SpineService[] = [
  {
    key: 'sunday-school',
    label: 'Life Groups (Sunday School for all ages)',
    minutes: 585,
    timeLabel: '9:45 am',
    confirmed: true,
  },
  { key: 'worship', label: 'Worship', minutes: 660, timeLabel: '11:00 am', confirmed: false },
];

describe('prayerSteps', () => {
  const kinds = ['textarea', 'checkbox', 'checkbox', 'phone'];

  it('ties a step to the Nth tick box, counted among checkbox questions only', () => {
    const steps = prayerSteps(
      [
        { _key: 'a', title: 'It reaches Jacob' },
        { _key: 'b', title: 'The church prays', lightsWith: 'tick1' },
        { _key: 'c', title: 'He calls', lightsWith: 'tick2' },
      ],
      kinds,
    );
    assert.deepEqual(
      steps.map((s) => [s.key, s.question, s.ifLine]),
      [
        ['a', null, ''],
        ['b', 1, 'If you tick the first box'],
        ['c', 2, 'If you tick the second box'],
      ],
    );
  });

  it('draws a step tied to a box the form does not have as always lit', () => {
    const [s] = prayerSteps([{ title: 'A third thing', lightsWith: 'tick3' }], kinds);
    assert.equal(s.question, null);
    assert.equal(s.ifLine, '');
  });

  it('skips steps with no title and copes with none', () => {
    assert.deepEqual(prayerSteps([{ title: '  ' }, { body: 'x' }], kinds), []);
    assert.deepEqual(prayerSteps(null, kinds), []);
  });
});

describe('spine times', () => {
  it('reads clock strings', () => {
    assert.equal(clockMinutes('09:45'), 585);
    assert.equal(clockMinutes('9:45 am'), 585);
    assert.equal(clockMinutes('6:30 pm'), 1110);
    assert.equal(clockMinutes('12:00 am'), 0);
    assert.equal(clockMinutes('25:00'), null);
    assert.equal(clockMinutes(''), null);
  });

  it('writes the morning-notes time with no am or pm', () => {
    assert.equal(spineTime(585), '9:45');
    assert.equal(spineTime(660), '11:00');
    assert.equal(spineTime(780), '1:00');
    assert.equal(spineTime(0), '12:00');
  });

  it('finds a gathering by key or by words in its name', () => {
    assert.equal(findService(SERVICES, 'worship')?.minutes, 660);
    assert.equal(findService(SERVICES, 'life groups')?.key, 'sunday-school');
    assert.equal(findService(SERVICES, 'nursery'), null);
    assert.equal(findService(SERVICES, ''), null);
  });

  it('takes a gathering stop time from Church facts and a plain stop time from the stop', () => {
    const stops = spineStops(
      [
        { _key: 'park', title: 'Park', time: '09:30' },
        { _key: 'groups', title: 'Life Groups', service: 'sunday-school', time: '08:00' },
        { _key: 'worship', title: 'Worship', service: 'worship' },
        { _key: 'after', title: 'After', time: '' },
        { _key: 'blank', title: '' },
      ],
      SERVICES,
    );
    assert.deepEqual(
      stops.map((s) => [s.key, s.minutes, s.time, s.confirmed]),
      [
        ['park', 570, '9:30', true],
        ['groups', 585, '9:45', true],
        ['worship', 660, '11:00', false],
        ['after', null, '', true],
      ],
    );
  });

  it('keeps the clock hands counting forward past a full turn', () => {
    assert.deepEqual(clockHands(585), { hour: 292.5, minute: 3510 });
    assert.ok(clockHands(660).minute > clockHands(585).minute);
  });
});

describe('porchDoors', () => {
  const phone = { display: '(513) 555-0100', tel: 'tel:+15135550100', sms: null };
  const pastorPhone = {
    display: '(937) 555-0101',
    tel: 'tel:+19375550101',
    sms: 'sms:+19375550101',
    label: 'Pastor Jacob',
  };
  const email = { display: 'office@example.org', href: 'mailto:office@example.org' };

  it('opens three doors from Church facts, writing to the form on the page', () => {
    const doors = porchDoors({ phone, pastorPhone, email }, '#write');
    assert.deepEqual(
      doors.map((d) => [d.kind, d.title, d.href]),
      [
        ['call', 'Call the church', 'tel:+15135550100'],
        ['text', 'Text Pastor Jacob', 'sms:+19375550101'],
        ['write', 'Write to us', '#write'],
      ],
    );
  });

  it('texts the church number when it takes texts and there is no pastor phone', () => {
    const doors = porchDoors(
      { phone: { ...phone, sms: 'sms:+15135550100' }, pastorPhone: null, email: null },
      null,
    );
    assert.deepEqual(
      doors.map((d) => d.kind),
      ['call', 'text'],
    );
  });

  it('writes by email when the page has no form, and leaves out what is not set', () => {
    const doors = porchDoors({ phone: null, pastorPhone: null, email }, null);
    assert.deepEqual(
      doors.map((d) => [d.kind, d.href, d.action]),
      [['write', 'mailto:office@example.org', 'office@example.org']],
    );
    assert.deepEqual(porchDoors({ phone: null, pastorPhone: null, email: null }, null), []);
  });
});

describe('ledgerRows', () => {
  it('keeps titled rows, in order, with stega stripped', () => {
    const rows = ledgerRows([
      { _key: 'a', title: 'Missions beyond Auburn', note: 'Through the Cooperative Program.' },
      { _key: 'b', title: '  ' },
      { title: 'Counted by two people' },
    ]);
    assert.deepEqual(rows, [
      { key: 'a', title: 'Missions beyond Auburn', note: 'Through the Cooperative Program.' },
      { key: 'row1', title: 'Counted by two people', note: '' },
    ]);
    assert.deepEqual(ledgerRows(null), []);
  });
});

describe('minutesUntilWorship', () => {
  // Worship at 11:00 on Sunday is week minute 660.
  it('counts forward to this Sunday', () => {
    assert.equal(minutesUntilWorship(0, 660), 660); // Sunday midnight
    assert.equal(minutesUntilWorship(640, 660), 20); // Sunday 10:40
    assert.equal(minutesUntilWorship(660, 660), 0); // the minute it starts
  });
  it('wraps the week once worship has started', () => {
    assert.equal(minutesUntilWorship(661, 660), 10079);
    // Friday 7:00 pm: 5 days 19 hours in, so 1 day 16 hours to go.
    assert.equal(minutesUntilWorship(5 * 1440 + 19 * 60, 660), 1440 + 16 * 60);
  });
  it('has nothing to count to without a Sunday gathering', () => {
    assert.equal(minutesUntilWorship(100, null), null);
    assert.equal(minutesUntilWorship(Number.NaN, 660), null);
  });
});

describe('liveCountdownLabel', () => {
  it('words the two largest units', () => {
    assert.equal(liveCountdownLabel(2 * 1440 + 4 * 60 + 13), 'Live in 2 days, 4 hours');
    assert.equal(liveCountdownLabel(3 * 60 + 20), 'Live in 3 hours, 20 minutes');
    assert.equal(liveCountdownLabel(12), 'Live in 12 minutes');
  });
  it('drops a zero second unit and says one, not ones', () => {
    assert.equal(liveCountdownLabel(1440 + 30), 'Live in 1 day');
    assert.equal(liveCountdownLabel(60), 'Live in 1 hour');
    assert.equal(liveCountdownLabel(61), 'Live in 1 hour, 1 minute');
    assert.equal(liveCountdownLabel(1), 'Live in 1 minute');
  });
  it('says Live now while live or at the start, and Watch live with no time', () => {
    assert.equal(liveCountdownLabel(0), 'Live now');
    assert.equal(liveCountdownLabel(9000, true), 'Live now');
    assert.equal(liveCountdownLabel(null), 'Watch live');
  });
});

describe('pathStones', () => {
  it('gives a chip only to stones with a where line, and a link only with words and address', () => {
    const stones = pathStones([
      {
        _key: 'know',
        title: 'Know Jesus',
        whereLabel: 'I am still asking questions',
        linkLabel: 'Read the good news',
        linkHref: '/what-we-believe/#the-gospel',
      },
      { _key: 'member', title: 'Become a member', linkLabel: 'Ask' },
      { _key: 'blank', title: '' },
    ]);
    assert.equal(stones.length, 2);
    assert.equal(stones[0].where, 'I am still asking questions');
    assert.deepEqual(stones[0].link, {
      label: 'Read the good news',
      href: '/what-we-believe/#the-gospel',
    });
    assert.equal(stones[1].where, '');
    assert.equal(stones[1].link, null);
  });
});

describe('countdownParts', () => {
  it('splits minutes into two-digit days, hours and minutes', () => {
    assert.deepEqual(countdownParts(2 * 1440 + 2 * 60 + 5), {
      days: '02',
      hours: '02',
      minutes: '05',
    });
    assert.deepEqual(countdownParts(0), { days: '00', hours: '00', minutes: '00' });
    assert.deepEqual(countdownParts(10079), { days: '06', hours: '23', minutes: '59' });
  });
});

describe('Group 3: leadership letter', () => {
  it('initials and first names skip titles', () => {
    assert.equal(initialsOf('Jacob Wysong'), 'JW');
    assert.equal(initialsOf('Dr. Roger Sheldon'), 'RS');
    assert.equal(initialsOf('Brother Tim Wisecup'), 'TW');
    assert.equal(initialsOf(''), '');
    assert.equal(firstNameOf('Brother Tim Wisecup'), 'Tim');
    assert.equal(firstNameOf('Dr. Roger Sheldon'), 'Roger');
    assert.equal(firstNameOf(null), '');
  });
  it('splits a letter into paragraphs on blank lines', () => {
    assert.deepEqual(letterParagraphs('One\nstill one.\n\nTwo.\n \n\nThree.'), [
      'One still one.',
      'Two.',
      'Three.',
    ]);
    assert.deepEqual(letterParagraphs(undefined), []);
  });
});

describe('Group 3: care answers', () => {
  it('needs words and a body; the title falls back to the row', () => {
    const out = careAnswers([
      { _key: 'a', label: 'Someone has died', body: 'We can help.' },
      { _key: 'b', label: 'A wedding', title: 'Getting married', body: 'Get in touch.' },
      { _key: 'c', label: 'No body' },
      { label: '', body: 'No label' },
    ]);
    assert.deepEqual(
      out.map((a) => [a.key, a.title]),
      [
        ['a', 'Someone has died'],
        ['b', 'Getting married'],
      ],
    );
  });
});

describe('Group 3: noticeboard weeks', () => {
  it('runs from today, so the next Sunday is always on it', () => {
    assert.equal(weekStartOf('2026-12-16'), '2026-12-13'); // a Wednesday
    assert.equal(weekStartOf('2026-12-13'), '2026-12-13'); // a Sunday
    assert.deepEqual(boardWeek('2027-01-01'), [
      '2027-01-01', // a Friday
      '2027-01-02',
      '2027-01-03', // the next Sunday
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
    ]);
    assert.equal(boardWeek('2026-12-30', 1)[0], '2027-01-06');
  });
  it('labels the week', () => {
    assert.equal(boardWeekLabel(0, '2027-01-01'), 'The next seven days');
    assert.equal(boardWeekLabel(1, '2027-01-08'), 'January 8 to 14');
    assert.equal(boardWeekLabel(4, '2027-01-29'), 'January 29 to February 4');
  });
});

describe('Events: the month view', () => {
  it('moves between months across a year end', () => {
    assert.equal(monthKeyOf('2026-12-14'), '2026-12');
    assert.equal(shiftMonth('2026-12', 1), '2027-01');
    assert.equal(shiftMonth('2027-01', -1), '2026-12');
    assert.equal(shiftMonth('2026-03', 12), '2027-03');
  });
  it('lays a month out in Sunday-first weeks', () => {
    const g = monthGrid('2026-12'); // December 1 is a Tuesday
    assert.equal(g.length, 5);
    assert.ok(g.every((w) => w.length === 7));
    assert.deepEqual(g[0].slice(0, 3), [null, null, '2026-12-01']);
    assert.equal(g[4][4], '2026-12-31');
    assert.equal(g.flat().filter(Boolean).length, 31);
    assert.equal(monthGrid('2027-02').flat().filter(Boolean).length, 28);
  });
});

describe('Group 3: the bulletin line happening now', () => {
  // Life Groups 9:45, worship 11:00, then two untimed lines and the message at 11:30.
  const order = [585, 660, null, null, 690];
  it('lights nothing off Sunday or outside the morning', () => {
    assert.equal(litLine(order, 1440 + 600), -1); // Monday
    assert.equal(litLine(order, 500), -1); // before Life Groups
    assert.equal(litLine(order, 690 + 75), -1); // the tail has passed
    assert.equal(litLine([null, null], 600), -1);
  });
  it('lights the latest timed line that has started', () => {
    assert.equal(litLine(order, 585), 0);
    assert.equal(litLine(order, 659), 0);
    assert.equal(litLine(order, 661), 1);
    assert.equal(litLine(order, 700), 4);
    assert.equal(litLine(order, 690 + 74), 4);
  });
});

describe('group 4 page openers', () => {
  it('keeps years with a year and a title, and spans the first to the last', () => {
    const marks = yearMarks([
      { _key: 'a', year: '1957', title: 'A burden on one heart', text: 'x' },
      { _key: 'b', year: '', title: 'No year' },
      { _key: 'c', year: '1987', title: 'Ten acres' },
    ]);
    assert.deepEqual(
      marks.map((m) => m.year),
      ['1957', '1987'],
    );
    assert.equal(yearSpan(marks), '1957 to 1987');
    assert.equal(yearSpan(marks.slice(0, 1)), '1957');
    assert.equal(yearSpan([]), '');
  });

  it('lights the last marker past the line, else the first', () => {
    assert.equal(litIndex([100, 300, 500], 50), 0);
    assert.equal(litIndex([100, 300, 500], 320), 1);
    assert.equal(litIndex([100, 300, 500], 900), 2);
    assert.equal(litIndex([], 10), -1);
  });

  it('moves the pill tabs with the arrow keys, wrapping, and Home and End', () => {
    assert.equal(nextTab(0, 'ArrowRight', 3), 1);
    assert.equal(nextTab(2, 'ArrowRight', 3), 0);
    assert.equal(nextTab(0, 'ArrowLeft', 3), 2);
    assert.equal(nextTab(1, 'Home', 3), 0);
    assert.equal(nextTab(1, 'End', 3), 2);
    assert.equal(nextTab(1, 'a', 3), 1);
  });

  it('counts each series once, in the order the sermons come', () => {
    const pills = seriesPills([
      { series: { slug: 'mark', title: 'Mark' } },
      { series: null },
      { series: { slug: 'ruth', title: 'Ruth' } },
      { series: { slug: 'mark', title: 'Mark' } },
    ]);
    assert.deepEqual(pills, [
      { slug: 'mark', title: 'Mark', count: 2 },
      { slug: 'ruth', title: 'Ruth', count: 1 },
    ]);
  });

  it('takes Christmas services from Events first and fills the other days from the typed ones', () => {
    const list = christmasServices(
      [
        { title: 'Christmas Eve candlelight service', date: '2026-12-24', startMinutes: 1080 },
        { title: 'Ladies Bible study', date: '2026-12-08', startMinutes: 1110 },
        { title: 'Carols', date: '2027-01-02', startMinutes: 600 },
      ],
      [
        { _key: 's', title: 'Christmas Sunday worship', date: '2026-12-20', time: '11:00' },
        { _key: 'e', title: 'Candlelight service', date: '2026-12-24', time: '18:00' },
        { _key: 'old', title: 'Long gone', date: '2026-12-01', time: '10:00' },
      ],
      '2026-12-13',
    );
    assert.deepEqual(
      list.map((s) => [s.title, s.date, s.minutes]),
      [
        ['Christmas Sunday worship', '2026-12-20', 660],
        ['Christmas Eve candlelight service', '2026-12-24', 1080],
      ],
    );
    assert.equal(longDate('2026-12-24'), 'December 24');
  });
});

describe('the Events calendar says what a day holds', () => {
  const today = '2027-01-01';
  const usual = 'every week at 9:45 and 11:00 am';
  it('the weekly gatherings, the extras, or both', () => {
    assert.equal(
      boardDaySaid('2027-01-03', today, usual, 0),
      'Sunday, January 3: every week at 9:45 and 11:00 am',
    );
    assert.equal(boardDaySaid('2027-01-02', today, '', 1), 'Saturday, January 2: 1 event');
    assert.equal(
      boardDaySaid('2027-01-24', today, usual, 2),
      'Sunday, January 24: every week at 9:45 and 11:00 am, and 2 events',
    );
  });
  it('today, a day gone by and an empty day', () => {
    assert.equal(boardDaySaid(today, today, '', 0), 'Friday, January 1, today: nothing on');
    assert.equal(boardDaySaid('2026-12-27', today, usual, 0), 'Sunday, December 27: past');
  });
  it('knows the end of a month, leap years and December included', () => {
    assert.equal(monthEnd('2027-02-03'), '2027-02-28');
    assert.equal(monthEnd('2028-02-03'), '2028-02-29');
    assert.equal(monthEnd('2026-12-31'), '2026-12-31');
  });
});
