// Safe to edit by hand
// =============================================================================
// SectionListItem - each row of a page's section list, as a card
// =============================================================================
// The Studio editing plan, phase 1 (docs/agent/studio-editing-plan.md), items 5
// and 6. Registered for every array row by the plugin in ./index.ts, it changes
// only the rows of a sections list that PageBuilderInput drew (the context says
// which list); every other row in the Studio is Sanity's own, untouched.
//
// What a section row gets:
//   - a "+ Add a section here" line above it, which opens the Add a section
//     dialog for that spot (the first row's line is the top of the page);
//   - a card in place of the small preview: a picture of that kind of section,
//     the section's own heading, its kind and number, and the first problem in
//     words with a dot (amber for a warning, red for an error).
//
// HOW. Sanity's own row (drag handle, the "..." menu with duplicate, copy and
// remove, the presence avatars, opening the editor on click) is kept by calling
// renderDefault; only the preview inside it is swapped, through the row's
// inputProps.renderPreview. So moving, duplicating and removing a section work
// exactly as before.
// =============================================================================

import { useContext, useState, type ReactNode } from 'react';
import type { ItemProps, ObjectItemProps, RenderPreviewCallbackProps } from 'sanity';
import { AddIcon } from '@sanity/icons/Add';
import { BlockElementIcon } from '@sanity/icons/BlockElement';
import {
  describeSection,
  sectionHeadline,
  sectionThumbnailPath,
} from '../../../lib/section-picker';
import { SectionListContext, samePath } from './context';
import { useSectionPickerStyles } from './picker.css';

/** The thumbnail, or the type's icon on a tinted tile when there is no picture. */
export function SectionThumb({
  type,
  icon,
  className,
}: {
  type: string;
  icon?: ReactNode;
  className: string;
}) {
  const src = sectionThumbnailPath(type);
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className={`${className} ${className}--icon`} aria-hidden>
        {icon ?? <BlockElementIcon />}
      </span>
    );
  }
  return (
    <span className={className}>
      <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
    </span>
  );
}

function iconOf(schemaType: { icon?: unknown }): ReactNode {
  const Icon = schemaType.icon as React.ComponentType | undefined;
  return typeof Icon === 'function' ? <Icon /> : undefined;
}

export interface Problem {
  level: 'error' | 'warning' | 'info';
  message: string;
}

/**
 * The card drawn inside a row: the picture, the heading (or `title` when the
 * caller draws its own, as a synced section does), "Kind, section 2 of 5", and
 * the first problem in words. Exported for the dev bench too.
 */
export function SectionRowCard(props: {
  type: string;
  name: string;
  headline: string;
  index: number;
  count: number;
  problems: Problem[];
  icon?: ReactNode;
  /** Replaces the picture and the heading (a synced section's own preview). */
  title?: ReactNode;
}) {
  const { type, name, headline, index, count, problems, icon, title } = props;
  const first = problems.find((m) => m.level === 'error') ?? problems[0];
  return (
    <div className="slc-row">
      {!title && <SectionThumb type={type} icon={icon} className="slc-thumb" />}
      <div className="slc-text">
        {title ?? (
          <span className={headline ? 'slc-title' : 'slc-title slc-title--empty'}>
            {headline || 'No heading yet'}
          </span>
        )}
        <span className="slc-meta">
          {name}, section {index + 1} of {count}
        </span>
        {first && (
          <span className="slc-warn" data-level={first.level}>
            {first.message}
            {problems.length > 1 ? ` (and ${problems.length - 1} more)` : ''}
          </span>
        )}
      </div>
    </div>
  );
}

/** The "+ Add a section here" line above a row. Exported for the dev bench too. */
export function AddHereLine({ index, onClick }: { index: number; onClick: () => void }) {
  return (
    <div className="slc-add">
      <button
        type="button"
        onClick={onClick}
        aria-label={
          index === 0 ? 'Add a section at the top' : `Add a section above section ${index + 1}`
        }
      >
        <AddIcon aria-hidden />
        Add a section here
      </button>
    </div>
  );
}

export function SectionListItem(props: ItemProps) {
  const ctx = useContext(SectionListContext);
  useSectionPickerStyles();
  const parent = props.path.slice(0, -1);
  if (!ctx || !samePath(parent, ctx.path) || typeof props.value !== 'object') {
    return props.renderDefault(props);
  }
  const item = props as ObjectItemProps;
  const value = item.value as { _key: string; _type?: string } & Record<string, unknown>;
  const index = props.index;
  const problems = ctx.problemsFor(value._key) as Problem[];

  const renderPreview = (previewProps: RenderPreviewCallbackProps) => {
    const type = value._type ?? previewProps.schemaType.name;
    return (
      <SectionRowCard
        type={type}
        name={describeSection(type, previewProps.schemaType.title).name}
        headline={sectionHeadline(value)}
        index={index}
        count={ctx.count}
        problems={problems}
        icon={iconOf(previewProps.schemaType)}
        // A synced section's words live in the saved section: Sanity's own
        // preview already looks it up, so it draws the name and the icon.
        title={
          type === 'syncedSection'
            ? item.inputProps.renderPreview({ ...previewProps, layout: 'default' })
            : undefined
        }
      />
    );
  };

  return (
    <div>
      {ctx.canAdd && <AddHereLine index={index} onClick={() => ctx.openAt(index)} />}
      {props.renderDefault({
        ...item,
        inputProps: { ...item.inputProps, renderPreview },
      } as ItemProps)}
    </div>
  );
}
