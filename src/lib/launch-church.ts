// Safe to edit by hand
// =============================================================================
// What the church still has to settle before launch, read from the published content (2027-01-02)
// =============================================================================
// One reading for two lists: `npm run launch:check` (scripts/launch.mjs), which Nathan reads, and
// "Your setup checklist" on Studio Home (studio-launch.ts), which Pastor Jacob reads. Nothing here is
// a list to keep up to date: every line comes from the documents themselves, and goes when they
// change. Pure, no Sanity and no network, so launch-church.test.ts can ask it anything.
//
// `stops` means the launch command refuses while the line is there, unless Nathan names it with
// --accept. Keep it for what a visitor would see and be misled by. The rest is worth doing.
// =============================================================================
import { isSample } from './sample-content.ts';
import { isHidden, withoutHidden } from './section-hidden.ts';
import { isStandInPhoto } from './stand-in.ts';
import { hasNote, isUnfinishedName } from './unfinished.ts';

export type Doc = Record<string, unknown>;

/** A picture or a clip in the content library (an image or file asset), as the check reads it. */
export interface Picture {
  _id: string;
  originalFilename?: string | null;
  source?: { name?: string | null } | null;
}

/** One line of the launch check. */
export interface LaunchLine {
  /** What `--accept "..."` calls it. */
  name: string;
  /** The launch waits for this, unless Nathan accepts it. */
  stops: boolean;
  /** It cannot be accepted either: it has to be settled first. */
  firm?: true;
  what: string;
  where: string;
  /** What to do about it. */
  todo: string;
  /** A command to run for it, printed on a line of its own. */
  run?: string;
}

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const slugOf = (d: Doc): string => text((d.slug as Doc | undefined)?.current ?? d.slug);
export const plural = (n: number, one: string, many = `${one}s`): string =>
  `${n} ${n === 1 ? one : many}`;
