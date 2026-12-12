// Safe to edit by hand
// =============================================================================
// Home rail card: "RSVPs" (upcoming events and how many are coming)
// =============================================================================
// Auburn's own card for the Studio's Home status rail (kitConfig.homeRail, kit
// card 202). Reads the RSVP overview the RSVPs tool uses (useRsvpOverview),
// keeps events that have not started, and shows the next three with "N coming
// of M". Each row opens the page holding the sign-up; the action opens the
// RSVPs tool. Only people who have the RSVPs tool see it.
// Detail: docs/agent/studio-home-cards.md.
// =============================================================================
import { useWorkspace } from 'sanity';
import { Flex, Stack } from '@sanity/ui';
import { useRsvpOverview, isUpcoming, countWords } from '../mail/rsvpData';
import { Panel, Quiet } from '../kit/HomeCards';
import { useStudioLink } from '../kit/shared';
import { AllClear, ArtRow, ArtRows, KitAction, KitLoading } from '../kit/ui';

const SHOWN = 3;

export function RsvpsCard() {
  const { tools } = useWorkspace();
  const has = tools.some((t) => t.name === 'rsvps');
  return has ? <RsvpsCardBody /> : null;
}

function RsvpsCardBody() {
  const state = useRsvpOverview();
  const linkTo = useStudioLink();
  const tool = linkTo({ tool: 'rsvps' });
  const upcoming = state.kind === 'ok' ? state.events.filter((e) => isUpcoming(e)) : [];
  const rows = upcoming.slice(0, SHOWN);

  return (
    <Panel title="RSVPs" meaning="event">
      {state.kind === 'loading' ? (
        <KitLoading />
      ) : state.kind === 'off' ? (
        <Quiet>No event has a sign-up yet.</Quiet>
      ) : state.kind === 'failed' ? (
        <Quiet>The sign-ups could not load just now. Try the RSVPs tool in a minute.</Quiet>
      ) : upcoming.length === 0 ? (
        <AllClear compact title="Nothing coming up" lead="No upcoming event is taking sign-ups." />
      ) : (
        <Stack gap={3}>
          <ArtRows label="Upcoming events with sign-ups">
            {rows.map((e) => {
              const link = e.docId ? linkTo({ doc: e.docId, type: e.docType ?? e.docId }) : tool;
              return (
                <ArtRow
                  key={e.key}
                  meaning="event"
                  title={e.name}
                  meta={countWords(e)}
                  href={link.href}
                  onClick={link.onClick}
                />
              );
            })}
          </ArtRows>
          {upcoming.length > rows.length && (
            <Quiet>{`${upcoming.length - rows.length} more in the RSVPs tool.`}</Quiet>
          )}
          <Flex>
            <KitAction href={tool.href} onClick={tool.onClick}>
              See all replies
            </KitAction>
          </Flex>
        </Stack>
      )}
    </Panel>
  );
}
