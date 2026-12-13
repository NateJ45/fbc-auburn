// Safe to edit by hand
// The "On this page" list (src/lib/page-index.ts): which H2s it collects, in what order, with which
// ids, and when a page earns it.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHIP_MAX,
  INDEX_MIN,
  beliefHeadingId,
  cardHeadingId,
  chipLabel,
  indexAllowed,
  pageIndex,
  sectionIds,
  showsIndex,
} from './page-index.ts';

/** The entries without their chip labels, for the order and id checks. */
const idsAndText = (rows: Parameters<typeof pageIndex>[0]) =>
  pageIndex(rows).map(({ id, text }) => ({ id, text }));

const block = (style: string, text: string) => ({
  _type: 'block',
  _key: text,
  style,
  children: [{ _type: 'span', text }],
});

describe('pageIndex', () => {
  it('collects section headings, card titles and body H2s in page order', () => {
    const rows = [
      { block: { _type: 'heroSection', headline: 'What we believe' }, headingId: 'page-0' },
      {
        block: { _type: 'imageTextSection', heading: 'The gospel, first' },
        headingId: 'the-gospel',
      },
      {
        block: {
          _type: 'iconCardsSection',
          cards: [{ title: 'God' }, { title: 'The Holy Spirit' }],
        },
        headingId: 'page-2',
      },
      {
        block: {
          _type: 'richTextSection',
          heading: 'Our confession',
          body: [block('h2', 'Article one'), block('normal', 'Words'), block('h3', 'A detail')],
        },
        headingId: 'page-3',
      },
      { block: { _type: 'photoBreakSection', line: 'Come as you are.' }, headingId: 'page-4' },
      { block: { _type: 'ctaBandSection', headline: 'Questions?' }, headingId: 'page-5' },
    ];
    assert.deepEqual(idsAndText(rows), [
      { id: 'the-gospel', text: 'The gospel, first' },
      { id: 'god', text: 'God' },
      { id: 'the-holy-spirit', text: 'The Holy Spirit' },
      { id: 'page-3', text: 'Our confession' },
      { id: 'article-one', text: 'Article one' },
    ]);
  });

  it('skips card titles when the cards section has its own heading (they are H3s then)', () => {
    const rows = [
      {
        block: { _type: 'iconCardsSection', heading: 'Beliefs', cards: [{ title: 'God' }] },
        headingId: 'page-1',
      },
    ];
    assert.deepEqual(idsAndText(rows), [{ id: 'page-1', text: 'Beliefs' }]);
  });

  it('numbers a repeated body heading the way PortableText does', () => {
    const rows = [
      {
        block: {
          _type: 'richTextSection',
          body: [block('h2', 'Notes'), block('h3', 'Notes'), block('h2', 'Notes')],
        },
        headingId: 'page-1',
      },
    ];
    assert.deepEqual(
      pageIndex(rows).map((e) => e.id),
      ['notes', 'notes-3'],
    );
  });

  it('is shown from INDEX_MIN headings', () => {
    const many = Array.from({ length: INDEX_MIN }, (_, i) => ({
      id: `a${i}`,
      text: `A${i}`,
      short: `A${i}`,
    }));
    assert.equal(showsIndex(many), true);
    assert.equal(showsIndex(many.slice(1)), false);
  });

  it('gives a card title a plain slug', () => {
    assert.equal(cardHeadingId("Baptism and the Lord's Supper"), 'baptism-and-the-lords-supper');
  });

  it('lists the beliefs as H2s only when the beliefs list has no heading', () => {
    const beliefs = [{ title: 'God' }, { title: 'Baptism' }];
    assert.deepEqual(
      idsAndText([{ block: { _type: 'beliefsSection', beliefs }, headingId: 'page-1' }]),
      [
        { id: 'god', text: 'God' },
        { id: 'baptism', text: 'Baptism' },
      ],
    );
    assert.deepEqual(
      idsAndText([
        { block: { _type: 'beliefsSection', heading: 'Nine things', beliefs }, headingId: 'b' },
      ]),
      [{ id: 'b', text: 'Nine things' }],
    );
  });

  it('carries a short chip label on every entry', () => {
    const rows = [{ block: { _type: 'timelineSection', heading: 'Our history' }, headingId: 'h' }];
    assert.deepEqual(pageIndex(rows), [{ id: 'h', text: 'Our history', short: 'History' }]);
  });
});

