// Safe to edit by hand
// =============================================================================
// Collection tables: the logic (FBC Auburn, 2026-12-12)
// =============================================================================
// The Studio opens Sermons, News and notes, Pages, Events and Notices as a full-width table
// (src/sanity/collections/CollectionTable.tsx), the way Webflow, Framer and HubSpot do. This file
// is everything that needs no React: what each collection reads, how query results become one row
// per document (a draft and its published copy merge), the All / Live / Drafts / Scheduled tabs,
// the title search and the sorting. Unit-tested in studio-collections.test.ts.
//
// The tabs read the Studio's one status language (studio-status.ts):
//   Live       = live, changes (published with edits waiting) and ended
//   Drafts     = never published
//   Scheduled  = set to publish by itself later (the site's own publishAt field)
// They never overlap, so the counts always add up to All.
// =============================================================================

import { docStatus, type DocState } from './studio-status.ts';
import { agoWords } from './studio-requests.ts';

export type CollectionType = 'sermon' | 'journalEntry' | 'page' | 'event' | 'announcement';
/**
 * The smaller lists (staff, downloads, series, redirects...) drawn by the same table, so they open
 * the same way as the main ones (2026-12-12, E10). Each key is a table; `type` inside the def is the
 * document type (two keys can share one, like Downloads and Bulletins).
 */
export type ListType =
  | 'person'
  | 'personGroup'
  | 'download'
  | 'bulletin'
  | 'sermonSeries'
  | 'redirect'
  | 'shortLink'
  | 'faqItem'
  | 'faqCategory'
  | 'popup'
  | 'journalCategory'
  | 'sectionPreset'
  | 'privatePage'
  | 'form'
  | 'newsletter';
export type SortKey = 'title' | 'date' | 'updated';
export type SortDir = 'asc' | 'desc';
export type TabKey = 'all' | 'live' | 'drafts' | 'scheduled' | 'coming' | 'past';

export interface CollectionDef {
  /** The document type (a CollectionType, or the type a ListType shows). */
  type: string;
  /** The heading ("Sermons"). */
  title: string;
  /** What the "+" button adds: "New sermon". */
  newLabel: string;
  /** Plural noun for the empty and search-miss words ("sermons"). */
  noun: string;
  /** A sentence for an empty collection. */
  explain: string;
  /** The second half of the empty-list line: "No sermons yet." + this. */
  emptyLead: string;
  /** Where a document lives on the site, for the muted line under the title. null = no page. */
  addressPrefix: string | null;
  /** Column headings; null hides the column. */
  dateLabel: string | null;
  extraLabel: string | null;
  /** Show a clock time with the date (events). */
  showTime: boolean;
  /** The date column is a span with an end (notices). */
  dateIsRange: boolean;
  hasThumb: boolean;
  defaultSort: { key: SortKey; dir: SortDir };
  /** The tabs, in order (default All, Live, Drafts, Scheduled). Events: Coming up, Past, Drafts. */
  tabs?: TabKey[];
  /** The tab it opens on (default the first), and a sort each tab switches to. */
  defaultTab?: TabKey;
  tabSort?: Partial<Record<TabKey, { key: SortKey; dir: SortDir }>>;
  /** GROQ projection pieces; every one is evaluated per document. */
  groq: { title: string; date: string; dateEnd: string; extra: string; thumb: string };
  /** What `ended` means for the status pill (a notice past its end date). */
  endsAtField: string | null;
  /** An extra GROQ condition, for a table that shows part of a type (Bulletins are downloads). */
  filter?: string;
  /** Private pages: every id is under the privatePage. path (src/lib/private-pages.ts). */
  privateIds?: boolean;
}

const NO = 'null';

