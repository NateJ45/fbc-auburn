// The review page: gone after launch, nothing lost, and an email that reads well cold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clientNotesActive } from './client-notes.ts';
import { isReservedSlug } from './reservedSlugs.ts';
import {
  MAIL_LINK_LIMIT,
  PASTE_HERE,
  UNSURE,
  composeEmail,
  emptyState,
  loadReview,
  mailLink,
  nextStop,
  pageDone,
  photoMessage,
  progress,
  readState,
  reviewPaths,
  reviewRows,
  saveReview,
  type ReviewState,
} from './review.ts';
import { REVIEW } from '../data/review.ts';
import { notesFor } from '../data/client-notes.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const rows = reviewRows(REVIEW);

// ---- Gone after launch -------------------------------------------------------------------------

test('after launch the page is not built, whichever way the site launches', () => {
  const at = (on: boolean, url: string) => reviewPaths(clientNotesActive(on, url)).length;
  assert.equal(at(true, 'https://fbc-auburn.nathanjnixon86.workers.dev'), 1);
  assert.equal(at(true, 'https://firstauburn.org'), 0, 'the real address alone closes it');
  assert.equal(at(false, 'https://fbc-auburn.nathanjnixon86.workers.dev'), 0, 'so does the switch');
});

test('the route builds from that rule, and keeps out of Google and the site search', () => {
  const route = read('../pages/review/[...review].astro');
  assert.match(route, /getStaticPaths = \(\) => reviewPaths\(CLIENT_NOTES_ACTIVE\)/);
  assert.match(route, /^\s*noindex$/m, 'noindex also keeps a page out of the search index');
  assert.match(read('../../astro.config.mjs'), /hiddenPagePaths\.add\('\/review'\)/);
  assert.equal(isReservedSlug('review'), true, 'a Studio page cannot take the address');
});

test('no menu, footer or page of the public site links to it', () => {
  for (const file of ['Header.astro', 'Footer.astro', 'MobileNav.tsx']) {
    let text = '';
    try {
      text = read(`../components/${file}`);
    } catch {
      continue; // This site has no such file.
    }
    assert.doesNotMatch(text, /\/review\//, file);
  }
});

// ---- What is asked -----------------------------------------------------------------------------

test('the questions are few, each has its own id, and each can be answered quickly', () => {
  assert.ok(REVIEW.questions.length <= 15, `${REVIEW.questions.length} questions`);
  assert.equal(REVIEW.photos.length, 10);
  const ids = [...REVIEW.questions, ...REVIEW.photos].map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const q of REVIEW.questions) {
    assert.ok(q.options ? q.options.length <= 4 : q.box, `${q.id} has options or a box`);
    assert.ok(q.ask.length <= 90, `${q.id} is one short question`);
    for (const p of q.pages)
      assert.ok(
        rows.some((r) => r.path === p),
        `${q.id}: ${p}`,
      );
  }
});

