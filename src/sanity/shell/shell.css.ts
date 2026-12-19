// Foundation, edit with care
// =============================================================================
// The Studio frame's CSS (AuburnShell.tsx), drawn once in a <style> tag
// =============================================================================
// Everything is scoped to [data-auburn-shell] (or the .ash- classes the frame
// draws) so nothing leaks into the site or another workspace. Every colour and
// font comes from brand/brand.config.json, never typed here:
//
//   rail ground   palette.theme --color-accent (the deep brick-brown)
//   current item  a quiet 11% lift and a peach marker (palette.dark --primary)
//   words         palette.dark --foreground, at 70% strength (full when current)
//   group titles  palette.dark --foreground at 52%, small capitals
//   counts        palette.theme --color-primary (the brick) for an alert count
//   the top bar   palette.light (paper, ink, muted, border)
//
// Shared tokens (spacing, hairline, motion) for every Studio surface live in
// src/sanity/ui/surface.ts (2026-12-13 visual pass).
//
// The kit's "Website up to date" strip is drawn in the light paper and at a
// readable size, so the bar and the strip read as one light band. Home has its
// own stylesheet now (src/sanity/home/home.css.ts, Auburn's calm Home).
// =============================================================================

import brand from '../../../brand/brand.config.json';

const theme = brand.palette.theme;
const light = brand.palette.light;
const dark = brand.palette.dark;
const BODY = brand.studio.fonts.body;
const DISPLAY = brand.studio.fonts.display;
const W = '[data-auburn-shell][data-wide]';

