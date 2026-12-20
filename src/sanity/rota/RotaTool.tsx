// Safe to edit by hand
// =============================================================================
// RotaTool - the serving rota (FBC Auburn, 2026-12-13; services, jobs and people)
// =============================================================================
// Who is serving at each service. Design references: the schedule grids of Deputy,
// 7shifts and Square. A wide pane shows the services in the visible four weeks
// across (one column per date and service, in date order) and the jobs down; a job
// that needs two people has two spots in its cell. An open spot (nobody, or "Can't
// make it") is dashed and brick-tinted. A narrow pane shows one card per service.
// The chip row picks All services or one.
//
// Click a spot: the assign popover (a bottom sheet on a phone) suggests people who
// can do that job and are free first, warns (never blocks) about away dates,
// pauses, serving twice at one service, the monthly limit and missing emails, adds a
// new volunteer, sets Asked / Confirmed / Can't make it, or takes the person off.
// Every write carries the spot's updated_at; if someone else changed it first the
// spot reloads with a short note. The panels (Services, Jobs, Volunteers, Copy
// from, Print this month) are in RotaPanels.tsx.
//
// Data: /api/studio/rota/ (src/lib/studio-rota.ts); rules: src/lib/church-rota.ts.
// docs/agent/studio-rota.md.
// =============================================================================
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { useClient } from 'sanity';
import { AddIcon } from '@sanity/icons/Add';
import { BellIcon } from '@sanity/icons/Bell';
import { ChevronLeftIcon } from '@sanity/icons/ChevronLeft';
import { ChevronRightIcon } from '@sanity/icons/ChevronRight';
import { CloseIcon } from '@sanity/icons/Close';
import { EditIcon } from '@sanity/icons/Edit';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { UsersIcon } from '@sanity/icons/Users';
import { DocumentIcon as PrintIcon } from '@sanity/icons/Document';
import {
  buildGrid,
  byOccurrence,
  dateLabel,
  DEFAULT_SETTINGS,
  DEFAULT_WEEKS,
  needsSomeone,
  occurrences,
  pickerRows,
  ROTA_STATUS_WORDS,
  serviceAt,
  shortDate,
  shortDay,
  timeLabel,
  warningWords,
  type GridCell,
  type GridPosition,
  type Occurrence,
  type RotaPerson,
  type RotaRole,
  type RotaService,
  type RotaSettings,
  type RotaSlot,
  type RotaStatus,
} from '../../lib/church-rota';
import { addDays } from '../../lib/church-facts';
import { EmptyState, Skeleton } from '../ui/EmptyState';
import { WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { problemWords, takeRotaOpen } from '../inbox/api';
import { summarizeOccurrence, summaryLines } from '../../lib/rota-summary';
import { loadRota, rotaAction, type RotaAnswer } from './api';
import {
  CopyDialog,
  JobsDialog,
  PrintDialog,
  ServicesDialog,
  VolunteersDialog,
} from './RotaPanels';
import { ROTA_CSS } from './rota.css';
import { DayDialog, remindWords } from './RotaDay';
import { DELIGHT_CSS, MOMENTS, ms, play, SlidingPill } from '../ui/delight';
import { MOTION } from '../ui/surface';

/** The pane width (px) at which the grid gives way to the per-service list. */
const NARROW = 760;

export interface Ready {
  today: string;
  from: string;
  to: string;
  services: RotaService[];
  roles: RotaRole[];
  off: Set<string>;
  slots: RotaSlot[];
  people: RotaPerson[];
  settings: RotaSettings;
  mailOn: boolean;
}

type Loaded =
  { kind: 'loading' } | { kind: 'error'; message: string } | ({ kind: 'ready' } & Ready);

/** Which spot the popover is for (the cell itself is read fresh from the grid each render). */
interface OpenSpot {
  occKey: string;
  roleId: number;
  position: number;
  anchor: HTMLElement | null;
  note?: string;
}

export type Act = (body: Record<string, unknown>) => Promise<RotaAnswer & { status?: number }>;

/** What a spot says under the name: words first, so colour and dash style never carry it alone. */
const spotWords = (s: RotaStatus) =>
  s === 'asked'
    ? 'Awaiting reply'
    : s === 'declined'
      ? "Can't make it. Find cover"
      : ROTA_STATUS_WORDS[s];

const dotClass = (s: RotaStatus) => `arota-dot arota-dot--${s}`;

/** Joins class names (a template literal loses its spaces to the Tailwind prettier plugin). */
export const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(' ');

/** "Wednesday, December 16, Bible study at 6:00 pm". */
const occWords = (o: Occurrence) =>
  `${dateLabel(o.date)}, ${serviceAt(o.service.name, o.service.time)}`;

// -----------------------------------------------------------------------------
// One spot
// -----------------------------------------------------------------------------

function Spot({
  cell,
  pos,
  expanded,
  onOpen,
}: {
  cell: GridCell;
  pos: GridPosition;
  expanded: boolean;
  onOpen: (el: HTMLElement) => void;
}) {
  const open = pos.status === 'open';
  const many = cell.role.needed > 1 || pos.extra;
  // When someone says yes (the status turns Confirmed while the rota is open), their
  // name settles into the spot. A first load never moves.
  const nameRef = useRef<HTMLSpanElement>(null);
  const was = useRef(pos.status);
  useEffect(() => {
    if (pos.status === 'accepted' && was.current !== 'accepted')
      play(nameRef.current, MOMENTS.settle, ms(MOTION.glide));
    was.current = pos.status;
  }, [pos.status]);
  const which = many ? ` spot ${pos.position}` : '';
  const label = open
    ? `${cell.role.name}${which}, ${occWords(cell.occ)}: needs someone. Choose a person.`
    : `${cell.role.name}${which}, ${occWords(cell.occ)}: ${pos.person?.name}, ${pos.status === 'asked' ? 'awaiting reply' : pos.status === 'declined' ? "can't make it, find cover" : ROTA_STATUS_WORDS[pos.status]}. Change.`;
  return (
    <button
      type="button"
      className={cx(
        'arota-cell',
        open && 'arota-cell--open',
        pos.status === 'asked' && 'arota-cell--asked',
        pos.status === 'declined' && 'arota-cell--declined',
        pos.extra && 'arota-cell--extra',
      )}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      data-spot={`${cell.occ.key}|${cell.role.id}|${pos.position}`}
      onClick={(e) => onOpen(e.currentTarget)}
    >
      <span className={dotClass(pos.status)} aria-hidden />
      <span className="arota-cell__name" ref={nameRef}>
        {open ? 'Needs someone' : pos.person?.name}
      </span>
      <span className="arota-cell__status">{open ? 'Choose a person' : spotWords(pos.status)}</span>
    </button>
  );
}

function CellSpots({
  cell,
  isOpen,
  onOpen,
}: {
  cell: GridCell;
  isOpen: (position: number) => boolean;
  onOpen: (position: number, el: HTMLElement) => void;
}) {
  if (!cell.enabled && !cell.over) return <span className="arota-off">Not at this service</span>;
  return (
    <div className="arota-spots">
      {cell.positions.map((p) => (
        <Spot
          key={p.position}
          cell={cell}
          pos={p}
          expanded={isOpen(p.position)}
          onOpen={(el) => onOpen(p.position, el)}
        />
      ))}
      {cell.over ? (
        <span className="arota-over">
          More than needed{cell.enabled ? ` (needs ${cell.role.needed})` : ''}
        </span>
      ) : null}
    </div>
  );
}

// -----------------------------------------------------------------------------
// The assign popover
// -----------------------------------------------------------------------------

function AssignPopover({
  spot,
  cell,
  pos,
  ready,
  sheet,
  onClose,
  act,
}: {
  spot: OpenSpot;
  cell: GridCell;
  pos: GridPosition;
  ready: Ready;
  sheet: boolean;
  onClose: () => void;
  act: Act;
}) {
  const popRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [place, setPlace] = useState<CSSProperties>({ visibility: 'hidden' });
  const { occ, role } = cell;
  const person = pos.status === 'open' ? null : pos.person;
  const many = role.needed > 1 || pos.extra;

  // Beside the spot on a wide pane (below it, or above when there is no room).
  useLayoutEffect(() => {
    if (sheet) {
      setPlace({});
      return;
    }
    const pop = popRef.current;
    const r = spot.anchor?.isConnected ? spot.anchor.getBoundingClientRect() : null;
    if (!pop || !r) {
      setPlace({ left: 24, top: 24 });
      return;
    }
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
    const below = r.bottom + 6;
    const top = below + h > window.innerHeight - 12 ? Math.max(12, r.top - h - 6) : below;
    setPlace({ left, top });
  }, [sheet, spot.anchor, adding, query, person?.id]);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
      if (e.key === 'Tab' && popRef.current) {
        const f = popRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled])',
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const rows = useMemo(() => {
    const all = pickerRows(ready.people, {
      date: occ.date,
      serviceId: occ.service.id,
      roleId: role.id,
      slots: ready.slots,
      monthlyLimit: ready.settings.monthlyLimit,
      currentId: person?.id ?? null,
    });
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return all
      .filter((r) =>
        words.every((w) => `${r.person.name} ${r.person.email}`.toLowerCase().includes(w)),
      )
      .slice(0, 12);
  }, [ready, occ, role.id, person?.id, query]);

  const where = {
    date: occ.date,
    serviceId: occ.service.id,
    roleId: role.id,
    position: pos.position,
    expect: pos.slot?.updatedAt ?? null,
  };

  const run = async (body: Record<string, unknown>) => {
    setBusy(true);
    setMsg('');
    const r = await act({ ...where, ...body });
    setBusy(false);
    if (r.ok) {
      onClose();
      return r;
    }
    setMsg(r.error ?? 'That did not work. Try again in a minute.');
    return null;
  };

  const addVolunteer = async () => {
    setBusy(true);
    setMsg('');
    const r = await act({ action: 'volunteer-add', name, email, phone });
    if (!r.ok || !r.person) {
      setBusy(false);
      setMsg(r.error ?? 'That did not work. Try again in a minute.');
      return;
    }
    // They can do the job they were added for.
    await act({ action: 'volunteer-skills', contactId: r.person.id, roleIds: [role.id] });
    setBusy(false);
    await run({ action: 'assign', contactId: r.person.id });
  };

  const suggested = rows.filter((r) => r.suggested);
  const others = rows.filter((r) => !r.suggested);
  const pick = (r: (typeof rows)[number]) => (
    <li key={r.person.id}>
      <button
        type="button"
        className="arota-pick"
        disabled={busy}
        onClick={() => void run({ action: 'assign', contactId: r.person.id })}
      >
        <span className="arota-pick__name">{r.person.name}</span>
        <span className="arota-pick__mail">{r.person.email || 'No email'}</span>
        {r.canDo ? <span className="arota-pick__tag">Does this job</span> : null}
        {r.warnings.length ? (
          <span className="arota-pick__warn">
            {r.warnings
              .map((w) => warningWords(w, r.monthCount + 1, ready.settings.monthlyLimit))
              .join('. ')}
          </span>
        ) : null}
      </button>
    </li>
  );

  return (
    <>
      <div className="arota-scrim" onClick={onClose} aria-hidden />
      <div
        ref={popRef}
        className={cx('arota-pop', sheet && 'arota-pop--sheet')}
        role="dialog"
        aria-modal="true"
        aria-label={`${role.name}, ${occWords(occ)}`}
        style={place}
      >
        <div className="arota-pop__head">
          <div>
            <p className="arota-pop__title">
              {role.name}
              {many ? ` (spot ${pos.position} of ${Math.max(role.needed, pos.position)})` : ''}
            </p>
            <p className="arota-pop__sub">{occWords(occ)}</p>
          </div>
          <button
            type="button"
            className="arota-btn arota-btn--quiet arota-icon"
            aria-label="Close"
            onClick={onClose}
          >
            <CloseIcon aria-hidden />
          </button>
        </div>

        {spot.note ? (
          <p className="arota-msg" role="status">
            {spot.note}
          </p>
        ) : null}
        {pos.extra ? (
          <p className="arota-hint">
            More than needed: this job needs {cell.enabled ? role.needed : 'nobody'} here now. Take
            someone off when you can, or keep them.
          </p>
        ) : null}

        {person ? (
          <div className="arota-pop__section">
            <span className="arota-pop__label">Serving</span>
            <div className="arota-who">
              <span className="arota-who__name">{person.name}</span>
              <span className={dotClass(pos.status)} aria-hidden style={{ gridRow: 'auto' }} />
            </div>
            <div className="arota-seg" role="group" aria-label="Their answer">
              {(['asked', 'accepted', 'declined'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className="arota-btn"
                  aria-pressed={pos.status === s}
                  disabled={busy}
                  onClick={() => void run({ action: 'status', status: s })}
                >
                  {ROTA_STATUS_WORDS[s]}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="arota-btn arota-btn--danger"
              disabled={busy}
              onClick={() => void run({ action: 'unassign' })}
            >
              Take off this spot
            </button>
          </div>
        ) : null}

        {pos.extra ? null : (
          <div className="arota-pop__section">
            <label className="arota-pop__label" htmlFor="arota-find">
              {person ? 'Ask someone else' : 'Choose a person'}
            </label>
            <input
              id="arota-find"
              ref={searchRef}
              className="arota-input"
              type="search"
              placeholder="Search names or emails"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {rows.length ? (
              <>
                {suggested.length ? (
                  <>
                    <span className="arota-picks__head">Can do this job and free</span>
                    <ul className="arota-picks" aria-label="Suggested people">
                      {suggested.map(pick)}
                    </ul>
                  </>
                ) : null}
                {others.length ? (
                  <>
                    <span className="arota-picks__head">
                      {suggested.length ? 'Everyone else' : 'People'}
                    </span>
                    <ul className="arota-picks" aria-label="Everyone else">
                      {others.map(pick)}
                    </ul>
                  </>
                ) : null}
              </>
            ) : (
              <p className="arota-hint">
                {ready.people.length
                  ? 'Nobody in Contacts matches that.'
                  : 'Contacts is empty so far.'}
              </p>
            )}
          </div>
        )}

        {pos.extra ? null : adding ? (
          <form
            className="arota-new"
            onSubmit={(e) => {
              e.preventDefault();
              void addVolunteer();
            }}
          >
            <span className="arota-pop__label">A new volunteer</span>
            <input
              className="arota-input"
              aria-label="Their name"
              placeholder="Their name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
              required
            />
            <input
              className="arota-input"
              aria-label="Their email (optional)"
              placeholder="Their email (optional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
            />
            <input
              className="arota-input"
              aria-label="Their phone (optional)"
              placeholder="Their phone (optional)"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="off"
            />
            <p className={cx('arota-hint', !email.trim() && 'arota-hint--warn')}>
              {email.trim()
                ? 'They get a contact card tagged volunteer, and reminders go to this email.'
                : 'No email means no reminders. You can add one later under Volunteers.'}
            </p>
            <button
              type="submit"
              className="arota-btn arota-btn--solid"
              disabled={busy || !name.trim()}
            >
              Add and ask them
            </button>
          </form>
        ) : (
          <button type="button" className="arota-btn" onClick={() => setAdding(true)}>
            <AddIcon aria-hidden /> Add a new volunteer
          </button>
        )}
        {msg ? (
          <p className="arota-msg" role="alert">
            {msg}
          </p>
        ) : null}
      </div>
    </>
  );
}

// -----------------------------------------------------------------------------
// The tool
// -----------------------------------------------------------------------------

type Panel = 'services' | 'jobs' | 'volunteers' | 'print' | { copy: Occurrence } | null;

export function RotaTool() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const hostRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<Loaded>({ kind: 'loading' });
  const [from, setFrom] = useState<string | null>(() => takeRotaOpen());
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [spot, setSpot] = useState<OpenSpot | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [narrow, setNarrow] = useState(false);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [remindKey, setRemindKey] = useState('');
  /** True while the "Before you send" summary is open (nothing is sent until its button). */
  const [confirming, setConfirming] = useState(false);
  /** The service open in the quick look, and the date button that opened it. */
  const [day, setDay] = useState<{ occKey: string; anchor: HTMLElement } | null>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const start = from ?? new Date().toISOString().slice(0, 10);
    const r = await loadRota(client, start, DEFAULT_WEEKS);
    const b = r.body;
    if (!b.ok || !b.services || !b.roles || !b.slots || !b.people || !b.from || !b.to) {
      setState({ kind: 'error', message: problemWords(r.status, b.error) });
      return;
    }
    setState({
      kind: 'ready',
      today: b.today ?? b.from,
      from: b.from,
      to: b.to,
      services: b.services,
      roles: b.roles,
      off: new Set(b.off ?? []),
      slots: b.slots,
      people: b.people,
      settings: b.settings ?? DEFAULT_SETTINGS,
      mailOn: Boolean(b.mail?.on),
    });
  }, [client, from]);

  useEffect(() => {
    void load();
  }, [load]);

  // The pane's own width decides grid or list (the CSS does the same with a container query).
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < NARROW));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ready = state.kind === 'ready' ? state : null;
  const liveServices = useMemo(
    () => (ready ? ready.services.filter((s) => s.active && !s.hidden) : []),
    [ready],
  );
  const occs = useMemo(() => {
    if (!ready) return [];
    const all = occurrences(ready.services, ready.from, ready.to);
    return filter === 'all' ? all : all.filter((o) => o.service.id === filter);
  }, [ready, filter]);
  const grid = useMemo(
    () => (ready ? buildGrid(occs, ready.roles, ready.off, ready.slots, ready.people) : null),
    [ready, occs],
  );
  /** Occurrences "Send reminders now" may pick: today to two weeks ahead. */
  const remindable = useMemo(() => {
    if (!ready) return [];
    return occurrences(ready.services, ready.today, addDays(ready.today, 13));
  }, [ready]);
  useEffect(() => {
    if (remindable.length && !remindable.some((o) => o.key === remindKey))
      setRemindKey(remindable[0].key);
  }, [remindable, remindKey]);

  /** Per service and date: how many are awaiting a reply, and who a reminder would reach. */
  const summaries = useMemo(() => {
    const out = new Map<string, ReturnType<typeof summarizeOccurrence>>();
    if (grid)
      for (const d of byOccurrence(grid))
        out.set(d.occ.key, summarizeOccurrence(d.cells, d.occ.date));
    return out;
  }, [grid]);
  /** The service picked in the reminders bar, counted from all spots (not the chip filter). */
  const remindSummary = useMemo(() => {
    const occ = remindable.find((o) => o.key === remindKey);
    if (!ready || !occ) return null;
    const g = buildGrid([occ], ready.roles, ready.off, ready.slots, ready.people);
    return summarizeOccurrence(byOccurrence(g)[0]?.cells ?? [], occ.date);
  }, [ready, remindable, remindKey]);

  const act: Act = useCallback(
    async (body) => {
      const r = await rotaAction(client, body);
      if (r.body.ok || r.status === 409) await load();
      return r.body.ok
        ? { ...r.body, status: r.status }
        : { ...r.body, ok: false, status: r.status, error: problemWords(r.status, r.body.error) };
    },
    [client, load],
  );

  /** Writes from the popover: a stale write keeps it open on the reloaded spot, with a note. */
  const spotAct: Act = useCallback(
    async (body) => {
      const r = await act(body);
      if (r.conflict) {
        setSpot((s) =>
          s
            ? {
                ...s,
                note: 'Someone else changed this spot a moment ago. It now shows what is saved.',
              }
            : s,
        );
        return { ...r, ok: false, error: '' };
      }
      return r;
    },
    [act],
  );

  const closePop = useCallback(() => {
    setSpot((o) => {
      const el = o?.anchor;
      if (el) window.setTimeout(() => el.isConnected && el.focus(), 0);
      return null;
    });
  }, []);

  const remindNow = async () => {
    const occ = remindable.find((o) => o.key === remindKey);
    if (!occ) return;
    setSending(true);
    setNote('');
    setConfirming(false);
    const r = await act({ action: 'remind', date: occ.date, serviceId: occ.service.id });
    setSending(false);
    if (!r.ok) {
      setNote(r.error ?? 'That did not work.');
      return;
    }
    setNote(remindWords(r));
  };

  const shift = (weeks: number) => {
    if (!ready) return;
    setSpot(null);
    setFrom(addDays(ready.from, weeks * 7));
  };

  const head = (
    <div className="arota-head">
      <div>
        <h1>Rota</h1>
        <p>
          Who is serving at each service. Click a spot to ask someone, or to change who is on it.
        </p>
      </div>
      {ready ? (
        <div className="arota-tools">
          <span className="arota-weeks">
            <button
              type="button"
              className="arota-btn arota-icon"
              aria-label="Earlier weeks"
              onClick={() => shift(-DEFAULT_WEEKS)}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
            <span className="arota-weeks__label">
              {shortDate(ready.from)} to {shortDate(ready.to)}
            </span>
            <button
              type="button"
              className="arota-btn arota-icon"
              aria-label="Later weeks"
              onClick={() => shift(DEFAULT_WEEKS)}
            >
              <ChevronRightIcon aria-hidden />
            </button>
          </span>
          {ready.from !== ready.today ? (
            <button
              type="button"
              className="arota-btn"
              onClick={() => {
                setSpot(null);
                setFrom(ready.today);
              }}
            >
              Today
            </button>
          ) : null}
          <button type="button" className="arota-btn" onClick={() => setPanel('services')}>
            <CalendarIcon aria-hidden /> Services
          </button>
          <button type="button" className="arota-btn" onClick={() => setPanel('jobs')}>
            <EditIcon aria-hidden /> Jobs
          </button>
          <button type="button" className="arota-btn" onClick={() => setPanel('volunteers')}>
            <UsersIcon aria-hidden /> Volunteers
          </button>
          <button type="button" className="arota-btn" onClick={() => setPanel('print')}>
            <PrintIcon aria-hidden /> Print this month
          </button>
        </div>
      ) : null}
    </div>
  );

  const chips =
    ready && liveServices.length > 1 ? (
      <div
        className="arota-chips"
        role="group"
        aria-label="Show services"
        ref={chipsRef}
        data-pill=""
      >
        <SlidingPill host={chipsRef} watch={filter} />
        <button
          type="button"
          className="arota-chip"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          All services
        </button>
        {liveServices.map((s) => (
          <button
            key={s.id}
            type="button"
            className="arota-chip"
            aria-pressed={filter === s.id}
            onClick={() => setFilter(s.id)}
          >
            {s.name}
          </button>
        ))}
      </div>
    ) : null;

  const bar = ready ? (
    <div className={cx('arota-bar', !ready.mailOn && 'arota-bar--off')}>
      <span className="arota-bar__text">
        <BellIcon aria-hidden />
        {ready.mailOn ? (
          <span>
            Reminders go out {ready.settings.remindDays}{' '}
            {ready.settings.remindDays === 1 ? 'day' : 'days'} before each service, to everyone on
            the rota who has not had one.
          </span>
        ) : (
          <span>
            Reminders are off: the website cannot send email yet. Everything else here still works.
          </span>
        )}
      </span>
      {ready.mailOn && remindable.length ? (
        <span className="arota-bar__send">
          <select
            className="arota-input arota-select"
            aria-label="Which service to remind now"
            value={remindKey}
            onChange={(e) => {
              setRemindKey(e.target.value);
              setConfirming(false);
            }}
          >
            {remindable.map((o) => (
              <option key={o.key} value={o.key}>
                {shortDay(o.date)} {shortDate(o.date)}, {o.service.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="arota-btn"
            disabled={sending}
            aria-expanded={confirming}
            onClick={() => {
              setNote('');
              setConfirming((c) => !c);
            }}
          >
            {sending ? 'Sending...' : 'Send reminders now'}
          </button>
        </span>
      ) : null}
      {confirming && remindSummary ? (
        <div className="arota-sum" role="group" aria-label="Before you send">
          <p className="arota-sum__title">Before you send</p>
          <dl className="arota-sum__grid">
            <div>
              <dt>Will be reminded</dt>
              <dd className="asu-num">{remindSummary.toRemind}</dd>
            </div>
            <div>
              <dt>No email</dt>
              <dd className="asu-num">{remindSummary.noEmail}</dd>
            </div>
            <div>
              <dt>Awaiting reply</dt>
              <dd className="asu-num">{remindSummary.awaiting}</dd>
            </div>
          </dl>
          <p className="arota-sum__lines">{summaryLines(remindSummary).join(' ')}</p>
          <div className="arota-row">
            <button
              type="button"
              className="arota-btn arota-btn--solid"
              disabled={sending || remindSummary.toRemind === 0}
              onClick={() => void remindNow()}
            >
              {remindSummary.toRemind === 1
                ? 'Send 1 reminder'
                : `Send ${remindSummary.toRemind} reminders`}
            </button>
            <button
              type="button"
              className="arota-btn arota-btn--quiet"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      {note ? (
        <p className="arota-bar__result" role="status">
          {note}
        </p>
      ) : null}
    </div>
  ) : null;

  const isOpen = (occKey: string, roleId: number) => (position: number) =>
    spot?.occKey === occKey && spot.roleId === roleId && spot.position === position;
  const onOpen = (cell: GridCell) => (position: number, el: HTMLElement) =>
    setSpot({ occKey: cell.occ.key, roleId: cell.role.id, position, anchor: el });

  /** The open spot, read fresh from the grid (so a reload after a 409 shows what is saved). */
  const openCell = useMemo(() => {
    if (!spot || !grid) return null;
    const i = grid.occurrences.findIndex((o) => o.key === spot.occKey);
    const row = grid.rows.find((r) => r.role.id === spot.roleId);
    const cell = i >= 0 && row ? row.cells[i] : null;
    const pos = cell?.positions.find((p) => p.position === spot.position) ?? null;
    return cell && pos ? { cell, pos } : null;
  }, [spot, grid]);

  /** The quick look's service, read fresh from the grid (so a write shows at once). */
  const dayView = useMemo(() => {
    if (!day || !grid) return null;
    return byOccurrence(grid).find((d) => d.occ.key === day.occKey) ?? null;
  }, [day, grid]);
  const closeDay = (returnFocus = true) => {
    const el = day?.anchor;
    setDay(null);
    if (returnFocus && el) window.setTimeout(() => el.isConnected && el.focus(), 0);
  };
  /** From the quick look to the assign popover, on that spot in the grid. */
  const daySpot = (cell: GridCell, position: number) => {
    closeDay(false);
    const el =
      hostRef.current?.querySelector<HTMLElement>(
        `.arota-grid [data-spot="${cell.occ.key}|${cell.role.id}|${position}"]`,
      ) ?? null;
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    setSpot({ occKey: cell.occ.key, roleId: cell.role.id, position, anchor: el });
  };

  const colHead = (o: Occurrence, open: number) => (
    <span className="arota-col__meta">
      {open ? <span className="arota-open">{open} to fill</span> : <span>All filled</span>}
      {summaries.get(o.key)?.awaiting ? (
        <span className="arota-wait">{summaries.get(o.key)?.awaiting} awaiting reply</span>
      ) : null}
      {open && o.service.kind === 'weekly' ? (
        <button type="button" className="arota-link" onClick={() => setPanel({ copy: o })}>
          Copy from...
        </button>
      ) : null}
    </span>
  );

  let body;
  if (state.kind === 'loading') {
    body = (
      <div className="asu-card" style={{ margin: '0 24px' }}>
        <Skeleton lines={6} rows label="Loading the rota" />
      </div>
    );
  } else if (state.kind === 'error') {
    body = (
      <div className="asu-card" style={{ margin: '0 16px' }}>
        <EmptyState icon="people" title="The rota could not open">
          {state.message}
        </EmptyState>
      </div>
    );
  } else if (grid && grid.rows.length === 0) {
    body = (
      <div className="asu-card" style={{ margin: '0 16px' }}>
        <EmptyState
          icon="people"
          moment="empty"
          large
          title="No jobs yet"
          action={
            <button
              type="button"
              className="arota-btn arota-btn--solid"
              onClick={() => setPanel('jobs')}
            >
              Add a job
            </button>
          }
        >
          Add the jobs people do at a service, like Greeter or Sound.
        </EmptyState>
      </div>
    );
  } else if (grid && ready && grid.occurrences.length === 0) {
    body = (
      <div className="asu-card" style={{ margin: '0 16px' }}>
        <EmptyState
          icon="people"
          moment="empty"
          large
          title="No services in these weeks"
          action={
            <button
              type="button"
              className="arota-btn arota-btn--solid"
              onClick={() => setPanel('services')}
            >
              Open Services
            </button>
          }
        >
          Every service is paused, or none meets in these four weeks. Add or resume one under
          Services.
        </EmptyState>
      </div>
    );
  } else if (grid && ready) {
    body = (
      <>
        <div className="arota-gridwrap asu-fade">
          <table className="arota-grid" style={{ minWidth: 150 + grid.occurrences.length * 176 }}>
            <caption className="arota-sr">
              The serving rota: jobs down the side, services across the top in date order
            </caption>
            <thead>
              <tr>
                <th scope="col">Job</th>
                {grid.occurrences.map((o) => (
                  <th key={o.key} scope="col">
                    <div className={cx('arota-col', o.date === ready.today && 'arota-col--next')}>
                      <button
                        type="button"
                        className="arota-col__day arota-daybtn"
                        aria-haspopup="dialog"
                        aria-label={`${occWords(o)}: quick look`}
                        onClick={(e) => {
                          setSpot(null);
                          setDay({ occKey: o.key, anchor: e.currentTarget });
                        }}
                      >
                        {shortDay(o.date)} {shortDate(o.date)}
                      </button>
                      <span className="arota-col__svc">
                        {o.service.name}, {timeLabel(o.service.time)}
                      </span>
                      {colHead(o, grid.open[o.key])}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.rows.map((row) => (
                <tr key={row.role.id}>
                  <th scope="row">
                    {row.role.name}
                    {row.role.needed > 1 ? (
                      <span className="arota-need">{row.role.needed} needed</span>
                    ) : null}
                  </th>
                  {row.cells.map((cell) => (
                    <td key={cell.occ.key}>
                      <CellSpots
                        cell={cell}
                        isOpen={isOpen(cell.occ.key, row.role.id)}
                        onOpen={onOpen(cell)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="arota-days asu-fade">
          {byOccurrence(grid).map((day) => {
            const toFill = day.cells.reduce(
              (n, c) => n + c.positions.filter((p) => !p.extra && needsSomeone(p.status)).length,
              0,
            );
            return (
              <section
                key={day.occ.key}
                className="asu-card arota-day"
                aria-label={occWords(day.occ)}
              >
                <div className="arota-day__head">
                  <h2 className="arota-day__title">
                    {dateLabel(day.occ.date)}
                    <span className="arota-day__svc">
                      {serviceAt(day.occ.service.name, day.occ.service.time)}
                    </span>
                  </h2>
                  {colHead(day.occ, toFill)}
                </div>
                <ul className="arota-day__list">
                  {day.cells.map((c) => (
                    <li key={c.role.id}>
                      <span className="arota-day__role">{c.role.name}</span>
                      <CellSpots
                        cell={c}
                        isOpen={isOpen(c.occ.key, c.role.id)}
                        onOpen={onOpen(c)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <div className="arota-host" ref={hostRef}>
      <style>{ROTA_CSS + DELIGHT_CSS}</style>
      <div className="arota">
        {head}
        {chips}
        {bar}
        {body}
      </div>
      {spot && ready && openCell ? (
        <AssignPopover
          key={`${spot.occKey}|${spot.roleId}|${spot.position}`}
          spot={spot}
          cell={openCell.cell}
          pos={openCell.pos}
          ready={ready}
          sheet={narrow}
          onClose={closePop}
          act={spotAct}
        />
      ) : null}
      {ready && dayView ? (
        <DayDialog
          key={dayView.occ.key}
          occ={dayView.occ}
          cells={dayView.cells}
          canRemind={ready.mailOn && remindable.some((o) => o.key === dayView.occ.key)}
          act={act}
          onClose={() => closeDay()}
          onSpot={daySpot}
          onCopy={() => {
            const o = dayView.occ;
            closeDay(false);
            setPanel({ copy: o });
          }}
        />
      ) : null}
      {ready && panel === 'services' ? (
        <ServicesDialog ready={ready} act={act} onClose={() => setPanel(null)} />
      ) : null}
      {ready && panel === 'jobs' ? (
        <JobsDialog ready={ready} act={act} onClose={() => setPanel(null)} />
      ) : null}
      {ready && panel === 'volunteers' ? (
        <VolunteersDialog ready={ready} act={act} onClose={() => setPanel(null)} />
      ) : null}
      {ready && panel === 'print' ? (
        <PrintDialog
          ready={ready}
          client={client}
          serviceId={filter === 'all' ? null : filter}
          onClose={() => setPanel(null)}
        />
      ) : null}
      {ready && panel && typeof panel === 'object' ? (
        <CopyDialog
          occ={panel.copy}
          client={client}
          act={act}
          onDone={(words) => {
            setNote(words);
            setPanel(null);
          }}
          onClose={() => setPanel(null)}
        />
      ) : null}
    </div>
  );
}
