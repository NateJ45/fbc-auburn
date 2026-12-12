// Safe to edit by hand
// The content-led design's big words (2026-12-12): the gospel on What we believe becomes a brown
// band, "To know Christ..." and Psalm 126:3 become brick bands, and Pastor Jacob's "ordinary
// people" line on About becomes a large signed quote. Every word is copied from the published
// sections and split at sentence ends; nothing is retyped.
//
//   node scripts/content/statement-bands.mjs            dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/content/statement-bands.mjs --apply
import { client, apply, done } from '../lib/sanity-lib.mjs';

const text = (b) => (b.children ?? []).map((c) => c.text).join('');

async function load(id) {
  const doc = await client.getDocument(id);
  if (!doc) throw new Error(`No ${id}`);
  if (await client.getDocument(`drafts.${id}`)) {
    throw new Error(`${id} has an unpublished draft. Publish or discard it in the Studio first.`);
  }
  return doc;
}
const find = (doc, key) => {
  const s = doc.pageBuilder?.find((x) => x._key === key);
  if (!s) throw new Error(`${doc._id} has no ${key} section`);
  return s;
};
/** Cuts `whole` before each opening, in order, and fails if one has moved. */
function cutAt(whole, openings) {
  const out = [];
  let rest = whole;
  for (const opening of openings) {
    const at = rest.indexOf(opening);
    if (at < 1) throw new Error(`Could not find "${opening}": the words have changed.`);
    out.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  return [...out, rest];
}

let changed = 0;

// ---- What we believe -------------------------------------------------------------------------
const wwb = await load('page-what-we-believe');
const gospel = find(wwb, 'wwb-short');
if (gospel._type === 'quoteSection') {
  console.log('What we believe: already done.');
} else {
  const lines = cutAt((gospel.body ?? []).map(text).join(' '), [
    'We have all sinned',
    'Because of what He did',
    'You don’t have to clean up',
    'Come to Him as you are',
  ]);
  const band = {
    _key: 'wwb-short',
    _type: 'quoteSection',
    look: 'feature',
    heading: gospel.heading,
    quote: lines.join('\n'),
    highlight: lines[3],
    attribution: 'Pastor Jacob',
  };

  const full = find(wwb, 'wwb-full');
  const at = (full.body ?? []).findIndex(
    (b) => b.style === 'h2' && text(b).trim() === 'Our commitment',
  );
  if (at < 0) throw new Error('No "Our commitment" heading in the convictions text.');
  const [heading, promise, motto, ...more] = full.body.slice(at);
  if (!promise || !motto || more.length) throw new Error('The commitment text has changed.');
  const motives = cutAt(text(motto).trim(), ['To make Him known', 'To glorify God']);
  const commit = {
    _key: 'wwb-commit',
    _type: 'quoteSection',
    look: 'brick',
    heading: text(heading).trim(),
    intro: text(promise).trim(),
    quote: motives.join('\n'),
  };

  console.log('\nGOSPEL BAND\n' + band.quote + `\n(larger: ${band.highlight})`);
  console.log('\nCOMMITMENT BAND\n' + commit.intro + '\n\n' + commit.quote);
  // One insert per patch (the API's rule), so the change is one transaction of two patches.
  await apply('What we believe: the gospel and the commitment become bands', () =>
    client
      .transaction()
      .patch(wwb._id, (p) =>
        p
          .ifRevisionId(wwb._rev)
          .set({ 'pageBuilder[_key=="wwb-full"].body': full.body.slice(0, at) })
          .insert('replace', 'pageBuilder[_key=="wwb-short"]', [band]),
      )
      .patch(wwb._id, (p) => p.insert('after', 'pageBuilder[_key=="wwb-full"]', [commit]))
      .commit(),
  );
  changed += 1;
}

// ---- About -----------------------------------------------------------------------------------
const about = await load('aboutPage');
if (about.pageBuilder.some((s) => s._key === 'about-verse')) {
  console.log('About: already done.');
} else {
  const story = find(about, 'about-story');
  const i = (story.body ?? []).findIndex((b) => text(b).includes('We are ordinary people'));
  if (i < 0) throw new Error('The "ordinary people" paragraph has moved.');
  const [, line, rest] = cutAt(text(story.body[i]).trim(), [
    'We are ordinary people',
    'we open the Bible',
  ]);
  const before = text(story.body[i]);
  const family = before.slice(before.indexOf('here everyone'), before.indexOf('We are ordinary'));
  if (!family.startsWith('here everyone')) throw new Error('The words have changed.');
  const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const say = {
    _key: 'about-say',
    _type: 'quoteSection',
    quote: line.replace(/:$/, '.'),
    after: `${upper(family.trim())} ${upper(rest)}`,
    attribution: 'Pastor Jacob',
  };

  const history = find(about, 'about-history');
  const parts = String(history.after ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const last = parts.pop();
  const m = /^[“"](.+)[”"]\s*(Psalm 126:3.*)$/.exec(last ?? '');
  if (!m) throw new Error('The history no longer ends with Psalm 126:3.');
  const verse = {
    _key: 'about-verse',
    _type: 'quoteSection',
    look: 'brick',
    quote: m[1],
    attribution: m[2],
  };

  console.log(
    `\nSIGNED QUOTE\n${say.quote}\n${say.after}\n\nVERSE BAND\n${verse.quote}\n${verse.attribution}`,
  );
  await apply('About: the signed quote and the verse band', () =>
    client
      .transaction()
      .patch(about._id, (p) =>
        p
          .ifRevisionId(about._rev)
          .set({
            'pageBuilder[_key=="about-story"].body': story.body.filter((_, n) => n !== i),
            'pageBuilder[_key=="about-history"].after': parts.join('\n\n'),
          })
          .insert('after', 'pageBuilder[_key=="about-story"]', [say]),
      )
      .patch(about._id, (p) => p.insert('after', 'pageBuilder[_key=="about-history"]', [verse]))
      .commit(),
  );
  changed += 1;
}

done(changed);
