// Private notes never reach a visitor (src/lib/unfinished.ts, 2027-01-01).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FINISHED,
  NOTE_NAMES,
  cutNotes,
  hasNote,
  isUnfinished,
  isUnfinishedName,
  withoutNotes,
} from './unfinished.ts';
import { MARKERS } from '../data/client-notes.ts';
import { notesIn, problems } from '../../scripts/check-private-notes.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

const EXAMPLE =
  '[Jacob: an example sermon. Replace it with a real one (title, date, passage and the Facebook video link) or delete it before launch.]';
const p = (key: string, text: string) => ({
  _type: 'block',
  _key: key,
  children: [{ _type: 'span', text }],
});

test('the example sermon that was public is unfinished', () => {
  assert.equal(isUnfinishedName(EXAMPLE), true);
  assert.equal(isUnfinished({ _type: 'sermon', title: EXAMPLE }), true);
  assert.equal(isUnfinished({ _type: 'sermon', title: 'The Lamb of God' }), false);
});

test('a real name with brackets in it is left alone', () => {
  for (const t of ['Mark 4 [part two]', '[Live] Christmas Eve', 'What is a church?', '']) {
    assert.equal(hasNote(t), false, t);
    assert.equal(cutNotes(t), t);
    assert.equal(isUnfinishedName(t), false, t);
  }
});

test('a note is cut out and the words around it stay', () => {
  assert.equal(
    cutNotes('Children are welcome in every part of it. [Jacob: confirm the time]'),
    'Children are welcome in every part of it.',
  );
  assert.equal(cutNotes('[Placeholder: our guess] Come and see.'), 'Come and see.');
  assert.equal(
    cutNotes('Dinner at 6:00 [Jacob: yes?] and study at 6:30.'),
    'Dinner at 6:00 and study at 6:30.',
  );
  // A note somebody forgot to close takes the rest of the line with it, never half of it.
  assert.equal(cutNotes('Come early. [Jacob: what time do the doors'), 'Come early.');
});

test('unfinished things leave every list, and null stands where one stood alone', () => {
  const answer = {
    latestSermon: { _id: 's1', title: EXAMPLE },
    sermons: [
      { _id: 's1', title: EXAMPLE },
      { _id: 's2', title: 'The Lamb of God', summary: 'John 1. [Jacob: right passage?]' },
    ],
    faqs: [{ question: '[Jacob: do people ask about parking?]' }, { question: 'Where do I park?' }],
  };
  assert.deepEqual(withoutNotes(answer), {
    latestSermon: null,
    sermons: [{ _id: 's2', title: 'The Lamb of God', summary: 'John 1.' }],
    faqs: [{ question: 'Where do I park?' }],
  });
});

test('a paragraph that was only a note goes; one that was already empty stays', () => {
  const body = [p('a', 'Welcome.'), p('b', '[Jacob: who leads it?]'), p('c', '')];
  assert.deepEqual(withoutNotes(body), [p('a', 'Welcome.'), p('c', '')]);
});

test('numbers, dates, null and the shape of everything else come through as they were', () => {
  const v = { n: 3, d: '2027-01-03', x: null, list: [1, 'two', { three: true }] };
  assert.deepEqual(withoutNotes(v), v);
});

test('every kind of note the review layer highlights is one this file cuts', () => {
  for (const m of MARKERS) assert.ok((NOTE_NAMES as readonly string[]).includes(m), m);
});

test('the build check finds a note in a page title, a feed or an escaped one, and names the page', () => {
  const html = '<title>[Jacob: an example sermon. Replace it with a real one]</title>';
  const found = [
    ...notesIn('sermons/x/index.html', html),
    ...notesIn('rss.xml', '<description>Come. &#91;Placeholder: our guess]</description>'),
    ...notesIn('about/index.html', '<p>Since 1959 [see note 3]. Mark 4 [NKJV].</p>'),
  ];
  assert.deepEqual(
    found.map((f) => f.file),
    ['sermons/x/index.html', 'rss.xml'],
  );
  assert.equal(problems(found, {}).length, 2);
  assert.match(problems(found, {})[0], /^sermons\/x\/index\.html: \[Jacob: an example/);
  // One already known is let through once, not twice.
  assert.deepEqual(
    problems(notesIn('give/index.html', '[Jacob: a]'), { 'give/index.html': 1 }),
    [],
  );
  assert.equal(
    problems(notesIn('give/index.html', '[Jacob: a] [Jacob: b]'), { 'give/index.html': 1 }).length,
    2,
  );
});

test('the build runs the check', () => {
  assert.match(read('package.json'), /check-private-notes\.mjs && /);
});

test('the loader cleans every answer, and the queries that count sermons leave them out', () => {
  assert.match(read('src/lib/sanity.ts'), /withoutNotes\(\s*withoutGaps\(/);
  for (const file of ['src/lib/collection-arms.ts', 'src/lib/newsletter-content.ts']) {
    const src = read(file);
    const sermonFilters = [...src.matchAll(/\*\[_type == "sermon"[^\]]*\]/g)].map((m) => m[0]);
    assert.ok(sermonFilters.length > 0, file);
    for (const f of sermonFilters) assert.ok(f.includes('${FINISHED}'), `${file}: ${f}`);
  }
  assert.match(FINISHED, /startsWith/);
});
