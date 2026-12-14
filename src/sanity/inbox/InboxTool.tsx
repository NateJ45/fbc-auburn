// Safe to edit by hand
// =============================================================================
// Inbox: everything that needs a person, in one place (FBC Auburn, 2026-12-13)
// =============================================================================
// Modelled on the Plain, HubSpot and Front inboxes. On a wide pane, three panes:
// views and kinds on the left (New, Mine, Done, All; Messages, Prayer requests,
// RSVPs, Forms, Team requests), the list in the middle, the open item on the
// right. On a phone, one column: the views as chips over the list, and an open
// item in place of the list with a Back button.
//
// Each item: who and what, the words (never a prayer request's), a status (New,
// In progress, Done), who it is assigned to, a private note for the team, "Reply
// by email" (a mailto: link with the subject and their words quoted; nothing is
// sent from the website) and a link to the person's contact card.
//
// Keyboard: j and k move down and up, e marks the open item Done, Escape goes
// back. Never while typing in a box.
//
// Data: /api/studio/inbox/ (src/lib/studio-inbox.ts). docs/agent/studio-inbox.md.
// =============================================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useClient, useWorkspace } from 'sanity';
import { useRouter } from 'sanity/router';
import { ArrowLeftIcon } from '@sanity/icons/ArrowLeft';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { UserIcon } from '@sanity/icons/User';
import { ClipboardIcon } from '@sanity/icons/Clipboard';
import { DocumentIcon } from '@sanity/icons/Document';
import { DownloadIcon } from '@sanity/icons/Download';
import {
  afterRemoval,
  filterInbox,
  INBOX_KINDS,
  INBOX_STATUSES,
  INBOX_VIEWS,
  KIND_LABELS,
  KIND_PLURALS,
  kindCounts,
  replyMailto,
  STATUS_WORDS,
  stepKey,
  VIEW_LABELS,
  viewCounts,
  type InboxItem,
  type InboxKind,
  type InboxStatus,
  type InboxView,
  type RsvpEvent,
} from '../../lib/studio-inbox';
import type { Person } from '../../lib/church-contacts';
import { studioToken, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { EmptyState, Skeleton } from '../ui/EmptyState';
import { TonePill, type PillTone } from '../ui/status';
import {
  changeItem,
  CONTACTS_TOOL,
  loadInbox,
  openContactWith,
  openRotaWith,
  problemWords,
  ROTA_TOOL,
  takeInboxOpen,
} from './api';
import { INBOX_CSS } from './inbox.css';
import { DELIGHT_CSS, RollingNumber, SlidingPill } from '../ui/delight';

const STATUS_TONE: Record<InboxStatus, PillTone> = {
  new: 'alert',
  'in-progress': 'info',
  done: 'quiet',
};

/** "9:40 AM" today, "Dec 10" this year, "Dec 10, 2025" before. Church time. */
export function whenWords(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const tz = 'America/New_York';
  const day = (x: Date) => x.toLocaleDateString('en-US', { timeZone: tz });
  if (day(d) === day(now))
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz });
  const sameYear =
    d.toLocaleDateString('en-US', { year: 'numeric', timeZone: tz }) ===
    now.toLocaleDateString('en-US', { year: 'numeric', timeZone: tz });
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
    timeZone: tz,
  });
}

const typing = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  if (!el) return false;
  return (
    el.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) ||
    !!el.closest?.('[role="dialog"]')
  );
};

type Loaded =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: InboxItem[]; me: Person; people: Person[]; events: RsvpEvent[] };

function useInbox() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [state, setState] = useState<Loaded>({ kind: 'loading' });
  const load = useCallback(async () => {
    const r = await loadInbox(client);
    if (!r.body.ok || !r.body.items) {
      setState({ kind: 'error', message: problemWords(r.status, r.body.error) });
      return;
    }
    setState({
      kind: 'ready',
      items: r.body.items,
      me: r.body.me ?? { id: '', name: 'Me' },
      people: r.body.people ?? [],
      events: r.body.events ?? [],
    });
  }, [client]);
  useEffect(() => {
    void load();
    const visible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', visible);
    return () => document.removeEventListener('visibilitychange', visible);
  }, [load]);
  const replace = useCallback((item: InboxItem) => {
    setState((s) =>
      s.kind === 'ready' ? { ...s, items: s.items.map((i) => (i.key === item.key ? item : i)) } : s,
    );
  }, []);
  return { state, load, replace, client };
}