export const COLLECTIONS: Record<CollectionType, CollectionDef> = {
  sermon: {
    type: 'sermon',
    title: 'Sermons',
    newLabel: 'New sermon',
    noun: 'sermons',
    explain:
      "Each Sunday's message: the title, the passage and the video link. They fill the Sermons page and the podcast.",
    emptyLead: "Each Sunday's message lives here.",
    addressPrefix: '/sermons/',
    dateLabel: 'Preached',
    extraLabel: 'Series',
    showTime: false,
    dateIsRange: false,
    hasThumb: true,
    defaultSort: { key: 'date', dir: 'desc' },
    groq: {
      title: 'title',
      date: 'date',
      dateEnd: NO,
      extra: 'coalesce(series->title, passage)',
      thumb: 'coalesce(picture.asset->url, series->art.asset->url)',
    },
    endsAtField: null,
  },
  journalEntry: {
    type: 'journalEntry',
    title: 'News and notes',
    newLabel: 'New post',
    noun: 'posts',
    explain:
      'News from the church: a word about Sunday, an event coming up, a prayer need. Newest first on the News and notes page.',
    emptyLead: 'News and notes for the church live here.',
    addressPrefix: '/journal/',
    dateLabel: 'Posted',
    extraLabel: 'Category',
    showTime: false,
    dateIsRange: false,
    hasThumb: true,
    defaultSort: { key: 'date', dir: 'desc' },
    groq: {
      title: 'title',
      date: 'publishedAt',
      dateEnd: NO,
      extra: 'categories[0]->title',
      thumb: 'coverImage.asset->url',
    },
    endsAtField: null,
  },
  page: {
    type: 'page',
    title: 'Pages',
    newLabel: 'New page',
    noun: 'pages',
    explain:
      'Pages you build yourself: a ministry, an event, a sermon series. Start from a template and change the words.',
    emptyLead: 'Pages you build yourself live here.',
    addressPrefix: '/',
    dateLabel: null,
    extraLabel: 'In the menu',
    showTime: false,
    dateIsRange: false,
    hasThumb: false,
    defaultSort: { key: 'updated', dir: 'desc' },
    groq: {
      title: 'title',
      date: NO,
      dateEnd: NO,
      extra:
        'select(addToMainNav && addToFooter => "Top and footer", addToMainNav => "Top menu", addToFooter => "Footer", archived == true => "Archived", "Not in a menu")',
      thumb: NO,
    },
    endsAtField: null,
  },
  event: {
    type: 'event',
    title: 'Events',
    newLabel: 'New event',
    noun: 'events',
    explain:
      'Everything happening at the church, like a picnic, a Bible study or VBS. Each one shows on the Events page, in This week on the home page, and gets a page of its own.',
    emptyLead: 'Everything happening at the church lives here.',
    addressPrefix: '/events/',
    dateLabel: 'Starts',
    extraLabel: 'Where',
    showTime: true,
    dateIsRange: false,
    hasThumb: true,
    defaultSort: { key: 'date', dir: 'asc' },
    tabs: ['coming', 'past', 'drafts'],
    defaultTab: 'coming',
    tabSort: {
      coming: { key: 'date', dir: 'asc' },
      past: { key: 'date', dir: 'desc' },
    },
    groq: {
      title: 'title',
      date: 'start',
      dateEnd: 'end',
      extra: 'location',
      thumb: 'image.asset->url',
    },
    endsAtField: null,
  },
  announcement: {
    type: 'announcement',
    title: 'Notices',
    newLabel: 'New notice',
    noun: 'notices',
    explain:
      'A short line across the top of every page, like a weather closing or a special service. Each one can take itself down on a date you pick.',
    emptyLead: 'Short lines for the top of every page live here.',
    addressPrefix: null,
    dateLabel: 'Showing',
    extraLabel: 'Message',
    showTime: false,
    dateIsRange: true,
    hasThumb: false,
    defaultSort: { key: 'updated', dir: 'desc' },
    groq: {
      title: 'coalesce(internalTitle, message)',
      date: 'startDate',
      dateEnd: 'endDate',
      extra: 'message',
      thumb: NO,
    },
    endsAtField: 'endDate',
  },
};

/** The tabs the smaller lists show: they have no schedule. */
const LIST_TABS: TabKey[] = ['all', 'live', 'drafts'];

/** The shared shape of a smaller list; each entry only says what is different. */
function listDef(
  type: string,
  o: Partial<CollectionDef> &
    Pick<CollectionDef, 'title' | 'noun' | 'newLabel' | 'explain' | 'emptyLead'>,
  groq: Partial<CollectionDef['groq']> = {},
): CollectionDef {
  return {
    type,
    addressPrefix: null,
    dateLabel: null,
    extraLabel: null,
    showTime: false,
    dateIsRange: false,
    hasThumb: false,
    defaultSort: { key: 'title', dir: 'asc' },
    tabs: LIST_TABS,
    groq: { title: 'title', date: NO, dateEnd: NO, extra: NO, thumb: NO, ...groq },
    endsAtField: null,
    ...o,
  };
}

