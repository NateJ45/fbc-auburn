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
//   - navbar:   the top bar is drawn in the LIGHT theme. Wide: led by where
//               you are (title, and "Content / Pages" crumbs inside Content),
//               a labelled search box, Sanity's own icons, then a solid "New"
//               menu and the account menu (BarMenus.tsx). Phone: Sanity's row,
//               a round + and the avatar.
//   - tools:    Home's component is Auburn's own calm Home (home/AuburnHome.tsx)
//               in place of the kit's, when sanity.config.ts passes `kit`.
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

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  definePlugin,
  useWorkspace,
  type LayoutProps,
  type NavbarProps,
  type Tool,
  type ToolMenuProps,
} from 'sanity';
import { useRouterState } from 'sanity/router';
import { previewFieldKey } from '../../lib/studio-phone-preview';
import { ThemeProvider, useMediaIndex } from '@sanity/ui';
import type { RootTheme } from '@sanity/ui/theme';
import { ActivityIcon } from '@sanity/icons/Activity';
import { BarChartIcon } from '@sanity/icons/BarChart';
import { BoltIcon } from '@sanity/icons/Bolt';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { CodeIcon } from '@sanity/icons/Code';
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
import { DoubleChevronLeftIcon } from '@sanity/icons/DoubleChevronLeft';
import { DoubleChevronRightIcon } from '@sanity/icons/DoubleChevronRight';
import { SunIcon } from '@sanity/icons/Sun';
import { TaskIcon } from '@sanity/icons/Task';
import { InboxIcon } from '@sanity/icons/Inbox';
import { UserIcon } from '@sanity/icons/User';
import { ClipboardIcon } from '@sanity/icons/Clipboard';
import { useInboxNewCount } from '../inbox/api';
import { PlugIcon } from '@sanity/icons/Plug';
import { UsersIcon } from '@sanity/icons/Users';
import { useStudioLink } from '../kit/shared';
import { todayLine } from '../../lib/studio-home';
import { deskTypeIcon } from './deskIcons';
import { shortLabel } from '../../lib/church-facts';
import {
  OVERVIEW_PANE,
  parseIntentGroup,
  sidebarTarget,
  tableForType,
} from '../../lib/studio-desk-nav';
import {
  useComingSunday,
  useContentCounts,
  useDocTitle,
  useDraftCount,
  useRecentDocs,
  type RecentDoc,
} from './shellData';
import brand from '../../../brand/brand.config.json';
import { SHELL_CSS } from './shell.css';
import { ONE_LOOK_CSS } from './oneLook.css';
import { PublishMoment } from './PublishMoment';
import { ScreenMotion, useOpeningTitle, usePlaces, useResumeLink } from '../ui/screenMotion';
import type { Places } from '../../lib/studio-motion';
import { CommandPalette, PALETTE_OPEN_EVENT } from './CommandPalette';
import { AccountMenu, NewMenu, NotificationBell } from './BarMenus';
import { makeAuburnHome } from '../home/AuburnHome';
import type { KitConfig } from '../kit/types';
import { ShortcutsSheet, openShortcuts } from './ShortcutsSheet';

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
  {
    title: 'Edit the website',
    tools: ['sunday', 'quick-update', 'structure', 'calendar', 'presentation', 'media'],
  },
  { title: 'Share with the church', tools: ['inbox', 'contacts', 'rota'] },
  { title: 'Keep it running', tools: ['checkup', 'report', 'accounts', 'people'] },
];

/** Pinned at the foot of the rail, under the groups. */
export const SHELL_FOOT_TOOLS = ['site-guide'];

/** The desk's own lists, shown under Content (ids from src/sanity/structure.ts). */
export const CONTENT_LINKS: { pane: string; title: string; type?: string }[] = [
  { pane: 'pages', title: 'Pages', type: 'page' },
  { pane: 'sermons', title: 'Sermons', type: 'sermon' },
  { pane: 'events', title: 'Events', type: 'event' },
  { pane: 'journal', title: 'News and notes', type: 'journalEntry' },
  { pane: 'content', title: 'Questions and notices' },
  // Not "People": that is the editor accounts tool under Keep it running.
  { pane: 'people', title: 'Staff and leaders', type: 'person' },
  { pane: 'downloads', title: 'Downloads', type: 'download' },
];

