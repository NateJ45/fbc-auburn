// Safe to edit by hand
// =============================================================================
// Contacts: a light church CRM (FBC Auburn, 2026-12-13, decided by Nathan)
// =============================================================================
// Everyone who has reached the church through the website, one card per email
// address. Named Contacts because "People" is the Studio's logins.
//
// Wide pane: the searchable list (stage and tag filters) beside the open card.
// Phone: the list, then the card in its place with a Back button.
//
// A card: name, email, phone, stage (New, Contacted, Visited, Connected), tags
// (visitor, member, volunteer or anything typed), private notes, who is following
// up, and a timeline of every message, form, RSVP and newsletter change, newest
// first (a row opens it in the Inbox). "Remove this person" deletes the card and
// everything linked to it, after a dialog that names what goes.
//
// Out of scope on purpose: giving history, a member directory, member logins,
// bulk email. Data: /api/studio/contacts/ (src/lib/studio-contacts.ts), D1 only,
// never Sanity. docs/agent/studio-contacts.md.
// =============================================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useClient, useWorkspace } from 'sanity';
import { useRouter } from 'sanity/router';
import { ArrowLeftIcon } from '@sanity/icons/ArrowLeft';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { TrashIcon } from '@sanity/icons/Trash';
import {
  displayName,
  filterContacts,
  isPlaceholderEmail,
  removalWords,
  STAGE_HINTS,
  STAGE_LABELS,
  stageCounts,
  STAGES,
  SUGGESTED_TAGS,
  tagsInUse,
  type ContactItem,
  type Person,
  type Stage,
  type TimelineEntry,
} from '../../lib/church-contacts';
import { contactStats, statsSentence } from '../../lib/church-contact-stats';
import { WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { EmptyState, Skeleton } from '../ui/EmptyState';
import { TonePill, type PillTone } from '../ui/status';
import {
  changeContact,
  INBOX_TOOL,
  loadContact,
  loadContacts,
  openInboxWith,
  openRotaWith,
  problemWords,
  ROTA_TOOL,
  takeContactOpen,
} from './api';
import { whenWords } from './InboxTool';
import { INBOX_CSS } from './inbox.css';
import { DELIGHT_CSS, RollingNumber, SlidingPill } from '../ui/delight';

export const ACCESS_LINE = 'Everyone you add to the Studio can see contacts and prayer requests.';

const STAGE_TONE: Record<Stage, PillTone> = {
  new: 'alert',
  contacted: 'info',
  visited: 'warn',
  connected: 'ok',
};

const NEWSLETTER_WORDS: Record<string, string> = {
  subscribed: 'On the newsletter',
  pending: 'Newsletter not confirmed',
  unsubscribed: 'Left the newsletter',
};

type Loaded =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; contacts: ContactItem[]; me: Person; people: Person[] };

type Card =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | {
      kind: 'ready';
      contact: ContactItem;
      timeline: TimelineEntry[];
      counts: { messages: number; forms: number; rsvps: number; newsletter: boolean };
    };

