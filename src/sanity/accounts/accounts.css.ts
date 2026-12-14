// Safe to edit by hand
// =============================================================================
// Church accounts: the tool's CSS (AccountsTool.tsx), drawn once in a <style> tag
// =============================================================================
// Every class starts .aca (Auburn accounts). The shared surface system (cards, empty
// states, skeletons, the 8px scale) comes from src/sanity/ui/surface.ts. The rows follow
// the pane, not the window (container queries on .aca): a six-column row from 760px,
// a stacked card row under it. Nothing is wider than the pane at 320px.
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

export const ACCOUNTS_CSS = `${SURFACE_CSS}
.aca-scroll{height:100%;overflow-y:auto;background:${CREAM}}
.aca{container-type:inline-size;font-family:${FONT.body};color:${INKC}}
.aca *{box-sizing:border-box}
.aca__in{max-width:1100px;margin:0 auto;padding:${space(4)} ${space(4)} ${space(5)};display:grid;gap:${space(3)}}
.aca-head{display:grid;gap:${space(0.75)}}
.aca-head h1{margin:0;font-family:${FONT.display};font-weight:400;font-size:clamp(26px,1vw + 18px,32px);line-height:1.15}
.aca-head p{margin:0;max-width:62ch;font-size:15px;line-height:1.55;color:${MUTED}}
.aca-group{display:grid;gap:${space(1.25)}}
.aca-group__title{display:flex;align-items:baseline;gap:${space(1)};margin:0;font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.aca-group__count{font-variant-numeric:tabular-nums}
.aca-card{padding:0;gap:0;overflow:hidden}
.aca-list{list-style:none;margin:0;padding:0}
.aca-row{display:grid;grid-template-columns:44px minmax(0,1fr) 130px 118px 128px 84px;align-items:center;gap:${space(2)};padding:${space(2)} ${space(3)};border-top:${HAIRLINE};min-width:0}
.aca-row:first-child{border-top:0}
.aca-row__icon{display:grid;place-items:center;width:44px;height:44px;border-radius:${RADIUS.sm};background:${SOFT};color:${BRICK}}
.aca-row__icon svg{width:24px;height:24px}
.aca-row__words{display:grid;gap:2px;min-width:0}
.aca-row__name{font-size:15px;font-weight:650;line-height:1.3;overflow-wrap:anywhere}
.aca-row__does{font-size:13.5px;line-height:1.45;color:${MUTED}}
.aca-row__note{font-size:13px;line-height:1.45;font-weight:600;color:${INKC}}
.aca-row__note--attention{color:#7a4a05}
.aca-row__meta{display:contents}
.aca-row__cell{display:grid;gap:1px;min-width:0;font-size:13.5px;align-content:center}
.aca-row__label{font-size:11.5px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:${MUTED}}
.aca-row__renews--soon{color:#7a4a05;font-weight:650}
.aca-row__renews--overdue{color:#8e3519;font-weight:700}
.aca-row__status{min-width:0}
.aca-open{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 ${space(1.5)};border-radius:${RADIUS.sm};border:${HAIRLINE};background:#fff;color:${INKC};font:inherit;font-size:14px;font-weight:600;text-decoration:none;white-space:nowrap;transition:border-color ${FADE},background-color ${FADE}}
.aca-open:hover{border-color:color-mix(in srgb, ${BRICK} 55%, ${RULE});background:${CREAM}}
.aca-open:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.aca-open svg{width:16px;height:16px;color:${BRICK}}
/* Studio logins: avatar, words, a status pill, then Resend (or its confirmation line). */
.aca-login{display:grid;grid-template-columns:44px minmax(0,1fr) 140px minmax(0,230px);align-items:center;gap:${space(2)};padding:${space(2)} ${space(3)};border-top:${HAIRLINE};min-width:0}
.aca-login:first-child{border-top:0}
.aca-login__avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:color-mix(in srgb, ${BRICK} 10%, ${CARD});color:${BRICK};font-size:14px;font-weight:650}
.aca-login__you{font-weight:500;color:${MUTED}}
.aca-login__act,.aca-login__ask{display:grid;gap:${space(0.5)};justify-items:start;min-width:0;font-size:13px;line-height:1.45}
.aca-login__btns{display:flex;flex-wrap:wrap;gap:${space(1)}}
.aca-login__rest{color:${MUTED}}
.aca-open[disabled]{opacity:.55;cursor:default}
.aca-quiet{min-height:36px;padding:0 ${space(1)};border:0;background:transparent;font:inherit;font-size:14px;font-weight:600;color:${MUTED};cursor:pointer}
.aca-quiet:hover{color:${INKC}}
.aca-quiet:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.aca-foot{margin:0;font-size:13.5px;line-height:1.5;color:${MUTED};max-width:70ch}
.aca-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

/* Narrow pane: a stacked row. Icon, name and status on top; words, who and renewal under; Open full width. */
@container (max-width:759px){
  .aca__in{padding:${space(2)} ${space(2)} ${space(3)};gap:${space(2.5)}}
  .aca-row{grid-template-columns:44px minmax(0,1fr);grid-template-areas:"icon words" "icon status" "meta meta" "open open";gap:${space(1)} ${space(1.5)};padding:${space(2)}}
  .aca-row__icon{grid-area:icon;align-self:start}
  .aca-row__words{grid-area:words}
  .aca-row__status{grid-area:status}
  .aca-row__meta{display:grid;grid-area:meta;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:${space(1)} ${space(2)}}
  .aca-open{grid-area:open;min-height:44px;width:100%}
  .aca-login{grid-template-columns:44px minmax(0,1fr);grid-template-areas:"avatar words" "avatar status" "act act";gap:${space(1)} ${space(1.5)};padding:${space(2)}}
  .aca-login__avatar{grid-area:avatar;align-self:start}
  .aca-login > .aca-row__words{grid-area:words}
  .aca-login > .aca-row__status{grid-area:status}
  .aca-login > .aca-login__act,.aca-login > .aca-login__ask{grid-area:act;justify-items:stretch}
  .aca-login .aca-open,.aca-login .aca-quiet{min-height:44px}
}
@media (prefers-reduced-motion:reduce){.aca-open{transition:none}}
`;
