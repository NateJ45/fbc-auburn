// Safe to edit by hand
// =============================================================================
// launch.mjs - what stands between today and launch (2027-01-02)
// =============================================================================
//   npm run launch:check        two lists in plain words, worst first. Writes nothing.
//
// It reads the code in this folder, the published content (the public dataset, no key), GitHub's
// settings (through gh) and the address itself, side by side. No line is a list to keep up to date:
// the rules are in src/lib/launch-church.ts (the church's list, which the Studio's own checklist
// reads too) and src/lib/launch-site.ts (the website's, and what launch changes), each tested.
// =============================================================================
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { REVIEW } from '../src/data/review.ts';
import { churchLines, churchOk, plural } from '../src/lib/launch-church.ts';
import {
  CODE_PATHS,
  LAUNCH_DOMAIN,
  changesLeft,
  isLaunched,
  siteLines,
} from '../src/lib/launch-site.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [command = 'check'] = process.argv.slice(2);

// ---- Printing -----------------------------------------------------------------

const tty = process.stdout.isTTY;
const bold = (s) => (tty ? `\x1b[1m${s}\x1b[0m` : s);
const say = (s = '') => console.log(s);

/** Words wrapped to the window, each line after the first starting under the first. */
function wrap(s, first = '', rest = ' '.repeat(first.length), width = 96) {
  const out = [];
  let line = first;
  let empty = true;
  for (const word of s.split(/\s+/)) {
    if (!empty && line.length + 1 + word.length > width) {
      out.push(line);
      line = rest;
      empty = true;
    }
    line += (empty ? '' : ' ') + word;
    empty = false;
  }
  return [...out, line].join('\n');
}
const heading = (s) => say(`\n${bold(s.toUpperCase())}`);
const group = (s) => say(`\n  ${bold(s)}\n`);

// ---- Reading ------------------------------------------------------------------

const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8' }).trim();

const ALSO = ['CLAUDE.md', '.github/workflows/uptime.yml', '.github/workflows/live-watch.yml'];
const READ = /\.(ts|tsx|astro|css|mjs|js|json|jsonc|txt|xml|webmanifest|html|md|yml)$|_headers$/;

function readFiles() {
  const files = {};
  for (const f of git('ls-files', ...CODE_PATHS, ...ALSO).split('\n')) {
    const full = resolve(ROOT, f);
    // Windows checks files out with \r\n; the rules read \n.
    if (READ.test(f) && existsSync(full))
      files[f] = readFileSync(full, 'utf8').replaceAll('\r\n', '\n');
  }
  return files;
}

async function ask(groq) {
  const id = process.env.PUBLIC_SANITY_PROJECT_ID || 'wdpzvn6m';
  const set = process.env.PUBLIC_SANITY_DATASET || 'production';
  const url = new URL(`https://${id}.api.sanity.io/v2026-05-01/data/query/${set}`);
  url.searchParams.set('perspective', 'published');
  url.searchParams.set('query', groq);
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`The content could not be read (Sanity answered ${res.status}).`);
  return (await res.json()).result;
}

/** Every published document and picture, which is all the church's list is made of. */
const readContent = () =>
  ask(`{
    "docs": *[!(_id in path("drafts.**")) && !(_type match "sanity.*") && !(_type match "media.*")
      && !(_type in ["studioGuide", "trashedItem"])],
    "pictures": *[_type == "sanity.imageAsset"]{_id, originalFilename, source}
  }`);

const run = promisify(execFile);

/** The repository's settings on GitHub, or null when gh is not here or not signed in. */
async function readVariables() {
  try {
    const { stdout } = await run('gh', ['variable', 'list', '--json', 'name,value'], {
      cwd: ROOT,
      timeout: 50_000,
    });
    return Object.fromEntries(JSON.parse(stdout).map((v) => [v.name, v.value]));
  } catch {
    return null;
  }
}

/** How many changes GitHub has that this folder does not. */
async function behindMain() {
  try {
    await run('git', ['-C', ROOT, 'fetch', '--quiet', 'origin', 'main'], { timeout: 50_000 });
    return Number(git('rev-list', '--count', 'HEAD..origin/main'));
  } catch {
    return 0;
  }
}

async function get(url, init = {}) {
  try {
    const res = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(30_000),
      ...init,
      headers: { 'user-agent': 'auburn-launch-check', ...init.headers },
    });
    return { status: res.status, headers: res.headers, body: await res.text() };
  } catch {
    return { status: 0, headers: new Headers(), body: '' };
  }
}

/** Where an address ends up, following its redirects. */
async function endOf(url) {
  for (let hop = 0; hop < 5; hop++) {
    const r = await get(url);
    const next = r.headers.get('location');
    if (r.status < 300 || r.status > 399 || !next)
      return {
        url,
        status: r.status,
        hidden: /noindex/i.test(r.headers.get('x-robots-tag') ?? ''),
      };
    url = new URL(next, url).href;
  }
  return { url, status: 0, hidden: false };
}

