// Plan your visit in the Auburn classic order (2026-12-02, PR 3 of the classic rollout; spec in
// docs/design-directions/2026-12-02-auburn-classic/README.md, "Carry forward").
//
// Dry by default. Production needs --apply AND NCS_PRODUCTION_WRITE=yes (.claude/rules/data-scripts.md):
//   node scripts/content/pyv-classic.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/pyv-classic.mjs <backup-folder> --apply
// The page and homePage are written to <backup-folder> first. Keep that folder outside the repo.
//
// What it does, reusing the blocks the page already has:
//   - the opening banner takes the porch photo (title beside it, the arch style) and two buttons:
//     "Tell us you're coming" (#coming) and "See your first Sunday" (#walk). Its Sunday times band
//     (showTimes) stays: that is the classic page's times band.
//   - adds the Plan your Sunday planner (plannerSection, key pyv-planner). Its rows are COPIED from
//     Home's planner at run time, so the two say the same thing; the nursery row stays the
//     [Jacob: ...] ask it is on Home. Its photo is Home's too (the sanctuary). Its button goes to
//     #coming.
//   - adds "Tell us you're coming" (rsvpSection, key pyv-rsvp) in place of the closing band
//     (pyv-cta), which only linked to the Contact page. No start time: replies never close.
//   - takes the photo break (pyv-break, "Wear whatever you like.") off: the walk's intro says it.
//   - puts the rest in the classic order: walk, planner, kids, by age, worship, find us, getting in,
//     questions, tell us you're coming.
//   - the walk's parking stop: "(to be confirmed)" becomes a [Jacob: ...] ask, and the kids stop
//     says "below" now that Your kids follows it.
//   - Home's planner button "Let the pastor know" goes to /plan-your-visit/#coming (was /contact/).
// The named anchors (plan, find, coming) are in src/lib/church-anchors.ts; #walk is the walk
// section's own id.
// Re-running is safe: a block already there keeps its words, and the order is set again.

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done } from '../lib/sanity-lib.mjs';

const dir = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!dir) {
  console.error('Pass a backup folder (outside the repo).');
  process.exit(1);
}

const PAGE = 'page-plan-your-visit';
const page = await client.getDocument(PAGE);
const home = await client.getDocument('homePage');
if (!page || !home) throw new Error('Missing the Plan your visit page or homePage.');
for (const id of [PAGE, 'homePage']) {
  if (await client.getDocument(`drafts.${id}`)) {
    throw new Error(`${id} has an unpublished draft; publish or discard it in the Studio first.`);
  }
}
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
writeFileSync(join(dir, `pyv-before-classic-${stamp}.json`), JSON.stringify(page, null, 2));
writeFileSync(join(dir, `home-before-pyv-classic-${stamp}.json`), JSON.stringify(home, null, 2));
console.log(`Backed up ${PAGE} and homePage to ${dir}`);

const COMING = '/plan-your-visit/#coming';
const link = (label, url) => ({ _type: 'ctaBlock', linkType: 'external', externalUrl: url, label });

const byKey = new Map(page.pageBuilder.map((b) => [b._key, b]));
const homePlanner = home.pageBuilder.find((b) => b._key === 'home-planner');
if (!homePlanner?.rows?.length) throw new Error('Home has no planner rows to copy.');

// The porch: the building with its white front porch and the ramp up from the lot.
const PORCH = {
  _type: 'image',
  asset: {
    _type: 'reference',
    _ref: 'image-eef27773040776b9d5cfdce082b70b9fa856f284-682x682-jpg',
  },
  alt: 'The red brick church with its white front porch and the ramp up to the doors',
};

const hero = byKey.get('pyv-hero');
if (!hero) throw new Error('The page has no pyv-hero.');
const nextHero = {
  ...hero,
  heroStyle: 'arch',
  showTimes: true,
  backgroundImage: hero.backgroundImage?.asset ? hero.backgroundImage : PORCH,
  primaryCta: hero.primaryCta ?? link('Tell us you’re coming', COMING),
  secondaryCta: hero.secondaryCta ?? link('See your first Sunday', '/plan-your-visit/#walk'),
};

