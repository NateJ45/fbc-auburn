// Foundation, edit with care.
// =============================================================================
// SectionHeader - the top of the wide section editor
// =============================================================================
// When a section of a page opens, this sits above its fields: a picture of the
// section type, the section's own heading (or its type when it has none yet),
// its type, "Section 3 of 9", arrows to the section before and after, and "See
// it on the page", which opens the live preview at that section.
//
// Nothing here writes data. The arrows ask the form to open a sibling section
// (Sanity's own onPathOpen, the same as clicking that row in the list); the link
// is a Studio address that opens the Presentation tool with the section focused,
// which scrolls the preview to it. Inside the Presentation tool already, the link
// becomes "Show it in the preview", which focuses the section there.
// =============================================================================

import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import {
  useFormCallbacks,
  useFormValue,
  useWorkspace,
  type ObjectInputProps,
  type Path,
} from 'sanity';
import { useRouter, useRouterState } from 'sanity/router';
import { ArrowLeftIcon } from '@sanity/icons/ArrowLeft';
import { ArrowRightIcon } from '@sanity/icons/ArrowRight';
import { LaunchIcon } from '@sanity/icons/Launch';
import { EyeOpenIcon } from '@sanity/icons/EyeOpen';
import {
  plainTypeTitle,
  positionLabel,
  presentationIntentHref,
  previewPathFor,
  sectionDisplayName,
  sectionPosition,
} from '../../lib/section-editor';
import { SINGLETON_PREVIEW_PATHS } from '../resolve';
import { sectionThumbnailUrl } from '../schemaTypes/sections';

type KeyedSegment = { _key: string };
const isKeyed = (seg: unknown): seg is KeyedSegment =>
  typeof seg === 'object' && seg !== null && typeof (seg as KeyedSegment)._key === 'string';

/** The picture of the section type, or its icon when there is no picture. */
function Thumb({ type, Icon }: { type: string; Icon?: React.ComponentType }) {
  const url = sectionThumbnailUrl(type);
  const [failed, setFailed] = useState(false);
  return (
    <span className="ase-head__thumb" aria-hidden="true">
      {url && !failed ? (
        <img src={url} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : Icon ? (
        <span className="ase-head__icon">
          <Icon />
        </span>
      ) : null}
    </span>
  );
}

/**
 * Sanity draws a section's dialog inside the document pane, so with the page list
 * open beside it the dialog can be no wider than that pane (about 620px at 1280).
 * This lifts it out to cover the whole editing area (every pane, below the top
 * bar), so the wide editor really is wide. It measures that area and hands the
 * box to the stylesheet as custom properties on the dialog; if there is no pane
 * layout around it (the Presentation tool's panel), nothing changes.
 */
function useWideDialog(ref: React.RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const dialog = ref.current?.closest<HTMLElement>('[data-ui="Dialog"]');
    const area = dialog?.closest<HTMLElement>('[data-ui="PaneLayout"]');
    if (!dialog || !area) return;
    const place = () => {
      const r = area.getBoundingClientRect();
      dialog.style.setProperty('--ase-top', `${Math.round(r.top)}px`);
      dialog.style.setProperty('--ase-left', `${Math.round(r.left)}px`);
      dialog.style.setProperty('--ase-width', `${Math.round(r.width)}px`);
      dialog.style.setProperty('--ase-height', `${Math.round(r.height)}px`);
      dialog.setAttribute('data-ase-wide', '');
    };
    place();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    ro?.observe(area);
    window.addEventListener('resize', place);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', place);
      dialog.removeAttribute('data-ase-wide');
    };
  }, [ref]);
}

export function SectionHeader({ input }: { input: ObjectInputProps }) {
  const { path, schemaType, value } = input;
  const headRef = useRef<HTMLElement>(null);
  useWideDialog(headRef);
  const keySeg = path[path.length - 1];
  const key = isKeyed(keySeg) ? keySeg._key : undefined;
  const arrayPath = path.slice(0, -1) as Path;
  const arrayField = typeof arrayPath[arrayPath.length - 1] === 'string' ? arrayPath : null;

  const items = useFormValue(arrayPath) as Array<{ _key?: string }> | undefined;
  const docId = useFormValue(['_id']) as string | undefined;
  const docType = useFormValue(['_type']) as string | undefined;
  const slug = useFormValue(['slug', 'current']) as string | undefined;
  const { onPathOpen, onPathFocus } = useFormCallbacks();
  const { basePath } = useWorkspace();
  const router = useRouter();
  const tool = useRouterState((s) => (s as { tool?: string }).tool);

  const pos = sectionPosition(items, key);
  const typeTitle = plainTypeTitle(schemaType.title, 'Section');
  const name = sectionDisplayName(value) ?? typeTitle;

  const go = useCallback(
    (k: string | undefined) => {
      if (k) onPathOpen([...arrayPath, { _key: k }]);
    },
    [arrayPath, onPathOpen],
  );

  // "See it on the page": only for a document with a page of its own, and only for a
  // section in the page's top-level list (the path is one array and one key).
  const previewPath = previewPathFor(docType, slug, SINGLETON_PREVIEW_PATHS);
  const topLevel = arrayField && arrayPath.length === 1 && typeof arrayPath[0] === 'string';
  const inPresentation = tool === 'presentation';
  const href =
    !inPresentation && topLevel && previewPath && docId && docType && key
      ? presentationIntentHref({
          basePath,
          id: docId,
          type: docType,
          arrayField: arrayPath[0] as string,
          key,
          previewPath,
        })
      : undefined;

  const openPreview = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!href || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    router.navigateUrl({ path: href });
  };

  return (
    <header ref={headRef} className="ase-head" data-section-editor="">
      <Thumb type={schemaType.name} Icon={schemaType.icon as React.ComponentType | undefined} />
      <div className="ase-head__words">
        <p className="ase-head__name">{name}</p>
        <p className="ase-head__meta">
          <span>{typeTitle}</span>
          {pos && (
            <>
              <span aria-hidden="true" className="ase-head__dot">
                ·
              </span>
              <span>{positionLabel(pos)}</span>
            </>
          )}
        </p>
      </div>
      <div className="ase-head__actions">
        {href && (
          <a className="ase-head__link" href={href} onClick={openPreview}>
            <LaunchIcon aria-hidden="true" />
            <span>See it on the page</span>
          </a>
        )}
        {inPresentation && topLevel && key && (
          <button type="button" className="ase-head__link" onClick={() => onPathFocus(path)}>
            <EyeOpenIcon aria-hidden="true" />
            <span>Show it in the preview</span>
          </button>
        )}
        {pos && pos.total > 1 && (
          <span className="ase-head__steps" role="group" aria-label="Move between sections">
            <button
              type="button"
              className="ase-head__step"
              onClick={() => go(pos.prevKey)}
              disabled={!pos.prevKey}
              aria-label="Previous section"
              title="Previous section"
            >
              <ArrowLeftIcon aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ase-head__step"
              onClick={() => go(pos.nextKey)}
              disabled={!pos.nextKey}
              aria-label="Next section"
              title="Next section"
            >
              <ArrowRightIcon aria-hidden="true" />
            </button>
          </span>
        )}
      </div>
    </header>
  );
}
