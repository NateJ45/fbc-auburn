// Safe to edit by hand
// =============================================================================
// "Your setup checklist": what only the pastor can provide (Studio Home)
// =============================================================================
// Pure functions, no Sanity and no React, so the rules are unit tested
// (studio-launch.test.ts). Home's "Your website" card (src/sanity/home/AuburnHome.tsx) runs one
// GROQ read (LAUNCH_QUERY), hands the published documents here, and draws what comes back.
//
// Nathan reads the same facts in `npm run launch:check`. Both ask src/lib/launch-church.ts, so a
// sample event never counts as one of Jacob's own in either list (it did here until 2027-01-02).
//
// Rewritten 2026-12-13. It used to be a twelve-item launch gate (confirm the address,
// leftover notes, Google descriptions and so on). Those are the web studio's work, so
// they are gone: this list holds only what Pastor Jacob alone can give, in his words.
//
// Rule 13 (derive, never store): every item that the data can answer is worked out at read
// time and turns done by itself. Three things no document can tell us (which giving funds
// to list, whether photo releases are in, which inbox pastor@ mail goes to) are "tell us"
// items: the pastor ticks them himself ("Mark done", kept in this browser only, by the
// card; `tickId`), never a stored field.
// The list hides itself when every item is done.
// =============================================================================

import { REVIEW } from '../data/review.ts';
import {
  bulletins,
  homeTop,
  leaders,
  ownEvents,
  ownPosts,
  ownSermons,
  plural,
  samples,
  withoutPhoto,
  type HomeTop,
  type Picture,
} from './launch-church.ts';
import { PLACEHOLDER_PATTERN } from './studio-ready.ts';
import { strings } from './studio-checkup.ts';
import type { StudioTarget } from './studio-kit.ts';

type Doc = Record<string, unknown>;

/** How many published events the church starts with. */
export const FIRST_EVENTS = 5;

export interface LaunchItem {
  id: string;
  /** Plain-English name of the job ("Add your first 5 events"). */
  title: string;
  /** One line on why it matters, in the pastor's terms. */
  why: string;
  /** One line on where things stand now ("2 of 5 added"). */
  detail: string;
  done: boolean;
  /** Where "Do it" goes (a Studio screen or field). Absent when `ask` is set. */
  target?: StudioTarget;
  /** Instead of a Studio screen: an email to the web studio with this subject. */
  ask?: string;
  /** No document can say it is done, so the pastor ticks it: the id kept in his browser. */
  tickId?: string;
  /** Document type whose art the row wears. */
  type: string;
}

export interface LaunchProgress {
  done: number;
  total: number;
  /** 0 to 100, whole numbers. */
  percent: number;
  /** Everything is done: the card goes away. */
  complete: boolean;
}

/**
 * The one GROQ read: published events, people, downloads, the Christmas page and Site settings.
 * Narrow on purpose; this runs on every Home visit.
 */
export const LAUNCH_QUERY = `*[(
  _type in ["event", "journalEntry", "sermon", "person", "download", "homePage"]
  || (_type == "page" && slug.current == "christmas")
  || _id == "siteSettings"
  || (_type in ["sanity.imageAsset", "sanity.fileAsset"] && (source.name == "unsplash" || originalFilename match "stand-in*" || originalFilename match "fbca-fb*"))
) && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]`;

const SITE = 'siteSettings';

/** Where the top of the home page stands. Any answer but the stand-in will do for opening day. */
const TOP_NOW: Record<HomeTop['shows'], string> = {
  stock: 'A stand-in is there now. It comes down before the website opens.',
  photo: 'Your own photo is there.',
  clip: 'Your own clip is there.',
  dusk: 'The drawing of your church is there. A photo can take its place any time.',
  nothing: 'No picture is there. A photo can go there any time.',
};

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const nameOf = (d: Doc): string =>
  text(d.title) || text(d.name) || text(d.heading) || text(d.label);

