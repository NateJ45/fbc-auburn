// Pastor Jacob's questionnaire answers, the follow-up (2026-12-12): what the first pass left out.
//
// An audit of his answers against the live site found seven answered only in part. This fills
// them in from his own words:
//   - 1.4  The Wednesday dinner is provided by Matthew 25 Ministries (Ministries, Events).
//   - 1.9  Sunday worship streams at 11:00 on Facebook and on TikTok, Sunday mornings only.
//   - 2.1  Who comes: mostly couples near or at retirement, and a room of kids on Wednesday nights.
//          Written warmly and without the head count, since he was shy about the numbers.
//   - 2.13 His common questions: affiliation, preaching style, the men's and women's studies,
//          and salvation by grace alone through faith alone in Christ alone (three new FAQ items,
//          one rewritten; all three go on Plan your visit, the site's one general questions block).
//   - 4.7  A prayer request is read aloud only in certain circumstances (Prayer, Privacy).
//   - 5.1  Kids are 0 to 10, youth 6 to 17 (the Ministries cards).
// Service length (2.4) needed nothing: he gave the sermon length (40 minutes), and "about an
// hour" from 11:00 already agrees with the planner's 12:00 "Stay and say hello".
//
// Every touched document is first written whole to <backup-folder>. Dry by default.
//   node scripts/content/jacob-answers-gaps.mjs <backup-folder>
//   NCS_PRODUCTION_WRITE=yes node scripts/content/jacob-answers-gaps.mjs <backup-folder> --apply
// Idempotent: a field already holding the new value is skipped, and new FAQ items are created
// only if missing.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done, APPLY } from '../lib/sanity-lib.mjs';

const dir = process.argv[2];
if (!dir || dir.startsWith('--')) {
  console.error('Usage: node scripts/content/jacob-answers-gaps.mjs <backup-folder> [--apply]');
  process.exit(1);
}

const K = (k) => `[_key=="${k}"]`;
const PB = (k) => `pageBuilder${K(k)}`;
const FB = 'https://www.facebook.com/FirstAuburnHamilton';
const TT = 'https://www.tiktok.com/@auburn.pastor';

// A paragraph from strings and [text, href] pairs, with stable keys under a prefix.
const para = (prefix, ...parts) => {
  const markDefs = [];
  const children = parts.map((part, i) => {
    if (typeof part === 'string')
      return { _type: 'span', _key: `${prefix}-s${i}`, text: part, marks: [] };
    const [text, href] = part;
    const mk = `${prefix}-l${i}`;
    markDefs.push({ _type: 'link', _key: mk, href });
    return { _type: 'span', _key: `${prefix}-s${i}`, text, marks: [mk] };
  });
  return { _type: 'block', _key: prefix, style: 'normal', markDefs, children };
};

const READ_ALOUD = ' A request is read aloud in church only in certain circumstances.';

// Field sets per document.
const SETS = {
  'page-ministries': {
    [`${PB('min-fyp')}.groups${K('g-adults')}.cards${K('a-bible')}.body`]:
      'On Wednesday nights, a free dinner at 6:00, provided by Matthew 25 Ministries, and then Bible study at 6:30 while the kids have their own. Men’s and women’s Bible studies meet on alternating weeks.',
    [`${PB('min-fyp')}.groups${K('g-kids')}.cards${K('k-kids')}.forWho`]: 'Children, ages 0 to 10',
    [`${PB('min-fyp')}.groups${K('g-kids')}.cards${K('k-youth')}.forWho`]: 'Youth, ages 6 to 17',
  },
  'page-events': {
    [`${PB('ev-week')}.intro`]:
      'Life Groups and worship on Sunday, and on Wednesday evening a free dinner, provided by Matthew 25 Ministries, and Bible study, every week of the year.',
  },
  'faq-watch-online': {
    answer: [
      para(
        'jg-watch',
        'Yes. Sunday worship is streamed live at 11:00 on the ',
        ['church’s Facebook page', FB],
        ' and on ',
        ['Pastor Jacob’s TikTok', TT],
        '. For now only Sunday mornings are streamed, not Life Groups or Wednesday nights.',
      ),
    ],
  },
  'faq-what-kind': {
    answer: [
      para(
        'jg-kind',
        'A Southern Baptist church in Ross Township where everyone is family and loves the Lord. We belong to the Southern Baptist Convention through the Cincinnati Church Collective, and you can read what we believe on the ',
        ['What we believe', '/what-we-believe/'],
        ' page.',
      ),
    ],
  },
  'form-prayer': {
    intro:
      'Tell us what to pray for, in as few or as many words as you like. Your request goes to Pastor Jacob, and he will pray for you. Tick the box below if you would like the church family to pray too: he will share it on the church’s WhatsApp prayer group.' +
      READ_ALOUD,
  },
};

