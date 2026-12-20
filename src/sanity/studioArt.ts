// Safe to edit by hand
// =============================================================================
// Auburn's large drawings for the Studio (PORTS.md card 249, 2026-12-20)
// =============================================================================
// One drawn object at the top of Home, an empty list, a first step and a finished job. The
// files are in public/studio-art/large/, four for each object (light, dark, and a 48px cut of
// both). The drawings are made in the studio's art folder, so replace a file, never edit one.
//
// `home`, `rest`, `empty`, `first` and `done` show by themselves. Any other object shows only
// when a document type is given it here: an empty Sermons list shows the open Bible, an empty
// Events list the clock tower. Where each one is placed: docs/agent/studio-home-cards.md.
//
// sanity.config.ts hands this to the Studio; the collections bench does the same.
// =============================================================================

import { largeArtFrom } from '../lib/studio-large-art.ts';

export const STUDIO_ART = largeArtFrom('/studio-art/large', undefined, {
  sermon: 'edit',
  event: 'events',
});