/**
 * Every smaller list as a table (E10). Words are the ones the old lists and the folder's
 * "Start here" page used; every column is optional, so a list with one real column shows one.
 */
export const LISTS: Record<ListType, CollectionDef> = {
  person: listDef(
    'person',
    {
      title: 'Staff and leaders',
      noun: 'people',
      newLabel: 'Add a person',
      explain:
        'The pastor, staff, deacons and missionaries the website names, each with a photo and a line about them.',
      emptyLead: 'The people the website names live here.',
      extraLabel: 'Role',
    },
    { title: 'name', extra: 'coalesce(role, group->title)' },
  ),
  personGroup: listDef(
    'personGroup',
    {
      title: 'Groups',
      noun: 'groups',
      newLabel: 'New group',
      explain: 'The headings people are listed under, like "Staff", "Deacons" or "Missionaries".',
      emptyLead: 'The headings people are listed under live here.',
      extraLabel: 'Position',
    },
    { extra: 'select(defined(order) => "Position " + string(order), null)' },
  ),
  download: listDef(
    'download',
    {
      title: 'All downloads',
      noun: 'downloads',
      newLabel: 'Upload a download',
      explain:
        'Files people can open from the website: the weekly bulletin, a newsletter, a form to print.',
      emptyLead: 'Files people can open from the website live here.',
      dateLabel: 'Date',
      extraLabel: 'Kind',
      defaultSort: { key: 'date', dir: 'desc' },
    },
    { date: 'date', extra: 'category' },
  ),
  bulletin: listDef(
    'download',
    {
      title: 'Bulletins',
      noun: 'bulletins',
      newLabel: 'Upload a bulletin',
      explain: 'The weekly bulletin, newest first, as people open it from the website.',
      emptyLead: 'The weekly bulletins live here.',
      dateLabel: 'Date',
      defaultSort: { key: 'date', dir: 'desc' },
      filter: 'category == "bulletin"',
    },
    { date: 'date' },
  ),
  sermonSeries: listDef(
    'sermonSeries',
    {
      title: 'Sermon series',
      noun: 'series',
      newLabel: 'New series',
      explain: 'A run of sermons on one theme, with its own picture and page.',
      emptyLead: 'Each run of sermons on one theme lives here.',
      hasThumb: true,
    },
    { thumb: 'art.asset->url' },
  ),
  redirect: listDef(
    'redirect',
    {
      title: 'Redirects (old links)',
      noun: 'redirects',
      newLabel: 'New redirect',
      explain:
        'Sends an old web address to a new one so old links keep working. Most are made for you when a page address changes.',
      emptyLead: 'Old addresses that forward to a new one live here.',
      extraLabel: 'Goes to',
    },
    { title: 'from', extra: 'to' },
  ),
  shortLink: listDef(
    'shortLink',
    {
      title: 'Short links (like /vbs)',
      noun: 'short links',
      newLabel: 'New short link',
      explain: 'A short address for a bulletin or a QR code, like /vbs or /easter.',
      emptyLead: 'Short addresses like /vbs live here.',
      extraLabel: 'Goes to',
    },
    { title: 'address', extra: 'coalesce(url, "/" + page->slug.current + "/")' },
  ),
  faqItem: listDef(
    'faqItem',
    {
      title: 'Questions',
      noun: 'questions',
      newLabel: 'New question',
      explain: 'Questions visitors ask, with the answer, shown on Plan your visit.',
      emptyLead: 'Questions visitors ask live here.',
      extraLabel: 'Group',
    },
    { title: 'question', extra: 'coalesce(categoryRef->title, category)' },
  ),
  faqCategory: listDef('faqCategory', {
    title: 'Question groups',
    noun: 'question groups',
    newLabel: 'New group',
    explain: 'The headings the questions are sorted under.',
    emptyLead: 'The headings for the questions live here.',
  }),
  popup: listDef(
    'popup',
    {
      title: 'Popups',
      noun: 'popups',
      newLabel: 'New popup',
      explain: 'A small message that opens over a page for a set time.',
      emptyLead: 'Messages that open over a page live here.',
      dateLabel: 'Showing',
      dateIsRange: true,
      extraLabel: 'Switch',
      endsAtField: 'endDate',
    },
    {
      date: 'startDate',
      dateEnd: 'endDate',
      extra: 'select(enabled == true => "On", "Off")',
    },
  ),
  journalCategory: listDef('journalCategory', {
    title: 'Post categories',
    noun: 'categories',
    newLabel: 'New category',
    explain: 'The headings News and notes posts are sorted under.',
    emptyLead: 'The headings for posts live here.',
  }),
  sectionPreset: listDef(
    'sectionPreset',
    {
      title: 'Saved sections',
      noun: 'saved sections',
      newLabel: 'New saved section',
      explain:
        'A band of a page kept for reuse. Save one from a page, then add it to any page from here.',
      emptyLead: 'Bands of a page kept for reuse live here.',
      extraLabel: 'Kind',
    },
    { extra: 'sectionType' },
  ),
  form: listDef('form', {
    title: 'Forms',
    noun: 'forms',
    newLabel: 'New form',
    explain:
      'Forms people fill in on the website, like a prayer request or a sign-up. Add one to a page with the Form section.',
    emptyLead: 'Forms people fill in on the website live here.',
  }),
  newsletter: listDef(
    'newsletter',
    {
      title: 'Newsletter',
      noun: 'issues',
      newLabel: 'New issue',
      explain:
        'The email that goes to everyone who signed up on the website. Write an issue, publish it, send yourself a test, then send it.',
      emptyLead: 'Each issue of the email newsletter lives here.',
      dateLabel: 'Issue date',
      defaultSort: { key: 'date', dir: 'desc' },
    },
    { title: 'subject', date: 'date' },
  ),
  privatePage: listDef('privatePage', {
    title: 'Private pages (password)',
    noun: 'private pages',
    newLabel: 'New private page',
    explain: 'Pages only people with the password can open.',
    emptyLead: 'Password pages live here.',
    addressPrefix: '/private/',
    privateIds: true,
  }),
};

