// Safe to edit by hand
// =============================================================================
// The Rota tool's CSS, drawn once in a <style> tag (FBC Auburn, 2026-12-13)
// =============================================================================
// Classes start .arota. Cards, empty states and skeletons come from
// src/sanity/ui/surface.ts; status colours are status.tsx's five tones.
//
// Layout follows the pane, not the window (a container query on .arota-host):
//   - 760px and up: the grid. Services across in date order, jobs down, the job
//     names sticky on the left (Deputy, 7shifts and Square's schedule grids); a job
//     that needs two people has two spots stacked in its cell;
//   - under 760px: one card per service, a row per job (the phone list).
// The panels (Services, Jobs, Volunteers, Copy from, Print) are native dialogs.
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
/* The red button keeps its own white words, so the color:inherit rules here, for the
   dialogs and for the popover leave it out. :where() adds no weight to the selector. */
.arota button,.arota input{font:inherit}
.arota button:not(:where(.arota-btn--solid)),.arota input{color:inherit}
.arota-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:${space(1)} ${space(2)};padding:${space(2.5)} ${space(3)} ${space(1.5)};min-width:0}
.arota-head h1{margin:0;font-family:${FONT.display};font-weight:400;font-size:clamp(24px,1vw + 16px,30px);line-height:1.15}
.arota-head p{margin:${space(0.5)} 0 0;font-size:13.5px;line-height:1.5;color:${MUTED};max-width:62ch;text-wrap:pretty}
.arota-tools{display:flex;flex-wrap:wrap;gap:${space(1)};align-items:center}
.arota select{font:inherit;color:inherit}
.arota-dialog select,.arota-dialog input,.arota-dialog button{font:inherit}
.arota-dialog select,.arota-dialog input,.arota-dialog button:not(:where(.arota-btn--solid)){color:inherit}
.arota-dialog *{box-sizing:border-box}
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

