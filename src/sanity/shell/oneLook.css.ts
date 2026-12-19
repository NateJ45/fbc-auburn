// Safe to edit by hand
// =============================================================================
// One look for the Studio's buttons and page headings (FBC Auburn)
// =============================================================================
// Home had brick buttons with soft corners; the shared kit draws dark pills. Same for
// headings: some tools had a blue tile and a rule over the title, others a bare title.
// These rules bring every tool to Home's buttons and to one heading: the laid-brick
// marker, the title, then the lead. The kit's files are shared with other sites
// (PORTABLE), so the look is laid over them here instead of changed there.
// =============================================================================
import { HAIRLINE, INK, MOTION, RADIUS } from '../ui/surface';

const S = '[data-auburn-shell]';
const ACT = `${S} .ncs-ui .ui-action:not(.ui-action--quiet)`;
const STRONG = `${S} .ncs-ui .ui-action.ui-action--strong`;
const HEAD = `${S} .ncs-ui .ui-toolhead`;
const FADE = `${MOTION.fast} ease`;

export const ONE_LOOK_CSS = `
${ACT},${S} .co-new,${S} .cal-btn,${S} .ct-dialog-go button{border-radius:${RADIUS.sm};border:${HAIRLINE};background:${INK.card};color:${INK.ink};font-weight:600;transition:border-color ${FADE},background-color ${FADE},color ${FADE}}
${S} .ncs-ui a.ui-action:not(.ui-action--quiet):not([data-ui]){color:${INK.ink}}
${ACT}:hover,${S} .ncs-ui a.ui-action:not(.ui-action--quiet):not([data-ui]):hover,${S} .co-new:hover,${S} .cal-btn:hover{border-color:color-mix(in srgb, ${INK.brick} 55%, ${INK.rule});background:${INK.ground};color:${INK.ink}}
${STRONG},${S} .ncs-ui a.ui-action.ui-action--strong:not([data-ui]),${S} .cal-btn.cal-btn--solid,${S} .fb-publish:not(:disabled){border:1px solid ${INK.brick};background:${INK.brick};color:#fff}
${STRONG}:hover,${S} .ncs-ui a.ui-action.ui-action--strong:not([data-ui]):hover,${S} .cal-btn.cal-btn--solid:hover,${S} .fb-publish:hover:not(:disabled){border-color:${INK.brickDark};background:${INK.brickDark};color:#fff;filter:none}
${S} .fb-publish{border-radius:${RADIUS.sm}}
${S} .ncs-ui .ui-action:focus-visible{border-radius:${RADIUS.sm}}

/* One page heading: marker, title, lead. */
${HEAD}{grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px 14px}
${HEAD} .ui-rule::after,${HEAD} .ui-rule .ui-eyebrow,${HEAD} .ui-toolhead__row > :not(h1){display:none}
${HEAD} .ui-toolhead__lead{grid-column:1 / -1;font-size:16px;line-height:1.5}
${HEAD} .ui-toolhead__title{font-size:clamp(26px,2vw + 14px,36px);line-height:1.1}
${S} .ash-mark{flex:none;display:inline-flex}
${S} .ncs-ui .ui-toolhead .ui-marker,${S} .ash-mark .ui-marker{width:44px;height:auto}
`;
