// The serving rota's pure rules: the migrations matching the DDL, services and their
// occurrences, the grid with jobs that need more than one person, copy-from, Studio status
// changes and stale writes, the picker's order and warnings, the volunteer's answer, who
// gets a reminder (paused and away people skipped), signed links, checks on what the tool
// sends, and the printed month. Every name here is invented.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildGrid,
  byOccurrence,
  checkName,
  checkService,
  cleanRoleName,
  copyPlan,
  dateLabel,
  DEFAULT_ROLES,
  DEFAULT_SERVICE,
  intIn,
  isClock,
  isEmailShape,
  isIsoDate,
  isStale,
  makeNonce,
  meetsOn,
  monthLabel,
  monthRange,
  moveRole,
  nextSunday,
  occurrences,
  pairKey,
  pickerRows,
  planRespond,
  planStudioChange,
  previousDates,
  readRotaToken,
  readSettings,
  realEmail,
  reminderDate,
  reminderPlan,
  respondUrl,
  ROTA_DDL,
  ROTA_SERVICES_DDL,
  rotaLinkExpiry,
  rotaToken,
  serviceAt,
  serviceWhen,
  shortDate,
  sundays,
  timeLabel,
  type ReminderCandidate,
  type RotaPerson,
  type RotaRole,
  type RotaService,
  type RotaSlot,
} from './church-rota.ts';
import { FALLBACK_FACTS } from './church-facts.ts';
import { placeholderEmail } from './church-contacts.ts';
import { printRows, renderRotaPrint } from './rota-print.ts';
import { signToken, verifyToken } from './mail-token.ts';

const SECRET = 'x'.repeat(40);

const role = (id: number, name: string, needed = 1, active = true): RotaRole => ({
  id,
  name,
  sort: id * 10,
  active,
  needed,
});
const service = (over: Partial<RotaService> & Pick<RotaService, 'id' | 'name'>): RotaService => ({
  kind: 'weekly',
  weekday: 0,
  date: null,
  time: '11:00',
  active: true,
  hidden: false,
  sort: over.id * 10,
  ...over,
});
const SUNDAY = service({ id: 1, name: 'Sunday worship' });
const WEDNESDAY = service({ id: 2, name: 'Bible study', weekday: 3, time: '18:00' });
const XMAS = service({
  id: 3,
  name: 'Christmas Eve candlelight',
  kind: 'once',
  weekday: null,
  date: '2026-12-24',
  time: '19:00',
});

let nextId = 1;
const slot = (over: Partial<RotaSlot> & Pick<RotaSlot, 'date' | 'roleId'>): RotaSlot => ({
  id: nextId++,
  serviceId: 1,
  position: 1,
  contactId: null,
  status: 'open',
  remindedAt: null,
  updatedAt: '2026-12-01T00:00:00Z',
  ...over,
});
const person = (id: number, name: string, over: Partial<RotaPerson> = {}): RotaPerson => ({
  id,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  phone: '',
  volunteer: true,
  paused: false,
  skills: [],
  away: [],
  ...over,
});
const ann = person(7, 'Ann Example', { skills: [1] });
const bo = person(8, 'Bo Sample', { volunteer: false });

describe('migrations', () => {
  it('0008 carries ROTA_DDL verbatim and seeds the starter roles', () => {
    const sql = readFileSync(new URL('../../migrations/0008_rota.sql', import.meta.url), 'utf8');
    assert.ok(sql.includes(ROTA_DDL));
    for (const r of DEFAULT_ROLES) assert.ok(sql.includes(`'${r}'`), r);
  });
  it('0009 carries ROTA_SERVICES_DDL verbatim; the seeded Sunday time is Church facts worship time', () => {
    const sql = readFileSync(
      new URL('../../migrations/0009_rota_services.sql', import.meta.url),
      'utf8',
    );
    assert.ok(sql.includes(ROTA_SERVICES_DDL));
    const worship = FALLBACK_FACTS.serviceTimes.find((s) => s.label === 'Worship');
    assert.equal(worship?.time, DEFAULT_SERVICE.time);
    assert.match(
      ROTA_SERVICES_DDL,
      /\(1, 'Sunday worship', 'weekly', 0, NULL, '11:00', 1, 0, 10\)/,
    );
  });
});

