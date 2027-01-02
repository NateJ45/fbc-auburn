// What `npm run launch:verify` asks of a page (launch-verify.ts): a good page says nothing, and each
// thing that can be wrong is said once, in plain words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  feedProblems,
  feedsOf,
  pageProblems,
  robotsProblems,
  sayOnce,
  shareImage,
  sitemapProblems,
  type Answer,
} from './launch-verify.ts';

const domain = 'firstauburn.org';
const review = 'https://fbc-auburn.nathanjnixon86.workers.dev';

const html = (
  over: { canonical?: string; shared?: string; image?: string; head?: string; body?: string } = {},
) =>
  `<!doctype html><html><head>
  <link rel="canonical" href="${over.canonical ?? 'https://firstauburn.org/give/'}">
  <meta property="og:url" content="${over.shared ?? 'https://firstauburn.org/give/'}">
  <meta property="og:image" content="${over.image ?? 'https://firstauburn.org/og/give.png'}">
  ${over.head ?? '<meta name="robots" content="index, follow">'}
  </head><body>${over.body ?? '<h1>Give</h1>'}</body></html>`;
const page = (over: Partial<Answer> = {}): Answer => ({
  path: '/give/',
  status: 200,
  robots: '',
  html: html(),
  ...over,
});
const wrong = (over: Partial<Answer>) => pageProblems(page(over), domain);

test('a launched page has nothing wrong with it', () => {
  assert.deepEqual(wrong({}), []);
});

test('a page that does not open is said once, and nothing else about it', () => {
  assert.deepEqual(wrong({ status: 404, html: '' }), ['answers 404 instead of opening']);
  assert.deepEqual(wrong({ status: 0, html: '' }), ['answers nothing instead of opening']);
});

test('hiding from Google is caught in the header and in the page', () => {
  assert.match(wrong({ robots: 'noindex' }).join(), /its header/);
  const head = '<meta content="noindex, nofollow" name="robots">';
  assert.match(wrong({ html: html({ head }) }).join(), /in the page/);
});

test('the review address is caught wherever it is left', () => {
  assert.match(
    wrong({ html: html({ canonical: `${review}/give/` }) }).join(),
    /gives its address as https:\/\/fbc-auburn/,
  );
  assert.match(
    wrong({ html: html({ image: `${review}/og/give.png` }) }).join(),
    /shows a picture from https:\/\/fbc-auburn/,
  );
  assert.match(
    wrong({ html: html({ shared: `${review}/give/` }) }).join(),
    /gives a shared link the address https:\/\/fbc-auburn/,
  );
  // What Google reads about the church is in a script.
  const body = `<script type="application/ld+json">{"url":"${review}/"}</script>`;
  assert.deepEqual(wrong({ html: html({ body }) }), ['still names the review address']);
});

test('a fault on every page is said once, and one on a few pages names them', () => {
  const at = (path: string) => ({
    path,
    problem: `gives its address as https://x.dev${path}, not y`,
  });
  assert.deepEqual(sayOnce(['/', '/a/', '/b/', '/c/'].map(at)), [
    '/ gives its address as https://x.dev/, not y. So do 3 more pages.',
  ]);
  const few = [at('/b/'), { path: '/a/', problem: 'shows a "photo needed" box' }];
  assert.deepEqual(sayOnce(few), [
    '/a/ shows a "photo needed" box.',
    '/b/ gives its address as https://x.dev/b/, not y.',
  ]);
  assert.deepEqual(sayOnce([]), []);
  assert.match(sayOnce(['/a', '/b', '/c', '/d'].map(at), 'files')[0], /So do 3 more files\.$/);
});

test('the page list has to name every page at the church’s own address', () => {
  const own = ['https://firstauburn.org/', 'https://firstauburn.org/give/'];
  assert.deepEqual(sitemapProblems(own, domain), []);
  assert.match(sitemapProblems([], domain).join(), /no page list/);
  const [problem] = sitemapProblems([...own, `${review}/about/`], domain);
  assert.match(problem, /names 1 of 3 pages at another address, such as https:\/\/fbc-auburn/);
  // An address that only starts the same is another address.
  assert.equal(sitemapProblems(['https://firstauburn.org.example.com/'], domain).length, 1);
});

