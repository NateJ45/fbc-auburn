// Safe to edit by hand (the words)
// Where a document stands, in one status language for the whole Studio (FBC Auburn, 2026-12-12).
// The pill that draws it is src/sanity/ui/status.tsx.

export type DocState =
  'live' | 'changes' | 'draft' | 'scheduled' | 'ended' | 'archived' | 'archivedPending';

export const STATE_LABELS: Record<DocState, string> = {
  live: 'Live',
  changes: 'Changes',
  draft: 'Draft',
  scheduled: 'Scheduled',
  ended: 'Ended',
  archived: 'Archived',
  archivedPending: 'Archived, not published yet',
};

/** What each state means, for the pill's hover hint. */
export const STATE_HINTS: Record<DocState, string> = {
  live: 'On the website, nothing waiting',
  changes: 'On the website, with changes not published yet',
  draft: 'Not on the website yet',
  scheduled: 'Goes live by itself at the time set',
  ended: 'Past its end date',
  archived: 'Taken off the website and kept here',
  archivedPending: 'Archived, but still on the website until you publish',
};

/**
 * Where a document stands, from what a query returns: whether a published copy
 * exists, whether a draft exists, and an optional publish-at or end date.
 */
export function docStatus(input: {
  published: boolean;
  draft: boolean;
  publishAt?: string | null;
  endsAt?: string | null;
  /** The page is archived (pageActions.tsx sets the flag on the draft and the published copy). */
  archived?: boolean;
  now?: number;
}): DocState {
  const now = input.now ?? Date.now();
  // Archiving is a change to the website like any other: until it is published it is pending.
  if (input.archived) return input.draft ? 'archivedPending' : 'archived';
  if (input.publishAt && Date.parse(input.publishAt) > now && input.draft) return 'scheduled';
  if (input.published && input.endsAt && Date.parse(input.endsAt) < now) return 'ended';
  if (input.published && input.draft) return 'changes';
  if (input.published) return 'live';
  return 'draft';
}

/**
 * Home's "Needs you" list (src/lib/studio-needs.ts) also says why a row is there, in the
 * same pill: a Checkup finding, a person waiting, or sign-ups for an event.
 */
export type NeedState = 'fix' | 'look' | 'new' | 'request' | 'signups';

export const NEED_LABELS: Record<NeedState, string> = {
  fix: 'Needs a fix',
  look: 'Worth a look',
  new: 'New message',
  request: 'Request',
  signups: 'Sign-ups',
};

export const NEED_HINTS: Record<NeedState, string> = {
  fix: 'The Checkup found something broken or missing',
  look: 'The Checkup suggests a small improvement',
  new: 'Someone sent this through a website form',
  request: 'Someone on the team asked for this',
  signups: 'People have signed up for this event',
};
