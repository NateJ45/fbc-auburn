// Foundation, edit with care.
//
// The "Ready to publish" plugin (2026-12-12, docs/agent/studio-ready.md): one inspector button and
// one badge on the five types an editor writes day to day. Registered in sanity.config.ts before
// the kit, so "Ready to publish" sits first and the kit's "Before you publish" follows it.

import { definePlugin } from 'sanity';
import { isReadyType } from '../../lib/studio-ready';
import { readyBadge, readyInspector } from './ReadyPanel';

export const readyToPublish = definePlugin({
  name: 'auburn-ready-to-publish',
  document: {
    inspectors: (prev, { documentType }) =>
      isReadyType(documentType) ? [...prev, readyInspector] : prev,
    badges: (prev, { schemaType }) => (isReadyType(schemaType) ? [...prev, readyBadge] : prev),
  },
});