function Row({
  item,
  current,
  onOpen,
}: {
  item: InboxItem;
  current: boolean;
  onOpen: (key: string) => void;
}) {
  return (
    <li>
      <button
        type="button"
        className={`aib-row${item.status === 'new' ? 'aib-row--new' : ''}`}
        aria-current={current ? 'true' : undefined}
        data-key={item.key}
        onClick={() => onOpen(item.key)}
      >
        <span className="aib-row__from">{item.from}</span>
        <span className="aib-row__when">{whenWords(item.receivedAt)}</span>
        <span className="aib-row__title">{item.title}</span>
        <span className="aib-row__meta">
          <span className="aib-tag">{KIND_LABELS[item.kind]}</span>
          {item.status === 'in-progress' && <span className="aib-tag">In progress</span>}
          {item.assignee && <span className="aib-tag">{item.assignee.name}</span>}
          {!item.emailed && <span className="aib-tag">Email did not go out</span>}
          <span className="aib-row__preview">{item.preview}</span>
        </span>
      </button>
    </li>
  );
}

function RsvpEvents({ events }: { events: RsvpEvent[] }) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [busy, setBusy] = useState<string | null>(null);
  if (!events.length) return null;
  const download = async (e: RsvpEvent) => {
    setBusy(e.key);
    try {
      const token = studioToken(client);
      const res = await fetch(`/api/studio/rsvps/?event=${encodeURIComponent(e.key)}&format=csv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      });
      if (!res.ok) return;
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `rsvps-${e.key}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="aib-events">
      <span className="aib-label">Events</span>
      <ul>
        {events.map((e) => (
          <li key={e.key}>
            <span>
              <strong>{e.name}</strong>{' '}
              <span className="aib-count">
                {e.going} coming{e.waiting ? `, ${e.waiting} waiting` : ''}
              </span>
            </span>
            <button
              type="button"
              className="aib-link"
              disabled={busy === e.key}
              onClick={() => void download(e)}
            >
              <DownloadIcon aria-hidden style={{ verticalAlign: '-4px' }} /> Spreadsheet
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Detail({
  item,
  me,
  people,
  onChanged,
  onBack,
}: {
  item: InboxItem;
  me: Person;
  people: Person[];
  onChanged: (item: InboxItem) => void;
  onBack: () => void;
}) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const router = useRouter();
  const { basePath } = useWorkspace();
  const [note, setNote] = useState(item.note);
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
  }, [item.key]);

  const send = async (body: Parameters<typeof changeItem>[1], done?: string) => {
    setError('');
    const r = await changeItem(client, body);
    if (r.body.ok && r.body.item) {
      onChanged(r.body.item);
      if (done) setSaved(done);
    } else setError(problemWords(r.status, r.body.error));
  };

  const assignOptions = useMemo(() => {
    const list = [...people];
    if (me.id && !list.some((p) => p.id === me.id)) list.unshift(me);
    if (item.assignee && !list.some((p) => p.id === item.assignee?.id)) list.push(item.assignee);
    return list;
  }, [people, me, item.assignee]);

  const mailto = replyMailto(item);
  const openRota = () => {
    if (item.rotaDate) openRotaWith(item.rotaDate);
    router.navigateUrl({ path: `${basePath}/${ROTA_TOOL}` });
  };

  const openContact = () => {
    if (!item.contactId) return;
    openContactWith(item.contactId);
    router.navigateUrl({ path: `${basePath}/${CONTACTS_TOOL}` });
  };

  return (
    <div className="aib-detail__in asu-fade">
      <button type="button" className="aib-back" onClick={onBack}>
        <ArrowLeftIcon aria-hidden /> Back to the list
      </button>
      <header className="aib-dhead">
        <div className="aib-dhead__line">
          <TonePill tone={STATUS_TONE[item.status]} label={STATUS_WORDS[item.status]} />
          <span className="aib-tag">{KIND_LABELS[item.kind]}</span>
          <span>{whenWords(item.receivedAt)}</span>
        </div>
        <h2 ref={headRef} tabIndex={-1}>
          {item.title}
        </h2>
        <div className="aib-dhead__line">
          <span>
            From <strong>{item.from}</strong>
            {item.email ? ` (${item.email})` : ''}
          </span>
        </div>
      </header>

      <p className={item.kind === 'prayer' ? 'aib-text aib-text--quiet' : 'aib-text'}>
        {item.body}
      </p>

      <div className="aib-actions">
        {mailto && (
          <a
            className="aib-btn aib-btn--solid"
            href={mailto}
            onClick={() => void send({ key: item.key, replied: true })}
          >
            <EnvelopeIcon aria-hidden /> Reply by email
          </a>
        )}
        {item.contactId ? (
          <button type="button" className="aib-btn" onClick={openContact}>
            <UserIcon aria-hidden /> Contact card
          </button>
        ) : null}
        {item.kind === 'task' && item.docId && item.docType ? (
          <button
            type="button"
            className="aib-btn"
            onClick={() =>
              router.navigateIntent('edit', {
                id: item.docId as string,
                type: item.docType as string,
              })
            }
          >
            <DocumentIcon aria-hidden /> Open the page
          </button>
        ) : null}
        {item.kind === 'rota' ? (
          <button type="button" className="aib-btn" onClick={openRota}>
            <ClipboardIcon aria-hidden /> Open the rota
          </button>
        ) : null}
        {item.status !== 'done' && (
          <button
            type="button"
            className="aib-btn"
            onClick={() => void send({ key: item.key, status: 'done' })}
          >
            Mark done
          </button>
        )}
      </div>
      {mailto && (
        <p className="aib-hint">
          Reply by email opens your own email app with their words quoted. The website sends nothing
          itself.
        </p>
      )}
      {error && (
        <p className="aib-error" role="alert">
          {error}
        </p>
      )}

      <div className="aib-fields">
        <div className="aib-field">
          <span className="aib-label" id={`st-${item.key}`}>
            Status
          </span>
          <div className="aib-seg" role="group" aria-labelledby={`st-${item.key}`}>
            {INBOX_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={item.status === s}
                onClick={() => item.status !== s && void send({ key: item.key, status: s })}
              >
                {STATUS_WORDS[s]}
              </button>
            ))}
          </div>
        </div>
        <label className="aib-field">
          <span className="aib-label">Assigned to</span>
          <select
            className="aib-select"
            value={item.assignee?.id ?? ''}
            onChange={(e) => void send({ key: item.key, assigneeId: e.target.value })}
          >
            <option value="">No one yet</option>
            {assignOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id === me.id ? `${p.name} (me)` : p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="aib-field aib-field--wide">
          <span className="aib-label">Private note</span>
          <textarea
            className="aib-area"
            value={note}
            maxLength={2000}
            onChange={(e) => {
              setNote(e.target.value);
              setSaved('');
            }}
            placeholder="Only people in the Studio see this. For example: I called her on Tuesday."
          />
        </label>
        <div className="aib-actions aib-field--wide" style={{ alignItems: 'center' }}>
          <button
            type="button"
            className="aib-btn"
            disabled={note === item.note}
            onClick={() => void send({ key: item.key, note }, 'Note saved.')}
          >
            Save note
          </button>
          <span className="aib-saved" role="status">
            {saved}
          </span>
        </div>
      </div>
    </div>
  );
}

export function InboxTool() {
  const { state, replace } = useInbox();
  const [view, setView] = useState<InboxView>('new');
  const [kind, setKind] = useState<InboxKind | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Arriving from the old Messages, RSVPs or Requests address, the bell or a contact card.
  useEffect(() => {
    const hand = takeInboxOpen();
    const fromUrl = new URLSearchParams(window.location.search).get('kind');
    const k = hand?.kind ?? fromUrl;
    if (k && (k === 'all' || (INBOX_KINDS as readonly string[]).includes(k)))
      setKind(k as InboxKind | 'all');
    if (hand?.item) {
      setView('all');
      setOpen(hand.item);
    }
  }, []);

  const ready = state.kind === 'ready' ? state : null;
  const meId = ready?.me.id;
  const list = useMemo(
    () => (ready ? filterInbox(ready.items, { view, kind, meId }) : []),
    [ready, view, kind, meId],
  );
  const counts = useMemo(
    () => (ready ? viewCounts(ready.items, kind, meId) : null),
    [ready, kind, meId],
  );
  const kinds = useMemo(() => (ready ? kindCounts(ready.items) : null), [ready]);
  const current = ready?.items.find((i) => i.key === open) ?? null;

  const onChanged = useCallback(
    (item: InboxItem) => {
      const leaves = !filterInbox([item], { view, kind, meId }).length;
      if (leaves && item.key === open) setOpen(afterRemoval(list, item.key));
      replace(item);
    },
    [view, kind, meId, open, list, replace],
  );

  /** Closes the open item and puts focus back on its row in the list. */
  const closeItem = useCallback(() => {
    setOpen(null);
    if (!open) return;
    const key = open;
    window.setTimeout(
      () => listRef.current?.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus(),
      0,
    );
  }, [open]);

  // Keyboard: j/k, e, Escape.
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      if (e.key === 'j' || e.key === 'k') {
        e.preventDefault();
        const next = stepKey(list, open, e.key === 'j' ? 1 : -1);
        if (next) {
          setOpen(next);
          listRef.current
            ?.querySelector(`[data-key="${next}"]`)
            ?.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'e' && current && current.status !== 'done') {
        e.preventDefault();
        void changeItem(client, { key: current.key, status: 'done' }).then((r) => {
          if (r.body.ok && r.body.item) onChanged(r.body.item);
        });
      } else if (e.key === 'Escape' && open) {
        closeItem();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [list, open, current, client, onChanged, closeItem]);

  const pickView = (v: InboxView) => {
    setView(v);
    setOpen(null);
  };
  const pickKind = (k: InboxKind | 'all') => {
    setKind(k);
    setOpen(null);
  };

  return (
    <div className="aib-host">
      <style>{INBOX_CSS + DELIGHT_CSS}</style>
      <div className="aib" data-open={current ? '' : undefined}>
        <header className="aib-head">
          <h1>Inbox</h1>
          <p>
            Messages, prayer requests, RSVPs, forms and team requests in one place. Everyone you add
            to the Studio can see them.
          </p>
        </header>
        <div className="aib-body">
          <nav className="aib-views aib-pane" aria-label="Inbox views" ref={navRef} data-pill="">
            <SlidingPill host={navRef} group='[data-group="views"]' watch={view} />
            <SlidingPill host={navRef} group='[data-group="kind"]' watch={kind} />
            <div className="aib-views__group" data-group="views">
              <p className="aib-views__title">Views</p>
              {INBOX_VIEWS.map((v) => (
                <button
                  key={v}
                  type="button"
                  className="aib-view"
                  aria-pressed={view === v}
                  onClick={() => pickView(v)}
                >
                  {VIEW_LABELS[v]}
                  {counts && (
                    <span className="aib-count">
                      <RollingNumber value={counts[v]} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="aib-views__group" data-group="kind">
              <p className="aib-views__title">Kind</p>
              <button
                type="button"
                className="aib-view"
                aria-pressed={kind === 'all'}
                onClick={() => pickKind('all')}
              >
                Everything
              </button>
              {INBOX_KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="aib-view"
                  aria-pressed={kind === k}
                  onClick={() => pickKind(k)}
                >
                  {KIND_PLURALS[k]}
                  {kinds && kinds[k] > 0 && (
                    <span className="aib-count" aria-label={`${kinds[k]} new`}>
                      <RollingNumber value={kinds[k]} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <p
              className="aib-keys aib-views__title"
              style={{ textTransform: 'none', letterSpacing: 0 }}
            >
              <kbd>j</kbd> <kbd>k</kbd> move, <kbd>e</kbd> done, <kbd>Esc</kbd> back
            </p>
          </nav>

          <section className="aib-pane aib-listpane" aria-label="Items">
            {kind === 'rsvp' && ready && <RsvpEvents events={ready.events} />}
            {state.kind === 'loading' && (
              <div style={{ padding: 16 }}>
                <Skeleton rows lines={6} label="Loading the Inbox" />
              </div>
            )}
            {state.kind === 'error' && (
              <div className="aib-empty">
                <EmptyState icon="message" title="The Inbox could not load">
                  {state.message}
                </EmptyState>
              </div>
            )}
            {ready && list.length === 0 && (
              <div className="aib-empty">
                <EmptyState icon="message" title={view === 'new' ? 'Nothing new' : 'Nothing here'}>
                  {view === 'new'
                    ? 'Everything has been seen. New messages from the website land here.'
                    : view === 'mine'
                      ? 'Nothing is assigned to you right now.'
                      : 'Nothing matches this view yet.'}
                </EmptyState>
              </div>
            )}
            {ready && list.length > 0 && (
              <ul className="aib-list" ref={listRef}>
                {list.map((i) => (
                  <Row key={i.key} item={i} current={i.key === open} onOpen={setOpen} />
                ))}
              </ul>
            )}
          </section>

          <section className="aib-pane aib-detail" aria-label="The open item">
            {current && ready ? (
              <Detail
                key={current.key}
                item={current}
                me={ready.me}
                people={ready.people}
                onChanged={onChanged}
                onBack={closeItem}
              />
            ) : (
              ready && (
                <EmptyState icon="message" title="Pick something from the list">
                  Or press j to open the first one.
                </EmptyState>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
