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
import type {
  RotaPerson,
  RotaRole,
  RotaService,
  RotaSettings,
  RotaSlot,
} from '../../lib/church-rota';

export const ROTA_API = '/api/studio/rota/';

type ClientLike = Parameters<typeof studioApi>[0];

export interface RotaData {
  ok?: boolean;
  configured?: boolean;
  error?: string;
  today?: string;
  from?: string;
  to?: string;
  services?: RotaService[];
  roles?: RotaRole[];
  off?: string[];
  slots?: RotaSlot[];
  people?: RotaPerson[];
  settings?: RotaSettings;
  mail?: { on: boolean };
}

export interface RotaAnswer {
  ok?: boolean;
  error?: string;
  /** A stale write: someone else changed the position first (409). */
  conflict?: boolean;
  slot?: RotaSlot | null;
  roles?: RotaRole[];
  services?: RotaService[];
  person?: RotaPerson;
  removed?: 'hidden' | 'deleted';
  released?: number;
  copied?: number;
  sent?: number;
  already?: number;
  failed?: number;
  paused?: number;
  away?: number;
  noEmail?: number;
  options?: { date: string; people: number }[];
  html?: string;
}

export const loadRota = (client: ClientLike, from: string, weeks: number) =>
  studioApi<RotaData>(client, `${ROTA_API}?from=${from}&weeks=${weeks}`);

export const loadCopyOptions = (client: ClientLike, serviceId: number, date: string) =>
  studioApi<RotaAnswer>(client, `${ROTA_API}?copyFrom=1&service=${serviceId}&date=${date}`);

export const loadPrint = (client: ClientLike, serviceId: number, month: string) =>
  studioApi<RotaAnswer>(client, `${ROTA_API}?print=1&service=${serviceId}&month=${month}`);

export async function rotaAction(client: ClientLike, body: Record<string, unknown>) {
  const r = await studioApi<RotaAnswer>(client, ROTA_API, { method: 'POST', body });
  if (r.body.ok) tellInboxChanged();
  return r;
}
