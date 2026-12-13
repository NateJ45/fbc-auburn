// Safe to edit by hand
// =============================================================================
// Two-column editor: each type's card mapping (FBC Auburn, 2026-12-12)
// =============================================================================
// One object per document type. A field named here is drawn in that card on the
// right of a wide editor; every other field stays on the left, in schema order.
// Only presentation: renaming a field here never touches the schema or data. A
// name that does not exist on the type is simply ignored. The rule itself is
// src/lib/editor-layout.ts (unit tested); docs: docs/agent/studio-editor-layout.md.
// =============================================================================

import type { EditorLayoutConfig } from '../../lib/editor-layout';
import { pathForDoc } from '../urls';
import { withTrailingSlash } from '../../lib/href';

export interface TypeEditorLayout {
  cards: EditorLayoutConfig;
  /** The field holding a publish-at time, so the Status pill can say Scheduled. */
  publishAtField?: string;
  /** The field holding an end date, so the Status pill can say Ended. */
  endsAtField?: string;
}

export const EDITOR_LAYOUTS: Record<string, TypeEditorLayout> = {
  sermon: {
    cards: {
      status: ['publishAt'],
      web: ['slug'],
      image: ['picture'],
      organize: ['date', 'series', 'passage'],
    },
    publishAtField: 'publishAt',
  },
  journalEntry: {
    cards: {
      status: ['publishAt'],
      web: ['slug'],
      image: ['coverImage'],
      organize: ['publishedAt', 'categories', 'featured'],
      google: ['seoTitle', 'seoDescription'],
    },
    publishAtField: 'publishAt',
  },
  event: {
    cards: {
      status: ['cancelled'],
      web: ['slug'],
      image: ['image'],
      organize: ['allDay', 'start', 'end', 'days', 'location'],
    },
    endsAtField: 'end',
  },
  announcement: {
    cards: {
      status: ['enabled', 'publishAt'],
      organize: ['style', 'startDate', 'endDate'],
    },
    publishAtField: 'publishAt',
    endsAtField: 'endDate',
  },
  page: {
    cards: {
      status: ['publishAt'],
      web: ['slug'],
      organize: ['addToMainNav', 'navGroup', 'navLabel', 'addToFooter', 'archived'],
      google: ['seoPreview', 'seoTitle', 'seoDescription', 'seoImage', 'hideFromSearch'],
    },
    publishAtField: 'publishAt',
  },
};

/**
 * The document's public address path, or null when it has none yet. Events have
 * their own route (/events/<slug>/) that pathForDoc does not list, because the
 * Presentation tool has no /preview page for them.
 */
export function livePathFor(type: string, doc: { slug?: { current?: string } } | undefined) {
  const slug = doc?.slug?.current;
  if (type === 'event') return slug ? `/events/${slug}/` : null;
  const path = pathForDoc(type, doc);
  return path ? withTrailingSlash(path) : null;
}
