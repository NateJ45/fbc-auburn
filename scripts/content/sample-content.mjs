// Six sample events and six sample News and notes posts, so Pastor Jacob can see how the
// Events page, This week, the event pages, the calendar file and News and notes look when full,
// before he types his own (Nathan asked 2026-12-13).
//
// Every document id starts with `sample-`, and each one ends with a small italic line saying it is
// a sample, so nothing passes for a real announcement. They come out before launch (docs/PENDING.md
// 1zz6): `--remove` backs them up and deletes them, and touches no other document.
//
// Pictures are assets already in the library. Post covers are all the church's own photos (the gifts,
// the pulpit, the pantry, the building, the sign): before launch a stock cover is swapped for a
// "Photo needed" box (journalCoverShot), which would make three cards look alike. Events may use
// the licensed stand-ins. Nothing is uploaded.
//
// Dates: events are all still ahead (only upcoming events build a page); posts are dated in the
// last few weeks. Times are written as UTC instants for Hamilton's wall clock (EST is UTC-5 until
// 14 March 2027, EDT UTC-4 after).
//
// Dry by default. Production needs --apply AND NCS_PRODUCTION_WRITE=yes (.claude/rules/data-scripts.md):
//   node scripts/content/sample-content.mjs
//   NCS_PRODUCTION_WRITE=yes node scripts/content/sample-content.mjs --apply
//   node scripts/content/sample-content.mjs --remove <backup-folder>            (dry)
//   NCS_PRODUCTION_WRITE=yes node scripts/content/sample-content.mjs --remove <backup-folder> --apply
// The remove mode writes every sample document verbatim to <backup-folder>/sample-content-before-remove.json
// FIRST, on a dry run too. Keep that folder outside the repo.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { client, apply, done, key, ref, p, bullet, h2, block } from '../lib/sanity-lib.mjs';

const IMG = {
  candles: 'image-fcdec1ef18e15a617c24429413d358288c875d48-4178x2349-jpg',
  serving: 'image-089f1ba1160d9d90ae2e3bcbf2cc5ca781469f6a-2000x1333-jpg',
  bible: 'image-e40e8e3ddeeed424e680ee09ed8f8356bd7f159c-9504x6336-jpg',
  hug: 'image-b026ae09f5c532b7923038ea803b5a730e675009-2000x1333-jpg',
  building: 'image-eef27773040776b9d5cfdce082b70b9fa856f284-682x682-jpg',
  crafts: 'image-f3ecacfd87ad4cf2a702305782fe88aad0ad38fa-2000x1438-jpg',
  giftTable: 'image-47e743375e37d940e98855beae89571a59b54ac4-1600x1232-jpg',
  giftStack: 'image-fd2d4e95d8741e1cde414b67788858b1b3e806c4-1542x2048-jpg',
  pantry: 'image-9052844d711b98c9025f0c07f84ffdfe90685531-1536x2048-jpg',
  pulpit: 'image-5c121bef3022c59358f3fedbf678c133b199690d-1440x1080-jpg',
  sign: 'image-509ada7dbc5f4325019615dee69f8c936c69a791-1536x2048-jpg',
};

const pic = (assetId, alt) => ({ _type: 'image', asset: ref(assetId), alt });
const em = (text) => ({ text, marks: ['em'] });
const slug = (current) => ({ _type: 'slug', current });

const EVENT_NOTE = () =>
  p(
    em(
      'Sample event: it is here to show how events look on the site. Change it into a real one, or delete it, under Events in the website editor.',
    ),
  );
const POST_NOTE = () =>
  p(
    em(
      'Sample post: it is here to show how News and notes looks. Delete it once your own posts are up.',
    ),
  );

// --- Events -------------------------------------------------------------------------------------

