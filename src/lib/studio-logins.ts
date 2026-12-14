// Safe to edit by hand
// =============================================================================
// Church accounts: the "Studio logins" group, invite status and Resend
// (FBC Auburn, 2026-12-14)
// =============================================================================
// Turns what the existing People route answers (GET /api/studio/people/: members with
// `lastSeenAt`, and pending invitations) into one row per person: Active, Never signed
// in, or Invite sent. Pure, so it is unit tested (studio-logins.test.ts). No new
// server route: Resend is the People route's own "resend" action (revoke, then invite
// again). The cooldown below is the tool's own guard against pressing it repeatedly.
// =============================================================================
import type { InviteRow, MemberRow } from './studio-people.ts';

export type LoginStatus = 'active' | 'never' | 'invited';

export interface LoginRow {
  key: string;
  name: string;
  email: string;
  roleWords: string;
  status: LoginStatus;
  /** One short line: "Last seen Dec 3" or "Invited Dec 3". */
  note: string;
  /** Pending invitations only: what Resend acts on. */
  inviteId?: string;
  isYou?: boolean;
}

export const STATUS_WORDS: Record<LoginStatus, string> = {
  active: 'Active',
  never: 'Never signed in',
  invited: 'Invite sent',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Dec 3" from an ISO timestamp (church clock is not needed for a day label this loose). */
export function dayWords(iso: string | null): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const roleWords = (key: string, roles: string) =>
  key === 'administrator' ? 'Administrator' : key === 'helper' ? 'Helper' : roles || 'Member';

/** Pending invitations first (they need action), then people who never signed in, then active. */
export function loginRows(
  members: readonly MemberRow[],
  invites: readonly InviteRow[],
): LoginRow[] {
  const rows: LoginRow[] = [];
  for (const i of invites) {
    rows.push({
      key: `invite:${i.id}`,
      name: i.email || 'Someone invited',
      email: i.email,
      roleWords: roleWords(i.roleKey, i.roles),
      status: 'invited',
      note: i.createdAt ? `Invited ${dayWords(i.createdAt)}` : 'Invited',
      inviteId: i.id,
    });
  }
  for (const m of members) {
    const seen = m.lastSeenAt ? dayWords(m.lastSeenAt) : '';
    rows.push({
      key: `member:${m.id}`,
      name: m.name,
      email: m.email,
      roleWords: roleWords(m.roleKey, m.roles),
      status: m.lastSeenAt ? 'active' : 'never',
      note: seen ? `Last seen ${seen}` : 'Has not opened the Studio yet',
      isYou: m.isYou,
    });
  }
  const order: Record<LoginStatus, number> = { invited: 0, never: 1, active: 2 };
  return rows.sort((a, b) => order[a.status] - order[b.status]);
}

/** A resend for the same address is held for this long (the tool's guard against repeats). */
export const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

/** Milliseconds left before this address may be sent to again, 0 when free. */
export function cooldownLeft(
  sent: Record<string, number>,
  email: string,
  now: number,
  cooldown = RESEND_COOLDOWN_MS,
): number {
  const at = sent[email.toLowerCase()];
  return typeof at === 'number' ? Math.max(0, at + cooldown - now) : 0;
}

/** "9 minutes" for the line that explains why Resend is resting. */
export function waitWords(ms: number): string {
  const m = Math.max(1, Math.ceil(ms / 60000));
  return m === 1 ? '1 minute' : `${m} minutes`;
}

/** Reads the stored send times defensively (storage can hold anything). */
export function parseSent(raw: string | null | undefined): Record<string, number> {
  try {
    const v: unknown = JSON.parse(raw ?? '{}');
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const out: Record<string, number> = {};
    for (const [k, t] of Object.entries(v)) if (typeof t === 'number') out[k] = t;
    return out;
  } catch {
    return {};
  }
}
