// Safe to edit by hand
// The words on the church's sign (2027-01-02; ChurchSign.astro). The real sign by the road has rows of
// letters somebody puts up by hand. Beside the Contact form this one puts up a few words for the
// answer a visitor picks, and a thank you with their first name once the message has gone; on the
// page for a link that leads nowhere it answers what they point at.
// Pure, so the page and the browser set the same rows (church-sign.test.ts).
import { TOPIC_MATCH } from './contact-topics.ts';

/** Letters that fit on one row, spaces included, and rows for the message. */
export const SIGN_LETTERS = 13;
export const SIGN_ROWS = 2;

export interface SignSettings {
  /** Before anybody has chosen. */
  rest?: string | null;
  /** After a message has gone; the visitor's first name goes up under it. */
  thanks?: string | null;
  /** What goes up for an answer on the form, by the answer's own words. */
  answers?: { choice?: string | null; says?: string | null }[] | null;
  hide?: boolean | null;
}

export const SIGN_REST = 'Come and say hello';
export const SIGN_THANKS = 'Thank you';
export const SIGN_LOST = 'Lost? / We can help';
const SAYS: Record<string, string> = {
  visit: 'See you Sunday',
  care: 'We are here for you',
  question: 'Ask us anything',
  other: 'We are listening',
};

/**
 * Words as rows of capitals: as few rows as they fit on, and the most even of those. Null when they
 * do not fit the sign, so nothing is ever cut short. A "/" says where the second row starts.
 */
export function signRows(words: string): string[] | null {
  const set = (w: string) => w.toUpperCase().replace(/\s+/g, ' ').trim();
  const typed = words.split('/').map(set).filter(Boolean);
  if (typed.length > 1)
    return typed.length <= SIGN_ROWS && typed.every((r) => r.length <= SIGN_LETTERS) ? typed : null;
  const all = typed[0];
  if (!all) return null;
  if (all.length <= SIGN_LETTERS) return [all];
  const parts = all.split(' ');
  let best: string[] | null = null;
  for (let i = 1; i < parts.length; i++) {
    const rows = [parts.slice(0, i).join(' '), parts.slice(i).join(' ')];
    if (rows.some((r) => r.length > SIGN_LETTERS)) continue;
    const gap = (r: string[]) => Math.abs(r[0]!.length - r[1]!.length);
    if (!best || gap(rows) < gap(best)) best = rows;
  }
  return best;
}

/** For the Studio: true when the words fit the sign (or there are none), else what to tell the editor. */
export function fitsSign(words?: string | null): true | string {
  return !words?.trim() || signRows(words)
    ? true
    : `Too long for the sign. It has ${SIGN_ROWS} rows of ${SIGN_LETTERS} letters, spaces included. Type / where the second row should start.`;
}

/** The same rows as one attribute, for a link or a box the sign answers (data-sign-says). */
export function signSays(words: string): string | undefined {
  return signRows(words)?.join('|');
}

/** The sign's last line, "Sunday worship 11:00", from Church facts; null with no Sunday worship. */
export function signWorship(
  times: readonly { dayIndex: number; label: string; timeLabel: string }[],
): string | null {
  const worship = times.find((t) => t.dayIndex === 0 && /worship/i.test(t.label));
  return worship ? `Sunday worship ${worship.timeLabel.replace(/ ?[ap]m$/i, '')}` : null;
}

/** The thank you and a first name, or the thank you alone when the name is too long for the sign. */
export function signThanks(thanks: string, name: string): string[] | null {
  const first = name.trim().split(/\s+/)[0] ?? '';
  const top = signRows(thanks);
  return first && first.length <= SIGN_LETTERS && top?.length === 1
    ? [top[0]!, first.toUpperCase()]
    : top;
}

/** The rows for each answer on the form. An answer with no words of its own keeps what is up. */
export function signAnswers(
  options: readonly string[],
  settings?: SignSettings | null,
): Record<string, string[]> {
  const own = new Map(
    (settings?.answers ?? []).map((a) => [a.choice?.trim().toLowerCase(), a.says?.trim()]),
  );
  const out: Record<string, string[]> = {};
  for (const option of options) {
    const topic = Object.keys(TOPIC_MATCH).find((t) => TOPIC_MATCH[t]!.test(option));
    const rows =
      signRows(own.get(option.trim().toLowerCase()) ?? '') ?? signRows(topic ? SAYS[topic]! : '');
    if (rows) out[option] = rows;
  }
  return out;
}
