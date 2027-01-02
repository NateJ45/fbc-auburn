import { test } from 'node:test';
import assert from 'node:assert/strict';
import { privateInShortAddress } from './short-address-privacy.ts';

test('a phone number is never a short link', () => {
  for (const word of ['5138633500', '513-863-3500', '1-513-863-3500', '863-3500', ' 513 863 3500 '])
    assert.match(String(privateInShortAddress(word)), /phone number/, word);
});

test('neither is a house number and its street', () => {
  for (const word of ['4241-hamilton-scipio-road', '4241 Hamilton Scipio Rd', '12b-oak-st'])
    assert.match(String(privateInShortAddress(word)), /street address/, word);
});

test('the words a church uses are fine, numbers and all', () => {
  for (const word of [
    'visit',
    'kids',
    'directions',
    'vbs-2027',
    'easter2027',
    '2027',
    '12-days-of-christmas',
    '5-loaves',
    'hamilton-scipio',
    'the-way',
    '',
    null,
  ])
    assert.equal(privateInShortAddress(word), null, String(word));
});