/** "a, b and c", with "and N more" past `max`. */
function names(list: string[], max = 3): string {
  const shown = list.filter(Boolean).slice(0, max);
  const rest = list.length - shown.length;
  if (rest > 0) return `${shown.join(', ')} and ${rest} more`;
  if (shown.length <= 1) return shown.join('');
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

/** Does anything in the document still hold "[Jacob: ...]" or "[Placeholder: ...]"? */
export function hasPlaceholder(doc: Doc): boolean {
  return strings(doc).some((s) => PLACEHOLDER_PATTERN.test(s));
}

/**
 * The pastor's checklist for the published documents. `ticked` holds the ids of the
 * "tell us" items he has marked done. Order is the order the card shows them in.
 */
export function launchItems(
  docs: Doc[],
  ticked: readonly string[] = [],
  questions: number = REVIEW.questions.length,
): LaunchItem[] {
  const published = docs.filter((d) => typeof d._id === 'string' && !d._id.startsWith('drafts.'));
  const pictures = published.filter((d) => /^sanity\.(image|file)Asset$/.test(text(d._type)));
  const items: LaunchItem[] = [];
  /** What is there now is made up, and will not be there when the website opens. */
  const madeUp = (type: string) => {
    const n = samples(published, type).length;
    return n === 0
      ? ''
      : ` The ${n} there now ${n === 1 ? 'is a sample, and it comes' : 'are samples, and they come'} down before the website opens.`;
  };

  // --- 1. The top of the home page -------------------------------------------
  const top = homeTop(published, pictures as unknown as Picture[]).shows;
  items.push({
    id: 'home-photo',
    title: 'Send a photo for the top of the home page',
    why: 'It is the first thing a visitor sees, so it should be your church and your people.',
    detail: TOP_NOW[top],
    done: top !== 'stock',
    target: { doc: 'homePage', field: 'pageBuilder' },
    type: 'homePage',
  });

  // --- 2. The first five events ----------------------------------------------
  const events = ownEvents(published);
  items.push({
    id: 'events',
    title: `Add your first ${FIRST_EVENTS} events`,
    why: 'A busy calendar tells visitors this is a church that is alive, and it fills Coming up on the website.',
    detail:
      events.length >= FIRST_EVENTS
        ? `${plural(events.length, 'event')} published.`
        : `${events.length} of ${FIRST_EVENTS} added.${madeUp('event')}`,
    done: events.length >= FIRST_EVENTS,
    target: { create: 'event' },
    type: 'event',
  });

  // --- 3. The first post -------------------------------------------------------
  const posts = ownPosts(published);
  items.push({
    id: 'news',
    title: 'Write your first post',
    why: 'News and notes is empty until you do. "Our new website is here" and two or three lines is plenty.',
    detail: posts.length
      ? `${plural(posts.length, 'post')} published.`
      : `None of your own yet.${madeUp('journalEntry')}`,
    done: posts.length > 0,
    target: { create: 'journalEntry' },
    type: 'journalEntry',
  });

  // --- 4. The first message ------------------------------------------------------
  const sermons = ownSermons(published);
  items.push({
    id: 'sermon',
    title: 'Post your first message',
    why: 'People who missed Sunday look here, and so do people deciding whether to visit.',
    detail: sermons.length ? `${plural(sermons.length, 'message')} posted.` : 'None posted yet.',
    done: sermons.length > 0,
    target: { create: 'sermon' },
    type: 'sermon',
  });

  // --- 5. A bulletin ----------------------------------------------------------
  const bulletin = bulletins(published).length > 0;
  items.push({
    id: 'bulletin',
    title: 'Upload a bulletin',
    why: "This week's bulletin is one of the first things members look for.",
    detail: bulletin ? 'A bulletin is published.' : 'No bulletin is published yet.',
    done: bulletin,
    target: { create: 'download' },
    type: 'download',
  });

  // --- 6. Photos and photo releases -------------------------------------------
  const people = leaders(published);
  const noPhoto = withoutPhoto(people);
  const photosIn = people.length > 0 && noPhoto.length === 0;
  const releases = ticked.includes('releases');
  items.push({
    id: 'photos',
    title: 'Photos, and a yes from everyone in them',
    why: 'Real faces make the site yours. Anyone pictured, or a parent for a child, says yes to a photo release first.',
    detail: !photosIn
      ? people.length === 0
        ? 'No leaders are listed yet.'
        : `${plural(noPhoto.length, 'leader')} still ${noPhoto.length === 1 ? 'needs' : 'need'} a photo: ${names(noPhoto.map(nameOf))}.`
      : releases
        ? 'Every leader has a photo and the releases are in.'
        : 'Every leader has a photo. Mark it done once the releases are signed.',
    done: photosIn && releases,
    tickId: photosIn ? 'releases' : undefined,
    target: noPhoto[0]
      ? { doc: String(noPhoto[0]._id), type: 'person' }
      : { pane: 'people;person' },
    type: 'person',
  });

  // --- 7. Giving funds ---------------------------------------------------------
  items.push({
    id: 'funds',
    title: 'Choose which giving funds to list',
    why: 'Besides General, which funds should people be able to give to (missions, benevolence, building)?',
    detail: ticked.includes('funds')
      ? 'You marked this done.'
      : 'Tell us the funds, or set them up in Tithely, then mark it done.',
    done: ticked.includes('funds'),
    tickId: 'funds',
    target: { doc: SITE, field: 'givingUrl' },
    type: 'siteSettings',
  });

  // --- 8. The questions on the review page ---------------------------------------
  items.push({
    id: 'questions',
    title: 'Answer the questions only you can',
    why: 'Each one is something the website should say, and we would rather ask than guess.',
    detail: questions
      ? `${plural(questions, 'question')} still open. They are on the review page, where you can send your answers.`
      : 'Every question has its answer.',
    done: questions === 0,
    ask: 'Answers for the website',
    type: 'announcement',
  });

  // --- 9. Christmas Eve, while the Christmas page is on the website ------------------
  const christmas = published.find((d) => d._type === 'page' && d.archived !== true);
  if (christmas) {
    const timeOpen = hasPlaceholder(christmas);
    items.push({
      id: 'christmas',
      title: 'Set the Christmas Eve service time',
      why: 'Visitors search for this first in December. The page shows a stand-in time until you give the real one.',
      detail: timeOpen
        ? 'The page still has a note asking for the time.'
        : 'The Christmas page has its real times.',
      done: !timeOpen,
      target: { doc: String(christmas._id), type: 'page' },
      type: 'page',
    });
  }

  // --- 10. The pastor@ inbox -----------------------------------------------------
  items.push({
    id: 'inbox',
    title: 'Pick the inbox for pastor@ mail',
    why: 'Mail sent to the pastor@ address has to land somewhere you will actually read it.',
    detail: ticked.includes('inbox')
      ? 'You marked this done.'
      : 'Tell us which email account should get it. Your web studio sets it up.',
    done: ticked.includes('inbox'),
    tickId: 'inbox',
    ask: 'Where pastor@ mail should go',
    type: 'announcement',
  });

  return items;
}

/** "N of M done", as numbers and a flag for the finished state. */
export function launchProgress(items: readonly LaunchItem[]): LaunchProgress {
  const total = items.length;
  const done = items.filter((i) => i.done).length;
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    complete: total > 0 && done === total,
  };
}

/** Which "tell us" ids a ticked list may hold (anything else in storage is ignored). */
export const MANUAL_IDS = ['funds', 'releases', 'inbox'] as const;

/** Read the ticked ids from the stored JSON, tolerating anything odd. */
export function parseTicked(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v)
      ? v.filter(
          (x): x is string =>
            typeof x === 'string' && (MANUAL_IDS as readonly string[]).includes(x),
        )
      : [];
  } catch {
    return [];
  }
}
