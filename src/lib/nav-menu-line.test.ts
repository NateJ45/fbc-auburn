// =============================================================================
// The header menu's row lines (2026-12-13): the typed "Short line in the header menu" wins; with
// none, the picked page's opening subhead cut to its first sentence; else the name alone.
// NOT PORTABLE: Auburn's menu.
// =============================================================================
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstSentence, resolveNavLinks } from './nav-href.ts';

test('firstSentence keeps the first sentence without its full stop', () => {
  assert.equal(
    firstSentence('Ways to grow, serve and belong. Pick a group.'),
    'Ways to grow, serve and belong',
  );
  assert.equal(
    firstSentence('  News, sermon notes\n and stories '),
    'News, sermon notes and stories',
  );
  assert.equal(firstSentence('Is it you?  Come in.'), 'Is it you?');
  assert.equal(firstSentence(null), '');
  assert.equal(firstSentence([{ _type: 'block' }]), '');
});

test('a typed menu line wins over the page line', () => {
  const [typed, fallback, bare] = resolveNavLinks([
    { label: 'Events', href: '/events/', menuLine: 'On the calendar', pageLine: 'Ignored.' },
    { label: 'Ministries', href: '/ministries/', pageLine: 'Ways to grow. Pick one.' },
    { label: 'Give', href: '/give/' },
  ]);
  assert.deepEqual(typed, { label: 'Events', href: '/events/', menuLine: 'On the calendar' });
  assert.deepEqual(fallback, {
    label: 'Ministries',
    href: '/ministries/',
    pageLine: 'Ways to grow',
  });
  assert.deepEqual(bare, { label: 'Give', href: '/give/' });
});
