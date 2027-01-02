// An address typed the way it was said (src/lib/typed-address.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pagesIn, spoken, tidied, typedAddress, withTypedAddress } from './typed-address.ts';

const SITEMAP = `<?xml version="1.0"?><urlset>
  <url><loc>https://example.org/</loc></url>
  <url><loc>https://example.org/plan-your-visit/</loc></url>
  <url><loc>https://example.org/what-we-believe/</loc><lastmod>2027-01-02</lastmod></url>
  <url><loc>https://example.org/events/easter-sunday/</loc></url>
</urlset>`;
const PAGES = pagesIn(SITEMAP);

const ask = (path: string, status = 404, method = 'GET') =>
  withTypedAddress(
    new Request(`https://example.org${path}`, { method }),
    new Response('the page', { status }),
    async () => SITEMAP,
  );

test('reads the pages from the sitemap', () => {
  assert.deepEqual(PAGES, [
    '/',
    '/plan-your-visit/',
    '/what-we-believe/',
    '/events/easter-sunday/',
  ]);
});

test('an address is the same however it is said', () => {
  for (const path of [
    '/Plan-Your-Visit/',
    '/PLANYOURVISIT/',
    '/plan%20your%20visit/',
    '/plan_your_visit./',
    '/plan-your-visit),/',
  ]) {
    assert.equal(spoken(path), 'planyourvisit', path);
    assert.equal(typedAddress(path, PAGES), '/plan-your-visit/', path);
  }
  assert.equal(typedAddress('/Events/Easter Sunday/', PAGES), '/events/easter-sunday/');
});

test('a short link is not in the sitemap, so it is asked for in small letters', () => {
  assert.equal(typedAddress('/Visit/', PAGES), '/visit/');
  assert.equal(typedAddress('/KIDS/', PAGES), '/kids/');
  assert.equal(typedAddress('/visit./', PAGES), '/visit/');
  assert.equal(tidied('/Come/Wednesday'), '/come/wednesday/');
  assert.equal(typedAddress('/Studio/', PAGES), '/studio/');
});

test('an address nobody can read stays not found, without going round in circles', () => {
  assert.equal(typedAddress('/nothing-here/', PAGES), null);
  const first = typedAddress('/Nothing Here/', PAGES);
  assert.equal(first, '/nothing-here/');
  assert.equal(typedAddress(first!, PAGES), null);
  assert.equal(typedAddress('/...../', PAGES), null);
  assert.equal(typedAddress(`/${'A'.repeat(200)}/`, PAGES), null);
});

test('files, the editor and private links are left alone', () => {
  for (const path of [
    '/_astro/Hero.AbC123.css',
    '/logo.PNG',
    '/wp-login.php',
    '/wp-login.php/',
    '/studio/structure/Page/',
    '/api/Form/',
    '/preview/Home/',
    '/private/AbCdEf/',
    '/.well-known/Thing',
  ]) {
    assert.equal(typedAddress(path, PAGES), null, path);
  }
});

test('it can only ever lead to this site', () => {
  for (const path of ['//evil.example/', '/%2F%2Fevil.example/', '/\\evil.example/']) {
    const to = typedAddress(path, PAGES);
    if (to) assert.match(to, /^\/[a-z0-9]/, path);
  }
  assert.doesNotMatch(tidied('/a%0d%0aSet-Cookie:%20x/'), /[^a-z0-9/-]/);
});

test('only a "not found" is looked at again', async () => {
  const fine = await ask('/Plan-Your-Visit/', 200);
  assert.equal(fine.status, 200);
  assert.equal(await fine.text(), 'the page');
  assert.equal((await ask('/Plan-Your-Visit/', 404, 'POST')).status, 404);
  assert.equal((await ask('/nothing-here/')).status, 404);
});

test('the answer leads to the page and keeps what follows the address', async () => {
  const found = await ask('/Plan-Your-Visit/?from=card');
  assert.equal(found.status, 302);
  assert.equal(found.headers.get('location'), '/plan-your-visit/?from=card');
});

test('the same page is found before and after the site’s own address changes', async () => {
  const review = 'https://fbc-auburn.nathanjnixon86.workers.dev';
  const own = 'https://firstauburn.org';
  // Until launch the sitemap names the review address, after it the church's own, and the site
  // answers at both all along.
  for (const named of [review, own])
    for (const asked of [review, own]) {
      const found = await withTypedAddress(
        new Request(`${asked}/PlanYourVisit`),
        new Response('', { status: 404 }),
        async () => SITEMAP.replaceAll('https://example.org', named),
      );
      assert.equal(found.status, 302, `${asked} with a sitemap of ${named}`);
      // A path and no host, so people stay at the address they typed.
      assert.equal(found.headers.get('location'), '/plan-your-visit/');
    }
});

test('without a sitemap the capitals still come out right', async () => {
  const found = await withTypedAddress(
    new Request('https://example.org/Visit/'),
    new Response('', { status: 404 }),
    () => Promise.reject(new Error('no sitemap')),
  );
  assert.equal(found.headers.get('location'), '/visit/');
});
