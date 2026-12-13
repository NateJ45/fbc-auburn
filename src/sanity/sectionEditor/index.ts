// Foundation, edit with care.
// =============================================================================
// The section editor (FBC Auburn, 2026-12-12; phase 2 of the Studio editing plan)
// =============================================================================
// Opening a section of a page used to give a narrow popover with one long column
// of fields. Now it opens wide (the array's `modal` option in sections.ts) with:
//
//   - a header: the section's picture, its heading, type, "Section 3 of 9",
//     arrows to the sections either side, and "See it on the page";
//   - its fields in four tabs, Words, Pictures, Look and More;
//   - visual choices (style, side, width, columns) as picture cards;
//   - quieter field chrome (the "..." and comment buttons on hover or focus).
//
// Two pieces, both presentation only (no field is added, renamed or removed,
// so no stored document changes and `npm run typegen` output is the same):
//
//   withSectionEditor(types)  a schema pass in sanity.config.ts that gives each
//                             section type its `groups`, sets each field's
//                             `group`, and swaps the picture-card input onto the
//                             visual choices. The rule is src/lib/section-editor.ts.
//   sectionEditor()           a plugin: the form input that draws the header and
//                             the tab bar, and the stylesheet.
//
// Docs: docs/agent/sanity.md ("The section editor").
// =============================================================================

import { createElement, Fragment, type ComponentType } from 'react';
import { definePlugin, type LayoutProps } from 'sanity';
import { TextIcon } from '@sanity/icons/Text';
import { ImageIcon } from '@sanity/icons/Image';
import { ControlsIcon } from '@sanity/icons/Controls';
import { EllipsisHorizontalIcon } from '@sanity/icons/EllipsisHorizontal';
import { pictureChoiceKey, planSectionGroups, type SectionGroup } from '../../lib/section-editor';
import { makePictureChoiceInput } from './PictureChoiceInput';
import { SECTION_TYPE_NAMES, SectionEditorInput } from './SectionEditorInput';
import { SECTION_EDITOR_CSS } from './sectionEditor.css';

const GROUP_ICONS: Record<SectionGroup, ComponentType> = {
  words: TextIcon,
  pictures: ImageIcon,
  look: ControlsIcon,
  more: EllipsisHorizontalIcon,
};

interface FieldLike {
  name: string;
  group?: string | string[];
  options?: { list?: unknown[] };
  components?: { input?: unknown };
  [k: string]: unknown;
}

interface TypeLike {
  name: string;
  type?: string;
  fields?: FieldLike[];
  groups?: unknown[];
  [k: string]: unknown;
}

/** Give every page-builder section its tabs and picture cards. Other types pass through. */
export function withSectionEditor<T>(types: T[]): T[] {
  return types.map((raw) => {
    const t = raw as unknown as TypeLike;
    if (t.type !== 'object' || !t.name?.endsWith('Section') || !Array.isArray(t.fields)) {
      return raw;
    }
    // A section that already declares its own groups keeps them.
    if (Array.isArray(t.groups) && t.groups.length > 0) return raw;
    SECTION_TYPE_NAMES.add(t.name);
    const plan = planSectionGroups(
      t.name,
      t.fields.map((f) => f.name),
    );
    const fields = t.fields.map((f) => {
      let next: FieldLike = f;
      if (plan && !f.group) next = { ...next, group: plan.fieldGroups[f.name] };
      const key = pictureChoiceKey(t.name, f.name);
      if (key && Array.isArray(f.options?.list) && !f.components?.input) {
        next = { ...next, components: { ...f.components, input: makePictureChoiceInput(key) } };
      }
      return next;
    });
    const groups = plan?.groups.map((g) => ({ ...g, icon: GROUP_ICONS[g.name] }));
    return { ...t, fields, ...(groups ? { groups } : {}) } as unknown as T;
  });
}

/** Draws the stylesheet once, around the whole Studio. */
function SectionEditorStyles(props: LayoutProps) {
  return createElement(
    Fragment,
    null,
    createElement('style', null, SECTION_EDITOR_CSS),
    props.renderDefault(props),
  );
}

export const sectionEditor = definePlugin({
  name: 'auburn-section-editor',
  studio: { components: { layout: SectionEditorStyles } },
  form: { components: { input: SectionEditorInput } },
});
