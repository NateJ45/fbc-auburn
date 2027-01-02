// What `npm run launch:verify` asks of a page (launch-verify.ts): a good page says nothing, and each
// thing that can be wrong is said once, in plain words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageProblems, robotsProblems, shareImage, type Answer } from './launch-verify.ts';

const domain = 'firstauburn.org';
const review = 'https://fbc-auburn.nathanjnixon86.workers.dev';

const html = (over: { canonical?: string; image?: string; head?: string; body?: string } = {}) =>
  `<!doctype html><html><head>
  <link rel="canonical" href="${over.canonical ?? 'https://firstauburn.org/give/'}">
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
  // What Google reads about the church is in a script.
  const body = `<script type="application/ld+json">{"url":"${review}/"}</script>`;
  assert.deepEqual(wrong({ html: html({ body }) }), ['still names the review address']);
});

test('a private note, a photo box, a stock photo and a sample are each caught', () => {
  const see = (body: string) => wrong({ html: html({ body }) });
  assert.match(
    see('<p>Mail it to [Jacob: which address?]</p>').join(),
    /private note: \[Jacob: which/,
  );
  assert.match(see('<p>&#91;Photo: the porch]</p>').join(), /private note/);
  assert.match(see('<p>Photo needed</p>').join(), /"photo needed" box/);
  assert.match(see('<figcaption>Stand-in photograph</figcaption>').join(), /stock photo/);
  assert.match(see('<span class="x" data-sample-tag>Sample</span>').join(), /something made up/);
});

test('words in a script, a style or a comment are not on the page', () => {
  const body =
    '<script>const a = "Photo needed [Jacob: x]";</script><style>/* Stand-in photograph */</style><!-- [Jacob: y] -->';
  assert.deepEqual(wrong({ html: html({ body }) }), []);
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