.arota-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* Service filter chips */
.arota-chips{display:flex;flex-wrap:wrap;gap:${space(0.75)};margin:0 ${space(3)} ${space(1.5)};min-width:0}
.arota-chip{min-height:36px;padding:0 ${space(1.5)};border-radius:${RADIUS.pill};border:${HAIRLINE};background:${CARD};font-size:13.5px;font-weight:600;cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.arota-chip[aria-pressed="true"]{background:${BRICK};border-color:${BRICK};color:#fff}
.arota-chip:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
/* The sliding pill (ui/delight.tsx) draws the chosen service's highlight. */
.arota-chips{position:relative}
.arota-chips[data-pill] .arota-chip[aria-pressed="true"]{background:${CARD};border-color:${RULE};color:${INKC}}

/* Reminders bar */
.arota-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:${space(1)} ${space(2)};margin:0 ${space(3)} ${space(2)};padding:${space(1.5)} ${space(2)};border-radius:${RADIUS.md};border:${HAIRLINE};background:${CARD}}
.arota-bar__text{display:flex;align-items:center;gap:${space(1)};font-size:14px;line-height:1.45;min-width:0}
.arota-bar__text svg{width:22px;height:22px;flex:none;color:${MUTED}}
.arota-bar--off{background:color-mix(in srgb, ${SOFT} 55%, ${CARD})}
.arota-bar__send{display:flex;flex-wrap:wrap;gap:${space(0.75)};align-items:center;min-width:0;max-width:100%}
.arota-select,.arota-input.arota-select,.arota-setting .arota-input,.arota-bar__send .arota-input{width:auto;max-width:100%;min-width:0;padding-right:${space(0.5)}}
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
.arota-col__svc{font-size:12.5px;font-weight:600;line-height:1.3;color:${INKC};overflow-wrap:anywhere}
.arota-need{display:block;font-size:12px;font-weight:500;color:${MUTED}}
.arota-col__day{font-family:${FONT.display};font-weight:400;font-size:17px;line-height:1.2}
/* The date opens the Sunday quick look (RotaDay.tsx). */
.arota-daybtn{justify-self:start;margin:0;padding:0;border:0;background:none;color:${INKC};text-align:left;cursor:pointer;text-decoration:underline;text-decoration-color:transparent;text-underline-offset:3px;transition:text-decoration-color ${FADE}}
.arota-daybtn:hover{text-decoration-color:${BRICK}}
.arota-daybtn:focus-visible{outline:2px solid ${BRICK};outline-offset:2px;border-radius:${RADIUS.sm}}
.arota-col__meta{display:flex;flex-wrap:wrap;align-items:center;gap:${space(0.75)};font-size:12.5px;font-weight:500;color:${MUTED}}
.arota-col--next .arota-col__day::after{content:"Next";margin-left:${space(0.75)};padding:1px 7px;border-radius:${RADIUS.pill};background:color-mix(in srgb, ${BRICK} 10%, ${CARD});color:${BRICK};font-family:${FONT.body};font-size:11.5px;font-weight:650;vertical-align:2px}
.arota-open{color:${BRICK};font-weight:650}
.arota-link{border:0;background:none;padding:0;font-size:12.5px;font-weight:600;color:${BRICK};text-decoration:underline;text-underline-offset:2px;cursor:pointer}

/* A cell: one or more spots */
.arota-spots{display:grid;gap:4px}
.arota-off{display:block;padding:${space(0.75)} ${space(1.25)};font-size:12.5px;color:${MUTED};font-style:italic}
.arota-over{font-size:12px;font-weight:600;color:${INK.brickDark}}
.arota-cell--extra{border-style:dotted;border-color:color-mix(in srgb, ${BRICK} 35%, ${RULE})}
.arota-cell{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:2px ${space(1)};width:100%;min-height:52px;padding:${space(0.75)} ${space(1.25)};border-radius:${RADIUS.sm};border:1px solid transparent;background:transparent;text-align:left;cursor:pointer;transition:background ${FADE},border-color ${FADE}}
.arota-cell:hover{background:color-mix(in srgb, ${SOFT} 70%, transparent);border-color:${RULE}}
.arota-cell[aria-expanded="true"]{border-color:${BRICK};background:${CARD}}
.arota-cell--open{border:1px dashed color-mix(in srgb, ${BRICK} 45%, ${RULE});background:color-mix(in srgb, ${BRICK} 5%, ${CARD})}
.arota-cell--declined{background:color-mix(in srgb, ${BRICK} 8%, ${CARD});border-color:color-mix(in srgb, ${BRICK} 30%, ${RULE})}
/* Waiting for an answer: a dashed edge AND the words "Awaiting reply" (never the dash alone). Can't make it: struck-through name plus "Find cover". */
.arota-cell--asked{border:1px dashed color-mix(in srgb, ${DOT.asked} 55%, ${RULE})}
.arota-cell--declined .arota-cell__name{text-decoration:line-through;text-decoration-thickness:1px}
.arota-cell--declined .arota-cell__status{color:${INK.brickDark};font-weight:600}
.arota-wait{display:inline-flex;align-items:center;padding:1px 8px;border-radius:${RADIUS.pill};border:1px dashed color-mix(in srgb, ${DOT.asked} 60%, ${RULE});color:${INKC};font-size:12px;font-weight:600}
.arota-sum{flex-basis:100%;display:grid;gap:${space(1.25)};padding:${space(1.5)} ${space(2)};border-radius:${RADIUS.sm};background:color-mix(in srgb, ${SOFT} 55%, ${CARD});animation:asu-fade ${MOTION.base} ${MOTION.ease} both}
.arota-sum__title{margin:0;font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.arota-sum__grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${space(2)};margin:0}
.arota-sum__grid > div{display:grid;gap:2px;padding-top:${space(0.75)};border-top:1px solid ${INKC}}
.arota-sum__grid dt{font-size:12.5px;color:${MUTED}}
.arota-sum__grid dd{margin:0;font-family:${FONT.display};font-size:28px;line-height:1.1}
.arota-sum__lines{margin:0;font-size:13.5px;line-height:1.5;color:${INKC};text-wrap:pretty}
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
.arota-day__title{margin:0;font-family:${FONT.display};font-weight:400;font-size:19px;line-height:1.2;min-width:0;overflow-wrap:anywhere}
.arota-day__svc{display:block;font-family:${FONT.body};font-size:13.5px;font-weight:600;color:${MUTED};margin-top:2px}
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
  .arota-chips{margin:0 ${space(2)} ${space(1.5)}}
}
@container (max-width: 380px){
  .arota-day__list li{grid-template-columns:minmax(0,1fr)}
  .arota-weeks__label{display:none}
}

