// Foundation, edit with care
// =============================================================================
// "Hide this section": one optional switch on every page-builder section
// (FBC Auburn, 2026-12-12)
// =============================================================================
// An editor can hide a section from visitors and keep everything in it (a
// Christmas notice in January). The field is added HERE, in one place, to every
// object type whose name ends in `Section`, so a section type added later gets it
// without anyone remembering. index.ts runs the whole type list through
// withHiddenField().
//
// Additive only: no existing field is renamed, removed or changed, and there is
// no initial value, so nothing is written to existing content. Absent means
// shown; only an explicit `true` hides (src/lib/section-hidden.ts). The section
// editor puts it in the "More" tab (FIELD_GROUPS in src/lib/section-editor.ts).
// The "Hide from visitors" menu items in the section list and the live preview's
// outline set and unset this same field.
// =============================================================================

import { defineField } from 'sanity';

/** The field's name, shared by the schema, the Studio menus and the renderers. */
export const HIDDEN_FIELD = 'hidden';

export const hiddenField = defineField({
  name: HIDDEN_FIELD,
  title: 'Hide this section',
  type: 'boolean',
  description:
    'Visitors will not see it. Everything in it is kept, and you can show it again any time.',
});

interface TypeLike {
  name?: string;
  type?: string;
  fields?: { name: string }[];
  [k: string]: unknown;
}

/** Add the hide switch to every page-builder section type; other types pass through. */
export function withHiddenField<T>(types: T[]): T[] {
  return types.map((raw) => {
    const t = raw as unknown as TypeLike;
    if (t.type !== 'object' || !t.name?.endsWith('Section') || !Array.isArray(t.fields)) {
      return raw;
    }
    if (t.fields.some((f) => f.name === HIDDEN_FIELD)) return raw;
    return { ...t, fields: [...t.fields, hiddenField] } as unknown as T;
  });
}
