// Safe to edit by hand
// About's "Our history" moves from seven paragraphs of rich text into the History timeline block
// (content-led design, 2026-12-12). Every sentence is Pastor Jacob's, copied from the published
// section itself and split by year; nothing is retyped. Titles are the approved mockup's.
//
//   node scripts/content/about-history-timeline.mjs            dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/content/about-history-timeline.mjs --apply
import { client, apply, done } from '../lib/sanity-lib.mjs';

const KEY = 'about-history';
const doc = await client.getDocument('aboutPage');
const section = doc?.pageBuilder?.find((s) => s._key === KEY);
if (!section) throw new Error(`aboutPage has no ${KEY} section`);
if (section._type === 'timelineSection') {
  console.log('The history is already a timeline. Nothing to do.');
  process.exit(0);
}
if (await client.getDocument('drafts.aboutPage')) {
  throw new Error('About has an unpublished draft. Publish or discard it in the Studio first.');
}

const paragraphs = (section.body ?? []).map((b) => (b.children ?? []).map((c) => c.text).join(''));
if (paragraphs.length !== 8) {
  throw new Error(`Expected 8 paragraphs, found ${paragraphs.length}: the words have changed.`);
}
const [burden, school, rented, mission, fellowship, pastors, purpose, verse] = paragraphs;

/** Cuts a paragraph before the sentence that starts with `opening`, and fails if it has moved. */
function cut(text, opening) {
  const at = text.indexOf(opening);
  if (at < 1) throw new Error(`Could not find "${opening}": the words have changed.`);
  return [text.slice(0, at).trim(), text.slice(at).trim()];
}
const [incorporated, acre] = cut(mission, 'In 1960,');
const [gift, firstService] = cut(acre, 'Construction of the basement');
const [hall, land] = cut(fellowship, 'In 1987,');

const moment = (year, title, text) => ({
  _key: `tl-${year}`,
  _type: 'timelineEntry',
  year,
  title,
  text,
});

const entries = [
  moment('1957', 'A burden on one heart', `${burden} ${school}`),
  moment('1958', 'A rented building', rented),
  moment('1959', 'Incorporated', incorporated),
  moment('1960', 'One acre', gift),
  moment('1963', 'The first service', firstService),
  moment('1977', 'A fellowship hall', hall),
  moment('1987', 'Ten acres', land),
];
const timeline = {
  _key: KEY,
  _type: 'timelineSection',
  heading: section.heading,
  entries,
  after: [pastors, purpose, verse].join('\n\n'),
};

for (const e of entries) console.log(`\n${e.year}  ${e.title}\n  ${e.text}`);
console.log(`\nClosing words:\n${timeline.after}\n`);

await apply('aboutPage: "Our history" becomes a timeline', () =>
  client
    .patch('aboutPage')
    .ifRevisionId(doc._rev)
    .insert('replace', `pageBuilder[_key=="${KEY}"]`, [timeline])
    .commit(),
);
done(1);
