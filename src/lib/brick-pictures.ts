// Safe to edit by hand
// The small brick pictures an editor can stand over a column of words ("Text in columns", its
// "Small drawing" choice), and the ones that stand in for a photo on Leadership (src/lib/people.ts
// picks one from a person's role), and beside an event on the calendar (src/lib/event-picture.ts
// picks one from its title). They are drawn by scripts/lib/brick-pictures.mjs, people-pictures.mjs and
// event-pictures.mjs (npm run gen:pictures); this is the Studio's list. A new one needs a drawing
// there and a line here.
export const BRICK_PICTURES = [
  { value: 'coats', title: 'Coats on a rail and a box of food' },
  { value: 'gifts', title: 'A pile of wrapped gifts' },
  { value: 'movie', title: 'A movie screen, a bounce house and popcorn' },
  { value: 'cross-and-sign', title: 'The red cross beside our sign' },
  { value: 'church', title: 'The church' },
  { value: 'pulpit', title: 'A pulpit with an open Bible' },
  { value: 'workday', title: 'A stepladder, a toolbox and a coffee' },
  { value: 'van', title: 'The church van and a bag of food' },
  { value: 'music', title: 'A music stand and a microphone' },
  { value: 'piano', title: 'A piano' },
  { value: 'desk', title: 'A blackboard and a teacher’s desk' },
  { value: 'blocks', title: 'Letter blocks, crayons and a Bible' },
  { value: 'mailbox', title: 'A mailbox with a letter in it' },
  { value: 'supper', title: 'A table set for supper, with a steaming pot' },
  { value: 'study', title: 'An open Bible between two chairs' },
  { value: 'breakfast', title: 'Pancakes and a pot of coffee' },
  { value: 'easter', title: 'The cross at sunrise, and Easter eggs' },
  { value: 'bonfire', title: 'A bonfire and two marshmallows' },
  { value: 'tree', title: 'A Christmas tree with presents under it' },
  { value: 'communion', title: 'The cup and the bread' },
  { value: 'flags', title: 'Strings of flags over a garden fence' },
] as const;

export type BrickPicture = (typeof BRICK_PICTURES)[number]['value'];

/** The picture a column asks for, or null (none chosen, or one that is no longer offered). */
export function brickPicture(raw: unknown): BrickPicture | null {
  return BRICK_PICTURES.find((p) => p.value === raw)?.value ?? null;
}

/**
 * "Brick wall": where each column's brick lies, two to a course, laid in running bond. Courses take
 * turns to start flush and to start set in, and a column left over at the end is one long brick.
 * `col` is a grid-column value on a 24-unit wall; `stub` is the plain brick that fills the course,
 * as a share of this brick's width, on the side it lies.
 */
export interface WallBrick {
  col: string;
  row: number;
  stub: { side: 'start' | 'end'; share: number } | null;
  long: boolean;
}
export function wallBrick(i: number, count: number): WallBrick {
  const row = Math.floor(i / 2);
  const setIn = row % 2 === 1;
  const long = i === count - 1 && i % 2 === 0;
  const lay = (from: number, to: number, side: 'start' | 'end' | null, gap = 0): WallBrick => ({
    col: `${from + 1} / ${to + 1}`,
    row: row + 1,
    stub: side ? { side, share: Math.round((gap / (to - from)) * 1000) / 1000 } : null,
    long,
  });
  if (long) return setIn ? lay(5, 24, 'start', 5) : lay(0, 20, 'end', 4);
  if (i % 2 === 0) return setIn ? lay(5, 15, 'start', 5) : lay(0, 10, null);
  return setIn ? lay(15, 24, null) : lay(10, 20, 'end', 4);
}
