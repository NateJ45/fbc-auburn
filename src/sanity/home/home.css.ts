// Foundation, edit with care
// =============================================================================
// Studio Home's CSS (AuburnHome.tsx), drawn once in a <style> tag
// =============================================================================
// Every class starts .ahm (Auburn home) so nothing leaks. Colours and fonts
// come from brand/brand.config.json: the cream ground, white cards with a hair
// border, ink and muted ink, the brick for actions and the one alert edge,
// Young Serif for titles. Quiet on purpose: no stripes, no icon tiles, no
// shadows to speak of; a card earns colour only when it needs attention.
//
// Layout follows the pane, not the window (container queries on .ahm):
//   under 760px    one column: greeting, tiles (2 by 2), Needs you, Your website,
//                  Coming up, Recent edits, stats
//   760 to 1439px  two columns: Your website and stats | Needs you, Coming up,
//                  Recent edits
//   1440px and up  three columns: Your website and stats | Needs you |
//                  Coming up and Recent edits, at most 2200px wide, centred
// =============================================================================

import brand from '../../../brand/brand.config.json';

const theme = brand.palette.theme;
const light = brand.palette.light;
const BODY = brand.studio.fonts.body;
const DISPLAY = brand.studio.fonts.display;

const INK = light['--foreground'];
const MUTED = light['--muted-foreground'];
const RULE = light['--border'];
const SOFT = light['--muted'];
const BRICK = theme['--color-primary'];
const BRICK_DARK = theme['--color-primary-dark'];
const CREAM = light['--background'];

