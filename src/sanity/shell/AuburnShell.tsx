// Foundation, edit with care (the group names, labels and icons are safe to edit)
// =============================================================================
// The Studio's frame: a sidebar on the left, a light top bar (FBC Auburn, 2026-12-12)
// =============================================================================
// Auburn's own, not a starter copy. It borrows the STRUCTURE of the studio's
// Crestview media hub (a dark rail of grouped links on the left, a quiet top bar
// that says where you are, Home as a dashboard) and draws it in Auburn's brick:
//
//   - layout:   wraps Sanity's whole Studio in a row, the rail on the left.
//               The rail is plain HTML styled by shell.css.ts (not Sanity UI
//               cards), so its type, colours and spacing are exactly ours.
//   - toolMenu: on a wide screen the rail lists the tools, so Sanity's tab row
//               in the top bar draws nothing. In Sanity's own phone drawer
//               (context 'sidebar') the same groups and icons are drawn.
//   - navbar:   on a wide screen the top bar is drawn in the LIGHT theme, led
//               by the name of the screen you are on and a labelled search box.
//               On a phone it stays exactly as before: brick, Sanity's menu.
//
// "Wide" is Sanity's own rule for showing its tool tabs (media index 3 and up),
// read with the same hook, so the rail and the phone drawer never both show and
// never both hide.
//
// The rail lists whatever tools the workspace has for THIS person: the kit's
// staff view and the People tool already filter them, so a Helper sees only
// their tools. A tool no group names goes under "More". Icons are Sanity's own
// line set (@sanity/icons), one per tool, so the rail reads as one family.
// =============================================================================

import { useEffect, useState, type ComponentType, type MouseEvent, type ReactNode } from 'react';
import {
  definePlugin,
  useWorkspace,
  type LayoutProps,
  type NavbarProps,
  type Tool,
  type ToolMenuProps,
} from 'sanity';
import { useRouterState } from 'sanity/router';
import { ThemeProvider, useMediaIndex } from '@sanity/ui';
import type { RootTheme } from '@sanity/ui/theme';
import { ActivityIcon } from '@sanity/icons/Activity';
import { BarChartIcon } from '@sanity/icons/BarChart';
import { BoltIcon } from '@sanity/icons/Bolt';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { CodeIcon } from '@sanity/icons/Code';
import { ColorWheelIcon } from '@sanity/icons/ColorWheel';
import { DocumentIcon } from '@sanity/icons/Document';
import { DocumentsIcon } from '@sanity/icons/Documents';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { EyeOpenIcon } from '@sanity/icons/EyeOpen';
import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { HomeIcon } from '@sanity/icons/Home';
import { ImagesIcon } from '@sanity/icons/Images';
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe';
import { LaunchIcon } from '@sanity/icons/Launch';
import { SearchIcon } from '@sanity/icons/Search';
import { UsersIcon } from '@sanity/icons/Users';
import { useStudioLink } from '../kit/shared';
import { todayLine } from '../../lib/studio-home';
import brand from '../../../brand/brand.config.json';
import { SHELL_CSS } from './shell.css';

// -----------------------------------------------------------------------------
// What the rail lists (safe to edit: titles, order, which tool sits where, icons)
// -----------------------------------------------------------------------------

interface ShellGroup {
  /** The small heading over the group. Empty: no heading (Home, at the top). */
  title: string;
  /** Tool names, in order. Missing tools (staff view, dev-only) are skipped. */
  tools: string[];
}

export const SHELL_GROUPS: ShellGroup[] = [
  { title: '', tools: ['home'] },
  { title: 'Edit the website', tools: ['quick-update', 'structure', 'presentation', 'media'] },
  { title: 'Share with the church', tools: ['graphics', 'messages', 'rsvps'] },
  { title: 'Keep it running', tools: ['checkup', 'report', 'people'] },
];

/** Pinned at the foot of the rail, under the groups. */
export const SHELL_FOOT_TOOLS = ['site-guide'];

