// Safe to edit by hand
// =============================================================================
// auburnCalendar: the "Calendar" tool (FBC Auburn, 2026-12-12)
// =============================================================================
// One month grid of everything dated. Register it in sanity.config.ts BEFORE
// ncsStudioKit, with the other site plugins, so the kit places it (new tools
// land under "More" until a toolOrder entry names them). The tool is
// CalendarTool.tsx; the logic is src/lib/studio-calendar.ts. docs/agent/studio-calendar.md.
// =============================================================================
import { definePlugin } from 'sanity';
import { CalendarIcon } from '@sanity/icons/Calendar';
import { CalendarTool } from './CalendarTool';

export const CALENDAR_TOOL = 'calendar';

export const auburnCalendar = definePlugin({
  name: 'auburn-calendar',
  tools: (prev) =>
    prev.some((t) => t.name === CALENDAR_TOOL)
      ? prev
      : [
          ...prev,
          { name: CALENDAR_TOOL, title: 'Calendar', icon: CalendarIcon, component: CalendarTool },
        ],
});
