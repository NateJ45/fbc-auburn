// Home in the Auburn classic order (2026-12-02, PR 2 of the classic rollout; spec in
// docs/design-directions/2026-12-02-auburn-classic/README.md, "Carry forward").
//
// Dry by default. Production needs --apply AND NCS_PRODUCTION_WRITE=yes (.claude/rules/data-scripts.md):
//   node scripts/content/home-classic.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/home-classic.mjs <backup-folder> --apply
// homePage is written to <backup-folder> first. Keep that folder outside the repo.
//
// What it does, reusing every block Home already has:
//   - adds the Plan your Sunday planner (plannerSection, key home-planner) where the "Your first
//     Sunday" steps were. Its words are the steps' own (Pastor Jacob's facts already on the page);
//     the one unconfirmed fact, the nursery, stays a [Jacob: ...] marker, never invented. The photo
//     is the sanctuary (the old Worship step's picture), until the photo Sunday.
//   - takes the "Your first Sunday" steps rail (home-first-sunday) off Home: the planner says the
//     same thing for the visitor's own family. It is in the backup.
//   - adds "Coming up" (eventsSection, key home-events): the next three dates from the church
//     calendar, as on /events/.
//   - puts the rest in the classic order: hero, This week, planner, a place to belong, kids, the
//     good news, events, last Sunday, the pastor, other ways in. A place to belong comes before the
//     kids block on purpose: HomeBoard draws Home's FIRST Image + text block as the Who we are
//     mosaic, so the kids block must not lead (docs/agent/changelog.md, 2026-11-20).
// Re-running is safe: a block already there is left as it is, and the order is set again.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done } from '../lib/sanity-lib.mjs';

const dir = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!dir) {
  console.error('Pass a backup folder (outside the repo).');
  process.exit(1);
}

const home = await client.getDocument('homePage');
if (!home) throw new Error('Missing homePage.');
const draft = await client.getDocument('drafts.homePage');
if (draft) {
  throw new Error('homePage has an unpublished draft; publish or discard it in the Studio first.');
}
// Timestamped, so a re-run (or a dry run after the write) never overwrites the first backup.
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
writeFileSync(join(dir, `home-before-classic-${stamp}.json`), JSON.stringify(home, null, 2));
console.log(`Backed up homePage to ${dir}`);

const byKey = new Map(home.pageBuilder.map((b) => [b._key, b]));
// The planner's photo: the sanctuary (pulpit, table and baptistry), the picture the old "Your first
// Sunday" Worship step used, until the photo Sunday brings one of people. Not the A place to belong
// photo (the food pantry tables), which read oddly beside a Sunday morning.
const SANCTUARY = {
  _type: 'image',
  asset: {
    _type: 'reference',
    _ref: 'image-5c121bef3022c59358f3fedbf678c133b199690d-1440x1080-jpg',
  },
  alt: 'The front of the sanctuary: the pulpit, the communion table and the baptistry behind',
};

const row = (key, startTime, title, note, who = 'everyone') => ({
  _type: 'plannerRow',
  _key: key,
  startTime,
  title,
  ...(note ? { note } : {}),
  who,
});

const planner = {
  _type: 'plannerSection',
  _key: 'home-planner',
  eyebrow: 'Plan your visit',
  heading: 'Your first Sunday, planned in a minute',
  intro: 'Choose who is coming, and we will show you where to go and when.',
  image: SANCTUARY,
  rows: [
    row(
      'pl-door',
      '09:30',
      'Come to the front door',
      'Someone will meet you at the door and point you to the coffee in the fellowship hall.',
    ),
    row(
      'pl-school',
      '09:45',
      'Sunday School',
      'Small classes by age, adults included. Optional on a first visit: plenty of people come just for worship.',
    ),
    row(
      'pl-nursery',
      '09:45',
      'A room for little ones',
      '[Jacob: nursery ages, where the room is and how sign-in works]',
      'baby',
    ),
    row(
      'pl-kids',
      '09:45',
      'Kids’ Sunday School',
      'A class for every age, before worship.',
      'kids',
    ),
    row(
      'pl-teen',
      '09:45',
      'Sunday School for teens',
      'With others their age, before worship.',
      'teen',
    ),
    row(
      'pl-worship',
      '11:00',
      'Worship',
      'About an hour. We sing, pray and open the Bible together.',
    ),
    row(
      'pl-kids-worship',
      '11:00',
      'Kids stay with you',
      'Children are welcome in worship, and nobody minds a little noise.',
      'kids',
    ),
    row(
      'pl-hello',
      '12:00',
      'Stay and say hello',
      'We would love to meet you. Questions are always welcome.',
    ),
  ],
  button: {
    _type: 'ctaBlock',
    linkType: 'external',
    externalUrl: '/contact/',
    label: 'Let the pastor know',
  },
};

const events = {
  _type: 'eventsSection',
  _key: 'home-events',
  heading: 'Coming up',
  count: 3,
  emptyText:
    'Nothing special is on the calendar just now, so Sunday morning or Wednesday evening is the best time to meet everyone.',
  showSubscribe: false,
};

const ORDER = [
  'home-hero',
  'home-week',
  'home-planner',
  'home-belong',
  'home-kids',
  'home-gospel',
  'home-events',
  'home-watch',
  'home-pastor',
  'home-other-ways',
];
const RETIRED = new Set(['home-first-sunday']);

const blocks = new Map(byKey);
if (!blocks.has('home-planner')) blocks.set('home-planner', planner);
// A planner already there keeps its words; only the photo is brought in line (2026-12-02).
else if (blocks.get('home-planner').image?.asset?._ref !== SANCTUARY.asset._ref) {
  blocks.set('home-planner', { ...blocks.get('home-planner'), image: SANCTUARY });
  console.log('home-planner: photo set to the sanctuary');
}
if (!blocks.has('home-events')) blocks.set('home-events', events);
for (const k of ORDER)
  if (!blocks.has(k)) throw new Error(`Home has no ${k}; read the document first.`);
const unplaced = [...byKey.keys()].filter((k) => !ORDER.includes(k) && !RETIRED.has(k));
if (unplaced.length) throw new Error(`Blocks this script does not place: ${unplaced.join(', ')}`);

const next = ORDER.map((k) => blocks.get(k));
console.log('\nHome, in the classic order:');
for (const b of next) {
  const isNew = !byKey.has(b._key);
  console.log(
    `  ${isNew ? '+' : ' '} ${b._key.padEnd(18)} ${b._type.padEnd(20)} ${b.heading ?? ''}`,
  );
}
for (const k of RETIRED) if (byKey.has(k)) console.log(`  - ${k} (off Home; in the backup)`);

await apply('set homePage pageBuilder to the classic order', async () => {
  await client.patch('homePage').set({ pageBuilder: next }).commit();
});
done(1);
