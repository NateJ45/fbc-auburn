// Safe to edit by hand
// =============================================================================
// Church accounts: who holds each login the website leans on (FBC Auburn, 2026-12-13)
// =============================================================================
// A "Connected" group above a "Not set up yet" group (the pattern of Mintlify's and
// Apollo's integrations pages), one row per service: a plain line icon (no logos), the
// name, one line on what it does for the website, a status pill, who holds the login (a
// ROLE, never an email or a phone number), the next renewal when there is one, and an
// Open button to the service's own sign-in page in a new tab.
//
// The rows come from src/config/accounts.ts and the rules (status, renewal flag,
// order) from src/lib/studio-accounts.ts. Live health is optional and silent: Site
// settings says whether giving, Facebook, TikTok and YouTube are linked, and the deploy
// route says whether the last update failed. Where a read fails the row keeps its
// configured status, and nothing is shown about the failure. No secrets are read or kept.
// docs/agent/studio-accounts.md.
// =============================================================================
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { useClient } from 'sanity';
import { DatabaseIcon } from '@sanity/icons/Database';
import { BarChartIcon } from '@sanity/icons/BarChart';
import { CommentIcon } from '@sanity/icons/Comment';
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { HeartIcon } from '@sanity/icons/Heart';
import { LaunchIcon } from '@sanity/icons/Launch';
import { PlayIcon } from '@sanity/icons/Play';
import { UsersIcon } from '@sanity/icons/Users';
import { VideoIcon } from '@sanity/icons/Video';
import { ACCOUNTS, type AccountIcon, type AccountStatus } from '../../config/accounts';
import {
  accountRows,
  groupAccounts,
  STATUS_LABEL,
  type AccountRow,
  type AccountSignals,
} from '../../lib/studio-accounts';
import {
  cooldownLeft,
  loginRows,
  parseSent,
  STATUS_WORDS,
  waitWords,
  type LoginRow,
  type LoginStatus,
} from '../../lib/studio-logins';
import type { InviteRow, MemberRow } from '../../lib/studio-people';
import { API_VERSION, useLiveData } from '../kit/shared';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { EmptyState } from '../ui/EmptyState';
import { TonePill, type PillTone } from '../ui/status';
import { ACCOUNTS_CSS } from './accounts.css';

const ICONS: Record<AccountIcon, ComponentType> = {
  giving: HeartIcon,
  facebook: UsersIcon,
  video: VideoIcon,
  tiktok: PlayIcon,
  analytics: BarChartIcon,
  hosting: DatabaseIcon,
  email: EnvelopeIcon,
  chat: CommentIcon,
  domain: EarthGlobeIcon,
};

const TONE: Record<AccountStatus, PillTone> = {
  connected: 'ok',
  attention: 'warn',
  'not-set-up': 'quiet',
};

interface SettingsRead {
  givingUrl?: string;
  youtubeChannelId?: string;
  platforms?: string[];
}

/** Today in the church's clock, as YYYY-MM-DD (en-CA prints it that way). */
const churchDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });

/**
 * The live checks, all optional. Site settings says what is linked; the deploy route says
 * whether the last update failed. Any failure leaves that signal unanswered.
 */
function useAccountSignals(): AccountSignals {
  const client = useClient({ apiVersion: API_VERSION });
  const live = useLiveData();
  const [settings, setSettings] = useState<SettingsRead | null>(null);
  useEffect(() => {
    let cancelled = false;
    client
      .fetch<SettingsRead | null>(
        `*[_id == "siteSettings"][0]{ givingUrl, youtubeChannelId, "platforms": socialLinks[].platform }`,
      )
      .then((r) => {
        if (!cancelled) setSettings(r);
      })
      .catch(() => {
        /* silent: the rows keep their configured status */
      });
    return () => {
      cancelled = true;
    };
  }, [client]);

  return useMemo(() => {
    const out: AccountSignals = {};
    if (settings) {
      const platforms = (settings.platforms ?? []).map((p) => String(p).toLowerCase());
      out.giving = /^https:\/\//.test(settings.givingUrl ?? '');
      out.facebook = platforms.includes('facebook');
      out.tiktok = platforms.includes('tiktok');
      out.youtube = /^UC[\w-]{22}$/.test(settings.youtubeChannelId ?? '');
    }
    const deploy = live?.deploy;
    if (deploy?.configured) {
      if (deploy.state === 'failed') out.deploy = false;
      else if (deploy.state === 'ok') out.deploy = true;
    }
    return out;
  }, [settings, live]);
}

