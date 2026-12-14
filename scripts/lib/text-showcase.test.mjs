// Safe to edit by hand
// scaffold-file: porch-pages
// The big statement content script (scripts/content/text-showcase.mjs): it places only a sentence
// already on the page, in the right spot, and a re-run changes nothing.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { STATEMENTS, TEXT_SHOWCASE_IDS, textShowcase } from '../content/text-showcase.mjs';

const ABOUT = [
  { _key: 'about-hero', _type: 'heroSection' },
  {
    _key: 'about-story',
    _type: 'richTextSection',
    body: [
      {
        _type: 'block',
        children: [
          {
            _type: 'span',
            text: 'Our desire is to be a church where individuals and families worship together. Together we seek to know Christ, make Him known, and glorify God in all that we do.',
          },
        ],
      },
    ],
  },
  { _key: 'about-building', _type: 'imageTextSection' },
  { _key: 'about-cta', _type: 'ctaBandSection' },
];

const PYV = [
  {
    _key: 'pyv-widen',
    _type: 'wideningHeroSection',
    intro: STATEMENTS['page-plan-your-visit'].statement,
  },
  { _key: 'pyv-worship', _type: 'richTextSection' },
  { _key: 'pyv-rsvp', _type: 'rsvpSection' },
];

describe('text showcase content script', () => {
  it('covers About and Plan your visit', () => {
    assert.deepEqual(TEXT_SHOWCASE_IDS, ['aboutPage', 'page-plan-your-visit']);
  });

  it('puts About’s statement just before the closing band, in the page’s own words', () => {
    const next = textShowcase({ _id: 'aboutPage', pageBuilder: ABOUT });
    assert.deepEqual(
      next.map((b) => b._key),
      ['about-hero', 'about-story', 'about-building', 'about-statement', 'about-cta'],
    );
    assert.equal(next[3]._type, 'textShowcaseSection');
    assert.equal(next[3].statement, STATEMENTS.aboutPage.statement);
  });

  it('puts the welcome just before the RSVP form on Plan your visit', () => {
    const next = textShowcase({ _id: 'page-plan-your-visit', pageBuilder: PYV });
    assert.deepEqual(
      next.map((b) => b._key),
      ['pyv-widen', 'pyv-worship', 'pyv-statement', 'pyv-rsvp'],
    );
  });

  it('matches across curly and straight apostrophes', () => {
    const doc = {
      _id: 'aboutPage',
      pageBuilder: [{ _key: 'x', _type: 'quoteSection', quote: STATEMENTS.aboutPage.statement }],
    };
    assert.equal(textShowcase(doc).at(-1)._key, 'about-statement');
  });

  it('skips a page that no longer says the sentence, and invents nothing', () => {
    const doc = { _id: 'aboutPage', pageBuilder: [{ _key: 'about-cta', _type: 'ctaBandSection' }] };
    assert.equal(textShowcase(doc), null);
  });

  it('changes nothing on a second run, or on another page', () => {
    const once = textShowcase({ _id: 'aboutPage', pageBuilder: ABOUT });
    assert.equal(textShowcase({ _id: 'aboutPage', pageBuilder: once }), null);
    assert.equal(textShowcase({ _id: 'page-give', pageBuilder: ABOUT }), null);
  });
});