describe('dates and times', () => {
  it('checks dates and times strictly and labels them', () => {
    assert.ok(isIsoDate('2026-12-20'));
    assert.ok(!isIsoDate('2026-02-30'));
    assert.ok(!isIsoDate('2026-12-1'));
    assert.ok(isClock('09:45') && isClock('23:59'));
    assert.ok(!isClock('9:45') && !isClock('24:00') && !isClock('12:60'));
    assert.equal(dateLabel('2026-12-16'), 'Wednesday, December 16');
    assert.equal(shortDate('2026-12-20'), 'Dec 20');
    assert.equal(timeLabel('18:00'), '6:00 pm');
    assert.equal(timeLabel('nope'), '');
    assert.equal(serviceAt('Bible study', '18:00'), 'Bible study at 6:00 pm');
    assert.deepEqual(monthRange('2026-12'), { from: '2026-12-01', to: '2026-12-31' });
    assert.deepEqual(monthRange('2027-02'), { from: '2027-02-01', to: '2027-02-28' });
    assert.equal(monthLabel('2026-12'), 'December 2026');
    assert.deepEqual(sundays('2026-12-14', 2), ['2026-12-20', '2026-12-27']);
    assert.equal(nextSunday(new Date('2026-12-14T15:00:00Z')), '2026-12-20');
  });
});

describe('services and occurrences', () => {
  it('lists weekly and one-off services in date order, leaving out paused and removed ones', () => {
    const paused = service({ id: 4, name: 'Paused', weekday: 1, active: false });
    const gone = service({ id: 5, name: 'Gone', weekday: 2, hidden: true });
    const occs = occurrences([SUNDAY, WEDNESDAY, XMAS, paused, gone], '2026-12-14', '2026-12-27');
    assert.deepEqual(
      occs.map((o) => `${o.date} ${o.service.name}`),
      [
        '2026-12-16 Bible study',
        '2026-12-20 Sunday worship',
        '2026-12-23 Bible study',
        '2026-12-24 Christmas Eve candlelight',
        '2026-12-27 Sunday worship',
      ],
    );
    assert.ok(meetsOn(XMAS, '2026-12-24') && !meetsOn(XMAS, '2026-12-31'));
    assert.equal(serviceWhen(WEDNESDAY), 'Every Wednesday at 6:00 pm');
    assert.equal(serviceWhen(XMAS), 'Thursday, December 24 at 7:00 pm');
  });

  it('finds the earlier dates of a weekly service for Copy from', () => {
    assert.deepEqual(previousDates(WEDNESDAY, '2026-12-23', 3), [
      '2026-12-16',
      '2026-12-09',
      '2026-12-02',
    ]);
    assert.deepEqual(previousDates(XMAS, '2026-12-24', 3), []);
  });

  it('checks a new service: name, kind, day or date, and a HH:MM time', () => {
    assert.deepEqual(
      checkService({ name: ' Bible study ', kind: 'weekly', weekday: 3, time: '18:00' }),
      {
        ok: true,
        value: { name: 'Bible study', kind: 'weekly', weekday: 3, date: null, time: '18:00' },
      },
    );
    assert.equal(checkService({ name: 'X', kind: 'weekly', weekday: 7, time: '18:00' }).ok, false);
    assert.equal(checkService({ name: 'X', kind: 'weekly', weekday: 3, time: '6pm' }).ok, false);
    assert.equal(
      checkService({ name: 'X', kind: 'once', date: '2026-02-30', time: '19:00' }).ok,
      false,
    );
    assert.equal(
      checkService({ name: '', kind: 'once', date: '2026-12-24', time: '19:00' }).ok,
      false,
    );
    assert.equal(
      checkService({ name: 'x'.repeat(61), kind: 'once', date: '2026-12-24', time: '19:00' }).ok,
      false,
    );
    assert.equal(checkService({ name: 'X', kind: 'monthly', time: '19:00' }).ok, false);
  });
});

