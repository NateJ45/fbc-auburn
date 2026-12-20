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
import { CheckmarkIcon } from '@sanity/icons/Checkmark';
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
import { groupByTime } from '../../lib/studio-time-groups';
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

/** How long Undo is offered after Mark done. */
const UNDO_MS = 5000;
const CHURCH_TZ = 'America/New_York';

/** A Mark done waiting for its toast to go: the item as it was before. */
interface Pending {
  prev: InboxItem;
  /** It was the open item, so Undo opens it again. */
  wasOpen: boolean;
}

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

/** Class names joined without a template literal (the Tailwind prettier plugin trims a
 * conditional class's leading space inside one, which had joined aib-row and aib-row--new). */
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');

function Row({
  item,
  current,
  onOpen,
  onDone,
  onReplied,
}: {
  item: InboxItem;
  current: boolean;
  onOpen: (key: string) => void;
  onDone: (item: InboxItem) => void;
  onReplied: (item: InboxItem) => void;
}) {
  const mailto = replyMailto(item);
  const canDone = item.status !== 'done';
  return (
    <li className="aib-rowwrap">
      <button
        type="button"
        className={cx('aib-row', item.status === 'new' && 'aib-row--new')}
        aria-current={current ? 'true' : undefined}
        data-key={item.key}
        onClick={() => onOpen(item.key)}
      >
        <span className="aib-row__from">
          {item.from}
          {item.status === 'new' ? <span className="adl-sr"> (new)</span> : null}
        </span>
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
      {/* The row's own quick actions: the same ones the open item offers, shown on hover and
          when a keyboard reaches them (Tab from the row). Each has its words, not just an icon. */}
      {canDone || mailto ? (
        <span className="aib-rowacts">
          {mailto ? (
            <a className="aib-rowact" href={mailto} onClick={() => onReplied(item)}>
              <EnvelopeIcon aria-hidden />
              Reply<span className="adl-sr"> by email to {item.from}</span>
            </a>
          ) : null}
          {canDone ? (
            <button type="button" className="aib-rowact" onClick={() => onDone(item)}>
              <CheckmarkIcon aria-hidden />
              Done<span className="adl-sr">: mark {item.title} done</span>
            </button>
          ) : null}
        </span>
      ) : null}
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
  onDone,
  onBack,
}: {
  item: InboxItem;
  me: Person;
  people: Person[];
  onChanged: (item: InboxItem) => void;
  /** Mark done with the undo toast (the write waits until the toast has gone). */
  onDone: (item: InboxItem) => void;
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
          <button type="button" className="aib-btn" onClick={() => onDone(item)}>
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
                onClick={() =>
                  item.status === s
                    ? undefined
                    : s === 'done'
                      ? onDone(item)
                      : void send({ key: item.key, status: s })
                }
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
  const listRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [now, setNow] = useState(() => Date.now());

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

  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });

  // Mark done with Undo. The item leaves the list at once and a toast offers Undo for five
  // seconds; the write waits until then, so Undo puts back exactly what was there (nothing
  // was saved, so the Requests table, the message status and the counts never moved).
  // Leaving the Inbox or hiding the tab saves at once.
  const [undo, setUndo] = useState<Pending | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [toastNote, setToastNote] = useState('');

  const commit = useCallback(() => {
    const p = pendingRef.current;
    window.clearTimeout(timerRef.current);
    if (!p) return;
    pendingRef.current = null;
    setUndo(null);
    void changeItem(client, { key: p.prev.key, status: 'done' }).then((r) => {
      if (r.body.ok && r.body.item) replace(r.body.item);
      else {
        // The save failed: the item comes back as it was, and the toast says so.
        replace(p.prev);
        setToastNote(
          `Could not mark ${p.prev.title} done. ${problemWords(r.status, r.body.error)}`,
        );
      }
    });
  }, [client, replace]);

  const startTimer = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(commit, UNDO_MS);
  }, [commit]);

  const markDone = useCallback(
    (item: InboxItem) => {
      if (item.status === 'done') return;
      commit(); // one toast at a time: an earlier one saves now
      const p: Pending = { prev: item, wasOpen: item.key === open };
      pendingRef.current = p;
      setUndo(p);
      setToastNote('');
      const done: InboxItem = { ...item, status: 'done' };
      if (item.key === open && !filterInbox([done], { view, kind, meId }).length)
        setOpen(afterRemoval(list, item.key));
      replace(done);
      startTimer();
    },
    [commit, open, view, kind, meId, list, replace, startTimer],
  );

  const undoDone = useCallback(() => {
    const p = pendingRef.current;
    window.clearTimeout(timerRef.current);
    if (!p) return;
    pendingRef.current = null;
    setUndo(null);
    replace(p.prev);
    if (p.wasOpen) setOpen(p.prev.key);
    // Focus goes back to the row it came from, so a keyboard user is where they were.
    window.setTimeout(
      () => listRef.current?.querySelector<HTMLElement>(`[data-key="${p.prev.key}"]`)?.focus(),
      0,
    );
  }, [replace]);

  // Leaving the Inbox or hiding the tab saves what is waiting.
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && commit();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', commit);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', commit);
      commit();
    };
  }, [commit]);

  // A failed-save note clears itself.
  useEffect(() => {
    if (!toastNote) return;
    const t = window.setTimeout(() => setToastNote(''), UNDO_MS * 2);
    return () => window.clearTimeout(t);
  }, [toastNote]);

  const replied = useCallback(
    (item: InboxItem) =>
      void changeItem(client, { key: item.key, replied: true }).then((r) => {
        if (r.body.ok && r.body.item) onChanged(r.body.item);
      }),
    [client, onChanged],
  );

  // The headings (Today, Last 7 days...) in church time; now moves on when the list does.
  useEffect(() => setNow(Date.now()), [state]);
  const sections = useMemo(
    () => groupByTime(list, (i) => i.receivedAt, now, CHURCH_TZ),
    [list, now],
  );

  // Keyboard: j/k, e, Escape.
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
        markDone(current);
      } else if (e.key === 'Escape' && open) {
        closeItem();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [list, open, current, markDone, closeItem]);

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
              <span className="aib-key">
                <kbd>j</kbd> <kbd>k</kbd> move
              </span>{' '}
              <span className="aib-key">
                <kbd>e</kbd> done
              </span>{' '}
              <span className="aib-key">
                <kbd>Esc</kbd> back
              </span>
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
              <div className="aib-empty asu-fade">
                <EmptyState
                  icon="message"
                  moment={view === 'new' || view === 'mine' ? 'rest' : 'empty'}
                  title={view === 'new' || view === 'mine' ? 'Nothing waiting' : 'Nothing here'}
                >
                  {view === 'new'
                    ? 'Everything has been seen. New messages from the website land here.'
                    : view === 'mine'
                      ? 'Nothing is assigned to you right now.'
                      : 'Nothing matches this view yet.'}
                </EmptyState>
              </div>
            )}
            {ready && list.length > 0 && (
              <div ref={listRef}>
                {sections.map((sec) => (
                  <section key={sec.group} aria-labelledby={`aib-g-${sec.group}`}>
                    <h2 className="aib-group" id={`aib-g-${sec.group}`}>
                      {sec.label}
                    </h2>
                    <ul className="aib-list">
                      {sec.items.map((i) => (
                        <Row
                          key={i.key}
                          item={i}
                          current={i.key === open}
                          onOpen={setOpen}
                          onDone={markDone}
                          onReplied={replied}
                        />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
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
                onDone={markDone}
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
      {/* The undo toast. Polite, so a screen reader hears it after what it is saying; the
          timer pauses while the pointer or the keyboard is on it. */}
      <div className="aib-toastzone" role="status" aria-live="polite">
        {undo ? (
          <div
            key={undo.prev.key}
            className="aib-toast"
            onMouseEnter={() => window.clearTimeout(timerRef.current)}
            onMouseLeave={startTimer}
            onFocus={() => window.clearTimeout(timerRef.current)}
            onBlur={startTimer}
          >
            <span className="aib-toast__text">
              Marked done: <strong>{undo.prev.title}</strong>
            </span>
            <button type="button" className="aib-toast__undo" onClick={undoDone}>
              Undo
            </button>
          </div>
        ) : toastNote ? (
          <div className="aib-toast">
            <span className="aib-toast__text">{toastNote}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
