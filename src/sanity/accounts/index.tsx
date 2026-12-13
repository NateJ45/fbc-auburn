// Safe to edit by hand
// =============================================================================
// auburnAccounts: the "Church accounts" tool (FBC Auburn, 2026-12-13)
// =============================================================================
// One list of the services the website leans on: who holds each login, whether it
// is connected, when it renews. Register it in sanity.config.ts BEFORE ncsStudioKit,
// with the other site plugins, so the kit places it (kit.config.ts toolOrder); the
// rail group and hint are in AuburnShell.tsx (SHELL_GROUPS, SHELL_ICONS, SHELL_HINTS).
// The data is src/config/accounts.ts, the rules src/lib/studio-accounts.ts and the
// screen AccountsTool.tsx. docs/agent/studio-accounts.md.
// =============================================================================
import { definePlugin } from 'sanity';
import { PlugIcon } from '@sanity/icons/Plug';
import { AccountsTool } from './AccountsTool';

export const ACCOUNTS_TOOL = 'accounts';

export const auburnAccounts = definePlugin({
  name: 'auburn-accounts',
  tools: (prev) =>
    prev.some((t) => t.name === ACCOUNTS_TOOL)
      ? prev
      : [
          ...prev,
          {
            name: ACCOUNTS_TOOL,
            title: 'Church accounts',
            icon: PlugIcon,
            component: AccountsTool,
          },
        ],
});
