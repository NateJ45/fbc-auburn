// Safe to edit by hand
// =============================================================================
// The Sunday quick look (FBC Auburn, 2026-12-13)
// =============================================================================
// Click a date at the top of the rota grid: a side sheet shows that service on its
// own, every job and who is on it, without leaving the grid. The actions are the ones
// the rota already has, nothing new:
//   - a spot opens the same assign popover the grid uses (on that spot in the grid);
//   - "Send reminders now" for that service, when it is inside the next two weeks
//     and the website can send email;
//   - "Copy from..." for a weekly service with open spots.
// It is a native <dialog> (Escape and Done close it); focus goes back to the date
// that opened it. The phone list already shows one card per service, so the quick
// look is the grid's.
// =============================================================================

import { useState } from 'react';
import {
  needsSomeone,
  ROTA_STATUS_WORDS,
  serviceAt,
  dateLabel,
  type GridCell,
  type Occurrence,
  type RotaStatus,
} from '../../lib/church-rota';
import type { RotaAnswer } from './api';
import { Dialog } from './RotaPanels';
import type { Act } from './RotaTool';

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
const dotClass = (s: RotaStatus) => `arota-dot arota-dot--${s}`;

/** What "Send reminders now" says afterwards (shared with the bar over the grid). */
export function remindWords(r: RotaAnswer): string {
  const sent = r.sent ?? 0;
  const left = (r.paused ?? 0) + (r.away ?? 0);
  const parts = [
    sent ? `Sent ${sent} ${sent === 1 ? 'reminder' : 'reminders'}` : 'Nobody new to remind',
    r.already ? `${r.already} already had theirs` : '',
    left ? `${left} paused or away, so left out` : '',
    r.noEmail ? `${r.noEmail} with no email` : '',
    r.failed ? `${r.failed} did not go out, so try again later` : '',
  ].filter(Boolean);
  return `${parts.join('. ')}.`;
}

export function DayDialog({
  occ,
  cells,
  canRemind,
  act,
  onClose,
  onSpot,
  onCopy,
}: {
  occ: Occurrence;
  cells: GridCell[];
  /** Inside the next two weeks and email is on. */
  canRemind: boolean;
  act: Act;
  onClose: () => void;
  /** Open the assign popover on this spot in the grid. */
  onSpot: (cell: GridCell, position: number) => void;
  onCopy: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const toFill = cells.reduce(
    (n, c) => n + c.positions.filter((p) => !p.extra && needsSomeone(p.status)).length,
    0,
  );
  const remind = async () => {
    setBusy(true);
    setNote('');
    const r = await act({ action: 'remind', date: occ.date, serviceId: occ.service.id });
    setBusy(false);
    setNote(r.ok ? remindWords(r) : (r.error ?? 'That did not work.'));
  };
  return (
    <Dialog
      side
      title={dateLabel(occ.date)}
      intro={
        <>
          {serviceAt(occ.service.name, occ.service.time)}.{' '}
          {toFill ? `${toFill} to fill.` : 'Every spot is filled.'}
        </>
      }
      onClose={onClose}
    >
      <ul className="arota-look">
        {cells.map((c) => (
          <li key={c.role.id} className="arota-look__row">
            <span className="arota-look__role">{c.role.name}</span>
            <span className="arota-spots">
              {c.positions.map((p) => {
                const open = p.status === 'open';
                return (
                  <button
                    key={p.position}
                    type="button"
                    className={cx(
                      'arota-cell',
                      open && 'arota-cell--open',
                      p.status === 'declined' && 'arota-cell--declined',
                    )}
                    aria-haspopup="dialog"
                    aria-label={
                      open
                        ? `${c.role.name}: needs someone. Choose a person.`
                        : `${c.role.name}: ${p.person?.name}, ${ROTA_STATUS_WORDS[p.status]}. Change.`
                    }
                    onClick={() => onSpot(c, p.position)}
                  >
                    <span className={dotClass(p.status)} aria-hidden />
                    <span className="arota-cell__name">
                      {open ? 'Needs someone' : p.person?.name}
                    </span>
                    <span className="arota-cell__status">
                      {open ? 'Choose a person' : ROTA_STATUS_WORDS[p.status]}
                    </span>
                  </button>
                );
              })}
            </span>
          </li>
        ))}
      </ul>
      {canRemind || (toFill > 0 && occ.service.kind === 'weekly') ? (
        <div className="arota-look__acts">
          {canRemind ? (
            <button
              type="button"
              className="arota-btn"
              disabled={busy}
              onClick={() => void remind()}
            >
              {busy ? 'Sending...' : 'Send reminders now'}
            </button>
          ) : null}
          {toFill > 0 && occ.service.kind === 'weekly' ? (
            <button type="button" className="arota-btn" onClick={onCopy}>
              Copy from...
            </button>
          ) : null}
        </div>
      ) : null}
      {note ? (
        <p className="arota-hint" role="status">
          {note}
        </p>
      ) : null}
    </Dialog>
  );
}
