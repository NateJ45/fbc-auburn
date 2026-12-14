// Safe to edit by hand
// =============================================================================
// RotaPanels - the Rota tool's dialogs (FBC Auburn, 2026-12-13)
// =============================================================================
//   ServicesDialog    weekly and one-off services: add, rename, retime, pause,
//                     remove (hidden when anyone was ever down for it, deleted
//                     otherwise, after a confirm), which jobs each one needs, and
//                     how many days ahead reminders go out.
//   JobsDialog        the jobs: rename, reorder, hide, add, and people needed (1 to 10).
//   VolunteersDialog  contacts tagged volunteer: add (name required, email and phone
//                     optional), edit, which jobs they do, away dates, pause, and
//                     "Take off the rota" (after a confirm naming them); the monthly
//                     limit the picker warns past.
//   CopyDialog        "Copy from...": pick an earlier date of the same service.
//   PrintDialog       "Print this month": one service's month, names and jobs only.
// Each is a native <dialog> opened with showModal (Escape and the Close button close
// it). Everyone comes from Contacts: there is no second list of people.
// =============================================================================
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AddIcon } from '@sanity/icons/Add';
import { ArrowUpIcon } from '@sanity/icons/ArrowUp';
import { ArrowDownIcon } from '@sanity/icons/ArrowDown';
import {
  awayOn,
  dateLabel,
  MAX_NEEDED,
  monthLabel,
  monthOf,
  pairKey,
  serviceWhen,
  SETTING_LIMITS,
  sortRoles,
  WEEKDAY_WORDS,
  type Occurrence,
  type RotaPerson,
  type RotaService,
} from '../../lib/church-rota';
import { addDays } from '../../lib/church-facts';
import type { studioApi } from '../workflow/studioApi';
import { loadCopyOptions, loadPrint } from './api';
import type { Act, Ready } from './RotaTool';

type ClientLike = Parameters<typeof studioApi>[0];

/** Joins class names (kept here too, so this file needs nothing at runtime from RotaTool). */
const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');

const range = (min: number, max: number) =>
  Array.from({ length: max - min + 1 }, (_, i) => min + i);