const events = [
  {
    _id: 'sample-event-christmas-eve',
    title: 'Christmas Eve candlelight service',
    slug: slug('christmas-eve-candlelight'),
    start: '2026-12-24T23:00:00Z',
    end: '2026-12-25T00:00:00Z',
    summary:
      'An hour of carols, the Christmas story from Luke 2 and a candle for everyone at the end. Children are welcome in every part of it.',
    image: pic(IMG.candles, 'A dark sanctuary lit by hand-held candles during a carol'),
    body: [
      p(
        'Come as you are, bring the whole family, and invite a neighbor who might not have anywhere to be on Christmas Eve.',
      ),
      bullet('Carols everyone knows, with the words on the screen'),
      bullet('The Christmas story read from Luke 2'),
      bullet('Candles passed out at the door, lit together for "Silent Night"'),
      p(
        'Everything for Christmas week is on the ',
        { text: 'Christmas page', href: '/christmas/' },
        '.',
      ),
      EVENT_NOTE(),
    ],
    repeats: 'none',
    signup: 'none',
  },
  {
    _id: 'sample-event-mens-breakfast',
    title: "Men's breakfast",
    slug: slug('mens-breakfast'),
    start: '2027-01-02T13:00:00Z',
    end: '2027-01-02T14:30:00Z',
    location: 'Fellowship Hall',
    summary:
      'Eggs, sausage gravy and a short devotion on the first Saturday of the month. Bring a friend; the coffee is on.',
    image: pic(
      IMG.serving,
      'Trays of hot food on a serving table, with hands reaching for a spoon',
    ),
    body: [
      p(
        'A plain breakfast, a few minutes in God’s Word and a chance to pray for each other. No sign-up needed, and you are welcome even if you have never been to a Sunday service.',
      ),
      EVENT_NOTE(),
    ],
    repeats: 'monthlyWeekday',
    every: 1,
    signup: 'none',
  },
  {
    _id: 'sample-event-ladies-study',
    title: 'Ladies Bible study',
    slug: slug('ladies-bible-study'),
    start: '2027-01-12T23:30:00Z',
    end: '2027-01-13T01:00:00Z',
    location: 'Fellowship Hall',
    summary:
      'Women of every age reading through Ruth together on the second Tuesday of each month. Coffee and dessert from 6:15.',
    image: pic(IMG.bible, 'An open Bible on a table with soft Christmas lights behind it'),
    body: [
      p(
        'We read a chapter, talk it through and pray. Bring a Bible if you have one; there are plenty to borrow.',
      ),
      bullet('Childcare in the nursery if you let us know by Sunday'),
      bullet('Jump in any month, there is no catching up to do'),
      EVENT_NOTE(),
    ],
    repeats: 'monthlyWeekday',
    every: 1,
    signup: 'none',
  },
  {
    _id: 'sample-event-soup-supper',
    title: 'Soup and chili supper',
    slug: slug('soup-and-chili-supper'),
    start: '2027-01-24T17:15:00Z',
    end: '2027-01-24T18:45:00Z',
    location: 'Fellowship Hall',
    summary:
      'Stay after morning worship for a warm lunch. Bring a pot of your best soup or chili if you can; there is always plenty to go round.',
    image: pic(IMG.hug, 'Two men greeting each other with a hug in a crowded church hall'),
    body: [
      p(
        'A winter Sunday lunch for the whole church family and anyone visiting. Let us know you are coming so we set out enough bowls.',
      ),
      bullet('Bring a crockpot of soup or chili, or a pan of cornbread'),
      bullet('Drinks and desserts are covered'),
      EVENT_NOTE(),
    ],
    repeats: 'none',
    signup: 'form',
    section: [
      {
        _type: 'rsvpSection',
        _key: key(),
        heading: 'Coming to the supper?',
        intro: 'Tell us how many are coming and what you might bring.',
        eventName: 'Soup and chili supper',
        startsAt: '2027-01-24T17:15:00Z',
        where: 'Fellowship Hall',
        maxParty: 10,
        confirmationNote: 'Thank you! We will save you a seat and a bowl.',
      },
    ],
  },
  {
    _id: 'sample-event-spring-workday',
    title: 'Spring workday',
    slug: slug('spring-workday'),
    start: '2027-03-20T13:00:00Z',
    end: '2027-03-20T16:00:00Z',
    summary:
      'A morning of mulch, paint and window washing to get the building ready for Easter. Lunch for everyone who comes.',
    image: pic(IMG.building, 'The red brick church building with its white porch and ramp'),
    body: [
      p(
        'Many hands make light work. There is a job for every age and ability, from raking beds to wiping down pews.',
      ),
      bullet('Bring work gloves, and a rake or ladder if you have one'),
      bullet('Pizza at noon'),
      EVENT_NOTE(),
    ],
    repeats: 'none',
    signup: 'form',
    section: [
      {
        _type: 'rsvpSection',
        _key: key(),
        heading: 'Can you help?',
        intro: 'Let us know you are coming so we have enough tools and lunch.',
        eventName: 'Spring workday',
        startsAt: '2027-03-20T13:00:00Z',
        maxParty: 8,
        confirmationNote: 'Thank you! See you on the 20th.',
      },
    ],
  },
  {
    _id: 'sample-event-vbs',
    title: 'Vacation Bible School',
    slug: slug('vacation-bible-school'),
    allDay: true,
    days: 5,
    start: '2027-06-21T04:00:00Z',
    summary:
      'Five evenings of songs, Bible stories, crafts and games for kids from 4 years old to 5th grade. Supper every night.',
    image: pic(IMG.crafts, 'Children’s hands cutting and gluing paper at a craft table'),
    body: [
      p(
        'Each evening runs from 6 to 8 with a simple supper first. Registration opens in the spring, and we need helpers of every kind.',
      ),
      bullet('Free for every child'),
      bullet('Family night and cookout on Friday'),
      EVENT_NOTE(),
    ],
    repeats: 'none',
    signup: 'none',
  },
].map((e) => ({ _type: 'event', cancelled: false, ...e }));

