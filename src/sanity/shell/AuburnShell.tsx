// Foundation, edit with care (the group names and links are safe to edit)
// =============================================================================
// The Studio's frame: a sidebar on the left, a light top bar (FBC Auburn, 2026-12-12)
// =============================================================================
// Auburn's own, not a starter copy. It borrows the STRUCTURE of the studio's
// Crestview media hub (a dark rail of grouped links on the left, a quiet top bar
// with the date, Home as a dashboard) and draws it in Auburn's brick:
//
//   - layout:   wraps Sanity's whole Studio in a row, the rail on the left.
//   - toolMenu: on a wide screen the rail lists the tools, so Sanity's tab row
//               in the top bar draws nothing. In Sanity's own phone drawer
//               (context 'sidebar') the same groups are drawn, so a phone gets
//               the same words in the same order.
//   - navbar:   on a wide screen the top bar is drawn in the LIGHT theme (the
//               rail carries the brick and the wordmark), with today's date.
//               On a phone it stays exactly as before: brick, Sanity's menu.
//
// "Wide" is Sanity's own rule for showing its tool tabs (media index 3 and up),
// read with the same hook, so the rail and the phone drawer never both show and
// never both hide.
//
// The rail lists whatever tools the workspace has for THIS person: the kit's
// staff view and the People tool already filter them, so a Helper sees only
// their tools. A tool no group names goes under "More". Home's restyle is
// shell.css.ts, scoped to [data-auburn-shell].
// =============================================================================

import { useEffect, useState, type ReactNode } from 'react';
import {
  definePlugin,
  useWorkspace,
  type LayoutProps,
  type NavbarProps,
  type Tool,
  type ToolMenuProps,
} from 'sanity';
import { useRouterState } from 'sanity/router';
import { Box, Card, Flex, Stack, Text, ThemeProvider, useMediaIndex } from '@sanity/ui';
import type { RootTheme } from '@sanity/ui/theme';
import { useStudioLink } from '../kit/shared';
import { StudioWordmarkNavbar } from '../components/StudioLook';
import { todayLine } from '../../lib/studio-home';
import { SHELL_CSS } from './shell.css';

// -----------------------------------------------------------------------------
// The groups (safe to edit: titles, order, which tools sit where)
// -----------------------------------------------------------------------------

interface ShellGroup {
  title: string;
  /** Tool names, in order. Missing tools (staff view, dev-only) are skipped. */
  tools: string[];
}

export const SHELL_GROUPS: ShellGroup[] = [
  { title: 'Every week', tools: ['home', 'quick-update', 'structure', 'presentation', 'media'] },
  { title: 'Share', tools: ['graphics', 'messages', 'rsvps'] },
  { title: 'Look after', tools: ['checkup', 'report', 'people'] },
  { title: 'Help', tools: ['site-guide'] },
];

/** The desk's own lists, shown under Content (ids from src/sanity/structure.ts). */
export const CONTENT_LINKS: { pane: string; title: string }[] = [
  { pane: 'pages', title: 'Pages' },
  { pane: 'sermons', title: 'Sermons' },
  { pane: 'journal', title: 'News and notes' },
  { pane: 'content', title: 'Questions and notices' },
  // Not "People": that is the editor accounts tool under Look after.
  { pane: 'people', title: 'Staff and leaders' },
  { pane: 'downloads', title: 'Downloads' },
];

/**
 * Tools the rail never lists. 'schedules' is Sanity's Scheduled Publishing screen, which
 * only says it is not enabled (the site schedules with its own field; sanity.config.ts).
 */
export const SHELL_HIDDEN = new Set(['schedules']);

const RAIL_WIDTH = 248;

/** Sanity draws its tool tabs in the top bar from media index 3; so does the rail. */
function useWide() {
  return useMediaIndex() >= 3;
}