describe('the grid', () => {
  const occs = occurrences([SUNDAY, WEDNESDAY], '2026-12-16', '2026-12-20');
  const roles = [role(1, 'Greeter', 2), role(2, 'Nursery'), role(3, 'Hidden', 1, false)];
  const off = new Set([pairKey(2, 2)]);

  it('gives each job its needed positions, switches a job off per service, and counts gaps', () => {
    const slots = [
      slot({ date: '2026-12-20', roleId: 1, position: 1, contactId: 7, status: 'accepted' }),
      slot({ date: '2026-12-20', roleId: 1, position: 2, contactId: 8, status: 'declined' }),
    ];
    const g = buildGrid(occs, roles, off, slots, [ann, bo]);
    assert.deepEqual(
      g.rows.map((r) => r.role.name),
      ['Greeter', 'Nursery'],
    );
    const sunGreeter = g.rows[0].cells[1];
    assert.deepEqual(
      sunGreeter.positions.map((p) => p.status),
      ['accepted', 'declined'],
    );
    const wedNursery = g.rows[1].cells[0];
    assert.equal(wedNursery.enabled, false);
    assert.equal(wedNursery.positions.length, 0);
    // Wednesday: 2 greeters open, nursery off. Sunday: one declined greeter, nursery open.
    assert.equal(g.open[occs[0].key], 2);
    assert.equal(g.open[occs[1].key], 2);
    const phone = byOccurrence(g);
    assert.deepEqual(
      phone[0].cells.map((c) => c.role.name),
      ['Greeter'],
    );
  });

  it('keeps a filled position past needed as extra, never dropping it', () => {
    const slots = [
      slot({ date: '2026-12-20', roleId: 2, position: 1, contactId: 7, status: 'asked' }),
      slot({ date: '2026-12-20', roleId: 2, position: 2, contactId: 8, status: 'accepted' }),
      slot({ date: '2026-12-20', roleId: 2, position: 3, contactId: null, status: 'open' }),
    ];
    const cell = buildGrid(occs, roles, off, slots, [ann, bo]).rows[1].cells[1];
    assert.equal(cell.over, 1);
    assert.deepEqual(
      cell.positions.map((p) => [p.position, p.extra]),
      [
        [1, false],
        [2, true],
      ],
    );
  });

  it('reads a slot whose person left Contacts as open', () => {
    const slots = [slot({ date: '2026-12-20', roleId: 2, contactId: 99, status: 'accepted' })];
    const cell = buildGrid(occs, roles, off, slots, [ann]).rows[1].cells[1];
    assert.equal(cell.positions[0].status, 'open');
  });
});

describe('copy from an earlier date', () => {
  it('fills only empty positions, in order, never a decline, nobody twice', () => {
    const from = [
      slot({ date: '2026-12-13', roleId: 1, position: 1, contactId: 7, status: 'accepted' }),
      slot({ date: '2026-12-13', roleId: 1, position: 2, contactId: 8, status: 'asked' }),
      slot({ date: '2026-12-13', roleId: 2, position: 1, contactId: 9, status: 'declined' }),
      slot({ date: '2026-12-13', roleId: 3, position: 1, contactId: 10, status: 'accepted' }),
    ];
    const to = [
      slot({ date: '2026-12-20', roleId: 1, position: 1, contactId: 8, status: 'asked' }),
    ];
    const plan = copyPlan(
      from,
      to,
      [role(1, 'Greeter', 2), role(2, 'Nursery'), role(3, 'Coffee')],
      (id) => id !== 3,
    );
    // Bo is already a greeter on the 20th, so Ann takes the empty second spot.
    assert.deepEqual(plan, [{ roleId: 1, position: 2, contactId: 7 }]);
  });
});

describe('changes from the Studio', () => {
  it('assigning asks with a fresh link; a status needs a person; taking off opens it', () => {
    const a = planStudioChange(null, { kind: 'assign', contactId: 7 }, () => 'n1');
    assert.deepEqual(a, {
      ok: true,
      value: { contactId: 7, status: 'asked', nonce: 'n1', resetReminder: true },
    });
    assert.equal(
      planStudioChange(null, { kind: 'status', status: 'accepted' }, makeNonce).ok,
      false,
    );
    const keep = planStudioChange(
      { contactId: 7, status: 'asked' },
      { kind: 'status', status: 'accepted' },
      makeNonce,
    );
    assert.ok(keep.ok && keep.value?.nonce === undefined);
    const off = planStudioChange(
      { contactId: 7, status: 'accepted' },
      { kind: 'unassign' },
      makeNonce,
    );
    assert.ok(off.ok && off.value?.status === 'open' && off.value.nonce === null);
  });

  it('spots a stale write', () => {
    assert.equal(isStale(null, null), false);
    assert.equal(isStale({ updatedAt: 'a' }, 'a'), false);
    assert.equal(isStale({ updatedAt: 'b' }, 'a'), true);
    assert.equal(isStale({ updatedAt: 'b' }, null), true);
    assert.equal(isStale(null, 'a'), true);
    assert.equal(isStale(null, undefined), true);
  });
});

