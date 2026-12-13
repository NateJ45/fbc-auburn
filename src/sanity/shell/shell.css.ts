// Foundation, edit with care
// =============================================================================
// The Studio frame's CSS (AuburnShell.tsx), drawn once in a <style> tag
// =============================================================================
// Everything is scoped to [data-auburn-shell] (or the .ash- classes the frame
// draws) so nothing leaks into the site or another workspace. Every colour and
// font comes from brand/brand.config.json, never typed here:
//
//   rail ground   palette.theme --color-accent (the deep brick-brown)
//   current item  palette.theme --color-primary (the brick), white words
//   words         palette.dark --foreground, at full and 70% strength
//   group titles  palette.dark --primary (the warm peach)
//   the top bar   palette.light (paper, ink, muted, border)
//
// Wide screens only ([data-wide], the rail showing):
//   - the kit's "Website up to date" strip is drawn in the light paper and at a
//     readable size, so the bar and the strip read as one light band;
//   - Home in the Crestview grammar: a calmer welcome banner and compact
//     "Go to" tiles (restyling the kit's classes WITHOUT editing that starter
//     copy). A phone keeps Home exactly as it was.
// =============================================================================

import brand from '../../../brand/brand.config.json';

const theme = brand.palette.theme;
const light = brand.palette.light;
const dark = brand.palette.dark;
const BODY = brand.studio.fonts.body;
const DISPLAY = brand.studio.fonts.display;
const W = '[data-auburn-shell][data-wide]';

