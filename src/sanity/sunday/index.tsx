// Foundation, edit with care
// =============================================================================
// auburnSundayBoard - the "This Sunday" tool (Auburn only, 2026-12-12)
// =============================================================================
// One screen for getting ready for the coming Sunday: a checklist worked out
// from the documents (sermon, bulletin, notices, events, times, live link), a
// button to publish the drafts together, and a button that turns the newest
// livestream video into a sermon draft. Doc: docs/agent/sunday-board.md.
//
// Register it BEFORE ncsStudioKit in sanity.config.ts, so the kit's tool order
// and staff view (kit.config.ts `toolOrder` / `staffTools`) can place 'sunday'.
// =============================================================================
import { definePlugin } from 'sanity';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { SundayTool } from './SundayTool';

export const SUNDAY_TOOL = 'sunday';

export const auburnSundayBoard = definePlugin(() => ({
  name: 'auburn-sunday-board',
  tools: (prev) =>
    prev.some((t) => t.name === SUNDAY_TOOL)
      ? prev
      : [
          ...prev,
          { name: SUNDAY_TOOL, title: 'This Sunday', icon: CalendarIcon, component: SundayTool },
        ],
}));
