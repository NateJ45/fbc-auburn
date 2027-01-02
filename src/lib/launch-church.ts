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
import { byPlace, type PagePhotos } from './launch-pictures.ts';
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

/** Walk everything inside a document. A section hidden in the Studio is not on the site. */
function walk(v: unknown, see: (v: unknown) => void) {
  if (isHidden(v)) return;
  see(v);
  if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x, see);
}

const assetOf = (v: unknown): string =>
  text(((v as Doc | null | undefined)?.asset as Doc | undefined)?._ref);

/** What the Studio holds for the top of Home. */
export type HomeTop = 'photo' | 'clip' | 'stand-in' | 'nothing';

/** Which of them it is. Only the church's own photo or clip settles it (Nathan, January 2, 2027). */
export function homeTop(docs: Doc[], pictures: Picture[]): HomeTop {
  const home = docs.find((d) => pageOf(d)?.path === '/' && isOnSite(d));
  const hero = sectionsOf(home).find((b) => b._type === 'heroSection');
  const standIns = new Set(pictures.filter((p) => isStandInPhoto({ asset: p })).map((p) => p._id));
  const still = assetOf(hero?.backgroundImage);
  const clips = [hero?.backgroundVideo, hero?.backgroundVideoPhone].map(assetOf).filter(Boolean);
  if (clips.some((c) => !standIns.has(c))) return 'clip';
  if (still && !standIns.has(still)) return 'photo';
  return still || clips.length ? 'stand-in' : 'nothing';
}

const TOP_NOW: Partial<Record<HomeTop, string>> = {
  photo: "The top of Home shows the church's own photo",
  clip: "The top of Home plays the church's own clip",
};

const SAMPLES_OUT =
  'node scripts/content/sample-content.mjs --remove ../_backups/fbc-auburn-samples';

/**
 * The church's list, worst first. `questions` is how many the review page still asks, and `pages`
 * the pictures on the site as it is now (launch-pictures.ts).
 */
export function churchLines(
  docs: Doc[],
  pictures: Picture[],
  questions = 0,
  pages: PagePhotos[] = [],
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

  // The pictures. Launch takes every stand-in out by itself, one saved in the Studio too
  // (withoutStandIns, stand-in.ts), and its place closes. The pages say which there are.
  const nameOf = new Map(docs.flatMap((d) => pageOf(d) ?? []).map((p) => [p.path, p.name]));
  const standIns = pages.flatMap(({ path, photos }) =>
    photos
      .filter((p) => p.standIn)
      .map((p) => ({
        path,
        page: nameOf.get(path) ?? path,
        place: p.place,
        // The shot list speaks to Jacob ("You with a coffee"), and this list to Nathan.
        name: p.wanted.replace(/^You\b/, 'Jacob'),
      })),
  );
  const top = homeTop(docs, pictures);
  const settled = top === 'photo' || top === 'clip';
  const isTop = (s: { path: string; place: string }) => s.path === '/' && s.place === '';
  if (!settled)
    add(
      'home photo',
      true,
      "The top of Home does not show the church's own photo or clip yet.",
      standIns.some(isTop)
        ? 'Home (/). A stand-in holds the place today. At launch it goes, and the welcome stands on plain brown.'
        : 'Home (/). The welcome stands on plain brown.',
      'It goes in the Studio: Studio > Home > Opening banner > Pictures.',
    );
  const rest = standIns.filter((s) => settled || !isTop(s));
  const more = settled ? '' : 'more ';
  if (rest.length)
    add(
      'stand-ins',
      true,
      rest.length === 1
        ? `1 ${more}picture is a stand-in. At launch it goes, and the words close the gap.`
        : `${rest.length} ${more}pictures are stand-ins. At launch they go, and the words close the gaps.`,
      byPlace(rest),
      'The church\'s own photo or clip goes there, in the Studio. To launch without them all the same, "npm run launch" says how.',
    );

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
  const odd = docs.filter(
    (d) => isSample(text(d._id)) && d._type !== 'event' && d._type !== 'journalEntry',
  );
  if (odd.length)
    add(
      'sample others',
      true,
      `${plural(odd.length, 'more made-up thing')} ${odd.length === 1 ? 'is' : 'are'} on the site.`,
      `${listed(odd.map((d) => text(d.title) || text(d.name) || text(d._id)))}.`,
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
      'On /leadership/ they have a name and a role, and no face yet.',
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
export function churchOk(docs: Doc[], pictures: Picture[], lines: LaunchLine[]): string[] {
  const ok: string[] = [TOP_NOW[homeTop(docs, pictures)] ?? ''].filter(Boolean);
  const none = (start: string) => !lines.some((l) => l.name.startsWith(start));
  if (none('sample ')) ok.push('Nothing made up is on the site');
  if (none('home photo') && none('stand-ins'))
    ok.push("Every picture on the site is the church's own");
  if (none('empty page')) ok.push('Every page has something on it');
  if (none('notes on')) ok.push('No page on the site has a note in square brackets left in it');
  const away = putAway(docs).map((d) => text(d.title));
  if (away.length) ok.push(`Put away in the Studio, so nobody sees them: ${listed(away)}`);
  return ok;
}