describe('chipLabel', () => {
  it('keeps a short heading, without its full stop', () => {
    assert.equal(chipLabel('Find us'), 'Find us');
    assert.equal(chipLabel('Come and see.'), 'Come and see');
  });
  it('drops a leading "Our" or "The"', () => {
    assert.equal(chipLabel('Our Baptist convictions'), 'Baptist convictions');
    assert.equal(chipLabel('The gospel, first'), 'Gospel');
  });
  it('takes the first clause when it has two words or more', () => {
    assert.equal(chipLabel('Want to help? There is a place for you.'), 'Want to help');
    assert.equal(chipLabel('Watch live, or catch up'), 'Watch live');
    assert.equal(chipLabel('Then, one step at a time'), 'Then, one step at a time');
  });
  it("uses the section's eyebrow when the heading is too long and the eyebrow is short", () => {
    assert.equal(
      chipLabel('Here to proclaim the gospel of Jesus Christ to Hamilton.', 'Who we are'),
      'Who we are',
    );
    assert.equal(
      chipLabel('Find us', 'A long eyebrow is ignored when the heading fits'),
      'Find us',
    );
  });
  it('cuts a long heading at a word, drops dangling small words and adds an ellipsis', () => {
    const label = chipLabel('Ask around Auburn and you might hear about');
    assert.equal(label, 'Ask around Auburn…');
    assert.ok(label.length <= CHIP_MAX);
  });
});

describe('page openers', () => {
  it('leaves out a porch block that opens the page, but not one further down', () => {
    const rows = [
      { block: { _type: 'watchCinemaSection', heading: 'Watch' }, headingId: 'p-0' },
      { block: { _type: 'richTextSection', heading: 'Watching live' }, headingId: 'p-1' },
      { block: { _type: 'sundaySpineSection', heading: 'Walk in with us' }, headingId: 'walk' },
    ];
    assert.deepEqual(
      pageIndex(rows).map((e) => e.id),
      ['p-1', 'walk'],
    );
    assert.deepEqual(sectionIds(rows, {}), ['p-0', 'watching-live', 'walk-in-with-us']);
  });
});

describe('indexAllowed', () => {
  it('is on for Custom pages and off for the one-job pages and Ministries', () => {
    assert.equal(indexAllowed('plan-your-visit'), true);
    assert.equal(indexAllowed('what-we-believe'), true);
    for (const slug of ['prayer', 'contact', 'ministries', 'bulletin', 'give', undefined]) {
      assert.equal(indexAllowed(slug), false, String(slug));
    }
  });
});

describe('beliefHeadingId', () => {
  it('prefixes a belief that is an H3, so it never takes a section name', () => {
    assert.equal(beliefHeadingId('Baptism', true), 'belief-baptism');
    assert.equal(beliefHeadingId('Baptism', false), 'baptism');
  });
});

describe('sectionIds', () => {
  const ZW = '\u200b\u200c\u200d';
  it('names each headed section from its heading, keeping pinned names and numbered fallbacks', () => {
    const rows = [
      { block: { _type: 'heroSection', _key: 'h', headline: 'About us' }, headingId: 'about-0' },
      {
        block: { _type: 'timelineSection', _key: 't', heading: 'Our history' },
        headingId: 'about-1',
      },
      {
        block: { _type: 'imageTextSection', _key: 'k', heading: 'Your kids' },
        headingId: 'about-2',
      },
      { block: { _type: 'spacerSection', _key: 's' }, headingId: 'about-3' },
      {
        block: { _type: 'richTextSection', _key: 'r', heading: 'Our history' },
        headingId: 'about-4',
      },
    ];
    assert.deepEqual(sectionIds(rows, { k: 'kids' }), [
      'about-0',
      'our-history',
      'kids',
      'about-3',
      'our-history-2',
    ]);
  });
  it('gives the preview the live ids (stega stripped)', () => {
    const live = [
      { block: { _type: 'faqSection', headline: 'Questions people ask' }, headingId: 'p-1' },
    ];
    const draft = [
      { block: { _type: 'faqSection', headline: `Questions people ask${ZW}` }, headingId: 'p-1' },
    ];
    assert.deepEqual(sectionIds(draft, {}), sectionIds(live, {}));
  });
  it('never takes an id the page already uses (a card title, a body H2, #questions)', () => {
    const rows = [
      { block: { _type: 'iconCardsSection', cards: [{ title: 'God' }] }, headingId: 'p-0' },
      { block: { _type: 'richTextSection', heading: 'God' }, headingId: 'p-1' },
      { block: { _type: 'richTextSection', heading: 'Questions' }, headingId: 'p-2' },
    ];
    assert.deepEqual(sectionIds(rows, {}), ['p-0', 'god-2', 'questions-2']);
  });
  it('leaves a hidden row on its numbered id', () => {
    const rows = [
      { block: { _type: 'richTextSection', heading: 'Notes' }, headingId: 'p-0', hidden: true },
    ];
    assert.deepEqual(sectionIds(rows, {}), ['p-0']);
  });
});
