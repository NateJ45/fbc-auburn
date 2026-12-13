// Foundation, edit with care
// =============================================================================
// "Published. Updating the website..." then "Live on the website" (2026-12-12)
// =============================================================================
// The site is statically built, so a Publish shows on the website only after a
// rebuild (CLAUDE.md rule 6). After a publish this keeps ONE calm toast up:
//
//   Published. Updating the website...   (info, stays until it has news)
//   Live on the website  [View it]       (when /build-info.json is newer)
//   Published. Usually live within a few minutes.   (if the check cannot be read)
//
// It looks at /build-info.json (same origin as the embedded Studio) every 20
// seconds, stops after 12 minutes, pauses while the tab is hidden and checks
// straight away when the tab comes back. Several publishes in a row share the
// one toast (same toast id); the link goes to the newest one.
//
// This is module state, not React state, on purpose: the document pane that
// pressed Publish can close long before the site is live. The rules are in
// src/lib/studio-editor-polish.ts (unit tested); this file only does the timing
// and the drawing. The kit's own "Published" note is switched off in
// kit.config.ts (features.publishNote) so there is a single message, and the
// kit's PUBLISHED_EVENT is sent from here so Home and the navbar re-check.
// =============================================================================

import type { ReactNode } from 'react';
import {
  GIVE_UP_MS,
  POLL_MS,
  publishMoment,
  applyPoll,
  shouldPoll,
  startWatch,
  watchCopy,
  type WatchState,
} from '../../lib/studio-editor-polish';
import { PUBLISHED_EVENT } from '../kit/shared';
import { KitToastBody } from '../kit/ui';

/** What the toast needs from Sanity UI's useToast(). */
export type PushToast = (params: {
  id?: string;
  status?: 'error' | 'warning' | 'success' | 'info';
  title?: ReactNode;
  description?: ReactNode;
  duration?: number;
  closable?: boolean;
}) => string;

const TOAST_ID = 'auburn-publish-status';
/** The "Live" note tidies itself away after a minute. */
const LIVE_TOAST_MS = 60_000;

let state: WatchState = { phase: 'idle' };
let push: PushToast | null = null;
let viewUrl: string | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let listening = false;

/** The build time the website reports, or null when it cannot be read. */
async function readBuiltAt(): Promise<string | null> {
  try {
    const res = await fetch(`/build-info.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = (await res.json()) as { builtAt?: unknown };
    return typeof json.builtAt === 'string' ? json.builtAt : null;
  } catch {
    return null;
  }
}

function draw() {
  const copy = watchCopy(state);
  if (!copy || !push) return;
  const live = copy.link && viewUrl;
  push({
    id: TOAST_ID,
    status: copy.status,
    title: copy.title,
    description: (
      <KitToastBody>
        <span>{copy.body}</span>
        {live ? (
          <>
            {' '}
            <a href={viewUrl ?? '#'} target="_blank" rel="noopener noreferrer">
              View it
              <span className="ui-sr"> (opens in a new tab)</span>
            </a>
          </>
        ) : null}
      </KitToastBody>
    ),
    // Waiting stays up until it has news; the news tidies itself away.
    duration:
      state.phase === 'updating' ? undefined : state.phase === 'live' ? LIVE_TOAST_MS : 30_000,
    closable: true,
  });
}

function stopTimer() {
  if (timer) clearTimeout(timer);
  timer = null;
}

function visible(): boolean {
  return typeof document === 'undefined' || document.visibilityState !== 'hidden';
}

function schedule() {
  stopTimer();
  if (!shouldPoll(state, visible())) return;
  timer = setTimeout(() => void check(), POLL_MS);
}

async function check() {
  stopTimer();
  if (state.phase !== 'updating') return;
  const builtAt = await readBuiltAt();
  const next = applyPoll(state, builtAt, Date.now());
  const changed = next.phase !== state.phase;
  state = next;
  if (changed) {
    draw();
    // Home and the navbar line look again now the site has caught up.
    if (next.phase === 'live') window.dispatchEvent(new Event(PUBLISHED_EVENT));
  }
  schedule();
}

function onVisibility() {
  if (!visible()) {
    stopTimer();
  } else if (state.phase === 'updating') {
    void check(); // look straight away on coming back
  }
}

/**
 * A document that appears on the website was just published. `url` is its
 * public address (null for something with no page of its own, which then has no
 * "View it").
 */
export function reportPublish(
  toastPush: PushToast,
  url: string | null,
  /** The published copy's own _updatedAt (server time), so a slow or fast computer clock cannot mislead the check. */
  publishedAt?: string | null,
) {
  push = toastPush;
  viewUrl = url; // the newest publish's page; null means no link
  if (!listening && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility);
    listening = true;
  }
  // Home and the navbar line re-check soon after a Publish (kit PUBLISHED_EVENT).
  window.dispatchEvent(new Event(PUBLISHED_EVENT));
  const now = publishMoment(publishedAt, Date.now());
  state = startWatch(state, now);
  draw();
  // The build that is live right now: the new one must be later than it.
  void readBuiltAt().then((baseline) => {
    if (state.phase !== 'updating' || state.since !== now) return; // a newer publish took over
    state = { ...state, baseline: state.baseline ?? baseline };
    schedule();
  });
}

/** For tests and the harness: where things stand and when it gives up. */
export const publishWatchDebug = {
  get state() {
    return state;
  },
  giveUpMs: GIVE_UP_MS,
};
