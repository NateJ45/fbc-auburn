// Safe to edit by hand
// Where an event is, for a phone's map or calendar. In a file of its own because the script on the
// "Tell us you're coming" form reads it (through planner.ts and builder-blocks.ts), and a script on a
// page must not bring the whole of church-facts.ts with it (src/lib/browser-imports.test.ts).
import { plain } from './plain.ts';

/** Words typed as an event's place that mean a room in the church's own building. Anything else typed
 *  there is somewhere else, and its own words stand alone. */
const ROOM =
  /^(the )?(fellowship hall|sanctuary|auditorium|basement|lower level|kitchen|parking lot|front lawn|lawn|classrooms?|church)$/i;
export const inThisBuilding = (place?: string | null): boolean => ROOM.test(plain(place));

/**
 * An event's place for a phone's map or calendar (2027-01-02): "Fellowship Hall" alone finds a hall in
 * some other town, so a room in this building has the church's address after it. No place is the church.
 */
export function placeWithAddress(place: string | null | undefined, church: string): string {
  const typed = plain(place);
  if (!typed) return church;
  return church && inThisBuilding(typed) ? `${typed}, ${church}` : typed;
}
