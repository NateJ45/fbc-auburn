import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { contactStats, monthOf, statsSentence } from './church-contact-stats.ts';

const NOW = new Date('2026-12-14T15:00:00Z');
const list = [
  { stage: 'new' as const, createdAt: '2026-12-02 10:00:00' },
  { stage: 'contacted' as const, createdAt: '2026-12-03T09:00:00Z' },
  { stage: 'visited' as const, createdAt: '2026-12-05 09:00:00' },
  { stage: 'new' as const, createdAt: '2026-11-20 09:00:00' },
  { stage: 'connected' as const, createdAt: '2026-10-01 09:00:00' },
];

describe('contactStats', () => {
  it('counts this month, those waiting and those followed up', () => {
    assert.deepEqual(contactStats(list, NOW), { newThisMonth: 3, waiting: 2, followedUp: 2 });
  });
  it('uses the church clock at the edge of a month', () => {
    // 02:00 UTC on Dec 1 is still the evening of Nov 30 in Ohio.
    assert.equal(monthOf('2026-12-01 02:00:00'), '2026-11');
    assert.equal(monthOf('not a date'), null);
  });
  it('says what to do next, in plain words', () => {
    assert.equal(
      statsSentence({ newThisMonth: 0, waiting: 0, followedUp: 0 }),
      'Nobody is waiting for a reply.',
    );
    assert.equal(
      statsSentence({ newThisMonth: 0, waiting: 1, followedUp: 0 }),
      '1 person is waiting for a reply.',
    );
    assert.equal(
      statsSentence({ newThisMonth: 0, waiting: 2, followedUp: 0 }),
      '2 people are waiting for a reply.',
    );
  });
});
