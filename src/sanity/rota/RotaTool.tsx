// Safe to edit by hand
// =============================================================================
// RotaTool - the serving rota (FBC Auburn, 2026-12-13)
// =============================================================================
// Who is serving each Sunday. Design references: the schedule grids of Deputy,
// 7shifts and Square. A wide pane shows four Sundays across and the roles down,
// each cell a person with a status dot; an open cell (nobody, or "Can't make it")
// is dashed and brick-tinted. A narrow pane shows one card per Sunday.
//
// Click a cell: the assign popover (a bottom sheet on a phone) searches Contacts,
// adds a new volunteer (a contact tagged "volunteer"), sets Asked / Confirmed /
// Can't make it, or takes the person off. "Copy last week" fills a Sunday's open
// cells from the Sunday before. The Reminders bar says whether Thursday's emails
// go out and offers "Send reminders now" for the next Sunday.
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
import { ArrowUpIcon } from '@sanity/icons/ArrowUp';
import { ArrowDownIcon } from '@sanity/icons/ArrowDown';
import { CloseIcon } from '@sanity/icons/Close';
import { EditIcon } from '@sanity/icons/Edit';
import {
  buildGrid,
  byDate,
  needsSomeone,
  ROTA_STATUS_WORDS,
  shortDate,
  sundayLabel,
  type GridCell,
  type RotaPerson,
  type RotaRole,
  type RotaSlot,
  type RotaStatus,
} from '../../lib/church-rota';
import { addDays } from '../../lib/church-facts';
import { EmptyState, Skeleton } from '../ui/EmptyState';
import { WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { problemWords, takeRotaOpen } from '../inbox/api';
import { loadRota, rotaAction, type RotaAnswer } from './api';
import { ROTA_CSS } from './rota.css';

const WEEKS = 4;
/** The pane width (px) at which the grid gives way to the per-Sunday list. */
const NARROW = 760;

type Loaded =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | {
      kind: 'ready';
      dates: string[];
      nextSunday: string;
      roles: RotaRole[];
      slots: RotaSlot[];
      people: RotaPerson[];
      mailOn: boolean;
    };

interface Open {
  date: string;
  role: RotaRole;
  cell: GridCell;
  anchor: HTMLElement | null;
}

const dotClass = (s: RotaStatus) => `arota-dot arota-dot--${s}`;

/** Joins class names (a template literal loses its spaces to the Tailwind prettier plugin). */
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');

// -----------------------------------------------------------------------------
// One cell
// -----------------------------------------------------------------------------

function Cell({
  cell,
  role,
  expanded,
  onOpen,
}: {
  cell: GridCell;
  role: RotaRole;
  expanded: boolean;
  onOpen: (el: HTMLElement) => void;
}) {
  const open = cell.status === 'open';
  const label = open
    ? `${role.name}, ${sundayLabel(cell.date)}: needs someone. Choose a person.`
    : `${role.name}, ${sundayLabel(cell.date)}: ${cell.person?.name}, ${ROTA_STATUS_WORDS[cell.status]}. Change.`;
  return (
    <button
      type="button"
      className={cx(
        'arota-cell',
        open && 'arota-cell--open',
        cell.status === 'declined' && 'arota-cell--declined',
      )}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={(e) => onOpen(e.currentTarget)}
    >
      <span className={dotClass(cell.status)} aria-hidden />
      <span className="arota-cell__name">{open ? 'Needs someone' : cell.person?.name}</span>
      <span className="arota-cell__status">
        {open ? 'Choose a person' : ROTA_STATUS_WORDS[cell.status]}
      </span>
    </button>
  );
}

// -----------------------------------------------------------------------------
// The assign popover
// -----------------------------------------------------------------------------

function AssignPopover({
  open,
  people,
  sheet,
  onClose,
  act,
}: {
  open: Open;
  people: RotaPerson[];
  sheet: boolean;
  onClose: () => void;
  act: (body: Record<string, unknown>) => Promise<RotaAnswer | null>;
}) {
  const popRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [place, setPlace] = useState<CSSProperties>({ visibility: 'hidden' });
  const { cell, role, date } = open;
  const person = cell.status === 'open' ? null : cell.person;

  // Beside the cell on a wide pane (below it, or above when there is no room).
  useLayoutEffect(() => {
    if (sheet) {
      setPlace({});
      return;
    }
    const pop = popRef.current;
    const r = open.anchor?.getBoundingClientRect();
    if (!pop || !r) return;
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    const left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
    const below = r.bottom + 6;
    const top = below + h > window.innerHeight - 12 ? Math.max(12, r.top - h - 6) : below;
    setPlace({ left, top });
  }, [sheet, open.anchor, adding, query]);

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

  const matches = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return people
      .filter((p) => p.id !== person?.id)
      .filter((p) => words.every((w) => `${p.name} ${p.email}`.toLowerCase().includes(w)))
      .slice(0, 8);
  }, [people, query, person]);

  const run = async (body: Record<string, unknown>, close = true) => {
    setBusy(true);
    setMsg('');
    const r = await act({ date, roleId: role.id, ...body });
    setBusy(false);
    if (r?.ok) {
      if (close) onClose();
      return r;
    }
    setMsg(r?.error ?? 'That did not work. Try again in a minute.');
    return null;
  };

  const addVolunteer = async () => {
    setBusy(true);
    setMsg('');
    const r = await act({ action: 'volunteer', name, email });
    setBusy(false);
    if (!r?.ok || !r.person) {
      setMsg(r?.error ?? 'That did not work. Try again in a minute.');
      return;
    }
    await run({ action: 'assign', contactId: r.person.id });
  };

  return (
    <>
      <div className="arota-scrim" onClick={onClose} aria-hidden />
      <div
        ref={popRef}
        className={cx('arota-pop', sheet && 'arota-pop--sheet')}
        role="dialog"
        aria-modal="true"
        aria-label={`${role.name}, ${sundayLabel(date)}`}
        style={place}
      >
        <div className="arota-pop__head">
          <div>
            <p className="arota-pop__title">{role.name}</p>
            <p className="arota-pop__sub">{sundayLabel(date)}</p>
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

        {person ? (
          <div className="arota-pop__section">
            <span className="arota-pop__label">Serving</span>
            <div className="arota-who">
              <span className="arota-who__name">{person.name}</span>
              <span className={dotClass(cell.status)} aria-hidden style={{ gridRow: 'auto' }} />
            </div>
            <div className="arota-seg" role="group" aria-label="Their answer">
              {(['asked', 'accepted', 'declined'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className="arota-btn"
                  aria-pressed={cell.status === s}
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
              Take off the rota
            </button>
          </div>
        ) : null}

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
          {matches.length ? (
            <ul className="arota-picks" aria-label="People">
              {matches.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="arota-pick"
                    disabled={busy}
                    onClick={() => void run({ action: 'assign', contactId: p.id })}
                  >
                    <span className="arota-pick__name">{p.name}</span>
                    <span className="arota-pick__mail">{p.email}</span>
                    {p.volunteer ? <span className="arota-pick__tag">Volunteer</span> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="arota-hint">
              {people.length ? 'Nobody in Contacts matches that.' : 'Contacts is empty so far.'}
            </p>
          )}
        </div>

        {adding ? (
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
            />
            <input
              className="arota-input"
              aria-label="Their email"
              placeholder="Their email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              required
            />
            <p className="arota-hint">
              They get a contact card tagged volunteer, and the reminder goes to this email.
            </p>
            <button
              type="submit"
              className="arota-btn arota-btn--solid"
              disabled={busy || !email.trim()}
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
// Roles
// -----------------------------------------------------------------------------

function RolesDialog({
  roles,
  dialogRef,
  act,
}: {
  roles: RotaRole[];
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  act: (body: Record<string, unknown>) => Promise<RotaAnswer | null>;
}) {
  const [names, setNames] = useState<Record<number, string>>({});
  const [fresh, setFresh] = useState('');
  const [msg, setMsg] = useState('');
  const sorted = [...roles].sort((a, b) => a.sort - b.sort || a.id - b.id);
  const go = async (body: Record<string, unknown>) => {
    setMsg('');
    const r = await act(body);
    if (!r?.ok) setMsg(r?.error ?? 'That did not work. Try again in a minute.');
    return r;
  };
  return (
    <dialog ref={dialogRef} className="arota-dialog" aria-labelledby="arota-roles-title">
      <div className="arota-dialog__in">
        <h2 id="arota-roles-title">Roles</h2>
        <p className="arota-hint">
          One person per role each Sunday. Need two greeters? Add "Greeter 2". Hiding a role keeps
          who served in it.
        </p>
        <ul className="arota-roles">
          {sorted.map((r, i) => (
            <li key={r.id} data-hidden={!r.active}>
              <input
                className="arota-input"
                aria-label={`Name of ${r.name}`}
                value={names[r.id] ?? r.name}
                onChange={(e) => setNames((n) => ({ ...n, [r.id]: e.target.value }))}
                onBlur={() => {
                  const v = (names[r.id] ?? r.name).trim();
                  if (v && v !== r.name) void go({ action: 'role-rename', id: r.id, name: v });
                }}
              />
              <span className="arota-roles__actions">
                <button
                  type="button"
                  className="arota-btn arota-icon"
                  aria-label={`Move ${r.name} up`}
                  disabled={i === 0}
                  onClick={() => void go({ action: 'role-move', id: r.id, delta: -1 })}
                >
                  <ArrowUpIcon aria-hidden />
                </button>
                <button
                  type="button"
                  className="arota-btn arota-icon"
                  aria-label={`Move ${r.name} down`}
                  disabled={i === sorted.length - 1}
                  onClick={() => void go({ action: 'role-move', id: r.id, delta: 1 })}
                >
                  <ArrowDownIcon aria-hidden />
                </button>
                <button
                  type="button"
                  className="arota-btn"
                  onClick={() => void go({ action: 'role-active', id: r.id, active: !r.active })}
                >
                  {r.active ? 'Hide' : 'Show'}
                </button>
              </span>
            </li>
          ))}
        </ul>
        <form
          className="arota-addrole"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!fresh.trim()) return;
            const r = await go({ action: 'role-add', name: fresh });
            if (r?.ok) setFresh('');
          }}
        >
          <input
            className="arota-input"
            aria-label="A new role"
            placeholder="A new role, like Ushers"
            value={fresh}
            onChange={(e) => setFresh(e.target.value)}
          />
          <button type="submit" className="arota-btn">
            <AddIcon aria-hidden /> Add
          </button>
        </form>
        {msg ? (
          <p className="arota-msg" role="alert">
            {msg}
          </p>
        ) : null}
        <div>
          <button
            type="button"
            className="arota-btn arota-btn--solid"
            onClick={() => dialogRef.current?.close()}
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}

// -----------------------------------------------------------------------------
// The tool
// -----------------------------------------------------------------------------

export function RotaTool() {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const hostRef = useRef<HTMLDivElement>(null);
  const rolesRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<Loaded>({ kind: 'loading' });
  const [from, setFrom] = useState<string | null>(() => takeRotaOpen());
  const [open, setOpen] = useState<Open | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const start = from ?? new Date().toISOString().slice(0, 10);
    const r = await loadRota(client, start, WEEKS);
    const b = r.body;
    if (!b.ok || !b.dates || !b.roles || !b.slots || !b.people) {
      setState({ kind: 'error', message: problemWords(r.status, b.error) });
      return;
    }
    setState({
      kind: 'ready',
      dates: b.dates,
      nextSunday: b.nextSunday ?? b.dates[0],
      roles: b.roles,
      slots: b.slots,
      people: b.people,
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
  const grid = useMemo(
    () => (ready ? buildGrid(ready.dates, ready.roles, ready.slots, ready.people) : null),
    [ready],
  );
  /** Who served the Sunday before each column (for "Copy last week"). */
  const hasBefore = useMemo(() => {
    const out: Record<string, boolean> = {};
    if (!ready) return out;
    for (const d of ready.dates) {
      const prev = addDays(d, -7);
      out[d] = ready.slots.some(
        (s) => s.date === prev && s.contactId && (s.status === 'asked' || s.status === 'accepted'),
      );
    }
    return out;
  }, [ready]);

  const act = useCallback(
    async (body: Record<string, unknown>): Promise<RotaAnswer | null> => {
      const r = await rotaAction(client, body);
      if (r.body.ok) await load();
      return r.body.ok ? r.body : { ok: false, error: problemWords(r.status, r.body.error) };
    },
    [client, load],
  );

  const closePop = useCallback(() => {
    setOpen((o) => {
      const el = o?.anchor;
      if (el) window.setTimeout(() => el.isConnected && el.focus(), 0);
      return null;
    });
  }, []);

  const copyInto = async (date: string) => {
    setNote('');
    const r = await act({ action: 'copy', from: addDays(date, -7), to: date });
    if (r?.ok)
      setNote(
        r.copied
          ? `Copied ${r.copied} ${r.copied === 1 ? 'person' : 'people'} into ${sundayLabel(date)}. Each one is marked Asked.`
          : `Nothing to copy into ${sundayLabel(date)}: those roles are already filled.`,
      );
    else setNote(r?.error ?? 'That did not work.');
  };

  const remindNow = async () => {
    if (!ready) return;
    setSending(true);
    setNote('');
    const r = await act({ action: 'remind', date: ready.nextSunday });
    setSending(false);
    if (!r?.ok) {
      setNote(r?.error ?? 'That did not work.');
      return;
    }
    const sent = r.sent ?? 0;
    const parts = [
      sent ? `Sent ${sent} ${sent === 1 ? 'reminder' : 'reminders'}` : 'Nobody new to remind',
      r.already ? `${r.already} already had theirs` : '',
      r.failed ? `${r.failed} did not go out, so try again later` : '',
    ].filter(Boolean);
    setNote(`${parts.join('. ')}.`);
  };

  const shift = (weeks: number) => {
    if (!ready) return;
    setOpen(null);
    setFrom(addDays(ready.dates[0], weeks * 7));
  };

  const head = (
    <div className="arota-head">
      <div>
        <h1>Rota</h1>
        <p>Who is serving each Sunday. Click a spot to ask someone, or to change who is on it.</p>
      </div>
      {ready ? (
        <div className="arota-tools">
          <span className="arota-weeks">
            <button
              type="button"
              className="arota-btn arota-icon"
              aria-label="Earlier Sundays"
              onClick={() => shift(-WEEKS)}
            >
              <ChevronLeftIcon aria-hidden />
            </button>
            <span className="arota-weeks__label">
              {shortDate(ready.dates[0])} to {shortDate(ready.dates[ready.dates.length - 1])}
            </span>
            <button
              type="button"
              className="arota-btn arota-icon"
              aria-label="Later Sundays"
              onClick={() => shift(WEEKS)}
            >
              <ChevronRightIcon aria-hidden />
            </button>
          </span>
          {ready.dates[0] !== ready.nextSunday ? (
            <button
              type="button"
              className="arota-btn"
              onClick={() => {
                setOpen(null);
                setFrom(ready.nextSunday);
              }}
            >
              Next Sunday
            </button>
          ) : null}
          <button type="button" className="arota-btn" onClick={() => rolesRef.current?.showModal()}>
            <EditIcon aria-hidden /> Roles
          </button>
        </div>
      ) : null}
    </div>
  );

  const bar = ready ? (
    <div className={cx('arota-bar', !ready.mailOn && 'arota-bar--off')}>
      <span className="arota-bar__text">
        <BellIcon aria-hidden />
        {ready.mailOn ? (
          <span>
            Reminders go out Thursday before each Sunday, to everyone on the rota who has not had
            one.
          </span>
        ) : (
          <span>
            Reminders are off: the website cannot send email yet. Everything else here still works.
          </span>
        )}
      </span>
      {ready.mailOn ? (
        <button
          type="button"
          className="arota-btn"
          disabled={sending}
          onClick={() => void remindNow()}
        >
          {sending ? 'Sending...' : `Send reminders now for ${shortDate(ready.nextSunday)}`}
        </button>
      ) : null}
      {note ? (
        <p className="arota-bar__result" role="status">
          {note}
        </p>
      ) : null}
    </div>
  ) : null;

  const isOpen = (date: string, roleId: number) => open?.date === date && open.role.id === roleId;
  const onOpen = (cell: GridCell, role: RotaRole) => (el: HTMLElement) =>
    setOpen({ date: cell.date, role, cell, anchor: el });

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
          title="No roles yet"
          action={
            <button
              type="button"
              className="arota-btn arota-btn--solid"
              onClick={() => rolesRef.current?.showModal()}
            >
              Add a role
            </button>
          }
        >
          Add the jobs people do on a Sunday, like Greeter or Sound.
        </EmptyState>
      </div>
    );
  } else if (grid && ready) {
    body = (
      <>
        <div className="arota-gridwrap asu-fade">
          <table className="arota-grid">
            <caption
              className="sr-only"
              style={{
                position: 'absolute',
                width: 1,
                height: 1,
                overflow: 'hidden',
                clip: 'rect(0 0 0 0)',
              }}
            >
              The serving rota: roles down the side, Sundays across the top
            </caption>
            <thead>
              <tr>
                <th scope="col">Role</th>
                {grid.dates.map((d) => (
                  <th key={d} scope="col">
                    <div className={cx('arota-col', d === ready.nextSunday && 'arota-col--next')}>
                      <span className="arota-col__day">{shortDate(d)}</span>
                      <span className="arota-col__meta">
                        {grid.open[d] ? (
                          <span className="arota-open">{grid.open[d]} to fill</span>
                        ) : (
                          <span>All filled</span>
                        )}
                        {grid.open[d] && hasBefore[d] ? (
                          <button
                            type="button"
                            className="arota-link"
                            onClick={() => void copyInto(d)}
                          >
                            Copy last week
                          </button>
                        ) : null}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.rows.map((row) => (
                <tr key={row.role.id}>
                  <th scope="row">{row.role.name}</th>
                  {row.cells.map((cell) => (
                    <td key={cell.date}>
                      <Cell
                        cell={cell}
                        role={row.role}
                        expanded={isOpen(cell.date, row.role.id)}
                        onOpen={onOpen(cell, row.role)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="arota-days asu-fade">
          {byDate(grid).map((day) => {
            const toFill = day.cells.filter((c) => needsSomeone(c.status)).length;
            return (
              <section
                key={day.date}
                className="asu-card arota-day"
                aria-label={sundayLabel(day.date)}
              >
                <div className="arota-day__head">
                  <h2 className="arota-day__title">
                    {sundayLabel(day.date)}
                    {day.date === ready.nextSunday ? ' (next)' : ''}
                  </h2>
                  <span className="arota-col__meta">
                    {toFill ? (
                      <span className="arota-open">{toFill} to fill</span>
                    ) : (
                      <span>All filled</span>
                    )}
                    {toFill && hasBefore[day.date] ? (
                      <button
                        type="button"
                        className="arota-link"
                        onClick={() => void copyInto(day.date)}
                      >
                        Copy last week
                      </button>
                    ) : null}
                  </span>
                </div>
                <ul className="arota-day__list">
                  {day.cells.map((c) => (
                    <li key={c.role.id}>
                      <span className="arota-day__role">{c.role.name}</span>
                      <Cell
                        cell={c}
                        role={c.role}
                        expanded={isOpen(c.date, c.role.id)}
                        onOpen={onOpen(c, c.role)}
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
      <style>{ROTA_CSS}</style>
      <div className="arota">
        {head}
        {bar}
        {body}
      </div>
      {open && ready ? (
        <AssignPopover
          open={open}
          people={ready.people}
          sheet={narrow}
          onClose={closePop}
          act={act}
        />
      ) : null}
      {ready ? <RolesDialog roles={ready.roles} dialogRef={rolesRef} act={act} /> : null}
    </div>
  );
}