export function Dialog({
  title,
  intro,
  onClose,
  children,
  wide,
  side,
}: {
  title: string;
  intro?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  /** A side sheet on the right (the Sunday quick look) instead of a centred box. */
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const id = `arota-d-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <dialog
      ref={ref}
      className={cx('arota-dialog', wide && 'arota-dialog--wide', side && 'arota-dialog--side')}
      aria-labelledby={id}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="arota-dialog__in">
        <div className="arota-dialog__head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="arota-btn arota-btn--solid" onClick={onClose}>
            Done
          </button>
        </div>
        {intro ? <p className="arota-hint">{intro}</p> : null}
        {children}
      </div>
    </dialog>
  );
}

/** Runs an action and keeps its error for the panel to show. */
function useRun(act: Act) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (body: Record<string, unknown>) => {
    setBusy(true);
    setMsg('');
    const r = await act(body);
    setBusy(false);
    if (!r.ok) setMsg(r.error ?? 'That did not work. Try again in a minute.');
    return r;
  };
  const message = msg ? (
    <p className="arota-msg" role="alert">
      {msg}
    </p>
  ) : null;
  return { go, busy, message, setMsg };
}

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------

function ServiceRow({ s, ready, act }: { s: RotaService; ready: Ready; act: Act }) {
  const { go, busy, message } = useRun(act);
  const [name, setName] = useState(s.name);
  const [weekday, setWeekday] = useState(s.weekday ?? 0);
  const [date, setDate] = useState(s.date ?? '');
  const [time, setTime] = useState(s.time);
  const [confirm, setConfirm] = useState(false);
  const changed =
    name.trim() !== s.name ||
    time !== s.time ||
    (s.kind === 'weekly' ? weekday !== s.weekday : date !== s.date);
  const roles = sortRoles(ready.roles.filter((r) => r.active));
  return (
    <li className={cx('arota-card', !s.active && 'arota-card--paused')}>
      <div className="arota-card__head">
        <strong>{s.name}</strong>
        <span className="arota-hint">
          {serviceWhen(s)}
          {s.active ? '' : '. Paused: off the rota and no reminders'}
        </span>
      </div>
      <form
        className="arota-fields"
        onSubmit={(e) => {
          e.preventDefault();
          void go({ action: 'service-edit', id: s.id, name, weekday, date, time });
        }}
      >
        <label>
          <span>Name</span>
          <input
            className="arota-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            required
          />
        </label>
        {s.kind === 'weekly' ? (
          <label>
            <span>Day</span>
            <select
              className="arota-input"
              value={weekday}
              onChange={(e) => setWeekday(Number(e.target.value))}
            >
              {WEEKDAY_WORDS.map((w, i) => (
                <option key={w} value={i}>
                  {w}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            <span>Date</span>
            <input
              className="arota-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        )}
        <label>
          <span>Time</span>
          <input
            className="arota-input"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="arota-btn" disabled={busy || !changed}>
          Save
        </button>
      </form>
      <fieldset className="arota-checks">
        <legend>Jobs at this service</legend>
        {roles.map((r) => {
          const on = !ready.off.has(pairKey(s.id, r.id));
          return (
            <label key={r.id} className="arota-check">
              <input
                type="checkbox"
                checked={on}
                disabled={busy}
                onChange={() =>
                  void go({ action: 'service-role', serviceId: s.id, roleId: r.id, enabled: !on })
                }
              />
              {r.name}
            </label>
          );
        })}
      </fieldset>
      <div className="arota-row">
        <button
          type="button"
          className="arota-btn"
          disabled={busy}
          onClick={() => void go({ action: 'service-active', id: s.id, active: !s.active })}
        >
          {s.active ? 'Pause' : 'Resume'}
        </button>
        {confirm ? (
          <span className="arota-confirm" role="group" aria-label={`Remove ${s.name}?`}>
            <span>
              Remove {s.name}? If anyone was ever down for it, it is hidden and who served is kept.
              Otherwise it is deleted.
            </span>
            <button
              type="button"
              className="arota-btn arota-btn--danger"
              disabled={busy}
              onClick={() => void go({ action: 'service-remove', id: s.id })}
            >
              Yes, remove it
            </button>
            <button type="button" className="arota-btn" onClick={() => setConfirm(false)}>
              Keep it
            </button>
          </span>
        ) : (
          <button
            type="button"
            className="arota-btn arota-btn--danger"
            onClick={() => setConfirm(true)}
          >
            Remove
          </button>
        )}
      </div>
      {message}
    </li>
  );
}

export function ServicesDialog({
  ready,
  act,
  onClose,
}: {
  ready: Ready;
  act: Act;
  onClose: () => void;
}) {
  const { go, busy, message } = useRun(act);
  const [kind, setKind] = useState<'weekly' | 'once'>('weekly');
  const [name, setName] = useState('');
  const [weekday, setWeekday] = useState(3);
  const [date, setDate] = useState(addDays(ready.today, 7));
  const [time, setTime] = useState('18:00');
  const list = ready.services.filter((s) => !s.hidden);
  return (
    <Dialog
      title="Services"
      wide
      onClose={onClose}
      intro="Each service is a column on the rota. Weekly ones repeat; a one-off is a single date, like Christmas Eve. Untick a job a service does not need."
    >
      <ul className="arota-cards">
        {list.map((s) => (
          <ServiceRow
            key={`${s.id}:${s.name}:${s.time}:${s.weekday}:${s.date}`}
            s={s}
            ready={ready}
            act={act}
          />
        ))}
      </ul>
      <form
        className="arota-card arota-add"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await go({ action: 'service-add', name, kind, weekday, date, time });
          if (r.ok) setName('');
        }}
      >
        <strong>Add a service</strong>
        <div className="arota-seg" role="radiogroup" aria-label="How often">
          {(['weekly', 'once'] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              className="arota-btn"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {k === 'weekly' ? 'Every week' : 'One date'}
            </button>
          ))}
        </div>
        <div className="arota-fields">
          <label>
            <span>Name</span>
            <input
              className="arota-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                kind === 'weekly' ? 'Wednesday Bible study' : 'Christmas Eve candlelight'
              }
              maxLength={60}
              required
            />
          </label>
          {kind === 'weekly' ? (
            <label>
              <span>Day</span>
              <select
                className="arota-input"
                value={weekday}
                onChange={(e) => setWeekday(Number(e.target.value))}
              >
                {WEEKDAY_WORDS.map((w, i) => (
                  <option key={w} value={i}>
                    {w}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              <span>Date</span>
              <input
                className="arota-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
          )}
          <label>
            <span>Time</span>
            <input
              className="arota-input"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </label>
          <button
            type="submit"
            className="arota-btn arota-btn--solid"
            disabled={busy || !name.trim()}
          >
            <AddIcon aria-hidden /> Add
          </button>
        </div>
      </form>
      <label className="arota-setting">
        <span>Send reminders</span>
        <select
          className="arota-input arota-select"
          value={ready.settings.remindDays}
          onChange={(e) => void go({ action: 'settings', remindDays: Number(e.target.value) })}
        >
          {range(SETTING_LIMITS.remindDays.min, SETTING_LIMITS.remindDays.max).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'day' : 'days'}
            </option>
          ))}
        </select>
        <span>before each service</span>
      </label>
      {message}
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Jobs
// -----------------------------------------------------------------------------

export function JobsDialog({
  ready,
  act,
  onClose,
}: {
  ready: Ready;
  act: Act;
  onClose: () => void;
}) {
  const { go, message } = useRun(act);
  const [names, setNames] = useState<Record<number, string>>({});
  const [fresh, setFresh] = useState('');
  const sorted = sortRoles(ready.roles);
  return (
    <Dialog
      title="Jobs"
      onClose={onClose}
      intro="Set how many people each job needs at a service, like 2 greeters. Lowering it never takes anyone off. Hiding a job keeps who did it."
    >
      <ul className="arota-roles">
        {sorted.map((r, i) => (
          <li key={r.id} data-hidden={!r.active}>
            <input
              className="arota-input"
              aria-label={`Name of ${r.name}`}
              value={names[r.id] ?? r.name}
              maxLength={40}
              onChange={(e) => setNames((n) => ({ ...n, [r.id]: e.target.value }))}
              onBlur={() => {
                const v = (names[r.id] ?? r.name).trim();
                if (v && v !== r.name) void go({ action: 'role-rename', id: r.id, name: v });
              }}
            />
            <span className="arota-roles__actions">
              <select
                className="arota-input arota-select"
                aria-label={`People needed for ${r.name}`}
                value={r.needed}
                onChange={(e) =>
                  void go({ action: 'role-needed', id: r.id, needed: Number(e.target.value) })
                }
              >
                {range(1, MAX_NEEDED).map((n) => (
                  <option key={n} value={n}>
                    {n} needed
                  </option>
                ))}
              </select>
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
          if (r.ok) setFresh('');
        }}
      >
        <input
          className="arota-input"
          aria-label="A new job"
          placeholder="A new job, like Ushers"
          value={fresh}
          maxLength={40}
          onChange={(e) => setFresh(e.target.value)}
        />
        <button type="submit" className="arota-btn">
          <AddIcon aria-hidden /> Add
        </button>
      </form>
      {message}
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Volunteers
// -----------------------------------------------------------------------------

function VolunteerRow({ p, ready, act }: { p: RotaPerson; ready: Ready; act: Act }) {
  const { go, busy, message } = useRun(act);
  const [name, setName] = useState(p.name);
  const [email, setEmail] = useState(p.email);
  const [phone, setPhone] = useState(p.phone);
  const [from, setFrom] = useState(ready.today);
  const [to, setTo] = useState(ready.today);
  const [awayNote, setAwayNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const roles = sortRoles(ready.roles.filter((r) => r.active));
  const awayNow = awayOn(p, ready.today);
  const changed = name.trim() !== p.name || email.trim() !== p.email || phone.trim() !== p.phone;
  return (
    <li>
      <details className="arota-card arota-vol">
        <summary>
          <span className="arota-vol__name">{p.name}</span>
          <span className="arota-vol__meta">
            {p.email || 'No email, so no reminders'}
            {p.paused ? <span className="arota-badge">Not serving for now</span> : null}
            {awayNow ? <span className="arota-badge">Away now</span> : null}
            {p.skills.length ? null : (
              <span className="arota-badge arota-badge--soft">No jobs ticked</span>
            )}
          </span>
        </summary>
        <form
          className="arota-fields"
          onSubmit={(e) => {
            e.preventDefault();
            void go({ action: 'volunteer-edit', contactId: p.id, name, email, phone });
          }}
        >
          <label>
            <span>Name</span>
            <input
              className="arota-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              required
            />
          </label>
          <label>
            <span>Email</span>
            <input
              className="arota-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            <span>Phone</span>
            <input
              className="arota-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={40}
            />
          </label>
          <button type="submit" className="arota-btn" disabled={busy || !changed}>
            Save
          </button>
        </form>
        {!email.trim() ? (
          <p className="arota-hint arota-hint--warn">No email means no reminders.</p>
        ) : null}
        <fieldset className="arota-checks">
          <legend>Jobs they can do</legend>
          {roles.map((r) => {
            const on = p.skills.includes(r.id);
            return (
              <label key={r.id} className="arota-check">
                <input
                  type="checkbox"
                  checked={on}
                  disabled={busy}
                  onChange={() =>
                    void go({
                      action: 'volunteer-skills',
                      contactId: p.id,
                      roleIds: on ? p.skills.filter((x) => x !== r.id) : [...p.skills, r.id],
                    })
                  }
                />
                {r.name}
              </label>
            );
          })}
        </fieldset>
        <div className="arota-away">
          <span className="arota-pop__label">Away</span>
          {p.away.length ? (
            <ul className="arota-away__list">
              {p.away.map((a) => (
                <li key={a.id}>
                  <span>
                    {a.from === a.to
                      ? dateLabel(a.from)
                      : `${dateLabel(a.from)} to ${dateLabel(a.to)}`}
                    {a.note ? `. ${a.note}` : ''}
                  </span>
                  <button
                    type="button"
                    className="arota-link"
                    disabled={busy}
                    onClick={() => void go({ action: 'away-remove', id: a.id })}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="arota-hint">No away dates.</p>
          )}
          <form
            className="arota-fields"
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await go({ action: 'away-add', contactId: p.id, from, to, note: awayNote });
              if (r.ok) setAwayNote('');
            }}
          >
            <label>
              <span>From</span>
              <input
                className="arota-input"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                required
              />
            </label>
            <label>
              <span>To</span>
              <input
                className="arota-input"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
              />
            </label>
            <label>
              <span>Note (only the team sees it)</span>
              <input
                className="arota-input"
                value={awayNote}
                onChange={(e) => setAwayNote(e.target.value)}
                maxLength={200}
              />
            </label>
            <button type="submit" className="arota-btn" disabled={busy}>
              Add away dates
            </button>
          </form>
        </div>
        <div className="arota-row">
          <button
            type="button"
            className="arota-btn"
            disabled={busy}
            onClick={() =>
              void go({ action: 'volunteer-pause', contactId: p.id, paused: !p.paused })
            }
          >
            {p.paused ? 'Serving again' : 'Not serving for now'}
          </button>
          {confirm ? (
            <span
              className="arota-confirm"
              role="group"
              aria-label={`Take ${p.name} off the rota?`}
            >
              <span>
                Take {p.name} off the rota? Their upcoming spots go back to open. Their contact card
                and the dates they already served stay.
              </span>
              <button
                type="button"
                className="arota-btn arota-btn--danger"
                disabled={busy}
                onClick={() => void go({ action: 'volunteer-remove', contactId: p.id })}
              >
                Yes, take them off
              </button>
              <button type="button" className="arota-btn" onClick={() => setConfirm(false)}>
                Keep them
              </button>
            </span>
          ) : (
            <button
              type="button"
              className="arota-btn arota-btn--danger"
              onClick={() => setConfirm(true)}
            >
              Take off the rota
            </button>
          )}
        </div>
        {message}
      </details>
    </li>
  );
}

export function VolunteersDialog({
  ready,
  act,
  onClose,
}: {
  ready: Ready;
  act: Act;
  onClose: () => void;
}) {
  const { go, busy, message } = useRun(act);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const list = ready.people.filter((p) => p.volunteer);
  return (
    <Dialog
      title="Volunteers"
      wide
      onClose={onClose}
      intro="Everyone here is a contact tagged volunteer. Tick the jobs each person does so the rota can suggest them first."
    >
      <form
        className="arota-card arota-add"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await go({ action: 'volunteer-add', name, email, phone });
          if (r.ok) {
            setName('');
            setEmail('');
            setPhone('');
          }
        }}
      >
        <strong>Add a person</strong>
        <div className="arota-fields">
          <label>
            <span>Name</span>
            <input
              className="arota-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              required
            />
          </label>
          <label>
            <span>Email (optional)</span>
            <input
              className="arota-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            <span>Phone (optional)</span>
            <input
              className="arota-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              maxLength={40}
            />
          </label>
          <button
            type="submit"
            className="arota-btn arota-btn--solid"
            disabled={busy || !name.trim()}
          >
            <AddIcon aria-hidden /> Add
          </button>
        </div>
        {name.trim() && !email.trim() ? (
          <p className="arota-hint arota-hint--warn">No email means no reminders.</p>
        ) : null}
      </form>
      <label className="arota-setting">
        <span>Warn when someone serves more than</span>
        <select
          className="arota-input arota-select"
          value={ready.settings.monthlyLimit}
          onChange={(e) => void go({ action: 'settings', monthlyLimit: Number(e.target.value) })}
        >
          {range(SETTING_LIMITS.monthlyLimit.min, SETTING_LIMITS.monthlyLimit.max).map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'time' : 'times'}
            </option>
          ))}
        </select>
        <span>a month</span>
      </label>
      {message}
      {list.length ? (
        <ul className="arota-cards">
          {list.map((p) => (
            <VolunteerRow
              key={`${p.id}:${p.name}:${p.email}:${p.phone}`}
              p={p}
              ready={ready}
              act={act}
            />
          ))}
        </ul>
      ) : (
        <p className="arota-hint">
          No volunteers yet. Add someone above, or from any spot on the rota.
        </p>
      )}
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Copy from an earlier date
// -----------------------------------------------------------------------------

export function CopyDialog({
  occ,
  client,
  act,
  onDone,
  onClose,
}: {
  occ: Occurrence;
  client: ClientLike;
  act: Act;
  onDone: (words: string) => void;
  onClose: () => void;
}) {
  const { go, busy, message } = useRun(act);
  const [options, setOptions] = useState<{ date: string; people: number }[] | null>(null);
  useEffect(() => {
    void loadCopyOptions(client, occ.service.id, occ.date).then((r) =>
      setOptions(r.body.options ?? []),
    );
  }, [client, occ]);
  return (
    <Dialog
      title="Copy from an earlier date"
      onClose={onClose}
      intro={`Fill the empty spots of ${occ.service.name} on ${dateLabel(occ.date)} with who served on an earlier date. Spots that already have someone stay as they are, and everyone copied is marked Asked.`}
    >
      {options === null ? (
        <p className="arota-hint">Looking...</p>
      ) : options.length ? (
        <ul className="arota-picks">
          {options.map((o) => (
            <li key={o.date}>
              <button
                type="button"
                className="arota-pick"
                disabled={busy}
                onClick={async () => {
                  const r = await go({
                    action: 'copy',
                    serviceId: occ.service.id,
                    from: o.date,
                    to: occ.date,
                  });
                  if (r.ok)
                    onDone(
                      r.copied
                        ? `Copied ${r.copied} ${r.copied === 1 ? 'person' : 'people'} into ${occ.service.name} on ${dateLabel(occ.date)}. Each one is marked Asked.`
                        : `Nothing to copy: those spots are already filled.`,
                    );
                }}
              >
                <span className="arota-pick__name">{dateLabel(o.date)}</span>
                <span className="arota-pick__mail">
                  {o.people} {o.people === 1 ? 'person' : 'people'} serving
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="arota-hint">No earlier date of this service has anyone on it yet.</p>
      )}
      {message}
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Print this month
// -----------------------------------------------------------------------------

export function PrintDialog({
  ready,
  client,
  serviceId,
  onClose,
}: {
  ready: Ready;
  client: ClientLike;
  serviceId: number | null;
  onClose: () => void;
}) {
  const live = ready.services.filter((s) => s.active && !s.hidden);
  const [svc, setSvc] = useState(serviceId ?? live[0]?.id ?? 0);
  const first = monthOf(ready.from);
  const months = [0, 1, 2].map((i) => {
    const [y, m] = first.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + i, 1));
    return d.toISOString().slice(0, 7);
  });
  const [month, setMonth] = useState(first);
  const [msg, setMsg] = useState('');
  const open = async () => {
    setMsg('');
    // Opened before the wait, so a pop-up blocker sees it as the click's own window.
    const w = window.open('', '_blank');
    const r = await loadPrint(client, svc, month);
    if (!r.body.ok || !r.body.html) {
      w?.close();
      setMsg(r.body.error ?? 'The page could not be made. Try again in a minute.');
      return;
    }
    if (!w) {
      setMsg('Your browser blocked the new window. Allow pop-ups for this site, then try again.');
      return;
    }
    w.document.open();
    w.document.write(r.body.html);
    w.document.close();
    w.focus();
    window.setTimeout(() => w.print(), 300);
  };
  return (
    <Dialog
      title="Print this month"
      onClose={onClose}
      intro="A clean page of one service's month for the noticeboard: names and jobs only, never emails or phone numbers. A blank line means a spot still needs someone."
    >
      {live.length ? (
        <div className="arota-fields">
          <label>
            <span>Service</span>
            <select
              className="arota-input"
              value={svc}
              onChange={(e) => setSvc(Number(e.target.value))}
            >
              {live.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Month</span>
            <select
              className="arota-input"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="arota-btn arota-btn--solid" onClick={() => void open()}>
            Open the printable page
          </button>
        </div>
      ) : (
        <p className="arota-hint">Every service is paused. Resume one under Services first.</p>
      )}
      {msg ? (
        <p className="arota-msg" role="alert">
          {msg}
        </p>
      ) : null}
    </Dialog>
  );
}