describe('the picker', () => {
  const cy = person(9, 'Cy Placeholder', {
    skills: [1],
    away: [{ id: 1, from: '2026-12-19', to: '2026-12-21', note: '' }],
  });
  const dee = person(10, 'Dee Sample', { skills: [1], paused: true });
  const eve = person(11, 'Eve Example', { skills: [1], email: '' });
  const fay = person(12, 'Fay Busy', { skills: [1] });
  const ctx = {
    date: '2026-12-20',
    serviceId: 1,
    roleId: 1,
    monthlyLimit: 2,
    slots: [
      slot({ date: '2026-12-06', roleId: 2, contactId: 12, status: 'accepted' }),
      slot({ date: '2026-12-13', roleId: 2, contactId: 12, status: 'asked' }),
      slot({ date: '2026-12-27', roleId: 2, contactId: 12, status: 'declined' }),
      slot({ date: '2026-12-20', roleId: 3, contactId: 8, status: 'asked' }),
    ],
  };

  it('puts people who can do the job and are free first, and warns without blocking', () => {
    const rows = pickerRows([bo, cy, dee, eve, fay, ann], ctx);
    assert.deepEqual(
      rows.map((r) => r.person.name),
      ['Ann Example', 'Eve Example', 'Cy Placeholder', 'Dee Sample', 'Fay Busy', 'Bo Sample'],
    );
    const w = Object.fromEntries(rows.map((r) => [r.person.name, r.warnings]));
    assert.deepEqual(w['Ann Example'], []);
    assert.deepEqual(w['Eve Example'], ['no-email']);
    assert.deepEqual(w['Cy Placeholder'], ['away']);
    assert.deepEqual(w['Dee Sample'], ['paused']);
    assert.deepEqual(w['Fay Busy'], ['busy-month']);
    assert.deepEqual(w['Bo Sample'], ['same-service']);
    assert.equal(rows.find((r) => r.person.id === 12)?.monthCount, 2);
  });

  it('leaves out the person already on the position', () => {
    assert.ok(!pickerRows([ann, bo], { ...ctx, currentId: 7 }).some((r) => r.person.id === 7));
  });
});

describe("the volunteer's answer", () => {
  const row = {
    contact_id: 7,
    status: 'asked',
    token_nonce: 'abc12345',
    service_date: '2026-12-20',
  };
  it('accepts or declines while the link is still theirs', () => {
    assert.deepEqual(planRespond(row, { nonce: 'abc12345', date: '2026-12-20' }, 'accept'), {
      kind: 'changed',
      status: 'accepted',
    });
    assert.deepEqual(
      planRespond({ ...row, status: 'declined' }, { nonce: 'abc12345', date: null }, 'decline'),
      {
        kind: 'same',
        status: 'declined',
      },
    );
  });
  it('says moved once the slot changed hands, opened or changed date; gone when it is not there', () => {
    assert.equal(
      planRespond({ ...row, token_nonce: 'other999' }, { nonce: 'abc12345', date: null }, 'accept')
        .kind,
      'moved',
    );
    assert.equal(
      planRespond(
        { ...row, status: 'open', contact_id: null },
        { nonce: 'abc12345', date: null },
        'accept',
      ).kind,
      'moved',
    );
    assert.equal(
      planRespond(row, { nonce: 'abc12345', date: '2026-12-27' }, 'accept').kind,
      'moved',
    );
    assert.equal(planRespond(null, { nonce: 'abc12345', date: null }, 'accept').kind, 'gone');
  });
});

describe('reminders', () => {
  const c = (over: Partial<ReminderCandidate>): ReminderCandidate => ({
    contactId: 7,
    status: 'asked',
    remindedAt: null,
    serviceId: 1,
    email: 'ann@example.com',
    paused: false,
    away: false,
    ...over,
  });
  it('goes out three days ahead on the church clock', () => {
    assert.equal(reminderDate(new Date('2026-12-17T14:00:00Z'), 3), '2026-12-20');
    assert.equal(reminderDate(new Date('2026-12-13T14:00:00Z'), 3), '2026-12-16');
  });
  it('sends to asked and confirmed people not yet reminded; skips and counts paused, away and no email', () => {
    const plan = reminderPlan([
      c({}),
      c({ status: 'accepted', serviceId: 2 }),
      c({ status: 'declined' }),
      c({ status: 'open', contactId: null }),
      c({ remindedAt: 'x' }),
      c({ paused: true }),
      c({ away: true }),
      c({ email: '' }),
    ]);
    assert.equal(plan.send.length, 2);
    assert.deepEqual([plan.paused, plan.away, plan.noEmail], [1, 1, 1]);
    assert.equal(reminderPlan([c({}), c({ serviceId: 2 })], 2).send.length, 1);
  });
});