test('nothing private is in the public file, and no em-dash', () => {
  const text = read('../data/review.ts').replace(REVIEW.to.email, '');
  assert.doesNotMatch(text, /[\w.]+@[\w.]+\.\w+/, 'an email address');
  assert.doesNotMatch(text, /\(?\d{3}\)?[ -.]\d{3}-\d{4}/, 'a phone number');
  assert.doesNotMatch(text, /https?:\/\//, 'the shared folder’s address, or any other');
  assert.doesNotMatch(text, /\$\d/, 'a price');
  assert.doesNotMatch(JSON.stringify(REVIEW), /\u2014/);
});

test('the notes on each page are the same questions', () => {
  assert.deepEqual(
    notesFor('/give/').map((n) => n.title),
    REVIEW.questions.filter((q) => q.pages.includes('/give/')).map((q) => q.ask),
  );
});

// ---- Nothing is lost ---------------------------------------------------------------------------

const some: ReviewState = {
  pages: { '/': { good: true }, '/give/': { change: 'The van, too' } },
  answers: { stairs: { words: 'Twelve' }, fees: { pick: 'unticked' }, funds: { pick: UNSURE } },
  photos: { door: true },
  design: 'after',
};

test('answers come back exactly as they were left', () => {
  const box = new Map<string, string>();
  const store = {
    getItem: (k: string) => box.get(k) ?? null,
    setItem: (k: string, v: string) => void box.set(k, v),
  };
  assert.equal(saveReview(store, 'k', some), true);
  assert.deepEqual(loadReview(store, 'k', REVIEW), some);
  assert.deepEqual(loadReview(store, 'another', REVIEW), emptyState());
});

test('a half-typed change is kept, but the page is not done until it says something', () => {
  const state = readState(JSON.stringify({ pages: { '/about/': { change: '' } } }), REVIEW);
  assert.deepEqual(state.pages['/about/'], { change: '' });
  assert.equal(pageDone(state, '/about/'), false);
});

test('unreadable or outdated answers never take the good ones with them', () => {
  for (const bad of [null, '', 'not json', '[]', '7', '{"pages":4,"answers":[1]}']) {
    assert.deepEqual(readState(bad, REVIEW), emptyState(), String(bad));
  }
  const old = {
    ...some,
    pages: { ...some.pages, '/gone/': { good: true } },
    answers: { ...some.answers, retired: { words: 'x' }, logo: { pick: 'not-a-choice' } },
    design: 'perhaps',
  };
  const { design: _design, ...rest } = some;
  assert.deepEqual(readState(JSON.stringify(old), REVIEW), rest);
});

test('a browser that keeps nothing says so and does not break', () => {
  const broken = {
    getItem: (): string => {
      throw new Error('blocked');
    },
    setItem: () => {
      throw new Error('blocked');
    },
  };
  assert.deepEqual(loadReview(broken, 'k', REVIEW), emptyState());
  assert.equal(saveReview(broken, 'k', some), false);
  assert.equal(saveReview(null, 'k', some), false);
});

test('progress counts pages, questions and the approval; photos are a bonus', () => {
  const p = progress(REVIEW, some);
  assert.deepEqual([p.pages, p.questions, p.design, p.photos], [2, 3, 1, 1]);
  assert.equal(p.done, 6);
  assert.equal(p.total, rows.length + REVIEW.questions.length + 1);
});

test('"Carry on" goes to the first thing not done', () => {
  assert.equal(nextStop(REVIEW, emptyState()), '#pages');
  const seen: ReviewState = {
    ...emptyState(),
    pages: Object.fromEntries(rows.map((r) => [r.path, { good: true as const }])),
  };
  assert.equal(nextStop(REVIEW, seen), `#q-${REVIEW.questions[0]?.id}`);
  const all = {
    ...seen,
    answers: Object.fromEntries(REVIEW.questions.map((q) => [q.id, { pick: UNSURE }])),
  };
  assert.equal(nextStop(REVIEW, all), '#send');
});

// ---- The email ---------------------------------------------------------------------------------

test('the email reads well to somebody who has never seen the page', () => {
  const { subject, body } = composeEmail(REVIEW, {
    ...some,
    pages: { ...some.pages, '/what-we-believe/': { good: true } },
    answers: {
      ...some.answers,
      logo: { pick: 'yes' },
      leaders: { pick: 'some', words: 'One person,\nuntil I have asked' },
      events: { words: 'Men’s breakfast, Jan 9, 8 am\n\nYouth night, Jan 13' },
    },
  });
  assert.equal(subject, 'Auburn website: approved, with a few changes');
  assert.match(body, /^Hi Nathan,\n\nHere are my answers about the new website for First Baptist/);
  assert.match(body, /THE DESIGN\nYes, once the changes I asked for are made\./);
  assert.match(body, /PLEASE CHANGE\n- Give: The van, too/);
  assert.match(body, /- The logo: Yes, that is the one/);
  assert.match(body, /- The people named on Leadership: Leave somebody out: One person,; until/);
  assert.match(body, /- What is coming up: Men's breakfast, Jan 9, 8 am; Youth night, Jan 13/);
  assert.match(body, /LOOK GOOD\nHome, What we believe \(approved, word for word\)/);
  assert.match(body, /NOT SURE YET\nGiving funds/);
  assert.match(body, /STILL TO COME\nPages: Plan your visit, .+\nQuestions: Children at 9:45, /);
  assert.match(body, /PHOTOS NOW IN THE SHARED FOLDER\n- The front door/);
  assert.match(body, /\n\nJacob$/);
  assert.doesNotMatch(body, /undefined|\[object|\n\n\n/);
});

test('an empty part is left out, and a finished review says so in the subject', () => {
  const state: ReviewState = {
    pages: Object.fromEntries(rows.map((r) => [r.path, { good: true as const }])),
    answers: Object.fromEntries(
      REVIEW.questions.map((q) => [
        q.id,
        q.options ? { pick: q.options[0]?.value } : { words: 'A' },
      ]),
    ),
    photos: {},
    design: 'yes',
  };
  const { subject, body } = composeEmail(REVIEW, state);
  assert.equal(subject, 'Auburn website: I approve the design');
  assert.doesNotMatch(body, /PLEASE CHANGE|NOT SURE|STILL TO COME|PHOTOS/);
  assert.ok(
    body.includes(
      `LOOK GOOD\nAll ${rows.length} of them.\nWhat we believe: approved, word for word.`,
    ),
  );
});

test('a short email goes in the link; a long one is pasted, and the email says how', () => {
  const short = mailLink('a@b.test', { subject: 'Hi & bye', body: 'One\nTwo' });
  assert.equal(short.fits, true);
  assert.equal(short.href, 'mailto:a@b.test?subject=Hi%20%26%20bye&body=One%0D%0ATwo');

  const long = mailLink('a@b.test', { subject: 'Hi', body: 'word '.repeat(600) });
  assert.equal(long.fits, false);
  assert.ok(long.href.length <= MAIL_LINK_LIMIT);
  assert.ok(decodeURIComponent(long.href).includes(PASTE_HERE.trim()));
});

test('the photo list can be passed on', () => {
  const text = photoMessage(REVIEW);
  assert.match(text, /^Photos for the First Baptist Church of Auburn website\n\n1\. /);
  assert.equal(text.split('\n').length, 2 + REVIEW.photos.length);
});
