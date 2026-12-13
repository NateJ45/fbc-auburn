// Foundation, edit with care (the menu words and the list of new things are safe to edit)
// =============================================================================
// The top bar's right side: a "New" button and the account menu (FBC Auburn, 2026-12-12)
// =============================================================================
// Modelled on the top bars in Wix, Notion and Plane: one solid "New" button that
// opens a short menu of the things Jacob makes (Sermon, Event, Notice, Page,
// News post, each through Sanity's own create intent, so templates and initial
// values apply), and the person's avatar, which opens their name and role, the
// Site Guide, Keyboard shortcuts, View the website and Sign out.
//
// These replace Sanity's own + button and avatar menu, which the shell hides
// (shell.css.ts). Sanity's Drafts, Tasks, presence and help icons stay.
// On a phone the New button is a round + (same menu) and the avatar stays.
//
// The notification bell (NotificationBell.tsx) is re-exported from here so the bar imports all
// three right-hand controls from one place.
//
// Sign out calls the workspace's own auth store (`useWorkspace().auth.logout`),
// the same call Sanity's avatar menu makes, so the session ends on the server too.
// Menus are @sanity/ui's MenuButton: arrow keys, Escape and focus return built in.
// =============================================================================

import { useCallback, useId, type ComponentType } from 'react';
import { useCurrentUser, useSchema, useWorkspace } from 'sanity';
import { useMediaIndex } from '@sanity/ui';
import { Menu, MenuButton, MenuDivider, MenuItem } from '@sanity/ui/menu';
import { AddIcon } from '@sanity/icons/Add';
import { BellIcon } from '@sanity/icons/Bell';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { ComposeIcon } from '@sanity/icons/Compose';
import { DocumentIcon } from '@sanity/icons/Document';
import { EarthGlobeIcon } from '@sanity/icons/EarthGlobe';
import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { LeaveIcon } from '@sanity/icons/Leave';
import { MicrophoneIcon } from '@sanity/icons/Microphone';
import { ChevronDownIcon } from '@sanity/icons/ChevronDown';
import { ControlsIcon } from '@sanity/icons/Controls';
import { useStudioLink } from '../kit/shared';
import { openShortcuts } from './ShortcutsSheet';

// The bell sits beside New and the avatar (NotificationBell.tsx has the rules and the reads).
export { NotificationBell } from './NotificationBell';

/** What "New" makes: [schema type, menu label, icon]. A type the schema lacks is skipped. */
export const NEW_ITEMS: [string, string, ComponentType][] = [
  ['sermon', 'Sermon', MicrophoneIcon],
  ['event', 'Event', CalendarIcon],
  ['announcement', 'Notice', BellIcon],
  ['page', 'Page', DocumentIcon],
  ['journalEntry', 'News post', ComposeIcon],
];

// No constrainSize: with it Sanity UI wrote max-height: 0 on these two menus on the live Studio
// (2026-12-13), so they opened with nothing showing. Both are short lists that never need a limit.
const POPOVER = { portal: true, placement: 'bottom-end' } as const;

export function NewMenu({ compact }: { compact?: boolean }) {
  const schema = useSchema();
  const linkTo = useStudioLink();
  const id = useId();
  const items = NEW_ITEMS.filter(([type]) => schema.get(type));
  if (items.length === 0) return null;
  return (
    <MenuButton
      id={`ash-new-${id}`}
      popover={POPOVER}
      button={
        compact ? (
          <button
            type="button"
            className="ash-new ash-new--round"
            aria-label="New"
            data-tour="shell-new"
          >
            <AddIcon aria-hidden />
          </button>
        ) : (
          <button type="button" className="ash-new" data-tour="shell-new">
            <AddIcon aria-hidden />
            <span>New</span>
            <ChevronDownIcon aria-hidden className="ash-new__chev" />
          </button>
        )
      }
      menu={
        <Menu aria-label="Make something new" style={{ minWidth: 200 }}>
          {items.map(([type, label, Icon]) => {
            const link = linkTo({ create: type });
            return (
              <MenuItem
                key={type}
                as="a"
                href={link.href}
                onClick={link.onClick}
                icon={Icon}
                text={label}
              />
            );
          })}
        </Menu>
      }
    />
  );
}

/** "Nathan Nixon" -> "NN"; one name -> its first letter. */
function initials(name: string | undefined): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function AccountMenu() {
  const user = useCurrentUser();
  const { auth, tools } = useWorkspace();
  const linkTo = useStudioLink();
  const id = useId();
  const guide = tools.some((t) => t.name === 'site-guide') ? linkTo({ tool: 'site-guide' }) : null;
  const role = user?.roles?.map((r) => r.title || r.name).join(', ');
  // A phone has no keyboard, and its shortcuts sheet is switched off, so the row would do nothing there.
  const wide = useMediaIndex() >= 3;
  const signOut = useCallback(() => {
    void auth.logout?.();
  }, [auth]);
  if (!user) return null;
  return (
    <MenuButton
      id={`ash-account-${id}`}
      popover={POPOVER}
      button={
        <button
          type="button"
          className="ash-avatar"
          data-tour="shell-account"
          aria-label={`Your account: ${user.name ?? 'signed in'}`}
          title={user.name ?? undefined}
        >
          {user.profileImage ? (
            <img src={user.profileImage} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span aria-hidden>{initials(user.name)}</span>
          )}
        </button>
      }
      menu={
        <Menu aria-label="Your account" style={{ minWidth: 240 }}>
          <div className="ash-who">
            <span className="ash-who__name">{user.name}</span>
            {role ? <span className="ash-who__role">{role}</span> : null}
          </div>
          <MenuDivider />
          {guide ? (
            <MenuItem
              as="a"
              href={guide.href}
              onClick={guide.onClick}
              icon={HelpCircleIcon}
              text="Site Guide"
            />
          ) : null}
          {wide ? (
            <MenuItem
              icon={ControlsIcon}
              text="Keyboard shortcuts"
              hotkeys={['?']}
              onClick={openShortcuts}
            />
          ) : null}
          <MenuItem
            as="a"
            href={typeof window === 'undefined' ? '/' : `${window.location.origin}/`}
            target="_blank"
            rel="noopener"
            icon={EarthGlobeIcon}
            text="View the website"
          />
          {auth.logout ? (
            <>
              <MenuDivider />
              <MenuItem icon={LeaveIcon} text="Sign out" tone="critical" onClick={signOut} />
            </>
          ) : null}
        </Menu>
      }
    />
  );
}
