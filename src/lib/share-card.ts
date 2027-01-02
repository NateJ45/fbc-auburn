// Safe to edit by hand
// When and where, on a share card (2027-01-02): the two lines on the brown road at the foot of the picture
// a text message or Facebook shows. Everything comes from Church facts and Events; nothing is typed here.
//
// A page asks for its card with the family's own { title, kicker } (src/lib/og-card-marker.ts, a PORTABLE
// file), so the two lines travel under the small line, one to a row, and scripts/lib/og-card.mjs takes
// them apart again. Pure, so `node --test` can read it (share-card.test.ts).
import { dayWithTimes, plain } from './church-facts.ts';
import type { ChurchFacts } from './church-facts.ts';
import { eventDay, eventPlace, mainSunday } from './invite-days.ts';
import type { EventDate } from './invite-days.ts';

type Facts = Pick<ChurchFacts, 'serviceTimes'> & { address?: ChurchFacts['address'] };

interface CardLines {
  /** The small line over the title. */
  small?: string | null;
  when?: string | null;
  where?: string | null;
}

/** The small line, when and where as one kicker; undefined when there is nothing to say. */
export function cardKicker({ small, when, where }: CardLines): string | undefined {
  const line = (v?: string | null) => plain(v).replace(/\s+/g, ' ').trim();
  // A place with no time has nothing to stand under, so the two go together or not at all.
  const facts = line(when) ? [line(when), line(where)] : [];
  return [line(small), ...facts].join('\n').trimEnd() || undefined;
}

/** "4241 Hamilton-Scipio Road, Hamilton": enough for a map, short enough for a small picture. */
const street = ({ address }: Facts): string =>
  address ? `${address.street}, ${address.city}` : '';

/** Home and Plan your visit: "Sundays: Life Groups 9:45 · Worship 11:00", each time with its name. */
export function sundaysKicker(facts: Facts, small?: string | null): string | undefined {
  const meets = facts.serviceTimes.some((s) => s.dayIndex === 0);
  const when = meets ? dayWithTimes('Sundays', facts.serviceTimes) : '';
  return cardKicker({ small, when, where: street(facts) });
}

/**
 * The picture in an invitation's text message. It names the day of the week and never a date: a phone
 * keeps the picture, and the message itself says which Sunday.
 */
export function invitedKicker(facts: Facts, evening = false): string | undefined {
  const day = facts.serviceTimes
    .filter((s) => s.dayIndex === (evening ? 3 : 0))
    .sort((a, b) => a.minutes - b.minutes);
  const first = evening ? day[0] : mainSunday(day);
  if (!first) return undefined;
  return cardKicker({
    small: evening ? first.label : '',
    when: `${evening ? 'Wednesdays' : 'Sundays'}, ${first.timeLabel}`,
    where: street(facts),
  });
}

/** An event's own date, time and place. A room in this building gets the church's address after it. */
export function eventKicker(
  date: EventDate | undefined,
  location: string | null | undefined,
  facts: Facts,
  small?: string | null,
): string | undefined {
  if (!date) return cardKicker({ small });
  const { day, time } = eventDay(date);
  const here = street(facts);
  return cardKicker({
    small,
    when: time ? `${day}, ${time}` : day,
    where: eventPlace(location, here ? [here] : []).join(', '),
  });
}
