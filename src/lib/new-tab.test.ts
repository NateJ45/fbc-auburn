// A new tab takes the back button away on a phone, so our own pages must never open one by themselves.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { isOtherSite, newTab, opensNewTab } from './new-tab.ts';

test('only another website opens in a new tab by itself', () => {
  for (const own of [
    '/plan-your-visit/',
    '/contact/?topic=care',
    '#write',
    'events/',
    'https://firstauburn.org/events/',
    'https://www.firstauburn.org',
    'mailto:office@example.org',
    'tel:5135550100',
    '',
    null,
    undefined,
  ])
    assert.equal(opensNewTab(own), false, String(own));
  for (const other of [
    'https://www.facebook.com/somebody',
    'http://example.org',
    '//example.org/a',
    'https://firstauburn.org.example.org/',
  ])
    assert.equal(opensNewTab(other), true, other);
});

test('the address this site is built for is one of our own', () => {
  const { domain } = JSON.parse(readFileSync('brand/brand.config.json', 'utf8')) as {
    domain: string;
  };
  assert.equal(isOtherSite(`https://${domain}/events/`), false, domain);
});

test('a ticked box is obeyed, except where a new tab means nothing', () => {
  assert.equal(opensNewTab('/bulletin/', true), true);
  assert.equal(opensNewTab('mailto:office@example.org', true), false);
  assert.equal(opensNewTab('#write', true), false);
  assert.deepEqual(newTab('/bulletin/', true), { target: '_blank', rel: 'noopener noreferrer' });
  assert.deepEqual(newTab('/bulletin/', false), {});
});

test('no component goes back to working it out from the field the address was typed in', () => {
  const files = readdirSync('src/components', { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.(astro|tsx)$/.test(f) && !/^(studio|preview)[\\/]/.test(f))
    .map((f) => join('src/components', f));
  const bad = files.filter((f) =>
    /openInNewTab[^\n]*linkType|linkType[^\n]*openInNewTab|linkType\s*===\s*'external'/.test(
      readFileSync(f, 'utf8'),
    ),
  );
  assert.deepEqual(bad, [], 'use newTab() or opensNewTab() from src/lib/new-tab.ts');
});