/* The assign popover (a bottom sheet on a narrow pane) */
.arota-scrim{position:fixed;inset:0;z-index:100;background:transparent}
.arota-pop{position:fixed;z-index:101;width:min(360px,calc(100vw - 24px));max-height:min(560px,calc(100vh - 24px));overflow-y:auto;display:grid;gap:${space(1.5)};padding:${space(2)};border-radius:${RADIUS.md};border:${HAIRLINE};background:${CARD};box-shadow:0 12px 32px rgba(40,20,10,.16);font-family:${FONT.body};color:${INKC};animation:asu-fade ${MOTION.base} ${MOTION.ease} both}
.arota-pop *{box-sizing:border-box}
.arota-pop button,.arota-pop input{font:inherit}
.arota-pop button:not(:where(.arota-btn--solid)),.arota-pop input{color:inherit}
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
.arota-pick__warn{grid-column:1 / -1;font-size:12px;line-height:1.35;color:${INK.brickDark};overflow-wrap:anywhere}
.arota-picks__head{font-size:12px;font-weight:650;color:${MUTED};margin-top:${space(0.5)}}
.arota-pick[disabled]{opacity:.6;cursor:default}
.arota-new{display:grid;gap:${space(1)};padding-top:${space(1)};border-top:${HAIRLINE}}
.arota-msg{margin:0;font-size:13.5px;color:${BRICK}}
.arota-hint{margin:0;font-size:13px;line-height:1.45;color:${MUTED}}
.arota-hint--warn{color:${INK.brickDark};font-weight:600}

