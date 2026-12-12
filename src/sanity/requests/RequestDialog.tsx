// Foundation, edit with care
// =============================================================================
// The two document actions of the Requests tool (FBC Auburn, 2026-12-12)
// =============================================================================
//   "Leave a to-do"   on content documents: a note, and optionally a person.
//   "Ask to publish"  replaces Publish for people in the staff view (Helpers).
//                     Administrators keep Publish.
// Both open a small dialog and make a row in /api/studio/requests/ (D1), never
// a Sanity document. On the Free plan "Ask to publish" is a guide rail in the
// Studio, not a permission: see docs/agent/studio-requests.md.
// =============================================================================
import { useEffect, useState, type ReactNode } from 'react';
import { useClient, useSchema, type DocumentActionComponent } from 'sanity';
import { Button, Flex, Select, Stack, Text, TextArea } from '@sanity/ui';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { PublishIcon } from '@sanity/icons/Publish';
import { WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { KitNotice, KitScope } from '../kit/ui';
import { NOTE_MAX, type Assignee } from '../../lib/studio-requests';
import { createRequest, loadRequests, problemWords } from './api';

/** Types that are bookkeeping or settings, never "a page someone could ask about". */
const NO_REQUEST_TYPES = new Set([
  'media.tag',
  'sanity.imageAsset',
  'sanity.fileAsset',
  'previewShare',
  'kit.studioStaff',
  'kit.weeklyTick',
]);

const TITLE_FIELDS = ['title', 'name', 'heading', 'headline', 'label', 'question', 'eventTitle'];

/** A readable name for a document: its own title, else the type's title. */
function titleOf(doc: Record<string, unknown> | null | undefined, fallback: string): string {
  for (const f of TITLE_FIELDS) {
    const v = doc?.[f];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return fallback;
}

type Sent =
  { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; text: string };

function RequestForm({
  kind,
  docId,
  docType,
  docTitle,
  onClose,
}: {
  kind: 'todo' | 'publish';
  docId: string;
  docType: string;
  docTitle: string;
  onClose: () => void;
}) {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [note, setNote] = useState('');
  const [people, setPeople] = useState<Assignee[]>([]);
  const [me, setMe] = useState<string | undefined>();
  const [assignee, setAssignee] = useState('');
  const [setUp, setSetUp] = useState<'checking' | 'yes' | 'no'>('checking');
  const [sent, setSent] = useState<Sent>({ kind: 'idle' });

  useEffect(() => {
    let gone = false;
    void loadRequests(client).then((r) => {
      if (gone) return;
      if (r.body.ok && r.body.configured) {
        setSetUp('yes');
        setPeople(r.body.people ?? []);
        setMe(r.body.me?.id);
      } else setSetUp('no');
    });
    return () => {
      gone = true;
    };
  }, [client]);

  const send = async () => {
    setSent({ kind: 'sending' });
    const who = people.find((p) => p.id === assignee);
    const r = await createRequest(client, {
      kind,
      docId,
      docType,
      docTitle,
      note,
      assignedToId: who?.id,
      assignedToName: who?.name,
    });
    setSent(
      r.body.ok ? { kind: 'sent' } : { kind: 'error', text: problemWords(r.status, r.body.error) },
    );
  };

  if (sent.kind === 'sent') {
    return (
      <KitScope>
        <Stack gap={4} padding={4}>
          <KitNotice tone="note" title={kind === 'publish' ? 'Asked.' : 'Left.'}>
            {kind === 'publish'
              ? 'An administrator will see your request in Requests and publish it. Your changes stay saved as a draft until then.'
              : 'It is in Requests now, for whoever picks it up.'}
          </KitNotice>
          <Flex>
            <Button text="Close" tone="primary" onClick={onClose} />
          </Flex>
        </Stack>
      </KitScope>
    );
  }

  const others = people.filter((p) => p.id !== me);
  const disabled =
    setUp !== 'yes' || sent.kind === 'sending' || (kind === 'todo' && note.trim().length === 0);

  return (
    <KitScope>
      <Stack gap={4} padding={4}>
        <Text size={1} muted>
          About: <strong>{docTitle}</strong>
        </Text>
        {setUp === 'no' && (
          <KitNotice tone="tip" title="Requests are not switched on here yet">
            Ask the person who looks after the website to turn them on, then try again.
          </KitNotice>
        )}
        <Stack gap={2}>
          <Text as="label" htmlFor={`request-note-${kind}`} size={1} weight="semibold">
            {kind === 'publish'
              ? 'Anything the publisher should know? (optional)'
              : 'What needs doing?'}
          </Text>
          <TextArea
            id={`request-note-${kind}`}
            rows={4}
            maxLength={NOTE_MAX}
            value={note}
            placeholder={
              kind === 'publish'
                ? 'For example: new service times, ready to go before Sunday.'
                : 'For example: swap the photo for the new one from Easter.'
            }
            onChange={(e) => setNote(e.currentTarget.value)}
          />
        </Stack>
        {kind === 'todo' && others.length > 0 && (
          <Stack gap={2}>
            <Text as="label" htmlFor="request-assignee" size={1} weight="semibold">
              Who should do it? (optional)
            </Text>
            <Select
              id="request-assignee"
              value={assignee}
              onChange={(e) => setAssignee(e.currentTarget.value)}
            >
              <option value="">Anyone</option>
              {others.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Stack>
        )}
        {sent.kind === 'error' && (
          <KitNotice tone="careful" title="That did not go through">
            {sent.text}
          </KitNotice>
        )}
        <Flex gap={2} wrap="wrap">
          <Button
            text={kind === 'publish' ? 'Ask to publish' : 'Leave the to-do'}
            tone="primary"
            disabled={disabled}
            onClick={() => void send()}
          />
          <Button text="Cancel" mode="bleed" onClick={onClose} />
        </Flex>
      </Stack>
    </KitScope>
  );
}

function useRequestSubject(props: Parameters<DocumentActionComponent>[0]) {
  const schema = useSchema();
  const doc = (props.draft ?? props.published) as Record<string, unknown> | null;
  const typeTitle = schema.get(props.type)?.title ?? 'Untitled';
  return { doc, docTitle: titleOf(doc, typeTitle) };
}

function dialogFor(
  open: boolean,
  setOpen: (v: boolean) => void,
  onComplete: () => void,
  header: string,
  content: ReactNode,
) {
  return open
    ? {
        type: 'dialog' as const,
        header,
        width: 'medium' as const,
        onClose: () => {
          setOpen(false);
          onComplete();
        },
        content,
      }
    : undefined;
}

/** "Leave a to-do": on every content document except bookkeeping types. */
export const leaveTodoAction: DocumentActionComponent = (props) => {
  const [open, setOpen] = useState(false);
  const { doc, docTitle } = useRequestSubject(props);
  if (NO_REQUEST_TYPES.has(props.type) || props.type.startsWith('sanity.')) return null;
  const close = () => {
    setOpen(false);
    props.onComplete();
  };
  return {
    label: 'Leave a to-do',
    icon: CheckmarkCircleIcon,
    disabled: !doc,
    title: doc ? undefined : 'Save something first, then leave a to-do about it.',
    onHandle: () => setOpen(true),
    dialog: dialogFor(
      open,
      setOpen,
      props.onComplete,
      'Leave a to-do',
      <RequestForm
        kind="todo"
        docId={props.id}
        docType={props.type}
        docTitle={docTitle}
        onClose={close}
      />,
    ),
  };
};

/** "Ask to publish": stands in for Publish in the staff view. */
export const askToPublishAction: DocumentActionComponent = (props) => {
  const [open, setOpen] = useState(false);
  const { docTitle } = useRequestSubject(props);
  const close = () => {
    setOpen(false);
    props.onComplete();
  };
  return {
    label: 'Ask to publish',
    icon: PublishIcon,
    tone: 'positive',
    disabled: !props.draft,
    title: props.draft ? 'Ask an administrator to publish this' : 'Nothing new to publish',
    onHandle: () => setOpen(true),
    dialog: dialogFor(
      open,
      setOpen,
      props.onComplete,
      'Ask to publish',
      <RequestForm
        kind="publish"
        docId={props.id}
        docType={props.type}
        docTitle={docTitle}
        onClose={close}
      />,
    ),
  };
};
