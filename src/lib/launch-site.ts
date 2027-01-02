// Safe to edit by hand
// =============================================================================
// What launch changes in the website's own files (2027-01-02)
// =============================================================================
// One rule for each change, used twice: `npm run launch:check` asks whether it is still to do, and
// `npm run launch -- --write` does it (scripts/launch.mjs). So the two can never disagree, and a
// second run finds nothing left. Pure: files come in as text and go out as text
// (launch-site.test.ts runs it on the real ones, before launch and after).
//
// The address is not a list of files. The switch reads the address the site has now from
// src/data/site.ts and changes it wherever the code holds it, so a new file is found by itself.
// =============================================================================

/** The church's own address, from launch day on. */
export const LAUNCH_DOMAIN = 'firstauburn.org';

/** Path to text, for every file the check reads. */
export type Files = Record<string, string>;

/** Folders and files that can hold the address in code. */
export const CODE_PATHS = ['src', 'public', 'brand', 'astro.config.mjs', 'wrangler.jsonc'];
// Tests use addresses of their own, public/_headers hides the review copy by name on purpose, and the
// guide for Claude goes on saying where the review copy is.
const LEFT_ALONE = (path: string) =>
  /\.test\.ts$/.test(path) || path === 'public/_headers' || path === 'CLAUDE.md';

const SITE = 'src/data/site.ts';
const NOTES = 'src/data/client-notes.ts';
const HEADERS = 'public/_headers';
const ACCOUNTS = 'src/config/accounts.ts';
const BOARD = 'src/config/board.ts';
const GUIDE = 'CLAUDE.md';

/** The address the site has now, from src/data/site.ts. */
export const currentDomain = (files: Files): string =>
  files[SITE]?.match(/^const _domain = '([^']+)';/m)?.[1] ?? '';

export const isLaunched = (files: Files): boolean => currentDomain(files) === LAUNCH_DOMAIN;

/** One change launch makes: what it is, which files hold it, and how each one reads afterwards. */
export interface LaunchChange {
  /** What is so today. */
  now: string;
  /** What launch does about it: read after "Launch" in the output and "This" in the pull request. */
  then: string;
  files: (files: Files) => string[];
  /** The file's text after launch. Unchanged text means there is nothing to do. */
  apply: (text: string, ctx: { from: string; date: string }) => string;
}

/**
 * The new address in place of the old one, except where the two already stand side by side. A list
 * that names both means both: the review copy goes on being one of our own addresses after launch
 * (src/lib/new-tab.ts). The site's own address always moves.
 */
export function moveAddress(text: string, from: string, to = LAUNCH_DOMAIN): string {
  const lines = text.split('\n');
  const besideTheNew = (i: number) => [i - 1, i, i + 1].some((n) => lines[n]?.includes(to));
  return lines
    .map((l, i) =>
      l.includes(from) && (l.startsWith('const _domain = ') || !besideTheNew(i))
        ? l.replaceAll(from, to)
        : l,
    )
    .join('\n');
}

/** The rules in public/_headers that hide the church's own address, and the note above them. */
export function unhide(text: string, domain = LAUNCH_DOMAIN): string {
  const own = new RegExp(`^https?://(www\\.)?${domain.replaceAll('.', '\\.')}/`);
  // Paragraphs: a blank line ends one. A rule never spans two.
  return text
    .split(/\n{2,}/)
    .map((part) => {
      const lines = part.split('\n');
      const keep: string[] = [];
      let dropped = false;
      for (let i = 0; i < lines.length; i++) {
        if (own.test(lines[i])) {
          const body: string[] = [];
          while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) body.push(lines[++i]);
          const rest = body.filter((l) => !/^\s+X-Robots-Tag:/i.test(l));
          if (rest.length < body.length) dropped = true;
          if (rest.length) keep.push(lines[i - body.length], ...rest);
        } else keep.push(lines[i]);
      }
      // The note that explained a rule goes with it.
      return dropped && keep.every((l) => l.startsWith('#') || !l.trim()) ? '' : keep.join('\n');
    })
    .filter((part, i, all) => part || i === all.length - 1)
    .join('\n\n')
    .replace(/\n*$/, '\n');
}

const only = (file: string) => () => [file];

