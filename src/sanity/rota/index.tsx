// Safe to edit by hand
// =============================================================================
// auburnRota: the serving rota tool (FBC Auburn, 2026-12-13)
// =============================================================================
// Adds the "Rota" tool (RotaTool), listed under "Share with the church" in the
// rail (SHELL_GROUPS in src/sanity/shell/AuburnShell.tsx). Register in
// sanity.config.ts BEFORE ncsStudioKit, so the kit's tool order and staff view
// place "rota" (kit.config.ts). Needs migrations/0007, 0008 and 0009; without them the
// screen says it is not switched on. docs/agent/studio-rota.md.
// =============================================================================
import { definePlugin } from 'sanity';
import { ClipboardIcon } from '@sanity/icons/Clipboard';
import { ROTA_TOOL } from '../inbox/api';
import { RotaTool } from './RotaTool';

export const auburnRota = definePlugin({
  name: 'auburn-rota',
  tools: (prev) =>
    prev.some((t) => t.name === ROTA_TOOL)
      ? prev
      : [...prev, { name: ROTA_TOOL, title: 'Rota', icon: ClipboardIcon, component: RotaTool }],
});