export const HOME_CSS = `
.ahm-scroll{height:100%;overflow-y:auto;background:${CREAM}}
.ahm{container-type:inline-size;font-family:${BODY};color:${INK}}
.ahm__in{max-width:2200px;margin:0 auto;padding:28px 32px 36px;display:grid;gap:22px}
.ahm *{box-sizing:border-box}

/* ---------- Greeting ---------- */
.ahm-greet{display:grid;gap:4px}
.ahm-greet__hello{margin:0;font-family:${DISPLAY};font-weight:400;font-size:clamp(26px,1.2vw + 16px,34px);line-height:1.12;color:${INK}}
.ahm-greet__date{margin:0;font-size:14.5px;color:${MUTED};display:flex;flex-wrap:wrap;gap:4px 8px}
.ahm-greet__sep{color:${RULE}}

/* ---------- Quick actions ---------- */
.ahm-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ahm-tile{position:relative;display:flex;align-items:flex-start;gap:12px;min-height:84px;padding:14px 16px;border-radius:12px;background:#fff;border:1px solid ${RULE};color:${INK};text-decoration:none;transition:border-color .15s ease,box-shadow .15s ease}
a.ahm-tile:hover{border-color:${BRICK};box-shadow:0 1px 0 ${BRICK}}
a.ahm-tile:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.ahm-tile__icon{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:${SOFT};color:${BRICK};font-size:22px}
.ahm-tile__icon svg{width:22px;height:22px}
.ahm-tile__words{display:grid;gap:3px;min-width:0;flex:1 1 auto}
.ahm-tile__title{font-family:${DISPLAY};font-size:17px;line-height:1.2}
.ahm-tile__lead{font-size:13.5px;line-height:1.4;color:${MUTED}}
.ahm-tile__go{flex:none;align-self:center;font-size:20px;color:${MUTED};transition:transform .15s ease,color .15s ease}
a.ahm-tile:hover .ahm-tile__go{color:${BRICK};transform:translateX(2px)}
.ahm-tile--split{flex-wrap:wrap}
.ahm-tile__pair{display:flex;gap:8px;flex-wrap:wrap;width:100%;padding-left:48px}
.ahm-chip{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0 12px;border-radius:999px;border:1px solid ${RULE};background:${CREAM};color:${INK};font-size:14px;font-weight:600;text-decoration:none}
.ahm-chip svg{width:18px;height:18px;color:${BRICK}}
.ahm-chip:hover{border-color:${BRICK};color:${BRICK}}
.ahm-chip:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}

/* ---------- Columns ---------- */
.ahm-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}
.ahm-col{display:contents}
.ahm-needs{order:1}.ahm-site{order:2}.ahm-coming{order:3}.ahm-recent{order:4}.ahm-stats{order:5}

/* ---------- Cards ---------- */
.ahm-card{position:relative;display:grid;gap:14px;align-content:start;padding:18px 20px 20px;border-radius:14px;background:#fff;border:1px solid ${RULE};min-width:0}
.ahm-card--alert{border-color:color-mix(in srgb, ${BRICK} 45%, ${RULE});box-shadow:inset 0 3px 0 ${BRICK}}
.ahm-card__head{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;min-width:0}
.ahm-card__title{margin:0;flex:1 1 auto;display:flex;align-items:center;gap:8px;font-family:${DISPLAY};font-weight:400;font-size:20px;line-height:1.2;color:${INK}}
.ahm-card__alert{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:${BRICK};color:#fff;font-size:18px}
.ahm-card__note{font-size:13.5px;color:${MUTED}}
.ahm-card--alert .ahm-card__note{color:${BRICK_DARK};font-weight:650}
.ahm-card__link{font-size:14px}
.ahm-link{background:none;border:0;padding:0;font:inherit;color:${BRICK};text-decoration:underline;text-decoration-color:color-mix(in srgb, ${BRICK} 35%, transparent);text-underline-offset:3px;cursor:pointer}
.ahm-link:hover{text-decoration-color:${BRICK}}
.ahm-link:focus-visible{outline:2px solid ${BRICK};outline-offset:2px;border-radius:3px}
.ahm-calm{margin:0;font-size:14.5px;line-height:1.55;color:${MUTED}}
.ahm-calm--small{font-size:13px}

/* Buttons */
.ahm-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 16px;border-radius:10px;border:1px solid ${RULE};background:#fff;color:${INK};font:inherit;font-size:14.5px;font-weight:600;text-decoration:none;white-space:nowrap;cursor:pointer}
.ahm-btn:hover{border-color:${BRICK};color:${BRICK}}
.ahm-btn:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.ahm-btn:disabled{opacity:.6;cursor:default}
.ahm-btn svg{width:18px;height:18px}
.ahm-btn--solid{background:${BRICK};border-color:${BRICK};color:#fff}
.ahm-btn--solid:hover{background:${BRICK_DARK};border-color:${BRICK_DARK};color:#fff}
.ahm-btn--small{min-height:34px;padding:0 12px;font-size:13.5px;flex:none}

/* Skeleton: grey bars at the height the content takes. */
.ahm-skel{display:grid;gap:12px;padding:4px 0}
.ahm-skel__line{display:block;height:14px;border-radius:7px;background:${SOFT}}
.ahm-skel__line:nth-child(2n){width:82%}
.ahm-skel__line:nth-child(3n){width:64%}
.ahm-skel__line--inline{display:inline-block;width:150px;vertical-align:middle}
.ahm-needs .ahm-skel{gap:26px;padding:12px 0}

/* ---------- Rows (Needs you, launch list, Coming up, Recent edits) ---------- */
.ahm-list{list-style:none;margin:0;padding:0;display:grid}
.ahm-row{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 0;border-top:1px solid ${RULE};min-width:0}
.ahm-row:first-child{border-top:0;padding-top:0}
.ahm-list--tight .ahm-row{min-height:46px}
.ahm-row__words{flex:1 1 auto;display:grid;gap:2px;min-width:0}
.ahm-row__title{font-size:15px;font-weight:600;color:${INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:none}
a.ahm-row__hit:hover{color:${BRICK};text-decoration:underline;text-underline-offset:3px}
a.ahm-row__hit:focus-visible{outline:2px solid ${BRICK};outline-offset:2px;border-radius:3px}
.ahm-row__meta{font-size:13.5px;line-height:1.4;color:${MUTED};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ahm-row__icon{flex:none;width:32px;height:32px;border-radius:8px;display:grid;place-items:center;background:${SOFT};color:${MUTED};font-size:20px}
.ahm-row__icon svg{width:20px;height:20px}
.ahm-row--need{align-items:center}
.ahm-showall{justify-self:start;margin-top:2px;background:none;border:0;padding:6px 0;font:inherit;font-size:14px;font-weight:600;color:${BRICK};cursor:pointer}
.ahm-showall:hover{text-decoration:underline;text-underline-offset:3px}
.ahm-showall:focus-visible{outline:2px solid ${BRICK};outline-offset:2px;border-radius:3px}
.ahm-clear{display:flex;gap:12px;align-items:flex-start;padding:4px 0}
.ahm-clear__icon{flex:none;font-size:28px;color:#1d5b34;display:grid}
.ahm-clear__title{margin:0 0 2px;font-weight:650;font-size:15.5px}
.ahm-date{flex:none;width:42px;height:44px;border-radius:9px;border:1px solid ${RULE};display:grid;place-items:center;align-content:center;line-height:1;background:${CREAM}}
.ahm-date__mon{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRICK}}
.ahm-date__day{font-family:${DISPLAY};font-size:18px;color:${INK};margin-top:2px}

/* ---------- Your website ---------- */
.ahm-live{display:inline-flex;align-items:center;gap:7px;height:24px;padding:0 10px;border-radius:999px;font-size:13px;font-weight:650;border:1px solid}
.ahm-live__dot{width:8px;height:8px;border-radius:50%;background:currentColor}
.ahm-live--live{color:#1d5b34;background:#e3f1e7;border-color:#bcdcc6}
.ahm-live--live .ahm-live__dot{box-shadow:0 0 0 3px color-mix(in srgb, #1d5b34 18%, transparent)}
.ahm-live--busy{color:#7a4a05;background:#fbefd6;border-color:#efd39a}
.ahm-live--slow{color:#7a4a05;background:#fbefd6;border-color:#efd39a}
.ahm-live--fail{color:#fff;background:${BRICK};border-color:${BRICK}}
.ahm-live--wait{width:64px;background:${SOFT};border-color:${SOFT}}
.ahm-shot{position:relative;display:block;aspect-ratio:16 / 10;border-radius:10px;overflow:hidden;border:1px solid ${RULE};background:${SOFT}}
.ahm-shot:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.ahm-shot__frame{position:absolute;top:0;left:0;max-width:none;max-height:none;border:0;transform-origin:0 0;pointer-events:none;background:#fff;transition:opacity .25s ease}
.ahm-shot__skel{position:absolute;inset:0;background:linear-gradient(${SOFT} 0 18%, ${CREAM} 18% 60%, ${SOFT} 60%)}
.ahm-shot:hover{border-color:${BRICK}}
.ahm-site__row{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap}
.ahm-site__when{margin:0;font-size:14.5px;color:${MUTED}}
.ahm-site__problem{display:grid;gap:10px;justify-items:start;padding:12px 14px;border-radius:10px;background:color-mix(in srgb, ${BRICK} 7%, #fff)}
.ahm-site__problem p{margin:0;font-size:14.5px;line-height:1.5}
.ahm-launch{display:grid;gap:8px;padding-top:14px;border-top:1px solid ${RULE}}
.ahm-launch__top{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.ahm-launch__label{font-weight:650;font-size:15px}
.ahm-launch__count{font-size:13.5px;color:${MUTED};font-variant-numeric:tabular-nums;min-width:80px;text-align:right}
.ahm-bar{height:8px;border-radius:4px;background:${SOFT};overflow:hidden}
.ahm-bar__fill{display:block;height:100%;border-radius:4px;background:${BRICK};transition:width .4s ease}
.ahm-more summary{display:inline-flex;align-items:center;gap:6px;min-height:36px;font-size:14px;font-weight:600;color:${BRICK};cursor:pointer;list-style:none}
.ahm-more summary::-webkit-details-marker{display:none}
.ahm-more summary svg{width:18px;height:18px;transition:transform .15s ease}
.ahm-more[open] summary svg{transform:rotate(180deg)}
.ahm-more summary:focus-visible{outline:2px solid ${BRICK};outline-offset:2px;border-radius:4px}
.ahm-more .ahm-list{margin-top:4px}

/* ---------- Stats strip ---------- */
.ahm-stats{padding:14px 20px;border-radius:14px;background:#fff;border:1px solid ${RULE}}
.ahm-stats__off{margin:0;font-size:14px;line-height:1.5;color:${MUTED}}
.ahm-stats__row{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px 20px;align-items:end}
.ahm-stat{display:grid;gap:2px;min-width:0}
.ahm-stat__label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${MUTED}}
.ahm-stat__value{font-family:${DISPLAY};font-size:24px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ahm-stat__sub{display:flex;flex-wrap:wrap;gap:0 6px;font-size:12.5px;color:${MUTED}}
.ahm-delta{font-weight:700}
.ahm-delta--up{color:#1d5b34}
.ahm-delta--down{color:${BRICK}}
.ahm-stats__more{font-size:14px;justify-self:start;align-self:center}

/* ---------- Foot ---------- */
.ahm-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;padding-top:6px;font-size:14px;color:${MUTED}}

/* ---------- Layouts ---------- */
@container (max-width:759px){
  .ahm__in{padding:20px 16px 28px;gap:18px}
  /* Phone: the four quick actions as a short list of rows, easy to hit with a thumb. */
  .ahm-tiles{grid-template-columns:minmax(0,1fr);gap:8px}
  .ahm-tile{min-height:60px;padding:10px 12px;align-items:center}
  .ahm-tile__lead{display:none}
  .ahm-tile__title{font-size:16.5px}
  .ahm-tile--split{flex-wrap:nowrap}
  .ahm-tile__pair{width:auto;padding-left:0;flex-wrap:nowrap;margin-left:auto}
  .ahm-chip{min-height:40px;padding:0 13px}
  .ahm-btn--small{min-height:40px}
  .ahm-card{padding:16px}
  /* A need: the pill and its button on one line, the words full width under them. */
  .ahm-row--need{display:grid;grid-template-columns:auto 1fr auto;grid-template-areas:"pill . btn" "words words words";gap:6px 10px;align-items:center}
  .ahm-row--need > :first-child{grid-area:pill}
  .ahm-row--need .ahm-row__words{grid-area:words}
  .ahm-row--need .ahm-btn{grid-area:btn}
  .ahm-row__title{white-space:normal}
  .ahm-site__row .ahm-btn--solid{width:100%}
}
@container (max-width:419px){
  .ahm-chip svg{display:none}
}
@container (max-width:359px){
  .ahm-tile__icon{display:none}
}
@container (min-width:760px){
  .ahm-tiles{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
  .ahm-cols{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
  .ahm-col{display:grid;gap:18px;align-content:start;min-width:0}
  .ahm-col--bc{gap:18px}
}
/* Medium panes (a laptop with the sidebar open): four tiles stay in one row, so they drop
   the second line and the arrow, and the Page and Event chips sit under the title. */
@container (min-width:760px) and (max-width:1099px){
  .ahm-tiles{grid-template-columns:repeat(4,minmax(0,1fr))}
  .ahm-tile{min-height:0;align-items:center}
  .ahm-tile__lead,.ahm-tile__go{display:none}
  .ahm-tile__pair{padding-left:0}
  .ahm-chip{min-height:30px;padding:0 10px;font-size:13.5px}
  .ahm-chip svg{display:none}
}
@container (min-width:1440px){
  .ahm-cols{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,.9fr)}
  .ahm-col--bc{display:contents}
}
@media (prefers-reduced-motion:reduce){
  .ahm-tile,.ahm-tile__go,.ahm-shot__frame,.ahm-bar__fill,.ahm-more summary svg{transition:none}
}
`;
