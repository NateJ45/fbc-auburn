// Prayer, Contact and Plan your visit in "Letters from the porch" (2026-12-13).
//
// Nathan chose direction A of docs/design-directions/2026-12-13-inner-pages/ (with B's interactive
// moments). This puts the three new page blocks on the live pages:
//   - Prayer: the opening banner, the Form section and the "Would you rather talk" band become one
//     Prayer note (prayerNoteSection) on the same prayer form. Its "Need the pastor?" link keeps the
//     band's way to Pastoral care.
//   - Contact: the opening banner becomes the Contact porch (contactPorchSection): Pastor Jacob's
//     portrait and the three doors. The form and the cards below stay.
//   - Plan your visit: "Walk in with us" (walkSection) becomes the Sunday spine
//     (sundaySpineSection), with the same stops and words. Life Groups and Worship take their times
//     from Church facts; the church's own photos sit on three stops. The opening banner stays.
//
//
// Group 2 (2026-12-13) adds three more:
//   - Give: the opening banner becomes the giving ledger (givingLedgerSection, "Where a gift goes"),
//     in the banner's and the old "How gifts are cared for" list's own words, so that list
//     (gv-care) goes. The ways to give (gv-ways) stay below it. No amounts, ever.
//   - Watch: the opening banner, "The latest message" and "Watching live" become one cinema panel
//     (watchCinemaSection). The closing band stays.
//   - Next steps: the opening banner, "Know Jesus" and the steps rail become one path of stones
//     (stonePathSection), Know Jesus first, each stone with its "Where are you?" answer. The
//     closing band stays.
// And Prayer's verse moves to the Legacy Standard Bible, like the site's other verses.
//
// Each page document is first written whole to <backup-folder>. Dry by default.
//   node scripts/content/porch-pages.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/porch-pages.mjs <backup-folder> --apply
// Idempotent: a page already carrying its new block is skipped.
//
// `porchPages(doc)` is the change itself, with no Sanity in it, so a local build can apply it to
// the CI snapshot first (see the end of this file).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const img = (ref, alt) => ({ _type: 'image', alt, asset: { _type: 'reference', _ref: ref } });
const jacob = { _type: 'reference', _ref: 'person-jacob-wysong' };

const PRAYER_VERSE = 'casting all your anxiety on Him, because He cares about you.';

const PRAYER_NOTE = {
  _key: 'pr-note',
  _type: 'prayerNoteSection',
  eyebrow: 'We will pray with you',
  heading: 'Tell us what to pray for.',
  // The Legacy Standard Bible, like the site's other verses (2026-12-13, group 2).
  verse: PRAYER_VERSE,
  verseRef: '1 Peter 5:7',
  person: jacob,
  fromLine: 'Pastor Jacob reads every request and prays for each one. You can leave your name off.',
  form: { _type: 'reference', _ref: 'form-prayer' },
  greeting: 'Dear Pastor Jacob,',
  stepsHeading: 'What happens to your request',
  steps: [
    {
      _key: 'ps-reach',
      _type: 'prayerStep',
      title: 'It reaches Pastor Jacob',
      body: 'By email, as soon as you press send. It is never shown on the website.',
      lightsWith: 'always',
    },
    {
      _key: 'ps-pray',
      _type: 'prayerStep',
      title: 'He prays for it',
      body: 'By name, if you gave one.',
      lightsWith: 'always',
    },
    {
      _key: 'ps-share',
      _type: 'prayerStep',
      title: 'The church prays too',
      body: 'He shares it on the church’s WhatsApp prayer group.',
      lightsWith: 'tick1',
    },
    {
      _key: 'ps-call',
      _type: 'prayerStep',
      title: 'He gives you a call',
      body: 'At the number you leave on the note.',
      lightsWith: 'tick2',
    },
  ],
  link: {
    _type: 'ctaBlock',
    label: 'Need the pastor?',
    linkType: 'internal',
    internalLink: { _type: 'reference', _ref: 'page-pastoral-care' },
  },
};

const CONTACT_PORCH = {
  _key: 'ct-porch',
  _type: 'contactPorchSection',
  eyebrow: 'Reach us',
  heading: 'A real person reads every message.',
  intro:
    'Ask a question, tell us you are coming on Sunday, or just say hello. Pick whichever is easiest for you.',
  person: jacob,
  answerLine: 'Most messages get an answer within a day or two.',
};

// The walk's stops, word for word, as spine stops. `stop` keys are kept so the history reads.
const SPINE_PHOTOS = {
  stop1: img(
    'image-509ada7dbc5f4325019615dee69f8c936c69a791-1536x2048-jpg',
    'The church sign by the road, reading Auburn Baptist Church with the Sunday and Wednesday times, and the tall red cross beside it',
  ),
  stop2: img(
    'image-eef27773040776b9d5cfdce082b70b9fa856f284-682x682-jpg',
    'The red brick church with its white front porch and the ramp up to the doors',
  ),
  stop5: img(
    'image-5c121bef3022c59358f3fedbf678c133b199690d-1440x1080-jpg',
    'The front of the sanctuary: the pulpit, the communion table carved In remembrance of me, and the baptistry behind',
  ),
};
// Times: the door's words give "about 9:30" for Life Groups, so parking is 9:30; Life Groups and
// Worship follow Church facts; the door, coffee and kids stops carry no time of their own.
const SPINE_TIMES = {
  stop1: { time: '09:30' },
  'stop-groups': { service: 'sunday-school' },
  stop5: { service: 'worship' },
};

