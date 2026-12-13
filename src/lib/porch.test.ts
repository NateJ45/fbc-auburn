// Safe to edit by hand
// scaffold-file: porch-pages
// The Letters from the porch blocks' logic (src/lib/porch.ts).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clockHands,
  clockMinutes,
  findService,
  porchDoors,
  prayerSteps,
  spineStops,
  spineTime,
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
