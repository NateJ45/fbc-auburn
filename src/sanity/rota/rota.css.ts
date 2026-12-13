// Safe to edit by hand
// =============================================================================
// The Rota tool's CSS, drawn once in a <style> tag (FBC Auburn, 2026-12-13)
// =============================================================================
// Classes start .arota. Cards, empty states and skeletons come from
// src/sanity/ui/surface.ts; status colours are status.tsx's five tones.
//
// Layout follows the pane, not the window (a container query on .arota-host):
//   - 760px and up: the grid. Sundays across, roles down, the role names
//     sticky on the left (Deputy, 7shifts and Square's schedule grids);
//   - under 760px: one card per Sunday, a row per role (the phone list).
// The assign popover sits beside the cell on a wide pane and is a bottom sheet
// on a narrow one. Nothing is wider than the pane at 320px.
// =============================================================================

import { FONT, HAIRLINE, INK, MOTION, RADIUS, SURFACE_CSS, space } from '../ui/surface';

const {
  ink: INKC,
  muted: MUTED,
  rule: RULE,
  soft: SOFT,
  brick: BRICK,
  ground: CREAM,
  card: CARD,
} = INK;
const FADE = `${MOTION.fast} ${MOTION.ease}`;

/** Dot colours: status.tsx's tones (ok, warn, alert, hollow draft). */
const DOT = {
  open: 'transparent',
  asked: '#c98a14',
  accepted: '#2f8a52',
  declined: BRICK,
};

