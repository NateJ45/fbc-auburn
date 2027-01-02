// What two pages tell a visitor while nothing is posted there (2027-01-02, before launch).
//   1. News and notes said "The first journal entries are on their way."
//   2. Sermons said "Messages will appear here once the church's video channel is connected."
//   3. Sermons also said "Sermons will be posted here after each Sunday."
// All three were the template's words. The first two read as a website that is not finished, and the
// third is a promise nobody made. Visitors would meet them once the samples come down. The new words
// are true on any day, say where to look instead, and promise nothing.
//
// The Sermons words name a time and two places, so the script stops unless Church facts says the
// same. Each change checks the words it expects first, and skips if someone has since edited them.
//
// Dry by default. Production needs --apply AND NCS_PRODUCTION_WRITE=yes (.claude/rules/data-scripts.md):
//   node scripts/content/empty-words.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/empty-words.mjs <backup-folder> --apply
// Both pages are written to <backup-folder>/empty-words-before.json first. Keep that folder outside
// the repo.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done } from '../lib/sanity-lib.mjs';

const WORDS = [
  {
    id: 'journalPage',
    key: 'jn-ledger',
    field: 'emptyText',
    was: 'The first journal entries are on their way.',
    now: 'Nothing is posted here right now. Events shows what is on this week, and the Sunday bulletin has a page of its own. Both are in the menu.',
  },
  {
    id: 'sermonsPage',
    key: 'sm-cinema',
    field: 'fallback',
    was: "Messages will appear here once the church's video channel is connected.",
    now: 'No sermon is posted here right now. Sunday worship is live at 11:00 am, on Facebook and TikTok.',
  },
  {
    id: 'sermonsPage',
    key: 'sm-shelf',
    field: 'emptyText',
    was: 'Sermons will be posted here after each Sunday.',
    now: 'The next one is on Sunday at 11:00 am, here at the church and live online.',
  },
];
const ids = [...new Set(WORDS.map((w) => w.id))];

const dir = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!dir) {
  console.error('Pass a backup folder (outside the repo).');
  process.exit(1);
}

const facts = await client.getDocument('siteSettings');
const worship = facts?.serviceTimes?.find((t) => t.day === 'sunday' && t.label === 'Worship');
const places = (facts?.socialLinks ?? []).map((l) => l.platform);
if (worship?.time !== '11:00' || !places.includes('Facebook') || !places.includes('TikTok'))
  throw new Error(
    'Church facts no longer says 11:00, Facebook and TikTok. Change the words first.',
  );

// An open draft carries the old words, and publishing it would bring them back, so it is asked too.
const docs = (
  await Promise.all(ids.flatMap((id) => [id, `drafts.${id}`]).map((id) => client.getDocument(id)))
).filter(Boolean);
writeFileSync(join(dir, 'empty-words-before.json'), JSON.stringify(docs, null, 2));
console.log(`Backed up ${docs.map((d) => d._id).join(' and ')} to ${dir}\n`);

let n = 0;
for (const doc of docs) {
  const set = {};
  for (const w of WORDS.filter((each) => doc._id.endsWith(each.id))) {
    const words = doc.pageBuilder?.find((b) => b._key === w.key)?.[w.field];
    if (words === w.was) set[`pageBuilder[_key=="${w.key}"].${w.field}`] = w.now;
    else console.log(`SKIP ${doc._id}: it now says ${JSON.stringify(words)}`);
  }
  if (!Object.keys(set).length) continue;
  n += Object.keys(set).length;
  const plan = Object.entries(set).map(([path, words]) => `\n     ${path} becomes "${words}"`);
  await apply(`${doc._id}${plan.join('')}`, () =>
    client.patch(doc._id).ifRevisionId(doc._rev).set(set).commit(),
  );
}
done(n);
