// Foundation, edit with care
// =============================================================================
// ncsRequests - to-dos and "ask to publish" for the Studio (FBC Auburn, 2026-12-12)
// =============================================================================
// Our own stand-in for Sanity's paid Comments, Tasks and approval features.
// One plugin:
//   - the "Requests" tool (RequestsTool);
//   - a "Leave a to-do" action on content documents;
//   - for people in the staff view (Helpers), "Ask to publish" in place of
//     Publish. Administrators keep Publish. A guide rail, not a lock: on the
//     Free plan Sanity's own roles are the only permission, and an
//     administrator marked for the simple view can still switch to the full
//     Studio for a tab.
// Register it BEFORE ncsStudioKit(kitConfig) so the kit's tool order and staff
// view place "requests" (kit.config.ts toolOrder / staffTools). Needs
// migrations/0006_requests.sql applied; without it the tool says "not set up".
// `useOpenRequestCount` (count.ts) is for the sidebar badge.
// =============================================================================
import { definePlugin } from 'sanity';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import type { KitConfig } from '../kit/types';
import { staffViewFor } from '../kit/shared';
import { askToPublishAction, leaveTodoAction } from './RequestDialog';
import { RequestsTool } from './RequestsTool';

export { useOpenRequestCount } from './count';

export const REQUESTS_TOOL = 'requests';

export const ncsRequests = definePlugin<Pick<KitConfig, 'staff'>>((config) => ({
  name: 'ncs-requests',
  tools: (prev) =>
    prev.some((t) => t.name === REQUESTS_TOOL)
      ? prev
      : [
          ...prev,
          {
            name: REQUESTS_TOOL,
            title: 'Requests',
            icon: CheckmarkCircleIcon,
            component: RequestsTool,
          },
        ],
  document: {
    actions: (prev, { currentUser }) => {
      const staff = staffViewFor(currentUser, config);
      const swapped = staff
        ? prev.map((a) => (a.action === 'publish' ? askToPublishAction : a))
        : prev;
      return [...swapped, leaveTodoAction];
    },
  },
}));
