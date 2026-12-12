// Safe to edit by hand
// The header's menu panels (content-led design, 2026-12-12): a line under each group's name, a few
// words under each link, and the photo on the featured Plan your visit card. The words are the
// approved mockup's, editable afterwards in Site settings > Navigation. Fills only what is empty,
// so an editor's own wording is never overwritten.
//
//   node scripts/content/menu-panels.mjs            dry run
//   NCS_PRODUCTION_WRITE=yes node scripts/content/menu-panels.mjs --apply
import { client, apply, done } from '../lib/sanity-lib.mjs';

const ID = 'siteSettings';
const PHOTO = 'image-eef27773040776b9d5cfdce082b70b9fa856f284-682x682-jpg';
const INTROS = {
  'New here': 'Everything a first visit needs.',
  'Get involved': 'What is on, and how to take part.',
  'This week': 'Sermons, events and this Sunday’s bulletin.',
  'Reach us': 'A call, a visit or a prayer request.',
};
const LINES = {
  'Plan your visit': 'Times, parking and what a Sunday looks like',
  About: 'Who we are and our history',
  'What we believe': 'The gospel first, then our convictions',
  Leadership: 'Who leads and serves here',
  Ministries: 'Life Groups, kids and Wednesday nights',
  'Next steps': 'Baptism, membership and serving',
  'News and notes': 'What is happening at the church',
  Sermons: 'Recent messages from Pastor Jacob',
  Events: 'What is on the church calendar',
  Bulletin: 'This Sunday, in print',
  Give: 'Support the work, online or in person',
  Contact: 'Phone, email and directions',
  'Need the pastor?': 'Talk with Pastor Jacob',
  'Prayer requests': 'Tell us how we can pray for you',
};

const doc = await client.getDocument(ID);
if (!doc?.navItems?.length) throw new Error('Site settings has no menu.');
if (await client.getDocument(`drafts.${ID}`)) {
  throw new Error('Site settings has an unpublished draft. Publish or discard it first.');
}
let changes = 0;
const navItems = doc.navItems.map((item) => {
  if (item._type !== 'navGroup') return item;
  const next = { ...item };
  if (!next.intro && INTROS[item.label]) {
    next.intro = INTROS[item.label];
    changes++;
    console.log(`${item.label}: ${next.intro}`);
  }
  next.links = (item.links ?? []).map((link) => {
    if (link.menuLine || !LINES[link.label]) {
      if (!link.menuLine) console.log(`  no line for "${link.label}"`);
      return link;
    }
    changes++;
    console.log(`  ${link.label}: ${LINES[link.label]}`);
    return { ...link, menuLine: LINES[link.label] };
  });
  return next;
});
const set = { navItems };
if (!doc.menuPhoto?.asset) {
  if (!(await client.getDocument(PHOTO))) throw new Error('The building photo is not there.');
  set.menuPhoto = { _type: 'image', asset: { _type: 'reference', _ref: PHOTO } };
  changes++;
  console.log('Featured card photo: the church building.');
}
if (!changes) {
  console.log('Nothing to do.');
  process.exit(0);
}
await apply('Site settings: menu panel lines and photo', () =>
  client.patch(ID).ifRevisionId(doc._rev).set(set).commit(),
);
done(1);
