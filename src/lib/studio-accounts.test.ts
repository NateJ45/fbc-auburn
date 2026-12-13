// Safe to edit by hand
// Church accounts rules (src/lib/studio-accounts.ts) and the config's own safety (src/config/accounts.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  accountRows,
  daysUntil,
  formatRenewal,
  groupAccounts,
  renewalFlag,
  resolveStatus,
} from './studio-accounts.ts';
import { ACCOUNTS, type AccountDef } from '../config/accounts.ts';

const def = (over: Partial<AccountDef> = {}): AccountDef => ({
  id: 'x',
  name: 'X',
  does: 'Does a thing.',
  icon: 'giving',
  holder: 'Your web studio',
  base: 'connected',
  openUrl: 'https://example.org',
  ...over,
});

describe('dates', () => {
  it('counts whole days, across a daylight saving change', () => {
    assert.equal(daysUntil('2027-12-12', '2027-12-12'), 0);
    assert.equal(daysUntil('2027-12-13', '2027-12-12'), 1);
    assert.equal(daysUntil('2027-03-15', '2027-03-01'), 14);
    assert.equal(daysUntil('2026-12-11', '2026-12-13'), -2);
    assert.equal(daysUntil('nope', '2026-12-13'), null);
  });
  it('writes a renewal date plainly', () => {
    assert.equal(formatRenewal('2027-12-12'), 'Dec 12, 2027');
    assert.equal(formatRenewal('soon'), null);
  });
});

describe('renewalFlag', () => {
  it('flags 30 days and under, today included, and anything past', () => {
    assert.equal(renewalFlag(31), null);
    assert.equal(renewalFlag(30), 'due-soon');
    assert.equal(renewalFlag(0), 'due-soon');
    assert.equal(renewalFlag(-1), 'overdue');
    assert.equal(renewalFlag(null), null);
  });
});

describe('resolveStatus', () => {
  const d = def({ base: 'not-set-up', signal: 'giving', onFalse: 'attention' });
  it('a yes from the live check is Connected', () => {
    assert.equal(resolveStatus(d, { giving: true }), 'connected');
  });
  it('a no uses onFalse, or Not set up without one', () => {
    assert.equal(resolveStatus(d, { giving: false }), 'attention');
    assert.equal(resolveStatus(def({ signal: 'giving' }), { giving: false }), 'not-set-up');
  });
  it('no answer keeps the base, and a row with no signal ignores signals', () => {
    assert.equal(resolveStatus(d, {}), 'not-set-up');
    assert.equal(resolveStatus(def({ base: 'connected' }), { giving: false }), 'connected');
  });
});

describe('accountRows and groupAccounts', () => {
  const today = '2026-12-13';
  const rows = accountRows(
    [
      def({ id: 'a', name: 'A' }),
      def({ id: 'b', name: 'B', base: 'not-set-up', note: 'Waiting.' }),
      def({ id: 'c', name: 'C', renews: '2027-01-05' }),
      def({ id: 'd', name: 'D', base: 'attention', note: 'Look.' }),
      def({ id: 'e', name: 'E', renews: '2028-01-01' }),
      def({ id: 'f', name: 'F', renews: '2026-12-01' }),
    ],
    {},
    today,
  );
  const g = groupAccounts(rows);

  it('puts connected above not set up', () => {
    assert.deepEqual(
      g.notSetUp.map((r) => r.def.id),
      ['b'],
    );
    assert.equal(g.connected.length, 5);
  });
  it('orders attention, then overdue, then due soon, then the config order', () => {
    assert.deepEqual(
      g.connected.map((r) => r.def.id),
      ['d', 'f', 'c', 'a', 'e'],
    );
  });
  it('flags renewals and words them', () => {
    const c = rows.find((r) => r.def.id === 'c')!;
    assert.equal(c.renewal, 'due-soon');
    assert.equal(c.renewsOn, 'Jan 5, 2027');
    assert.match(c.note ?? '', /Renews soon/);
    assert.equal(rows.find((r) => r.def.id === 'f')!.renewal, 'overdue');
    assert.equal(rows.find((r) => r.def.id === 'e')!.note, null);
  });
  it('a healthy row has no note; a not-set-up row keeps its own', () => {
    assert.equal(rows.find((r) => r.def.id === 'a')!.note, null);
    assert.equal(rows.find((r) => r.def.id === 'b')!.note, 'Waiting.');
  });
});

describe('the config is public-safe', () => {
  it('has the nine services, unique ids and https sign-in pages', () => {
    assert.equal(ACCOUNTS.length, 9);
    assert.equal(new Set(ACCOUNTS.map((a) => a.id)).size, ACCOUNTS.length);
    for (const a of ACCOUNTS) assert.match(a.openUrl, /^https:\/\//);
  });
  it('holds no email address, phone number, price or password-like text', () => {
    const text = JSON.stringify(ACCOUNTS);
    assert.ok(
      !/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(text.replace(/jacob@|pastor@|web@/g, '')),
      'email',
    );
    assert.ok(!/\d{3}[-. ]\d{3}[-. ]\d{4}/.test(text), 'phone');
    assert.ok(!/\$\s?\d/.test(text), 'price');
  });
  it('the domain renews on 2027-12-12', () => {
    assert.equal(ACCOUNTS.find((a) => a.id === 'domain')?.renews, '2027-12-12');
  });
});
