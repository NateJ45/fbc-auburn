// Safe to edit by hand (the values, not the class names other files use)
// =============================================================================
// One surface system for Auburn's Studio (FBC Auburn, 2026-12-13)
// =============================================================================
// NOT PORTABLE: Auburn's own, shared by the shell (src/sanity/shell/shell.css.ts),
// Home (src/sanity/home/home.css.ts) and the tools that come after them (setup
// checklist, Church accounts, notifications, inbox, serving rota). Use these
// tokens and classes instead of typing a colour, a radius or a shadow again.
//
//   Cards       white, a 1px hairline, 12px corners, no stacked shadows. A card
//               earns colour only when it needs attention (.asu-card--alert).
//   Spacing     an 8px scale: space(1) = 8px, space(2) = 16px, space(3) = 24px.
//               Half steps (4px, 12px) for tight insides only.
//   Numbers     tabular figures (.asu-num) so counts never jitter.
//   Loading     .asu-skel bars at the height the content takes, a slow quiet
//               pulse (none at all with reduced motion). Never a blank card.
//   Empty       .asu-empty: the church's own illustrated icon, one plain line,
//               one action (EmptyState in src/sanity/ui/EmptyState.tsx).
//   Motion      150 to 200ms fades (MOTION.fast, MOTION.base), always switched
//               off under prefers-reduced-motion.
//
// Colours come from brand/brand.config.json, never typed here. Light only (the
// site and the Studio ship one theme, rule 3).
// =============================================================================

import brand from '../../../brand/brand.config.json';

const theme = brand.palette.theme;
const light = brand.palette.light;

/** The palette every Studio surface draws with. */
export const INK = {
  ground: light['--background'],
  card: light['--card'],
  ink: light['--foreground'],
  muted: light['--muted-foreground'],
  rule: light['--border'],
  soft: light['--muted'],
  tint: light['--accent'],
  brick: theme['--color-primary'],
  brickDark: theme['--color-primary-dark'],
  rail: theme['--color-accent'],
} as const;

export const FONT = {
  body: brand.studio.fonts.body,
  display: brand.studio.fonts.display,
} as const;

/** The 8px spacing scale: space(1) is 8px, space(0.5) is 4px. */
export const space = (n: number) => `${n * 8}px`;

export const RADIUS = { sm: '8px', md: '12px', pill: '999px' } as const;

/**
 * Fades are 150 to 200ms; anything longer reads as slow in a tool. The small moments in
 * ui/delight.tsx (a count rolling, the sliding pill, Home's greeting) use the longer
 * steps, never past 400ms, and never block a click.
 */
export const MOTION = {
  fast: '150ms',
  base: '180ms',
  /** A panel or card sliding in beside the list. */
  slide: '220ms',
  /** A count rolling to its new number. */
  roll: '260ms',
  /** The sliding pill moving between chips; a name settling in. */
  glide: '300ms',
  /** One word of Home's greeting rising (the most any moment takes). */
  reveal: '400ms',
  ease: 'cubic-bezier(.2,.7,.2,1)',
  /** A strong ease out, close to GSAP's expo.out (text-reveal-01). */
  easeOut: 'cubic-bezier(.16,1,.3,1)',
} as const;

/** The one hairline every card, row and bar uses. */
export const HAIRLINE = `1px solid ${INK.rule}`;

/**
 * The shared classes, drawn once per screen that uses them (Home puts this in its <style>).
 * Every class starts .asu- (Auburn surface) so nothing collides with Sanity's own.
 */
export const SURFACE_CSS = `
.asu-card{position:relative;display:grid;gap:${space(2)};align-content:start;min-width:0;padding:${space(2.5)} ${space(3)} ${space(3)};border-radius:${RADIUS.md};background:${INK.card};border:${HAIRLINE};box-sizing:border-box}
.asu-card--alert{border-color:color-mix(in srgb, ${INK.brick} 40%, ${INK.rule})}
.asu-card--alert::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:3px;border-radius:${RADIUS.md} ${RADIUS.md} 0 0;background:${INK.brick}}
.asu-eyebrow{font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${INK.muted}}
.asu-num{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1}

/* Skeletons: bars at the size the content will take, a slow, quiet pulse. */
.asu-skel{display:grid;gap:${space(1.5)};padding:${space(0.5)} 0}
.asu-skel__line{display:block;height:12px;border-radius:6px;background:${INK.soft};animation:asu-pulse 1.4s ease-in-out infinite}
.asu-skel__line:nth-child(2n){width:82%}
.asu-skel__line:nth-child(3n){width:64%}
.asu-skel__row{display:flex;align-items:center;gap:${space(1.5)}}
.asu-skel__dot{flex:none;width:56px;height:20px;border-radius:${RADIUS.pill};background:${INK.soft};animation:asu-pulse 1.4s ease-in-out infinite}
.asu-skel__row .asu-skel__line{flex:1 1 auto}
@keyframes asu-pulse{0%,100%{opacity:1}50%{opacity:.55}}

/* Empty state: the church's illustrated icon, one line, one action. */
.asu-empty{display:grid;justify-items:center;text-align:center;gap:${space(1)};padding:${space(2)} ${space(2)} ${space(1)}}
.asu-empty__art{width:56px;height:56px;display:grid;place-items:center;font-size:48px;line-height:1}
.asu-empty__art svg,.asu-empty__art img{width:48px;height:48px}
.asu-empty__title{margin:${space(0.5)} 0 0;font-size:15px;font-weight:650;color:${INK.ink}}
.asu-empty__text{margin:0;max-width:34ch;font-size:14px;line-height:1.5;color:${INK.muted}}
.asu-empty__action{margin-top:${space(0.5)}}

/* Fade in: content arriving in place of its skeleton. */
.asu-fade{animation:asu-fade ${MOTION.base} ${MOTION.ease} both}
@keyframes asu-fade{from{opacity:0}to{opacity:1}}

@media (prefers-reduced-motion:reduce){
  .asu-skel__line,.asu-skel__dot,.asu-fade{animation:none}
}
`;
