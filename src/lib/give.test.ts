// The Give links (2027-01-01): every one opens the site's own page, and both Give blocks say who is
// paid and who handles the card.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GIVE_PATH, givingLine, givingService } from './give.ts';

test('the giving service is named only when it is one we know', () => {
  assert.equal(givingService('https://give.tithe.ly/?formId=abc'), 'Tithe.ly');
  assert.equal(givingService('https://tithely.com/give'), 'Tithe.ly');
  assert.equal(givingService('https://nottithe.ly.example.org/'), null);
  assert.equal(givingService(null), null);
});

test('the line says who is paid and who handles the card', () => {
  assert.match(
    givingLine('Our Church', 'https://give.tithe.ly/x'),
    /goes to Our Church\. Tithe\.ly,/,
  );
  assert.match(
    givingLine('Our Church', 'https://give.example.org/'),
    /church’s secure giving page/,
  );
});

test('the header and footer never jump past the Give page', () => {
  assert.equal(GIVE_PATH, '/give/');
  for (const f of ['../components/Header.astro', '../components/Footer.astro', './siteSettings.ts'])
    assert.doesNotMatch(readFileSync(new URL(f, import.meta.url), 'utf8'), /givingUrl\)/, f);
});
