// UX upgrade PR E (2026-12-06): Leadership as people cards, and a Plan your visit link on About.
//
//   1. Leadership: two `person` documents (the pastor and the preacher the page already names) and
//      a People block ("Meet the people who serve", people picked by hand) straight under the
//      page head. Only facts the page already states are used: no photo, no email, no invented
//      detail, so each card shows the monogram until Jacob sends photos. The deacons the page
//      still waits to introduce are NOT added (they need their own yes first).
//   2. About: the first section ("Who we are") gets a button under its words: "Plan your visit",
//      an outline button to /plan-your-visit/ (the page's closing band keeps its own).
//
// Creates only what is missing and never overwrites: a person that exists is left alone, the
// People block goes in only if the page has none, and the button only if the section has none.
// The two page documents are written whole to <backup-folder> first (outside the repo).
//
// Dry by default. Production needs --apply AND NCS_PRODUCTION_WRITE=yes (.claude/rules/data-scripts.md):
//   node scripts/content/ux-people-about.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/ux-people-about.mjs <backup-folder> --apply

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done, ref, APPLY } from '../lib/sanity-lib.mjs';

const dir = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!dir) {
  console.error('Pass a backup folder (outside the repo).');
  process.exit(1);
}

const PEOPLE = [
  {
    _id: 'person-jacob-wysong',
    _type: 'person',
    name: 'Jacob Wysong',
    role: 'Senior pastor',
    bio: 'Preaches through the Bible passage by passage, and would be glad to meet you.',
    showEmail: false,
    order: 1,
  },
  {
    _id: 'person-richard-rhodus',
    _type: 'person',
    name: 'Dr. Richard Rhodus',
    role: 'Known here as Pastor Rick',
    bio: 'Often preaches and leads the Wednesday night Bible study.',
    showEmail: false,
    order: 2,
  },
];

let n = 0;

// ---- Backups: the two pages, whole, before anything is written.
const leadership = await client.getDocument('page-leadership');
const about = await client.getDocument('aboutPage');
if (!leadership || !about) {
  console.error('page-leadership or aboutPage not found.');
  process.exit(1);
}
if (APPLY) {
  writeFileSync(
    join(dir, 'page-leadership-before-ux-pr-e.json'),
    JSON.stringify(leadership, null, 2),
  );
  writeFileSync(join(dir, 'aboutPage-before-ux-pr-e.json'), JSON.stringify(about, null, 2));
  console.log(`Backed up both pages to ${dir}`);
}

// ---- 1. The people.
for (const person of PEOPLE) {
  const existing = await client.getDocument(person._id);
  if (existing) {
    console.log(`SKIP ${person._id}: already there.`);
    continue;
  }
  n++;
  await apply(`create ${person._id} (${person.name}, ${person.role})`, () =>
    client.createIfNotExists(person),
  );
}

// ---- 2. The People block on Leadership.
const hasPeople = (leadership.pageBuilder ?? []).some((b) => b._type === 'peopleSection');
if (hasPeople) {
  console.log('SKIP Leadership: it already has a People block.');
} else {
  n++;
  await apply(
    'page-leadership: add People block "Meet the people who serve" after the page head',
    () =>
      client
        .patch('page-leadership')
        .insert('after', 'pageBuilder[_key=="lead-hero"]', [
          {
            _key: 'lead-people',
            _type: 'peopleSection',
            heading: 'Meet the people who serve',
            mode: 'hand',
            people: PEOPLE.map((p, i) => ({ _key: `lp${i + 1}`, ...ref(p._id) })),
            showBios: true,
          },
        ])
        .commit(),
  );
}

// ---- 3. The Plan your visit button on About's first section.
const story = (about.pageBuilder ?? []).find((b) => b._key === 'about-story');
if (!story) console.log('SKIP About: no about-story section.');
else if (story.cta?.label) console.log('SKIP About: the first section already has a button.');
else {
  n++;
  await apply('aboutPage about-story: add the outline button "Plan your visit"', () =>
    client
      .patch('aboutPage')
      .set({
        'pageBuilder[_key=="about-story"].cta': {
          _type: 'ctaBlock',
          label: 'Plan your visit',
          linkType: 'internal',
          internalLink: ref('page-plan-your-visit'),
        },
      })
      .commit(),
  );
}

done(n);