export const SHELL_CSS = `
[data-auburn-shell]{display:flex;height:100%;min-height:0;width:100%}
[data-auburn-shell] > .auburn-shell__main{flex:1 1 auto;min-width:0;height:100%;display:flex;flex-direction:column}
[data-auburn-shell] > .auburn-shell__main > *{flex:1 1 auto;min-height:0}

/* ---------- The rail ---------- */
.ash-rail{
  --ash-ink:${dark['--foreground']};
  --ash-muted:color-mix(in srgb, ${dark['--foreground']} 70%, transparent);
  --ash-label:${dark['--primary']};
  --ash-hover:color-mix(in srgb, ${dark['--foreground']} 8%, transparent);
  --ash-current:${theme['--color-primary']};
  --ash-rule:color-mix(in srgb, ${dark['--foreground']} 12%, transparent);
  flex:none;width:264px;height:100%;display:flex;flex-direction:column;
  background:${theme['--color-accent']};color:var(--ash-ink);font-family:${BODY};
  border-right:1px solid ${theme['--color-accent-dark']};
}
.ash-brand{display:flex;align-items:center;gap:12px;padding:20px 18px 18px;text-decoration:none;color:inherit;border-bottom:1px solid var(--ash-rule)}
.ash-brand:focus-visible{outline:2px solid var(--ash-label);outline-offset:-4px;border-radius:10px}
.ash-brand__mark{flex:none;width:44px;height:44px;border-radius:50%;background:#fff;display:grid;place-items:center;overflow:hidden;box-shadow:0 0 0 2px color-mix(in srgb, ${dark['--primary']} 45%, transparent)}
.ash-brand__mark img{width:34px;height:34px;display:block}
.ash-brand__words{display:grid;gap:3px;min-width:0}
.ash-brand__name{font-family:${DISPLAY};font-size:18px;line-height:1.15;color:var(--ash-ink)}
.ash-brand__place{font-size:11.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ash-label)}

.ash-rail__scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 12px 12px;scrollbar-width:thin;scrollbar-color:var(--ash-rule) transparent}
.ash-rail__foot{flex:none;padding:10px 12px 16px;border-top:1px solid var(--ash-rule);display:grid;gap:12px}
/* This Sunday: the coming Sunday's gatherings from Church facts (Changed when not as usual). */
.ash-sunday{display:grid;gap:3px;margin:0 4px;padding:10px 12px 11px;border-radius:10px;background:var(--ash-hover);border:1px solid var(--ash-rule)}
.ash-sunday--changed{border-color:color-mix(in srgb, var(--ash-label) 60%, transparent)}
.ash-sunday__label{display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ash-label)}
.ash-sunday__flag{padding:1px 7px;border-radius:999px;background:var(--ash-label);color:${theme['--color-accent']};font-size:10.5px;letter-spacing:.06em}
.ash-sunday__date{font-size:15px;font-weight:600;color:var(--ash-ink)}
.ash-sunday__times{margin:2px 0 0;padding:0;list-style:none;display:grid;gap:1px;font-size:13.5px;color:var(--ash-muted)}
.ash-sunday__note{font-size:13px;line-height:1.35;color:var(--ash-muted)}
.ash-nav--drawer .ash-sunday{margin:14px 8px 0}

/* ---------- The list (rail and phone drawer) ---------- */
.ash-nav{display:grid;gap:18px;font-family:${BODY}}
.ash-group{display:grid;gap:2px}
.ash-group__title{padding:0 12px 6px;font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--ash-label)}
.ash-item{display:flex;align-items:center;gap:12px;min-height:42px;padding:0 12px;border-radius:9px;text-decoration:none;color:var(--ash-ink);font-size:15.5px;font-weight:500;line-height:1.25;transition:background-color .15s ease,color .15s ease}
.ash-item:hover{background:var(--ash-hover)}
.ash-item:focus-visible{outline:2px solid var(--ash-label);outline-offset:-2px}
.ash-item[aria-current="page"]{background:var(--ash-current);color:#fff;font-weight:600}
.ash-item__icon{flex:none;width:22px;height:22px;display:grid;place-items:center;font-size:22px;opacity:.92}
.ash-item__icon svg{width:22px;height:22px}
.ash-item__label{flex:1 1 auto;min-width:0}
.ash-item__trail{flex:none;font-size:18px;opacity:.6;display:grid}
/* Counts beside a label: alert (new messages) in the brick, quiet (drafts) in the rail's tint. */
.ash-badge{flex:none;min-width:22px;height:22px;padding:0 7px;border-radius:999px;display:grid;place-items:center;font-size:12.5px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.ash-badge--alert{background:var(--ash-current);color:#fff}
.ash-badge--quiet{background:color-mix(in srgb, var(--ash-ink) 14%, transparent);color:var(--ash-ink)}
.ash-item[aria-current="page"] .ash-badge{background:#fff;color:var(--ash-current)}
/* Recently edited: one line each, the time at the right edge. */
.ash-group--recent .ash-item{min-height:36px;font-size:14.5px;font-weight:400;color:var(--ash-muted)}
.ash-group--recent .ash-item:hover{color:var(--ash-ink)}
.ash-group--recent .ash-item__label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ash-group--recent .ash-item__icon{font-size:20px;opacity:.85}
.ash-item__draft{color:var(--ash-label);font-size:13px}
.ash-item__time{flex:none;font-size:12.5px;color:var(--ash-muted);font-variant-numeric:tabular-nums}
.ash-subs{display:grid;gap:1px;margin:2px 0 6px 23px;padding-left:12px;border-left:1px solid var(--ash-rule)}
.ash-item--sub{min-height:34px;padding:0 10px;font-size:14.5px;font-weight:400;color:var(--ash-muted)}
.ash-item--sub:hover{color:var(--ash-ink)}
.ash-item--sub[aria-current="page"]{background:var(--ash-hover);color:var(--ash-ink);font-weight:600;box-shadow:inset 3px 0 0 var(--ash-label)}
@media (prefers-reduced-motion:reduce){.ash-item{transition:none}}

/* ---------- Collapse (wide screens): the button, then the icons-only rail ---------- */
.ash-rail{transition:width .18s ease}
.ash-collapse{display:flex;align-items:center;gap:12px;width:100%;min-height:38px;padding:0 12px;border:0;border-radius:9px;background:none;color:var(--ash-muted);font:inherit;font-size:14px;font-weight:500;cursor:pointer;text-align:left}
.ash-collapse:hover{background:var(--ash-hover);color:var(--ash-ink)}
.ash-collapse:focus-visible{outline:2px solid var(--ash-ink);outline-offset:-2px}
.ash-collapse__icon{flex:none;width:22px;height:22px;display:grid;place-items:center;font-size:20px}
.ash-collapse__icon svg{width:20px;height:20px}
.ash-collapse__label{flex:1 1 auto}
.ash-collapse__keys{font:inherit;font-size:11.5px;color:var(--ash-muted);opacity:.8}
.ash-shortcuts{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:32px;padding:0 12px;border:0;border-radius:9px;background:none;color:var(--ash-muted);font:inherit;font-size:13px;font-weight:500;cursor:pointer;text-align:left}
.ash-shortcuts:hover{background:var(--ash-hover);color:var(--ash-ink)}
.ash-shortcuts:focus-visible{outline:2px solid var(--ash-ink);outline-offset:-2px}
.ash-shortcuts__key{font:inherit;font-size:11.5px;min-width:20px;text-align:center;padding:0 5px;border-radius:5px;border:1px solid var(--ash-rule);opacity:.85}
[data-collapsed] .ash-shortcuts{display:none}
/* Keyboard shortcuts sheet (2026-12-12): a modal over everything, two columns on a wide screen, one on a phone. */
.ashk{position:fixed;inset:0;z-index:2000000;display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px;background:color-mix(in srgb, ${theme['--color-accent']} 45%, transparent);font-family:${BODY};animation:ashp-fade .14s ease-out}
.ashk__card{display:flex;flex-direction:column;width:min(720px,100%);max-height:min(620px,80vh);background:${light['--background']};color:${light['--foreground']};border:1px solid ${light['--border']};border-radius:14px;box-shadow:0 24px 60px color-mix(in srgb, ${theme['--color-accent']} 35%, transparent);overflow:hidden;animation:ashp-rise .16s ease-out}
.ashk__head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 16px 14px 22px;border-bottom:1px solid ${light['--border']}}
.ashk__title{margin:0;font-family:${DISPLAY};font-size:22px;font-weight:400;line-height:1.15}
.ashk__close{flex:none;font:inherit;font-size:13px;min-height:36px;padding:0 14px;border-radius:8px;border:1px solid ${light['--border']};background:${light['--muted']};color:${light['--foreground']};cursor:pointer}
.ashk__close:hover{background:${light['--border']}}
.ashk__close:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px}
.ashk__cols{flex:1 1 auto;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 28px;padding:8px 22px 16px;align-content:start}
.ashk__gtitle{margin:0;padding:14px 0 6px;font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:${theme['--color-primary']}}
.ashk__list{list-style:none;margin:0;padding:0}
.ashk__row{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:46px;border-bottom:1px solid ${light['--border']}}
.ashk__row:last-child{border-bottom:0}
.ashk__what{display:grid;min-width:0}
.ashk__label{font-size:15.5px}
.ashk__hint{font-size:12.5px;color:${light['--muted-foreground']}}
.ashk__keys{flex:none;display:inline-flex;gap:4px}
.ashk kbd{font:inherit;font-size:12.5px;min-width:26px;text-align:center;padding:3px 8px;border-radius:6px;border:1px solid ${light['--border']};border-bottom-width:2px;background:${light['--muted']};color:${light['--foreground']}}
.ashk__foot{padding:9px 22px;border-top:1px solid ${light['--border']};font-size:12.5px;color:${light['--muted-foreground']}}
.ashk__foot kbd{font-size:11.5px;min-width:0;padding:1px 6px;border-bottom-width:1px}
@media (max-width:899px){
  .ash-shortcuts{display:none}
  .ashk{padding:0}
  .ashk__card{width:100%;height:100%;max-height:none;border:0;border-radius:0;box-shadow:none}
  .ashk__cols{grid-template-columns:minmax(0,1fr)}
  .ashk__foot{display:none}
}
@media (prefers-reduced-motion:reduce){.ashk,.ashk__card{animation:none}}
[data-collapsed] .ash-rail{width:76px}
[data-collapsed] .ash-brand{justify-content:center;padding:18px 0 16px}
[data-collapsed] .ash-brand__words{display:none}
[data-collapsed] .ash-rail__scroll{padding:12px 10px;overflow-x:hidden}
[data-collapsed] .ash-rail__foot{padding:10px 10px 14px}
[data-collapsed] .ash-group__title{height:1px;padding:0;margin:8px 10px 6px;overflow:hidden;font-size:0;background:var(--ash-rule)}
[data-collapsed] .ash-item{position:relative;justify-content:center;gap:0;padding:0}
[data-collapsed] .ash-item__label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
[data-collapsed] .ash-item__time,[data-collapsed] .ash-item__trail,[data-collapsed] .ash-subs,[data-collapsed] .ash-group--recent,[data-collapsed] .ash-sunday{display:none}
[data-collapsed] .ash-badge{position:absolute;top:3px;right:5px;min-width:17px;height:17px;padding:0 4px;font-size:10.5px}
[data-collapsed] .ash-collapse{justify-content:center;padding:0;gap:0}
[data-collapsed] .ash-collapse__label,[data-collapsed] .ash-collapse__keys{display:none}
@media (prefers-reduced-motion:reduce){.ash-rail{transition:none}}

/* The phone drawer: the rail's deep brick-brown and palette, so phone and desktop match. */
.ash-nav--drawer{
  --ash-ink:${dark['--foreground']};
  --ash-muted:color-mix(in srgb, ${dark['--foreground']} 70%, transparent);
  --ash-label:${dark['--primary']};
  --ash-hover:color-mix(in srgb, ${dark['--foreground']} 8%, transparent);
  --ash-current:${theme['--color-primary']};
  --ash-rule:color-mix(in srgb, ${dark['--foreground']} 12%, transparent);
  padding:8px 4px 16px;
}
/* The drawer opens from the light phone bar, so Sanity draws its header (your name, close),
   Tasks and Sign out in the light scheme. Repaint them in the rail's colours. */
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer),
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer) [data-ui="Card"],
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer) [data-ui="Button"]{
  --card-fg-color:${dark['--foreground']}!important;
  --card-muted-fg-color:color-mix(in srgb, ${dark['--foreground']} 72%, transparent)!important;
  --card-icon-color:${dark['--foreground']}!important;
  --card-border-color:color-mix(in srgb, ${dark['--foreground']} 12%, transparent);
  color:${dark['--foreground']}!important;
}
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer),
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer) [data-ui="Card"]{
  --card-bg-color:${theme['--color-accent']};
  background-color:${theme['--color-accent']}!important;
}
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer) [data-ui="Button"]{--card-bg-color:transparent!important;background-color:transparent!important;box-shadow:none!important}
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer) [data-ui="Button"]:hover{background-color:color-mix(in srgb, ${dark['--foreground']} 8%, transparent)!important}

/* ---------- The top bar (wide) ---------- */
.auburn-shell__bar{display:flex;align-items:stretch;min-width:0;background:${light['--background']};border-bottom:1px solid ${light['--border']}}
.ash-bar__lead{flex:0 1 auto;display:flex;align-items:center;gap:20px;padding:0 8px 0 24px;min-width:0;font-family:${BODY}}
.ash-bar__where{display:grid;gap:1px;min-width:0}
.ash-bar__title{display:block;max-width:min(40vw,520px);font-family:${DISPLAY};font-size:20px;line-height:1.15;color:${light['--foreground']};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ash-bar__sep{margin:0 8px;color:${light['--border']}}
.ash-bar__doc{color:${light['--muted-foreground']}}
.ash-bar__date{font-size:12.5px;color:${light['--muted-foreground']};white-space:nowrap}
.ash-search{display:flex;align-items:center;gap:10px;width:clamp(220px,26vw,380px);height:38px;padding:0 10px 0 12px;border:1px solid ${light['--border']};border-radius:10px;background:#fff;color:${light['--muted-foreground']};font:inherit;font-size:14.5px;cursor:pointer;text-align:left}
.ash-search:hover{border-color:${light['--muted-foreground']}}
.ash-search:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px}
.ash-search__icon{display:grid;font-size:20px}
.ash-search__text{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ash-search__keys{flex:none;font:inherit;font-size:12px;padding:2px 7px;border-radius:6px;background:${light['--muted']};color:${light['--muted-foreground']};border:1px solid ${light['--border']}}
.ash-bar__sanity{flex:1 1 auto;min-width:0}
.ash-bar__sanity [data-ui="Navbar"], .ash-bar__sanity > [data-ui="Card"]{border-bottom:0!important;background:transparent!important}

/* Sanity's own logo, workspace button and search icon repeat the rail's lockup and the
   labelled search box, so on a wide screen they step aside (the search box opens the same
   search). Create (+), drafts, help and the account menu stay. */
.auburn-shell__bar:not(.auburn-shell__bar--phone) .ash-bar__sanity [data-testid="studio-navbar"] > [data-ui="Grid"] > [data-ui="Flex"]:first-child > :first-child{display:none!important}
.auburn-shell__bar:not(.auburn-shell__bar--phone) .ash-bar__sanity span:has(> [data-testid="studio-search"]){position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* Phones: the workspace button only repeats the church's name, cut short; the mark stays. */
.auburn-shell__bar--phone [data-testid="studio-navbar"] > [data-ui="Grid"] > [data-ui="Flex"]:first-child [data-ui="MenuButton"]{display:none!important}
/* Sanity's product announcements card ("What's new in Sanity") is not for church editors. */
[data-auburn-shell] ~ * [data-ui="whats-new-root"], body [data-ui="whats-new-root"]{display:none!important}

[data-auburn-shell] [data-tour="navbar-status"]{
  --card-bg-color:${light['--background']};
  --card-fg-color:${light['--foreground']};
  --card-muted-fg-color:${light['--muted-foreground']};
  --card-border-color:${light['--border']};
  background-color:${light['--background']}!important;
  color:${light['--foreground']};
  border-color:${light['--border']}!important;
  padding-top:6px!important;padding-bottom:6px!important;
}
[data-auburn-shell] [data-tour="navbar-status"] [data-ui="Text"]{font-size:14px!important}

/* ---------- Home (wide) ---------- */
${W} .ncs-hb [data-hb-part="body"]{padding:28px 32px 20px}
${W} .ncs-hb [data-hb-part="title"]{font-size:clamp(28px,1.4vw + 14px,40px)!important;line-height:1.1!important}
${W} .ncs-hb__mark{width:88px!important;height:88px!important}
${W} .ncs-hb__who{gap:24px}
${W} nav[aria-label="Ways in"]{grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))!important;gap:12px!important}
${W} nav[aria-label="Ways in"] .ui-tile__in{grid-template-columns:40px minmax(0,1fr);gap:12px;padding:14px 16px 16px;min-height:0}
${W} nav[aria-label="Ways in"] .ui-tile__title{font-size:18px}
${W} nav[aria-label="Ways in"] .ui-tile__lead{font-size:14px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

/* Content lists (the desk). Roomier rows and a clear title on every column, the way the
   list screens in Stripe, Kajabi and Linear read: one line per item, 44px to hit, the
   column's name set in the display face. Sanity draws the panes; this only sizes them. */
${W} [data-testid="pane-header"] [data-ui="Text"]:not(button [data-ui="Text"]){font-family:${DISPLAY};font-size:18px!important;line-height:1.2}
${W} [data-testid="structure-tool-list-pane"] a[data-ui="PreviewCard"],
${W} [data-testid="document-list-pane"] a[data-ui="PreviewCard"]{min-height:44px;display:flex;align-items:center;border-radius:8px}
${W} [data-testid="structure-tool-list-pane"] a[data-ui="PreviewCard"] > *,
${W} [data-testid="document-list-pane"] a[data-ui="PreviewCard"] > *{flex:1 1 auto;min-width:0}
${W} [data-testid="structure-tool-list-pane"] a[data-ui="PreviewCard"] [data-ui="Text"]{font-size:15px!important}

/* The document editor: field names a touch firmer, in the page's ink, so a long form
   scans by its labels. Sanity's sizes are kept (16px already). */
[data-auburn-shell] [data-ui="fieldHeaderContentBox"] label[data-ui="Text"]{font-weight:600;color:${light['--foreground']}}

/* ---------- The command palette (CommandPalette.tsx), drawn in document.body ---------- */
.ashp{position:fixed;inset:0;z-index:2000000;display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px;background:color-mix(in srgb, ${theme['--color-accent']} 45%, transparent);font-family:${BODY};animation:ashp-fade .14s ease-out}
.ashp__card{display:flex;flex-direction:column;width:min(640px,100%);max-height:min(560px,76vh);background:${light['--background']};color:${light['--foreground']};border:1px solid ${light['--border']};border-radius:14px;box-shadow:0 24px 60px color-mix(in srgb, ${theme['--color-accent']} 35%, transparent);overflow:hidden;animation:ashp-rise .16s ease-out}
.ashp__field{display:flex;align-items:center;gap:10px;padding:0 12px 0 16px;border-bottom:1px solid ${light['--border']}}
.ashp__searchicon{display:grid;font-size:22px;color:${light['--muted-foreground']}}
.ashp__input{flex:1 1 auto;min-width:0;height:56px;border:0;background:transparent;font:inherit;font-size:17px;color:inherit;outline:none}
.ashp__input::placeholder{color:${light['--muted-foreground']}}
.ashp__field:focus-within{box-shadow:inset 0 -2px 0 ${theme['--color-primary']}}
.ashp__close{flex:none;font:inherit;font-size:12px;padding:3px 8px;border-radius:6px;border:1px solid ${light['--border']};background:${light['--muted']};color:${light['--muted-foreground']};cursor:pointer}
.ashp__close:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px}
.ashp__list{flex:1 1 auto;min-height:0;overflow-y:auto;padding:6px 8px 8px;scrollbar-width:thin}
.ashp__title{padding:12px 10px 6px;font-size:11.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:${theme['--color-primary']}}
.ashp__row{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 10px;border-radius:9px;cursor:pointer;font-size:15.5px}
.ashp__row[data-active]{background:${theme['--color-primary']};color:#fff}
.ashp__icon{display:grid;flex:none;font-size:22px;color:${light['--muted-foreground']}}
.ashp__row[data-active] .ashp__icon,.ashp__row[data-active] .ashp__hint{color:inherit}
.ashp__label{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ashp__hint{flex:none;max-width:45%;font-size:13px;color:${light['--muted-foreground']};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ashp__empty{padding:22px 12px;text-align:center;font-size:15px;color:${light['--muted-foreground']}}
.ashp__empty--quiet{padding:10px 12px;font-size:13px}
.ashp__foot{display:flex;gap:16px;padding:9px 16px;border-top:1px solid ${light['--border']};font-size:12.5px;color:${light['--muted-foreground']}}
.ashp__foot kbd{font:inherit;font-size:11.5px;padding:1px 6px;border-radius:5px;border:1px solid ${light['--border']};background:${light['--muted']}}
@keyframes ashp-fade{from{opacity:0}to{opacity:1}}
@keyframes ashp-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (max-width:899px){
  .ashp{padding:0}
  .ashp__card{width:100%;height:100%;max-height:none;border:0;border-radius:0;box-shadow:none}
  .ashp__foot{display:none}
  .ashp__input{font-size:16px}
}
@media (prefers-reduced-motion:reduce){.ashp,.ashp__card{animation:none}}
/* Studio Home, compact (2026-12-12): the status rail used to run twice as tall as the main column.
   On a wide pane (1400px and up) the rail takes two columns and the dashboard may grow to 2240px and the main column stays single until 1800px; the rail is
   then taller than the screen, so it stops being sticky. Selectors carry .ui-dash-wrap to win over the kit's. */
@container (min-width:1400px){
  .ui-dash-wrap .ui-dash{max-width:2240px;grid-template-columns:minmax(0,1fr) minmax(680px,760px)}
  .ui-dash-wrap .ui-dash__rail{display:block;columns:2;column-gap:24px;position:static}
  .ui-dash-wrap .ui-dash__rail>*{break-inside:avoid;margin-bottom:24px}
  .ui-dash-wrap .ui-dash__main{grid-template-columns:minmax(0,1fr)}
}
@container (min-width:1800px){
  .ui-dash-wrap .ui-dash{grid-template-columns:minmax(0,1fr) minmax(700px,820px)}
  .ui-dash-wrap .ui-dash__main{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* "Getting the website ready": the open items as short rows, the button inline once the card is wide. */
.ncs-ui .ui-launch{container-type:inline-size}
.ncs-ui .ui-launch .ui-row__meta{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.ncs-ui .ui-launch .ui-row__hit{padding-block:7px}
.ncs-ui .ui-launch .ui-row__action{padding-bottom:8px}
@container (min-width:520px){
  .ncs-ui .ui-launch .ui-row--action{flex-wrap:nowrap;gap:12px}
  .ncs-ui .ui-launch .ui-row--action .ui-row__action{flex-basis:auto;padding:0}
}
/* "At a glance": three summary lines; a line opens into a short list only when it has something. */
.ncs-ui .ui-glance{list-style:none;margin:0;padding:0;display:grid}
.ncs-ui .ui-glance__row{border-top:1px solid var(--ui-rule);padding:9px 0}
.ncs-ui .ui-glance__row:first-child{border-top:0;padding-top:0}
.ncs-ui .ui-glance__row:last-child{padding-bottom:0}
.ncs-ui .ui-glance__line{display:flex;align-items:center;gap:12px;min-width:0;flex-wrap:wrap}
.ncs-ui .ui-glance__words{flex:1 1 150px;display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;min-width:0;background:none;border:0;padding:0;font:inherit;color:inherit;text-align:left}
.ncs-ui .ui-glance__toggle{cursor:pointer;border-radius:8px}
.ncs-ui .ui-glance__toggle:focus-visible{outline:3px solid var(--ui-focus);outline-offset:2px}
.ncs-ui .ui-glance__toggle:hover .ui-glance__label{text-decoration:underline;text-underline-offset:3px}
.ncs-ui .ui-glance__label{font-weight:650;font-size:15.5px;color:var(--ui-ink)}
.ncs-ui .ui-glance__count{font-size:14px;color:var(--ui-muted)}
.ncs-ui .ui-glance__line>.ui-action{margin-left:auto}
.ncs-ui .ui-glance__row .ui-rows{margin-top:6px}
`;
