// Safe to edit by hand
// =============================================================================
// launch.mjs - launch day for firstauburn.org, in three commands (2027-01-02)
// =============================================================================
//   npm run launch:check                       what stands between today and launch. Writes nothing.
//   npm run launch                             what launching would change. Writes nothing.
//   npm run launch -- --write                  makes every change on a new branch and opens the pull request
//   npm run launch -- --write --accept "x"     launch although "x" is still open; the pull request says so
//   npm run launch -- --rehearse --write       the same on a copy: accepts everything, draft, "do not merge"
//   npm run launch:verify -- <address>         after the deploy: is it really open, and is it all there?
//
// Who does what on the day: RUNBOOK.md, "Launch day". The rules are in src/lib/launch-church.ts (the
// church's list), launch-site.ts (the website's, and the changes) and launch-verify.ts, each tested.
// This file only reads, prints and runs git.
//
// The check reads the code in this folder, the published content (the public dataset, no key) and
// GitHub's settings (through gh). Nothing here writes to Sanity, Cloudflare or GitHub's settings.
// =============================================================================
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { REVIEW } from '../src/data/review.ts';
import { churchLines, churchOk, plural } from '../src/lib/launch-church.ts';
import { countPhotos, photosOn } from '../src/lib/launch-pictures.ts';
import {
  CODE_PATHS,
  LAUNCH_DOMAIN,
  changesLeft,
  isLaunched,
  siteLines,
} from '../src/lib/launch-site.ts';
import {
  feedProblems,
  feedsOf,
  pageProblems,
  robotsProblems,
  sayOnce,
  shareImage,
  sitemapProblems,
} from '../src/lib/launch-verify.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [command = 'check', ...args] = process.argv.slice(2);
const has = (name) => args.includes(name);
const valuesOf = (name) => args.flatMap((a, i) => (a === name && args[i + 1] ? [args[i + 1]] : []));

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
/** The same for a list of places, each on a line of its own. */
const wrapLines = (s, first) =>
  s
    .split('\n')
    .map((line, i) => wrap(line, i ? ' '.repeat(first.length) : first))
    .join('\n');
const heading = (s) => say(`\n${bold(s.toUpperCase())}`);
const group = (s) => say(`\n  ${bold(s)}\n`);

// ---- Reading ------------------------------------------------------------------

const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8' }).trim();
const quietly = (fn, otherwise) => {
  try {
    return fn();
  } catch {
    return otherwise;
  }
};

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
    "pictures": *[_type in ["sanity.imageAsset", "sanity.fileAsset"]]{_id, originalFilename, source}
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

/** The page list (sitemap) of a copy of the website: every address in it, and the pages' paths. */
async function readSitemap(base) {
  const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  const maps = locs((await get(`${base}/sitemap-index.xml`)).body);
  const files = await Promise.all(maps.map((u) => get(base + new URL(u).pathname)));
  const listed = files.flatMap((f) => locs(f.body));
  return {
    addresses: [...maps, ...listed],
    paths: [...new Set(listed.map((u) => new URL(u).pathname))],
  };
}

/** Every page opened, six at a time, each handed to `see`. */
async function openEach(base, paths, see) {
  const queue = [...paths];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let p = queue.shift(); p; p = queue.shift()) see(p, await get(base + p));
    }),
  );
}

