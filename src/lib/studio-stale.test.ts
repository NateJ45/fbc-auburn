// Safe to edit by hand
// The "Due for a refresh" rules (src/lib/studio-stale.ts).

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  dayLabel,
  monthLabel,
  staleItems,
  staleParams,
  STALE_QUERY,
  type StaleInput,
} from './studio-stale.ts';

const NOW = Date.parse('2026-12-12T15:00:00Z');
const title = (t: string) => ({ homePage: 'Home page', announcement: 'Notice' })[t] ?? t;
const empty: StaleInput = { pages: [], notices: [], latestSermon: null };

describe('labels', () => {
  it('names the month, adding the year only when it is a year or more ago', () => {
    assert.equal(monthLabel('2026-06-10T12:00:00Z', NOW), 'June');
    assert.equal(monthLabel('2025-06-10T12:00:00Z', NOW), 'June 2025');
  });
  it('names the day, adding the year when it is not this year', () => {
    assert.equal(dayLabel('2026-12-01T17:00:00Z', NOW), 'December 1');
    assert.equal(dayLabel('2025-12-01T17:00:00Z', NOW), 'December 1, 2025');
  });
});

describe('pages', () => {
  it('flags a page untouched for six months and says since when', () => {
    const r = staleItems(
      {
        ...empty,
        pages: [
          { id: 'aboutPage', type: 'aboutPage', name: '', updatedAt: '2026-05-30T12:00:00Z' },
        ],
      },
      NOW,
      title,
    );
    assert.equal(r.length, 1);
    assert.equal(r[0].why, 'Not updated since May');
    assert.equal(r[0].name, 'aboutPage');
  });
  it('leaves a recently updated page alone', () => {
    const r = staleItems(
      {
        ...empty,
        pages: [{ id: 'p', type: 'page', name: 'Visit', updatedAt: '2026-08-01T12:00:00Z' }],
      },
      NOW,
      title,
    );
    assert.equal(r.length, 0);
  });
  it('uses the document name when there is one', () => {
    const r = staleItems(
      {
        ...empty,
        pages: [{ id: 'p', type: 'page', name: ' Visit ', updatedAt: '2025-01-02T12:00:00Z' }],
      },
      NOW,
      title,
    );
    assert.equal(r[0].name, 'Visit');
    assert.equal(r[0].why, 'Not updated since January 2025');
  });
});

describe('notices', () => {
  const ended = '2026-12-01T17:00:00Z';
  it('flags a switched-on notice past its end date', () => {
    const r = staleItems(
      {
        ...empty,
        notices: [
          { id: 'n', type: 'announcement', name: 'Food drive', endDate: ended, enabled: true },
        ],
      },
      NOW,
      title,
    );
    assert.equal(r[0].why, 'Ended December 1, still showing');
  });
  it('treats a missing switch as on', () => {
    const r = staleItems(
      { ...empty, notices: [{ id: 'n', type: 'announcement', name: '', endDate: ended }] },
      NOW,
      title,
    );
    assert.equal(r.length, 1);
    assert.equal(r[0].name, 'Notice');
  });
  it('ignores a switched-off notice and one that has not ended', () => {
    const r = staleItems(
      {
        ...empty,
        notices: [
          { id: 'a', type: 'popup', name: 'x', endDate: ended, enabled: false },
          { id: 'b', type: 'popup', name: 'y', endDate: '2026-12-20T17:00:00Z', enabled: true },
        ],
      },
      NOW,
      title,
    );
    assert.equal(r.length, 0);
  });
  it('lists notices ahead of old pages', () => {
    const r = staleItems(
      {
        ...empty,
        pages: [{ id: 'p', type: 'page', name: 'Old', updatedAt: '2024-01-01T12:00:00Z' }],
        notices: [{ id: 'n', type: 'popup', name: 'Gala', endDate: ended, enabled: true }],
      },
      NOW,
      title,
    );
    assert.deepEqual(
      r.map((i) => i.id),
      ['n', 'p'],
    );
  });
});

describe('sermons', () => {
  it('nudges when the newest sermon is over three months old', () => {
    const r = staleItems({ ...empty, latestSermon: { id: 's', date: '2026-09-07' } }, NOW, title);
    assert.equal(r[0].why, 'No new sermon since September');
    assert.equal(r[0].type, 'sermon');
  });
  it('stays quiet for a recent sermon or none at all', () => {
    assert.equal(
      staleItems({ ...empty, latestSermon: { id: 's', date: '2026-11-30' } }, NOW, title).length,
      0,
    );
    assert.equal(staleItems(empty, NOW, title).length, 0);
  });
});

describe('query', () => {
  it('asks for drafts-free pages and builds ISO params', () => {
    const p = staleParams(NOW);
    assert.equal(p.now, '2026-12-12T15:00:00.000Z');
    assert.ok(Date.parse(p.pageCutoff) < NOW);
    assert.ok(p.pageTypes.includes('sermonsPage'));
    assert.match(STALE_QUERY, /\$pageCutoff/);
  });
});
