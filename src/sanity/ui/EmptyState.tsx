// Safe to edit by hand
// =============================================================================
// Empty states and skeletons for Auburn's Studio surfaces (FBC Auburn, 2026-12-13)
// =============================================================================
// NOT PORTABLE. Draws with the shared classes in src/sanity/ui/surface.ts, so the
// screen using them must include SURFACE_CSS in its <style> (Home does).
//
//   EmptyState  one of the church's illustrated icons (BRAND_ICON_ART in
//               src/sanity/brandIconArt.tsx), a short title, one plain line and
//               at most one action. Never two buttons: an empty list has one
//               obvious next step. With a `moment`, the church's large drawing
//               for it takes the icon's place (card 249): its 48px cut inside a
//               card, or the full one when the empty state IS the screen (`large`).
//               Never give an error a moment.
//   Skeleton    grey bars at the height the content will take; `rows` draws
//               pill-plus-line rows for lists that carry a status pill.
// =============================================================================

import type { ReactNode } from 'react';
import { BRAND_ICON_ART } from '../brandIconArt';
import { LargeArt, hasLargeArt } from '../LargeArt';
import type { BrandIconKey } from '../../lib/studio-icons';
import type { ArtMoment } from '../../lib/studio-large-art';

export function EmptyState({
  icon,
  moment,
  large = false,
  title,
  children,
  action,
}: {
  /** A meaning from brand.config.json `studio.icons` that has church art (checkup, event, page...). */
  icon: BrandIconKey;
  /** What kind of moment this is: `rest` nothing needs you, `empty` nothing in it yet. */
  moment?: ArtMoment;
  /** The whole screen is this empty state. One large drawing to a screen. */
  large?: boolean;
  title: string;
  children?: ReactNode;
  /** One link or button, already styled by the caller. */
  action?: ReactNode;
}) {
  const Art = BRAND_ICON_ART[icon];
  return (
    <div className="asu-empty asu-fade">
      {moment && hasLargeArt(moment) ? (
        <LargeArt moment={moment} small={!large} />
      ) : Art ? (
        <span className="asu-empty__art" aria-hidden>
          <Art />
        </span>
      ) : null}
      <p className="asu-empty__title">{title}</p>
      {children ? <p className="asu-empty__text">{children}</p> : null}
      {action ? <div className="asu-empty__action">{action}</div> : null}
    </div>
  );
}

export function Skeleton({
  lines = 3,
  rows = false,
  label,
}: {
  lines?: number;
  /** Draw each line as a pill and a bar, the shape of a list row with a status. */
  rows?: boolean;
  label: string;
}) {
  return (
    <div className="asu-skel" role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, i) =>
        rows ? (
          <span key={i} className="asu-skel__row">
            <span className="asu-skel__dot" />
            <span className="asu-skel__line" />
          </span>
        ) : (
          <span key={i} className="asu-skel__line" />
        ),
      )}
    </div>
  );
}