function spineFrom(walk) {
  return {
    _key: 'pyv-spine',
    _type: 'sundaySpineSection',
    heading: 'A Sunday morning at Auburn',
    intro: walk.intro,
    stops: (walk.stops ?? []).map((s) => ({
      _key: s._key,
      _type: 'spineStop',
      ...(SPINE_TIMES[s._key] ?? {}),
      title: s.title,
      ...(s.body ? { body: s.body } : {}),
      ...(SPINE_PHOTOS[s._key] ? { image: SPINE_PHOTOS[s._key] } : {}),
    })),
  };
}

// ── Group 2 ──────────────────────────────────────────────────────────────────

const GIVING_LEDGER = {
  _key: 'gv-ledger',
  _type: 'givingLedgerSection',
  eyebrow: 'Giving',
  heading: 'Give',
  intro:
    'Giving is part of worship here. Every gift supports the ministry in Auburn and the work of Southern Baptist churches around the world. Nobody is expected to give on a first visit.',
  verse:
    'Each one must do just as he has purposed in his heart, not grudgingly or under compulsion, for God loves a cheerful giver.',
  verseRef: '2 Corinthians 9:7',
  ledgerTitle: 'Where a gift goes',
  // Words only, from the page's own list. No amounts or percentages: there are no real figures.
  rows: [
    [
      'gl-auburn',
      'The ministry here in Auburn',
      'Sunday worship, the Wednesday dinner and Bible study, and the church building.',
    ],
    [
      'gl-missions',
      'Missions beyond Auburn',
      'Through the Cooperative Program, part of every gift sends missionaries, trains pastors and starts new churches.',
    ],
    ['gl-counted', 'Counted by two people', 'Every offering, every Sunday.'],
    [
      'gl-statement',
      'A statement each January',
      'For everyone who gives by check, envelope or online.',
    ],
    ['gl-budget', 'A budget the members vote on', 'Once a year.'],
  ].map(([_key, title, note]) => ({ _key, _type: 'ledgerRow', title, note })),
  footnote:
    'Giving here is worship, not a bill. Jesus noticed the widow who gave two small coins, because God looks at the heart more than the size of the gift.',
};

function cinemaFrom(hero, latest) {
  return {
    _key: 'w-cinema',
    _type: 'watchCinemaSection',
    eyebrow: hero?.eyebrow ?? 'Sundays, wherever you are',
    heading: 'Watch',
    intro:
      hero?.subhead ??
      'Worship is streamed live every Sunday, and the latest message is always here.',
    fallback:
      latest?.fallback ?? "Messages will appear here once the church's video channel is connected.",
  };
}

// Each step's answer to "Where are you?", by the rail step's key.
const WHERE = {
  'ns-baptism': 'I have trusted Jesus',
  'ns-member': 'I have been baptized',
  'ns-group': 'I want to know people here',
  'ns-serve': 'I want to help',
};
// Know Jesus, first: a short form of the page's gospel paragraph.
const KNOW_JESUS = {
  _key: 'ns-know-stone',
  _type: 'pathStone',
  icon: 'cross',
  title: 'Know Jesus',
  body: 'Jesus Christ is the Son of God. We have all sinned and fallen short of God’s perfect standard, but Jesus died on the cross to pay the price for our sins and rose again three days later. Forgiveness and eternal life are offered freely to anyone who turns from their sin and trusts in Him. Come to Him as you are.',
  linkLabel: 'Read the good news',
  linkHref: '/what-we-believe/#the-gospel',
  whereLabel: 'I am still asking questions',
};

function pathFrom(hero, rail) {
  return {
    _key: 'ns-path',
    _type: 'stonePathSection',
    eyebrow: hero?.eyebrow ?? 'After your first Sunday',
    heading: 'Next steps',
    intro:
      hero?.subhead ??
      'Wherever you are with God, there is a next step, and someone here to take it with you.',
    chooserLabel: 'Where are you?',
    stones: [
      KNOW_JESUS,
      ...(rail?.steps ?? []).map((s) => ({
        _key: s._key,
        _type: 'pathStone',
        ...(s.icon ? { icon: s.icon } : {}),
        title: s.title,
        ...(s.body ? { body: s.body } : {}),
        ...(s.linkLabel ? { linkLabel: s.linkLabel } : {}),
        ...(s.linkHref ? { linkHref: s.linkHref } : {}),
        ...(WHERE[s._key] ? { whereLabel: WHERE[s._key] } : {}),
      })),
    ],
    endHeading: rail?.endHeading ?? 'You belong here.',
  };
}

