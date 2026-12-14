// The "Letters from the porch" page openers (2026-12-13): Prayer, Contact, Plan your visit, then
// groups 2 and 3.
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
// Group 3 (2026-12-13) adds four page openers, each in the page's own words:
//   - Leadership: the opening banner, "Meet the people who serve" and Pastor Jacob's story become
//     one letter (leaderLetterSection): his story as the letter, signed, its TikTok line as the P.S.,
//     then the same eight people as faces that open their notes. The rest of the page stays.
//   - Pastoral care: the opening banner, "How to reach him" and "When life happens" become the care
//     chooser (careChooserSection): the reach lines in the night card (the number comes from Church
//     facts), the five cards as the "What has happened?" answers, word for word. The contact card and
//     "Or write it down" stay.
//   - Events: the opening banner and "Coming up" become the noticeboard (noticeboardSection): the
//     same events from Events in the Studio, six weeks ahead, with "Coming up"'s empty line and its
//     calendar buttons. "Every week" and the closing band stay.
//   - Bulletin: the opening banner and the bulletin section become the folded bulletin
//     (bulletinFoldSection). No order of service lines yet: none have been given to us.
//
// Group 4 (2026-12-13) adds seven more, each in the page's own words:
//   - About: the opening banner and "Our history" become the band of years (yearsBandSection): the
//     banner's photo, the same seven years, and the history's closing paragraphs under them.
//   - What we believe: the opening banner and "The gospel, first" become the reading column
//     (gospelColumnSection), keyed wwb-open so #the-gospel still lands on it.
//   - Ministries: the opening banner becomes tabs by stage (stageTabsSection), one tab per Find
//     your place group, each ministry linking down to its card. Find your place stays.
//   - Sermons: the opening banner and the watch band become the cinema panel (watchCinemaSection,
//     Watch is archived), and "Every sermon" becomes the sermon shelf (sermonShelfSection).
//   - News and notes: the opening banner and the posts become the notes ledger
//     (notesLedgerSection), the newsletter switch kept.
//   - Christmas: the opening banner and "Christmas week" become the Christmas cards
//     (christmasCardsSection): the schedule's two services typed, the share cards' three photos on
//     the cards. The candlelight time waits on Jacob, so it is left off.
//   - Plan your visit: the opening banner becomes the widening photo (wideningHeroSection).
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

/** Leadership: the banner, the people and Pastor Jacob's story, as one letter. */
function letterFrom(hero, people, pastor) {
  const paras = (pastor?.body ?? [])
    .filter((b) => b._type === 'block' && !(b.markDefs ?? []).length)
    .map((b) => (b.children ?? []).map((c) => c.text ?? '').join(''))
    .filter(Boolean);
  const cta = pastor?.cta;
  return {
    _key: 'lead-letter',
    _type: 'leaderLetterSection',
    eyebrow: hero?.eyebrow ?? 'The people who serve',
    heading: hero?.headline ?? 'Leadership',
    person: jacob,
    letter: paras.join('\n\n'),
    postscript: 'I also post short videos on',
    psLinkLabel: 'TikTok',
    psLinkHref: 'https://www.tiktok.com/@auburn.pastor',
    ...(cta?.label ? { askLabel: cta.label } : {}),
    ...(cta?.externalUrl ? { askHref: cta.externalUrl } : {}),
    peopleHeading: people?.heading ?? 'Meet the people who serve',
    people: (people?.people ?? []).map((r) => ({ _key: r._key, _type: 'reference', _ref: r._ref })),
  };
}

// Pastoral care: the five cards' own words; the row labels say what has happened, in the
// visitor's voice.
const CARE_LABELS = {
  'pc-visit': 'Someone is in the hospital',
  'pc-communion': 'I cannot get to church',
  'pc-funeral': 'Someone has died',
  'pc-wedding': 'We are getting married',
  'pc-help': 'I need a hand',
};

