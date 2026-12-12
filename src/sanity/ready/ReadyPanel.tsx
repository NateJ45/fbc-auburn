// Foundation, edit with care.
//
// "Ready to publish": a document inspector and a badge (2026-12-12, docs/agent/studio-ready.md).
// While someone edits a page, a sermon, a post, an event or a notice, the toolbar shows a
// "Ready to publish" button. It opens a short checklist of what is still to do, each open item
// with a "Show me" that jumps to the field. A small badge by the Published pill says "3 to do".
//
// It sits beside the kit's "Before you publish" (the Checkup's own rules, run against the whole
// site). This one is quicker and per type: the things an editor knows by heart. The rules
// themselves are pure and tested in src/lib/studio-ready.ts. Nothing here blocks Publish or
// writes anything.

import { useMemo } from 'react';
import {
  defineDocumentInspector,
  useEditState,
  type DocumentBadgeComponent,
  type DocumentInspectorProps,
  type Path,
} from 'sanity';
import { useDocumentPane } from 'sanity/structure';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { CloseIcon } from '@sanity/icons/Close';
import { Box, Button, Card, Flex, Text } from '@sanity/ui';
import {
  hasStarted,
  isReadyType,
  openCount,
  readyItems,
  toDoWords,
  type ReadyItem,
} from '../../lib/studio-ready';
import { publishedIdOf } from '../../lib/studio-checkup';
import { AllClear, CheckPath, KitAction, KitScope, type CheckItem } from '../kit/ui';

export const READY_PANEL_NAME = 'auburn-ready-to-publish';

type Doc = Record<string, unknown>;

function ReadyPanel({ documentType, onClose }: DocumentInspectorProps) {
  const pane = useDocumentPane();
  const doc = (pane.value ?? null) as Doc | null;
  const items = useMemo(() => readyItems(documentType, doc), [documentType, doc]);
  const open = openCount(items);

  // Open the field, and focus it so the editor can type straight away.
  const show = (item: ReadyItem) => {
    if (!item.path) return;
    const path = item.path as Path;
    pane.onPathOpen(path);
    pane.onFocus(path);
  };

  const rows: CheckItem[] = items.map((item) => ({
    id: item.id,
    title: item.title,
    detail: item.detail,
    done: item.done,
    action: item.path ? <KitAction onClick={() => show(item)}>Show me</KitAction> : undefined,
  }));

  return (
    <Flex direction="column" height="fill" style={{ minHeight: 0 }}>
      <Card borderBottom paddingX={4} paddingY={3} style={{ flexShrink: 0 }}>
        <Flex align="center" gap={2}>
          <Box flex={1}>
            <Text size={1} weight="semibold">
              Ready to publish
            </Text>
          </Box>
          <Button
            icon={CloseIcon}
            mode="bleed"
            onClick={onClose}
            aria-label="Close"
            title="Close"
          />
        </Flex>
      </Card>
      <Box flex={1} padding={4} style={{ overflowY: 'auto' }}>
        <KitScope>
          <div style={{ display: 'grid', gap: 16, fontSize: 15 }}>
            <p className="ui-muted" style={{ lineHeight: 1.6 }}>
              {open
                ? `${open === 1 ? 'One thing is' : `${open} things are`} still to do. Nothing here stops you publishing; it is a last look.`
                : 'Everything on the list is done.'}
            </p>
            {!open && items.length > 0 && (
              <AllClear
                compact
                title="Ready when you are"
                lead="Press Publish whenever you like."
              />
            )}
            <CheckPath items={rows} idPrefix="ready" />
          </div>
        </KitScope>
      </Box>
    </Flex>
  );
}

export const readyInspector = defineDocumentInspector({
  name: READY_PANEL_NAME,
  useMenuItem: ({ documentId, documentType }) => {
    const { draft, published } = useEditState(publishedIdOf(documentId), documentType);
    const n = openCount(readyItems(documentType, (draft ?? published) as Doc | null));
    return {
      icon: CheckmarkCircleIcon,
      title: n ? `Ready to publish (${n} to do)` : 'Ready to publish',
      showAsAction: true,
      ...(n ? { tone: 'caution' as const } : {}),
    };
  },
  component: ReadyPanel,
});

/** "3 to do" by the Published pill. Quiet on a brand-new empty draft and when all is done. */
export const readyBadge: DocumentBadgeComponent = (props) => {
  const type = props.type as string;
  if (!isReadyType(type)) return null;
  const doc = (props.draft ?? props.published ?? null) as Doc | null;
  if (!hasStarted(doc)) return null;
  const words = toDoWords(readyItems(type, doc));
  if (!words) return null;
  return {
    label: words,
    title: 'Open "Ready to publish" at the top of the page to see what is left',
    color: 'warning',
    icon: CheckmarkCircleIcon,
  };
};
