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
// never decide it themselves. TonePill draws any other status (the website's
// Live / Updating) on the same five tones. NeedPill draws Home's "Needs you" reasons (Needs a fix,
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

/**
 * The five tones, and only these (2026-12-13: one pill system, the purple Request
 * and the separate Live-badge colours on Home retired). Chosen to read on white
 * and cream at AA for 12.5px bold text.
 *
 *   ok      all is well           (green)
 *   warn    worth a look, waiting (amber)
 *   alert   needs fixing now      (solid brick)
 *   info    news, a person asked  (blue)
 *   quiet   finished, put away    (grey)
 *   draft   not on the website    (brick outline, hollow dot)
 */
export type PillTone = 'ok' | 'warn' | 'alert' | 'info' | 'quiet' | 'draft';

const TONE: Record<PillTone, Tone> = {
  ok: { fg: '#1d5b34', bg: '#e3f1e7', border: '#bcdcc6' },
  warn: { fg: '#7a4a05', bg: '#fbefd6', border: '#efd39a' },
  alert: { fg: '#ffffff', bg: '#8e3519', border: '#8e3519' },
  info: { fg: '#1f4f86', bg: '#e4eefa', border: '#bcd2ee' },
  quiet: { fg: '#55504b', bg: '#efedea', border: '#d9d5d0' },
  draft: { fg: '#8a2f1d', bg: '#ffffff', border: '#e2b4a8', hollow: true },
};

const TONES: Record<DocState, Tone> = {
  live: TONE.ok,
  changes: TONE.warn,
  draft: TONE.draft,
  scheduled: TONE.info,
  ended: TONE.quiet,
  archived: TONE.quiet,
  archivedPending: TONE.warn,
  archivedEdits: TONE.warn,
  restorePending: TONE.warn,
};

// Home's "Needs you" reasons, on the same five tones (a request reads as news, like a message).
const NEED_TONES: Record<NeedState, Tone> = {
  fix: TONE.alert,
  look: TONE.warn,
  new: TONE.info,
  request: TONE.info,
  signups: TONE.ok,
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

/**
 * Any other status on a Studio surface (the website's Live / Updating / Update failed,
 * a setup step, an account): pick a tone, never a new colour.
 */
export function TonePill({
  tone,
  label,
  hint,
  style,
}: {
  tone: PillTone;
  label: string;
  hint?: string;
  style?: CSSProperties;
}) {
  return <Pill tone={TONE[tone]} label={label} hint={hint ?? label} style={style} />;
}

/** A document state or a "Needs you" reason, whichever the row has. */
export function NeedPill({ state, style }: { state: DocState | NeedState; style?: CSSProperties }) {
  if (state in NEED_TONES) {
    const s = state as NeedState;
    return <Pill tone={NEED_TONES[s]} label={NEED_LABELS[s]} hint={NEED_HINTS[s]} style={style} />;
  }
  return <StatusPill state={state as DocState} style={style} />;
}
