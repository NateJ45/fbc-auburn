import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  cooldownLeft,
  loginRows,
  parseSent,
  RESEND_COOLDOWN_MS,
  waitWords,
} from './studio-logins.ts';
import type { InviteRow, MemberRow } from './studio-people.ts';

const member = (over: Partial<MemberRow>): MemberRow => ({
  id: 'u1',
  userId: 'p1',
  name: 'Ann Example',
  email: 'ann@example.com',
  roleKey: 'administrator',
  roles: 'administrator',
  lastSeenAt: '2026-12-03T10:00:00Z',
  isYou: false,
  ...over,
});
const invite: InviteRow = {
  id: 'inv_1',
  email: 'bo@example.com',
  roleKey: 'helper',
  roles: 'editor',
  createdAt: '2026-12-10T10:00:00Z',
};

describe('loginRows', () => {
  const rows = loginRows(
    [member({}), member({ id: 'u2', name: 'Cy Sample', lastSeenAt: null })],
    [invite],
  );
  it('puts what needs action first and names each status in words', () => {
    assert.deepEqual(
      rows.map((r) => r.status),
      ['invited', 'never', 'active'],
    );
    assert.equal(rows[0].note, 'Invited Dec 10');
    assert.equal(rows[0].inviteId, 'inv_1');
    assert.equal(rows[2].note, 'Last seen Dec 3');
    assert.equal(rows[1].inviteId, undefined);
  });
});

describe('the resend cooldown', () => {
  it('rests for ten minutes after a send, per address, ignoring case', () => {
    const sent = { 'bo@example.com': 1_000_000 };
    assert.equal(
      cooldownLeft(sent, 'Bo@Example.com', 1_000_000 + 60_000),
      RESEND_COOLDOWN_MS - 60_000,
    );
    assert.equal(cooldownLeft(sent, 'bo@example.com', 1_000_000 + RESEND_COOLDOWN_MS), 0);
    assert.equal(cooldownLeft(sent, 'cy@example.com', 1_000_000), 0);
  });
  it('words the wait and survives bad storage', () => {
    assert.equal(waitWords(30_000), '1 minute');
    assert.equal(waitWords(9 * 60_000 - 1), '9 minutes');
    assert.deepEqual(parseSent('nope'), {});
    assert.deepEqual(parseSent('{"a@b.c":5,"x":"y"}'), { 'a@b.c': 5 });
  });
});
