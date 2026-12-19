// Foundation, edit with care (the card words are safe to edit)
// =============================================================================
// Content's front page: every collection as a card with its count (2026-12-12)
// =============================================================================
// Where "Content" lands on a wide screen (deskFocus.tsx moves bare Content here),
// and the first row of the Content list on a phone. One card per collection with
// how many are on the website and how many wait to publish (the sidebar's own
// counts, src/sanity/shell/shellData.ts), a line on what it is for, and a New
// button. Under them, quiet links to the settings and the smaller lists.
// The pane id is 'overview' (src/sanity/structure.ts); docs/agent/studio-shell.md.
// =============================================================================
import type { ComponentType, MouseEvent } from 'react';
import { useRouter } from 'sanity/router';
import { AddIcon } from '@sanity/icons/Add';
import { ArrowRightIcon } from '@sanity/icons/ArrowRight';
import { KitScope, Marker } from '../kit/ui';
import { useStudioLink } from '../kit/shared';
import { useContentCounts } from '../shell/shellData';
import { deskBrandIcon, deskTypeIcon } from '../shell/deskIcons';

interface Card {
  /** The desk path the card opens (the table). */
  open: string;
  type: string;
  title: string;
  lead: string;
  newLabel: string;
}

/** The collections, in the sidebar's order (safe to edit). */
export const OVERVIEW_CARDS: Card[] = [
  {
    open: 'pages;page',
    type: 'page',
    title: 'Pages',
    lead: 'Pages you build from sections, and the built-in ones like Home and About.',
    newLabel: 'New page',
  },
  {
    open: 'sermons;sermon',
    type: 'sermon',
    title: 'Sermons',
    lead: "Each Sunday's message, with the video, audio, notes and passage.",
    newLabel: 'New sermon',
  },
  {
    open: 'events',
    type: 'event',
    title: 'Events',
    lead: 'The church calendar: what is coming up, where and when.',
    newLabel: 'New event',
  },
  {
    open: 'journal;journalEntry',
    type: 'journalEntry',
    title: 'News and notes',
    lead: 'Posts with news, stories and photos from church life.',
    newLabel: 'New post',
  },
  {
    open: 'content;announcement',
    type: 'announcement',
    title: 'Notices',
    lead: 'A short message in the bar above the menu, shown between two dates.',
    newLabel: 'New notice',
  },
  {
    open: 'people;person',
    type: 'person',
    title: 'Staff and leaders',
    lead: 'The pastor, staff, deacons and missionaries the website names.',
    newLabel: 'Add a person',
  },
  {
    open: 'downloads;download',
    type: 'download',
    title: 'Downloads',
    lead: 'Bulletins, newsletters and forms people can open or print.',
    newLabel: 'Upload a file',
  },
];

/** The smaller lists and the settings, as plain links under the cards (safe to edit). */
const MORE: { open: string; title: string; icon: ComponentType }[] = [
  { open: 'siteSettings', title: 'Site settings', icon: deskTypeIcon('siteSettings') },
  {
    open: 'church-at-a-glance',
    title: 'Our church at a glance',
    icon: deskBrandIcon('times'),
  },
  { open: 'brand-kit', title: 'Brand colors and fonts', icon: deskBrandIcon('brandKit') },
  { open: 'content;faqItem', title: 'Questions', icon: deskTypeIcon('faqItem') },
  { open: 'content;popup', title: 'Popups', icon: deskTypeIcon('popup') },
  { open: 'content;form', title: 'Forms', icon: deskTypeIcon('form') },
  { open: 'trash', title: 'Trash (bring things back)', icon: deskBrandIcon('trash') },
];

const TYPES = Object.fromEntries(OVERVIEW_CARDS.map((c) => [c.open, c.type]));

