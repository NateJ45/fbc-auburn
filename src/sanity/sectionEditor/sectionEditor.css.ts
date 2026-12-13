// Foundation, edit with care
// =============================================================================
// The section editor's CSS (./index.ts draws it once in a <style> tag)
// =============================================================================
// Scoped to the classes this folder draws (.ase-*) and to Sanity dialogs and
// forms that contain one ([data-section-editor], [data-ase-form]), so nothing
// leaks into the site, the shell or another form. Colours and fonts come from
// brand/brand.config.json, never typed here.
//
//   1. The header (SectionHeader.tsx).
//   2. The tab bar (GroupTabs.tsx), and Sanity's own group chips hidden for the
//      forms that draw the bar.
//   3. Picture cards (PictureChoiceInput.tsx).
//   4. The wide dialog: full screen on a phone.
//   5. Quieter fields: the "..." and comment buttons show on hover or focus.
//   6. Photo fields: a compact preview with the description beside it.
// =============================================================================

import brand from '../../../brand/brand.config.json';

const L = brand.palette.light;
const T = brand.palette.theme;
const BODY = brand.studio.fonts.body;
const DISPLAY = brand.studio.fonts.display;

const INK = L['--foreground'];
const MUTED = L['--muted-foreground'];
const BORDER = L['--border'];
const PAPER = L['--background'];
const SOFT = L['--muted'];
const CARD = L['--card'];
const BRICK = T['--color-primary'];
const BRICK_DARK = T['--color-primary-dark'];
const WARN_BG = L['--warning'];
const WARN_INK = L['--warning-foreground'];

/** A Sanity dialog that holds the section editor. */
const DIALOG = '[data-ui="Dialog"]:has([data-section-editor])';
/** The same dialog once it has been measured and lifted out of its pane. */
const WIDE = '[data-ui="Dialog"][data-ase-wide]';
/** The small card beside a field's title that holds its "..." menu and comment button. */
const ACTIONS_IN = '[data-ui="Card"]:has(> [data-ui="FieldActionsFlex"]) > *';
const ACTIONS = `${DIALOG} ${ACTIONS_IN}`;
/** The page behind the dialog, dimmed with the brand's ink. */
const BACKDROP = `color-mix(in srgb, ${L['--foreground']} 36%, transparent)`;