describe('signed links', () => {
  it('carry the slot, nonce and date, and expire at the end of the service day', async () => {
    const t = await rotaToken(SECRET, 12, 'abcdef0123456789', '2026-12-16');
    assert.deepEqual(await readRotaToken(SECRET, t, Date.parse('2026-12-16T20:00:00Z')), {
      slotId: 12,
      nonce: 'abcdef0123456789',
      date: '2026-12-16',
    });
    assert.equal(await readRotaToken(SECRET, t, Date.parse('2026-12-17T05:00:01Z')), null);
    assert.equal(rotaLinkExpiry('2026-12-16'), Date.parse('2026-12-17T05:00:00Z') / 1000);
  });
  it('still read a link from before services (no date)', async () => {
    const old = await signToken(SECRET, {
      e: 'rota:5:abcdef01',
      p: 'rota' as never,
      x: rotaLinkExpiry('2026-12-20'),
    });
    assert.deepEqual(await readRotaToken(SECRET, old, Date.parse('2026-12-18T00:00:00Z')), {
      slotId: 5,
      nonce: 'abcdef01',
      date: null,
    });
  });
  it('cannot be replayed as a newsletter link', async () => {
    const t = await rotaToken(SECRET, 1, 'abcdef01', '2026-12-20');
    assert.equal(await verifyToken(SECRET, t, 'unsub', Date.parse('2026-12-18T00:00:00Z')), null);
    assert.equal(
      respondUrl('https://x.example.com/', 'a b', 'accept'),
      'https://x.example.com/api/rota/respond/?t=a%20b&a=accept',
    );
  });
});

describe('checking what the tool sends', () => {
  it('names, emails, numbers and settings', () => {
    assert.deepEqual(checkName('  Ann   Example ', 120), { ok: true, value: 'Ann Example' });
    assert.equal(checkName('', 40).ok, false);
    assert.equal(checkName('x'.repeat(41), 40).ok, false);
    assert.equal(cleanRoleName('  Ushers '), 'Ushers');
    assert.ok(
      isEmailShape('ann@example.com') &&
        !isEmailShape('ann@example') &&
        !isEmailShape('a b@example.com'),
    );
    assert.equal(intIn(2, 1, 10), 2);
    assert.equal(intIn('3', 1, 10), 3);
    assert.equal(intIn(11, 1, 10), null);
    assert.equal(intIn(1.5, 1, 10), null);
    assert.deepEqual(readSettings([]), { monthlyLimit: 2, remindDays: 3 });
    assert.deepEqual(
      readSettings([
        { key: 'monthly_limit', value: '4' },
        { key: 'remind_days', value: '99' },
      ]),
      {
        monthlyLimit: 4,
        remindDays: 3,
      },
    );
    assert.equal(realEmail(placeholderEmail('abc')), '');
    assert.equal(realEmail('ann@example.com'), 'ann@example.com');
  });
  it('moves a role one place', () => {
    const roles = [role(1, 'A'), role(2, 'B'), role(3, 'C')];
    assert.deepEqual(moveRole(roles, 2, -1), [
      { id: 2, sort: 10 },
      { id: 1, sort: 20 },
    ]);
    assert.deepEqual(moveRole(roles, 1, -1), []);
  });
});

describe('the printed month', () => {
  it('shows names and jobs only, with blank lines for gaps', () => {
    const occs = occurrences([WEDNESDAY], '2026-12-01', '2026-12-31');
    const roles = [role(1, 'Greeter', 2), role(2, 'Nursery')];
    const slots = [
      slot({ date: '2026-12-02', serviceId: 2, roleId: 1, contactId: 7, status: 'accepted' }),
      slot({
        date: '2026-12-02',
        serviceId: 2,
        roleId: 1,
        position: 2,
        contactId: 8,
        status: 'declined',
      }),
    ];
    const input = {
      service: WEDNESDAY,
      occurrences: occs,
      roles,
      off: new Set([pairKey(2, 2)]),
      slots,
      people: [ann, bo],
    };
    const rows = printRows(input);
    assert.deepEqual(
      rows.map((r) => r.role.name),
      ['Greeter'],
    );
    assert.deepEqual(rows[0].names[0], ['Ann Example']);
    const html = renderRotaPrint({ ...input, siteName: 'Example Church', month: '2026-12' });
    assert.match(html, /Bible study: December 2026/);
    assert.match(html, /Ann Example/);
    assert.ok(!html.includes('Bo Sample'), 'a decline prints as a blank line');
    assert.ok(!html.includes('example.com'), 'no email addresses');
    assert.ok(!/Confirmed|Asked/.test(html), 'no status words');
    assert.ok(!html.includes('<script') && !html.includes('onclick'));
    assert.doesNotMatch(html, /—/);
  });
});
