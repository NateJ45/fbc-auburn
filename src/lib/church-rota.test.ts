// The serving rota's pure rules: the migration matching the DDL, Sundays and the week grid,
// copy-week, Studio status changes, the volunteer's answer, who gets a reminder, signed links
// and their expiry, and moving roles. Every name here is invented.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  buildGrid,
  byDate,
  cleanRoleName,
  copyWeekPlan,
  DEFAULT_ROLES,
  isIsoDate,
  makeNonce,
  moveRole,
  nextSunday,
  planRespond,
  planStudioChange,
  readRotaToken,
  reminderTargets,
  respondUrl,
  ROTA_DDL,
  rotaLinkExpiry,
  rotaToken,
  servicesLine,
  shortDate,
  sundayLabel,
  sundays,
  type RotaPerson,
  type RotaRole,
  type RotaSlot,
} from './church-rota.ts';
import { signToken, verifyToken } from './mail-token.ts';

const SECRET = 'x'.repeat(40);

const role = (id: number, name: string, sort = id * 10, active = true): RotaRole => ({
  id,
  name,
  sort,
  active,
});
const slot = (over: Partial<RotaSlot> & Pick<RotaSlot, 'date' | 'roleId'>): RotaSlot => ({
  id: 1,
  contactId: null,
  status: 'open',
  remindedAt: null,
  updatedAt: '2026-12-01T00:00:00Z',
  ...over,
});
const ann: RotaPerson = { id: 7, name: 'Ann Example', email: 'ann@example.com', volunteer: true };
const bo: RotaPerson = { id: 8, name: 'Bo Sample', email: 'bo@example.com', volunteer: false };

describe('migration', () => {
  it('0008 carries ROTA_DDL verbatim and seeds the starter roles', () => {
    const sql = readFileSync(new URL('../../migrations/0008_rota.sql', import.meta.url), 'utf8');
    assert.ok(sql.includes(ROTA_DDL));
    for (const r of DEFAULT_ROLES) assert.ok(sql.includes(`'${r}'`), r);
    assert.match(sql, /INSERT OR IGNORE INTO rota_roles/);
  });
});

describe('dates', () => {
  it('lists Sundays from the one on or after a date', () => {
    assert.deepEqual(sundays('2026-12-16', 3), ['2026-12-20', '2026-12-27', '2027-01-03']);
    assert.deepEqual(sundays('2026-12-20', 1), ['2026-12-20']);
  });
  it('finds the next Sunday on the church clock', () => {
    // Thursday 14:00 UTC is Thursday morning in Ohio.
    assert.equal(nextSunday(new Date('2026-12-17T14:00:00Z')), '2026-12-20');
    // Sunday 03:00 UTC is still Saturday night in Ohio.
    assert.equal(nextSunday(new Date('2026-12-20T03:00:00Z')), '2026-12-20');
    assert.equal(nextSunday(new Date('2026-12-20T15:00:00Z')), '2026-12-20');
  });
  it('checks dates strictly and labels them', () => {
    assert.equal(isIsoDate('2026-02-30'), false);
    assert.equal(isIsoDate('2026-12-20'), true);
    assert.equal(sundayLabel('2026-12-20'), 'Sunday, December 20');
    assert.equal(shortDate('2026-12-20'), 'Dec 20');
  });
});

describe('the grid', () => {
  const roles = [role(2, 'Sound'), role(1, 'Greeter'), role(3, 'Hidden', 30, false)];
  const dates = ['2026-12-20', '2026-12-27'];
  const slots = [
    slot({ id: 1, date: '2026-12-20', roleId: 1, contactId: 7, status: 'accepted' }),
    slot({ id: 2, date: '2026-12-20', roleId: 2, contactId: 8, status: 'declined' }),
    slot({ id: 3, date: '2026-12-27', roleId: 1, contactId: 99, status: 'asked' }),
  ];
  const grid = buildGrid(dates, roles, slots, [ann, bo]);

  it('puts active roles down in order and Sundays across', () => {
    assert.deepEqual(
      grid.rows.map((r) => r.role.name),
      ['Greeter', 'Sound'],
    );
    assert.equal(grid.rows[0].cells.length, 2);
    assert.equal(grid.rows[0].cells[0].person?.name, 'Ann Example');
  });
  it('counts open and declined cells as needing someone; a missing contact reads open', () => {
    assert.equal(grid.open['2026-12-20'], 1);
    assert.equal(grid.rows[0].cells[1].status, 'open');
    assert.equal(grid.open['2026-12-27'], 2);
  });
  it('turns into one list per Sunday for a phone', () => {
    const days = byDate(grid);
    assert.equal(days.length, 2);
    assert.deepEqual(
      days[0].cells.map((c) => [c.role.name, c.status]),
      [
        ['Greeter', 'accepted'],
        ['Sound', 'declined'],
      ],
    );
  });
});

describe('copy last week', () => {
  it('copies served and asked roles into open cells only, never a decline or a hidden role', () => {
    const from = [
      slot({ date: '2026-12-13', roleId: 1, contactId: 7, status: 'accepted' }),
      slot({ date: '2026-12-13', roleId: 2, contactId: 8, status: 'asked' }),
      slot({ date: '2026-12-13', roleId: 3, contactId: 9, status: 'declined' }),
      slot({ date: '2026-12-13', roleId: 4, contactId: 10, status: 'accepted' }),
    ];
    const to = [slot({ date: '2026-12-20', roleId: 2, contactId: 11, status: 'asked' })];
    assert.deepEqual(copyWeekPlan(from, to, new Set([1, 2, 3])), [{ roleId: 1, contactId: 7 }]);
  });
});