/** The lists that hold one kind of document get a count beside their name. */
const CONTENT_TYPES = Object.fromEntries(
  CONTENT_LINKS.flatMap((c) => (c.type ? [[c.pane, c.type]] : [])),
) as Record<string, string>;

/** One line icon per tool. A tool not listed falls back to a page icon. */
export const SHELL_ICONS: Record<string, ComponentType> = {
  home: HomeIcon,
  sunday: SunIcon,
  calendar: CalendarIcon,
  requests: TaskIcon,
  'quick-update': BoltIcon,
  structure: DocumentsIcon,
  presentation: EyeOpenIcon,
  media: ImagesIcon,
  inbox: InboxIcon,
  contacts: UserIcon,
  rota: ClipboardIcon,
  messages: EnvelopeIcon,
  rsvps: CalendarIcon,
  checkup: ActivityIcon,
  report: BarChartIcon,
  people: UsersIcon,
  accounts: PlugIcon,
  'site-guide': HelpCircleIcon,
  vision: CodeIcon,
};

/** One line on what each tool is for: the hover hint in the rail (safe to edit). */
export const SHELL_HINTS: Record<string, string> = {
  home: 'What needs doing this week, and what is coming up',
  sunday: 'Get the coming Sunday ready: sermon, bulletin, notices, live link',
  calendar: 'Everything dated, a month at a glance',
  requests: 'To-dos for the team, and changes waiting for approval',
  'quick-update': 'Change a time, add a notice or post a photo in a minute',
  structure: 'Every page, sermon, post and list on the website',
  presentation: 'Edit while you look at the real page',
  media: 'Every photo and file you have uploaded',
  inbox: 'Messages, prayer requests, RSVPs, forms and team requests in one place',
  contacts: 'Everyone who has reached the church through the website, one card each',
  rota: 'Who is serving at each service: greeters, sound, slides, nursery and more',
  messages: 'What people sent through the website forms',
  rsvps: 'Who is coming to each event',
  checkup: 'Things on the website that need a look',
  report: 'How many people visited, and what they read',
  people: 'Who can sign in, and what each person can do',
  accounts: 'The services the website uses, who holds each login, and renewals',
  'site-guide': 'How to do things, step by step',
};

/**
 * Tools the rail never lists. 'schedules' is Sanity's Scheduled Publishing screen, which
 * only says it is not enabled (the site schedules with its own field; sanity.config.ts).
 * 'messages', 'rsvps' and 'requests' are doorways into the Inbox since 2026-12-13
 * (src/sanity/inbox/index.tsx): they stay registered so old links land, but never listed.
 */
export const SHELL_HIDDEN = new Set(['schedules', 'messages', 'rsvps', 'requests']);

/**
 * The lockup's two lines, from brand.config.json (never typed here), set as the logo sets
 * them (brand/logo/): the name up to and including " of " in small caps ("First Baptist
 * Church of"), then the place, large ("Auburn"). `name` is the whole name, for the tooltip.
 */