/** The church's address as it is right now: open, both spellings, and the Studio allowed on it. */
async function addressLines() {
  const own = `https://${LAUNCH_DOMAIN}/`;
  const ends = await Promise.all(
    [own, `https://www.${LAUNCH_DOMAIN}/`, `http://${LAUNCH_DOMAIN}/`].map(endOf),
  );
  const bad = ends.filter((e) => e.url !== own || e.status !== 200);
  const cors = await get('https://wdpzvn6m.api.sanity.io/v2026-05-01/users/me', {
    headers: { origin: own.slice(0, -1) },
  });
  const allowed = cors.headers.get('access-control-allow-origin') === own.slice(0, -1);
  const lines = [
    bad.length
      ? {
          name: 'address',
          state: 'stop',
          what: `${own} does not open from every spelling.`,
          where: bad.map((e) => `${e.url} answered ${e.status || 'nothing'}`).join('; '),
          todo: 'Look at the domain in Cloudflare: Workers > fbc-auburn > Domains, and Rules > Redirect Rules.',
        }
      : {
          name: 'address',
          state: 'ok',
          what: `${own} opens, with and without www, and from plain http`,
        },
    allowed
      ? { name: 'studio', state: 'ok', what: 'The Studio can be signed in to there' }
      : {
          name: 'studio',
          state: 'stop',
          what: 'Nobody could sign in to the Studio on the new address.',
          where: 'sanity.io/manage > the project > API > CORS origins',
          todo: `Add ${own.slice(0, -1)} with "Allow credentials" ticked.`,
        },
  ];
  return { lines, hidden: ends[0].hidden };
}

const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
const inWords = (day) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** Everything the commands need to know, read side by side. */
async function readAll(files = readFiles()) {
  if (tty)
    process.stderr.write('Reading the website, its content and GitHub. Up to half a minute.\n');
  const [{ docs, pictures }, address, vars, behind] = await Promise.all([
    readContent(),
    addressLines(),
    readVariables(),
    behindMain(),
  ]);
  const church = churchLines(docs, pictures, REVIEW.questions.length);
  const privacy = JSON.stringify(docs.filter((d) => d._type === 'privacyPage'));
  const site = [...siteLines(files, vars, privacy), ...address.lines];
  const stops = [...church.filter((l) => l.stops), ...site.filter((l) => l.state === 'stop')];
  return {
    files,
    church,
    churchFine: churchOk(docs, church),
    site,
    stops,
    behind,
    hidden: address.hidden,
  };
}

// ---- npm run launch:check -----------------------------------------------------

let number = 0;
/** Numbered, so "number 4" means one thing in both lists. */
function numbered(title, list) {
  if (!list.length) return;
  group(title);
  for (const [i, l] of list.entries()) {
    number += 1;
    if (i) say();
    say(bold(wrap(l.what, `  ${String(number).padStart(2)}. `)));
    say(wrap(l.where, '      Where  '));
    say(wrap(l.todo, '      Do     '));
    // Whole, so that it can be copied.
    if (l.run) say(`      Run    ${l.run}`);
  }
}
function dashed(title, list) {
  if (!list.length) return;
  group(title);
  for (const [what, more] of list) {
    say(wrap(what, '   -  '));
    if (more) say(wrap(more, '      '));
  }
}

async function check() {
  const { files, church, churchFine, site, stops, behind, hidden } = await readAll();
  const launched = isLaunched(files);
  const state = (s) => site.filter((l) => l.state === s);

  say(`\n${bold('What stands between today and launch')}`);
  say(
    wrap(
      `${inWords(today())}. https://${LAUNCH_DOMAIN} is ${hidden ? 'up for review, and hidden from Google' : 'open to everybody, and to Google'}.`,
    ),
  );
  if (behind)
    say(wrap(`This folder is ${plural(behind, 'change')} behind GitHub. Run "git pull" first.`));
  say();
  say(
    stops.length
      ? `${bold(`${plural(stops.length, 'thing stops', 'things stop')} the launch.`)} It does not wait for the rest.`
      : bold('Nothing stops the launch.'),
  );

  heading("The church's list");
  numbered(
    'Stops the launch',
    church.filter((l) => l.stops),
  );
  numbered(
    'Worth doing, but launch does not wait for it',
    church.filter((l) => !l.stops),
  );
  dashed(
    'Already right',
    churchFine.map((s) => [`${s}.`]),
  );

  heading("The website's list");
  numbered('Stops the launch', state('stop'));
  numbered('Worth doing, but launch does not wait for it', state('todo'));
  dashed(
    'Launch itself changes these, all at once',
    changesLeft(files, today()).map((c) => [c.now, c.files.join(', ')]),
  );
  dashed(
    'After launch',
    state('after').map((l) => [l.what, l.todo]),
  );
  dashed(
    'Already right',
    state('ok').map((l) => [`${l.what}.`]),
  );

  say();
  if (launched) say('The code in this folder is already switched over.');
  else if (stops.length)
    say(`Next: settle ${stops.length === 1 ? 'number' : 'numbers'} ${numbersOf(church, site)}.`);
  else say("Next: Pastor Jacob's yes.");
  say();
}

/** '1, 2 and 10': which numbers in the two lists stop the launch. */
function numbersOf(church, site) {
  const a = church.filter((l) => l.stops).length;
  const b = site.filter((l) => l.state === 'stop').length;
  const all = [
    ...Array.from({ length: a }, (_, i) => i + 1),
    ...Array.from({ length: b }, (_, i) => church.length + i + 1),
  ];
  return all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`;
}

const commands = { check };
if (!commands[command]) {
  console.error('Use: npm run launch:check');
  process.exit(1);
}
commands[command]().catch((err) => {
  console.error(`\nIt stopped: ${err.message}\n`);
  process.exit(1);
});