test('the feeds and calendars a page links to are found, and have to name the church’s address', () => {
  const links =
    '<link rel="alternate" href="/journal/rss.xml"><a href="https://firstauburn.org/events.ics">x</a><a href="/give/">y</a>';
  assert.deepEqual(feedsOf(links), ['/journal/rss.xml', '/events.ics']);
  const feed = (text: string, status = 200) =>
    feedProblems({ path: '/journal/rss.xml', status, html: text }, domain);
  assert.deepEqual(feed('<link>https://firstauburn.org/journal/</link>'), []);
  assert.match(feed(`<link>${review}/journal/</link>`).join(), /still names the review address/);
  assert.match(feed('<link>/journal/</link>').join(), /does not name/);
  assert.match(feed('', 404).join(), /answers 404/);
});

test('a private note, a photo box, a stand-in and a sample are each caught', () => {
  const see = (body: string) => wrong({ html: html({ body }) });
  assert.match(
    see('<p>Mail it to [Jacob: which address?]</p>').join(),
    /private note: \[Jacob: which/,
  );
  assert.match(see('<p>&#91;Photo: the porch]</p>').join(), /private note/);
  assert.match(see('<p>Photo needed</p>').join(), /"photo needed" box/);
  assert.match(see('<p data-stand-in="A meal">Stand-in video</p>').join(), /a stand-in picture/);
  assert.match(see('<img src="/shot-examples/nursery.webp" alt="">').join(), /a stand-in picture/);
  assert.match(see('<span class="x" data-sample-tag>Sample</span>').join(), /something made up/);
});

test('words in a script, a style or a comment are not on the page', () => {
  const body =
    '<script>const a = "Photo needed [Jacob: x]";</script><style>.x::after { content: "data-stand-in=" }</style><!-- [Jacob: y] -->';
  assert.deepEqual(wrong({ html: html({ body }) }), []);
});

test('a stand-in with no label on it is known by its file, on the page and in a texted link', () => {
  const library = [
    { _id: 'image-aaa-8x6-jpg', originalFilename: 'IMG_2041.jpg' },
    { _id: 'image-bbb-8x6-jpg', originalFilename: 'stand-in-pews.jpg' },
  ];
  const at = (hash: string) => `https://cdn.sanity.io/images/p/production/${hash}-8x6.jpg?w=800`;
  const see = (image: string, photo: string) => {
    const body = `<main><h1>Give</h1><img src="${at(photo)}" alt=""></main>`;
    return pageProblems(page({ html: html({ image: at(image), body }) }), domain, library);
  };
  assert.deepEqual(see('aaa', 'aaa'), []);
  assert.deepEqual(see('aaa', 'bbb'), ['shows a stand-in picture']);
  assert.deepEqual(see('bbb', 'aaa'), ['shows a stand-in picture when its link is texted']);
});

test('ordinary square brackets are left alone', () => {
  assert.deepEqual(wrong({ html: html({ body: '<p>He [the Lord] is my shepherd [1]</p>' }) }), []);
});

test('the share picture is read whatever order the tag is written in', () => {
  const tag = '<meta content="https://firstauburn.org/a.png" property="og:image">';
  assert.equal(shareImage(tag), 'https://firstauburn.org/a.png');
  assert.equal(shareImage('<p>none</p>'), '');
  assert.match(wrong({ html: html({ image: '' }) }).join(), /no picture to show/);
});

test('a post may share its own photo, straight from the picture library', () => {
  const image = 'https://cdn.sanity.io/images/x/production/a.jpg?w=1200&amp;h=630';
  assert.deepEqual(wrong({ html: html({ image }) }), []);
  assert.equal(shareImage(html({ image })), image.replace('&amp;', '&'));
});

test('robots.txt must let Google in and point to the page list', () => {
  const good = `User-agent: *\nAllow: /\nDisallow: /private/\n\nSitemap: https://${domain}/sitemap-index.xml\n`;
  assert.deepEqual(robotsProblems(good, domain), []);
  assert.match(
    robotsProblems(good.replace('/private/', '/'), domain).join(),
    /closes the whole site/,
  );
  assert.match(
    robotsProblems(good.replace(`https://${domain}`, review), domain).join(),
    /does not point to the page list/,
  );
});
