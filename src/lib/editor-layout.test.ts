// Foundation, edit with care
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isWideEnough, planEditorLayout, type EditorLayoutConfig } from './editor-layout.ts';

const sermonLike: EditorLayoutConfig = {
  web: ['slug'],
  image: ['picture'],
  organize: ['date', 'series', 'passage'],
};

test('fields go to their cards, the rest stay left in schema order', () => {
  const plan = planEditorLayout(
    ['title', 'date', 'passage', 'series', 'summary', 'slug', 'videoUrl', 'picture'],
    sermonLike,
  );
  assert.deepEqual(plan.main, ['title', 'summary', 'videoUrl']);
  assert.deepEqual(plan.side, [
    { card: 'status', fields: [] },
    { card: 'web', fields: ['slug'] },
    { card: 'image', fields: ['picture'] },
    { card: 'organize', fields: ['date', 'series', 'passage'] },
  ]);
  assert.equal(plan.twoColumn, true);
});

test('cards follow the config order, not the schema order', () => {
  const plan = planEditorLayout(['passage', 'series', 'date', 'title'], sermonLike);
  assert.deepEqual(plan.side.find((c) => c.card === 'organize')?.fields, [
    'date',
    'series',
    'passage',
  ]);
});

test('a card with none of its fields showing is left out, except Status', () => {
  const plan = planEditorLayout(['title', 'slug'], sermonLike);
  assert.deepEqual(
    plan.side.map((c) => c.card),
    ['status', 'web'],
  );
});

test('a tab of only right-column fields stays one column', () => {
  const plan = planEditorLayout(['seoTitle', 'seoDescription'], {
    google: ['seoTitle', 'seoDescription'],
  });
  assert.deepEqual(plan.main, []);
  assert.equal(plan.twoColumn, false);
});

test('a tab of only writing stays one column', () => {
  const plan = planEditorLayout(['repeats', 'weekdays', 'every'], sermonLike);
  assert.deepEqual(plan.main, ['repeats', 'weekdays', 'every']);
  assert.equal(plan.twoColumn, false);
});

test('Status fields alone are enough for two columns', () => {
  const plan = planEditorLayout(['message', 'publishAt'], { status: ['publishAt'] });
  assert.equal(plan.twoColumn, true);
  assert.deepEqual(plan.side, [{ card: 'status', fields: ['publishAt'] }]);
});

test('a field named in two cards is drawn once, in the first', () => {
  const plan = planEditorLayout(['title', 'start'], {
    status: ['start'],
    organize: ['start'],
  });
  assert.deepEqual(plan.side, [{ card: 'status', fields: ['start'] }]);
});

test('no mapping at all keeps everything left', () => {
  const plan = planEditorLayout(['title', 'body'], {});
  assert.deepEqual(plan.main, ['title', 'body']);
  assert.equal(plan.twoColumn, false);
});

test('two columns need a pane of about 1000px', () => {
  assert.equal(isWideEnough(999), false);
  assert.equal(isWideEnough(1000), true);
});