/** Every page on the website as it is now, or a line that says which did not open. */
async function readPages() {
  const own = `https://${LAUNCH_DOMAIN}`;
  const { paths } = await readSitemap(own);
  const html = new Map();
  await openEach(own, paths, (path, r) => r.status === 200 && html.set(path, r.body));
  const shut = paths.filter((p) => !html.has(p));
  const lines =
    paths.length && !shut.length
      ? []
      : [
          {
            name: 'pages',
            state: 'stop',
            what: 'The pictures could not all be counted.',
            where: shut.length
              ? `These pages did not open: ${shut.join(', ')}`
              : `The page list did not open: ${own}/sitemap-index.xml`,
            todo: 'Open the address in a browser. If it opens, run this again.',
          },
        ];
  return { html: paths.filter((p) => html.has(p)).map((p) => [p, html.get(p)]), lines };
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
  const [{ docs, pictures }, pages, address, vars, behind] = await Promise.all([
    readContent(),
    readPages(),
    addressLines(),
    readVariables(),
    behindMain(),
  ]);
  const photos = pages.html.map(([path, html]) => ({ path, photos: photosOn(html, pictures) }));
  const church = churchLines(docs, pictures, REVIEW.questions.length, photos);
  const privacy = JSON.stringify(docs.filter((d) => d._type === 'privacyPage'));
  const site = [...siteLines(files, vars, privacy), ...pages.lines, ...address.lines];
  const stops = [...church.filter((l) => l.stops), ...site.filter((l) => l.state === 'stop')];
  return {
    files,
    church,
    churchFine: churchOk(docs, pictures, church),
    counted: countPhotos(photos),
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
    say(wrapLines(l.where, '      Where  '));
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
  const { files, church, churchFine, counted, site, stops, behind, hidden } = await readAll();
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
  if (counted.standIns)
    say(
      `${counted.standIns} of the ${counted.all} pictures on the site ${counted.standIns === 1 ? 'is still a stand-in' : 'are still stand-ins'}.`,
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
    say(
      `Next: settle ${stops.length === 1 ? 'number' : 'numbers'} ${numbersOf(church, site)}, then follow "Launch day" in RUNBOOK.md.`,
    );
  else say('Next: Pastor Jacob\'s yes, then "Launch day" in RUNBOOK.md.');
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

// ---- npm run launch -----------------------------------------------------------

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

function pullRequestText(date, left, accepted, rehearsal) {
  return [
    rehearsal
      ? 'A rehearsal of launch day. **Do not merge.** It is closed once its checks have run.'
      : `Opens https://${LAUNCH_DOMAIN} to everybody, and to Google, on ${inWords(date)}.`,
    '',
    '## What changes',
    '',
    ...left.map((c) => `- ${c.now} This ${c.then}. (${c.files.map((f) => `\`${f}\``).join(', ')})`),
    '',
    ...(accepted.length
      ? [
          `## Still open, and accepted${rehearsal ? ' for the rehearsal' : ' by Nathan'}`,
          '',
          ...accepted.flatMap((l) => {
            const places = l.where.split('\n');
            return places.length === 1
              ? [`- **${l.name}**: ${l.what} ${l.where}`]
              : [`- **${l.name}**: ${l.what}`, ...places.map((p) => `  - ${p}`)];
          }),
          '',
        ]
      : []),
    '## If something is wrong',
    '',
    'Press Revert on this pull request and merge what that makes. When it has deployed, the website is',
    'as it was before: the same pages, in review, hidden from Google. Until then visitors see the',
    'launched site, never an error.',
    '',
    `After the deploy: \`npm run launch:verify -- https://${LAUNCH_DOMAIN}\``,
  ].join('\n');
}

async function launch() {
  const write = has('--write');
  const rehearsal = has('--rehearse');
  const date = valuesOf('--date')[0] ?? today();
  const accept = valuesOf('--accept');
  const { files, stops } = await readAll();

  if (!changesLeft(files, date).length) {
    say('\nAlready launched: there is nothing left to change.\n');
    return;
  }
  // A rehearsal is never merged, so nothing in it can reach a visitor.
  const accepted = stops.filter(
    (s) => rehearsal || (!s.firm && accept.some((a) => same(a, s.name))),
  );
  const open = stops.filter((s) => !accepted.includes(s));
  const may = [...accepted, ...open].filter((s) => !s.firm);

  say(
    `\n${bold(write && !open.length ? 'Launching' : 'What launching would change. Nothing has been written')}\n`,
  );
  for (const c of changesLeft(files, date)) {
    say(wrap(c.now, '   -  '));
    say(wrap(`Launch ${c.then}: ${c.files.join(', ')}`, '      '));
  }
  for (const a of accept)
    if (!stops.some((s) => same(s.name, a)))
      say(
        `\n${wrap(`Nothing that stops the launch is called "${a}", so there is nothing to accept there.`)}`,
      );
  if (open.length) {
    say(`\n${bold(`Not yet: ${plural(open.length, 'thing stops', 'things stop')} the launch.`)}\n`);
    for (const s of open) say(wrap(s.what, '   -  '));
    say(
      `\n${wrap(`To settle ${open.length === 1 ? 'it' : 'them'}: npm run launch:check says how.`)}`,
    );
    for (const s of open.filter((s) => s.firm))
      say(wrap(`"${s.name}" has to be settled. It cannot be accepted as it is.`));
    if (may.length) {
      say(wrap(`To launch with ${may.length === stops.length ? 'them' : 'the rest'} as they are:`));
      say(`  npm run launch -- --write ${may.map((s) => `--accept "${s.name}"`).join(' ')}`);
    }
    say();
    if (write) process.exitCode = 1;
    return;
  }
  if (!write) {
    say('\nTo do it: npm run launch -- --write\n');
    return;
  }
  if (git('status', '--porcelain', '--untracked-files=no')) {
    say(
      `\n${wrap('This folder has changes that are not committed, so nothing was written. Commit them first.')}\n`,
    );
    process.exitCode = 1;
    return;
  }

  // The real one starts from what is live. A rehearsal starts from the copy it is run in.
  await run('git', ['-C', ROOT, 'fetch', '--quiet', 'origin', 'main']);
  const before = git('branch', '--show-current');
  const start = git('rev-parse', 'HEAD');
  // A second try on the same day gets a name of its own: launch-2027-03-01-2.
  const first = `${rehearsal ? 'launch-rehearsal' : 'launch'}-${date}`;
  const there = new Set(
    [git('branch', '--list', `${first}*`), git('ls-remote', '--heads', 'origin', `${first}*`)]
      .join('\n')
      .match(/[\w-]+$/gm),
  );
  let branch = first;
  for (let n = 2; there.has(branch); n++) branch = `${first}-${n}`;
  git('switch', '--quiet', '--no-track', '-c', branch, rehearsal ? 'HEAD' : 'origin/main');
  const left = changesLeft(readFiles(), date);
  const changed = new Map(left.flatMap((c) => Object.entries(c.text)));
  for (const [f, text] of changed) {
    const crlf = readFileSync(resolve(ROOT, f), 'utf8').includes('\r\n');
    writeFileSync(resolve(ROOT, f), crlf ? text.replaceAll('\n', '\r\n') : text);
  }
  git('add', '--', ...changed.keys());
  const title = rehearsal ? 'Rehearsal, do not merge' : `Launch ${LAUNCH_DOMAIN}`;
  git('commit', '--quiet', '-m', title, ...valuesOf('--trailer').flatMap((v) => ['--trailer', v]));
  say(`\nCommitted ${plural(changed.size, 'file')} on a new branch, ${branch}.`);

  const body = pullRequestText(date, left, accepted, rehearsal);
  if (has('--no-push')) {
    say(
      `Not sent to GitHub (--no-push), and this folder is still on it. The pull request would say:\n\n${body}\n`,
    );
    return;
  }
  git('push', '--quiet', '-u', 'origin', branch);
  const { stdout } = await run(
    'gh',
    [
      'pr',
      'create',
      '--base',
      'main',
      '--head',
      branch,
      '--title',
      title,
      '--body',
      body,
      ...(rehearsal ? ['--draft'] : []),
    ],
    { cwd: ROOT },
  );
  // Leave the folder as it was found.
  if (before) git('switch', '--quiet', before);
  else git('switch', '--quiet', '--detach', start);
  say(`Opened ${stdout.trim()}`);
  say(
    rehearsal
      ? 'Wait for its checks, then close it. Never merge it.\n'
      : 'When its checks are green, merge it. The website updates itself a few minutes later.\n',
  );
}