describe('Studio changes', () => {
  const nonce = () => 'n1';
  it('assigning someone asks them with a fresh link and a reminder still to come', () => {
    assert.deepEqual(planStudioChange(null, { kind: 'assign', contactId: 7 }, nonce), {
      ok: true,
      value: { contactId: 7, status: 'asked', nonce: 'n1', resetReminder: true },
    });
    assert.deepEqual(
      planStudioChange(
        { contactId: 7, status: 'accepted' },
        { kind: 'assign', contactId: 7 },
        nonce,
      ),
      { ok: true, value: null },
    );
  });
  it('a status needs a person, and keeps the link', () => {
    assert.equal(planStudioChange(null, { kind: 'status', status: 'accepted' }, nonce).ok, false);
    const r = planStudioChange(
      { contactId: 7, status: 'asked' },
      { kind: 'status', status: 'declined' },
      nonce,
    );
    assert.deepEqual(r, {
      ok: true,
      value: { contactId: 7, status: 'declined', nonce: undefined, resetReminder: false },
    });
  });
  it('taking someone off opens the cell and kills their link', () => {
    assert.deepEqual(
      planStudioChange({ contactId: 7, status: 'asked' }, { kind: 'unassign' }, nonce),
      { ok: true, value: { contactId: null, status: 'open', nonce: null, resetReminder: true } },
    );
    assert.deepEqual(planStudioChange(null, { kind: 'unassign' }, nonce), {
      ok: true,
      value: null,
    });
  });
});

describe("the volunteer's answer", () => {
  const mine = { contact_id: 7, status: 'asked', token_nonce: 'abc12345' };
  it('accepts or declines while the link is still theirs', () => {
    assert.deepEqual(planRespond(mine, 'abc12345', 'accept'), {
      kind: 'changed',
      status: 'accepted',
    });
    assert.deepEqual(planRespond({ ...mine, status: 'declined' }, 'abc12345', 'decline'), {
      kind: 'same',
      status: 'declined',
    });
    assert.deepEqual(planRespond({ ...mine, status: 'declined' }, 'abc12345', 'accept'), {
      kind: 'changed',
      status: 'accepted',
    });
  });
  it('refuses an old link once the slot changed hands or opened', () => {
    assert.equal(planRespond(mine, 'other123', 'accept').kind, 'gone');
    assert.equal(planRespond({ ...mine, status: 'open' }, 'abc12345', 'accept').kind, 'gone');
    assert.equal(planRespond(null, 'abc12345', 'accept').kind, 'gone');
  });
});

describe('reminders', () => {
  it('picks asked and confirmed people on that Sunday who have not had one', () => {
    const list = [
      slot({ id: 1, date: '2026-12-20', roleId: 1, contactId: 7, status: 'asked' }),
      slot({ id: 2, date: '2026-12-20', roleId: 2, contactId: 8, status: 'accepted' }),
      slot({ id: 3, date: '2026-12-20', roleId: 3, contactId: 9, status: 'declined' }),
      slot({
        id: 4,
        date: '2026-12-20',
        roleId: 4,
        contactId: 10,
        status: 'asked',
        remindedAt: 'x',
      }),
      slot({ id: 5, date: '2026-12-20', roleId: 5 }),
      slot({ id: 6, date: '2026-12-27', roleId: 1, contactId: 7, status: 'asked' }),
    ];
    assert.deepEqual(
      reminderTargets(list, '2026-12-20').map((s) => s.id),
      [1, 2],
    );
  });
  it('says the service times plainly', () => {
    assert.equal(
      servicesLine([
        { label: 'Sunday School', timeLabel: '9:45 am' },
        { label: 'Worship', timeLabel: '11:00 am' },
      ]),
      'Sunday School at 9:45 am and Worship at 11:00 am',
    );
    assert.equal(servicesLine([]), '');
  });
});

describe('signed links', () => {
  it('round-trips and expires at the end of the service day', async () => {
    const n = makeNonce();
    assert.match(n, /^[0-9a-f]{16}$/);
    const t = await rotaToken(SECRET, 42, n, '2026-12-20');
    const before = Date.parse('2026-12-20T23:00:00Z');
    assert.deepEqual(await readRotaToken(SECRET, t, before), { slotId: 42, nonce: n });
    assert.equal(rotaLinkExpiry('2026-12-20'), Date.parse('2026-12-21T05:00:00Z') / 1000);
    assert.equal(await readRotaToken(SECRET, t, Date.parse('2026-12-21T05:00:01Z')), null);
  });
  it('cannot be replayed as a newsletter link, nor a newsletter link as this', async () => {
    const t = await rotaToken(SECRET, 42, 'abcdef0123456789', '2026-12-20');
    assert.equal(await verifyToken(SECRET, t, 'unsub', 0), null);
    assert.equal(await verifyToken(SECRET, t, 'confirm', 0), null);
    const unsub = await signToken(SECRET, { e: 'rota:42:abcdef0123456789', p: 'unsub' });
    assert.equal(await readRotaToken(SECRET, unsub, 0), null);
    assert.equal(await readRotaToken('y'.repeat(40), t, 0), null);
  });
  it('builds the respond address', () => {
    assert.equal(
      respondUrl('https://site.example.com/', 'a.b', 'decline'),
      'https://site.example.com/api/rota/respond/?t=a.b&a=decline',
    );
  });
});

describe('roles', () => {
  it('cleans names and moves a role one place', () => {
    assert.equal(cleanRoleName('  Coffee   team '), 'Coffee team');
    assert.equal(cleanRoleName(5), '');
    const roles = [role(1, 'A', 10), role(2, 'B', 20), role(3, 'C', 30)];
    assert.deepEqual(moveRole(roles, 3, -1), [
      { id: 3, sort: 20 },
      { id: 2, sort: 30 },
    ]);
    assert.deepEqual(moveRole(roles, 1, -1), []);
  });
});
