// Foundation, edit with care
// =============================================================================
// The review page's rules: what it asks, what it keeps, what it writes
// =============================================================================
// Before launch a site has one page, /review/, where the client looks at every
// page, answers the questions only they can answer, and approves the design
// from a phone. Everything that can be got wrong is here, with no DOM in it, so
// src/lib/review.test.ts can pin it:
//
//   1. GONE AFTER LAUNCH. reviewPaths() is the page's getStaticPaths: nothing is
//      built unless the review layer draws (CLIENT_NOTES_ACTIVE), so the
//      address is the site's ordinary "page not found" the day the site launches.
//   2. NOTHING IS LOST. Answers are kept on the client's own phone under one
//      key. Anything unreadable, or about a question since removed, is dropped
//      without taking the rest with it.
//   3. NOTHING IS SENT BY THE SITE. The last step opens an email the client
//      sends. Some mail apps cut a long link off at about 2,000 characters, so a
//      longer email is copied and pasted instead (mailLink().fits says which).
//
// What is asked lives in each site's own src/data/review.ts.
// =============================================================================

export interface ReviewPageRow {
  path: string;
  name: string;
  /** What the page is for, in a line. */
  line: string;
  /** The button's words when "Looks good" is too light for the page. */
  good?: string;
  /** What the email says beside the page once that button is pressed. */
  said?: string;
}

export interface ReviewOption {
  value: string;
  label: string;
  /** Choosing this opens a box with this label. */
  box?: string;
}

export interface ReviewQuestion {
  id: string;
  /** The pages whose notes show this question. */
  pages: string[];
  /** The question in a few words, for the email and the notes. */
  label: string;
  ask: string;
  why: string;
  picture?: 'logo';
  see?: { path: string; label: string };
  /** A short list to choose from. Without one, the question is a box (`box` is its label). */
  options?: ReviewOption[];
  box?: string;
  short?: 'number';
}

export interface ReviewPhoto {
  id: string;
  title: string;
  use: string;
  how: string;
  /** An example's file name in public/shot-examples/. */
  example?: string;
}

export interface ReviewContent {
  greeting: string;
  signature: string;
  siteLabel: string;
  subject: string;
  to: { name: string; email: string };
  /** About how long it takes, in words: "ten". */
  minutes: string;
  pages: { title: string; pages: ReviewPageRow[] }[];
  questions: ReviewQuestion[];
  photos: ReviewPhoto[];
}

export type DesignAnswer = 'yes' | 'after' | 'no';

export const DESIGN_CHOICES: { value: DesignAnswer; label: string }[] = [
  { value: 'yes', label: 'Yes, I approve the design' },
  { value: 'after', label: 'Yes, once the changes I asked for are made' },
  { value: 'no', label: 'Not yet' },
];

/** The answer every question accepts. */
export const UNSURE = 'unsure';

export interface ReviewState {
  pages: Record<string, { good?: true; change?: string }>;
  answers: Record<string, { pick?: string; words?: string }>;
  photos: Record<string, true>;
  design?: DesignAnswer;
}

export const REVIEW_PATH = '/review/';

/** getStaticPaths for src/pages/review/[...review].astro: one page before launch, none after. */
export function reviewPaths(active: boolean): { params: { review: undefined } }[] {
  return active ? [{ params: { review: undefined } }] : [];
}

/** Every page to look at, in order, without the group titles. */
export const reviewRows = (content: ReviewContent): ReviewPageRow[] =>
  content.pages.flatMap((group) => group.pages);

// ---- What is kept on the phone ---------------------------------------------------------------

export const emptyState = (): ReviewState => ({ pages: {}, answers: {}, photos: {} });

type Loose = Record<string, unknown>;
const record = (v: unknown): Loose =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Loose) : {};
const words = (v: unknown): string | undefined =>
  typeof v === 'string' && v !== '' ? v.slice(0, 5000) : undefined;