/** The page's boot data (src/pages/studio/index.astro): the wordmark made for dark grounds. */
function readWordmark(): { src: string; ratio: number | null } | null {
  if (typeof document === 'undefined') return null;
  try {
    const el = document.getElementById('ncs-studio-boot');
    const data = el?.textContent
      ? (JSON.parse(el.textContent) as { wordmark?: { src?: unknown; ratio?: unknown } | null })
      : null;
    const src = data?.wordmark?.src;
    if (typeof src !== 'string' || !src) return null;
    const ratio = Number(data?.wordmark?.ratio);
    return { src, ratio: ratio > 0 && ratio < 20 ? ratio : null };
  } catch {
    return null;
  }
}

/** Tools sorted into the groups above, plus "More" for anything unnamed. */
function groupTools(tools: Tool[]): { title: string; tools: Tool[] }[] {
  const byName = new Map(tools.map((t) => [t.name, t]));
  const placed = new Set<string>();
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
// The list (drawn in the rail on a wide screen, in Sanity's drawer on a phone)
// -----------------------------------------------------------------------------

function NavLink({
  href,
  onClick,
  selected,
  icon,
  sub,
  children,
}: {
  href: string;
  onClick: (e: React.MouseEvent) => void;
  selected: boolean;
  icon?: ReactNode;
  sub?: boolean;
  children: ReactNode;
}) {
  return (
    <Card
      as="a"
      href={href}
      onClick={onClick}
      radius={2}
      paddingY={sub ? 1 : 2}
      paddingLeft={sub ? 5 : 3}
      paddingRight={3}
      selected={selected}
      aria-current={selected ? 'page' : undefined}
      className={sub ? 'auburn-shell__sub' : 'auburn-shell__link'}
    >
      <Flex align="center" gap={3}>
        {!sub && icon ? (
          <Text size={2} aria-hidden>
            {icon}
          </Text>
        ) : null}
        <Box flex={1}>
          <Text size={sub ? 1 : 2} weight={sub ? 'regular' : 'medium'} textOverflow="ellipsis">
            {children}
          </Text>
        </Box>
      </Flex>
    </Card>
  );
}

function ToolList({ tools, onNavigate }: { tools: Tool[]; onNavigate?: () => void }) {
  const linkTo = useStudioLink();
  // Subscribing re-renders the list on every move; the open desk list is read from
  // the address (".../structure/<list>/..."), the same path useStudioLink builds.
  const state = useRouterState() as { tool?: string } | undefined;
  const activeTool = state?.tool;
  const path =
    typeof window === 'undefined'
      ? ''
      : window.location.hash.startsWith('#/')
        ? window.location.hash.slice(1)
        : window.location.pathname;
  const firstPane = /\/structure\/([^/;,]+)/.exec(path)?.[1];
  const go = (link: ReturnType<typeof linkTo>) => (e: React.MouseEvent) => {
    link.onClick(e);
    onNavigate?.();
  };

  return (
    <Stack gap={4} as="nav" aria-label="Studio">
      {groupTools(tools).map((group) => (
        <Stack key={group.title} gap={1}>
          <Box paddingX={3} paddingBottom={1}>
            <Text size={1} muted weight="medium" className="auburn-shell__heading">
              {group.title}
            </Text>
          </Box>
          {group.tools.map((tool) => {
            const link = linkTo({ tool: tool.name });
            const Icon = tool.icon;
            const isContent = tool.name === 'structure';
            return (
              <Stack key={tool.name} gap={1}>
                <NavLink
                  href={link.href}
                  onClick={go(link)}
                  selected={activeTool === tool.name && !(isContent && firstPane)}
                  icon={Icon ? <Icon /> : null}
                >
                  {tool.title}
                </NavLink>
                {isContent &&
                  CONTENT_LINKS.map((item) => {
                    const sub = linkTo({ pane: item.pane });
                    return (
                      <NavLink
                        key={item.pane}
                        sub
                        href={sub.href}
                        onClick={go(sub)}
                        selected={activeTool === 'structure' && firstPane === item.pane}
                      >
                        {item.title}
                      </NavLink>
                    );
                  })}
              </Stack>
            );
          })}
        </Stack>
      ))}
    </Stack>
  );
}

// -----------------------------------------------------------------------------
// The rail
// -----------------------------------------------------------------------------

function Rail({ chrome }: { chrome: RootTheme }) {
  const { tools, title } = useWorkspace();
  const wordmark = readWordmark();
  const linkTo = useStudioLink();
  const home = linkTo({ tool: 'home' });
  // Today's date at the foot, refreshed at midnight (cheap: once a minute).
  const [today, setToday] = useState(() => todayLine(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setToday(todayLine(new Date())), 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ThemeProvider theme={chrome} scheme="dark">
      <Card
        as="aside"
        aria-label="Studio menu"
        className="auburn-shell__rail"
        style={{ width: RAIL_WIDTH, flex: 'none', height: '100%' }}
      >
        <Flex direction="column" style={{ height: '100%' }}>
          <Box paddingX={4} paddingTop={4} paddingBottom={4}>
            <a
              href={home.href}
              onClick={home.onClick}
              className="auburn-shell__brand"
              aria-label={`${title}: Home`}
            >
              {wordmark ? (
                <img
                  src={wordmark.src}
                  alt=""
                  draggable={false}
                  style={{ display: 'block', width: '100%', maxWidth: 200, height: 'auto' }}
                />
              ) : (
                <Text size={3} weight="semibold">
                  {title}
                </Text>
              )}
            </a>
          </Box>
          <Box
            flex={1}
            paddingX={2}
            paddingBottom={4}
            className="auburn-shell__scroll"
            style={{ overflowY: 'auto' }}
          >
            <ToolList tools={tools} />
          </Box>
          <Card borderTop paddingX={4} paddingY={4}>
            <Stack gap={3}>
              <Text size={1} muted>
                Today
              </Text>
              <Text size={2} weight="medium">
                {today}
              </Text>
              <Text size={0} muted>
                Designed by Nixon Creative Studio
              </Text>
            </Stack>
          </Card>
        </Flex>
      </Card>
    </ThemeProvider>
  );
}

// -----------------------------------------------------------------------------
// The plugin
// -----------------------------------------------------------------------------

export interface ShellThemes {
  /** The Studio's own light theme (the one passed to defineConfig). */
  light: RootTheme;
  /** The brick chrome theme (buildChromeTheme), for the rail. */
  chrome: RootTheme;
}

export const auburnShell = definePlugin<ShellThemes>(({ chrome }) => {
  function ShellLayout(props: LayoutProps) {
    const wide = useWide();
    return (
      <div data-auburn-shell="" className="auburn-shell" data-wide={wide ? '' : undefined}>
        <style>{SHELL_CSS}</style>
        {wide && <Rail chrome={chrome} />}
        <div className="auburn-shell__main">{props.renderDefault(props)}</div>
      </div>
    );
  }

  function ShellToolMenu(props: ToolMenuProps) {
    // Wide: the rail has the tools, so the top bar's tab row draws nothing.
    if (props.context === 'topbar') return <></>; // Phone drawer: the same groups, closing the drawer on a tap.
    return (
      <Box paddingY={2}>
        <ToolList tools={props.tools} onNavigate={props.closeSidebar} />
      </Box>
    );
  }

  return {
    name: 'auburn-shell',
    studio: { components: { layout: ShellLayout, toolMenu: ShellToolMenu } },
  };
});

/**
 * The root navbar (sanity.config.ts). Wide: the light theme and the date, no
 * wordmark (the rail has it). Phone: the brick bar with the wordmark, as before.
 */
export function makeShellNavbar(light: RootTheme) {
  return function ShellNavbar(props: NavbarProps) {
    const wide = useWide();
    if (!wide) return StudioWordmarkNavbar(props);
    return (
      <ThemeProvider theme={light} scheme="light">
        <div className="auburn-shell__bar">{props.renderDefault(props)}</div>
      </ThemeProvider>
    );
  };
}
