// Safe to edit by hand
// =============================================================================
// invite-card.ts - the invitation card, drawn in the browser (2027-01-02)
// =============================================================================
// FBC Auburn only. /invite/ draws one card as the member chooses, and that one picture is what is
// shown, saved, shared and printed: nobody sends something they have not seen. Invitations go out
// from the member's own phone, so the picture is made there too and nothing is uploaded.
//
// The card is the church itself: the words in the sky, the brick church under them (the drawing from
// About, scripts/lib/church-scene.mjs) and the facts on the road out front, which is the address.
//
//   morning   this Sunday: the page's cream ground
//   evening   a Wednesday night: the same church with its lights on
//   event     anything on the calendar: a sand sky, and the event's own name in the title
//
// layoutCard() is the sums and has no browser in it, so invite-card.test.ts can hold it to the rules:
// nothing runs off the card, a long title gets smaller before it gets a fourth line, and every word
// can still be read at the width of a text message (300px, so nothing under 34 on this 1080 card).

export const CARD_W = 1080;
export const CARD_H = 1350;
/**
 * The drawn church (src/assets/brand/invite/card-*.svg), in the scene's own units: how big the picture
 * is, where its steeple stands in it, and how high the steeple is above the foot of the road. Written by
 * scripts/build-invite-art.mjs, which fails if these and the drawing disagree.
 */
export const ART = { w: 1200, h: 602, steeple: 760, tall: 580 } as const;
/** Where the steeple stands on the card: right of the middle, with the whole red cross in view. */
const STEEPLE_X = 706;
/** The church's size on the card. Long words make it smaller, down to where it still fills the card. */
const BIGGEST = 1.25;
const SMALLEST = 0.95;

export type CardLook = 'morning' | 'evening' | 'event';

export interface CardWords {
  look: CardLook;
  /** Above an event's name: "Come with me to". */
  lead?: string;
  /** "Come with me this Sunday.", or the event's name. */
  title: string;
  /** The first name it is from, or ''. Already cleaned (inviteName). */
  from: string;
  /** "Sunday, January 3, 11:00 am" */
  when: string;
  /** What is on, who and where, a line each. */
  lines: string[];
}

interface Look {
  sky: string;
  title: string;
  from: string;
  road: string;
  when: string;
  line: string;
}

/** The church's own colours (DESIGN.md), by look. Every pair is at least 4.5 to 1. */
export const LOOKS: Record<CardLook, Look> = {
  morning: {
    sky: '#FBF6EF',
    title: '#2B130B',
    from: '#8E3519',
    road: '#33170E',
    when: '#FFFFFF',
    line: '#E3BFA6',
  },
  evening: {
    sky: '#1F0D07',
    title: '#FBF6EF',
    from: '#F6D08A',
    road: '#33170E',
    when: '#FFFFFF',
    line: '#E3BFA6',
  },
  event: {
    sky: '#F1E8DE',
    title: '#8E3519',
    from: '#2B130B',
    road: '#33170E',
    when: '#FFFFFF',
    line: '#E3BFA6',
  },
};

/** Type on the card. The families are the site's own (src/styles/auburn.css). */
export const SERIF = '"Young Serif", Georgia, serif';
export const SANS = '"Familjen Grotesk Variable", system-ui, sans-serif';

export interface Drawn {
  text: string;
  x: number;
  /** The baseline. */
  y: number;
  size: number;
  /** A canvas font, ready to use. */
  font: string;
  color: string;
}

export interface CardLayout {
  words: Drawn[];
  /** The top of the road, where the facts begin. */
  road: number;
  /** Where the church picture goes. */
  art: { x: number; y: number; w: number; h: number };
}

/** How wide `text` is in `font`. The browser's own measure, or a test's. */
export type Measure = (text: string, font: string) => number;

const MARGIN = 76;
const FULL = CARD_W - MARGIN * 2;
/** Words that end left of this stand beside the steeple and may come down past its tip. */
const BESIDE_STEEPLE = STEEPLE_X - 66;
/** [size, lines allowed]: two big lines before three, and three before anything gets small. */
const TITLES: [size: number, lines: number][] = [
  [132, 2],
  [124, 2],
  [116, 2],
  [108, 2],
  [104, 3],
  [96, 3],
  [88, 3],
  [80, 3],
  [72, 3],
  [64, 3],
  [58, 3],
];
const LEAD_SIZE = 62;
const FROM_SIZES = [84, 74, 64, 56, 48, 42, 38, 34];
const WHEN_SIZES = [54, 50, 46, 42, 38, 34];
const LINE_SIZES = [39, 37, 35, 34];

/** Break words into lines no wider than `max`. A single word that is wider keeps its own line. */
export function wrapWords(text: string, max: number, width: (t: string) => number): string[] {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && width(next) > max) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/**
 * The biggest of `sizes` at which the words fit on one line. Words too long for that at the smallest
 * size (an address somewhere else) take two lines, and only past that do they end in three dots.
 */
