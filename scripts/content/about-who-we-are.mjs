// Safe to edit by hand
// About's "Who we are" becomes long text with its heading in a column of its own, and its photo of
// the building moves up beside the page title, cut to the gable (content-led design, 2026-12-12).
// The words are untouched; the small heading "Who we are" and the line "Here to proclaim the
// gospel." are the approved mockup's. The section's extra "Plan your visit" button goes: the page
// closes on one.
//
//   node scripts/content/about-who-we-are.mjs            dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/content/about-who-we-are.mjs --apply
import { client, apply, done } from '../lib/sanity-lib.mjs';

const doc = await client.getDocument('aboutPage');
const story = doc?.pageBuilder?.find((s) => s._key === 'about-story');
const hero = doc?.pageBuilder?.find((s) => s._key === 'about-hero');
if (!story || !hero) throw new Error('About is missing its opening or "Who we are" section.');
if (story._type === 'richTextSection') {
  console.log('Already done.');
  process.exit(0);
}
if (await client.getDocument('drafts.aboutPage')) {
  throw new Error('About has an unpublished draft. Publish or discard it first.');
}
if (!story.image?.asset) throw new Error('"Who we are" has no photo: check the page first.');

const text = {
  _key: 'about-story',
  _type: 'richTextSection',
  eyebrow: story.heading,
  heading: 'Here to proclaim the gospel.',
  body: story.body,
};
console.log(`Photo to the page opening: ${story.image.alt}`);
console.log(`${text.eyebrow} / ${text.heading} (${text.body.length} paragraphs, unchanged)`);

await apply('About: "Who we are" with a heading column, photo by the title', () =>
  client
    .patch('aboutPage')
    .ifRevisionId(doc._rev)
    .set({
      'pageBuilder[_key=="about-hero"].backgroundImage': story.image,
      'pageBuilder[_key=="about-hero"].heroStyle': 'arch',
    })
    .insert('replace', 'pageBuilder[_key=="about-story"]', [text])
    .commit(),
);
done(1);