/** Saved text back to answers. Bad text, or a page or question that is gone, is simply left out. */
export function readState(raw: string | null, content: ReviewContent): ReviewState {
  const state = emptyState();
  let saved: Loose;
  try {
    saved = record(JSON.parse(raw ?? '{}'));
  } catch {
    return state;
  }
  const pages = record(saved.pages);
  for (const { path } of reviewRows(content)) {
    const row = record(pages[path]);
    if (row.good === true) state.pages[path] = { good: true };
    else if (typeof row.change === 'string')
      state.pages[path] = { change: words(row.change) ?? '' };
  }
  const answers = record(saved.answers);
  for (const q of content.questions) {
    const a = record(answers[q.id]);
    const pick =
      a.pick === UNSURE || q.options?.some((o) => o.value === a.pick)
        ? (a.pick as string)
        : undefined;
    const said = words(a.words);
    if (pick || said) {
      state.answers[q.id] = { ...(pick && { pick }), ...(said && { words: said }) };
    }
  }
  const photos = record(saved.photos);
  for (const { id } of content.photos) if (photos[id] === true) state.photos[id] = true;
  const design = DESIGN_CHOICES.find((c) => c.value === saved.design);
  if (design) state.design = design.value;
  return state;
}

/** The part of localStorage used here, so a test can hand in a broken one. */
export interface StoreLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadReview(
  store: StoreLike | null,
  key: string,
  content: ReviewContent,
): ReviewState {
  try {
    return readState(store?.getItem(key) ?? null, content);
  } catch {
    return emptyState();
  }
}

/** Keeps the answers. False when the browser will not (a private window, storage full). */
export function saveReview(store: StoreLike | null, key: string, state: ReviewState): boolean {
  try {
    if (!store) return false;
    store.setItem(key, JSON.stringify(state));
    return store.getItem(key) !== null;
  } catch {
    return false;
  }
}

// ---- How far along ---------------------------------------------------------------------------

/** A page is done when it looks good, or when they have said what to change. */
export function pageDone(state: ReviewState, path: string): boolean {
  const row = state.pages[path];
  return Boolean(row?.good || row?.change?.trim());
}

/** A question is done when it has a choice or some words. "Not sure yet" is an answer. */
export function questionDone(state: ReviewState, q: ReviewQuestion): boolean {
  const a = state.answers[q.id];
  return Boolean(a?.pick || (!q.options && a?.words?.trim()));
}

export function progress(content: ReviewContent, state: ReviewState) {
  const rows = reviewRows(content);
  const pages = rows.filter((p) => pageDone(state, p.path)).length;
  const questions = content.questions.filter((q) => questionDone(state, q)).length;
  const design = state.design ? 1 : 0;
  return {
    pages,
    pagesTotal: rows.length,
    questions,
    questionsTotal: content.questions.length,
    design,
    photos: content.photos.filter((p) => state.photos[p.id]).length,
    done: pages + questions + design,
    total: rows.length + content.questions.length + 1,
  };
}

/** Where "Carry on" goes: the first thing not done yet. */
export function nextStop(content: ReviewContent, state: ReviewState): string {
  if (reviewRows(content).some((p) => !pageDone(state, p.path))) return '#pages';
  const open = content.questions.find((q) => !questionDone(state, q));
  return open ? `#q-${open.id}` : '#send';
}

// ---- The email -------------------------------------------------------------------------------

/** Phones type curly quotes, and each one costs nine characters in a link. Straight ones cost one. */
const plain = (text: string) =>
  text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');

/** One line, so an answer typed over several lines still reads as one item. */
const oneLine = (text: string) =>
  text
    .split(/\s*\n+\s*/)
    .map((t) => t.trim())
    .filter(Boolean)
    .join('; ');

function answerText(q: ReviewQuestion, a: { pick?: string; words?: string }): string {
  const said = oneLine(a.words ?? '');
  const option = q.options?.find((o) => o.value === a.pick);
  if (!option) return said;
  return option.box && said ? `${option.label}: ${said}` : option.label;
}

/** Every page looked at: say so in a line. Otherwise name the good ones. */
function goodLines(good: ReviewPageRow[], changes: number, unseen: number): string[] {
  if (!good.length) return [];
  if (unseen) return [good.map((p) => (p.said ? `${p.name} (${p.said})` : p.name)).join(', ')];
  return [
    changes ? 'All the other pages.' : `All ${good.length} of them.`,
    ...good.filter((p) => p.said).map((p) => `${p.name}: ${p.said}.`),
  ];
}

