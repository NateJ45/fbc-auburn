// Safe to edit by hand
// =============================================================================
// Inbox and Contacts: the tools' CSS, drawn once in a <style> tag
// =============================================================================
// Classes start .aib (Auburn inbox). Shared by InboxTool.tsx and ContactsTool.tsx;
// cards, empty states and skeletons come from src/sanity/ui/surface.ts.
//
// Layout follows the pane, not the window (container queries on .aib):
//   - 900px and up: three panes for the Inbox (views, list, detail) and two for
//     Contacts (list, card), each scrolling on its own, like Front or Plain;
//   - under 900px: one column. The views become a row of chips over the list;
//     opening an item hides the list and shows the detail with a Back button
//     ([data-open] on .aib). Nothing is wider than the pane at 320px.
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

export const INBOX_CSS = `${SURFACE_CSS}
.aib-host{position:relative;height:100%;container-type:inline-size;background:${CREAM}}
.aib{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);font-family:${FONT.body};color:${INKC};min-width:0}
.aib *{box-sizing:border-box}
/* The red button keeps its own white words, so color:inherit leaves it out (as rota.css.ts does).
   :where() adds no weight to the selector. */
.aib button,.aib input,.aib select,.aib textarea{font:inherit}
.aib button:not(:where(.aib-btn--solid)),.aib input,.aib select,.aib textarea{color:inherit}
.aib-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:${space(0.5)} ${space(2)};padding:${space(2.5)} ${space(3)} ${space(1.5)};border-bottom:${HAIRLINE};min-width:0}
.aib-head h1{margin:0;font-family:${FONT.display};font-weight:400;font-size:clamp(24px,1vw + 16px,30px);line-height:1.15}
.aib-head p{margin:0;font-size:13.5px;line-height:1.5;color:${MUTED};max-width:70ch}
/* The ruled stat grid: three calm numbers under hairline-thin ink rules, one line of what to do next. */
.aib-stats{flex-basis:100%;display:grid;gap:${space(1)};margin-top:${space(1)};max-width:620px}
.aib-stats__grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${space(3)};margin:0}
.aib-stats__grid > div{display:grid;gap:${space(0.5)};padding-top:${space(1)};border-top:1px solid ${INKC};min-width:0}
.aib-stats__grid dt{font-size:12.5px;line-height:1.3;color:${MUTED};text-wrap:balance}
.aib-stats__grid dd{margin:0;font-family:${FONT.display};font-size:clamp(28px,2vw + 14px,38px);line-height:1.05;font-variant-numeric:tabular-nums}
.aib-stats .aib-stats__next{margin:0;font-size:13.5px;color:${INKC}}
@container (max-width: 420px){.aib-stats__grid{gap:${space(2)}}}
.aib-body{display:grid;grid-template-columns:minmax(0,1fr);min-height:0;min-width:0}
.aib-pane{min-height:0;min-width:0;overflow-y:auto}

/* Views and kinds (left pane on wide, chips on narrow) */
.aib-views{display:flex;flex-wrap:wrap;gap:${space(0.75)};padding:${space(1.5)} ${space(2)};border-bottom:${HAIRLINE};overflow:visible}
.aib-views__group{display:contents}
.aib-views__title{display:none}
.aib-view{display:inline-flex;align-items:center;justify-content:space-between;gap:${space(1)};min-height:36px;padding:0 ${space(1.5)};border-radius:${RADIUS.pill};border:${HAIRLINE};background:${CARD};font-size:14px;cursor:pointer;transition:background ${FADE},border-color ${FADE};white-space:nowrap}
.aib-view:hover{border-color:color-mix(in srgb, ${BRICK} 35%, ${RULE})}
.aib-view[aria-pressed="true"]{background:color-mix(in srgb, ${BRICK} 10%, ${CARD});border-color:color-mix(in srgb, ${BRICK} 45%, ${RULE});font-weight:600}
.aib-view:focus-visible,.aib-row:focus-visible,.aib-btn:focus-visible,.aib-link:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.aib-count{font-size:12.5px;color:${MUTED};font-variant-numeric:tabular-nums}

/* The list */
.aib-list{list-style:none;margin:0;padding:0}
.aib-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:${space(0.5)} ${space(1.5)};width:100%;padding:${space(1.5)} ${space(2)};border:0;border-bottom:${HAIRLINE};background:transparent;text-align:left;cursor:pointer;transition:background ${FADE};min-width:0}
.aib-row:hover{background:color-mix(in srgb, ${SOFT} 60%, transparent)}
.aib-row[aria-current="true"]{background:${CARD};box-shadow:inset 3px 0 0 ${BRICK}}
.aib-row__from{font-weight:600;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.aib-row--new .aib-row__from::before{content:"";display:inline-block;width:8px;height:8px;margin-right:${space(0.75)};border-radius:50%;background:${BRICK};vertical-align:1px}
.aib-row__when{font-size:12.5px;color:${MUTED};white-space:nowrap;font-variant-numeric:tabular-nums}
.aib-row__title{grid-column:1 / -1;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.aib-row__meta{grid-column:1 / -1;display:flex;flex-wrap:wrap;align-items:center;gap:${space(0.75)};font-size:12.5px;color:${MUTED};min-width:0}
.aib-row__preview{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1 1 140px}
.aib-tag{display:inline-flex;align-items:center;min-height:22px;padding:0 ${space(1)};border-radius:${RADIUS.pill};background:${SOFT};font-size:12px;color:${INKC};white-space:nowrap}
.aib-empty{padding:${space(4)} ${space(2)}}

/* Time headings over the list (Today, Last 7 days, Earlier this month, Older) */
.aib-group{position:sticky;top:0;z-index:3;margin:0;padding:${space(1.5)} ${space(2)} ${space(0.75)};background:${CREAM};border-bottom:${HAIRLINE};font-size:11.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}

/* A row's quick actions (Reply, Done): shown on hover and when the keyboard reaches them */
.aib-rowwrap{position:relative}
.aib-rowacts{position:absolute;right:${space(1.5)};top:50%;display:flex;gap:${space(0.5)};padding:${space(0.5)};border-radius:${RADIUS.sm};background:${CARD};border:${HAIRLINE};opacity:0;pointer-events:none;transform:translateY(-50%);transition:opacity ${FADE}}
.aib-rowwrap:hover .aib-rowacts,.aib-rowacts:focus-within{opacity:1;pointer-events:auto}
.aib-rowact{display:inline-flex;align-items:center;gap:${space(0.5)};min-height:44px;padding:0 ${space(1.5)};border:0;border-radius:${RADIUS.sm};background:transparent;font-size:14px;font-weight:600;color:${INKC};text-decoration:none;cursor:pointer;transition:background ${FADE}}
.aib-rowact:hover{background:${SOFT}}
.aib-rowact:focus-visible{outline:2px solid ${BRICK};outline-offset:-2px}
.aib-rowact svg{width:20px;height:20px}
/* A touch screen has no hover: the open item carries the same actions. */
@media (hover:none){.aib-rowwrap:hover .aib-rowacts{opacity:0;pointer-events:none}.aib-rowwrap .aib-rowacts:focus-within{opacity:1;pointer-events:auto}}

/* The undo toast, low in the middle of the tool */
.aib-toastzone{position:absolute;left:0;right:0;bottom:${space(3)};z-index:20;display:flex;justify-content:center;padding:0 ${space(2)};pointer-events:none}
.aib-toast{display:flex;align-items:center;gap:${space(2)};max-width:min(560px,100%);min-width:0;padding:${space(0.5)} ${space(0.5)} ${space(0.5)} ${space(2)};border-radius:${RADIUS.md};background:${INKC};color:#fff;font-family:${FONT.body};font-size:14.5px;box-shadow:0 12px 32px rgba(40,25,15,.2);pointer-events:auto;animation:aib-toast ${MOTION.slide} ${MOTION.easeOut} both}
.aib-toast__text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:${space(1.25)} 0}
.aib-toast__text strong{font-weight:600}
.aib-toast__undo{flex:none;min-height:44px;padding:0 ${space(2)};border:0;border-radius:${RADIUS.sm};background:transparent;color:#fff;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.aib-toast__undo:hover{background:rgba(255,255,255,.12)}
.aib-toast__undo:focus-visible{outline:2px solid #fff;outline-offset:-2px}
@keyframes aib-toast{from{opacity:0;transform:translateY(${space(1)})}to{opacity:1;transform:none}}

/* The detail */
.aib-detail{display:none;padding:${space(2)} ${space(2)} ${space(5)};min-width:0}
.aib-detail__in{max-width:760px;display:grid;gap:${space(2.5)};min-width:0}
.aib-back{display:inline-flex;align-items:center;gap:${space(0.5)};justify-self:start;min-height:40px;padding:0 ${space(1.25)} 0 ${space(0.75)};border:${HAIRLINE};border-radius:${RADIUS.pill};background:${CARD};font-size:14px;cursor:pointer}
.aib-dhead{display:grid;gap:${space(0.75)};min-width:0}
.aib-dhead h2{margin:0;font-family:${FONT.display};font-weight:400;font-size:clamp(21px,1vw + 14px,26px);line-height:1.2;overflow-wrap:anywhere}
.aib-dhead__line{display:flex;flex-wrap:wrap;align-items:center;gap:${space(0.75)} ${space(1.25)};font-size:14px;color:${MUTED};min-width:0}
.aib-dhead__line strong{color:${INKC};font-weight:600;overflow-wrap:anywhere}
.aib-text{margin:0;padding:${space(2)};border-radius:${RADIUS.md};background:${CARD};border:${HAIRLINE};font-size:15px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
.aib-text--quiet{color:${MUTED}}
.aib-actions{display:flex;flex-wrap:wrap;gap:${space(1)}}
.aib-btn{display:inline-flex;align-items:center;justify-content:center;gap:${space(0.75)};min-height:40px;padding:0 ${space(2)};border-radius:${RADIUS.sm};border:${HAIRLINE};background:${CARD};font-size:14.5px;font-weight:600;text-decoration:none;cursor:pointer;transition:background ${FADE},border-color ${FADE}}
.aib-btn:hover{border-color:color-mix(in srgb, ${BRICK} 40%, ${RULE})}
.aib-btn--solid{background:${BRICK};border-color:${BRICK};color:#fff}
.aib-btn--solid:hover{background:${INK.brickDark};border-color:${INK.brickDark}}
.aib-btn--danger{color:${BRICK}}
.aib-btn[disabled]{opacity:.55;cursor:default}
.aib-btn svg{width:20px;height:20px}
.aib-link{color:${BRICK};font-weight:600;text-decoration:underline;text-underline-offset:3px;background:none;border:0;padding:0;cursor:pointer;font-size:14.5px}
.aib-fields{display:grid;gap:${space(2)};grid-template-columns:minmax(0,1fr);padding:${space(2)};border-radius:${RADIUS.md};background:${CARD};border:${HAIRLINE}}
.aib-field{display:grid;gap:${space(0.75)};min-width:0}
.aib-label{font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.aib-seg{display:flex;flex-wrap:wrap;gap:${space(0.5)}}
.aib-seg button{min-height:38px;padding:0 ${space(1.5)};border-radius:${RADIUS.pill};border:${HAIRLINE};background:${CARD};font-size:14px;cursor:pointer}
.aib-seg button[aria-pressed="true"]{background:${BRICK};border-color:${BRICK};color:#fff;font-weight:600}
.aib-select,.aib-input,.aib-area{width:100%;min-height:40px;padding:${space(1)} ${space(1.25)};border-radius:${RADIUS.sm};border:1px solid color-mix(in srgb, ${INKC} 22%, ${RULE});background:#fff;font-size:15px}
.aib-area{min-height:96px;resize:vertical;line-height:1.5}
.aib-hint{margin:0;font-size:13px;line-height:1.5;color:${MUTED}}
.aib-saved{font-size:13px;color:${MUTED}}
.aib-error{margin:0;padding:${space(1)} ${space(1.5)};border-radius:${RADIUS.sm};background:color-mix(in srgb, ${BRICK} 9%, #fff);color:${INKC};font-size:14px}
.aib-keys{margin:0;font-size:12.5px;color:${MUTED}}
.aib-key{white-space:nowrap}
.aib-keys{text-wrap:balance}
.aib-keys kbd{display:inline-block;min-width:20px;padding:0 5px;border:${HAIRLINE};border-bottom-width:2px;border-radius:4px;background:${CARD};font:inherit;font-size:12px;text-align:center}
.aib-events{display:grid;gap:${space(0.75)};padding:${space(1.5)} ${space(2)};border-bottom:${HAIRLINE};font-size:13.5px}
.aib-events ul{list-style:none;margin:0;padding:0;display:grid;gap:${space(0.5)}}
.aib-events li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:${space(0.5)} ${space(1)}}

/* Contacts: filters, chips, timeline */
.aib-search{padding:${space(1.5)} ${space(2)};border-bottom:${HAIRLINE};display:grid;gap:${space(1)}}
.aib-chips{display:flex;flex-wrap:wrap;gap:${space(0.5)}}
.aib-chip{display:inline-flex;align-items:center;gap:${space(0.5)};min-height:32px;padding:0 ${space(1.25)};border-radius:${RADIUS.pill};border:${HAIRLINE};background:${CARD};font-size:13.5px;cursor:pointer}
.aib-chip[aria-pressed="true"]{background:color-mix(in srgb, ${BRICK} 12%, ${CARD});border-color:color-mix(in srgb, ${BRICK} 50%, ${RULE});font-weight:600}
.aib-timeline{list-style:none;margin:0;padding:0;display:grid;gap:0;border-left:2px solid ${RULE};margin-left:${space(0.75)}}
.aib-timeline li{position:relative;padding:0 0 ${space(2)} ${space(2)};min-width:0}
.aib-timeline li::before{content:"";position:absolute;left:-6px;top:6px;width:10px;height:10px;border-radius:50%;background:${CARD};border:2px solid ${BRICK}}
.aib-timeline__title{font-weight:600;font-size:14.5px;overflow-wrap:anywhere}
.aib-timeline__when{font-size:12.5px;color:${MUTED}}
.aib-timeline__detail{margin:${space(0.25)} 0 0;font-size:14px;line-height:1.5;color:${INKC};overflow-wrap:anywhere}
.aib-access{margin:0;padding:${space(1)} ${space(2)};font-size:13px;color:${MUTED};border-bottom:${HAIRLINE};background:color-mix(in srgb, ${SOFT} 50%, transparent)}

/* The confirm dialog */
.aib-dialog{position:fixed;inset:0;margin:auto;height:fit-content;max-height:calc(100vh - 32px);overflow-y:auto;border:0;border-radius:${RADIUS.md};padding:0;max-width:min(460px,calc(100vw - 32px));width:100%;box-shadow:0 20px 50px rgba(0,0,0,.25)}
.aib-dialog::backdrop{background:rgba(30,20,15,.45)}
.aib-dialog__in{display:grid;gap:${space(2)};padding:${space(3)};font-family:${FONT.body};color:${INKC}}
.aib-dialog h2{margin:0;font-family:${FONT.display};font-weight:400;font-size:22px}
.aib-dialog p{margin:0;font-size:15px;line-height:1.55}

/* The sliding pill (ui/delight.tsx) draws the pressed chip's tint and edge, so the chip's
   own pressed background steps aside where a group carries data-pill. */
.aib-views,.aib-chips{position:relative}
.aib-views[data-pill] .aib-view[aria-pressed="true"],.aib-chips[data-pill] .aib-chip[aria-pressed="true"]{background:${CARD};border-color:${RULE}}
/* An item or card opening beside the list slides in a little. */
.aib-detail__in{animation:aib-in ${MOTION.slide} ${MOTION.easeOut} both}
@keyframes aib-in{from{opacity:0;transform:translateX(${space(1.25)})}to{opacity:1;transform:none}}

/* Narrow: one column. The detail replaces the list when something is open. */
.aib[data-open] .aib-listpane{display:none}
.aib[data-open] .aib-detail{display:block}
.aib[data-open] .aib-views{display:none}

/* Wide: three panes (Inbox) or two (Contacts). */
@container (min-width: 900px){
  .aib-body{grid-template-columns:200px minmax(300px,380px) minmax(0,1fr)}
  .aib-body--two{grid-template-columns:minmax(300px,400px) minmax(0,1fr)}
  .aib-views{display:grid;align-content:start;gap:${space(0.5)};padding:${space(2)} ${space(1.5)};border-bottom:0;border-right:${HAIRLINE}}
  .aib-views__group{display:grid;gap:${space(0.5)};margin-bottom:${space(1.5)}}
  .aib-views__title{display:block;margin:0 0 ${space(0.25)} ${space(1)};font-size:11.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
  .aib-view{border-radius:${RADIUS.sm};border-color:transparent;background:transparent}
  .aib-view{border-radius:${RADIUS.pill}}
  .aib-view[aria-pressed="true"]{background:${CARD};border-color:${RULE}}
  .aib-views[data-pill] .aib-view[aria-pressed="true"]{background:transparent;border-color:transparent}
  .aib-listpane{border-right:${HAIRLINE}}
  .aib[data-open] .aib-listpane,.aib[data-open] .aib-views{display:block}
  .aib[data-open] .aib-views{display:grid}
  .aib-detail{display:block;padding:${space(3)} ${space(4)} ${space(6)}}
  .aib-back{display:none}
  .aib-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
  .aib-field--wide{grid-column:1 / -1}
  .aib-head{padding:${space(3)} ${space(4)} ${space(2)}}
}
@media (prefers-reduced-motion:reduce){.aib *{transition:none !important}.aib-detail__in,.aib-toast{animation:none}}
`;