// -----------------------------------------------------------------------------
// Studio logins: who can sign in, and who has an invitation still waiting
// -----------------------------------------------------------------------------
// Read from the People route (administrators only; for anyone else, or when the route is
// not set up, the group simply is not drawn). Resend is that route's own "resend" action.
// -----------------------------------------------------------------------------

const PEOPLE_API = '/api/studio/people/';
const SENT_KEY = 'auburn-invite-resent';
const LOGIN_TONE: Record<LoginStatus, PillTone> = { active: 'ok', never: 'quiet', invited: 'warn' };

interface PeopleRead {
  configured?: boolean;
  members?: MemberRow[];
  invites?: InviteRow[];
}

const readSent = () => {
  try {
    return parseSent(window.localStorage.getItem(SENT_KEY));
  } catch {
    return {};
  }
};

function useStudioLogins() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [state, setState] = useState<
    { kind: 'loading' } | { kind: 'off' } | { kind: 'ready'; rows: LoginRow[] }
  >({ kind: 'loading' });
  const load = useCallback(async () => {
    const r = await studioApi<PeopleRead>(client, PEOPLE_API);
    if (!r.body.ok || !r.body.configured) {
      setState({ kind: 'off' });
      return;
    }
    setState({ kind: 'ready', rows: loginRows(r.body.members ?? [], r.body.invites ?? []) });
  }, [client]);
  useEffect(() => {
    void load();
  }, [load]);
  return { state, load, client };
}

const initials = (name: string) =>
  name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

