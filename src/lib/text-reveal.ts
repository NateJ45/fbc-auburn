// Safe to edit by hand
// FBC Auburn: the pure half of the two word reveals (src/scripts/text-reveal.ts; 2026-12-13).
// Which words get one is decided here, so a unit test can pin it:
//   - a Bible verse (the Details Vault "Fade In Text Reveal", text-reveal-02): its words ink in
//     one after another as it scrolls up the screen;
//   - a gospel line (the Vault "Slide Up Text Reveal", text-reveal-01): its words rise out of
//     their own masks once it reaches the reader.
// Kept sparing on purpose (Nathan, 2026-12-13): only scripture and the gospel passages move this
// way, so the effect stays special.

/** A scripture reference somewhere in the text: "Romans 10:9", "1 John 4:19", "Psalm 126:3 (LSB)". */
const REFERENCE = /(?:^|[\s(—–-])(?:[1-3]\s?)?[A-Z][a-z]+\.?\s\d{1,3}:\d{1,3}/;

/** A paragraph that opens with a quotation mark, closes it, and ends with a reference. */
const QUOTED_VERSE = /^\s*[“"‘][\s\S]+[”"’][\s\S]{0,40}$/;

/** True when an attribution or citation names a Bible passage. */
export function isScriptureRef(text: string | null | undefined): boolean {
  return !!text && REFERENCE.test(text);
}

/** True for a typed verse in a text section: quoted words followed by a short reference. */
export function looksLikeVerse(text: string | null | undefined): boolean {
  if (!text) return false;
  const t = text.trim();
  if (!QUOTED_VERSE.test(t)) return false;
  const close = Math.max(t.lastIndexOf('”'), t.lastIndexOf('"'), t.lastIndexOf('’'));
  return close > 0 && isScriptureRef(t.slice(close + 1));
}

/** A gospel passage is long enough to read as one (a short quote or a commitment is not). */
export const GOSPEL_MIN_CHARS = 150;

/**
 * Time between one word and the next as a gospel line rises. The Vault's 30ms, but never more
 * than 900ms from the first word to the last, so a long paragraph is not left half risen while
 * someone reads it.
 */
export function riseStagger(words: number): number {
  if (words <= 1) return 0;
  return Math.min(30, 900 / (words - 1));
}

/**
 * Where a verse's word inks in, as a share of the verse's crossing of the screen (a view
 * timeline's `cover` range). The whole verse inks in between 12% and 52% of the crossing (its top
 * from about four fifths of the way down the screen to about a quarter), each word over a
 * slice of that, the next one starting a little after: the Vault's scrub from "top 80%" to
 * "top 20%", on a native scroll timeline.
 */
export function inkRange(index: number, words: number): { start: number; end: number } {
  const from = 12;
  const span = 40;
  const slice = Math.min(span, Math.max(4, (span / Math.max(words, 1)) * 3));
  const step = words > 1 ? (span - slice) / (words - 1) : 0;
  const start = from + index * step;
  return { start: round(start), end: round(start + slice) };
}

const round = (n: number) => Math.round(n * 100) / 100;
