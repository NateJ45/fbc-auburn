// Safe to edit by hand
// What we believe's nine beliefs move from stone-icon cards to the What we believe block, which
// draws them as numbered rows that open in place (content-led design, 2026-12-12). Each title,
// paragraph and reference is Pastor Jacob's, copied from the published cards. The heading and the
// line under it are the approved mockup's. The Baptist Faith and Message link stays off (the
// pastor's answers dropped it).
//
//   node scripts/content/beliefs-rows.mjs            dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/content/beliefs-rows.mjs --apply
import { client, apply, done } from '../lib/sanity-lib.mjs';

const ID = 'page-what-we-believe';
const KEY = 'wwb-cards';
const doc = await client.getDocument(ID);
const section = doc?.pageBuilder?.find((s) => s._key === KEY);
if (!section) throw new Error(`${ID} has no ${KEY} section`);
if (section._type === 'beliefsSection') {
  console.log('The beliefs are already rows. Nothing to do.');
  process.exit(0);
}
if (await client.getDocument(`drafts.${ID}`)) {
  throw new Error('What we believe has an unpublished draft. Publish or discard it first.');
}
const cards = section.cards ?? [];
if (cards.length !== 9) throw new Error(`Expected 9 cards, found ${cards.length}.`);
if (cards.some((c) => !c.title || !c.body || !c.note)) {
  throw new Error('A card is missing its words or verse: check it first.');
}
// One card had a button, "More on baptism", to the Baptism section on the same page. Rows carry
// no button, and that section comes next, so it goes.
for (const c of cards) if (c.link?.label) console.log(`Dropping the button "${c.link.label}".`);
const rows = {
  _key: KEY,
  _type: 'beliefsSection',
  heading: 'Nine things we believe',
  intro: 'Each one opens for the full statement and the verse it stands on.',
  beliefs: cards.map((c) => ({
    _key: c._key,
    _type: 'belief',
    title: c.title,
    text: c.body,
    references: c.note,
  })),
  translation: 'LSB',
  linkFaithAndMessage: false,
};
for (const b of rows.beliefs) console.log(`\n${b.title}  [${b.references}]\n  ${b.text}`);

await apply('What we believe: the nine beliefs become numbered rows', () =>
  client
    .patch(ID)
    .ifRevisionId(doc._rev)
    .insert('replace', `pageBuilder[_key=="${KEY}"]`, [rows])
    .commit(),
);
done(1);