// --- News and notes posts -----------------------------------------------------------------------

const NEWS = 'journal-category-one';
const NOTES = 'journal-category-two';
const cover = (assetId, alt, caption) => ({
  ...pic(assetId, alt),
  ...(caption ? { caption } : {}),
});
const inline = (assetId, alt, caption) => ({
  _type: 'inlineImage',
  _key: key(),
  asset: ref(assetId),
  alt,
  caption,
  size: 'wide',
});
const quote = (text, attribution) => ({
  _type: 'pullQuote',
  _key: key(),
  quote: text,
  attribution,
});

const posts = [
  {
    _id: 'sample-post-christmas-week',
    title: 'Christmas week at Auburn',
    slug: slug('christmas-week-at-auburn'),
    excerpt:
      'Carols on Sunday, candles on Christmas Eve and a seat saved for you. Here is everything happening this Christmas.',
    coverImage: cover(
      IMG.giftStack,
      'Wrapped Christmas gifts stacked in the fellowship hall, ready to be given out',
    ),
    categories: [{ ...ref(NEWS), _key: key() }],
    author: 'First Baptist Auburn',
    publishedAt: '2026-12-10T15:00:00Z',
    featured: true,
    body: [
      block(
        'Christmas is the best time of year to come back to church, or to come for the very first time.',
        'lead',
      ),
      h2('Christmas Sunday'),
      p(
        'Morning worship on the 20th is full of carols and the Christmas story. Stay afterward for cookies and coffee.',
      ),
      h2('Christmas Eve by candlelight'),
      p(
        'An hour of carols and Scripture that ends with every candle lit. ',
        { text: 'See the details', href: '/events/christmas-eve-candlelight/' },
        ' and add it to your calendar.',
      ),
      quote(
        'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.',
        'Luke 2:11',
      ),
      h2('Bring someone with you'),
      p(
        'The best invitation is a personal one. If there is someone on your heart this season, ask them to come with you.',
      ),
      POST_NOTE(),
    ],
  },
  {
    _id: 'sample-post-christmas-gifts',
    title: 'Gifts for our neighbors',
    slug: slug('gifts-for-our-neighbors'),
    excerpt:
      'The fellowship hall is stacked with wrapped presents again. Thank you to everyone who shopped, wrapped and carried boxes.',
    coverImage: cover(
      IMG.giftTable,
      'A table of wrapped Christmas gifts under a garland and two candy canes',
    ),
    categories: [{ ...ref(NEWS), _key: key() }],
    author: 'First Baptist Auburn',
    publishedAt: '2026-12-03T15:00:00Z',
    body: [
      block(
        'Every year this church fills a table with gifts for families who could use a little help at Christmas.',
        'lead',
      ),
      p(
        'Thank you to everyone who brought something, wrapped late into the evening or helped load cars. It is a picture of what it looks like to love our neighbors.',
      ),
      inline(
        IMG.giftStack,
        'Wrapped Christmas gifts stacked in the fellowship hall, ready to be given out',
        'Ready to go out the door',
      ),
      h2('Want to help next year?'),
      p(
        'Talk to Pastor Jacob or ',
        { text: 'send us a message', href: '/contact/' },
        ' and we will let you know when the list goes up.',
      ),
      POST_NOTE(),
    ],
  },
  {
    _id: 'sample-post-pastor-note',
    title: 'Why we open the Bible together',
    slug: slug('why-we-open-the-bible-together'),
    excerpt:
      'A short note on why Sunday mornings start and end with Scripture, and an invitation to read along this winter.',
    coverImage: cover(
      IMG.pulpit,
      'The pulpit at the front of the sanctuary under a Jesus is greater than everything banner',
    ),
    categories: [{ ...ref(NOTES), _key: key() }],
    author: 'Pastor Jacob Wysong',
    publishedAt: '2026-11-26T15:00:00Z',
    body: [
      block(
        'People sometimes ask why our services lean so heavily on reading the Bible out loud. The short answer is that we need it.',
        'lead',
      ),
      p(
        'Our opinions change with the news and our moods change with the weather. God’s Word does not. When we read it together we are reminded who He is, who we are, and what He has done for us in Jesus.',
      ),
      quote('Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105'),
      h2('Read along this winter'),
      p(
        'Starting in January we will work through the Gospel of Mark on Sunday mornings, one passage a week. Read it ahead with your family and come with your questions.',
      ),
      POST_NOTE(),
    ],
  },
  {
    _id: 'sample-post-food-pantry',
    title: 'How the food pantry works',
    slug: slug('how-the-food-pantry-works'),
    excerpt:
      'Shelves of canned and boxed food in the fellowship hall, for anyone in Ross Township who needs it. Here is how to get help or give.',
    coverImage: cover(
      IMG.pantry,
      'The fellowship hall set up as a food pantry, with tables of canned and boxed food',
    ),
    categories: [{ ...ref(NEWS), _key: key() }],
    author: 'First Baptist Auburn',
    publishedAt: '2026-11-19T15:00:00Z',
    body: [
      block(
        'Nobody in our community should go hungry, and nobody should feel awkward asking for help.',
        'lead',
      ),
      h2('If you need food'),
      p(
        'Call the church or ',
        { text: 'send a message', href: '/contact/' },
        '. We will set a time that works and have a box ready. No forms, no questions about why.',
      ),
      h2('If you would like to give'),
      bullet('Canned vegetables, soup and fruit'),
      bullet('Peanut butter, pasta and rice'),
      bullet('Cereal and boxed meals'),
      p('Drop donations in the bins by the side door on Sunday or Wednesday.'),
      POST_NOTE(),
    ],
  },
  {
    _id: 'sample-post-first-sunday',
    title: 'Thinking about visiting? Here is what a Sunday looks like',
    slug: slug('what-a-sunday-looks-like'),
    excerpt:
      'Where to park, what to wear, what happens with the kids and how long it lasts. Everything we wish someone had told us before our first visit.',
    coverImage: cover(IMG.building, 'The red brick church building with its white porch and ramp'),
    categories: [{ ...ref(NEWS), _key: key() }],
    author: 'First Baptist Auburn',
    publishedAt: '2026-11-12T15:00:00Z',
    body: [
      block(
        'Walking into a church for the first time takes courage. We want to make it easy.',
        'lead',
      ),
      bullet('Park right by the front door; the ramp is on the left'),
      bullet('Wear whatever you are comfortable in'),
      bullet('Sunday school comes first, then worship; come to either or both'),
      bullet('Children are welcome in the service, and there is a nursery'),
      p(
        'Service times and directions are on ',
        { text: 'Plan your visit', href: '/plan-your-visit/' },
        '. We will be glad to meet you.',
      ),
      POST_NOTE(),
    ],
  },
  {
    _id: 'sample-post-new-website',
    title: 'Welcome to our new website',
    slug: slug('welcome-to-our-new-website'),
    excerpt:
      'Service times, sermons, events and a way to send a prayer request, all in one place. Have a look around and tell us what you think.',
    coverImage: cover(
      IMG.sign,
      'The church sign on Hamilton-Scipio Road with Sunday and Wednesday times',
    ),
    categories: [{ ...ref(NEWS), _key: key() }],
    author: 'First Baptist Auburn',
    publishedAt: '2026-11-05T15:00:00Z',
    body: [
      block('For the first time, First Baptist Auburn has a home online.', 'lead'),
      p('Here is what you will find:'),
      bullet('Service times and directions'),
      bullet('Upcoming events you can add to your phone’s calendar'),
      bullet('Sunday sermons to watch from home'),
      bullet('A private way to send a prayer request'),
      p(
        'If something is missing or wrong, ',
        { text: 'let us know', href: '/contact/' },
        '. This site is for you.',
      ),
      POST_NOTE(),
    ],
  },
].map((d) => ({ _type: 'journalEntry', featured: false, ...d })); // false like the Studio's initialValue: an empty featured sorts first