const planner = {
  _type: 'plannerSection',
  _key: 'pyv-planner',
  eyebrow: 'Plan it for your family',
  heading: 'Who’s coming with you?',
  intro:
    'Choose who is coming, and we will lay out your morning, so you know where everyone goes and when.',
  image: homePlanner.image,
  rows: homePlanner.rows.map((r) => ({ ...r })),
  button: link('Let the pastor know', COMING),
};

const rsvp = {
  _type: 'rsvpSection',
  _key: 'pyv-rsvp',
  heading: 'Tell us you’re coming',
  intro: 'We will look out for you at the door and save you a seat. Or ask anything at all.',
  eventName: 'Your first Sunday at Auburn',
  maxParty: 12,
  waitlist: false,
  questions: [
    {
      _type: 'formQuestion',
      _key: 'q-sunday',
      label: 'Which Sunday?',
      kind: 'select',
      options: ['This Sunday', 'Next Sunday', 'Not sure yet'],
      required: false,
    },
    {
      _type: 'formQuestion',
      _key: 'q-note',
      label: 'Anything we should know? (ages of kids, a question)',
      kind: 'textarea',
      required: false,
    },
  ],
  confirmationNote:
    'Come to the white front porch, up the ramp from the parking lot. Someone will meet you at the door.',
};

// The walk: two stops brought in line with the new order and the marker rule.
const walk = byKey.get('pyv-walk');
if (!walk) throw new Error('The page has no pyv-walk.');
const stops = walk.stops.map((s) => {
  if (s._key === 'stop1' && s.body.includes('(to be confirmed)')) {
    return {
      ...s,
      body: 'Turn in from Hamilton-Scipio Road and park in the lot. [Jacob: are the spaces nearest the front doors kept for guests?]',
    };
  }
  if (s._key === 'stop4' && s.body.includes('above.')) {
    return { ...s, body: s.body.replace('under Your kids, above.', 'under Your kids, below.') };
  }
  return s;
});

const ORDER = [
  'pyv-hero',
  'pyv-walk',
  'pyv-planner',
  'pyv-kids',
  'pyv-kids-ages',
  'pyv-worship',
  'pyv-map',
  'pyv-here',
  'pyv-faq',
  'pyv-rsvp',
];
const RETIRED = new Set(['pyv-break', 'pyv-cta']);

const blocks = new Map(byKey);
blocks.set('pyv-hero', nextHero);
blocks.set('pyv-walk', { ...walk, stops });
if (!blocks.has('pyv-planner')) blocks.set('pyv-planner', planner);
// A planner already there keeps its words; its photo follows Home's (without one the card sits
// alone on the left at desktop widths).
else if (blocks.get('pyv-planner').image?.asset?._ref !== homePlanner.image?.asset?._ref) {
  blocks.set('pyv-planner', { ...blocks.get('pyv-planner'), image: homePlanner.image });
  console.log("pyv-planner: photo set to Home's planner photo");
}
if (!blocks.has('pyv-rsvp')) blocks.set('pyv-rsvp', rsvp);
for (const k of ORDER) if (!blocks.has(k)) throw new Error(`The page has no ${k}; read it first.`);
const unplaced = [...byKey.keys()].filter((k) => !ORDER.includes(k) && !RETIRED.has(k));
if (unplaced.length) throw new Error(`Blocks this script does not place: ${unplaced.join(', ')}`);

const next = ORDER.map((k) => blocks.get(k));
console.log('\nPlan your visit, in the classic order:');
for (const b of next) {
  const mark = byKey.has(b._key) ? ' ' : '+';
  console.log(
    `  ${mark} ${b._key.padEnd(16)} ${b._type.padEnd(20)} ${b.heading ?? b.headline ?? ''}`,
  );
}
for (const k of RETIRED) if (byKey.has(k)) console.log(`  - ${k} (off the page; in the backup)`);

const homeButton = homePlanner.button?.externalUrl;
const homeNext = home.pageBuilder.map((b) =>
  b._key === 'home-planner'
    ? {
        ...b,
        button: { ...(b.button ?? link('Let the pastor know', COMING)), externalUrl: COMING },
      }
    : b,
);
console.log(`\nHome's planner button: ${homeButton} -> ${COMING}`);

await apply('set the Plan your visit page builder to the classic order', async () => {
  await client.patch(PAGE).set({ pageBuilder: next }).commit();
});
await apply('point Home’s planner button at #coming', async () => {
  await client.patch('homePage').set({ pageBuilder: homeNext }).commit();
});
done(2);
