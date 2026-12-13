// Foundation, edit with care
// =============================================================================
// The Inbox and Contacts tools' one door to their routes (FBC Auburn, 2026-12-13)
// =============================================================================
// /api/studio/inbox/ and /api/studio/contacts/ through studioApi (the Studio
// session as a bearer), plus:
//   - INBOX_CHANGED, fired after any change so the sidebar count, the bell and an
//     open Contacts card look again;
//   - the hand-off between screens: the old Messages, RSVPs and Requests
//     addresses, the bell and a timeline row say which kind or item the Inbox
//     should open with (and the Inbox says which contact Contacts should open),
//     through sessionStorage, read once and cleared;
//   - useInboxNewCount, the sidebar badge (items still New).
// =============================================================================
import { useEffect, useState } from 'react';
import { useClient } from 'sanity';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { REQUESTS_CHANGED } from '../requests/api';
import type { InboxItem, InboxKind, RsvpEvent } from '../../lib/studio-inbox';
import type { ContactItem, Person, TimelineEntry } from '../../lib/church-contacts';

export const INBOX_API = '/api/studio/inbox/';
export const CONTACTS_API = '/api/studio/contacts/';
export const INBOX_CHANGED = 'auburn-inbox-changed';

export const INBOX_TOOL = 'inbox';
export const CONTACTS_TOOL = 'contacts';

type ClientLike = Parameters<typeof studioApi>[0];

export interface InboxList {
  ok?: boolean;
  configured?: boolean;
  error?: string;
  me?: Person;
  people?: Person[];
  items?: InboxItem[];
  events?: RsvpEvent[];
}

export interface ContactsList {
  ok?: boolean;
  configured?: boolean;
  error?: string;
  me?: Person;
  people?: Person[];
  contacts?: ContactItem[];
}

export interface ContactCardAnswer {
  ok?: boolean;
  error?: string;
  contact?: ContactItem;
  timeline?: TimelineEntry[];
  counts?: { messages: number; forms: number; rsvps: number; newsletter: boolean };
}

export const tellInboxChanged = () => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(INBOX_CHANGED));
  // The Requests count and the bell listen for this one already.
  window.dispatchEvent(new Event(REQUESTS_CHANGED));
};

export const loadInbox = (client: ClientLike) => studioApi<InboxList>(client, INBOX_API);

export async function changeItem(
  client: ClientLike,
  body: { key: string; status?: string; assigneeId?: string; note?: string; replied?: boolean },
) {
  const r = await studioApi<{ item?: InboxItem }>(client, INBOX_API, { method: 'POST', body });
  if (r.body.ok) tellInboxChanged();
  return r;
}

export const loadContacts = (client: ClientLike) => studioApi<ContactsList>(client, CONTACTS_API);

export const loadContact = (client: ClientLike, id: number) =>
  studioApi<ContactCardAnswer>(client, `${CONTACTS_API}?id=${id}`);

export async function changeContact(client: ClientLike, body: Record<string, unknown>) {
  const r = await studioApi<{ removed?: Record<string, number> }>(client, CONTACTS_API, {
    method: 'POST',
    body,
  });
  if (r.body.ok) tellInboxChanged();
  return r;
}

/** The words a screen shows when a call did not work. */
export function problemWords(status: number, error?: string): string {
  if (status === 503)
    return 'This is not switched on for the website yet. Your web studio turns it on once.';
  return error ?? 'That did not work. Try again in a minute.';
}

// ---------------------------------------------------------------------------
// Hand-offs between screens (sessionStorage, read once)
// ---------------------------------------------------------------------------

const INBOX_KEY = 'auburn-inbox-open';
const CONTACT_KEY = 'auburn-contacts-open';

export interface InboxOpen {
  kind?: InboxKind | 'all';
  item?: string;
}

const put = (key: string, value: unknown) => {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode: the screen opens on its default view, which is fine.
  }
};
const take = <T>(key: string): T | null => {
  try {
    const raw = window.sessionStorage.getItem(key);
    window.sessionStorage.removeItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const openInboxWith = (v: InboxOpen) => put(INBOX_KEY, v);
export const takeInboxOpen = () => take<InboxOpen>(INBOX_KEY);
export const openContactWith = (id: number) => put(CONTACT_KEY, { id });
export const takeContactOpen = () => take<{ id: number }>(CONTACT_KEY)?.id ?? null;

/** The Rota tool (src/sanity/rota/), opened on the week holding this Sunday. */
export const ROTA_TOOL = 'rota';
const ROTA_KEY = 'auburn-rota-open';
export const openRotaWith = (date: string) => put(ROTA_KEY, { date });
export const takeRotaOpen = () => take<{ date: string }>(ROTA_KEY)?.date ?? null;

// ---------------------------------------------------------------------------
// The sidebar badge
// ---------------------------------------------------------------------------

const EVERY_MS = 60_000;

/** Items still New, or null when it cannot be known. Show no badge for null. */
export function useInboxNewCount(enabled: boolean): number | null {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let gone = false;
    const look = async () => {
      const r = await studioApi<{ count?: number }>(client, `${INBOX_API}?count=1`);
      if (!gone) setCount(r.body.ok && typeof r.body.count === 'number' ? r.body.count : null);
    };
    void look();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void look();
    }, EVERY_MS);
    const again = () => void look();
    const visible = () => document.visibilityState === 'visible' && void look();
    window.addEventListener(INBOX_CHANGED, again);
    window.addEventListener(REQUESTS_CHANGED, again);
    document.addEventListener('visibilitychange', visible);
    return () => {
      gone = true;
      window.clearInterval(timer);
      window.removeEventListener(INBOX_CHANGED, again);
      window.removeEventListener(REQUESTS_CHANGED, again);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [client, enabled]);
  return enabled ? count : null;
}