export const CHANGES: LaunchChange[] = [
  {
    now: 'The website still gives its review address as its own: to Google, in shared links and in the feeds.',
    then: `puts ${LAUNCH_DOMAIN} in its place`,
    files: (files) => {
      const from = currentDomain(files);
      return !from || from === LAUNCH_DOMAIN
        ? []
        : Object.keys(files).filter((f) => !LEFT_ALONE(f) && files[f].includes(from));
    },
    apply: (text, { from }) =>
      moveAddress(text, from).replace(
        "// Pre-launch: the workers.dev address until the church's own domain is chosen.",
        "// The church's own address since launch. `npm run launch` (RUNBOOK.md) put it here.",
      ),
  },
  {
    now: 'The notes for Jacob, the example pictures and the review page are on. (Visitors do not see the notes: they open from a link.)',
    then: 'turns them off, and /review/ goes with them',
    files: only(NOTES),
    apply: (text) =>
      text.replace('export const CLIENT_NOTES_ON = true;', 'export const CLIENT_NOTES_ON = false;'),
  },
  {
    now: `${LAUNCH_DOMAIN} tells Google to stay away.`,
    then: 'takes out the two rules that say so; the review copy stays hidden',
    files: only(HEADERS),
    apply: (text) => unhide(text),
  },
  {
    now: 'The Report counts from the day the Google account was made.',
    then: 'starts it from launch day',
    files: only(BOARD),
    apply: (text, { from, date }) =>
      from === LAUNCH_DOMAIN
        ? text
        : text
            .replace(
              /( *)\/\/ START DATE\.[\s\S]*?(?=\n *firstMonth:)/,
              (_all, pad: string) =>
                `${pad}// START DATE: launch day. Google has nothing before it. studio-status keeps the same two\n` +
                `${pad}// dates in \`src/site-report-email.ts\`. Search Console has its own history: give searchClicks\n` +
                `${pad}// and searchAppearances their own date if they start earlier.`,
            )
            .replace(/firstMonth: '[^']*'/, `firstMonth: '${date.slice(0, 7)}'`)
            .replace(/since: \{ all: '[^']*' \}/, `since: { all: '${date}' }`),
  },
  {
    now: 'Church accounts, in the Studio, says Google Analytics is not set up.',
    then: 'says it is connected',
    files: only(ACCOUNTS),
    apply: (text) =>
      text.replace(/id: 'analytics',[\s\S]*?\n {2}\},/, (row) =>
        row
          .replace("base: 'not-set-up'", "base: 'connected'")
          .replace(/\n *note: 'Switched on when the website launches\.',/, ''),
      ),
  },
  {
    now: 'The guide for Claude says the site has not launched.',
    then: 'says it has',
    files: only(GUIDE),
    apply: (text, { from, date }) =>
      from === LAUNCH_DOMAIN
        ? text
        : text.replace(
            /https:\/\/firstauburn\.org is attached but stays in review mode[^;.]*?\(`[^)]*\)/,
            `https://${LAUNCH_DOMAIN} is the church's own address, launched ${date}`,
          ),
  },
];

/** Every change still to make: what it is, and the new text of each file it touches. */
export function changesLeft(files: Files, date: string) {
  const from = currentDomain(files);
  const text = { ...files };
  return CHANGES.map((c) => {
    const edited = c.files(files).filter((f) => {
      if (text[f] === undefined) return false;
      const next = c.apply(text[f], { from, date });
      const changed = next !== text[f];
      text[f] = next;
      return changed;
    });
    return { now: c.now, then: c.then, files: edited };
  })
    .filter((c) => c.files.length)
    .map((c) => ({ ...c, text: Object.fromEntries(c.files.map((f) => [f, text[f]])) }));
}

// ---- What the website needs that the command cannot do --------------------------------------

export interface SiteLine {
  name: string;
  /** stop: the launch waits. todo: worth doing. after: a job for after launch. ok: already right. */
  state: 'stop' | 'todo' | 'after' | 'ok';
  what: string;
  where: string;
  todo: string;
}

/** Repository settings on GitHub, or null when they could not be read. */
export type Variables = Record<string, string> | null;

/** Words the starter ships in the files AI assistants read about the site. */
const TEMPLATE = /example\.com|Studio Starter|Replace this description/i;

/** Does a scheduled check take the address from src/data/site.ts, so that it moves at launch? */
export const followsSite = (workflow = ''): boolean =>
  /src\/data\/site\.ts/.test(workflow) && !/vars\.SITE_URL/.test(workflow);

/** Everything else the website needs, from its files, GitHub's settings and the privacy page. */
export function siteLines(files: Files, vars: Variables, privacy: string): SiteLine[] {
  const lines: SiteLine[] = [];
  const add = (name: string, state: SiteLine['state'], what: string, where = '', todo = '') =>
    lines.push({ name, state, what, where, todo });

  const stale = ['public/llms.txt', 'public/llms-full.txt'].filter((f) =>
    TEMPLATE.test(files[f] ?? ''),
  );
  if (stale.length)
    add(
      'assistant summary',
      'stop',
      'What AI assistants read about the church is still the template, about another business.',
      stale.join(' and '),
      'Write it for the church.',
    );
  else add('assistant summary', 'ok', 'What AI assistants read is about the church');

  const ga = vars?.PUBLIC_GA_ID ?? '';
  if (!vars)
    add(
      'analytics id',
      'todo',
      "GitHub's settings could not be read, so the Google Analytics id was not checked.",
      'The repository on GitHub > Settings > Variables',
      'Sign in with "gh auth login", then run this again.',
    );
  else if (/^G-[A-Z0-9]+$/.test(ga)) {
    add('analytics id', 'ok', `Google Analytics is set up (${ga}) and counts from launch`);
    if (/Google Analytics/.test(privacy)) add('privacy', 'ok', 'The privacy page says so');
    else
      add(
        'privacy page',
        'stop',
        'Google Analytics will count visits, and the privacy page does not say so.',
        '/privacy/',
        'Add it in the Studio first: docs/agent/analytics.md, "Privacy copy".',
      );
  } else
    add(
      'analytics id',
      'todo',
      'Visits will not be counted: there is no Google Analytics id.',
      'The repository on GitHub > Settings > Variables > PUBLIC_GA_ID',
      'Put the id there (docs/agent/analytics.md, "This site").',
    );

  const watch = ['.github/workflows/uptime.yml', '.github/workflows/live-watch.yml'];
  const fixed = watch.filter((f) => !followsSite(files[f]));
  if (fixed.length)
    add(
      'watch-dog',
      'todo',
      'The hourly and daily checks would go on watching the review copy.',
      fixed.join(' and '),
      'Let them read the address from src/data/site.ts.',
    );
  else add('watch-dog', 'ok', 'The hourly and daily checks follow the address by themselves');

  if (vars && vars.PUBLIC_BOARD_REPORT !== 'true')
    add(
      'report',
      'after',
      'The Report in the Studio is off until Google has counted its first visits.',
      'The repository on GitHub > Settings > Variables > PUBLIC_BOARD_REPORT',
      'The morning after launch, turn it on: docs/agent/analytics.md, "The Report".',
    );
  return lines;
}
