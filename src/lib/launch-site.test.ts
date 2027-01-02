// The website's half of launch (launch-site.ts), run on the repository's own files. Every test here
// passes before launch and after it, because the launch pull request runs them too.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  CHANGES,
  LAUNCH_DOMAIN,
  changesLeft,
  currentDomain,
  isLaunched,
  moveAddress,
  siteLines,
  unhide,
  type Files,
} from './launch-site.ts';
import { isPreLaunchUrl } from './client-notes.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (f: string) => readFileSync(root + f, 'utf8').replaceAll('\r\n', '\n');

/** The files launch touches, as they are in this copy of the repository. */
const real = (): Files =>
  Object.fromEntries(
    [
      'src/data/site.ts',
      'src/data/client-notes.ts',
      'src/config/accounts.ts',
      'src/config/board.ts',
      'src/styles/globals.css',
      'public/_headers',
      'brand/brand.config.json',
      'astro.config.mjs',
      'CLAUDE.md',
    ].map((f) => [f, read(f)]),
  );
const launch = (files: Files, date = '2027-02-07'): Files =>
  Object.assign({ ...files }, ...changesLeft(files, date).map((c) => c.text));
const REVIEW = 'fbc-auburn.nathanjnixon86.workers.dev';

test('launching twice is the same as launching once: nothing is left to do', () => {
  const after = launch(real());
  assert.equal(isLaunched(after), true);
  assert.deepEqual(changesLeft(after, '2027-02-09'), []);
});

test('before launch every change has something to do, so no rule has gone stale', () => {
  const files = real();
  if (isLaunched(files)) return;
  assert.deepEqual(
    changesLeft(files, '2027-02-07').map((c) => c.now),
    CHANGES.map((c) => c.now),
  );
});

test('after launch the whole site names the new address, and Google is let in', () => {
  const after = launch(real());
  assert.equal(currentDomain(after), LAUNCH_DOMAIN);
  assert.equal(isPreLaunchUrl(`https://${currentDomain(after)}`), false);
  for (const f of ['astro.config.mjs', 'brand/brand.config.json', 'src/styles/globals.css']) {
    assert.ok(after[f].includes(LAUNCH_DOMAIN), f);
    assert.ok(!after[f].includes(REVIEW), f);
  }
  assert.match(after['src/data/client-notes.ts'], /CLIENT_NOTES_ON = false;/);
  assert.match(after['src/config/accounts.ts'], /id: 'analytics',[^}]*base: 'connected'/);
  assert.doesNotMatch(after['src/config/accounts.ts'], /Switched on when the website launches/);
});

test('a list that names both addresses keeps both, and the site’s own address always moves', () => {
  const wide = `const OWN = ['${LAUNCH_DOMAIN}', '${REVIEW}'];`;
  const tall = `const OWN = [\n  '${LAUNCH_DOMAIN}',\n  '${REVIEW}',\n];`;
  for (const list of [wide, tall]) assert.equal(moveAddress(list, REVIEW), list);
  assert.equal(
    moveAddress(`site: 'https://${REVIEW}',`, REVIEW),
    `site: 'https://${LAUNCH_DOMAIN}',`,
  );
  const noted = `// ${LAUNCH_DOMAIN} once it is open.\nconst _domain = '${REVIEW}';`;
  assert.match(moveAddress(noted, REVIEW), /const _domain = 'firstauburn\.org';/);
  // A link to the review copy is still a link to one of our own pages after launch.
  const links = read('src/lib/new-tab.ts');
  assert.equal(moveAddress(links, REVIEW), links);
});

test('the review copy stays hidden from Google, and the church’s address does not', () => {
  const headers = launch(real())['public/_headers'];
  assert.match(
    headers,
    /^https:\/\/:host\.nathanjnixon86\.workers\.dev\/\*\n {2}X-Robots-Tag: noindex/m,
  );
  assert.doesNotMatch(headers, /^https:\/\/(www\.)?firstauburn\.org\/\*\n {2}X-Robots-Tag/m);
  assert.doesNotMatch(headers, /stays in review mode/);
});

test('taking the rules out touches nothing else', () => {
  const before = [
    '# Everybody',
    '/*',
    '  X-Frame-Options: SAMEORIGIN',
    '',
    '# The church’s address is not open yet.',
    'https://firstauburn.org/*',
    '  X-Robots-Tag: noindex',
    'https://www.firstauburn.org/*',
    '  X-Robots-Tag: noindex',
    '  Cache-Control: no-store',
    '',
  ].join('\n');
  assert.equal(
    unhide(before),
    [
      '# Everybody',
      '/*',
      '  X-Frame-Options: SAMEORIGIN',
      '',
      '# The church’s address is not open yet.',
      'https://www.firstauburn.org/*',
      '  Cache-Control: no-store',
      '',
    ].join('\n'),
  );
  assert.equal(unhide('/*\n  X: y\n'), '/*\n  X: y\n');
});

test('the Report counts from the day of launch', () => {
  const files = real();
  const board = launch(files, '2027-03-14')['src/config/board.ts'];
  if (isLaunched(files)) assert.equal(board, files['src/config/board.ts']);
  else {
    assert.match(board, /firstMonth: '2027-03'/);
    assert.match(board, /since: \{ all: '2027-03-14' \}/);
  }
});

test('a new file that holds the address is found by itself', () => {
  const files: Files = {
    'src/data/site.ts': `const _domain = '${REVIEW}';`,
    'src/lib/new.ts': `fetch('https://${REVIEW}/x')`,
    'src/lib/new.test.ts': `'https://${REVIEW}/x'`,
  };
  const [address] = changesLeft(files, '2027-02-07');
  assert.deepEqual(address.files, ['src/data/site.ts', 'src/lib/new.ts']);
});

const lineOf = (name: string, files: Files, vars: Record<string, string> | null, privacy = '') =>
  siteLines(files, vars, privacy).find((l) => l.name === name);

test('what AI assistants read may not be the template', () => {
  const site = { 'public/llms.txt': '# Studio Starter' };
  assert.equal(lineOf('assistant summary', site, {})?.state, 'stop');
  const now = {
    'public/llms.txt': read('public/llms.txt'),
    'public/llms-full.txt': read('public/llms-full.txt'),
  };
  assert.equal(lineOf('assistant summary', now, {})?.state, 'ok');
});

test('counting visits needs an id, and a privacy page that says so', () => {
  assert.equal(lineOf('analytics id', {}, {})?.state, 'todo');
  const id = { PUBLIC_GA_ID: 'G-ABC123' };
  assert.equal(lineOf('analytics id', {}, id)?.state, 'ok');
  assert.equal(lineOf('privacy page', {}, id, 'We count nothing.')?.state, 'stop');
  assert.equal(lineOf('privacy page', {}, id, 'We use Google Analytics.'), undefined);
});

test('without GitHub the check says what it could not read, and stops nothing for it', () => {
  const line = lineOf('analytics id', {}, null);
  assert.equal(line?.state, 'todo');
  assert.match(line?.what ?? '', /could not be read/);
});

test('the robot pages in this folder are the ones the check reads', () => {
  const there = readdirSync(root + '.github/workflows');
  assert.ok(there.includes('uptime.yml') && there.includes('live-watch.yml'));
});