/** A table's definition by key, for the main collections and the smaller lists alike. */
export function defFor(key: CollectionType | ListType): CollectionDef {
  return key in COLLECTIONS ? COLLECTIONS[key as CollectionType] : LISTS[key as ListType];
}

/** The one GROQ query for a collection. Run it in the raw perspective so drafts come back too. */
export function collectionQuery(def: CollectionDef): string {
  const only = def.filter ? ` && (${def.filter})` : '';
  return `*[_type == $type && !(_id in path("versions.**"))${only}]{
  _id, _updatedAt, publishAt, allDay, repeats, endsOn,
  "title": ${def.groq.title},
  "slug": slug.current,
  "date": ${def.groq.date},
  "dateEnd": ${def.groq.dateEnd},
  "extra": ${def.groq.extra},
  "thumb": ${def.groq.thumb}
}`;
}

/** A small, cropped version of an image CDN address. */
export function thumbUrl(url: string | null | undefined, size = 96): string | null {
  if (!url) return null;
  if (!/^https?:/.test(url)) return url; // already a small inline image
  return `${url}?w=${size}&h=${size}&fit=crop&auto=format`;
}

// -----------------------------------------------------------------------------
// Rows
// -----------------------------------------------------------------------------

/** One document as the query returns it (a draft and its published copy are separate here). */
export interface RawDoc {
  _id: string;
  _updatedAt?: string | null;
  publishAt?: string | null;
  allDay?: boolean | null;
  /** Events: how it repeats ("none", "weekly"...) and the last day of the run, "YYYY-MM-DD". */
  repeats?: string | null;
  endsOn?: string | null;
  title?: string | null;
  slug?: string | null;
  date?: string | null;
  dateEnd?: string | null;
  extra?: string | null;
  thumb?: string | null;
}

