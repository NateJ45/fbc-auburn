// Safe to edit by hand
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bulkChoices,
  canTrashType,
  countNoun,
  doneText,
  headerCheck,
  needsTrashConfirm,
  pruneSelection,
  publishable,
  selectedRows,
  toggleAll,
  toggleId,
  trashConfirmText,
} from './studio-bulk.ts';
import type { CollectionRow } from './studio-collections.ts';

const row = (id: string, state: CollectionRow['state']): CollectionRow => ({
  id,
  title: id,
  address: null,
  thumb: null,
  state,
  upcoming: true,
  date: null,
  dateText: '',
  extra: '',
  updatedAt: null,
  updatedText: '',
});
const rows = [row('a', 'live'), row('b', 'draft'), row('c', 'changes'), row('d', 'scheduled')];
const ids = rows.map((r) => r.id);

test('toggleId adds and removes without touching the old set', () => {
  const one = toggleId(new Set(), 'a');
  assert.deepEqual([...one], ['a']);
  assert.deepEqual([...toggleId(one, 'a')], []);
  assert.deepEqual([...one], ['a']);
});

test('header checkbox: none, some, all, and none when nothing is on screen', () => {
  assert.equal(headerCheck(ids, new Set()), 'none');
  assert.equal(headerCheck(ids, new Set(['a'])), 'some');
  assert.equal(headerCheck(ids, new Set(ids)), 'all');
  assert.equal(headerCheck([], new Set(['a'])), 'none');
});

test('clicking the header selects all visible, then clears when all are ticked', () => {
  assert.deepEqual([...toggleAll(ids, new Set(['a']))], ids);
  assert.equal(toggleAll(ids, new Set(ids)).size, 0);
});

test('pruneSelection drops ticks on rows that left the screen', () => {
  const sel = new Set(['a', 'b']);
  assert.deepEqual([...pruneSelection(sel, ['b', 'c'])], ['b']);
  assert.equal(pruneSelection(sel, ['a', 'b', 'c']), sel);
});

test('Publish applies to drafts and changes, not live or scheduled rows', () => {
  assert.deepEqual(
    publishable(rows).map((r) => r.id),
    ['b', 'c'],
  );
});

test('Move to Trash applies only to trashTypes', () => {
  const trash = { sermon: 'Sermon' };
  assert.equal(canTrashType('sermon', trash), true);
  assert.equal(canTrashType('page', trash), false);
  assert.equal(canTrashType('toString', trash), false);
  const picked = selectedRows(rows, new Set(['a', 'b']));
  assert.deepEqual(bulkChoices(picked, 'sermon', trash), { publish: 1, trash: 2 });
  assert.deepEqual(bulkChoices(picked, 'page', trash), { publish: 1, trash: 0 });
  assert.deepEqual(bulkChoices(selectedRows(rows, new Set(['a'])), 'sermon', trash), {
    publish: 0,
    trash: 1,
  });
});

test('words: counts, toast titles and the confirm sentence', () => {
  assert.equal(countNoun(1, 'sermons'), '1 sermon');
  assert.equal(countNoun(3, 'sermons'), '3 sermons');
  assert.equal(countNoun(1, 'series'), '1 series');
  assert.equal(countNoun(1, 'people'), '1 people');
  assert.equal(countNoun(1, 'categories'), '1 category');
  assert.equal(countNoun(2, 'short links'), '2 short links');
  assert.equal(doneText(3, 'sermons', 'published'), '3 sermons published');
  assert.equal(doneText(1, 'posts', 'moved to Trash'), '1 post moved to Trash');
  assert.match(trashConfirmText(2, 'notices'), /^Move 2 notices to Trash\?/);
  assert.equal(needsTrashConfirm(1), false);
  assert.equal(needsTrashConfirm(2), true);
});

test('blockingError: errors block, warnings and info do not', async () => {
  const { blockingError } = await import('./studio-bulk.ts');
  assert.equal(blockingError([]), null);
  assert.equal(blockingError([{ level: 'warning', message: 'Short title' }]), null);
  assert.equal(
    blockingError([
      { level: 'info', message: 'Note' },
      { level: 'error', message: 'Required' },
      { level: 'error', message: 'Second' },
    ]),
    'Required',
  );
});

test('heldBackText names the first item and counts the rest', async () => {
  const { heldBackText } = await import('./studio-bulk.ts');
  assert.equal(heldBackText([]), '');
  assert.equal(
    heldBackText([{ title: 'Easter', message: 'Required' }]),
    '"Easter" needs fixing first: Required. Open it to see what is missing.',
  );
  assert.equal(
    heldBackText([
      { title: '', message: 'Required' },
      { title: 'B', message: 'X' },
    ]),
    'One of them (and 1 more) needs fixing first: Required. Open it to see what is missing.',
  );
});