export const SECTION_EDITOR_CSS = `
/* ---------- 1. The header ---------- */
.ase-head{
  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;
  margin:0 0 14px;padding:12px;border:1px solid ${BORDER};border-radius:12px;background:${PAPER};
  font-family:${BODY};color:${INK};
}
.ase-head__thumb{
  display:block;width:112px;aspect-ratio:16/10;border-radius:8px;overflow:hidden;flex:none;
  background:${SOFT};box-shadow:inset 0 0 0 1px ${BORDER};
}
.ase-head__thumb img{display:block;width:100%;height:100%;object-fit:cover;object-position:top center}
.ase-head__icon{display:grid;place-items:center;width:100%;height:100%;font-size:28px;color:${MUTED}}
.ase-head__words{min-width:0;display:grid;gap:4px}
.ase-head__name{
  margin:0;font-family:${DISPLAY};font-size:19px;line-height:1.2;color:${INK};
  overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
}
.ase-head__meta{margin:0;display:flex;flex-wrap:wrap;gap:6px;font-size:13px;line-height:1.35;color:${MUTED}}
.ase-head__dot{opacity:.6}
.ase-head__actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.ase-head__link{
  display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:999px;
  border:1px solid ${BORDER};background:${CARD};color:${BRICK};font:600 13.5px/1 ${BODY};
  text-decoration:none;cursor:pointer;white-space:nowrap;
}
.ase-head__link svg{font-size:18px}
.ase-head__link:hover{border-color:${BRICK};background:${CARD}}
.ase-head__link:focus-visible,.ase-head__step:focus-visible{outline:2px solid ${BRICK};outline-offset:2px}
.ase-head__steps{display:inline-flex;border:1px solid ${BORDER};border-radius:999px;background:${CARD};overflow:hidden}
.ase-head__step{
  display:grid;place-items:center;width:40px;height:36px;border:0;background:transparent;color:${INK};
  font-size:19px;cursor:pointer;
}
.ase-head__step + .ase-head__step{border-left:1px solid ${BORDER}}
.ase-head__step:hover:not(:disabled){background:${SOFT}}
.ase-head__step:disabled{color:${BORDER};cursor:default}
@media (max-width:640px){
  .ase-head{grid-template-columns:auto minmax(0,1fr);gap:10px 12px;padding:10px}
  .ase-head__thumb{width:72px}
  .ase-head__name{font-size:17px}
  .ase-head__actions{grid-column:1 / -1;justify-content:space-between}
}

/* ---------- 2. The tab bar ---------- */
.ase-tabs{
  margin:0 0 18px;border-bottom:1px solid ${BORDER};
  /* Scroll sideways on a narrow screen instead of wrapping; fade the edge that has more. */
  overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;
}
.ase-tabs::-webkit-scrollbar{display:none}
.ase-tabs__list{display:flex;gap:2px;min-width:max-content;font-family:${BODY}}
.ase-tab{
  position:relative;display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 14px;
  border:0;background:transparent;color:${MUTED};font:600 14px/1 ${BODY};cursor:pointer;white-space:nowrap;
  border-radius:8px 8px 0 0;
}
.ase-tab:hover{color:${INK};background:${SOFT}}
.ase-tab[data-selected]{color:${INK}}
.ase-tab[data-selected]::after{
  content:"";position:absolute;left:10px;right:10px;bottom:-1px;height:3px;border-radius:3px 3px 0 0;background:${BRICK};
}
.ase-tab:focus-visible{outline:2px solid ${BRICK};outline-offset:-2px}
.ase-tab__count{
  display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;
  font-size:12px;font-weight:700;line-height:1;
}
.ase-tab__count[data-tone="error"]{background:${BRICK_DARK};color:#fff}
.ase-tab__count[data-tone="warning"]{background:${WARN_BG};color:${WARN_INK}}
/* Sanity's own chips, for the form that draws the bar (not a nested object further down). */
.ase-form[data-ase-tabs-own] [data-testid="field-groups"]:not(.ase-form[data-ase-tabs-own] fieldset [data-testid="field-groups"]){display:none}

/* ---------- 3. Picture cards ---------- */
.ase-choices{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.ase-choices[data-count="2"]{grid-template-columns:repeat(2,minmax(0,220px))}
.ase-choice{
  position:relative;display:grid;gap:8px;padding:8px 8px 10px;border:1px solid ${BORDER};border-radius:10px;
  background:${CARD};color:${INK};cursor:pointer;font-family:${BODY};
  transition:border-color .12s ease, box-shadow .12s ease;
}
.ase-choice:hover{border-color:${MUTED}}
.ase-choice[data-selected]{border-color:${BRICK};box-shadow:inset 0 0 0 1px ${BRICK}}
.ase-choice[data-readonly]{cursor:default;opacity:.75}
.ase-choice:has(.ase-choice__radio:focus-visible){outline:2px solid ${BRICK};outline-offset:2px}
.ase-choice__radio{position:absolute;opacity:0;width:1px;height:1px;margin:0;pointer-events:none}
.ase-choice__pic{display:block;aspect-ratio:120/76;border-radius:6px;overflow:hidden;background:${PAPER}}
.ase-choice__pic svg{display:block}
.ase-choice__words{display:grid;gap:3px;padding:0 2px}
.ase-choice__name{font-size:14px;font-weight:600;line-height:1.3}
.ase-choice__hint{font-size:12.5px;line-height:1.35;color:${MUTED}}
.ase-choice__tick{
  position:absolute;top:12px;right:12px;display:none;place-items:center;width:22px;height:22px;border-radius:50%;
  background:${BRICK};color:#fff;box-shadow:0 0 0 2px ${CARD};
}
.ase-choice[data-selected] .ase-choice__tick{display:grid}
@media (max-width:420px){
  .ase-choices,.ase-choices[data-count="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}
}

/* ---------- 4. The wide dialog ----------
   Lifted out of the document pane to cover the whole editing area (SectionHeader's
   useWideDialog measures it), with the page dimmed behind. Above the pane's sticky
   header (z 15201) and its resize handles (z 25001), still below the Studio's own top bar. Full screen on a phone. */
${WIDE}{
  position:fixed !important;top:var(--ase-top) !important;left:var(--ase-left) !important;
  right:auto !important;bottom:auto !important;width:var(--ase-width) !important;height:var(--ase-height) !important;
  z-index:30000 !important;padding:20px !important;background:${BACKDROP};
}
${WIDE} [data-ui="DialogCard"]{height:100% !important;max-height:100% !important}
@media (max-width:640px){
  ${WIDE},${DIALOG}{padding:0 !important}
  ${DIALOG} [data-ui="DialogCard"]{
    width:100% !important;max-width:none !important;height:100% !important;max-height:none !important;
    border-radius:0 !important;
  }
}

/* ---------- 5. Quieter fields inside the section editor ----------
   A field's "..." menu and comment button (the two children of the small card at the
   right of its title) show while the pointer is over the field or something in it has
   focus (a tap on a phone), not all the time. An open menu stays showing. */
${ACTIONS}{opacity:0;transition:opacity .12s ease}
${DIALOG} [data-testid^="field-"]:hover ${ACTIONS_IN},
${DIALOG} [data-testid^="field-"]:focus-within ${ACTIONS_IN},
${ACTIONS}:focus-within,
${ACTIONS}:has([aria-expanded="true"]){opacity:1}

/* ---------- 6. Pictures: a compact preview with its description beside it ----------
   A photo field in the section editor shows a smaller preview, and on a wide screen
   the description sits to its right instead of far below a full-width picture. */
${DIALOG} [data-testid="image-input"] img[data-testid="hotspot-image-input"]{max-height:220px;object-fit:contain}
@media (min-width:900px){
  ${DIALOG} [data-testid="image-input"]{
    display:grid !important;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:20px;align-items:start;
  }
}
`;
