import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docStatus } from './studio-status.ts';

const now = Date.parse('2026-12-12T12:00:00Z');

test('published with nothing waiting is live', () => {
  assert.equal(docStatus({ published: true, draft: false, now }), 'live');
});
test('published with a draft is changes', () => {
  assert.equal(docStatus({ published: true, draft: true, now }), 'changes');
});
test('never published is draft', () => {
  assert.equal(docStatus({ published: false, draft: true, now }), 'draft');
});
test('a draft with a future publish time is scheduled', () => {
  assert.equal(
    docStatus({ published: false, draft: true, publishAt: '2026-12-20T10:00:00Z', now }),
    'scheduled',
  );
});
test('a past publish time does not count as scheduled', () => {
  assert.equal(
    docStatus({ published: true, draft: true, publishAt: '2026-12-01T10:00:00Z', now }),
    'changes',
  );
});
test('published past its end date is ended', () => {
  assert.equal(
    docStatus({ published: true, draft: false, endsAt: '2026-12-01T00:00:00Z', now }),
    'ended',
  );
});