function careFrom(hero, care) {
  return {
    _key: 'pc-chooser',
    _type: 'careChooserSection',
    eyebrow: hero?.eyebrow ?? 'Pastoral care',
    heading: hero?.headline ?? 'Need the pastor?',
    intro: [hero?.subhead, care?.intro].filter(Boolean).join(' '),
    nightHeading: 'If it is the middle of the night',
    nightBody:
      'If it cannot wait, call or text Pastor Jacob’s own number and say it is urgent. That is the number to use at night and on weekends too. There are no office hours.',
    chooserLabel: 'What has happened?',
    answers: (care?.cards ?? []).map((c) => ({
      _key: c._key,
      _type: 'careAnswer',
      label: CARE_LABELS[c._key] ?? c.title,
      title: c.title,
      body: c.body,
    })),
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

// ── Group 4 ──────────────────────────────────────────────────────────────────────────────────

/** The ids Find your place gives its cards (src/lib/gatherings.ts fypIds), first of a name wins. */
const fypSlug = (t) =>
  String(t ?? '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'group';
function stagesFrom(fyp) {
  const seen = new Map();
  const take = (base) => {
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };
  const kept = (fyp?.groups ?? []).filter((g) => g.title && g.cards?.length);
  return kept.map((g) => {
    take(fypSlug(g.title));
    return {
      _key: `st-${g._key}`,
      _type: 'stageTab',
      label: g.title,
      ...(g.line ? { line: g.line } : {}),
      links: g.cards.map((c) => ({
        _key: `sl-${c._key}`,
        _type: 'stageLink',
        label: c.title,
        href: `/ministries/#${take(`fyp-${fypSlug(c.title)}`)}`,
      })),
    };
  });
}

/** A typed Christmas service from a schedule item; a `[Jacob: ...]` ask never comes along. */
const askFree = (s) =>
  String(s ?? '')
    .replace(/\[Jacob:[^\]]*\]\s*/g, '')
    .trim();

/** The group 4 page openers, by page id; each returns the new pageBuilder or null. */
const GROUP4 = {
  aboutPage(blocks) {
    if (blocks.some((b) => b._type === 'yearsBandSection')) return null;
    const hero = blocks.find((b) => b._key === 'about-hero' && b._type === 'heroSection');
    const history = blocks.find((b) => b._key === 'about-history' && b._type === 'timelineSection');
    if (!hero || !history) return null;
    return swap(blocks, new Set(['about-hero', 'about-history']), {
      _key: 'about-years',
      _type: 'yearsBandSection',
      eyebrow: hero.eyebrow,
      heading: hero.headline,
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      ...(hero.backgroundImage ? { image: hero.backgroundImage } : {}),
      years: (history.entries ?? []).map((e) => ({
        _key: e._key,
        _type: 'yearMark',
        year: e.year,
        title: e.title,
        ...(e.text ? { text: e.text } : {}),
      })),
      ...(history.after ? { closing: history.after } : {}),
    });
  },
  'page-what-we-believe'(blocks) {
    if (blocks.some((b) => b._type === 'gospelColumnSection')) return null;
    const hero = blocks.find((b) => b._key === 'wwb-hero' && b._type === 'heroSection');
    const short = blocks.find((b) => b._key === 'wwb-short' && b._type === 'quoteSection');
    if (!hero || !short) return null;
    // Keyed wwb-open so its heading keeps the /what-we-believe/#the-gospel anchor (church-anchors).
    return swap(blocks, new Set(['wwb-hero', 'wwb-short']), {
      _key: 'wwb-open',
      _type: 'gospelColumnSection',
      eyebrow: hero.eyebrow,
      heading: hero.headline,
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      ...(hero.icon ? { icon: hero.icon } : {}),
      ...(short.heading ? { columnHeading: short.heading } : {}),
      ...(short.highlight ? { highlight: short.highlight } : {}),
      ...(short.quote ? { quote: short.quote } : {}),
      ...(short.attribution ? { attribution: short.attribution } : {}),
    });
  },
  'page-ministries'(blocks) {
    if (blocks.some((b) => b._type === 'stageTabsSection')) return null;
    const hero = blocks.find((b) => b._key === 'min-hero' && b._type === 'heroSection');
    const fyp = blocks.find((b) => b._type === 'findYourPlaceSection');
    if (!hero || !fyp) return null;
    // Find your place stays below: each tab's ministries link down to their cards in it.
    return swap(blocks, new Set(['min-hero']), {
      _key: 'min-stages',
      _type: 'stageTabsSection',
      eyebrow: hero.eyebrow,
      heading: hero.headline,
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      ...(hero.icon ? { icon: hero.icon } : {}),
      stages: stagesFrom(fyp),
    });
  },
  sermonsPage(blocks) {
    if (blocks.some((b) => b._type === 'sermonShelfSection')) return null;
    const hero = blocks.find((b) => b._key === 'sm-hero' && b._type === 'heroSection');
    const watch = blocks.find((b) => b._key === 'sermons-watch' && b._type === 'watchSection');
    const archive = blocks.find((b) => b._key === 'sm-archive');
    if (!hero || !archive) return null;
    // Watch is archived (/watch 301s here), so the page opens on the cinema panel in the hero's
    // words, then the shelf takes the old archive's place.
    const opened = swap(blocks, new Set(['sm-hero', 'sermons-watch']), {
      _key: 'sm-cinema',
      _type: 'watchCinemaSection',
      eyebrow: hero.eyebrow,
      heading: hero.headline,
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      ...(watch?.fallback ? { fallback: watch.fallback } : {}),
    });
    return swap(opened, new Set(['sm-archive']), {
      _key: 'sm-shelf',
      _type: 'sermonShelfSection',
      heading: archive.heading ?? 'Every sermon',
      listHeading: 'Earlier sermons',
      emptyText: 'Sermons will be posted here after each Sunday.',
    });
  },
  journalPage(blocks) {
    if (blocks.some((b) => b._type === 'notesLedgerSection')) return null;
    const hero = blocks.find((b) => b._key === 'jn-hero' && b._type === 'heroSection');
    const posts = blocks.find((b) => b._key === 'jn-posts' && b._type === 'journalPostsSection');
    if (!hero || !posts) return null;
    return swap(blocks, new Set(['jn-hero', 'jn-posts']), {
      _key: 'jn-ledger',
      _type: 'notesLedgerSection',
      eyebrow: hero.eyebrow,
      heading: hero.headline,
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      olderHeading: 'Earlier notes',
      emptyText: 'The first journal entries are on their way.',
      showNewsletter: posts.showNewsletter !== false,
    });
  },
  'e598cb8a-3b05-47a1-8f63-e453a25ea0ca'(blocks) {
    if (blocks.some((b) => b._type === 'christmasCardsSection')) return null;
    const hero = blocks.find((b) => b._key === 'khp1r6fp3h' && b._type === 'heroSection');
    const week = blocks.find((b) => b._key === '4238c32d2621' && b._type === 'scheduleSection');
    if (!hero || !week) return null;
    const photos = blocks.find((b) => b._key === '9a659f80248e' && b._type === 'photoCardsSection');
    // The schedule's two days, dated 2026. The candlelight time is still waiting on Jacob, so it
    // comes without one (Events' own Christmas Eve service, when published, brings its time).
    const DATES = { '47f328f55e4d': '2026-12-20', '17ba567ce7e3': '2026-12-24' };
    const UNCONFIRMED = /\[Jacob:[^\]]*time/i;
    const services = (week.days ?? []).flatMap((d) =>
      DATES[d._key]
        ? (d.items ?? []).map((it) => ({
            _key: `xs-${it._key}`,
            _type: 'christmasService',
            title: it.title,
            date: DATES[d._key],
            ...(it.startTime && !UNCONFIRMED.test(it.note ?? '') ? { time: it.startTime } : {}),
            ...(askFree(it.note) ? { note: askFree(it.note) } : {}),
          }))
        : [],
    );
    return swap(blocks, new Set(['khp1r6fp3h', '4238c32d2621']), {
      _key: 'xmas-cards',
      _type: 'christmasCardsSection',
      eyebrow: hero.eyebrow,
      heading: hero.headline,
      ...(hero.headingAccent ? { headingAccent: hero.headingAccent } : {}),
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      ...(hero.backgroundImage ? { image: hero.backgroundImage } : {}),
      ...(hero.primaryCta ? { primaryCta: hero.primaryCta } : {}),
      ...(week.heading ? { servicesHeading: week.heading } : {}),
      ...(week.intro ? { servicesIntro: week.intro } : {}),
      services,
      images: (photos?.cards ?? [])
        .filter((c) => c.image?.asset)
        .map((c, i) => ({ ...c.image, _key: `xi-${i}` })),
    });
  },
};

/** Plan your visit's hero becomes the widening photo (group 4), in the hero's own words. */
function wideningFrom(hero) {
  return {
    _key: 'pyv-widen',
    _type: 'wideningHeroSection',
    eyebrow: hero.eyebrow,
    heading: hero.headline,
    ...(hero.subhead ? { intro: hero.subhead } : {}),
    ...(hero.backgroundImage ? { image: hero.backgroundImage } : {}),
    ...(hero.primaryCta ? { primaryCta: hero.primaryCta } : {}),
    ...(hero.secondaryCta ? { secondaryCta: hero.secondaryCta } : {}),
    showTimes: hero.showTimes !== false,
  };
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
    // Group 1 put the spine in; group 4 swaps the opening banner for the widening photo.
    let next = blocks;
    if (!next.some((b) => b._type === 'sundaySpineSection')) {
      const at = next.findIndex((b) => b._key === 'pyv-walk' && b._type === 'walkSection');
      if (at >= 0) next = next.map((b, i) => (i === at ? spineFrom(b) : b));
    }
    if (!next.some((b) => b._type === 'wideningHeroSection')) {
      const hero = next.find((b) => b._key === 'pyv-hero' && b._type === 'heroSection');
      if (hero) next = swap(next, new Set(['pyv-hero']), wideningFrom(hero));
    }
    return next === blocks ? null : next;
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
  if (doc._id === 'page-leadership') {
    if (blocks.some((b) => b._type === 'leaderLetterSection')) return null;
    const hero = blocks.find((b) => b._key === 'lead-hero' && b._type === 'heroSection');
    const people = blocks.find((b) => b._key === 'lead-people' && b._type === 'peopleSection');
    const pastor = blocks.find((b) => b._key === 'lead-pastor' && b._type === 'imageTextSection');
    if (!pastor) return null;
    return swap(
      blocks,
      new Set(['lead-hero', 'lead-people', 'lead-pastor']),
      letterFrom(hero, people, pastor),
    );
  }
  if (doc._id === 'page-pastoral-care') {
    if (blocks.some((b) => b._type === 'careChooserSection')) return null;
    const hero = blocks.find((b) => b._key === 'pc-hero' && b._type === 'heroSection');
    const care = blocks.find((b) => b._key === 'pc-care' && b._type === 'iconCardsSection');
    if (!care) return null;
    return swap(blocks, new Set(['pc-hero', 'pc-reach', 'pc-care']), careFrom(hero, care));
  }
  if (doc._id === 'page-events') {
    if (blocks.some((b) => b._type === 'noticeboardSection')) return null;
    const hero = blocks.find((b) => b._key === 'ev-hero' && b._type === 'heroSection');
    if (!hero) return null;
    const coming = blocks.find((b) => b._type === 'eventsSection');
    return swap(blocks, new Set(['ev-hero', 'ev-coming']), {
      _key: 'ev-board',
      _type: 'noticeboardSection',
      eyebrow: hero.eyebrow ?? 'What is on',
      heading: hero.headline ?? 'Events',
      ...(hero.subhead ? { intro: hero.subhead } : {}),
      ...(coming?.emptyText ? { emptyText: coming.emptyText } : {}),
    });
  }
  if (doc._id === 'page-bulletin') {
    if (blocks.some((b) => b._type === 'bulletinFoldSection')) return null;
    const hero = blocks.find((b) => b._key === 'bl-hero' && b._type === 'heroSection');
    const old = blocks.find((b) => b._key === 'bl-bulletin' && b._type === 'bulletinSection');
    if (!hero && !old) return null;
    return swap(blocks, new Set(['bl-hero', 'bl-bulletin']), {
      _key: 'bl-fold',
      _type: 'bulletinFoldSection',
      eyebrow: hero?.eyebrow ?? 'Sunday bulletin',
      heading: (hero?.headline ?? 'This week’s bulletin').replace(/'/g, '’'),
      ...(hero?.subhead ? { intro: hero.subhead.replace(/'/g, '’') } : {}),
      orderHeading: 'Order of service',
      ...(old?.postedWhen ? { postedWhen: old.postedWhen } : {}),
      earlierHeading: old?.earlierHeading ?? 'Earlier bulletins',
    });
  }
  if (GROUP4[doc._id]) return GROUP4[doc._id](blocks);
  return null;
}

export const PORCH_IDS = [
  'page-prayer',
  'contactPage',
  'page-plan-your-visit',
  'page-give',
  'page-watch',
  'page-next-steps',
  'page-leadership',
  'page-pastoral-care',
  'page-events',
  'page-bulletin',
  'aboutPage',
  'page-what-we-believe',
  'page-ministries',
  'sermonsPage',
  'journalPage',
  'e598cb8a-3b05-47a1-8f63-e453a25ea0ca',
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
