// The rota's "awaiting reply" counts and the summary before reminders go out.
// Every name here is invented.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGrid,
  byOccurrence,
  occurrences,
  type RotaPerson,
  type RotaRole,
  type RotaService,
  type RotaSlot,
} from './church-rota.ts';
import { summarizeOccurrence, summaryLines } from './rota-summary.ts';

const SUNDAY: RotaService = {
  id: 1,
  name: 'Sunday worship',
  kind: 'weekly',
  weekday: 0,
  date: null,
  time: '11:00',
  active: true,
  hidden: false,
  sort: 1,
};
const role = (id: number, name: string, needed = 1): RotaRole => ({
  id,
  name,
  sort: id,
  active: true,
  needed,
});
const person = (id: number, name: string, over: Partial<RotaPerson> = {}): RotaPerson => ({
  id,
  name,
  email: `${name.toLowerCase()}@example.com`,
  phone: '',
  volunteer: true,
  paused: false,
  skills: [],
  away: [],
  ...over,
});
let n = 1;
const slot = (over: Partial<RotaSlot> & Pick<RotaSlot, 'roleId'>): RotaSlot => ({
  id: n++,
  date: '2026-12-20',
  serviceId: 1,
  position: 1,
  contactId: null,
  status: 'open',
  remindedAt: null,
  updatedAt: '2026-12-01T00:00:00Z',
  ...over,
});

const roles = [role(1, 'Greeter', 2), role(2, 'Sound'), role(3, 'Slides'), role(4, 'Coffee')];
const people = [
  person(1, 'Ann'),
  person(2, 'Bo', { email: '' }),
  person(3, 'Cy', { away: [{ id: 1, from: '2026-12-19', to: '2026-12-21', note: '' }] }),
  person(4, 'Di'),
  person(5, 'Ed', { paused: true }),
];
const slots = [
  slot({ roleId: 1, position: 1, contactId: 1, status: 'asked' }),
  slot({ roleId: 1, position: 2, contactId: 2, status: 'accepted' }),
  slot({ roleId: 2, contactId: 3, status: 'asked' }),
  slot({ roleId: 3, contactId: 4, status: 'accepted', remindedAt: '2026-12-17T14:00:00Z' }),
  slot({ roleId: 4, contactId: 5, status: 'declined' }),
];

describe('summarizeOccurrence', () => {
  const occs = occurrences([SUNDAY], '2026-12-20', '2026-12-20');
  const cells = byOccurrence(buildGrid(occs, roles, new Set(), slots, people))[0].cells;
  const s = summarizeOccurrence(cells, '2026-12-20');

  it('counts spots, filled spots, awaiting and declined', () => {
    assert.equal(s.spots, 5);
    assert.equal(s.filled, 5);
    assert.equal(s.awaiting, 2);
    assert.equal(s.declined, 1);
  });
  it('splits who would get a reminder from who cannot be reached or was done already', () => {
    assert.equal(s.toRemind, 1); // Ann
    assert.equal(s.noEmail, 1); // Bo
    assert.equal(s.leftOut, 1); // Cy is away that day
    assert.equal(s.alreadyReminded, 1); // Di
  });
  it('says it in plain words', () => {
    const lines = summaryLines(s);
    assert.equal(lines[0], '5 of 5 spots filled.');
    assert.equal(lines[1], '1 person will get a reminder now.');
    assert.ok(lines.some((l) => l.includes('no email')));
    assert.ok(!lines.join(' ').includes('\u2014'));
  });
  it('says so when nobody is left to remind', () => {
    const none = summarizeOccurrence([], '2026-12-20');
    assert.deepEqual(summaryLines(none), ['0 of 0 spots filled.', 'Nobody new to remind.']);
  });
});
