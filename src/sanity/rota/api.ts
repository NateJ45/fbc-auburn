// Safe to edit by hand
// =============================================================================
// The Rota tool's one door to /api/studio/rota/ (FBC Auburn, 2026-12-13)
// =============================================================================
// Through studioApi (the Studio session as a bearer), like the Inbox and Contacts.
// After any change it fires the Inbox's change event, so the sidebar count, the
// bell and an open contact card look again (a "Can't make it" is an Inbox item).
// =============================================================================
import { studioApi } from '../workflow/studioApi';
import { tellInboxChanged } from '../inbox/api';
import type { RotaPerson, RotaRole, RotaSlot } from '../../lib/church-rota';

export const ROTA_API = '/api/studio/rota/';

type ClientLike = Parameters<typeof studioApi>[0];

export interface RotaData {
  ok?: boolean;
  configured?: boolean;
  error?: string;
  dates?: string[];
  nextSunday?: string;
  roles?: RotaRole[];
  slots?: RotaSlot[];
  people?: RotaPerson[];
  mail?: { on: boolean };
}

export interface RotaAnswer {
  ok?: boolean;
  error?: string;
  slot?: RotaSlot | null;
  roles?: RotaRole[];
  person?: RotaPerson;
  copied?: number;
  sent?: number;
  already?: number;
  failed?: number;
}

export const loadRota = (client: ClientLike, from: string, weeks: number) =>
  studioApi<RotaData>(client, `${ROTA_API}?from=${from}&weeks=${weeks}`);

export async function rotaAction(client: ClientLike, body: Record<string, unknown>) {
  const r = await studioApi<RotaAnswer>(client, ROTA_API, { method: 'POST', body });
  if (r.body.ok) tellInboxChanged();
  return r;
}