/** Replace the blocks keyed in `drop` with `next`, where the first of them was. */
function swap(blocks, drop, next) {
  const at = blocks.findIndex((b) => drop.has(b._key));
  if (at < 0) return null;
  const rest = blocks.filter((b) => !drop.has(b._key));
  rest.splice(at, 0, next);
  return rest;
}

/**
 * The new pageBuilder for one page document, or null when there is nothing to change. Pure: used
 * by the script below and by a local build against the CI snapshot.
 */
export function porchPages(doc) {
  const blocks = doc?.pageBuilder ?? [];
  if (doc._id === 'page-prayer') {
    // Already on the note (live since 2026-12-13): only its verse moves to the LSB.
    if (blocks.some((b) => b._type === 'prayerNoteSection')) {
      if (blocks.every((b) => b._type !== 'prayerNoteSection' || b.verse === PRAYER_VERSE))
        return null;
      return blocks.map((b) =>
        b._type === 'prayerNoteSection'
          ? { ...b, verse: PRAYER_VERSE, verseRef: '1 Peter 5:7' }
          : b,
      );
    }
    const drop = new Set(['pr-hero', 'pr-form', 'pr-cta']);
    const at = blocks.findIndex((b) => drop.has(b._key));
    if (at < 0) return null;
    const rest = blocks.filter((b) => !drop.has(b._key));
    rest.splice(at, 0, PRAYER_NOTE);
    return rest;
  }
  if (doc._id === 'contactPage') {
    if (blocks.some((b) => b._type === 'contactPorchSection')) return null;
    const at = blocks.findIndex((b) => b._key === 'ct-hero' && b._type === 'heroSection');
    if (at < 0) return null;
    return blocks.map((b, i) => (i === at ? CONTACT_PORCH : b));
  }
  if (doc._id === 'page-plan-your-visit') {
    if (blocks.some((b) => b._type === 'sundaySpineSection')) return null;
    const at = blocks.findIndex((b) => b._key === 'pyv-walk' && b._type === 'walkSection');
    if (at < 0) return null;
    return blocks.map((b, i) => (i === at ? spineFrom(b) : b));
  }
  if (doc._id === 'page-give') {
    if (blocks.some((b) => b._type === 'givingLedgerSection')) return null;
    if (!blocks.some((b) => b._key === 'gv-hero' && b._type === 'heroSection')) return null;
    return swap(blocks, new Set(['gv-hero', 'gv-care']), GIVING_LEDGER);
  }
  if (doc._id === 'page-watch') {
    if (blocks.some((b) => b._type === 'watchCinemaSection')) return null;
    const hero = blocks.find((b) => b._key === 'w-hero' && b._type === 'heroSection');
    const latest = blocks.find((b) => b._key === 'w-latest' && b._type === 'watchSection');
    if (!hero && !latest) return null;
    return swap(blocks, new Set(['w-hero', 'w-latest', 'w-live']), cinemaFrom(hero, latest));
  }
  if (doc._id === 'page-next-steps') {
    if (blocks.some((b) => b._type === 'stonePathSection')) return null;
    const hero = blocks.find((b) => b._key === 'ns-hero' && b._type === 'heroSection');
    const rail = blocks.find((b) => b._key === 'ns-steps' && b._type === 'stepsRailSection');
    if (!rail) return null;
    return swap(blocks, new Set(['ns-hero', 'ns-know', 'ns-steps']), pathFrom(hero, rail));
  }
  return null;
}

export const PORCH_IDS = [
  'page-prayer',
  'contactPage',
  'page-plan-your-visit',
  'page-give',
  'page-watch',
  'page-next-steps',
];

async function main() {
  const dir = process.argv[2];
  if (!dir || dir.startsWith('--')) {
    console.error('Usage: node scripts/content/porch-pages.mjs <backup-folder> [--apply]');
    process.exit(1);
  }
  const { client, apply, done } = await import('../lib/sanity-lib.mjs');
  mkdirSync(dir, { recursive: true });
  let n = 0;
  for (const id of PORCH_IDS) {
    const doc = await client.getDocument(id);
    if (!doc) {
      console.error(`No ${id} document found: skipped.`);
      continue;
    }
    writeFileSync(join(dir, `${id}.json`), JSON.stringify(doc, null, 2));
    const next = porchPages(doc);
    if (!next) {
      console.log(`${id}: already in place, or its old sections were moved: nothing to do.`);
      continue;
    }
    n++;
    const before = (doc.pageBuilder ?? []).map((b) => b._key).join(', ');
    const after = next.map((b) => b._key).join(', ');
    console.log(`${id}:\n  before: ${before}\n  after:  ${after}`);
    await apply(`${id} in Letters from the porch`, () =>
      client.patch(id).set({ pageBuilder: next }).commit(),
    );
  }
  done(n);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