export interface CollectionRow {
  /** The published id: what the editor opens. */
  id: string;
  title: string;
  /** "/sermons/easter/", or null. */
  address: string | null;
  thumb: string | null;
  state: DocState;
  /** Events: still on (see eventStillOn). True for every other type. */
  upcoming: boolean;
  /** The key date as stored (ISO), for sorting; null when the document has none. */
  date: string | null;
  dateText: string;
  extra: string;
  updatedAt: string | null;
  updatedText: string;
}

const isDraftId = (id: string) => id.startsWith('drafts.');
const publishedId = (id: string) => (isDraftId(id) ? id.slice('drafts.'.length) : id);
const CLOCK = 'America/New_York';

const parseDay = (s: string): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)) : null;
};

/** "Dec 14, 2026": a plain date has no clock, so it is read as that day wherever the browser is. */
export function dayText(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '';
  const plain = parseDay(iso);
  if (plain) {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }).format(plain);
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: CLOCK }).format(d);
  if (!withTime) return day;
  const time = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: CLOCK,
  }).format(d);
  return `${day}, ${time}`;
}

/** A notice's window in words. */
export function rangeText(from?: string | null, to?: string | null): string {
  const a = dayText(from);
  const b = dayText(to);
  if (a && b) return `${a} to ${b}`;
  if (a) return `From ${a}`;
  if (b) return `Until ${b}`;
  return 'No dates set';
}

/**
 * Is an event still to come? It starts ahead, or ends ahead, or repeats with no last day (or a
 * last day still to come). Same rule the Events list used before the table (the old
 * EVENT_STILL_ON filter), now run on rows so the editor's own clock decides.
 */
export function eventStillOn(
  e: {
    date?: string | null;
    dateEnd?: string | null;
    repeats?: string | null;
    endsOn?: string | null;
  },
  now: number,
): boolean {
  const at = (v?: string | null) => (v ? Date.parse(v) : NaN);
  if (at(e.date) >= now) return true;
  if (at(e.dateEnd) >= now) return true;
  if (e.repeats && e.repeats !== 'none') {
    if (!e.endsOn) return true;
    return Date.parse(`${e.endsOn}T23:59:59Z`) >= now;
  }
  return false;
}

function pick(draft: RawDoc | undefined, pub: RawDoc | undefined): RawDoc {
  return (draft ?? pub) as RawDoc;
}

/**
 * One row per document. The draft's words win (that is what the editor sees); the published
 * copy only decides "Live" or "Changes". Documents with no title still get a row, named so.
 */
export function rowsFromDocs(
  docs: RawDoc[],
  def: CollectionDef,
  now: number = Date.now(),
): CollectionRow[] {
  const byId = new Map<string, { draft?: RawDoc; pub?: RawDoc }>();
  for (const d of docs) {
    const id = publishedId(d._id);
    const slot = byId.get(id) ?? {};
    if (isDraftId(d._id)) slot.draft = d;
    else slot.pub = d;
    byId.set(id, slot);
  }
  const rows: CollectionRow[] = [];
  for (const [id, { draft, pub }] of byId) {
    const d = pick(draft, pub);
    const endsAt = def.endsAtField ? (d.dateEnd ?? null) : null;
    const updated = [draft?._updatedAt, pub?._updatedAt].filter(Boolean).sort().pop() ?? null;
    const date = d.date ?? null;
    const dateText = def.dateIsRange
      ? rangeText(d.date, d.dateEnd)
      : date
        ? dayText(date, def.showTime && !d.allDay)
        : '';
    const title = d.title?.trim() || `Untitled ${def.noun.replace(/s$/, '')}`;
    rows.push({
      id,
      title,
      address: def.addressPrefix && d.slug ? `${def.addressPrefix}${d.slug}/` : null,
      thumb: def.hasThumb ? thumbUrl(d.thumb) : null,
      upcoming: def.type === 'event' ? eventStillOn(d, now) : true,
      state: docStatus({
        published: Boolean(pub),
        draft: Boolean(draft),
        publishAt: draft?.publishAt ?? null,
        endsAt,
        now,
      }),
      date,
      dateText,
      extra: d.extra?.trim() ?? '',
      updatedAt: updated,
      updatedText: updated ? agoWords(updated, new Date(now)) : '',
    });
  }
  return rows;
}

// -----------------------------------------------------------------------------
// Tabs, search, sorting
// -----------------------------------------------------------------------------

