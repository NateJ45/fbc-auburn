// Safe to edit by hand (the words and colours)
// =============================================================================
// One status language for the whole Studio (FBC Auburn, 2026-12-12)
// =============================================================================
// Every list, table, card and editor header that says where a document stands
// uses this pill, so "Live", "Draft", "Changes" and "Scheduled" look and read
// the same everywhere (the pattern CMSs like Webflow and Framer use):
//
//   live       published, nothing waiting           (green)
//   changes    published, with unpublished changes  (amber)
//   draft      never published                      (brick outline)
//   scheduled  set to go live by itself later       (blue)
//   ended      past its end date, still showing     (grey)
//
// docStatus() works the state out from what a query already has, so callers
// never decide it themselves. NeedPill draws Home's "Needs you" reasons (Needs a fix,
// Worth a look, New message, Request, Sign-ups) in the same shape.
// =============================================================================
import type { CSSProperties } from 'react';
import {
  NEED_HINTS,
  NEED_LABELS,
  scheduledLabel,
  STATE_HINTS,
  STATE_LABELS,
  type DocState,
  type NeedState,
} from '../../lib/studio-status';

export {
  docStatus,
  scheduledLabel,
  STATE_HINTS,
  STATE_LABELS,
  type DocState,
} from '../../lib/studio-status';
export { NEED_HINTS, NEED_LABELS, type NeedState } from '../../lib/studio-status';

interface Tone {
  fg: string;
  bg: string;
  border: string;
  /** Draw the dot as a ring (a draft: not on the website). */
  hollow?: boolean;
}

// Colours chosen to read on white and cream at AA for 12.5px bold text.
const TONES: Record<DocState, Tone> = {
  live: { fg: '#1d5b34', bg: '#e3f1e7', border: '#bcdcc6' },
  changes: { fg: '#7a4a05', bg: '#fbefd6', border: '#efd39a' },
  draft: { fg: '#8a2f1d', bg: '#ffffff', border: '#e2b4a8', hollow: true },
  scheduled: { fg: '#1f4f86', bg: '#e4eefa', border: '#bcd2ee' },
  ended: { fg: '#55504b', bg: '#efedea', border: '#d9d5d0' },
  archived: { fg: '#55504b', bg: '#efedea', border: '#d9d5d0' },
  archivedPending: { fg: '#7a4a05', bg: '#fbefd6', border: '#efd39a' },
  archivedEdits: { fg: '#7a4a05', bg: '#fbefd6', border: '#efd39a' },
  restorePending: { fg: '#7a4a05', bg: '#fbefd6', border: '#efd39a' },
};

// Home's "Needs you" reasons, in the same family (Auburn's brick for a fix).
const NEED_TONES: Record<NeedState, Tone> = {
  fix: { fg: '#ffffff', bg: '#8e3519', border: '#8e3519' },
  look: { fg: '#7a4a05', bg: '#fbefd6', border: '#efd39a' },
  new: { fg: '#1f4f86', bg: '#e4eefa', border: '#bcd2ee' },
  request: { fg: '#5a2a6e', bg: '#f3e8f7', border: '#dcc4e6' },
  signups: { fg: '#1d5b34', bg: '#e3f1e7', border: '#bcdcc6' },
};

function Pill({
  tone,
  label,
  hint,
  style,
}: {
  tone: Tone;
  label: string;
  hint: string;
  style?: CSSProperties;
}) {
  return (
    <span
      title={hint}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: 22,
        padding: '0 9px',
        borderRadius: 999,
        border: `1px solid ${tone.border}`,
        background: tone.bg,
        color: tone.fg,
        fontSize: 12.5,
        fontWeight: 650,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span
        aria-hidden
        style={{
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: tone.hollow ? 'transparent' : tone.fg,
          border: tone.hollow ? `1.5px solid ${tone.fg}` : 'none',
        }}
      />
      {label}
    </span>
  );
}

export function StatusPill({
  state,
  style,
  scheduledAt,
}: {
  state: DocState;
  style?: CSSProperties;
  /** The publish-at time, so a scheduled pill says when ("Scheduled for Sun, Dec 20, 9:00 AM"). */
  scheduledAt?: string | null;
}) {
  const label =
    state === 'scheduled' && scheduledAt ? scheduledLabel(scheduledAt) : STATE_LABELS[state];
  return <Pill tone={TONES[state]} label={label} hint={STATE_HINTS[state]} style={style} />;
}

/** A document state or a "Needs you" reason, whichever the row has. */
export function NeedPill({ state, style }: { state: DocState | NeedState; style?: CSSProperties }) {
  if (state in NEED_TONES) {
    const s = state as NeedState;
    return <Pill tone={NEED_TONES[s]} label={NEED_LABELS[s]} hint={NEED_HINTS[s]} style={style} />;
  }
  return <StatusPill state={state as DocState} style={style} />;
}