function LoginsGroup() {
  const { state, load, client } = useStudioLogins();
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<{ key: string; text: string; bad?: boolean } | null>(null);
  if (state.kind !== 'ready' || state.rows.length === 0) return null;

  const resend = async (row: LoginRow) => {
    setBusy(row.key);
    setNote(null);
    const r = await studioApi<{ message?: string }>(client, PEOPLE_API, {
      method: 'POST',
      body: { action: 'resend', id: row.inviteId },
    });
    setBusy(null);
    setAsking(null);
    if (r.body.ok) {
      try {
        const next = { ...readSent(), [row.email.toLowerCase()]: Date.now() };
        window.localStorage.setItem(SENT_KEY, JSON.stringify(next));
      } catch {
        /* storage blocked: the rest period just is not remembered */
      }
      setNote({ key: row.email, text: `A new invitation is on its way to ${row.email}.` });
      await load();
    } else {
      setNote({
        key: row.email,
        bad: true,
        text: r.body.error ?? 'That did not work. Try again in a minute.',
      });
    }
  };

  const sent = readSent();
  return (
    <section className="aca-group" aria-label="Studio logins">
      <h2 className="aca-group__title">
        Studio logins
        <span className="aca-group__count">{state.rows.length}</span>
      </h2>
      <div className="asu-card aca-card">
        <ul className="aca-list">
          {state.rows.map((row) => {
            const wait = row.inviteId ? cooldownLeft(sent, row.email, Date.now()) : 0;
            return (
              <li key={row.key} className="aca-login" data-status={row.status}>
                <span className="aca-login__avatar" aria-hidden>
                  {initials(row.name)}
                </span>
                <span className="aca-row__words">
                  <span className="aca-row__name">
                    {row.name}
                    {row.isYou ? <span className="aca-login__you"> (you)</span> : null}
                  </span>
                  <span className="aca-row__does">
                    {row.roleWords}. {row.note}.
                  </span>
                  {note?.key === row.email ? (
                    <span
                      className={
                        note.bad ? 'aca-row__note aca-row__note--attention' : 'aca-row__note'
                      }
                      role="status"
                    >
                      {note.text}
                    </span>
                  ) : null}
                </span>
                <span className="aca-row__status">
                  <TonePill tone={LOGIN_TONE[row.status]} label={STATUS_WORDS[row.status]} />
                </span>
                {row.inviteId ? (
                  asking === row.key ? (
                    <span className="aca-login__ask">
                      <span>Send {row.email} a fresh invitation? The old link stops working.</span>
                      <span className="aca-login__btns">
                        <button
                          type="button"
                          className="aca-open"
                          disabled={busy === row.key}
                          onClick={() => void resend(row)}
                        >
                          {busy === row.key ? 'Sending...' : 'Yes, send it'}
                        </button>
                        <button type="button" className="aca-quiet" onClick={() => setAsking(null)}>
                          Keep as is
                        </button>
                      </span>
                    </span>
                  ) : (
                    <span className="aca-login__act">
                      <button
                        type="button"
                        className="aca-open"
                        disabled={wait > 0}
                        onClick={() => {
                          setNote(null);
                          setAsking(row.key);
                        }}
                      >
                        Resend<span className="aca-sr"> the invitation to {row.email}</span>
                      </button>
                      {wait > 0 ? (
                        <span className="aca-login__rest">
                          Sent a moment ago. Try again in {waitWords(wait)}.
                        </span>
                      ) : null}
                    </span>
                  )
                ) : (
                  <span />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Row({ row }: { row: AccountRow }) {
  const { def } = row;
  const Icon = ICONS[def.icon];
  return (
    <li className="aca-row" data-account={def.id}>
      <span className="aca-row__icon" aria-hidden>
        <Icon />
      </span>
      <span className="aca-row__words">
        <span className="aca-row__name">{def.name}</span>
        <span className="aca-row__does">{def.does}</span>
        {row.note ? (
          <span
            className={
              row.status === 'attention' || row.renewal
                ? 'aca-row__note aca-row__note--attention'
                : 'aca-row__note'
            }
          >
            {row.note}
          </span>
        ) : null}
      </span>
      <span className="aca-row__meta">
        <span className="aca-row__cell">
          <span className="aca-row__label">Login held by</span>
          <span>{def.holder}</span>
        </span>
        <span className="aca-row__cell">
          <span className="aca-row__label">Renews</span>
          <span
            className={
              row.renewal === 'overdue'
                ? 'aca-row__renews--overdue'
                : row.renewal === 'due-soon'
                  ? 'aca-row__renews--soon'
                  : undefined
            }
          >
            {row.renewsOn ?? 'Nothing to renew'}
          </span>
        </span>
      </span>
      <span className="aca-row__status">
        <TonePill tone={TONE[row.status]} label={STATUS_LABEL[row.status]} />
      </span>
      <a className="aca-open" href={def.openUrl} target="_blank" rel="noopener noreferrer">
        Open<span className="aca-sr"> {def.name} in a new tab</span>
        <LaunchIcon aria-hidden />
      </a>
    </li>
  );
}

function Group({ title, rows }: { title: string; rows: AccountRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section className="aca-group" aria-label={title}>
      <h2 className="aca-group__title">
        {title}
        <span className="aca-group__count">{rows.length}</span>
      </h2>
      <div className="asu-card aca-card">
        <ul className="aca-list">
          {rows.map((r) => (
            <Row key={r.def.id} row={r} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AccountsTool() {
  const signals = useAccountSignals();
  const groups = useMemo(
    () => groupAccounts(accountRows(ACCOUNTS, signals, churchDay())),
    [signals],
  );
  return (
    <div className="aca-scroll">
      <style>{ACCOUNTS_CSS}</style>
      <div className="aca">
        <div className="aca__in">
          <header className="aca-head">
            <h1>Church accounts</h1>
            <p>
              The services the website leans on, who holds each login and when anything renews. This
              page only points the way: passwords are never kept here.
            </p>
          </header>
          {groups.connected.length + groups.notSetUp.length === 0 ? (
            <EmptyState icon="checkup" moment="empty" large title="No accounts listed">
              Nothing is set up to show here yet.
            </EmptyState>
          ) : (
            <>
              <Group title="Connected" rows={groups.connected} />
              <Group title="Not set up yet" rows={groups.notSetUp} />
              <LoginsGroup />
            </>
          )}
          <p className="aca-foot">
            Need a login reset or a new account? Ask your web studio, and keep passwords out of
            email.
          </p>
        </div>
      </div>
    </div>
  );
}
