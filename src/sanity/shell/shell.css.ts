// Foundation, edit with care
// =============================================================================
// The Studio frame's CSS (AuburnShell.tsx), drawn once in a <style> tag
// =============================================================================
// Everything is scoped to [data-auburn-shell] so nothing leaks into the site or
// into another workspace. The rail's colours come from Sanity UI's own chrome
// theme (the brick), so the rail rules here are layout only.
//
// Wide screens only ([data-wide], the rail showing):
//   - The kit's "Website up to date" strip under the top bar is drawn in the
//     light paper, so the bar and the strip read as one light band (it sits in
//     the brick chrome theme otherwise). Colours are the brand's own light
//     tokens from brand.config.json, never typed here.
//   - Home, in the Crestview grammar: a calmer welcome banner (smaller title and
//     mark) and the ways in as compact "Go to" tiles. These restyle the kit's
//     dashboard classes (src/sanity/kit/, a starter copy) WITHOUT editing that
//     copy. A phone keeps Home exactly as it was.
// =============================================================================

import brand from '../../../brand/brand.config.json';

const light = brand.palette.light;
const W = '[data-auburn-shell][data-wide]';

export const SHELL_CSS = `
[data-auburn-shell]{display:flex;height:100%;min-height:0;width:100%}
[data-auburn-shell] > .auburn-shell__main{flex:1 1 auto;min-width:0;height:100%;display:flex;flex-direction:column}
[data-auburn-shell] > .auburn-shell__main > *{flex:1 1 auto;min-height:0}
.auburn-shell__rail{box-shadow:inset -1px 0 0 rgb(0 0 0 / .18)}
.auburn-shell__scroll{scrollbar-width:thin;scrollbar-color:rgb(255 255 255 / .28) transparent}
.auburn-shell__brand{display:block;text-decoration:none;color:inherit;border-radius:6px}
.auburn-shell__brand:focus-visible{outline:2px solid currentColor;outline-offset:4px}
.auburn-shell__link,.auburn-shell__sub{text-decoration:none}
.auburn-shell__sub{position:relative}
.auburn-shell__sub::before{content:"";position:absolute;left:22px;top:5px;bottom:5px;width:1px;background:currentColor;opacity:.22}
.auburn-shell__sub[aria-current="page"]::before{width:2px;opacity:.9}

${W} [data-tour="navbar-status"]{
  --card-bg-color:${light['--background']};
  --card-fg-color:${light['--foreground']};
  --card-muted-fg-color:${light['--muted-foreground']};
  --card-border-color:${light['--border']};
  background-color:${light['--background']}!important;
  color:${light['--foreground']};
  border-color:${light['--border']}!important;
}

${W} .ncs-hb [data-hb-part="body"]{padding:28px 32px 20px}
${W} .ncs-hb [data-hb-part="title"]{font-size:clamp(28px,1.4vw + 14px,40px)!important;line-height:1.1!important}
${W} .ncs-hb__mark{width:88px!important;height:88px!important}
${W} .ncs-hb__who{gap:24px}

${W} nav[aria-label="Ways in"]{grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))!important;gap:12px!important}
${W} nav[aria-label="Ways in"] .ui-tile__in{grid-template-columns:40px minmax(0,1fr);gap:12px;padding:14px 16px 16px;min-height:0}
${W} nav[aria-label="Ways in"] .ui-tile__title{font-size:18px}
${W} nav[aria-label="Ways in"] .ui-tile__lead{font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
`;