// Blocks inserted after an existing block (skipped if the new block's key is already there).
const INSERTS = {
  aboutPage: [
    [
      `${PB('about-sunday')}.body${K('ap42')}`,
      para(
        'jg-who',
        'We are a small church family, mostly couples near or at retirement, with a busy room of kids on Wednesday nights. Small means you will be known by name from your first Sunday.',
      ),
    ],
  ],
};

// A sentence appended to a span (skipped if it is already there).
const APPEND = {
  aboutPage: {
    [`${PB('about-sunday')}.body${K('ap42')}.children[0].text`]: [
      'it is live on our Facebook page.',
      'it is live on our Facebook page and on Pastor Jacob’s TikTok.',
    ],
  },
  privacyPage: {
    [`body${K('pv-prayer')}.children${K('ap82')}.text`]: [null, READ_ALOUD],
    [`${PB('pv-policy')}.body${K('pv-prayer')}.children${K('ap82')}.text`]: [null, READ_ALOUD],
  },
};

// New FAQ items: [id, category, order, question, answer blocks].
const NEW_FAQS = [
  [
    'faq-preaching',
    'faqcat-first-sunday',
    2.5,
    'What is the preaching like?',
    [
      para(
        'jg-preach',
        'Pastor Jacob preaches expository sermons: he works through a book of the Bible verse by verse, so you hear what each passage says and what it means for the week ahead. A sermon runs about 40 minutes.',
      ),
    ],
  ],
  [
    'faq-saved',
    'faqcat-church',
    1.5,
    'How can I be saved?',
    [
      para('jg-saved1', 'By grace alone, through faith alone, in Christ alone.'),
      para(
        'jg-saved2',
        'We have all sinned and fallen short of God’s perfect standard, but Jesus willingly died on the cross to pay the price for our sins and rose again three days later. Because of what He did, forgiveness and eternal life are offered freely to anyone who turns from their sin and places their faith in Him. You don’t have to clean up your life before coming to Jesus.',
      ),
      para(
        'jg-saved3',
        'If you would like to talk about it, Pastor Jacob would love to. There is more on the ',
        ['What we believe', '/what-we-believe/'],
        ' page.',
      ),
    ],
  ],
  [
    'faq-mens-womens',
    'faqcat-church',
    4.5,
    'Are there Bible studies for men and for women?',
    [
      para(
        'jg-mw',
        'Yes. The men’s and women’s Bible studies meet every other week, taking turns. Ask Pastor Jacob when the next one is.',
      ),
    ],
  ],
];

// The new questions Plan your visit should ask, after "What kind of church is this?".
const PYV_FAQ = ['faq-preaching', 'faq-saved', 'faq-mens-womens'];

// ---------------------------------------------------------------------------------------------
const get = (obj, path) => {
  // Enough of a path walker for `a.b[_key=="x"].c[0].d`.
  const re = /([^.[\]]+)|\[_key=="([^"]+)"\]|\[(\d+)\]/g;
  let cur = obj;
  for (const m of path.matchAll(re)) {
    if (cur == null) return undefined;
    if (m[1]) cur = cur[m[1]];
    else if (m[2]) cur = Array.isArray(cur) ? cur.find((x) => x?._key === m[2]) : undefined;
    else cur = Array.isArray(cur) ? cur[Number(m[3])] : undefined;
  }
  return cur;
};
// Sanity hands fields back in its own order, so compare with sorted object keys.
const canon = (v) =>
  Array.isArray(v)
    ? v.map(canon)
    : v && typeof v === 'object'
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, canon(v[k])]),
        )
      : v;
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

