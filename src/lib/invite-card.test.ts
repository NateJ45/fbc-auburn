// The invitation card's sums (src/lib/invite-card.ts), with a stand-in for the browser's measure: about
// how wide each of the two typefaces runs. What a card must never do is held here: run off its edge,
// set a word too small to read in a text message, or write over the steeple.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ART, CARD_H, CARD_W, LOOKS, cardAlt, layoutCard, wrapWords } from './invite-card.ts';
import type { CardWords } from './invite-card.ts';
import { CARD_ART } from '../../scripts/build-invite-art.mjs';

const size = (font: string) => Number(font.match(/(\d+)px/)?.[1]);
// A little wider than the real faces, so a card that passes here fits in the browser too.
const measure = (text: string, font: string) =>
  text.length * size(font) * (font.includes('Young Serif') ? 0.58 : 0.5);

const church = ['First Baptist Church of Auburn', '4241 Hamilton-Scipio Road, Hamilton'];
const CARDS: Record<string, CardWords> = {
  sunday: {
    look: 'morning',
    title: 'Come with me this Sunday.',
    from: '',
    when: 'Sunday, January 3, 11:00 am',
    lines: church,
  },
  named: {
    look: 'evening',
    title: 'Come to dinner with me.',
    from: 'Christopher-Alexander th',
    when: 'Wednesday, September 30, 6:00 pm',
    lines: [
      'Free dinner for everyone',
      'then Bible study for kids and adults at 6:30 pm',
      ...church,
    ],
  },
  long: {
    look: 'event',
    lead: 'Come with me to',
    title: 'Vacation Bible School: Under the Big Blue Sky with Everybody We Know',
    from: 'Ruth and Jim',
    when: 'Monday, September 14 to Friday, September 18, 11:30 am',
    lines: ['Fellowship Hall', ...church],
  },
  oneWord: {
    look: 'event',
    title: 'Supercalifragilisticexpialidocious',
    from: '',
    when: 'Sunday',
    lines: [],
  },
};

test('every word stays on the card and can be read at the width of a text message', () => {
  for (const [name, card] of Object.entries(CARDS)) {
    const { words, road, art } = layoutCard(card, measure);
    for (const w of words) {
      assert.ok(
        w.x + measure(w.text, w.font) <= CARD_W - 40,
        `${name}: "${w.text}" runs off the card`,
      );
      assert.ok(
        w.y > w.size * 0.7 && w.y < CARD_H - 30,
        `${name}: "${w.text}" is off the top or bottom`,
      );
      // 34 on the card is a little over 9px when the card is 300px wide.
      assert.ok(w.size >= 34, `${name}: "${w.text}" is ${w.size}`);
    }
    assert.ok(road > CARD_H * 0.6 && road < CARD_H, `${name}: the road is at ${road}`);
    assert.ok(art.x <= 0 && art.x + art.w >= CARD_W, `${name}: the church fills the width`);
    assert.ok(Math.abs(art.y + art.h - road) <= 1, `${name}: the church stands on the road`);
  }
});

test('nothing a person needs is left off', () => {
  for (const [name, card] of Object.entries(CARDS)) {
    const drawn = layoutCard(card, measure)
      .words.map((w) => w.text)
      .join(' ');
    for (const text of [card.from, card.when, ...card.lines])
      assert.ok(drawn.includes(text), `${name}: "${text}" is missing`);
  }
  const far = 'Hueston Woods State Park, 6301 Park Office Road, College Corner, OH 45003';
  const away = layoutCard({ ...CARDS.sunday, lines: [far] }, measure).words.map((w) => w.text);
  assert.ok(away.join(' ').includes(far), 'an address somewhere else takes two lines');
});

test('the words keep clear of the steeple', () => {
  for (const [name, card] of Object.entries(CARDS)) {
    if (name === 'oneWord') continue;
    const { words, road, art } = layoutCard(card, measure);
    const scale = art.w / ART.w;
    const tip = road - ART.tall * scale;
    for (const w of words.filter((w) => w.y < road)) {
      const reaches = w.x + measure(w.text, w.font) > 706 - 40;
      if (reaches) assert.ok(w.y < tip + 30, `${name}: "${w.text}" runs into the steeple`);
    }
  }
});

test('two big lines before three, and a name is always there', () => {
  const lines = (c: CardWords) =>
    layoutCard(c, measure).words.filter((w) => w.color === LOOKS[c.look].title);
  assert.equal(lines(CARDS.sunday).length, 2);
  assert.ok(lines(CARDS.sunday)[0].size >= 108);
  assert.equal(lines(CARDS.long).length <= 3, true);
  assert.ok(layoutCard(CARDS.named, measure).words.some((w) => w.text === CARDS.named.from));
  assert.deepEqual(
    wrapWords('one two three', 7, (t) => t.length),
    ['one two', 'three'],
  );
});

test('the sums match the drawing', () => {
  assert.deepEqual({ ...ART }, CARD_ART);
});

test('the colours can be read', () => {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  for (const [name, l] of Object.entries(LOOKS)) {
    for (const [on, ink] of [
      [l.sky, l.title],
      [l.sky, l.from],
      [l.road, l.when],
      [l.road, l.line],
    ])
      assert.ok(ratio(on, ink) >= 4.5, `${name}: ${ink} on ${on} is ${ratio(on, ink).toFixed(1)}`);
  }
});

test('the picture is said in words', () => {
  assert.equal(
    cardAlt({ ...CARDS.sunday, from: 'Ruth' }),
    'An invitation card with a drawing of our church: Come with me this Sunday. From Ruth. Sunday, January 3, 11:00 am. First Baptist Church of Auburn. 4241 Hamilton-Scipio Road, Hamilton.',
  );
  assert.match(cardAlt(CARDS.long), /Come with me to Vacation Bible School.*Know\./);
});