const BRAND_LINES = (() => {
  const [lead, place] = brand.name.split(/ of (?=[^ ]+$)/);
  return {
    name: brand.name,
    lead: place ? `${lead} of` : '',
    place: place || brand.name,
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
export function useWhere() {
  const state = useRouterState() as { tool?: string } | undefined;
  const path =
    typeof window === 'undefined'
      ? ''
      : window.location.hash.startsWith('#/')
        ? window.location.hash.slice(1)
        : window.location.pathname;
  // The open document is the last ';' step of a Content address ("sermons;abc123,view=preview").
  const steps = /\/structure\/([^/]+)/.exec(decodeURIComponent(path))?.[1].split(';') ?? [];
  const last =
    steps.length > 1
      ? steps[steps.length - 1].split(',')[0].replace(/^__(edit|resolve)__/, '')
      : '';
  // A document opened by intent ("__edit__<id>,type=sermon": a New button, the New menu) is
  // the only step: its list is its type's table, so the crumbs say "Sermons", not "Content".
  const intent = parseIntentGroup(steps[0]);
  const intentPane = intent ? tableForType(intent.type)?.[0] : undefined;
  return {
    tool: state?.tool,
    pane: intentPane ?? /\/structure\/([^/;,]+)/.exec(path)?.[1],
    doc: last || intent?.id || undefined,
    /** Opened by intent (a New button): no list before it in the address, so it may have no title yet. */
    intent: Boolean(intentPane),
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
// Collapsing the rail (wide screens): icons only, remembered per browser, Ctrl/Cmd+\ toggles
// -----------------------------------------------------------------------------

const COLLAPSE_KEY = 'auburn-rail-collapsed';
const CollapsedContext = createContext(false);

function useCollapseState(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const toggle = useCallback(() => {
    setCollapsed((c) => {
      try {
        window.localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1');
      } catch {
        /* private mode: still toggles for this visit */
      }
      return !c;
    });
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);
  return [collapsed, toggle];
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
  hint,
  badge,
  trail,
  tour,
  children,
}: {
  hint?: string;
  /** A tour anchor (data-tour) so a Studio tour can point at this link. */
  tour?: string;
  /** A count beside the label; 0 or null draws nothing. */
  badge?: { count: number | null; label: string; tone?: 'alert' | 'quiet' };
  /** Small text at the right edge (a time, for Recently edited). */
  trail?: string;
  href: string;
  onClick?: (e: MouseEvent) => void;
  current?: boolean;
  Icon?: ComponentType;
  sub?: boolean;
  external?: boolean;
  children: ReactNode;
}) {
  // Collapsed, the label is hidden visually, so the hover hint leads with it.
  const collapsed = useContext(CollapsedContext);
  const label = typeof children === 'string' ? children : undefined;
  const tip = collapsed && label ? (hint ? `${label}: ${hint}` : label) : hint;
  return (
    <a
      href={href}
      onClick={onClick}
      className={sub ? 'ash-item ash-item--sub' : 'ash-item'}
      aria-current={current ? 'page' : undefined}
      data-tour={tour}
      title={tip}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
    >
      {Icon ? (
        <span className="ash-item__icon" aria-hidden>
          <Icon />
        </span>
      ) : null}
      <span className="ash-item__label">{children}</span>
      {badge && badge.count ? (
        <span
          className={`ash-badge ash-badge--${badge.tone ?? 'quiet'}`}
          aria-label={`${badge.count} ${badge.label}`}
          title={`${badge.count} ${badge.label}`}
        >
          {badge.count > 99 ? '99+' : badge.count}
        </span>
      ) : null}
      {trail ? (
        <span className="ash-item__time" aria-hidden>
          {trail}
        </span>
      ) : null}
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
  places,
}: {
  tools: Tool[];
  /** Where this person last was in each tool (the rail only; a phone starts at the front). */
  places?: Places;
  onNavigate?: () => void;
  variant: 'rail' | 'drawer';
}) {
  const linkTo = useStudioLink();
  const resume = useResumeLink(places);
  const where = useWhere();
  const drafts = useDraftCount();
  const newItems = useInboxNewCount(tools.some((t) => t.name === 'inbox'));
  const counts = useContentCounts(CONTENT_TYPES);
  const badges: Record<string, NonNullable<Parameters<typeof NavItem>[0]['badge']>> = {
    structure: {
      count: drafts,
      label: drafts === 1 ? 'change not published yet' : 'changes not published yet',
    },
    inbox: {
      count: newItems,
      label: newItems === 1 ? 'new item in the Inbox' : 'new items in the Inbox',
      tone: 'alert',
    },
  };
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
            // From another tool, back to where you were; pressed again, the tool's front page.
            const link = resume(tool.name, where.tool) ?? linkTo({ tool: tool.name });
            const isContent = tool.name === 'structure';
            return (
              <div key={tool.name}>
                <NavItem
                  href={link.href}
                  onClick={go(link)}
                  current={
                    where.tool === tool.name &&
                    !(isContent && where.pane && where.pane !== OVERVIEW_PANE)
                  }
                  Icon={SHELL_ICONS[tool.name] ?? DocumentIcon}
                  hint={SHELL_HINTS[tool.name]}
                  badge={badges[tool.name]}
                  tour={`tool-${tool.name}`}
                >
                  {tool.title}
                </NavItem>
                {isContent && where.tool === 'structure' ? (
                  <div className="ash-subs">
                    {CONTENT_LINKS.map((item) => {
                      // Straight to the folder's table ('sermons;sermon'), not the folder's
                      // own thin list (src/lib/studio-desk-nav.ts).
                      const sub = linkTo({ pane: sidebarTarget(item.pane) });
                      return (
                        <NavItem
                          key={item.pane}
                          sub
                          href={sub.href}
                          onClick={go(sub)}
                          current={where.tool === 'structure' && where.pane === item.pane}
                          trail={counts?.[item.pane] ? String(counts[item.pane].total) : undefined}
                          hint={
                            counts?.[item.pane]
                              ? `${counts[item.pane].total} on the website${counts[item.pane].drafts ? `, ${counts[item.pane].drafts} waiting to publish` : ''}`
                              : undefined
                          }
                          badge={{
                            count: counts?.[item.pane]?.drafts ?? null,
                            label: 'waiting to publish',
                          }}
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
      {tools.some((t) => t.name === 'structure') ? <RecentGroup onNavigate={onNavigate} /> : null}
      {variant === 'drawer' ? (
        <>
          <FootLinks tools={tools} onNavigate={onNavigate} />
          <SundayCard />
        </>
      ) : null}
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
            hint={SHELL_HINTS[tool.name]}
            tour={`tool-${tool.name}`}
          >
            {tool.title}
          </NavItem>
        );
      })}
      <NavItem
        href={siteHome()}
        external
        Icon={EarthGlobeIcon}
        hint="Open the live website in a new tab"
      >
        View the website
      </NavItem>
    </div>
  );
}

/** "3m", "2h", "5d": short enough for the edge of a rail row. */
function shortAgo(iso: string, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** The last few documents changed, one tap from anywhere. */
function RecentGroup({ onNavigate }: { onNavigate?: () => void }) {
  const linkTo = useStudioLink();
  const recent = useRecentDocs(4);
  if (recent.length === 0) return null;
  const hint = (d: RecentDoc) =>
    `${d.name}, changed ${new Date(d.updatedAt).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}${d.draft ? ' (not published yet)' : ''}`;
  return (
    <div className="ash-group ash-group--recent">
      <div className="ash-group__title">Recently edited</div>
      {recent.map((d) => {
        const link = linkTo({ doc: d.id, type: d.type });
        const Icon = deskTypeIcon(d.type) as ComponentType;
        return (
          <NavItem
            key={d.id}
            href={link.href}
            onClick={(e) => {
              link.onClick(e);
              onNavigate?.();
            }}
            Icon={Icon}
            hint={hint(d)}
            trail={shortAgo(d.updatedAt)}
          >
            {d.name}
            {d.draft ? <span className="ash-item__draft"> · draft</span> : null}
          </NavItem>
        );
      })}
    </div>
  );
}

/** The coming Sunday from Church facts, with any change for that date made. */
function SundayCard() {
  const sunday = useComingSunday();
  if (!sunday) return null;
  const times = sunday.services.map((s) => `${shortLabel(s.label)} ${s.timeLabel}`);
  return (
    <div className={sunday.changed ? 'ash-sunday ash-sunday--changed' : 'ash-sunday'}>
      <span className="ash-sunday__label">
        {sunday.isToday ? 'Today' : 'This Sunday'}
        {sunday.changed ? <span className="ash-sunday__flag">Changed</span> : null}
      </span>
      <span className="ash-sunday__date">{sunday.dateLabel.replace(/^Sunday, /, '')}</span>
      {times.length ? (
        <ul className="ash-sunday__times">
          {times.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      ) : (
        <span className="ash-sunday__note">No gatherings that day</span>
      )}
      {sunday.change ? <span className="ash-sunday__note">{sunday.change}</span> : null}
    </div>
  );
}

// -----------------------------------------------------------------------------
// The rail
// -----------------------------------------------------------------------------

function Rail({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const places = usePlaces();
  const { tools } = useWorkspace();
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  const keys = mac ? '⌘ \\' : 'Ctrl \\';
  const linkTo = useStudioLink();
  const home = linkTo({ tool: 'home' });

  return (
    <aside className="ash-rail" aria-label="Studio menu" data-tour="shell-rail">
      <a
        href={home.href}
        onClick={home.onClick}
        className="ash-brand"
        title={collapsed ? `${BRAND_LINES.name}: Home` : undefined}
      >
        <span className="ash-brand__mark" aria-hidden>
          <img src="/studio-banner/mark-tiny.svg" alt="" draggable={false} />
        </span>
        <span className="ash-brand__words">
          {BRAND_LINES.lead && <span className="ash-brand__lead">{BRAND_LINES.lead}</span>}
          <span className="ash-brand__name">{BRAND_LINES.place}</span>
        </span>
      </a>
      <div className="ash-rail__scroll">
        <ToolList tools={tools} variant="rail" places={places} />
      </div>
      <div className="ash-rail__foot">
        <FootLinks tools={tools} />
        <SundayCard />
        <button
          type="button"
          className="ash-collapse"
          data-tour="shell-collapse"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand the menu' : 'Collapse the menu'}
          title={`${collapsed ? 'Expand' : 'Collapse'} the menu (${keys})`}
        >
          <span className="ash-collapse__icon" aria-hidden>
            {collapsed ? <DoubleChevronRightIcon /> : <DoubleChevronLeftIcon />}
          </span>
          <span className="ash-collapse__label">Collapse menu</span>
          <kbd className="ash-collapse__keys">{keys}</kbd>
        </button>
        <button
          type="button"
          className="ash-shortcuts"
          onClick={openShortcuts}
          title="Keyboard shortcuts (?)"
        >
          <span className="ash-shortcuts__label">Keyboard shortcuts</span>
          <kbd className="ash-shortcuts__key">?</kbd>
        </button>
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

/** Opens the command palette, which keeps Sanity's own search as "Search all content...". */
/**
 * The Drafts / Published pill: only its small arrow is a button, and the word beside it is plain
 * text, so a tap on "Drafts" did nothing (2026-12-13, seen on a phone). A press anywhere on the
 * pill presses the arrow.
 */
function pressPerspectivePill(target: EventTarget | null) {
  const pill = (target as HTMLElement | null)?.closest?.('[data-ui="ReleasesNav"]');
  if (!pill || (target as HTMLElement).closest('button, a')) return;
  pill.querySelector<HTMLButtonElement>('[data-ui="MenuButton"]')?.click();
}

function openPalette() {
  window.dispatchEvent(new Event(PALETTE_OPEN_EVENT));
}

/**
 * Phones (2026-12-13): the bar has no search box, so Sanity's magnifying glass is the way in. It opens
 * the same command palette the wide box does (a full-screen sheet on a phone; "Search all content..."
 * in it still reaches Sanity's own search). The menu button and the glass also get the tour's
 * anchor names, so the tour can point at them instead of falling back to a note in the middle.
 */
function PhoneBarHooks({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mark = () => {
      // The first button in Sanity's row is the one that opens the phone menu.
      root.querySelector<HTMLElement>('button')?.setAttribute('data-tour', 'shell-rail');
      root
        .querySelector<HTMLElement>('[data-testid="studio-search"]')
        ?.setAttribute('data-tour', 'shell-search');
    };
    mark();
    const seen = new MutationObserver(mark);
    seen.observe(root, { childList: true, subtree: true });
    return () => seen.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="ash-bar__sanity"
      onClick={(e) => pressPerspectivePill(e.target)}
      onClickCapture={(e) => {
        const hit = (e.target as HTMLElement).closest('[data-testid="studio-search"]');
        if (!hit || document.documentElement.dataset.ashSearchPass) return;
        e.preventDefault();
        e.stopPropagation();
        openPalette();
      }}
    >
      {children}
    </div>
  );
}

/**
 * Is the page's own heading, saying the same words as the bar, on screen? Then the bar leaves
 * the name to it and says only the date or the way back; scroll the heading away and the name
 * comes into the bar.
 */
function useHeadingInView(name: string): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const main = document.querySelector('.auburn-shell__main');
    if (!main) return;
    let timer: number | undefined;
    const look = () => {
      timer = undefined;
      const heads = main.querySelectorAll<HTMLElement>('h1');
      setInView(
        [...heads].some((h) => {
          if (h.textContent?.trim() !== name) return false;
          const r = h.getBoundingClientRect();
          return r.height > 0 && r.bottom > 60 && r.top < window.innerHeight;
        }),
      );
    };
    const soon = () => {
      timer ??= window.setTimeout(look, 80);
    };
    look();
    const seen = new MutationObserver(soon);
    seen.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', soon, { capture: true, passive: true });
    window.addEventListener('resize', soon);
    return () => {
      window.clearTimeout(timer);
      seen.disconnect();
      window.removeEventListener('scroll', soon, { capture: true });
      window.removeEventListener('resize', soon);
    };
  }, [name]);
  return inView;
}

function BarLead() {
  const title = useScreenTitle();
  const today = useToday();
  const where = useWhere();
  const linkTo = useStudioLink();
  const { tools } = useWorkspace();
  const docTitle = useDocTitle(where.tool === 'structure' ? where.doc : undefined);
  const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  // Inside Content the small line under the title is the way back: Content, then the list.
  const contentTitle = tools.find((t) => t.name === 'structure')?.title ?? 'Content';
  // Only when there is somewhere to go back to (a known list, or a document open).
  const inContent =
    where.tool === 'structure' &&
    Boolean(where.pane) &&
    (Boolean(docTitle) || where.intent || title !== 'Content');
  const content = linkTo({ tool: 'structure' });
  const list = where.pane ? linkTo({ pane: where.pane }) : null;
  // Opened from a link that names it: those words stand in until the document's own title loads.
  const opening = useOpeningTitle([where.tool, where.pane, where.doc].join('/'), docTitle);
  const name = docTitle ?? opening ?? (where.intent ? 'Untitled' : title);
  const repeated = useHeadingInView(name);
  return (
    <div className="ash-bar__lead">
      <div className="ash-bar__where" data-heading={repeated ? 'in-view' : undefined}>
        <span className="ash-bar__title" data-morph-doc="" title={name}>
          {name}
        </span>
        {inContent ? (
          <nav className="ash-crumbs" aria-label="Where you are">
            <a href={content.href} onClick={content.onClick}>
              {contentTitle}
            </a>
            {(docTitle || where.intent) && list && title !== 'Content' ? (
              <>
                <span className="ash-crumbs__sep" aria-hidden>
                  /
                </span>
                <a href={list.href} onClick={list.onClick}>
                  {title}
                </a>
              </>
            ) : null}
          </nav>
        ) : (
          <span className="ash-bar__date">{today}</span>
        )}
      </div>
      <button type="button" className="ash-search" data-tour="shell-search" onClick={openPalette}>
        <span className="ash-search__icon" aria-hidden>
          <SearchIcon />
        </span>
        <span className="ash-search__text">Search or jump to…</span>
        <kbd className="ash-search__keys">{mac ? '⌘ K' : 'Ctrl K'}</kbd>
      </button>
    </div>
  );
}

// -----------------------------------------------------------------------------
// The plugin
// -----------------------------------------------------------------------------

/**
 * Phones (2026-12-13): Live preview shows one panel at a time (the page, the page list, the editor),
 * switched by Sanity's tab row. A tap on something in the page records what was tapped in the
 * address but leaves the page panel showing, so on a phone nothing seemed to happen. When the
 * tapped field changes, this switches to the editor tab. Moving to another page (no field in the
 * address) and going back to the page tab by hand are left alone.
 */
function PhonePreviewOpener() {
  useRouterState();
  const last = useRef<string | null>(null);
  const key = typeof window === 'undefined' ? null : previewFieldKey(window.location.hash);
  useEffect(() => {
    const before = last.current;
    last.current = key;
    if (!key || key === before) return;
    // The editor tab exists only while Live preview is in its one-panel phone layout.
    window.setTimeout(() => document.getElementById('presentation-narrow-tab-content')?.click(), 0);
  }, [key]);
  return null;
}

export interface ShellThemes {
  /** The Studio's own light theme (the one passed to defineConfig). */
  light: RootTheme;
  /** The brick chrome theme (buildChromeTheme). Kept for callers; the rail draws itself. */
  chrome: RootTheme;
  /** The kit's config: given, Home draws Auburn's own calm Home instead of the kit's. */
  kit?: KitConfig;
}

export const auburnShell = definePlugin<ShellThemes>((options) => {
  const AuburnHome = options?.kit ? makeAuburnHome(options.kit) : null;
  function ShellLayout(props: LayoutProps) {
    const wide = useWide();
    const [collapsed, toggle] = useCollapseState();
    const narrow = wide && collapsed;
    return (
      <ScreenMotion
        data-auburn-shell=""
        className="auburn-shell"
        data-wide={wide ? '' : undefined}
        data-collapsed={narrow ? '' : undefined}
      >
        <style>{SHELL_CSS}</style>
        <style>{ONE_LOOK_CSS}</style>
        <CommandPalette guide={options?.kit?.guide} />
        <ShortcutsSheet />
        <PublishMoment />
        {!wide && <PhonePreviewOpener />}
        {wide && (
          <CollapsedContext.Provider value={narrow}>
            <Rail collapsed={narrow} onToggle={toggle} />
          </CollapsedContext.Provider>
        )}
        <div className="auburn-shell__main">{props.renderDefault(props)}</div>
      </ScreenMotion>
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
    // Registered last, so the kit's Home tool is already in the list: keep its name, title,
    // icon and place, and swap only what it draws.
    tools: (prev) =>
      AuburnHome
        ? prev.map((t) => (t.name === 'home' ? { ...t, component: AuburnHome } : t))
        : prev,
  };
});

/**
 * The root navbar (sanity.config.ts). Wide: the light theme, led by where you are and a
 * labelled search box; Sanity's own icons (drafts, tasks, presence, help) follow, then the
 * New menu and the account menu. Phone: Sanity's row, a round + and the avatar.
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
            <PhoneBarHooks>{props.renderDefault(props)}</PhoneBarHooks>
            <div className="ash-bar__end">
              <NotificationBell />
              <NewMenu compact />
              <AccountMenu />
            </div>
          </div>
        </ThemeProvider>
      );
    return (
      <ThemeProvider theme={light} scheme="light">
        <div className="auburn-shell__bar">
          <BarLead />
          <div className="ash-bar__sanity" onClick={(e) => pressPerspectivePill(e.target)}>
            {props.renderDefault(props)}
          </div>
          <div className="ash-bar__end">
            <NotificationBell />
            <NewMenu />
            <AccountMenu />
          </div>
        </div>
      </ThemeProvider>
    );
  };
}