const listed = (all: string[]): string =>
  all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`;

/** Published, and not put away in the Studio's archive. */
export const isOnSite = (d: Doc): boolean =>
  !text(d._id).startsWith('drafts.') && d.archived !== true;

/** An event, post or sermon of the church's own: on the site, named, not a sample, not a note. */
const isOwn = (type: string) => (d: Doc) =>
  d._type === type &&
  isOnSite(d) &&
  text(d.title) !== '' &&
  !isUnfinishedName(d.title) &&
  !isSample(text(d._id));

export const ownEvents = (docs: Doc[]): Doc[] =>
  docs.filter(isOwn('event')).filter((d) => d.cancelled !== true);
export const ownPosts = (docs: Doc[]): Doc[] => docs.filter(isOwn('journalEntry'));
export const ownSermons = (docs: Doc[]): Doc[] => docs.filter(isOwn('sermon'));
export const samples = (docs: Doc[], type: string): Doc[] =>
  docs.filter(
    (d) => d._type === type && isSample(text(d._id)) && !text(d._id).startsWith('drafts.'),
  );
export const bulletins = (docs: Doc[]): Doc[] =>
  docs.filter((d) => d._type === 'download' && d.category === 'bulletin' && isOnSite(d));
export const leaders = (docs: Doc[]): Doc[] =>
  docs.filter((d) => d._type === 'person' && isOnSite(d));
export const withoutPhoto = (people: Doc[]): Doc[] =>
  people.filter((p) => !(p.photo as Doc | undefined)?.asset);
/** Pages put away in the Studio's archive: not on the site, so nothing in them can hold it up. */
export const putAway = (docs: Doc[]): Doc[] =>
  docs.filter(
    (d) => d._type === 'page' && d.archived === true && !text(d._id).startsWith('drafts.'),
  );

const SINGLES: Record<string, [name: string, path: string]> = {
  homePage: ['Home', '/'],
  aboutPage: ['About', '/about/'],
  contactPage: ['Contact', '/contact/'],
  journalPage: ['News and notes', '/journal/'],
  sermonsPage: ['Sermons', '/sermons/'],
  privacyPage: ['Privacy', '/privacy/'],
  notFoundPage: ['The "page not found" page', '/404/'],
};
const FOLDERS: Record<string, string> = {
  page: '/',
  event: '/events/',
  journalEntry: '/journal/',
  sermon: '/sermons/',
};

/** The page a document is, or null when it has no page of its own. */
export function pageOf(d: Doc): { name: string; path: string } | null {
  const single = SINGLES[text(d._type)];
  if (single) return { name: single[0], path: single[1] };
  const folder = FOLDERS[text(d._type)];
  const slug = slugOf(d);
  return folder && slug ? { name: text(d.title) || slug, path: `${folder}${slug}/` } : null;
}

/** The sections of a page a visitor sees, in order. */
const sectionsOf = (page: Doc | undefined): Doc[] =>
  Array.isArray(page?.pageBuilder) ? withoutHidden(page.pageBuilder as Doc[]) : [];

/**
 * What a page tells a visitor while it has nothing to show, in its own words: every one of them,
 * in quotes, because a page can say it twice. Studio fields, so they are read and not guessed.
 */
function wordsWhenEmpty(docs: Doc[], path: string): string {
  const page = docs.find((d) => pageOf(d)?.path === path && isOnSite(d));
  return listed(
    sectionsOf(page)
      .flatMap((b) => [text(b.fallback), text(b.emptyText)])
      .filter(Boolean)
      .map((words) => `"${words}"`),
  );
}

/**
 * Walk everything inside a document, telling `see` which block of the page each thing is in. A
 * section hidden in the Studio is not on the site, so it is passed over.
 */
function walk(v: unknown, see: (v: unknown, block: Doc | null) => void, block: Doc | null = null) {
  if (isHidden(v)) return;
  see(v, block);
  if (Array.isArray(v)) for (const x of v) walk(x, see, block);
  else if (v && typeof v === 'object') {
    const here = /Section$/.test(text((v as Doc)._type)) ? (v as Doc) : block;
    for (const x of Object.values(v)) walk(x, see, here);
  }
}

/** Where a picture sits, in words: 'the top of Home'. */
function placeOf(page: string, block: Doc | null): string {
  const title = text(block?.heading) || text(block?.title);
  if (block?._type === 'heroSection') return `the top of ${page}`;
  return title ? `"${title}" on ${page}` : page;
}

const assetOf = (v: unknown): string =>
  text(((v as Doc | null | undefined)?.asset as Doc | undefined)?._ref);
const stockOf = (pictures: Picture[]) =>
  new Map(pictures.filter((p) => isStandInPhoto({ asset: p })).map((p) => [p._id, p] as const));
const isHomeTop = (path: string, block: Doc | null) =>
  path === '/' && block?._type === 'heroSection';

/** What a visitor meets at the top of Home once the notes are off, as HomeHero.astro draws it. */
export interface HomeTop {
  /** `dusk` is the drawing of the church with its lights on; `nothing` is plain brown. */
  shows: 'photo' | 'clip' | 'dusk' | 'nothing' | 'stock';
  /** With `stock`: the church's own clip plays over the stock picture. */
  clip: boolean;
  /** This copy of the website can draw the church at dusk, so it is one of the ways out. */
  dusk: boolean;
  /**
   * What everybody sees there until launch, with no label: the shot list's example
   * (src/data/shot-list.ts). It goes with the notes. launch.mjs fills it in.
   */
  example?: 'clip' | 'photo';
}

/**
 * Which of them it is. There are three ways out of the stock photo (the church's own photo or clip,
 * the drawing, no picture) and the choice is Nathan's: this only says which one is in force.
 * `dusk` is false for a website that cannot draw it, where the choice would change nothing.
 */
export function homeTop(docs: Doc[], pictures: Picture[], dusk = true): HomeTop {
  const home = docs.find((d) => pageOf(d)?.path === '/' && isOnSite(d));
  const hero = sectionsOf(home).find((b) => b._type === 'heroSection');
  const stock = stockOf(pictures);
  const still = assetOf(hero?.backgroundImage);
  const clips = [hero?.backgroundVideo, hero?.backgroundVideoPhone].map(assetOf).filter(Boolean);
  const own = clips.length > 0 && !clips.some((c) => stock.has(c));
  const shows = (): HomeTop['shows'] => {
    // The photo and the clips stay saved under the drawing, and are not drawn.
    if (dusk && hero?.scene === 'dusk') return 'dusk';
    // The still picture is there first, and is all that a visitor with motion off gets.
    if (stock.has(still) || (clips.length > 0 && !own)) return 'stock';
    if (own) return 'clip';
    return still ? 'photo' : 'nothing';
  };
  return { shows: shows(), clip: own, dusk };
}

const TOP_NOW: Record<Exclude<HomeTop['shows'], 'stock'>, string> = {
  photo: "The top of Home shows the church's own photo",
  clip: "The top of Home plays the church's own clip",
  dusk: 'The top of Home shows the drawing of the church at dusk',
  nothing: 'The top of Home has no picture, so the welcome stands on plain brown',
};

/** Every stock picture on a page of the site, once for each place it sits. Home's top is homeTop's. */
export function stockPhotos(docs: Doc[], pictures: Picture[]) {
  const stock = stockOf(pictures);
  const found: { file: string; page: string; place: string; path: string; block: string }[] = [];
  for (const d of docs) {
    const page = pageOf(d);
    // A sample goes as a whole, its picture with it.
    if (!page || !isOnSite(d) || isSample(text(d._id))) continue;
    walk(d, (v, block) => {
      const ref = assetOf(v);
      const pic = stock.get(ref);
      if (!pic || isHomeTop(page.path, block)) return;
      const place = placeOf(page.name, block);
      if (!found.some((f) => f.place === place))
        found.push({
          file: pic.originalFilename ?? ref,
          page: page.name,
          place,
          path: page.path,
          block: text(block?._type),
        });
    });
  }
  return found;
}

const SAMPLES_OUT =
  'node scripts/content/sample-content.mjs --remove ../_backups/fbc-auburn-samples';

/**
 * The church's list, worst first. `questions` is how many the review page still asks.
 */
export function churchLines(
  docs: Doc[],
  pictures: Picture[],
  questions = 0,
  top = homeTop(docs, pictures),
): LaunchLine[] {
  const lines: LaunchLine[] = [];
  const add = (
    name: string,
    stops: boolean,
    what: string,
    where: string,
    todo: string,
    run?: string,
  ) => lines.push({ name, stops, what, where, todo, ...(run ? { run } : {}) });

  if (top.shows === 'stock')
    lines.push({
      name: 'home photo',
      stops: true,
      firm: true,
      what: 'A stock photo stands in for the church at the top of Home.',
      where: top.clip
        ? "Home (/). The church's own clip plays over it, but the stock picture is there first, and it is all that visitors with motion turned off ever see."
        : top.example
          ? `Home (/). Today everybody sees an example ${top.example} of other people there, and nothing on the page says so. At launch the example goes, and the stock picture saved in the Studio takes its place, with the words "Stand-in photograph" on it.`
          : 'Home (/). Everybody sees the stock picture saved in the Studio, with the words "Stand-in photograph" on it.',
      todo: top.clip
        ? "Put the church's own photo under the clip, or take the picture out: Studio > Home, the first section."
        : `Nathan picks one, with Jacob: the church's own photo or clip${top.dusk ? ', the drawing of the church at dusk,' : ','} or no picture. Studio > Home, the first section.`,
    });
  for (const s of stockPhotos(docs, pictures)) {
    // The Last Sunday card is left out of the page until there is a message to play, and a
    // message with a picture of its own (or a YouTube one) never uses this photo.
    if (s.block === 'watchSection') {
      add(
        'message photo',
        false,
        'The first message could have a stock photo behind it.',
        `${s.place}. That card stays off the page until a message is posted, and uses the photo if the message has no picture of its own.`,
        'Put a photo of the sanctuary there before the first message goes up.',
      );
      continue;
    }
    add(
      `photo on ${s.path}`,
      true,
      `A stock photo stands in for the church at ${s.place}.`,
      `${s.page} (${s.path}). After launch every visitor would see it.`,
      "Put the church's own photo there in the Studio, or take the picture out.",
    );
  }

  const events = samples(docs, 'event');
  if (events.length)
    add(
      'sample events',
      true,
      `${plural(events.length, 'made-up event')} ${events.length === 1 ? 'is' : 'are'} on the calendar.`,
      `Home, Events and their own pages: ${listed(events.map((d) => text(d.title)))}.`,
      'On the day, take them down. This saves a copy and shows what would go; --apply does it.',
      SAMPLES_OUT,
    );
  const posts = samples(docs, 'journalEntry');
  if (posts.length)
    add(
      'sample posts',
      true,
      `${plural(posts.length, 'made-up post')} ${posts.length === 1 ? 'is' : 'are'} in News and notes.`,
      `/journal/ and their own pages: ${listed(posts.map((d) => text(d.title)))}.`,
      events.length
        ? 'The same command takes the events and the posts down together.'
        : 'On the day, take them down. This saves a copy and shows what would go; --apply does it.',
      events.length ? undefined : SAMPLES_OUT,
    );
  const later = (made: Doc[]) => (made.length ? 'Once the samples go, ' : '');
  const rest = docs.filter(
    (d) => isSample(text(d._id)) && d._type !== 'event' && d._type !== 'journalEntry',
  );
  if (rest.length)
    add(
      'sample others',
      true,
      `${plural(rest.length, 'more made-up thing')} ${rest.length === 1 ? 'is' : 'are'} on the site.`,
      `${listed(rest.map((d) => text(d.title) || text(d.name) || text(d._id)))}.`,
      'Delete each one in the Studio on the day.',
    );

  for (const d of docs) {
    const page = pageOf(d);
    const blocks = d.pageBuilder;
    if (d._type === 'page' && page && isOnSite(d) && !(Array.isArray(blocks) && blocks.length))
      add(
        `empty page ${page.path}`,
        true,
        `"${page.name}" has nothing on it.`,
        page.path,
        'Write it, or put it away: Studio > Pages > the page > Archive.',
      );
  }

  if (!ownEvents(docs).length) {
    const words = wordsWhenEmpty(docs, '/events/');
    add(
      'events',
      false,
      "None of the church's own events is on the calendar.",
      `${later(events)}/events/ shows every Sunday and Wednesday${words ? `, and tells visitors: ${words}` : '.'}`,
      'Jacob adds the first five in the Studio, or sends the name, day, time and place of each.',
    );
  }
  if (!ownPosts(docs).length) {
    const words = wordsWhenEmpty(docs, '/journal/');
    add(
      'news',
      false,
      'News and notes has no post of its own.',
      `${later(posts)}/journal/ ${words ? `tells visitors: ${words}` : 'is empty.'}`,
      'One short post from Jacob on the day ("Our new website is here") is enough.',
    );
  }
  if (!ownSermons(docs).length) {
    const words = wordsWhenEmpty(docs, '/sermons/');
    add(
      'sermons',
      false,
      'No message has been posted yet.',
      words ? `/sermons/ tells visitors: ${words}` : '/sermons/ says how to watch.',
      `Jacob posts the first one in the Studio.${words ? ' Until then, check that those words still hold.' : ''}`,
    );
  }
  const bare = withoutPhoto(leaders(docs));
  if (bare.length)
    add(
      'leaders',
      false,
      `${plural(bare.length, 'leader')} ${bare.length === 1 ? 'has' : 'have'} no photo.`,
      '/leadership/ shows a drawing or their initials until a photo comes.',
      'Jacob sends the photos, with a yes from each person in them.',
    );
  if (!bulletins(docs).length)
    add(
      'bulletin',
      false,
      'No bulletin has been uploaded yet.',
      '/bulletin/ says that the order of service will be there with the bulletin.',
      "Jacob uploads this week's: Studio > Home > Upload the bulletin.",
    );

  for (const d of docs) {
    const page = pageOf(d);
    // The example sermon is named by its note, so it has no page; the sermons line covers it.
    if (!page || !isOnSite(d) || isUnfinishedName(d.title)) continue;
    let notes = 0;
    walk(d, (v) => {
      if (typeof v === 'string' && hasNote(v)) notes += 1;
    });
    if (notes)
      add(
        `notes on ${page.path}`,
        false,
        `${plural(notes, 'note')} in square brackets on "${page.name}".`,
        `${page.path} Visitors do not see ${notes === 1 ? 'it' : 'them'}: the words are left out.`,
        'Answer it in the Studio and take the brackets away.',
      );
  }

  if (questions)
    add(
      'questions',
      false,
      `${plural(questions, 'question')} for Jacob ${questions === 1 ? 'is' : 'are'} still open.`,
      '/review/, the page he answers them on. It goes away at launch.',
      'Put each answer on the site as it comes, then take its question out of src/data/review.ts.',
    );

  return lines.sort((a, b) => Number(b.stops) - Number(a.stops));
}

/** What the check looked for and did not find, so a short list is known to be a full one. */
export function churchOk(docs: Doc[], lines: LaunchLine[], top: HomeTop): string[] {
  const ok: string[] = top.shows === 'stock' ? [] : [TOP_NOW[top.shows]];
  const none = (start: string) => !lines.some((l) => l.name.startsWith(start));
  if (none('sample ')) ok.push('Nothing made up is on the site');
  if (none('home photo') && none('photo on')) ok.push('No stock photo is on a page');
  if (none('empty page')) ok.push('Every page has something on it');
  if (none('notes on')) ok.push('No page on the site has a note in square brackets left in it');
  const away = putAway(docs).map((d) => text(d.title));
  if (away.length) ok.push(`Put away in the Studio, so nobody sees them: ${listed(away)}`);
  return ok;
}