/* Dialogs (Services, Jobs, Volunteers, Copy from, Print) */
.arota-dialog.arota-dialog--wide{width:min(760px,calc(100vw - 24px))}
.arota-dialog__head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:${space(1)}}
.arota-cards{list-style:none;margin:0;padding:0;display:grid;gap:${space(1.5)}}
.arota-card{display:grid;gap:${space(1.25)};padding:${space(1.75)};border:${HAIRLINE};border-radius:${RADIUS.md};background:${CARD};min-width:0}
.arota-card--paused{background:color-mix(in srgb, ${SOFT} 55%, ${CARD})}
.arota-card__head{display:grid;gap:2px}
.arota-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:${space(1)};align-items:end}
.arota-fields label{display:grid;gap:4px;font-size:12.5px;font-weight:600;color:${MUTED};min-width:0}
.arota-fields .arota-input{color:${INKC};font-weight:400}
.arota-checks{display:flex;flex-wrap:wrap;gap:${space(0.5)} ${space(1.5)};margin:0;padding:0;border:0;min-width:0}
.arota-checks legend{width:100%;padding:0;margin-bottom:${space(0.5)};font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.arota-check{display:inline-flex;align-items:center;gap:${space(0.5)};min-height:32px;font-size:14px}
.arota-check input{appearance:auto;-webkit-appearance:checkbox;position:static;opacity:1;flex:none;width:18px;height:18px;margin:0;accent-color:${BRICK}}
.arota-row{display:flex;flex-wrap:wrap;gap:${space(1)};align-items:center}
.arota-confirm{display:flex;flex-wrap:wrap;gap:${space(0.75)};align-items:center;padding:${space(1)};border-radius:${RADIUS.sm};background:color-mix(in srgb, ${BRICK} 7%, ${CARD});font-size:13.5px;line-height:1.45;min-width:0}
.arota-confirm > span{flex-basis:100%}
.arota-add{border-style:dashed}
.arota-setting{display:flex;flex-wrap:wrap;align-items:center;gap:${space(0.75)};font-size:14px}
.arota-vol summary{display:grid;gap:2px;cursor:pointer;list-style:none}
.arota-vol summary::-webkit-details-marker{display:none}
.arota-vol summary:focus-visible{outline:2px solid ${BRICK};outline-offset:2px;border-radius:${RADIUS.sm}}
.arota-vol[open] summary{padding-bottom:${space(1)};border-bottom:${HAIRLINE}}
.arota-vol__name{font-weight:650;font-size:15px;overflow-wrap:anywhere}
.arota-vol__meta{display:flex;flex-wrap:wrap;gap:${space(0.75)};align-items:center;font-size:13px;color:${MUTED};overflow-wrap:anywhere;min-width:0}
.arota-badge{padding:1px 8px;border-radius:${RADIUS.pill};background:color-mix(in srgb, ${BRICK} 10%, ${CARD});color:${BRICK};font-size:12px;font-weight:650}
.arota-badge--soft{background:${SOFT};color:${MUTED}}
.arota-away{display:grid;gap:${space(0.75)}}
.arota-away__list{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.arota-away__list li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:${space(1)};font-size:14px;overflow-wrap:anywhere}

/* Jobs dialog */
.arota-dialog{position:fixed;inset:0;margin:auto;height:fit-content;width:min(520px,calc(100vw - 24px));max-height:calc(100vh - 48px);padding:0;border:${HAIRLINE};border-radius:${RADIUS.md};background:${CARD};color:${INKC};font-family:${FONT.body}}
.arota-dialog::backdrop{background:rgba(30,15,8,.35)}
/* The Sunday quick look: a sheet on the right that slides in. */
.arota-dialog.arota-dialog--side{inset:0 0 0 auto;margin:0;height:100%;max-height:none;width:min(520px,100vw);border-radius:${RADIUS.md} 0 0 ${RADIUS.md};border-right:0;overflow-y:auto;animation:arota-side ${MOTION.slide} ${MOTION.easeOut} both}
@keyframes arota-side{from{transform:translateX(${space(3)});opacity:0}to{transform:none;opacity:1}}
.arota-look{list-style:none;margin:0;padding:0;display:grid;gap:${space(1.5)}}
.arota-look__row{display:grid;gap:${space(0.5)};padding-bottom:${space(1.5)};border-bottom:${HAIRLINE}}
.arota-look__role{font-size:13.5px;font-weight:650;color:${INKC}}
.arota-look__acts{display:flex;flex-wrap:wrap;gap:${space(1)}}
.arota-dialog__in{display:grid;gap:${space(2)};padding:${space(2.5)}}
.arota-dialog h2{margin:0;font-family:${FONT.display};font-weight:400;font-size:22px}
.arota-roles{list-style:none;margin:0;padding:0;display:grid;gap:${space(0.75)}}
.arota-roles li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:${space(0.75)};align-items:center}
.arota-roles__actions{display:flex;flex-wrap:wrap;gap:${space(0.5)}}
.arota-roles__actions .arota-select{min-height:40px}
.arota-roles li[data-hidden="true"] .arota-input{color:${MUTED};text-decoration:line-through}
.arota-addrole{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:${space(0.75)}}
@media (max-width: 520px){
  .arota-roles li{grid-template-columns:minmax(0,1fr)}
  .arota-dialog__in{padding:${space(1.75)}}
  .arota-fields{grid-template-columns:minmax(0,1fr)}
}

@media (prefers-reduced-motion:reduce){
  .arota-pop,.arota-dialog--side,.arota-sum{animation:none}
  .arota-daybtn{transition:none}
  .arota-btn,.arota-cell{transition:none}
}
`;