const TAB_LABELS: Record<TabKey, string> = {
  all: 'All',
  live: 'Live',
  drafts: 'Drafts',
  scheduled: 'Scheduled',
  coming: 'Coming up',
  past: 'Past',
};

const DEFAULT_TABS: TabKey[] = ['all', 'live', 'drafts', 'scheduled'];

/** The tabs a collection shows, in order. */
export function tabsFor(def: Pick<CollectionDef, 'tabs'>): Array<{ key: TabKey; label: string }> {
  return (def.tabs ?? DEFAULT_TABS).map((key) => ({ key, label: TAB_LABELS[key] }));
}

const inTab = (r: Pick<CollectionRow, 'state' | 'upcoming'>, tab: TabKey): boolean => {
  if (tab === 'all') return true;
  if (tab === 'coming') return r.upcoming;
  if (tab === 'past') return !r.upcoming;
  if (tab === 'live') return r.state === 'live' || r.state === 'changes' || r.state === 'ended';
  if (tab === 'drafts') return r.state === 'draft';
  return r.state === 'scheduled';
};

export function tabCounts(
  rows: CollectionRow[],
  def: Pick<CollectionDef, 'tabs'>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of tabsFor(def)) out[t.key] = rows.filter((r) => inTab(r, t.key)).length;
  return out;
}

/** Rows in a tab whose title or web address contains every word typed. */
export function filterRows(rows: CollectionRow[], tab: TabKey, query: string): CollectionRow[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((r) => {
    if (!inTab(r, tab)) return false;
    const hay = `${r.title} ${r.address ?? ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

/** Sorted copy. Rows without a date or update time always go last, whichever way it sorts. */
export function sortRows(rows: CollectionRow[], key: SortKey, dir: SortDir): CollectionRow[] {
  const sign = dir === 'asc' ? 1 : -1;
  const value = (r: CollectionRow) =>
    key === 'title' ? r.title : key === 'date' ? r.date : r.updatedAt;
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (!x && !y) return collator.compare(a.title, b.title);
    if (!x) return 1;
    if (!y) return -1;
    const c = key === 'title' ? collator.compare(x, y) : x < y ? -1 : x > y ? 1 : 0;
    return c === 0 ? collator.compare(a.title, b.title) : c * sign;
  });
}

/** What a first click on a heading does: words and dates start newest first, titles A to Z. */
export function nextSort(
  current: { key: SortKey; dir: SortDir },
  key: SortKey,
): { key: SortKey; dir: SortDir } {
  if (current.key === key) return { key, dir: current.dir === 'asc' ? 'desc' : 'asc' };
  return { key, dir: key === 'title' ? 'asc' : 'desc' };
}

/** The sort note a screen reader and the heading both use. */
export function sortWords(key: SortKey, dir: SortDir): string {
  if (key === 'title') return dir === 'asc' ? 'A to Z' : 'Z to A';
  return dir === 'asc' ? 'oldest first' : 'newest first';
}

// -----------------------------------------------------------------------------
// Empty states
// -----------------------------------------------------------------------------

/** What an empty list says, and whether it offers the create button. */
export interface EmptyCopy {
  title: string;
  lead: string;
  /** Only a list with nothing at all offers "New sermon"; a filtered tab is just calm. */
  create: boolean;
}

/**
 * The words for a list with nothing to show. No rows at all: what the list is for, plus a create
 * button. An empty tab (Past, Drafts...) gets one calm line and no button. A search that matches
 * nothing is handled by the table itself (it has its own "Clear the search").
 */
export function emptyCopy(def: CollectionDef, tab: TabKey | null): EmptyCopy {
  if (tab === null || tab === 'all') {
    return { title: `No ${def.noun} yet.`, lead: def.emptyLead, create: true };
  }
  const lines: Record<Exclude<TabKey, 'all'>, string> = {
    live: `Nothing is live yet. Published ${def.noun} show up here.`,
    drafts: `No drafts waiting. Everything you have started is published.`,
    scheduled: `Nothing is scheduled. Set a publish date on a draft and it waits here.`,
    coming: `Nothing coming up. New ${def.noun} you add show up here.`,
    past: `Nothing in the past yet.`,
  };
  return { title: lines[tab], lead: '', create: false };
}
