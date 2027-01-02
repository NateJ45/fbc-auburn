// The last thing `npm run build` asks (2027-01-01): does any built page hold a private note?
//
// "[Jacob: ...]", "[Placeholder: ...]" and "[Photo: ...]" are notes for the people who edit the
// site. An example sermon named by one was public for weeks, with the note as the title of the
// browser tab. src/lib/unfinished.ts cuts them out of the content as it is loaded; this is the net
// under it, for a note typed in the code or content that came in some other way. It reads every
// page, feed, calendar and sitemap a visitor or a search engine can open, and fails the build if it
// finds one, so the last good site stays up (CI and the deploy both run `npm run build`).
//
// Scripts are not read: the Studio's own help text explains the brackets to the editors.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NOTE_NAMES } from '../src/lib/unfinished.ts';

const READ = /\.(html|xml|txt|ics|json|webmanifest|md)$/i;
/** The Studio is the editors' own tool; its page holds no site words. */
const SKIP = /^(studio|pagefind)(\/|$)/;

/**
 * Notes we know about and are taking out elsewhere: page -> how many. Empty is the goal. A page
 * listed here that is clean again is named in the log, so the entry can come out.
 * @type {Record<string, number>}
 */
export const KNOWN = {
  // The check payee question in GivingBlock.astro, which another change is editing today. The
  // styleguide draws the same block.
  'give/index.html': 1,
  'styleguide/sections/index.html': 1,
};

/** Every private note in a page's source, as { file, note }. */
export function notesIn(file, source) {
  const re = new RegExp(
    `(?:\\[|&#91;|&lbrack;)(?:${NOTE_NAMES.join('|')})\\b[^\\]\\n]{0,90}`,
    'gi',
  );
  return [...source.matchAll(re)].map((m) => ({ file, note: m[0].trim() }));
}

/** What is wrong, given the notes found per page and the ones already known. */
export function problems(found, known = KNOWN) {
  const byFile = new Map();
  for (const f of found) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f.note]);
  return [...byFile].flatMap(([file, notes]) =>
    notes.length > (known[file] ?? 0) ? notes.map((n) => `${file}: ${n}`) : [],
  );
}

function* walk(dir, base = dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    const rel = relative(base, full).replaceAll('\\', '/');
    if (SKIP.test(rel)) continue;
    if (e.isDirectory()) yield* walk(full, base);
    else if (READ.test(e.name)) yield { full, rel };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dist = fileURLToPath(new URL('../dist/client', import.meta.url));
  if (!existsSync(dist)) {
    console.error('[notes] no dist/client: run the build first');
    process.exit(1);
  }
  const found = [];
  let read = 0;
  for (const { full, rel } of walk(dist)) {
    read += 1;
    found.push(...notesIn(rel, readFileSync(full, 'utf8')));
  }
  const bad = problems(found);
  if (bad.length) {
    console.error(`[notes] ${bad.length} private note(s) would be public:\n  ${bad.join('\n  ')}`);
    console.error('[notes] Take the words out, or see src/lib/unfinished.ts.');
    process.exit(1);
  }
  const stale = Object.keys(KNOWN).filter((file) => !found.some((f) => f.file === file));
  if (stale.length) console.log(`[notes] clean again, take out of KNOWN: ${stale.join(', ')}`);
  const waiting = found.length ? ` (${found.length} known and on its way out)` : '';
  console.log(`[notes] ${read} pages and feeds read, no new private note${waiting}`);
}