/** The whole email, written so that it reads well to somebody who has not seen the page. */
export function composeEmail(
  content: ReviewContent,
  state: ReviewState,
): { subject: string; body: string } {
  const rows = reviewRows(content);
  const design = DESIGN_CHOICES.find((c) => c.value === state.design);
  const change = rows.filter((p) => state.pages[p.path]?.change?.trim());
  const good = rows.filter((p) => state.pages[p.path]?.good);
  const unseen = rows.filter((p) => !pageDone(state, p.path));
  const sure = content.questions.filter(
    (q) => questionDone(state, q) && state.answers[q.id]?.pick !== UNSURE,
  );
  const unsure = content.questions.filter((q) => state.answers[q.id]?.pick === UNSURE);
  const open = content.questions.filter((q) => !questionDone(state, q));
  const photos = content.photos.filter((p) => state.photos[p.id]);

  const part = (title: string, lines: string[]) =>
    lines.length ? `${title.toUpperCase()}\n${lines.join('\n')}` : '';
  const body = [
    `Hi ${content.to.name},`,
    `Here are my answers about the new website for ${content.siteLabel}.`,
    part('The design', [design ? `${design.label}.` : 'I have not decided yet.']),
    part(
      'Please change',
      change.map((p) => `- ${p.name}: ${oneLine(state.pages[p.path]?.change ?? '')}`),
    ),
    part(
      'My answers',
      sure.map((q) => `- ${q.label}: ${answerText(q, state.answers[q.id] ?? {})}`),
    ),
    part('These pages look good', goodLines(good, change.length, unseen.length)),
    part(
      'Not sure yet',
      [
        unsure
          .map((q) => {
            const said = oneLine(state.answers[q.id]?.words ?? '');
            return said ? `${q.label} (${said})` : q.label;
          })
          .join(', '),
      ].filter(Boolean),
    ),
    part(
      'Still to come',
      [
        unseen.length > 0 &&
          `Pages: ${unseen.length === rows.length ? 'all of them' : unseen.map((p) => p.name).join(', ')}`,
        open.length > 0 &&
          `Questions: ${open.length === content.questions.length ? 'all of them' : open.map((q) => q.label).join(', ')}`,
      ].filter((line) => line !== false),
    ),
    part(
      'Photos now in the shared folder',
      photos.map((p) => `- ${p.title}`),
    ),
    content.signature,
  ]
    .filter(Boolean)
    .join('\n\n');
  const headline =
    state.design === 'yes'
      ? 'I approve the design'
      : state.design === 'after'
        ? 'approved, with a few changes'
        : 'my answers';
  return { subject: `${content.subject}: ${headline}`, body: plain(body) };
}

/** The longest link every mail app opens whole (some stop at about 2,000 characters). */
export const MAIL_LINK_LIMIT = 1900;

/** What the email holds when the answers are too long for a link and have been copied instead. */
export const PASTE_HERE =
  'Press and hold just below this line, then tap Paste. Your answers are already copied.\n\n';

/** The link that opens the email. `fits` is false when the answers have to be pasted in. */
export function mailLink(
  to: string,
  email: { subject: string; body: string },
): { href: string; fits: boolean } {
  // Commas, colons, semicolons and @ may stand as they are in an email link (RFC 6068).
  const enc = (text: string) =>
    encodeURIComponent(text).replace(/%(2C|3A|3B|40)/g, (c) => decodeURIComponent(c));
  const link = (body: string) =>
    `mailto:${to}?subject=${enc(email.subject)}&body=${enc(body.replace(/\r?\n/g, '\r\n'))}`;
  const whole = link(email.body);
  const fits = whole.length <= MAIL_LINK_LIMIT;
  return { href: fits ? whole : link(PASTE_HERE), fits };
}

/** The photo list as a message to pass on to whoever takes the pictures. */
export function photoMessage(content: ReviewContent): string {
  const list = content.photos.map((p, i) => `${i + 1}. ${p.title}. ${p.how}`);
  return [`Photos for the ${content.siteLabel} website`, list.join('\n')].join('\n\n');
}