// ---- npm run launch:verify ----------------------------------------------------

async function verify() {
  const given = args.find((a) => !a.startsWith('--')) ?? `https://${LAUNCH_DOMAIN}`;
  const base = new URL(given.includes('://') ? given : `https://${given}`).origin;
  const real = base === `https://${LAUNCH_DOMAIN}`;
  let wrong = 0;
  const good = (s) => say(wrap(s, '  ok     '));
  const bad = (s) => {
    wrong += 1;
    say(bold(wrap(s, '  WRONG  ')));
  };
  const skip = (s) => say(wrap(s, '  --     '));
  const result = (problems, fine) => (problems.length ? problems.forEach(bad) : good(fine));

  say(`\n${bold(`Is ${base} launched?`)}\n`);
  if (!real) say(wrap(`A copy, so the pages should call themselves https://${LAUNCH_DOMAIN}.\n`));

  const robots = await get(`${base}/robots.txt`);
  result(
    robots.status === 200
      ? robotsProblems(robots.body, LAUNCH_DOMAIN)
      : ['robots.txt does not open'],
    'robots.txt lets Google in and points to the page list.',
  );

  const { addresses, paths } = await readSitemap(base);
  result(
    sitemapProblems(addresses, LAUNCH_DOMAIN),
    `The page list (sitemap) names ${paths.length} pages, all at https://${LAUNCH_DOMAIN}.`,
  );

  const images = new Set();
  // What AI assistants read has no link on a page. The rest is found from the pages themselves.
  const feeds = new Set(['/llms.txt', '/llms-full.txt']);
  const sick = [];
  await openEach(base, paths, (path, r) => {
    const robots = r.headers.get('x-robots-tag') ?? '';
    const answer = { path, status: r.status, robots, html: r.body };
    for (const problem of pageProblems(answer, LAUNCH_DOMAIN)) sick.push({ path, problem });
    if (shareImage(r.body)) images.add(shareImage(r.body));
    for (const f of feedsOf(r.body)) feeds.add(f);
  });
  if (paths.length)
    result(
      sayOnce(sick),
      `All ${paths.length} pages open, give ${LAUNCH_DOMAIN} as their address to Google and to a shared link, are open to Google, and hold no note, no box and nothing made up.`,
    );
  const unfed = await Promise.all(
    [...feeds].sort().map(async (path) => {
      const r = await get(base + path);
      const found = feedProblems({ path, status: r.status, html: r.body }, LAUNCH_DOMAIN);
      return found.map((problem) => ({ path, problem }));
    }),
  );
  result(
    sayOnce(unfed.flat(), 'files'),
    `The news feed, the calendars and what AI assistants read name ${LAUNCH_DOMAIN} too (${feeds.size} files).`,
  );

  // Somebody hears the address in church and types what they heard (src/lib/typed-address.ts, which
  // finds the page in the page list above).
  const page = paths.find((p) => /^\/[a-z]+(-[a-z]+)+\/$/.test(p));
  if (page) {
    const word = (w) => w[0].toUpperCase() + w.slice(1);
    const typed = `${base}/${page.replaceAll('/', '').split('-').map(word).join('')}`;
    const end = await endOf(typed);
    result(
      end.url === base + page && end.status === 200
        ? []
        : [`${typed} should open ${page}. It ends at ${end.url} (${end.status}).`],
      `An address typed the way it was said finds its page: ${typed} opens ${page}`,
    );
  }

  const pictures = await Promise.all(
    [...images].map(async (u) => {
      const at = new URL(u);
      const r = await get(at.host === LAUNCH_DOMAIN ? base + at.pathname : u);
      const fine = r.status === 200 && /^image\//.test(r.headers.get('content-type') ?? '');
      return fine ? '' : `The picture shown when a link is texted does not load: ${u}`;
    }),
  );
  result(
    pictures.filter(Boolean),
    `The pictures shown when a link is texted load (${images.size}).`,
  );

  const gone = await get(`${base}/review/`);
  result(
    gone.status === 404 ? [] : [`/review/ still answers ${gone.status}.`],
    'The review page is gone.',
  );

  // Sent empty on purpose: the form says what is missing and stops there, so nothing is stored or
  // sent (the checks come before both in src/pages/api/contact.ts and form.ts).
  for (const [name, path, body] of [
    ['Contact', '/api/contact/', {}],
    ['Prayer', '/api/form/', { formId: 'form-prayer' }],
  ]) {
    const r = await get(base + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const asks = quietly(() => Object.keys(JSON.parse(r.body).errors ?? {}).length > 0, false);
    if (r.status === 422 && asks)
      good(`The ${name} form answers. Sent empty, it says what is missing and keeps nothing.`);
    else if (r.status === 503 && !real)
      skip(`The ${name} form needs mail to be set up, so it was not checked on this copy.`);
    else bad(`The ${name} form does not answer as it should (${r.status || 'no answer'}).`);
  }
  const ready = await get(`${base}/api/form/`);
  if (quietly(() => JSON.parse(ready.body).ready, false) === true)
    good('Messages have an inbox to go to.');
  else if (real) bad('The website cannot send mail, so the forms tell people to call instead.');
  else skip('Mail is not set up on a copy, so sending was not checked.');

  if (real) {
    const own = `https://${LAUNCH_DOMAIN}/`;
    for (const u of [`https://www.${LAUNCH_DOMAIN}/`, `http://${LAUNCH_DOMAIN}/`]) {
      const end = await endOf(u);
      result(
        end.url === own && end.status === 200 ? [] : [`${u} ends at ${end.url} (${end.status}).`],
        `${u} ends at ${own}`,
      );
    }
    const copy = await get('https://fbc-auburn.nathanjnixon86.workers.dev/');
    result(
      /noindex/i.test(copy.headers.get('x-robots-tag') ?? '')
        ? []
        : ['The review copy is open to Google.'],
      'The review copy is still hidden from Google.',
    );
  } else
    skip(`www, plain http and the review copy can only be checked at https://${LAUNCH_DOMAIN}.`);

  say();
  // Right after the merge the old copy is still up for a few minutes, and nothing is wrong with it.
  const old = (u) => new URL(u).host !== LAUNCH_DOMAIN;
  if (real && addresses.length && addresses.every(old)) {
    say(bold('It is not launched yet: it still calls itself by its review address.'));
    say(
      wrap(
        'If the launch pull request is merged, wait until its Deploy run on GitHub is green, then run this again.',
      ),
    );
    say();
    process.exitCode = 1;
    return;
  }
  say(
    wrong
      ? bold(
          wrap(
            `${plural(wrong, 'thing is', 'things are')} wrong. To go back: RUNBOOK.md, "Launch day", "If something is wrong".`,
          ),
        )
      : bold(real ? 'It is launched.' : 'This copy is ready to launch.'),
  );
  if (!wrong && real) say('Next, tell Google: RUNBOOK.md, "Launch day", step 7.');
  say();
  if (wrong) process.exitCode = 1;
}

const commands = { check, launch, verify };
if (!commands[command]) {
  console.error('Use: npm run launch:check, npm run launch, or npm run launch:verify -- <address>');
  process.exit(1);
}
commands[command]().catch((err) => {
  console.error(`\nIt stopped: ${err.message}\n`);
  process.exit(1);
});