export const ROTA_CSS = `${SURFACE_CSS}
.arota-host{height:100%;overflow-y:auto;container-type:inline-size;background:${CREAM}}
.arota{font-family:${FONT.body};color:${INKC};min-width:0;padding-bottom:${space(4)}}
.arota *{box-sizing:border-box}
.arota button,.arota input{font:inherit;color:inherit}
.arota-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:${space(1)} ${space(2)};padding:${space(2.5)} ${space(3)} ${space(1.5)};min-width:0}
.arota-head h1{margin:0;font-family:${FONT.display};font-weight:400;font-size:clamp(24px,1vw + 16px,30px);line-height:1.15}
.arota-head p{margin:${space(0.5)} 0 0;font-size:13.5px;line-height:1.5;color:${MUTED};max-width:62ch}
.arota-tools{display:flex;flex-wrap:wrap;gap:${space(1)};align-items:center}
.arota-btn{display:inline-flex;align-items:center;justify-content:center;gap:${space(0.75)};min-height:40px;padding:0 ${space(1.75)};border-radius:${RADIUS.sm};border:${HAIRLINE};background:${CARD};font-size:14px;font-weight:600;cursor:pointer;white-space:nowrap;transition:background ${FADE},border-color ${FADE}}
.arota-btn:hover{border-color:color-mix(in srgb, ${BRICK} 40%, ${RULE})}
.arota-btn--solid{background:${BRICK};border-color:${BRICK};color:#fff}
.arota-btn--solid:hover{background:${INK.brickDark};border-color:${INK.brickDark}}
.arota-btn--quiet{border-color:transparent;background:transparent;font-weight:500;color:${MUTED}}
.arota-btn--quiet:hover{background:${SOFT};border-color:transparent;color:${INKC}}
.arota-btn--danger{color:${BRICK}}
.arota-btn[disabled]{opacity:.55;cursor:default}
.arota-btn svg{width:20px;height:20px;flex:none}
.arota-icon{min-width:40px;padding:0}
.arota-btn:focus-visible,.arota-cell:focus-visible,.arota-pick:focus-visible,.arota-input:focus-visible,.arota-link:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.arota-weeks{display:inline-flex;align-items:center;gap:${space(0.5)}}
.arota-weeks__label{font-size:14px;color:${MUTED};padding:0 ${space(0.5)};white-space:nowrap}

/* Reminders bar */
.arota-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:${space(1)} ${space(2)};margin:0 ${space(3)} ${space(2)};padding:${space(1.5)} ${space(2)};border-radius:${RADIUS.md};border:${HAIRLINE};background:${CARD}}
.arota-bar__text{display:flex;align-items:center;gap:${space(1)};font-size:14px;line-height:1.45;min-width:0}
.arota-bar__text svg{width:22px;height:22px;flex:none;color:${MUTED}}
.arota-bar--off{background:color-mix(in srgb, ${SOFT} 55%, ${CARD})}
.arota-bar__result{flex-basis:100%;margin:0;font-size:13.5px;color:${MUTED}}

/* The grid (wide pane) */
.arota-gridwrap{margin:0 ${space(3)};border:${HAIRLINE};border-radius:${RADIUS.md};background:${CARD};overflow-x:auto}
.arota-grid{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed}
.arota-grid th,.arota-grid td{border-bottom:${HAIRLINE};padding:${space(0.75)};vertical-align:middle;text-align:left}
.arota-grid tr:last-child td,.arota-grid tr:last-child th{border-bottom:0}
.arota-grid thead th{background:${CARD};font-weight:600;font-size:14px;padding:${space(1.5)} ${space(1)}}
.arota-grid th[scope="row"]{position:sticky;left:0;z-index:1;width:150px;background:${CARD};font-weight:600;font-size:14.5px;border-right:${HAIRLINE};padding-left:${space(2)}}
.arota-grid thead th:first-child{width:150px;position:sticky;left:0;z-index:2;border-right:${HAIRLINE}}
.arota-col{display:grid;gap:2px}
.arota-col__day{font-family:${FONT.display};font-weight:400;font-size:17px;line-height:1.2}
.arota-col__meta{display:flex;flex-wrap:wrap;align-items:center;gap:${space(0.75)};font-size:12.5px;font-weight:500;color:${MUTED}}
.arota-col--next .arota-col__day::after{content:"Next";margin-left:${space(0.75)};padding:1px 7px;border-radius:${RADIUS.pill};background:color-mix(in srgb, ${BRICK} 10%, ${CARD});color:${BRICK};font-family:${FONT.body};font-size:11.5px;font-weight:650;vertical-align:2px}
.arota-open{color:${BRICK};font-weight:650}
.arota-link{border:0;background:none;padding:0;font-size:12.5px;font-weight:600;color:${BRICK};text-decoration:underline;text-underline-offset:2px;cursor:pointer}

/* A cell */
.arota-cell{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:2px ${space(1)};width:100%;min-height:52px;padding:${space(0.75)} ${space(1.25)};border-radius:${RADIUS.sm};border:1px solid transparent;background:transparent;text-align:left;cursor:pointer;transition:background ${FADE},border-color ${FADE}}
.arota-cell:hover{background:color-mix(in srgb, ${SOFT} 70%, transparent);border-color:${RULE}}
.arota-cell[aria-expanded="true"]{border-color:${BRICK};background:${CARD}}
.arota-cell--open{border:1px dashed color-mix(in srgb, ${BRICK} 45%, ${RULE});background:color-mix(in srgb, ${BRICK} 5%, ${CARD})}
.arota-cell--declined{background:color-mix(in srgb, ${BRICK} 8%, ${CARD});border-color:color-mix(in srgb, ${BRICK} 30%, ${RULE})}
.arota-dot{grid-row:1 / span 2;width:10px;height:10px;border-radius:50%;border:2px solid transparent}
.arota-dot--open{border-color:color-mix(in srgb, ${BRICK} 55%, ${RULE});background:${DOT.open}}
.arota-dot--asked{background:${DOT.asked};border-color:${DOT.asked}}
.arota-dot--accepted{background:${DOT.accepted};border-color:${DOT.accepted}}
.arota-dot--declined{background:${DOT.declined};border-color:${DOT.declined}}
.arota-cell__name{font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.arota-cell--open .arota-cell__name{font-weight:500;color:${BRICK}}
.arota-cell__status{font-size:12.5px;color:${MUTED};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}

/* The phone list (narrow pane) */
.arota-days{display:grid;gap:${space(2)};margin:0 ${space(2)}}
.arota-day{padding:${space(2)};gap:${space(1)}}
.arota-day__head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:${space(0.5)} ${space(1)}}
.arota-day__title{margin:0;font-family:${FONT.display};font-weight:400;font-size:19px;line-height:1.2}
.arota-day__list{list-style:none;margin:0;padding:0;display:grid}
.arota-day__list li{display:grid;grid-template-columns:96px minmax(0,1fr);align-items:center;gap:${space(1)};padding:${space(0.5)} 0;border-top:${HAIRLINE}}
.arota-day__list li:first-child{border-top:0}
.arota-day__role{font-size:14px;font-weight:600;overflow-wrap:anywhere}

@container (min-width: 760px){
  .arota-days{display:none}
}
@container (max-width: 759.98px){
  .arota-gridwrap{display:none}
  .arota-head{padding:${space(2)} ${space(2)} ${space(1.5)}}
  .arota-bar{margin:0 ${space(2)} ${space(2)}}
}
@container (max-width: 380px){
  .arota-day__list li{grid-template-columns:minmax(0,1fr)}
  .arota-weeks__label{display:none}
}

/* The assign popover (a bottom sheet on a narrow pane) */
.arota-scrim{position:fixed;inset:0;z-index:100;background:transparent}
.arota-pop{position:fixed;z-index:101;width:min(360px,calc(100vw - 24px));max-height:min(560px,calc(100vh - 24px));overflow-y:auto;display:grid;gap:${space(1.5)};padding:${space(2)};border-radius:${RADIUS.md};border:${HAIRLINE};background:${CARD};box-shadow:0 12px 32px rgba(40,20,10,.16);font-family:${FONT.body};color:${INKC};animation:asu-fade ${MOTION.base} ${MOTION.ease} both}
.arota-pop *{box-sizing:border-box}
.arota-pop button,.arota-pop input{font:inherit;color:inherit}
.arota-pop--sheet{left:0 !important;right:0;bottom:0;top:auto !important;width:100%;max-height:85vh;border-radius:${RADIUS.md} ${RADIUS.md} 0 0;padding-bottom:${space(3)}}
.arota-pop__head{display:flex;align-items:flex-start;justify-content:space-between;gap:${space(1)}}
.arota-pop__title{margin:0;font-family:${FONT.display};font-weight:400;font-size:18px;line-height:1.25;overflow-wrap:anywhere}
.arota-pop__sub{margin:2px 0 0;font-size:13px;color:${MUTED}}
.arota-pop__section{display:grid;gap:${space(0.75)}}
.arota-pop__label{font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.arota-who{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:${space(1)};padding:${space(1)} ${space(1.25)};border-radius:${RADIUS.sm};background:color-mix(in srgb, ${SOFT} 60%, ${CARD})}
.arota-who__name{font-weight:600;overflow-wrap:anywhere;min-width:0}
.arota-seg{display:flex;flex-wrap:wrap;gap:${space(0.5)}}
.arota-seg .arota-btn{min-height:36px;padding:0 ${space(1.25)};font-size:13.5px}
.arota-seg .arota-btn[aria-pressed="true"]{background:color-mix(in srgb, ${BRICK} 10%, ${CARD});border-color:color-mix(in srgb, ${BRICK} 45%, ${RULE})}
.arota-input{width:100%;min-height:40px;padding:0 ${space(1.25)};border-radius:${RADIUS.sm};border:${HAIRLINE};background:${CARD};font-size:14.5px}
.arota-picks{list-style:none;margin:0;padding:0;display:grid;gap:2px;max-height:220px;overflow-y:auto}
.arota-pick{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:${space(1)};width:100%;min-height:44px;padding:${space(0.5)} ${space(1)};border:0;border-radius:${RADIUS.sm};background:transparent;text-align:left;cursor:pointer}
.arota-pick:hover{background:${SOFT}}
.arota-pick__name{font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.arota-pick__mail{grid-column:1;font-size:12.5px;color:${MUTED};overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.arota-pick__tag{grid-row:1 / span 2;grid-column:2;font-size:11.5px;font-weight:650;color:${MUTED}}
.arota-new{display:grid;gap:${space(1)};padding-top:${space(1)};border-top:${HAIRLINE}}
.arota-msg{margin:0;font-size:13.5px;color:${BRICK}}
.arota-hint{margin:0;font-size:13px;line-height:1.45;color:${MUTED}}

/* Roles dialog */
.arota-dialog{width:min(520px,calc(100vw - 24px));max-height:calc(100vh - 48px);padding:0;border:${HAIRLINE};border-radius:${RADIUS.md};background:${CARD};color:${INKC};font-family:${FONT.body}}
.arota-dialog::backdrop{background:rgba(30,15,8,.35)}
.arota-dialog__in{display:grid;gap:${space(2)};padding:${space(2.5)}}
.arota-dialog h2{margin:0;font-family:${FONT.display};font-weight:400;font-size:22px}
.arota-roles{list-style:none;margin:0;padding:0;display:grid;gap:${space(0.75)}}
.arota-roles li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:${space(0.75)};align-items:center}
.arota-roles__actions{display:flex;gap:${space(0.5)}}
.arota-roles li[data-hidden="true"] .arota-input{color:${MUTED};text-decoration:line-through}
.arota-addrole{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:${space(0.75)}}
@media (max-width: 420px){
  .arota-roles li{grid-template-columns:minmax(0,1fr)}
}

@media (prefers-reduced-motion:reduce){
  .arota-pop{animation:none}
  .arota-btn,.arota-cell{transition:none}
}
`;
