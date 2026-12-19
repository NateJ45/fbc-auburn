// Safe to edit by hand
// =============================================================================
// Bricks that are laid as things get done (the church's own building, in small)
// =============================================================================
// <BrickWall> is Sunday as a wall: one brick for each line on This Sunday, laid when that
// line is ready, outlined while it waits, in two courses with the joints staggered. It
// remembers (for this visit) what was laid last time, so only a NEW brick drops in, also
// when you come back from finishing a job elsewhere.
// <BrickRun> is three bricks in a row: Saved, Building, Live (shell/PublishMoment.tsx).
//
// The words next to a wall always say the same thing, so a wall is one image with one
// label. Transform and opacity only; under reduced motion a brick is simply there.
// =============================================================================
import { useEffect, useState, type CSSProperties } from 'react';
import { FONT, INK, MOTION } from './surface';

export type BrickState = 'laid' | 'now' | 'open';

export const BRICK_CSS = `
.bw{display:grid;gap:4px;min-width:0}
.bw__course{display:flex;gap:4px;min-width:0}
.bw__brick{position:relative;flex:1 1 0;min-width:0;height:34px;display:grid;place-items:center;padding:0 6px;border-radius:3px;font:600 12.5px/1 ${FONT.body};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bw__brick--half{flex:.42 1 0;padding:0}
.bw__brick[data-state=laid]{background:${INK.brick};color:#fff;box-shadow:inset 0 -2px 0 ${INK.brickDark}}
.bw__brick[data-state=laid]:nth-child(even){background:color-mix(in srgb,${INK.brick} 88%,#fff)}
.bw__brick[data-state=open],.bw__brick[data-state=now]{border:1.5px dashed color-mix(in srgb,${INK.brick} 45%,${INK.rule});color:${INK.muted}}
.bw__brick[data-state=now]{border-style:solid;background:color-mix(in srgb,${INK.brick} 14%,${INK.card});color:${INK.ink}}
.bw__brick--half[data-state=open]{border-color:${INK.rule}}
.bw__brick[data-new]{animation:bw-lay ${MOTION.reveal} ${MOTION.easeOut} both;animation-delay:var(--bw-delay,0ms)}
.bw-run{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.bw-run .bw__brick{height:26px;font-size:12px}
.bw-run .bw__brick[data-state=now]::after{content:"";position:absolute;inset:0;background:${INK.brick};opacity:.28;transform-origin:left;animation:bw-fill 2.4s ease-in-out infinite}
@keyframes bw-lay{from{opacity:0;transform:translateY(-14px) rotate(-1.5deg)}to{opacity:1;transform:none}}
@keyframes bw-fill{from{transform:scaleX(0);opacity:.34}to{transform:scaleX(1);opacity:0}}
@media (prefers-reduced-motion:reduce){.bw__brick[data-new]{animation:none}.bw-run .bw__brick[data-state=now]::after{animation:none;opacity:0}}
`;

/** What was laid when each wall was last seen, so coming back lays only the new ones. */
const seen = new Map<string, Set<string>>();

export interface WallBrick {
  key: string;
  word: string;
  laid: boolean;
}

export function BrickWall({
  id,
  bricks,
  label,
}: {
  id: string;
  bricks: WallBrick[];
  label: string;
}) {
  const laid = bricks.filter((b) => b.laid).map((b) => b.key);
  const laidKey = laid.join(',');
  // Read once per mount, so a re-render in the middle of a drop does not cut it short.
  const [before, setBefore] = useState(() => seen.get(id) ?? new Set<string>());
  useEffect(() => {
    const now = new Set(laidKey ? laidKey.split(',') : []);
    const timer = window.setTimeout(() => {
      seen.set(id, now);
      setBefore(now);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [id, laidKey]);
  const all = laid.length === bricks.length;
  const half = Math.ceil(bricks.length / 2);
  let fresh = 0;
  const brick = (b: WallBrick) => {
    const isNew = b.laid && !before.has(b.key);
    return (
      <span
        key={b.key}
        className="bw__brick"
        data-state={b.laid ? 'laid' : 'open'}
        data-new={isNew ? '' : undefined}
        style={isNew ? ({ '--bw-delay': `${fresh++ * 90}ms` } as CSSProperties) : undefined}
      >
        {b.word}
      </span>
    );
  };
  // Half bricks close the ends. They go in last, when every real brick is down.
  const end = (key: string) => (
    <span key={key} className="bw__brick bw__brick--half" data-state={all ? 'laid' : 'open'} />
  );
  return (
    <div className="bw" role="img" aria-label={label}>
      <div className="bw__course">
        {bricks.slice(half).map(brick)}
        {end('a')}
      </div>
      <div className="bw__course">
        {end('b')}
        {bricks.slice(0, half).map(brick)}
      </div>
    </div>
  );
}

export function BrickRun({ steps }: { steps: { word: string; state: BrickState }[] }) {
  return (
    <div className="bw-run" aria-hidden>
      {steps.map((s, i) => (
        <span
          key={`${s.word}-${s.state}`}
          className="bw__brick"
          data-state={s.state}
          data-new={s.state === 'laid' ? '' : undefined}
          style={{ '--bw-delay': `${i * 70}ms` } as CSSProperties}
        >
          {s.word}
        </span>
      ))}
    </div>
  );
}
