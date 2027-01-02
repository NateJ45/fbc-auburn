// Which pictures on a page are the church's own, and which are still stand-ins (launch-pictures.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { byPlace, countPhotos, photosOn } from './launch-pictures.ts';

const pictures = [
  { _id: 'image-aaa-800x600-jpg', originalFilename: 'IMG_2041.jpg' },
  { _id: 'image-bbb-800x600-jpg', originalFilename: 'stand-in-worship-wide.jpg' },
  { _id: 'image-ccc-800x600-webp', originalFilename: 'x.webp', source: { name: 'unsplash' } },
];
const own = '<img src="https://cdn.sanity.io/images/p/production/aaa-800x600.jpg?w=800" alt="Us">';
const saved = '<img alt="" src="https://cdn.sanity.io/images/p/production/bbb-800x600.jpg?w=8">';
const example = (title = '') =>
  `<img class="shot__example" src="/shot-examples/nursery.webp" alt="${title && `Example: ${title}`}">`;
const page = (main: string) => `<body><header>${own}</header><main id="main">${main}</main></body>`;
const read = (main: string) => photosOn(page(main), pictures);

test('each picture is the church’s own, a stand-in saved in the Studio, or an example', () => {
  const photos = read(
    `<section><h1>Welcome</h1>${example()}</section><section><h2>Us</h2>${own}${saved}</section>`,
  );
  assert.deepEqual(photos, [
    { kind: 'example', place: '', wanted: '' },
    { kind: 'own', place: 'Us', wanted: '' },
    { kind: 'saved', place: 'Us', wanted: '' },
  ]);
  const stock = '<img src="https://cdn.sanity.io/images/p/production/ccc-800x600.webp">';
  assert.equal(read(stock)[0].kind, 'saved');
});

test('a place is the heading it sits under, in the words a visitor reads', () => {
  const photos = read(
    `<section><h1>Ministries</h1>${own}</section>` +
      `<section><h2 class="x">Kids &amp; <em>youth</em></h2><h3>Nursery</h3>${own}</section>` +
      `<section>${own}</section><section><h3>The pastor&#39;s &#34;door&#34;</h3>${own}</section>`,
  );
  assert.deepEqual(
    photos.map((p) => p.place),
    ['', 'Kids & youth', 'Kids & youth', `The pastor's "door"`],
  );
});

test('a stand-in names the picture it waits for, from its own words or from its label', () => {
  assert.equal(
    read(`<h2>Kids</h2>${example('The children’s room')}`)[0].wanted,
    'The children’s room',
  );
  const label = (title: string) => `<span data-stand-in="${title}">Stand-in photograph</span>`;
  const two = read(
    `<h2>Kids</h2>${own}${example()}${label('The room')}${saved}${label('The &#34;den&#34;')}`,
  );
  assert.deepEqual(
    two.map((p) => p.wanted),
    ['', 'The room', 'The "den"'],
  );
  // One label for two stand-ins: no telling whose it is.
  assert.deepEqual(
    read(`<h2>Kids</h2>${example()}${example()}${label('The room')}`).map((p) => p.wanted),
    ['', ''],
  );
});

test('a drawing, an icon and a picture nobody sees are not counted', () => {
  const none = [
    '<img src="/_astro/stone-icon-church.svg" alt="">',
    '<svg><image href="/shot-examples/x.webp"/></svg>',
    `<template>${example()}</template>`,
    `<noscript>${own}</noscript>`,
    `<!-- ${example()} -->`,
  ];
  assert.deepEqual(read(none.join('')), []);
  assert.deepEqual(photosOn('', pictures), []);
});

test('a clip counts like a picture, and the one at the top of Home is one place with its still', () => {
  const file = (hash: string) => `https://cdn.sanity.io/files/p/production/${hash}.mp4`;
  const clips = [
    ...pictures,
    { _id: 'file-ddd-mp4', originalFilename: 'stand-in-hands.mp4' },
    { _id: 'file-eee-mp4', originalFilename: 'sunday.mp4' },
  ];
  const label = '<p class="standin" data-stand-in="The sanctuary">Stand-in video</p>';
  const top = (clip: string, still = '') =>
    photosOn(
      page(`<section data-hero-video="${clip}"><h1>Welcome</h1>${still}${label}</section>`),
      clips,
    ).map((p) => [p.kind, p.wanted]);
  assert.deepEqual(top(file('ddd'), own), [['saved', 'The sanctuary']]);
  assert.deepEqual(top(file('ddd'), saved), [['saved', 'The sanctuary']]);
  assert.deepEqual(top('/shot-examples/hero-pews.mp4'), [['example', 'The sanctuary']]);
  assert.deepEqual(top(file('eee'), own), [['own', '']]);
  const card = `<h2>Last Sunday</h2><video class="x" src="/shot-examples/hands.mp4"></video>${label}`;
  assert.deepEqual(read(card), [
    { kind: 'example', place: 'Last Sunday', wanted: 'The sanctuary' },
  ]);
});

test('the count covers every page', () => {
  const pages = [
    { path: '/', photos: read(own + saved + example()) },
    { path: '/give/', photos: read(own) },
  ];
  assert.deepEqual(countPhotos(pages), { all: 4, standIns: 2 });
  assert.deepEqual(countPhotos([]), { all: 0, standIns: 0 });
});

test('places are listed one to a line, with the names that are known', () => {
  const at = (page: string, place: string, name = '') => ({ page, place, name });
  assert.equal(
    byPlace([
      at('Home', ''),
      at('Home', 'Us', 'A meal'),
      at('Home', 'Us'),
      at('Give', 'By mail'),
      at('Give', 'By mail'),
      at('Home', 'Us', 'The porch'),
    ]),
    'Home, the top.\nHome, "Us": A meal; The porch.\nGive, "By mail" (2 pictures).',
  );
});
