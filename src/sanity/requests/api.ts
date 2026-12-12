// Foundation, edit with care
// =============================================================================
// The Requests tool's one door to /api/studio/requests/ (FBC Auburn, 2026-12-12)
// =============================================================================
// Everything in this folder talks to the route through these helpers, so a
// failure always becomes the same calm "not set up" or "try again" answer, and
// a change anywhere tells the sidebar count to look again.
// =============================================================================
import { studioApi } from '../workflow/studioApi';
import type { Assignee, NewRequest, RequestItem } from '../../lib/studio-requests';

export const REQUESTS_API = '/api/studio/requests/';
export const REQUESTS_CHANGED = 'fbc-requests-changed';

type ClientLike = Parameters<typeof studioApi>[0];

export interface RequestsList {
  ok?: boolean;
  configured?: boolean;
  error?: string;
  me?: Assignee;
  people?: Assignee[];
  open?: RequestItem[];
  closed?: RequestItem[];
}

export const tellRequestsChanged = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(REQUESTS_CHANGED));
};

export const loadRequests = (client: ClientLike) => studioApi<RequestsList>(client, REQUESTS_API);

export async function createRequest(
  client: ClientLike,
  v: Pick<NewRequest, 'kind' | 'docId' | 'docType' | 'docTitle' | 'note'> &
    Partial<Pick<NewRequest, 'assignedToId' | 'assignedToName'>>,
) {
  const r = await studioApi<{ id?: number }>(client, REQUESTS_API, { method: 'POST', body: v });
  if (r.body.ok) tellRequestsChanged();
  return r;
}

export async function closeRequest(
  client: ClientLike,
  id: number,
  status: 'done' | 'declined',
  note = '',
) {
  const r = await studioApi(client, REQUESTS_API, { method: 'POST', body: { id, status, note } });
  if (r.body.ok) tellRequestsChanged();
  return r;
}

/** The words a dialog or the tool shows when a call did not work. */
export function problemWords(status: number, error?: string): string {
  if (status === 503) return 'Requests are not switched on for this website yet.';
  return error ?? 'That did not work. Try again in a minute.';
}