const CSS = `
.co{box-sizing:border-box;max-width:1500px;margin:0 auto;padding:clamp(14px,2.2vw,28px);display:grid;gap:22px;font-family:var(--ui-body);color:var(--ui-ink)}
.co-head{display:grid;gap:8px}
.co-headline{display:flex;align-items:center;gap:14px}
.co-title{margin:0;font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:clamp(26px,2vw + 14px,36px);line-height:1.1;color:var(--ui-heading)}
.co-lead{margin:0;font-size:16px;line-height:1.5;color:var(--ui-muted)}
.co-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:14px;margin:0;padding:0;list-style:none}
.co-card{position:relative;box-sizing:border-box;min-height:100%;display:grid;grid-template-rows:auto auto 1fr auto;gap:8px;padding:16px 16px 14px;border:1px solid var(--ui-rule);border-radius:var(--ui-radius);background:var(--ui-surface);transition:border-color .15s ease,box-shadow .15s ease}
.co-card:hover{border-color:color-mix(in srgb,var(--ui-heading) 45%,var(--ui-rule));box-shadow:0 4px 14px rgba(60,30,15,.08)}
.co-card:focus-within{outline:3px solid var(--ui-focus);outline-offset:2px}
.co-top{display:flex;align-items:center;gap:10px}
.co-icon{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:8px;background:var(--ui-paper);color:var(--ui-heading);font-size:22px}
.co-name{margin:0;font-family:var(--ui-display);font-weight:var(--ui-display-weight);font-size:21px;line-height:1.15}
.co-name a{color:var(--ui-heading);text-decoration:none}
.co-name a::after{content:"";position:absolute;inset:0;border-radius:inherit}
.co-name a:focus-visible{outline:none}
.co-card:hover .co-name a{text-decoration:underline}
.co-count{margin:0;font-size:14px;font-weight:650;color:var(--ui-muted);min-height:1.3em}
.co-count b{color:var(--ui-ink)}
.co-what{margin:0;font-size:15px;line-height:1.5;color:var(--ui-muted)}
.co-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px}
.co-open{display:inline-flex;align-items:center;gap:4px;font-size:14.5px;font-weight:650;color:var(--ui-heading)}
.co-open svg{font-size:18px}
.co-new{position:relative;z-index:1;display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 14px 0 10px;border:1px solid var(--ui-heading);border-radius:999px;background:transparent;color:var(--ui-heading);font:650 14.5px/1 var(--ui-body);cursor:pointer}
.co-new:hover{background:var(--ui-heading);color:var(--ui-paper)}
.co-new:focus-visible{outline:3px solid var(--ui-focus);outline-offset:2px}
.co-new svg{font-size:20px}
.co-more{display:grid;gap:10px}
.co-more h2{margin:0;font-size:12.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ui-muted)}
.co-links{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.co-links a{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px 0 10px;border:1px solid var(--ui-rule);border-radius:999px;background:var(--ui-surface);color:var(--ui-ink);font-size:15px;font-weight:600;text-decoration:none}
.co-links a:hover{border-color:var(--ui-heading);color:var(--ui-heading)}
.co-links a:focus-visible{outline:3px solid var(--ui-focus);outline-offset:2px}
.co-links svg{font-size:20px;color:var(--ui-heading)}
@media (prefers-reduced-motion:reduce){.co-card{transition:none}}
`;

function countLine(c: { total: number; drafts: number } | undefined) {
  if (!c) return null;
  return (
    <>
      <b>{c.total}</b> on the website
      {c.drafts ? (
        <>
          {' · '}
          <b>{c.drafts}</b> waiting to publish
        </>
      ) : null}
    </>
  );
}

export function ContentOverview() {
  const linkTo = useStudioLink();
  const router = useRouter();
  const counts = useContentCounts(TYPES);
  const go = (open: string) => {
    const link = linkTo({ pane: open });
    return { href: link.href, onClick: (e: MouseEvent) => link.onClick(e) };
  };

  return (
    <KitScope>
      <style>{CSS}</style>
      <div className="co">
        <div className="co-head">
          <div className="co-headline">
            <span className="ash-mark">
              <Marker />
            </span>
            <h1 className="co-title">Content</h1>
          </div>
          <p className="co-lead">Everything on the website. Pick a collection to see it all.</p>
        </div>
        <ul className="co-grid" aria-label="Collections">
          {OVERVIEW_CARDS.map((card) => {
            const Icon = deskTypeIcon(card.type) as ComponentType;
            const c = counts?.[card.open];
            return (
              <li key={card.open} className="co-card">
                <div className="co-top">
                  <span className="co-icon" aria-hidden>
                    <Icon />
                  </span>
                  <h2 className="co-name">
                    <a {...go(card.open)}>{card.title}</a>
                  </h2>
                </div>
                <p className="co-count">{countLine(c)}</p>
                <p className="co-what">{card.lead}</p>
                <div className="co-foot">
                  <span className="co-open" aria-hidden>
                    Open <ArrowRightIcon />
                  </span>
                  <button
                    type="button"
                    className="co-new"
                    onClick={() => router.navigateIntent('create', { type: card.type })}
                  >
                    <AddIcon aria-hidden />
                    {card.newLabel}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <nav className="co-more" aria-labelledby="co-more-title">
          <h2 id="co-more-title">Settings and smaller lists</h2>
          <ul className="co-links">
            {MORE.map((m) => {
              const Icon = m.icon;
              return (
                <li key={m.open}>
                  <a {...go(m.open)}>
                    <Icon aria-hidden />
                    {m.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </KitScope>
  );
}