// --- Run ----------------------------------------------------------------------------------------

const all = [...events, ...posts];
const removeIdx = process.argv.indexOf('--remove');

if (removeIdx >= 0) {
  const dir = process.argv[removeIdx + 1];
  if (!dir || dir.startsWith('--')) {
    console.error('Pass a backup folder (outside the repo) after --remove.');
    process.exit(1);
  }
  const raw = client.withConfig({ perspective: 'raw' });
  const docs = await raw.fetch(
    '*[(_id match "sample-*" || _id match "drafts.sample-*") && _type in ["event", "journalEntry"]]',
  );
  if (docs.length === 0) {
    console.log('Nothing to remove: no sample documents left. Backup left untouched.');
    done(0);
  } else {
    mkdirSync(dir, { recursive: true });
    const file = join(dir, 'sample-content-before-remove.json');
    writeFileSync(file, JSON.stringify(docs, null, 2));
    console.log(`Backed up ${docs.length} document(s) to ${file}`);
    for (const d of docs) {
      await apply(`delete ${d._id} ("${d.title}")`, () => client.delete(d._id));
    }
    done(docs.length);
  }
} else {
  // Guard: every category and picture must already exist, or the documents would hold broken refs.
  const needed = [NEWS, NOTES, ...Object.values(IMG)];
  const found = await client.fetch('*[_id in $ids]._id', { ids: needed });
  const missing = needed.filter((id) => !found.includes(id));
  if (missing.length) {
    console.error(`Missing in the dataset, nothing written: ${missing.join(', ')}`);
    process.exit(1);
  }
  for (const doc of all) {
    await apply(`createOrReplace ${doc._id} ("${doc.title}")`, () => client.createOrReplace(doc));
  }
  done(all.length);
}
