// Foundation, edit with care
// =============================================================================
// After Publish: three bricks, then a picture of the page that just went live
// =============================================================================
// Draws what src/sanity/editor/publishWatch.tsx knows, in place of its toast (the toast
// is still there if this is not on the page). Saved, Building and Live are three bricks
// laid one by one. While the website builds the card folds to a small strip after a few
// seconds so it is never in the way; when the page is live it opens again with a picture
// of the page and "See it". Docs: docs/agent/studio-delight.md ("After Publish").
// =============================================================================
import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from '@sanity/icons/Close';
import { LaunchIcon } from '@sanity/icons/Launch';
import { publishNote, subscribePublish, dismissPublishNote } from '../editor/publishWatch';
import { BRICK_CSS, BrickRun, type BrickState } from '../ui/BrickWall';
import { PAGE_PICTURE_CSS, PagePicture } from '../ui/PagePicture';
import { FONT, HAIRLINE, INK, MOTION, RADIUS } from '../ui/surface';

const FOLD_MS = 6000;
const LIVE_MS = 60_000;
const UNSURE_MS = 30_000;

const CSS = `
.pbm{position:fixed;z-index:1900000;right:20px;top:88px;width:320px;max-width:calc(100vw - 24px);box-sizing:border-box;background:${INK.card};color:${INK.ink};border:${HAIRLINE};border-radius:${RADIUS.md};box-shadow:0 12px 32px -12px rgba(40,20,10,.38);font-family:${FONT.body};animation:pbm-in ${MOTION.glide} ${MOTION.easeOut} both}
.pbm *{box-sizing:border-box}
.pbm__in{display:grid;gap:10px;padding:14px}
.pbm__top{display:flex;align-items:start;gap:8px}
.pbm__title{margin:0;flex:1 1 auto;min-width:0;font:400 19px/1.2 ${FONT.display}}
.pbm__body{margin:0;font-size:14px;line-height:1.45;color:${INK.muted}}
.pbm__x{flex:none;display:grid;place-items:center;width:32px;height:32px;margin:-4px -6px -4px 0;border:0;border-radius:${RADIUS.sm};background:none;color:${INK.muted};font-size:20px;cursor:pointer}
.pbm__x:hover{background:${INK.ground};color:${INK.ink}}
.pbm__see{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:42px;border-radius:${RADIUS.sm};background:${INK.brick};color:#fff;font-weight:600;font-size:15px;text-decoration:none}
.pbm__see:hover{background:${INK.brickDark}}
.pbm__shot{display:block;border-radius:${RADIUS.sm};animation:pbm-in ${MOTION.reveal} ${MOTION.easeOut} both}
.pbm__shot .pgp{width:100%}
.pbm--fold{width:232px;cursor:pointer}
.pbm--fold .pbm__in{padding:10px 12px;gap:0}
.pbm__unfold{all:unset;display:block;cursor:pointer;border-radius:${RADIUS.sm}}
.pbm :is(.pbm__x,.pbm__see,.pbm__shot,.pbm__unfold):focus-visible{outline:2px solid ${INK.brick};outline-offset:2px}
.pbm__sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes pbm-in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (max-width:640px){.pbm{right:12px;left:12px;top:76px;width:auto}.pbm--fold{left:auto;width:232px}.pbm__x{width:44px;height:44px;margin:-10px -10px -10px 0}}
@media (prefers-reduced-motion:reduce){.pbm,.pbm__shot{animation:none}}
`;

export function PublishMoment() {
  const note = useSyncExternalStore(subscribePublish, publishNote);
  const [folded, setFolded] = useState(false);
  const phase = note?.phase;
  const key = note ? `${note.n}-${phase}` : '';

  useEffect(() => {
    setFolded(false);
    if (!phase) return;
    const timer = window.setTimeout(
      () => (phase === 'updating' ? setFolded(true) : dismissPublishNote()),
      phase === 'updating' ? FOLD_MS : phase === 'live' ? LIVE_MS : UNSURE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [key, phase]);

  if (!note || typeof document === 'undefined') return null;
  const gone = note.kind === 'remove';
  const building: BrickState = phase === 'live' ? 'laid' : phase === 'updating' ? 'now' : 'open';
  const steps: { word: string; state: BrickState }[] = [
    { word: gone ? 'Taken off' : 'Saved', state: 'laid' },
    { word: 'Building', state: building },
    { word: gone ? 'Gone' : 'Live', state: phase === 'live' ? 'laid' : 'open' },
  ];
  const live = phase === 'live' && note.url;
  return createPortal(
    <aside className={folded ? 'pbm pbm--fold' : 'pbm'} aria-label="Website update">
      <style>{CSS + BRICK_CSS + PAGE_PICTURE_CSS}</style>
      <span className="pbm__sr" role="status">
        {note.copy.title}
      </span>
      <div className="pbm__in">
        {folded ? (
          <button
            type="button"
            className="pbm__unfold"
            aria-label={`${note.copy.title} Show more`}
            onClick={() => setFolded(false)}
          >
            <BrickRun steps={steps} />
          </button>
        ) : (
          <>
            <div className="pbm__top">
              <p className="pbm__title">{note.copy.title}</p>
              <button
                type="button"
                className="pbm__x"
                aria-label="Hide this note"
                onClick={dismissPublishNote}
              >
                <CloseIcon aria-hidden />
              </button>
            </div>
            <BrickRun steps={steps} />
            {live ? (
              <>
                <a
                  className="pbm__shot"
                  href={note.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-hidden
                  tabIndex={-1}
                >
                  <PagePicture path={note.path!} key={note.n} />
                </a>
                <a className="pbm__see" href={note.url!} target="_blank" rel="noopener noreferrer">
                  See it
                  <LaunchIcon aria-hidden />
                  <span className="pbm__sr">(opens in a new tab)</span>
                </a>
              </>
            ) : (
              <p className="pbm__body">{note.copy.body}</p>
            )}
          </>
        )}
      </div>
    </aside>,
    document.body,
  );
}
