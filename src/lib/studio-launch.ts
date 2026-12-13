// Safe to edit by hand
// =============================================================================
// "Getting ready to launch": the launch list in Studio Home's "Your website" card
// =============================================================================
// Pure functions, no Sanity and no React, so the rules are unit tested
// (studio-launch.test.ts). Home's "Your website" card (src/sanity/home/AuburnHome.tsx) runs one
// GROQ read (LAUNCH_QUERY), hands the published documents here, and draws what
// comes back.
//
// Every item is DERIVED from the documents each time; nothing is ever stored as
// a tick. Fix the thing and the item turns done by itself. The items are the
// ones that gate launch (docs/PENDING.md, "Launch gate"; docs/agent/church-data.md):
//   the church facts the pastor must confirm, the leftover "[Jacob: ...]" and
//   "[Placeholder: ...]" notes, leaders' photos, Google descriptions, the
//   YouTube channel and giving link, a real sermon and a bulletin.
// The card hides itself when every item is done.
// =============================================================================

import { PLACEHOLDER_PATTERN } from './studio-ready.ts';
import { strings } from './studio-checkup.ts';
import type { StudioTarget } from './studio-kit.ts';

type Doc = Record<string, unknown>;

export interface LaunchItem {
  id: string;
  /** Short name of the job, in plain words ("Confirm the service times"). */
  title: string;
  /** One plain sentence: what is missing now, or what is in place. */
  detail: string;
  done: boolean;
  /** Where the button goes. */
  target: StudioTarget;
  /** The button's words ("Open Church facts"). */
  action: string;
  /** Document type whose art the row wears (typeMeaning). */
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

/** Types that hold a page with its own Google description (kit.config.ts SEO_TYPES). */
export const SEO_PAGE_TYPES = [
  'homePage',
  'aboutPage',
  'faqPage',
  'contactPage',
  'journalPage',
  'privacyPage',
  'page',
  'sermonsPage',
] as const;

/** The one GROQ read: every published content document (what the Checkup reads, minus drafts). */
export const LAUNCH_QUERY = `*[!(_type match "sanity.*") && !(_type match "system.*") && !(_type match "media.*") && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && !(_id match "_.**")]`;

const SITE = 'siteSettings';

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const has = (v: unknown): boolean => text(v) !== '';
const nameOf = (d: Doc): string =>
  text(d.title) || text(d.name) || text(d.heading) || text(d.label);

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** "a, b and c", with "and N more" past `max`. */
function names(list: string[], max = 3): string {
  const shown = list.filter(Boolean).slice(0, max);
  const rest = list.length - shown.length;
  if (rest > 0) return `${shown.join(', ')} and ${rest} more`;
  if (shown.length <= 1) return shown.join('');
  return `${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}`;
}

/** The document's own address in the Studio: singletons use their type as id. */
const openDoc = (d: Doc): StudioTarget => ({ doc: String(d._id), type: String(d._type) });

/** Does anything in the document still hold "[Jacob: ...]" or "[Placeholder: ...]"? */
export function hasPlaceholder(doc: Doc): boolean {
  return strings(doc).some((s) => PLACEHOLDER_PATTERN.test(s));
}

/**
 * The launch list for the published documents. Order is the order the card
 * shows open items in: the facts first, then the notes left to replace, then
 * the people, pages and content.
 */
export function launchItems(docs: Doc[]): LaunchItem[] {
  const published = docs.filter((d) => typeof d._id === 'string' && !d._id.startsWith('drafts.'));
  const site = published.find((d) => d._id === SITE) ?? ({} as Doc);
  const items: LaunchItem[] = [];

  // --- Church facts the pastor must confirm ---------------------------------
  const address = (site.churchAddress ?? {}) as Doc;
  const addressSet = has(address.street) && has(address.city);
  items.push({
    id: 'address',
    title: 'Confirm the church address',
    detail: !addressSet
      ? 'The street address is not filled in yet.'
      : address.confirmed === true
        ? 'The address is confirmed.'
        : 'The address still shows a small "To confirm" tag on the website.',
    done: addressSet && address.confirmed === true,
    target: { doc: SITE, field: 'churchAddress' },
    action: 'Open the address',
    type: 'siteSettings',
  });

  const times = Array.isArray(site.serviceTimes) ? (site.serviceTimes as Doc[]) : [];
  const unconfirmedTimes = times.filter((t) => t && t.confirmed !== true);
  items.push({
    id: 'service-times',
    title: 'Confirm the service times',
    detail:
      times.length === 0
        ? 'No service times are filled in yet.'
        : unconfirmedTimes.length === 0
          ? 'Every service time is confirmed.'
          : `${plural(unconfirmedTimes.length, 'service time')} still show${unconfirmedTimes.length === 1 ? 's' : ''} "To confirm" on the website.`,
    done: times.length > 0 && unconfirmedTimes.length === 0,
    target: { doc: SITE, field: 'serviceTimes' },
    action: 'Open the times',
    type: 'siteSettings',
  });

  items.push({
    id: 'phone',
    title: 'Confirm the church phone number',
    detail: !has(site.phone)
      ? 'The phone number is not filled in yet.'
      : site.phoneConfirmed === true
        ? 'The phone number is confirmed.'
        : 'The phone number still shows a "To confirm" tag.',
    done: has(site.phone) && site.phoneConfirmed === true,
    target: { doc: SITE, field: 'phone' },
    action: 'Open the phone number',
    type: 'siteSettings',
  });

  items.push({
    id: 'email',
    title: 'Confirm the church email address',
    detail: !has(site.email)
      ? 'The email address is not filled in yet.'
      : site.emailConfirmed === true
        ? 'The email address is confirmed.'
        : 'The email address still shows a "To confirm" tag.',
    done: has(site.email) && site.emailConfirmed === true,
    target: { doc: SITE, field: 'email' },
    action: 'Open the email address',
    type: 'siteSettings',
  });

  const founded = typeof site.foundedYear === 'number';
  items.push({
    id: 'founded',
    title: 'Confirm the year the church was founded',
    detail: !founded
      ? 'The founding year is not filled in yet.'
      : site.foundedConfirmed === true
        ? 'The founding year is confirmed.'
        : 'The founding year still shows a "To confirm" tag.',
    done: founded && site.foundedConfirmed === true,
    target: { doc: SITE, field: 'foundedYear' },
    action: 'Open the year',
    type: 'siteSettings',
  });

  // --- Leftover notes in square brackets ------------------------------------
  const noted = published.filter(hasPlaceholder);
  items.push({
    id: 'notes',
    title: 'Replace the notes in square brackets',
    detail:
      noted.length === 0
        ? 'No notes in square brackets are left.'
        : `${plural(noted.length, 'page or item')} still ${noted.length === 1 ? 'has' : 'have'} a note like [Jacob: ...] or [Placeholder: ...]: ${names(noted.map(nameOf))}. Put the real words in, or take the note out.`,
    done: noted.length === 0,
    target: noted[0] ? openDoc(noted[0]) : { tool: 'checkup' },
    action: noted.length > 1 ? 'Open the first one' : 'Open it',
    type: 'page',
  });

  // --- Leaders' photos -------------------------------------------------------
  const people = published.filter((d) => d._type === 'person');
  const noPhoto = people.filter((p) => {
    const photo = p.photo as Doc | undefined;
    return !(photo && photo.asset);
  });
  items.push({
    id: 'photos',
    title: 'Add a photo for each leader',
    detail:
      people.length === 0
        ? 'No leaders are listed yet.'
        : noPhoto.length === 0
          ? 'Every leader has a photo.'
          : `${plural(noPhoto.length, 'person', 'people')} still ${noPhoto.length === 1 ? 'has' : 'have'} no photo: ${names(noPhoto.map(nameOf))}.`,
    done: people.length > 0 && noPhoto.length === 0,
    target: noPhoto[0] ? openDoc(noPhoto[0]) : { create: 'person' },
    action: noPhoto[0] ? 'Add a photo' : 'Add a person',
    type: 'person',
  });

  // --- Google descriptions ---------------------------------------------------
  const pages = published.filter(
    (d) =>
      (SEO_PAGE_TYPES as readonly string[]).includes(String(d._type)) && d.hideFromSearch !== true,
  );
  const noSummary = pages.filter((p) => !has(p.seoDescription));
  items.push({
    id: 'google',
    title: 'Write a Google description for each page',
    detail:
      noSummary.length === 0
        ? 'Every page has a Google description.'
        : `${plural(noSummary.length, 'page')} ${noSummary.length === 1 ? 'has' : 'have'} no Google description: ${names(noSummary.map(nameOf))}. It is the sentence people read under the title in search results.`,
    done: noSummary.length === 0,
    target: noSummary[0]
      ? { ...openDoc(noSummary[0]), field: 'seoDescription' }
      : { tool: 'checkup' },
    action: noSummary.length > 1 ? 'Open the first one' : 'Open it',
    type: 'page',
  });

  // --- Connected services ----------------------------------------------------
  const channel = text(site.youtubeChannelId);
  items.push({
    id: 'youtube',
    title: 'Add the YouTube channel',
    detail: /^UC[\w-]{22}$/.test(channel)
      ? 'The YouTube channel is connected.'
      : 'Once the church has a channel, add its ID so the newest video shows on Home and Watch.',
    done: /^UC[\w-]{22}$/.test(channel),
    target: { doc: SITE, field: 'youtubeChannelId' },
    action: 'Open the channel',
    type: 'siteSettings',
  });

  const giving = text(site.givingUrl);
  items.push({
    id: 'giving',
    title: 'Add the online giving link',
    detail: /^https:\/\//.test(giving)
      ? 'Give links go straight to the giving page.'
      : 'Add the Tithely link so every "Give" button goes there.',
    done: /^https:\/\//.test(giving),
    target: { doc: SITE, field: 'givingUrl' },
    action: 'Open the giving link',
    type: 'siteSettings',
  });

  // --- Real content ----------------------------------------------------------
  const sermons = published.filter((d) => d._type === 'sermon' && !hasPlaceholder(d));
  items.push({
    id: 'sermon',
    title: 'Publish a real sermon',
    detail:
      sermons.length > 0
        ? 'A sermon is published.'
        : 'The only sermon is an example. Add a real one so Watch has something to show.',
    done: sermons.length > 0,
    target: { create: 'sermon' },
    action: 'Add a sermon',
    type: 'sermon',
  });

  const bulletins = published.filter((d) => d._type === 'download' && d.category === 'bulletin');
  items.push({
    id: 'bulletin',
    title: 'Publish a bulletin',
    detail:
      bulletins.length > 0
        ? 'A bulletin is published.'
        : 'Add a recent bulletin so "This week\'s bulletin" has a file to open.',
    done: bulletins.length > 0,
    target: { create: 'download' },
    action: 'Add a bulletin',
    type: 'download',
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