mkdirSync(dir, { recursive: true });
let n = 0;
// New FAQ items first: Plan your visit references them.
for (const [id, cat, order, question, answer] of NEW_FAQS) {
  const exists = await client.getDocument(id);
  if (exists) continue;
  console.log(`+ new faqItem ${id}: ${question}`);
  n++;
  await apply(`create ${id}`, () =>
    client.createIfNotExists({
      _id: id,
      _type: 'faqItem',
      question,
      answer,
      categoryRef: { _type: 'reference', _ref: cat },
      displayOrder: order,
    }),
  );
}

const ids = [
  ...new Set([
    ...Object.keys(SETS),
    ...Object.keys(INSERTS),
    ...Object.keys(APPEND),
    'page-plan-your-visit',
  ]),
];
for (const id of ids) {
  const doc = await client.getDocument(id);
  if (!doc) {
    console.error(`MISSING document ${id}`);
    process.exit(1);
  }
  writeFileSync(join(dir, `${id}.json`), JSON.stringify(doc, null, 2));
  const tx = client.transaction();
  let changes = 0;
  const sets = {};
  for (const [path, value] of Object.entries(SETS[id] ?? {})) {
    const old = get(doc, path);
    if (old === undefined) {
      console.error(`MISSING path ${id} :: ${path}`);
      process.exit(1);
    }
    if (same(old, value)) continue;
    console.log(`~ ${id} :: ${path}\n    was: ${String(JSON.stringify(old)).slice(0, 140)}`);
    sets[path] = value;
  }
  for (const [path, [from, extra]] of Object.entries(APPEND[id] ?? {})) {
    const old = get(doc, path);
    if (typeof old !== 'string') {
      console.error(`MISSING text ${id} :: ${path}`);
      process.exit(1);
    }
    if (old.includes(extra.trim()) || (from && old.includes(from.replace(/\.$/, '') + ' and on')))
      continue;
    const next = from ? old.replace(from, extra) : old + extra;
    if (next === old) {
      console.error(`ANCHOR not found ${id} :: ${path}: ${from}`);
      process.exit(1);
    }
    console.log(`~ ${id} :: ${path} (sentence)`);
    sets[path] = next;
  }
  if (Object.keys(sets).length) {
    tx.patch(client.patch(id).set(sets));
    changes++;
  }
  for (const [path, block] of INSERTS[id] ?? []) {
    if (JSON.stringify(doc).includes(`"_key":"${block._key}"`)) continue;
    console.log(`+ ${id} :: after ${path}: ${block._key}`);
    tx.patch(client.patch(id).insert('after', path, [block]));
    changes++;
  }
  if (id === 'page-plan-your-visit') {
    const items = get(doc, `${PB('pyv-faq')}.items`) ?? [];
    const want = PYV_FAQ.filter((f) => !items.some((i) => i._ref === f));
    // Insert after the last of ours already there, else after "What kind of church is this?".
    const after =
      [...PYV_FAQ].reverse().find((x) => items.some((i) => i._ref === x)) ?? 'faq-what-kind';
    if (want.length) {
      console.log(`+ ${id} :: pyv-faq items after ${after}: ${want.join(', ')}`);
      tx.patch(
        client.patch(id).insert(
          'after',
          `${PB('pyv-faq')}.items${K(after)}`,
          want.map((f) => ({ _type: 'reference', _key: f, _ref: f })),
        ),
      );
      changes++;
    }
  }
  if (changes) {
    n++;
    await apply(`patch ${id}`, () => tx.commit());
  }
}

if (!APPLY) console.log(`Backups written to ${dir}`);
done(n);