function fit(
  text: string,
  sizes: readonly number[],
  max: number,
  font: (size: number) => string,
  measure: Measure,
): { size: number; lines: string[] } {
  const big = sizes.find((size) => measure(text, font(size)) <= max);
  if (big) return { size: big, lines: [text] };
  const size = sizes[sizes.length - 1];
  const lines = wrapWords(text, max, (t) => measure(t, font(size)));
  if (lines.length <= 2) return { size, lines };
  return { size, lines: [lines[0], `${lines[1].replace(/[\s,.;:]+$/, '')}…`] };
}

/** Place every word on the card. */
export function layoutCard(card: CardWords, measure: Measure): CardLayout {
  const look = LOOKS[card.look];
  const words: Drawn[] = [];
  const serif = (size: number) => `400 ${size}px ${SERIF}`;
  const bold = (size: number) => `600 ${size}px ${SANS}`;
  const plain = (size: number) => `500 ${size}px ${SANS}`;

  // The facts, from the foot of the card up, so the road is as deep as what is written on it.
  const facts: Drawn[] = [];
  const small = card.lines.filter(Boolean).flatMap((text) => {
    const f = fit(text, LINE_SIZES, FULL, plain, measure);
    return f.lines.map((line) => ({ text: line, size: f.size }));
  });
  const when = fit(card.when, WHEN_SIZES, FULL, bold, measure);
  let y = CARD_H - 62;
  for (const l of small.reverse()) {
    facts.unshift({
      text: l.text,
      x: MARGIN,
      y,
      size: l.size,
      font: plain(l.size),
      color: look.line,
    });
    y -= 52;
  }
  if (small.length) y -= 8;
  for (const text of [...when.lines].reverse()) {
    facts.unshift({ text, x: MARGIN, y, size: when.size, font: bold(when.size), color: look.when });
    y -= when.size * 1.15;
  }
  const road = Math.round(y + when.size * 0.15 - 26);

  // The words in the sky, as big as leaves the church its room: two sizes that pull against each
  // other, so the first title size that gives the steeple space wins.
  let scale: number = SMALLEST;
  for (const [step, most] of TITLES) {
    words.length = 0;
    let size = step;
    const width = (t: string) => measure(t, serif(size));
    const lines = wrapWords(card.title, FULL, width);
    const last = step === TITLES[TITLES.length - 1][0];
    const widest = Math.max(...lines.map(width));
    if (!last && (lines.length > most || widest > FULL)) continue;
    // One very long word: as big as gets it onto the card.
    if (widest > FULL) size = Math.floor((size * FULL) / widest);
    if (lines.length > 3) lines[2] = `${lines[2].replace(/[\s,.;:]+$/, '')}…`;
    let top = 76;
    // How far down the words come where the steeple stands.
    let low = 0;
    const put = (text: string, px: number, color: string, drop: number, wide: number) => {
      words.push({ text, x: MARGIN, y: top + px * 0.84, size: px, font: serif(px), color });
      if (MARGIN + wide > BESIDE_STEEPLE) low = top + px * 1.08;
      top += px * drop;
    };
    if (card.lead) put(card.lead, LEAD_SIZE, look.from, 1.3, measure(card.lead, serif(LEAD_SIZE)));
    for (const text of lines.slice(0, 3)) put(text, size, look.title, 1.06, width(text));
    if (card.from) {
      top += 20;
      const f = fit(card.from, FROM_SIZES, BESIDE_STEEPLE - MARGIN, serif, measure);
      put(f.lines[0], f.size, look.from, 1.06, 0);
    }
    scale = Math.min(BIGGEST, (road - low - 18) / ART.tall);
    if (scale >= SMALLEST || last) break;
  }
  scale = Math.max(scale, SMALLEST);
  const art = {
    x: Math.round(STEEPLE_X - ART.steeple * scale),
    y: Math.round(road - ART.h * scale),
    w: Math.round(ART.w * scale),
    h: Math.round(ART.h * scale),
  };
  return { words: [...words, ...facts], road, art };
}

/** Draw the card. `art` is the look's church picture, already loaded; fonts must be ready too. */
export function paintCard(
  ctx: CanvasRenderingContext2D,
  card: CardWords,
  art: CanvasImageSource,
): CardLayout {
  const look = LOOKS[card.look];
  const layout = layoutCard(card, (text, font) => {
    ctx.font = font;
    return ctx.measureText(text).width;
  });
  ctx.fillStyle = look.sky;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.drawImage(art, layout.art.x, layout.art.y, layout.art.w, layout.art.h);
  ctx.fillStyle = look.road;
  ctx.fillRect(0, layout.road - 1, CARD_W, CARD_H - layout.road + 1);
  ctx.textBaseline = 'alphabetic';
  for (const w of layout.words) {
    ctx.font = w.font;
    ctx.fillStyle = w.color;
    ctx.fillText(w.text, w.x, w.y);
  }
  return layout;
}

/** The card in words, for the picture's alt text. */
export function cardAlt(card: CardWords): string {
  const from = card.from ? ` From ${card.from}.` : '';
  const title = card.lead ? `${card.lead} ${card.title}.` : card.title;
  return `An invitation card with a drawing of our church: ${title}${from} ${[card.when, ...card.lines].filter(Boolean).join('. ')}.`;
}