/** The desk's own lists, shown under Content (ids from src/sanity/structure.ts). */
export const CONTENT_LINKS: { pane: string; title: string }[] = [
  { pane: 'pages', title: 'Pages' },
  { pane: 'sermons', title: 'Sermons' },
  { pane: 'journal', title: 'News and notes' },
  { pane: 'content', title: 'Questions and notices' },
  // Not "People": that is the editor accounts tool under Keep it running.
  { pane: 'people', title: 'Staff and leaders' },
  { pane: 'downloads', title: 'Downloads' },
];

/** One line icon per tool. A tool not listed falls back to a page icon. */
export const SHELL_ICONS: Record<string, ComponentType> = {
  home: HomeIcon,
  'quick-update': BoltIcon,
  structure: DocumentsIcon,
  presentation: EyeOpenIcon,
  media: ImagesIcon,
  graphics: ColorWheelIcon,
  messages: EnvelopeIcon,
  rsvps: CalendarIcon,
  checkup: ActivityIcon,
  report: BarChartIcon,
  people: UsersIcon,
  'site-guide': HelpCircleIcon,
  vision: CodeIcon,
};

/**
 * Tools the rail never lists. 'schedules' is Sanity's Scheduled Publishing screen, which
 * only says it is not enabled (the site schedules with its own field; sanity.config.ts).
 */
export const SHELL_HIDDEN = new Set(['schedules']);

/**
 * The lockup's two lines, from brand.config.json (never typed here): the name before
 * " of " ("First Baptist Church"), then the place after it and the town and state from
 * the address ("Auburn · Hamilton, Ohio").
 */
const BRAND_LINES = (() => {
  const [name, place] = brand.name.split(/ of (?=[^ ]+$)/);
  const parts = (brand.contact?.address ?? '').split(',').map((x) => x.trim());
  const town = parts.length >= 2 ? parts.slice(-2).join(', ') : '';
  return {
    name: place ? name : brand.name,
    place: [place, town].filter(Boolean).join(' · '),
  };
})();

/** Sanity draws its tool tabs in the top bar from media index 3; so does the rail. */
function useWide() {
  return useMediaIndex() >= 3;
}

/** Where the site lives, for "View the website": the address the Studio is open on. */
function siteHome(): string {
  return typeof window === 'undefined' ? '/' : `${window.location.origin}/`;
}

