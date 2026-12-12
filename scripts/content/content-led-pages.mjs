// Safe to edit by hand
// The content-led design applied to About and Ministries (2026-12-12). Every sentence is one the
// church already published; only the headings over the Wednesday times are the design's.
//   1. Church facts: Wednesday's dinner (6:00) and home (7:00) times, as Pastor Jacob gave them.
//   2. About: the "Ask around Auburn" paragraph becomes four columns.
//   3. About: "A year with us" becomes five columns on the brown band. To put it back on cream,
//      set that section's Look to Standard in the Studio.
//   4. Ministries: Wednesday night as big times, under the page head.
//
//   node scripts/content/content-led-pages.mjs            dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/content/content-led-pages.mjs --apply
import { client, apply, done, key, p } from '../lib/sanity-lib.mjs';

const about = await client.getDocument('aboutPage');
const ministries = await client.getDocument('page-ministries');
const settings = await client.getDocument('siteSettings');
for (const id of ['aboutPage', 'page-ministries', 'siteSettings']) {
  if (await client.getDocument(`drafts.${id}`)) {
    throw new Error(`${id} has an unpublished draft. Publish or discard it first.`);
  }
}
let n = 0;
const find = (doc, k) => doc.pageBuilder.find((s) => s._key === k);
const column = (heading, text) => ({
  _key: key(),
  _type: 'textColumn',
  heading,
  body: [p(text)],
});

// 1. Wednesday's dinner and home times.
const wednesday = settings.serviceTimes.find((s) => s._key === 'wednesday');
if (!wednesday) throw new Error('No Wednesday gathering in Church facts.');
if (!wednesday.dinnerTime || !wednesday.homeTime) {
  n++;
  await apply('Church facts: Wednesday dinner 18:00, home 19:00', () =>
    client
      .patch('siteSettings')
      .ifRevisionId(settings._rev)
      .set({
        'serviceTimes[_key=="wednesday"].dinnerTime': wednesday.dinnerTime ?? '18:00',
        'serviceTimes[_key=="wednesday"].homeTime': wednesday.homeTime ?? '19:00',
      })
      .commit(),
  );
}

// 2 and 3. About.
const story = find(about, 'about-story');
const last = story?.body?.at(-1);
const paragraph = last?.children?.map((c) => c.text).join('') ?? '';
const year = find(about, 'about-timeline');
const tx = client.transaction();
let aboutChanges = 0;
if (!find(about, 'about-known') && paragraph.startsWith('Ask around Auburn')) {
  aboutChanges++;
  tx.patch('aboutPage', (patch) =>
    patch.set({ 'pageBuilder[_key=="about-story"].body': story.body.slice(0, -1) }),
  );
  tx.patch('aboutPage', (patch) =>
    patch.insert('after', 'pageBuilder[_key=="about-story"]', [
      {
        _key: 'about-known',
        _type: 'columnsSection',
        heading: 'Ask around Auburn and you might hear about',
        textColumns: [
          column(
            'Coats, food and hygiene supplies',
            'We hand them out before the cold weather comes.',
          ),
          column(
            'Christmas gifts',
            'Gathered for the children in our church family (one year, 35 children in 16 families).',
          ),
          column('Movie nights on the lawn', 'Free, with pizza, popcorn and a bounce house.'),
          column('The tall red cross', 'It stands beside our sign.'),
        ],
      },
    ]),
  );
}
if (year?._type === 'stepsRailSection') {
  aboutChanges++;
  if (year.steps.length !== 5) throw new Error(`Expected 5 steps, found ${year.steps.length}.`);
  tx.patch('aboutPage', (patch) =>
    patch.insert('replace', 'pageBuilder[_key=="about-timeline"]', [
      {
        _key: 'about-timeline',
        _type: 'columnsSection',
        heading: year.heading,
        intro: year.intro,
        look: 'feature',
        textColumns: year.steps.map((s) => column(s.title, s.body)),
      },
    ]),
  );
  if (year.endHeading) console.log(`Dropping the closing line "${year.endHeading}".`);
}
if (aboutChanges) {
  n += aboutChanges;
  await apply('About: the known-for columns and A year with us', () => tx.commit());
}

// 4. Ministries.
if (!find(ministries, 'min-night')) {
  n++;
  await apply('Ministries: Wednesday night as big times', () =>
    client
      .patch('page-ministries')
      .ifRevisionId(ministries._rev)
      .insert('after', 'pageBuilder[_key=="min-hero"]', [
        {
          _key: 'min-night',
          _type: 'serviceTimesSection',
          heading: 'Every Wednesday night',
          intro:
            'Need a ride? The church van, led by Donette, can bring children to church and home again.',
          show: 'wednesday',
        },
      ])
      .commit(),
  );
}
if (!n) console.log('Nothing to do.');
done(n);
