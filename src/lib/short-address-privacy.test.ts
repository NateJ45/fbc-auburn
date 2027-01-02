// Safe to edit by hand
// Tests for the rule that keeps a house or telephone number out of a short link
// (src/lib/short-address-privacy.ts).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { privateAddressProblem } from './short-address-privacy.ts';

const STREET =
  'That reads like a street address. Anybody can open a short address, so use a word instead, like "visit".';
const PHONE =
  'That reads like a phone number. Anybody can open a short address, so use a word instead, like "visit".';

describe('privateAddressProblem', () => {
  it('refuses a house number and its street, however it is typed', () => {
    for (const typed of [
      '4241 Hamilton-Scipio Road',
      '4241-hamilton-scipio-road',
      '4241 hamilton scipio Rd.',
      '12a Main St',
      '100 Oak Lane',
      'https://firstauburn.org/100-oak-lane',
      '/7-state-hwy/',
    ]) {
      assert.equal(privateAddressProblem(typed), STREET, typed);
    }
  });

  it('refuses a phone number, with or without its area code', () => {
    for (const typed of ['513-863-3500', '(513) 863-3500', '8633500', 'call-863-3500']) {
      assert.equal(privateAddressProblem(typed), PHONE, typed);
    }
  });

  it('leaves a year alone, in front or behind', () => {
    for (const typed of ['vbs-2027', '2027-vbs', 'spring-2027', 'food-drive-2027']) {
      assert.equal(privateAddressProblem(typed), null, typed);
    }
  });

  it('leaves the words already in use alone, and a street word with no number', () => {
    for (const typed of [
      'visit',
      'kids',
      'directions',
      'youth',
      'groups',
      'dinner',
      'pantry',
      'beliefs',
      'baptism',
      'live',
      'giving',
      'pray',
      'news',
      'calendar',
      'food-drive',
      'the-way',
    ]) {
      assert.equal(privateAddressProblem(typed), null, typed);
    }
  });

  it('leaves a number that is no house alone', () => {
    for (const typed of ['12-days-of-christmas', '5-loaves', 'easter2027', '2027']) {
      assert.equal(privateAddressProblem(typed), null, typed);
    }
  });

  it('says nothing about an empty box, which the field already asks for', () => {
    for (const typed of [undefined, null, '', '   ', 7]) {
      assert.equal(privateAddressProblem(typed), null);
    }
  });

  // public-data-policy.json tells the personal-data check that the Studio refuses these.
  it('is the first thing the Studio asks of a short address', () => {
    const schema = readFileSync(
      new URL('../sanity/schemaTypes/shortLink.ts', import.meta.url),
      'utf8',
    );
    assert.match(
      schema,
      /privateAddressProblem\(value\) \?\? shortAddressProblem\(value\) \?\? true/,
    );
  });
});