/** Today's date, refreshed once a minute so it turns over at midnight. */
function useToday() {
  const [today, setToday] = useState(() => todayLine(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setToday(todayLine(new Date())), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return today;
}

/** The open tool and, inside Content, the open desk list (read from the address). */
function useWhere() {
  const state = useRouterState() as { tool?: string } | undefined;
  const path =
    typeof window === 'undefined'
      ? ''
      : window.location.hash.startsWith('#/')
        ? window.location.hash.slice(1)
        : window.location.pathname;
  return {
    tool: state?.tool,
    pane: /\/structure\/([^/;,]+)/.exec(path)?.[1],
  };
}

function groupTools(tools: Tool[]): { title: string; tools: Tool[] }[] {
  const byName = new Map(tools.map((t) => [t.name, t]));
  const placed = new Set<string>(SHELL_FOOT_TOOLS);
  const groups = SHELL_GROUPS.map((g) => ({
    title: g.title,
    tools: g.tools.flatMap((name) => {
      const tool = byName.get(name);
      if (!tool) return [];
      placed.add(name);
      return [tool];
    }),
  }));
  const rest = tools.filter((t) => !placed.has(t.name) && !SHELL_HIDDEN.has(t.name));
  if (rest.length) groups.push({ title: 'More', tools: rest });
  return groups.filter((g) => g.tools.length > 0);
}

// -----------------------------------------------------------------------------
// The list (in the rail on a wide screen, in Sanity's drawer on a phone)
// -----------------------------------------------------------------------------

function NavItem({
  href,
  onClick,
  current,
  Icon,
  sub,
  external,
  children,
}: {
  href: string;
  onClick?: (e: MouseEvent) => void;
  current?: boolean;
  Icon?: ComponentType;
  sub?: boolean;
  external?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={sub ? 'ash-item ash-item--sub' : 'ash-item'}
      aria-current={current ? 'page' : undefined}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
    >
      {Icon ? (
        <span className="ash-item__icon" aria-hidden>
          <Icon />
        </span>
      ) : null}
      <span className="ash-item__label">{children}</span>
      {external ? (
        <span className="ash-item__trail" aria-hidden>
          <LaunchIcon />
        </span>
      ) : null}
    </a>
  );
}

function ToolList({
  tools,
  onNavigate,
  variant,
}: {
  tools: Tool[];
  onNavigate?: () => void;
  variant: 'rail' | 'drawer';
}) {
  const linkTo = useStudioLink();
  const where = useWhere();
  const go = (link: ReturnType<typeof linkTo>) => (e: MouseEvent) => {
    link.onClick(e);
    onNavigate?.();
  };

  return (
    <nav aria-label="Studio" className={`ash-nav ash-nav--${variant}`}>
      {groupTools(tools).map((group) => (
        <div key={group.title || 'top'} className="ash-group">
          {group.title ? <div className="ash-group__title">{group.title}</div> : null}
          {group.tools.map((tool) => {
            const link = linkTo({ tool: tool.name });
            const isContent = tool.name === 'structure';
            return (
              <div key={tool.name}>
                <NavItem
                  href={link.href}
                  onClick={go(link)}
                  current={where.tool === tool.name && !(isContent && where.pane)}
                  Icon={SHELL_ICONS[tool.name] ?? DocumentIcon}
                >
                  {tool.title}
                </NavItem>
                {isContent && where.tool === 'structure' ? (
                  <div className="ash-subs">
                    {CONTENT_LINKS.map((item) => {
                      const sub = linkTo({ pane: item.pane });
                      return (
                        <NavItem
                          key={item.pane}
                          sub
                          href={sub.href}
                          onClick={go(sub)}
                          current={where.tool === 'structure' && where.pane === item.pane}
                        >
                          {item.title}
                        </NavItem>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
      {variant === 'drawer' ? <FootLinks tools={tools} onNavigate={onNavigate} /> : null}
    </nav>
  );
}

/** Site Guide and "View the website": the rail's foot, and the drawer's last group. */
function FootLinks({ tools, onNavigate }: { tools: Tool[]; onNavigate?: () => void }) {
  const linkTo = useStudioLink();
  const where = useWhere();
  const foot = tools.filter((t) => SHELL_FOOT_TOOLS.includes(t.name));
  return (
    <div className="ash-group ash-group--foot">
      {foot.map((tool) => {
        const link = linkTo({ tool: tool.name });
        return (
          <NavItem
            key={tool.name}
            href={link.href}
            onClick={(e) => {
              link.onClick(e);
              onNavigate?.();
            }}
            current={where.tool === tool.name}
            Icon={SHELL_ICONS[tool.name] ?? DocumentIcon}
          >
            {tool.title}
          </NavItem>
        );
      })}
      <NavItem href={siteHome()} external Icon={EarthGlobeIcon}>
        View the website
      </NavItem>
    </div>
  );
}

// -----------------------------------------------------------------------------
// The rail
// -----------------------------------------------------------------------------

function Rail() {
  const { tools } = useWorkspace();
  const linkTo = useStudioLink();
  const home = linkTo({ tool: 'home' });
  const today = useToday();

  return (
    <aside className="ash-rail" aria-label="Studio menu">
      <a href={home.href} onClick={home.onClick} className="ash-brand">
        <span className="ash-brand__mark" aria-hidden>
          <img src="/studio-banner/mark.svg" alt="" draggable={false} />
        </span>
        <span className="ash-brand__words">
          <span className="ash-brand__name">{BRAND_LINES.name}</span>
          <span className="ash-brand__place">{BRAND_LINES.place}</span>
        </span>
      </a>
      <div className="ash-rail__scroll">
        <ToolList tools={tools} variant="rail" />
      </div>
      <div className="ash-rail__foot">
        <FootLinks tools={tools} />
        <div className="ash-today">
          <span className="ash-today__label">Today</span>
          <span className="ash-today__date">{today}</span>
        </div>
      </div>
    </aside>
  );
}

// -----------------------------------------------------------------------------
// The top bar's lead: where you are, and a search box that says what it finds
// -----------------------------------------------------------------------------

function useScreenTitle(): string {
  const { tools } = useWorkspace();
  const where = useWhere();
  if (where.tool === 'structure' && where.pane) {
    return CONTENT_LINKS.find((c) => c.pane === where.pane)?.title ?? 'Content';
  }
  return tools.find((t) => t.name === where.tool)?.title ?? 'Home';
}

/** Opens Sanity's own search by pressing its (visually hidden) search button. */
function openSanitySearch() {
  const button = document.querySelector<HTMLButtonElement>('[data-testid="studio-search"]');
  button?.click();
}

function BarLead() {
  const title = useScreenTitle();
  const today = useToday();
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <div className="ash-bar__lead">
      <div className="ash-bar__where">
        <span className="ash-bar__title">{title}</span>
        <span className="ash-bar__date">{today}</span>
      </div>
      <button type="button" className="ash-search" onClick={openSanitySearch}>
        <span className="ash-search__icon" aria-hidden>
          <SearchIcon />
        </span>
        <span className="ash-search__text">Search pages, sermons and more</span>
        <kbd className="ash-search__keys">{mac ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
    </div>
  );
}

// -----------------------------------------------------------------------------
// The plugin
// -----------------------------------------------------------------------------

export interface ShellThemes {
  /** The Studio's own light theme (the one passed to defineConfig). */
  light: RootTheme;
  /** The brick chrome theme (buildChromeTheme). Kept for callers; the rail draws itself. */
  chrome: RootTheme;
}

export const auburnShell = definePlugin<ShellThemes>(() => {
  function ShellLayout(props: LayoutProps) {
    const wide = useWide();
    return (
      <div data-auburn-shell="" className="auburn-shell" data-wide={wide ? '' : undefined}>
        <style>{SHELL_CSS}</style>
        {wide && <Rail />}
        <div className="auburn-shell__main">{props.renderDefault(props)}</div>
      </div>
    );
  }

  function ShellToolMenu(props: ToolMenuProps) {
    // Wide: the rail has the tools, so the top bar's tab row draws nothing.
    if (props.context === 'topbar') return <></>;
    // Phone drawer: the same groups, closing the drawer on a tap.
    return <ToolList tools={props.tools} onNavigate={props.closeSidebar} variant="drawer" />;
  }

  return {
    name: 'auburn-shell',
    studio: { components: { layout: ShellLayout, toolMenu: ShellToolMenu } },
  };
});

/**
 * The root navbar (sanity.config.ts). Wide: the light theme, led by where you are and a
 * labelled search box; Sanity's own bar (create, drafts, help, account) follows. Phone:
 * the brick bar with the wordmark, as before.
 */
export function makeShellNavbar(light: RootTheme) {
  return function ShellNavbar(props: NavbarProps) {
    const wide = useWide();
    // Phones: the same light bar as wide screens, without the lead (no room).
    // Sanity's own row keeps the menu button, mark, create, Drafts and search.
    if (!wide)
      return (
        <ThemeProvider theme={light} scheme="light">
          <div className="auburn-shell__bar auburn-shell__bar--phone">
            <div className="ash-bar__sanity">{props.renderDefault(props)}</div>
          </div>
        </ThemeProvider>
      );
    return (
      <ThemeProvider theme={light} scheme="light">
        <div className="auburn-shell__bar">
          <BarLead />
          <div className="ash-bar__sanity">{props.renderDefault(props)}</div>
        </div>
      </ThemeProvider>
    );
  };
}