export const SHELL_CSS = `
[data-auburn-shell]{display:flex;height:100%;min-height:0;width:100%;max-width:100vw;overflow-x:clip}
[data-auburn-shell] > .auburn-shell__main{flex:1 1 auto;min-width:0;height:100%;display:flex;flex-direction:column}
[data-auburn-shell] > .auburn-shell__main > *{flex:1 1 auto;min-height:0}

/* ---------- The rail ---------- */
.ash-rail{
  --ash-ink:${dark['--foreground']};
  --ash-muted:color-mix(in srgb, ${dark['--foreground']} 70%, transparent);
  --ash-label:${dark['--primary']};
  --ash-title:color-mix(in srgb, ${dark['--foreground']} 52%, transparent);
  --ash-selected:color-mix(in srgb, ${dark['--foreground']} 11%, transparent);
  --ash-hover:color-mix(in srgb, ${dark['--foreground']} 8%, transparent);
  --ash-current:${theme['--color-primary']};
  --ash-rule:color-mix(in srgb, ${dark['--foreground']} 12%, transparent);
  flex:none;width:264px;height:100%;display:flex;flex-direction:column;
  background:${theme['--color-accent']};color:var(--ash-ink);font-family:${BODY};
  border-right:1px solid ${theme['--color-accent-dark']};
}
.ash-brand{display:flex;align-items:center;gap:12px;padding:20px 18px 18px;text-decoration:none;color:inherit;border-bottom:1px solid var(--ash-rule)}
.ash-brand:focus-visible{outline:2px solid var(--ash-label);outline-offset:-4px;border-radius:10px}
.ash-brand__mark{flex:none;width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;overflow:hidden}
.ash-brand__mark img{width:31px;height:31px;display:block}
.ash-brand__words{display:grid;gap:4px;min-width:0}
.ash-brand__name{font-family:${DISPLAY};font-size:25px;line-height:1;color:var(--ash-ink)}
.ash-brand__lead{font-family:${DISPLAY};font-size:9.5px;line-height:1;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;color:var(--ash-title)}

.ash-rail__scroll{flex:1 1 auto;min-height:0;overflow:hidden auto;padding:14px 12px 12px;scrollbar-width:thin;scrollbar-color:var(--ash-rule) transparent}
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
.ash-nav{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;font-family:${BODY}}
.ash-group{display:grid;grid-template-columns:minmax(0,1fr);gap:2px}
.ash-group__title{padding:0 12px 6px;font-size:11px;font-weight:650;letter-spacing:.08em;text-transform:uppercase;color:var(--ash-title)}
.ash-item{display:flex;align-items:center;gap:12px;min-height:38px;padding:0 12px;border-radius:8px;text-decoration:none;color:var(--ash-muted);font-size:14.5px;font-weight:500;line-height:1.25;transition:background-color .15s ease,color .15s ease}
.ash-item:hover{color:var(--ash-ink)}
.ash-item:hover{background:var(--ash-hover)}
.ash-item:focus-visible{outline:2px solid var(--ash-label);outline-offset:-2px}
/* The current screen: a quiet lift and a peach marker, not a solid block (2026-12-13 visual pass). */
.ash-item[aria-current="page"]{background:var(--ash-selected);color:var(--ash-ink);font-weight:600;box-shadow:inset 3px 0 0 var(--ash-label)}
.ash-item__icon{flex:none;width:20px;height:20px;display:grid;place-items:center;font-size:20px;opacity:.9}
.ash-item__icon svg{width:20px;height:20px}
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
  --ash-title:color-mix(in srgb, ${dark['--foreground']} 52%, transparent);
  --ash-selected:color-mix(in srgb, ${dark['--foreground']} 11%, transparent);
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
/* The Studio is light only (sanity.config.ts writes "light" before every mount), so Sanity's
   System / Dark / Light list in the phone drawer did nothing (Nathan, 2026-12-14). Hidden, with
   its rule. It is found by Sanity's own button labels ("Use dark appearance"); if a Sanity
   update renames them the list simply shows again, nothing breaks. */
[data-ui="Layer"] > [data-ui="Card"]:has(.ash-nav--drawer) [data-ui="Card"]:has(> ul [aria-label="Use dark appearance"]){display:none!important}

/* ---------- The top bar (wide) ---------- */
.auburn-shell__bar{display:flex;align-items:stretch;min-width:0;max-width:100%;overflow-x:clip;background:${light['--background']};border-bottom:1px solid ${light['--border']}}
.ash-bar__lead{flex:0 1 auto;display:flex;align-items:center;gap:20px;padding:0 8px 0 24px;min-width:0;font-family:${BODY}}
/* A fixed width, so the search box stays put from screen to screen. */
.ash-bar__where{position:relative;display:grid;align-content:center;gap:1px;flex:0 1 220px;width:220px;min-width:0;min-height:40px}
.ash-bar__where > *{transition:opacity .18s ease,transform .18s ease}
.ash-bar__where[data-heading] > .ash-bar__title{opacity:0;transform:translateY(5px)}
.ash-bar__where[data-heading] > :last-child{transform:translateY(-11px)}
@media (prefers-reduced-motion:reduce){.ash-bar__where > *{transition:none}}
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
/* Narrow windows (E13): the lead and its 220px search box have no room below the wide rule, so they never draw there, and above it they may shrink instead of pushing the bar past the screen. */
.ash-search{max-width:100%;flex:0 1 auto}
@media (max-width:899px){.ash-bar__lead{display:none!important}}
/* Sanity's own controls (Drafts, people, help) do not report their width, so the search box used to slide under them on a small laptop. */
.ash-bar__sanity{flex:1 1 auto;min-width:184px}
@media (max-width:1199px){.ash-search__keys{display:none}}
@media (max-width:999px){.ash-search{flex:none;width:40px;padding:0;justify-content:center}.ash-search__text{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
/* Inside Content, the line under the title is the way back: Content / Pages. */
.ash-crumbs{display:flex;align-items:center;gap:6px;min-width:0;font-size:12.5px;white-space:nowrap}
.ash-crumbs a{color:${light['--muted-foreground']};text-decoration:none;overflow:hidden;text-overflow:ellipsis}
.ash-crumbs a:hover{color:${theme['--color-primary']};text-decoration:underline;text-underline-offset:3px}
.ash-crumbs a:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px;border-radius:3px}
.ash-crumbs__sep{color:${light['--border']}}
/* The right end: a solid "New" with its menu, then the account avatar (BarMenus.tsx). */
.ash-bar__end{flex:none;display:flex;align-items:center;gap:10px;padding:0 16px 0 6px}
.ash-new{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 12px 0 10px;border:0;border-radius:10px;background:${theme['--color-primary']};color:#fff;font-family:${BODY};font-size:14.5px;font-weight:650;cursor:pointer}
.ash-new:hover{background:${theme['--color-primary-dark']}}
.ash-new:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px}
.ash-new svg{width:20px;height:20px}
.ash-new .ash-new__chev{width:16px;height:16px;opacity:.85}
.ash-new--round{width:36px;height:36px;padding:0;justify-content:center;border-radius:50%}
.ash-avatar{flex:none;width:36px;height:36px;padding:0;border-radius:50%;border:2px solid ${light['--border']};background:${light['--muted']};color:${theme['--color-primary']};font-family:${BODY};font-size:13px;font-weight:700;display:grid;place-items:center;overflow:hidden;cursor:pointer}
.ash-avatar:hover{border-color:${theme['--color-primary']}}
.ash-avatar:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px}
.ash-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.ash-who{display:grid;gap:2px;padding:8px 12px 10px;font-family:${BODY}}
.ash-who__name{font-size:15px;font-weight:650;color:${light['--foreground']}}
.ash-who__role{font-size:12.5px;color:${light['--muted-foreground']}}
.auburn-shell__bar--phone .ash-bar__end{padding:0 10px 0 2px;gap:8px}
/* Very narrow phones: + and the avatar need the room, so Sanity's mark (the drawer shows it)
   and its Tasks icon step aside rather than overlapping Drafts. */
@media (max-width:400px){
  .auburn-shell__bar--phone [data-testid="studio-navbar"] a:has(img[src$="favicon.svg"]){display:none!important}
  .auburn-shell__bar--phone [data-testid="tasks-toolbar"]{display:none!important}
  .auburn-shell__bar--phone .ash-bar__end{gap:6px;padding-right:8px}
}
/* Sanity's own + and avatar menu are replaced by New and the account menu above. */
.auburn-shell__bar [data-testid="new-document-button"],
.auburn-shell__bar #user-menu{display:none!important}
.ash-bar__sanity [data-ui="Navbar"], .ash-bar__sanity > [data-ui="Card"]{border-bottom:0!important;background:transparent!important}

/* Sanity's own logo, workspace button and search icon repeat the rail's lockup and the
   labelled search box, so on a wide screen they step aside (the search box opens the same
   search). Drafts, Tasks, presence and help stay; + and the avatar are ours (below). */
.auburn-shell__bar:not(.auburn-shell__bar--phone) .ash-bar__sanity [data-testid="studio-navbar"] > [data-ui="Grid"] > [data-ui="Flex"]:first-child > :first-child{display:none!important}
.auburn-shell__bar:not(.auburn-shell__bar--phone) .ash-bar__sanity span:has(> [data-testid="studio-search"]){position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* Phones: the workspace button only repeats the church's name, cut short; the mark stays. */
.auburn-shell__bar--phone [data-testid="studio-navbar"] > [data-ui="Grid"] > [data-ui="Flex"]:first-child [data-ui="MenuButton"]{display:none!important}
/* Sanity's product announcements card ("What's new in Sanity") is not for church editors. */
[data-auburn-shell] ~ * [data-ui="whats-new-root"], body [data-ui="whats-new-root"],
/* ...and the empty 320px popover box it sits in, which a narrow phone can push past the edge. Only the Popover itself: Sanity draws every popover, menu and dialog in ONE shared [data-portal], so hiding the portal (the first try) hid the New menu, the account menu and the welcome dialog too. */
body [data-ui="Popover"]:has([data-ui="whats-new-root"]){display:none!important}
/* Sanity's paid-plan upsell (2026-12-14): there is no setting for it. Wide screens: the unlabelled bolt
   button in Sanity's own bar (the only bolt there; our Quick update bolt lives outside that bar).
   Phones: the "Upgrade from free" row of the menu drawer, the row just before the "Manage who can edit"
   link. Plus the trial dialog it opens. */
[data-testid="studio-navbar"] button[data-ui="Button"]:has([data-sanity-icon="bolt"]),
li:has(button):has(+ li a[href*="/manage/project/"]):not(:has(a)),
#free-trial-modal{display:none!important}
/* The Drafts / Published menu opened zero pixels tall (Sanity sized it to the room it measured in
   the bar, which came out as none), so it seemed not to open at all. Give it its height back. */
[data-ui="MenuButton__popover"]:has([data-testid^="release-"]){max-height:min(70vh,480px)!important}
[data-ui="ReleasesNav"]{cursor:pointer}

/* The document actions menu (the "..." in the editor footer) opens upward: on a short screen it scrolls inside itself instead of running off the top of the window (E11). */
body [data-ui="Popover"] [data-ui="Menu"]:has([data-testid^="action-"]){max-height:max(220px,calc(100vh - 210px));overflow-y:auto;overscroll-behavior:contain}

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
[data-auburn-shell] [data-tour="navbar-status"] a{color:inherit!important;text-decoration:underline;text-underline-offset:3px}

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

/* The editor's form column and its side cards sit on white panels with a hairline, so the
   form reads as a sheet on the cream page instead of melting into it (2026-12-13). Sanity's
   own default-tone cards inside a panel take the white too, so the tabs, inputs and the
   portable-text toolbar match the sheet; tinted cards (warnings, errors) keep their tone. */
.aed-panel{background:${light['--card']};border:1px solid ${light['--border']};border-radius:12px;min-width:0}
.aed-panel--main{padding:8px 24px 24px}
.aed-panel, .aed-panel [data-ui="Card"][data-tone="default"]{--card-bg-color:${light['--card']}!important}
.aed-panel [data-ui="Card"][data-tone="default"]{background-color:${light['--card']}}
@media (max-width:700px){.aed-panel--main{padding:4px 14px 18px}}

/* ---------- The command palette (CommandPalette.tsx), drawn in document.body ---------- */
.ashp{position:fixed;inset:0;z-index:2000000;display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px;background:color-mix(in srgb, ${theme['--color-accent']} 45%, transparent);font-family:${BODY};animation:ashp-fade .14s ease-out}
.ashp__card{display:flex;flex-direction:column;width:min(900px,100%);max-height:min(560px,76vh);background:${light['--background']};color:${light['--foreground']};border:1px solid ${light['--border']};border-radius:14px;box-shadow:0 24px 60px color-mix(in srgb, ${theme['--color-accent']} 35%, transparent);overflow:hidden;animation:ashp-rise .16s ease-out}
.ashp__field{display:flex;align-items:center;gap:10px;padding:0 12px 0 16px;border-bottom:1px solid ${light['--border']}}
.ashp__searchicon{display:grid;font-size:22px;color:${light['--muted-foreground']}}
.ashp__input{flex:1 1 auto;min-width:0;height:56px;border:0;background:transparent;font:inherit;font-size:17px;color:inherit;outline:none}
.ashp__input::placeholder{color:${light['--muted-foreground']}}
.ashp__field:focus-within{box-shadow:inset 0 -2px 0 ${theme['--color-primary']}}
.ashp__close{flex:none;font:inherit;font-size:12px;padding:3px 8px;border-radius:6px;border:1px solid ${light['--border']};background:${light['--muted']};color:${light['--muted-foreground']};cursor:pointer}
.ashp__close:focus-visible{outline:2px solid ${light['--ring']};outline-offset:2px}
.ashp__list{flex:1 1 auto;min-height:0;overflow-y:auto;padding:6px 8px 8px;scrollbar-width:thin}
.ashp__main{flex:1 1 auto;min-height:0;display:flex}
.ashp__preview{display:none}
@media (min-width:860px){
  .ashp__preview{display:grid;align-content:start;gap:10px;flex:none;width:320px;padding:16px;border-left:1px solid ${light['--border']};background:${light['--card']};overflow:hidden}
  .ashp__preview .pgp{width:100%}
}
.ashp__bigicon{display:grid;place-items:center;aspect-ratio:16/10;border-radius:8px;background:${light['--background']};color:${theme['--color-primary']};font-size:56px}
.ashp__pname{margin:0;font:400 20px/1.2 ${DISPLAY};overflow-wrap:anywhere}
.ashp__pabout{margin:0;font-size:14px;line-height:1.45;color:${light['--muted-foreground']};overflow-wrap:anywhere}
.ashp__pgo{display:flex;gap:8px;margin-top:2px}
.ashp__pgo button{min-height:36px;padding:0 14px;border-radius:8px;border:1px solid ${light['--border']};background:${light['--card']};color:inherit;font:600 14px/1 ${BODY};cursor:pointer}
.ashp__pgo button:first-child{background:${theme['--color-primary']};border-color:${theme['--color-primary']};color:#fff}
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
/* ---- Phones (2026-12-13 phone pass): thumb-sized controls --------------------------------------
   Sanity draws its buttons 27px square, too small for a thumb. Below the wide rule they are 40px
   at least, the bar drops the presence button (nobody else is editing on a phone), and menus
   and the tour's buttons get 44px rows. */
@media (max-width:899px){
  [data-auburn-shell]:not([data-wide]) :is([data-ui="Button"],[data-ui="StatusButton"],[data-ui="MenuButton"]){min-width:40px;min-height:40px}
  [data-portal] :is([data-ui="Button"],[data-ui="StatusButton"],[data-ui="MenuButton"]){min-width:40px;min-height:40px}
  [data-auburn-shell]:not([data-wide]) .ui-howto{min-height:40px}
  body .ui-action{min-height:44px!important}
  .ashp__close{min-height:44px;min-width:44px}
  .ashp__title{font-size:12.5px}
  .auburn-shell__bar--phone #global-presence-menu{display:none!important}
  /* The section editor fills a phone screen, but in Live preview it is drawn inside the panel's own
     layer (z 1), under the bar's Sanity layer (z 100): the menu button, logo, Drafts and search sat
     on top of its header and close button. While it is open the bar's layer stops stacking. */
  body:has([data-section-editor]) .ash-bar__sanity > [data-ui="Layer"]{z-index:auto!important}
  .ash-new--round,.ash-avatar{width:40px;height:40px}
  .auburn-shell__bar--phone .ash-bar__end{gap:4px;padding-right:6px}
  body [data-ui="MenuItem"]{min-height:44px}
  body .ncs-tour-pop__foot button{min-height:44px!important;min-width:44px!important}
  .ash-group__title{font-size:12.5px}
  .ash-item{min-height:46px}
  .ash-group--recent .ash-item{min-height:44px}
  /* The Published / Draft chips sat in a 107px strip beside eight header icons, so "Published" was cut off at the left. They take the whole first line; the icons wrap under them. */
  [data-ui="Flex"]:has(> [data-ui="Card"] > [data-testid="document-perspective-list"]){flex-wrap:wrap;row-gap:2px}
  [data-ui="Card"]:has(> [data-testid="document-perspective-list"]){flex:1 1 100%;max-width:100%}
}
`;
