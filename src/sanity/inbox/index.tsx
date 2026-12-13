// Safe to edit by hand
// =============================================================================
// auburnInbox: the Inbox and Contacts tools (FBC Auburn, 2026-12-13)
// =============================================================================
// Adds two tools, "Inbox" (InboxTool) and "Contacts" (ContactsTool), and turns
// the old Messages, RSVPs and Requests tools into doorways: their screens now
// open the Inbox with the matching kind picked (Messages, RSVPs, Team requests),
// so a saved link, a guide link or a Home card that points at them still lands
// in the right place. The old tools stay registered (hidden from the sidebar and
// the command palette by SHELL_HIDDEN in AuburnShell.tsx) for exactly that, and
// because the bell and Home ask "does this person have that tool?".
//
// Register in sanity.config.ts AFTER ncsWorkflowTools, ncsMailTools and
// ncsRequests (so their tools exist to be swapped) and BEFORE ncsStudioKit (so the
// kit's tool order and staff view place "inbox" and "contacts", kit.config.ts).
// Needs migrations/0007_contacts.sql; without it both screens say "not switched on".
// docs/agent/studio-inbox.md and docs/agent/studio-contacts.md.
// =============================================================================
import { useEffect } from 'react';
import { definePlugin, useWorkspace } from 'sanity';
import { useRouter } from 'sanity/router';
import { InboxIcon } from '@sanity/icons/Inbox';
import { UserIcon } from '@sanity/icons/User';
import type { InboxKind } from '../../lib/studio-inbox';
import { CONTACTS_TOOL, INBOX_TOOL, openInboxWith } from './api';
import { ContactsTool } from './ContactsTool';
import { InboxTool } from './InboxTool';

/** The old tools, and the kind the Inbox opens with in their place. */
export const OLD_TOOLS: Record<string, InboxKind> = {
  messages: 'message',
  rsvps: 'rsvp',
  requests: 'task',
};

function doorway(kind: InboxKind) {
  return function OldToolDoorway() {
    const router = useRouter();
    const { basePath } = useWorkspace();
    useEffect(() => {
      openInboxWith({ kind });
      router.navigateUrl({ path: `${basePath}/${INBOX_TOOL}`, replace: true });
    }, [router, basePath]);
    return null;
  };
}

export const auburnInbox = definePlugin({
  name: 'auburn-inbox',
  tools: (prev) => {
    const swapped = prev.map((t) =>
      OLD_TOOLS[t.name] ? { ...t, component: doorway(OLD_TOOLS[t.name]) } : t,
    );
    const add = [
      { name: INBOX_TOOL, title: 'Inbox', icon: InboxIcon, component: InboxTool },
      { name: CONTACTS_TOOL, title: 'Contacts', icon: UserIcon, component: ContactsTool },
    ].filter((t) => !swapped.some((x) => x.name === t.name));
    return [...swapped, ...add];
  },
});