function ContactCard({
  id,
  me,
  people,
  onChanged,
  onRemoved,
  onBack,
}: {
  id: number;
  me: Person;
  people: Person[];
  onChanged: (c: ContactItem) => void;
  onRemoved: (id: number) => void;
  onBack: () => void;
}) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const router = useRouter();
  const { basePath } = useWorkspace();
  const [card, setCard] = useState<Card>({ kind: 'loading' });
  const [draft, setDraft] = useState({ name: '', phone: '', notes: '' });
  const [newTag, setNewTag] = useState('');
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async () => {
    const r = await loadContact(client, id);
    if (!r.body.ok || !r.body.contact) {
      setCard({ kind: 'error', message: problemWords(r.status, r.body.error) });
      return;
    }
    setCard({
      kind: 'ready',
      contact: r.body.contact,
      timeline: r.body.timeline ?? [],
      counts: r.body.counts ?? { messages: 0, forms: 0, rsvps: 0, newsletter: false },
    });
    setDraft({
      name: r.body.contact.name,
      phone: r.body.contact.phone,
      notes: r.body.contact.notes,
    });
  }, [client, id]);

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (card.kind === 'ready') headRef.current?.focus({ preventScroll: true });
  }, [card.kind, id]);

  const assignOptions = useMemo(() => {
    const list = [...people];
    if (me.id && !list.some((p) => p.id === me.id)) list.unshift(me);
    const a = card.kind === 'ready' ? card.contact.assignee : null;
    if (a && !list.some((p) => p.id === a.id)) list.push(a);
    return list;
  }, [people, me, card]);

  if (card.kind === 'loading')
    return (
      <div className="aib-detail__in">
        <Skeleton lines={6} label="Loading the contact card" />
      </div>
    );
  if (card.kind === 'error')
    return (
      <div className="aib-detail__in">
        <button type="button" className="aib-back" onClick={onBack}>
          <ArrowLeftIcon aria-hidden /> Back to contacts
        </button>
        <EmptyState icon="people" title="This card could not load">
          {card.message}
        </EmptyState>
      </div>
    );

  const c = card.contact;
  const save = async (patch: Record<string, unknown>, done?: string) => {
    setError('');
    const r = await changeContact(client, { id: c.id, ...patch });
    if (!r.body.ok) {
      setError(problemWords(r.status, r.body.error));
      return;
    }
    const assignee =
      patch.assigneeId !== undefined
        ? (assignOptions.find((p) => p.id === patch.assigneeId) ?? null)
        : c.assignee;
    const next: ContactItem = {
      ...c,
      ...(patch.name !== undefined ? { name: String(patch.name).trim() } : {}),
      ...(patch.phone !== undefined ? { phone: String(patch.phone).trim() } : {}),
      ...(patch.notes !== undefined ? { notes: String(patch.notes).trim() } : {}),
      ...(patch.stage !== undefined ? { stage: patch.stage as Stage } : {}),
      ...(patch.tags !== undefined ? { tags: patch.tags as string[] } : {}),
      assignee,
    };
    setCard({ ...card, contact: next });
    onChanged(next);
    if (done) setSaved(done);
  };
  const toggleTag = (t: string) =>
    void save({ tags: c.tags.includes(t) ? c.tags.filter((x) => x !== t) : [...c.tags, t] });
  const addTag = () => {
    const t = newTag.trim().toLowerCase();
    if (t && !c.tags.includes(t)) void save({ tags: [...c.tags, t] });
    setNewTag('');
  };
  const dirty = draft.name !== c.name || draft.phone !== c.phone || draft.notes !== c.notes;
  const removeNow = async () => {
    const r = await changeContact(client, { id: c.id, remove: true });
    dialogRef.current?.close();
    if (r.body.ok) onRemoved(c.id);
    else setError(problemWords(r.status, r.body.error));
  };
  /** A rota row opens the Rota on that week (src/sanity/rota/). */
  const openInRota = (date: string) => {
    openRotaWith(date);
    router.navigateUrl({ path: `${basePath}/${ROTA_TOOL}` });
  };
  const openInInbox = (key: string) => {
    openInboxWith({ kind: 'all', item: key });
    router.navigateUrl({ path: `${basePath}/${INBOX_TOOL}` });
  };
  const allTags = [
    ...SUGGESTED_TAGS,
    ...c.tags.filter((t) => !(SUGGESTED_TAGS as readonly string[]).includes(t)),
  ];
  const goes = removalWords(card.counts);

  return (
    <div className="aib-detail__in asu-fade">
      <button type="button" className="aib-back" onClick={onBack}>
        <ArrowLeftIcon aria-hidden /> Back to contacts
      </button>
      <header className="aib-dhead">
        <div className="aib-dhead__line">
          <TonePill
            tone={STAGE_TONE[c.stage]}
            label={STAGE_LABELS[c.stage]}
            hint={STAGE_HINTS[c.stage]}
          />
          {c.newsletter && (
            <span className="aib-tag">{NEWSLETTER_WORDS[c.newsletter] ?? 'Newsletter'}</span>
          )}
          <span>Since {whenWords(c.createdAt)}</span>
        </div>
        <h2 ref={headRef} tabIndex={-1}>
          {displayName(c)}
        </h2>
        <div className="aib-dhead__line">
          {/* A rota volunteer added with no email has a placeholder address: say so. */}
          <span>{isPlaceholderEmail(c.email) ? 'No email' : c.email}</span>
          {c.phone && <span>{c.phone}</span>}
        </div>
      </header>

      {isPlaceholderEmail(c.email) ? null : (
        <div className="aib-actions">
          <a className="aib-btn aib-btn--solid" href={`mailto:${encodeURIComponent(c.email)}`}>
            <EnvelopeIcon aria-hidden /> Email {c.name ? c.name.split(' ')[0] : 'them'}
          </a>
        </div>
      )}
      {error && (
        <p className="aib-error" role="alert">
          {error}
        </p>
      )}

      <div className="aib-fields">
        <div className="aib-field aib-field--wide">
          <span className="aib-label" id={`stage-${c.id}`}>
            Stage
          </span>
          <div className="aib-seg" role="group" aria-labelledby={`stage-${c.id}`}>
            {STAGES.map((s) => (
              <button
                key={s}
                type="button"
                title={STAGE_HINTS[s]}
                aria-pressed={c.stage === s}
                onClick={() => c.stage !== s && void save({ stage: s })}
              >
                {STAGE_LABELS[s]}
              </button>
            ))}
          </div>
        </div>
        <div className="aib-field aib-field--wide">
          <span className="aib-label" id={`tags-${c.id}`}>
            Tags
          </span>
          <div className="aib-chips" role="group" aria-labelledby={`tags-${c.id}`}>
            {allTags.map((t) => (
              <button
                key={t}
                type="button"
                className="aib-chip"
                aria-pressed={c.tags.includes(t)}
                onClick={() => toggleTag(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <form
            className="aib-actions"
            onSubmit={(e) => {
              e.preventDefault();
              addTag();
            }}
          >
            <input
              className="aib-input"
              style={{ flex: '1 1 160px', width: 'auto' }}
              value={newTag}
              maxLength={30}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="Add a tag, like choir"
              aria-label="New tag"
            />
            <button type="submit" className="aib-btn" disabled={!newTag.trim()}>
              Add tag
            </button>
          </form>
        </div>
        <label className="aib-field">
          <span className="aib-label">Name</span>
          <input
            className="aib-input"
            value={draft.name}
            maxLength={120}
            onChange={(e) => {
              setDraft({ ...draft, name: e.target.value });
              setSaved('');
            }}
          />
        </label>
        <label className="aib-field">
          <span className="aib-label">Phone</span>
          <input
            className="aib-input"
            type="tel"
            value={draft.phone}
            maxLength={40}
            onChange={(e) => {
              setDraft({ ...draft, phone: e.target.value });
              setSaved('');
            }}
          />
        </label>
        <label className="aib-field">
          <span className="aib-label">Following up</span>
          <select
            className="aib-select"
            value={c.assignee?.id ?? ''}
            onChange={(e) => void save({ assigneeId: e.target.value })}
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
          <span className="aib-label">Notes</span>
          <textarea
            className="aib-area"
            value={draft.notes}
            maxLength={4000}
            onChange={(e) => {
              setDraft({ ...draft, notes: e.target.value });
              setSaved('');
            }}
            placeholder="Only people in the Studio see this. For example: came to the Advent supper with two kids."
          />
        </label>
        <div className="aib-actions aib-field--wide" style={{ alignItems: 'center' }}>
          <button
            type="button"
            className="aib-btn"
            disabled={!dirty}
            onClick={() =>
              void save({ name: draft.name, phone: draft.phone, notes: draft.notes }, 'Saved.')
            }
          >
            Save details
          </button>
          <span className="aib-saved" role="status">
            {saved}
          </span>
        </div>
      </div>

      <section className="aib-field" aria-label="Timeline">
        <span className="aib-label">Timeline</span>
        {card.timeline.length === 0 ? (
          <p className="aib-hint">Nothing linked yet.</p>
        ) : (
          <ol className="aib-timeline">
            {card.timeline.map((t) => (
              <li key={t.key}>
                <div className="aib-timeline__title">
                  {t.rotaDate ? (
                    <button
                      type="button"
                      className="aib-link"
                      onClick={() => openInRota(t.rotaDate as string)}
                    >
                      {t.title}
                    </button>
                  ) : t.inboxKey ? (
                    <button
                      type="button"
                      className="aib-link"
                      onClick={() => openInInbox(t.inboxKey as string)}
                    >
                      {t.title}
                    </button>
                  ) : (
                    t.title
                  )}
                </div>
                <div className="aib-timeline__when">{whenWords(t.at)}</div>
                {t.detail && <p className="aib-timeline__detail">{t.detail}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>

      <div>
        <button
          type="button"
          className="aib-btn aib-btn--danger"
          onClick={() => dialogRef.current?.showModal()}
        >
          <TrashIcon aria-hidden /> Remove this person
        </button>
      </div>

      <dialog className="aib-dialog" ref={dialogRef} aria-labelledby={`rm-${c.id}`}>
        <div className="aib-dialog__in">
          <h2 id={`rm-${c.id}`}>Remove {displayName(c)}?</h2>
          <p>
            This deletes {goes}. It cannot be undone. Prayer requests are never linked to anyone, so
            none are touched.
          </p>
          <div className="aib-actions">
            <button
              type="button"
              className="aib-btn aib-btn--solid"
              onClick={() => void removeNow()}
            >
              Remove for good
            </button>
            <button
              type="button"
              className="aib-btn"
              autoFocus
              onClick={() => dialogRef.current?.close()}
            >
              Keep them
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export function ContactsTool() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [state, setState] = useState<Loaded>({ kind: 'loading' });
  const [query, setQuery] = useState('');
  const [stage, setStage] = useState<Stage | 'all'>('all');
  const [tag, setTag] = useState<string>('all');
  const [open, setOpen] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const load = useCallback(async () => {
    const r = await loadContacts(client);
    if (!r.body.ok || !r.body.contacts) {
      setState({ kind: 'error', message: problemWords(r.status, r.body.error) });
      return;
    }
    setState({
      kind: 'ready',
      contacts: r.body.contacts,
      me: r.body.me ?? { id: '', name: 'Me' },
      people: r.body.people ?? [],
    });
  }, [client]);
  useEffect(() => {
    void load();
    const id = takeContactOpen();
    if (id) setOpen(id);
  }, [load]);

  const ready = state.kind === 'ready' ? state : null;
  const list = useMemo(
    () => (ready ? filterContacts(ready.contacts, { query, stage, tag }) : []),
    [ready, query, stage, tag],
  );
  const counts = useMemo(() => (ready ? stageCounts(ready.contacts) : null), [ready]);
  const stats = useMemo(() => (ready ? contactStats(ready.contacts, new Date()) : null), [ready]);
  const tags = useMemo(() => (ready ? tagsInUse(ready.contacts) : []), [ready]);

  /** Closes the open card and puts focus back on that person's row. */
  const closeCard = useCallback(() => {
    setOpen(null);
    if (!open) return;
    const id = open;
    window.setTimeout(
      () => listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus(),
      0,
    );
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== 'Escape' || !open || el?.closest?.('dialog')) return;
      closeCard();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, closeCard]);

  const onChanged = (c: ContactItem) =>
    setState((s) =>
      s.kind === 'ready' ? { ...s, contacts: s.contacts.map((x) => (x.id === c.id ? c : x)) } : s,
    );
  const onRemoved = (id: number) => {
    setState((s) =>
      s.kind === 'ready' ? { ...s, contacts: s.contacts.filter((x) => x.id !== id) } : s,
    );
    setOpen(null);
  };

  return (
    <div className="aib-host">
      <style>{INBOX_CSS + DELIGHT_CSS}</style>
      <div className="aib" data-open={open ? '' : undefined}>
        <header className="aib-head">
          <h1>Contacts</h1>
          <p>Everyone who has written, signed up or RSVPed through the website, one card each.</p>
          {stats ? (
            <div className="aib-stats" role="group" aria-label="Contacts at a glance">
              <dl className="aib-stats__grid">
                <div>
                  <dt>New this month</dt>
                  <dd>
                    <RollingNumber value={stats.newThisMonth} />
                  </dd>
                </div>
                <div>
                  <dt>Waiting for a reply</dt>
                  <dd>
                    <RollingNumber value={stats.waiting} />
                  </dd>
                </div>
                <div>
                  <dt>Followed up</dt>
                  <dd>
                    <RollingNumber value={stats.followedUp} />
                  </dd>
                </div>
              </dl>
              <p className="aib-stats__next">{statsSentence(stats)}</p>
            </div>
          ) : null}
        </header>
        <div className="aib-body aib-body--two">
          <section className="aib-pane aib-listpane" aria-label="Contacts">
            <p className="aib-access">{ACCESS_LINE}</p>
            <div className="aib-search">
              <input
                className="aib-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, email, phone or tag"
                aria-label="Search contacts"
              />
              <div
                className="aib-chips"
                role="group"
                aria-label="Stage"
                ref={stageRef}
                data-pill=""
              >
                <SlidingPill host={stageRef} watch={stage} />
                <button
                  type="button"
                  className="aib-chip"
                  aria-pressed={stage === 'all'}
                  onClick={() => setStage('all')}
                >
                  Every stage
                </button>
                {STAGES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="aib-chip"
                    aria-pressed={stage === s}
                    onClick={() => setStage(s)}
                  >
                    {STAGE_LABELS[s]}
                    {counts && (
                      <span className="aib-count">
                        <RollingNumber value={counts[s]} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {tags.length > 0 && (
                <div className="aib-chips" role="group" aria-label="Tag" ref={tagRef} data-pill="">
                  <SlidingPill host={tagRef} watch={`${tag}|${tags.join(',')}`} />
                  <button
                    type="button"
                    className="aib-chip"
                    aria-pressed={tag === 'all'}
                    onClick={() => setTag('all')}
                  >
                    Any tag
                  </button>
                  {tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="aib-chip"
                      aria-pressed={tag === t}
                      onClick={() => setTag(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {state.kind === 'loading' && (
              <div style={{ padding: 16 }}>
                <Skeleton rows lines={6} label="Loading contacts" />
              </div>
            )}
            {state.kind === 'error' && (
              <div className="aib-empty">
                <EmptyState icon="people" title="Contacts could not load">
                  {state.message}
                </EmptyState>
              </div>
            )}
            {ready && list.length === 0 && (
              <div className="aib-empty">
                <EmptyState
                  icon="people"
                  moment={ready.contacts.length ? undefined : 'empty'}
                  title={ready.contacts.length ? 'No one matches' : 'No contacts yet'}
                >
                  {ready.contacts.length
                    ? 'Try fewer words, or pick Every stage.'
                    : 'When someone writes, fills in a form or RSVPs on the website, their card appears here.'}
                </EmptyState>
              </div>
            )}
            {ready && list.length > 0 && (
              <ul className="aib-list" ref={listRef}>
                {list.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className="aib-row"
                      data-id={c.id}
                      aria-current={c.id === open ? 'true' : undefined}
                      onClick={() => setOpen(c.id)}
                    >
                      <span className="aib-row__from">{displayName(c)}</span>
                      <span className="aib-row__when">{whenWords(c.lastSeenAt)}</span>
                      <span className="aib-row__title">
                        {isPlaceholderEmail(c.email) ? 'No email' : c.email}
                      </span>
                      <span className="aib-row__meta">
                        <span className="aib-tag">{STAGE_LABELS[c.stage]}</span>
                        {c.tags.slice(0, 3).map((t) => (
                          <span key={t} className="aib-tag">
                            {t}
                          </span>
                        ))}
                        {c.assignee && <span className="aib-tag">{c.assignee.name}</span>}
                        <span className="aib-row__preview">
                          {c.items === 1 ? '1 item' : `${c.items} items`}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="aib-pane aib-detail" aria-label="Contact card">
            {open && ready ? (
              <ContactCard
                key={open}
                id={open}
                me={ready.me}
                people={ready.people}
                onChanged={onChanged}
                onRemoved={onRemoved}
                onBack={closeCard}
              />
            ) : (
              ready && (
                <EmptyState icon="people" title="Pick someone from the list">
                  Their card shows everything they have sent the church.
                </EmptyState>
              )
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
