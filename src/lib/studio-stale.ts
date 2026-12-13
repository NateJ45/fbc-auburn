// Safe to edit by hand
// =============================================================================
// "Due for a refresh": the rules behind the Studio Home card (FBC Auburn, 2026-12-12)
// =============================================================================
// Pure functions, no Sanity and no React, so the rules are unit tested
// (studio-stale.test.ts). Home's "Needs you" list (src/sanity/home/AuburnHome.tsx) runs one GROQ
// read, passes the rows here, and draws what comes back.
//
// What counts as due:
//   - a page (home, about, contact, FAQ, journal, sermons and the page-builder
//     pages) whose published copy has not changed in six months and has no
//     unpublished edit waiting;
//   - a notice or popup that is still published and switched on after its
//     "Hide after" date;
//   - the sermon archive when the newest sermon is more than three months old.
//
// Events have no "featured" or "pinned" field, and a finished event simply drops
// off the site's lists, so there is no event rule. A sermon series is an archive
// and an old one is normal, so a series is not flagged on its own.
// =============================================================================

const DAY = 24 * 60 * 60 * 1000;

/** The church is in Ohio; "June" means June there whatever the visitor's clock says. */
const ZONE = 'America/New_York';

/** Six months, as days (a page nobody has touched for this long is due a look). */
export const PAGE_STALE_DAYS = 183;
/** Three months, as days (a sermon archive this quiet is worth a nudge). */
export const SERMON_QUIET_DAYS = 92;

/** Document types drawn as pages that visitors reach by their own address. */
export const ROUTED_PAGE_TYPES = [
  'page',
  'homePage',
  'aboutPage',
  'contactPage',
  'faqPage',
  'journalPage',
  'sermonsPage',
] as const;

/** Types with a Hide-after date and a Switched-on toggle. */
export const NOTICE_TYPES = ['announcement', 'popup'] as const;

export interface StalePage {
  id: string;
  type: string;
  name: string;
  updatedAt: string;
}

export interface StaleNotice {
  id: string;
  type: string;
  name: string;
  /** The "Hide after" date. */
  endDate: string;
  /** The on/off switch. Missing counts as on, like the site does. */
  enabled?: boolean | null;
}

export interface StaleSermon {
  id: string;
  /** The sermon's date, `2026-09-14` or a full timestamp. */
  date: string;
}

export interface StaleInput {
  pages: StalePage[];
  notices: StaleNotice[];
  latestSermon: StaleSermon | null;
}

export interface StaleItem {
  /** The document the row opens. */
  id: string;
  type: string;
  name: string;
  /** Why it is here, in plain words. */
  why: string;
  kind: 'page' | 'notice' | 'sermons';
  /** Sort key: how long ago it went stale, in days (bigger is older). */
  age: number;
}

/** `June`, or `June 2025` when it was a year or more ago. */
export function monthLabel(iso: string, now: number): string {
  const d = new Date(iso);
  const month = d.toLocaleString('en-US', { month: 'long', timeZone: ZONE });
  const year = Number(d.toLocaleString('en-US', { year: 'numeric', timeZone: ZONE }));
  const nowYear = Number(
    new Date(now).toLocaleString('en-US', { year: 'numeric', timeZone: ZONE }),
  );
  const monthsAgo = Math.floor((now - d.getTime()) / (30 * DAY));
  return year === nowYear || monthsAgo < 11 ? month : `${month} ${year}`;
}

/** `December 1`, with the year when it was not this year. */
export function dayLabel(iso: string, now: number): string {
  const d = new Date(iso);
  const year = d.toLocaleString('en-US', { year: 'numeric', timeZone: ZONE });
  const nowYear = new Date(now).toLocaleString('en-US', { year: 'numeric', timeZone: ZONE });
  const base = d.toLocaleString('en-US', { month: 'long', day: 'numeric', timeZone: ZONE });
  return year === nowYear ? base : `${base}, ${year}`;
}

/** Whole days between two moments (never negative). */
function daysBetween(then: number, now: number): number {
  return Math.max(0, Math.floor((now - then) / DAY));
}

/** A sermon's `date` is often a bare day; read it as noon so the zone cannot shift it. */
function sermonTime(date: string): number {
  return Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T12:00:00Z` : date);
}

/** Every row that is due, oldest first. `typeTitle` names a singleton by its type. */
export function staleItems(
  input: StaleInput,
  now: number,
  typeTitle: (type: string) => string,
): StaleItem[] {
  const out: StaleItem[] = [];

  for (const p of input.pages) {
    const t = Date.parse(p.updatedAt);
    if (Number.isNaN(t)) continue;
    const age = daysBetween(t, now);
    if (age < PAGE_STALE_DAYS) continue;
    out.push({
      id: p.id,
      type: p.type,
      name: p.name.trim() || typeTitle(p.type),
      why: `Not updated since ${monthLabel(p.updatedAt, now)}`,
      kind: 'page',
      age,
    });
  }

  for (const n of input.notices) {
    const t = Date.parse(n.endDate);
    // Off means it never shows, so there is nothing still showing to take down.
    if (Number.isNaN(t) || t >= now || n.enabled === false) continue;
    out.push({
      id: n.id,
      type: n.type,
      name: n.name.trim() || typeTitle(n.type),
      why: `Ended ${dayLabel(n.endDate, now)}, still showing`,
      kind: 'notice',
      age: daysBetween(t, now),
    });
  }

  const s = input.latestSermon;
  if (s) {
    const t = sermonTime(s.date);
    const age = Number.isNaN(t) ? 0 : daysBetween(t, now);
    if (age >= SERMON_QUIET_DAYS) {
      out.push({
        id: s.id,
        type: 'sermon',
        name: 'Sermon archive',
        why: `No new sermon since ${monthLabel(new Date(t).toISOString(), now)}`,
        kind: 'sermons',
        age,
      });
    }
  }

  // Notices first (they are visibly wrong right now), then the longest-neglected.
  const rank = (i: StaleItem) => (i.kind === 'notice' ? 0 : 1);
  return out.sort((a, b) => rank(a) - rank(b) || b.age - a.age);
}

/** The one GROQ read the card makes. Params: `$pageTypes`, `$noticeTypes`, `$pageCutoff`, `$now`. */
export const STALE_QUERY = `{
  "pages": *[_type in $pageTypes && !(_id in path("drafts.**")) && _updatedAt < $pageCutoff
    && count(*[_id == "drafts." + ^._id]) == 0]{
    "id": _id, "type": _type, "updatedAt": _updatedAt, "name": coalesce(title, name, heading, "")
  },
  "notices": *[_type in $noticeTypes && !(_id in path("drafts.**")) && enabled != false
    && defined(endDate) && endDate < $now]{
    "id": _id, "type": _type, endDate, enabled, "name": coalesce(internalTitle, title, "")
  },
  "latestSermon": *[_type == "sermon" && !(_id in path("drafts.**")) && defined(date)]
    | order(date desc)[0]{ "id": _id, date }
}`;

/** The params for STALE_QUERY at a given moment. */
export function staleParams(now: number) {
  return {
    pageTypes: [...ROUTED_PAGE_TYPES],
    noticeTypes: [...NOTICE_TYPES],
    pageCutoff: new Date(now - PAGE_STALE_DAYS * DAY).toISOString(),
    now: new Date(now).toISOString(),
  };
}
