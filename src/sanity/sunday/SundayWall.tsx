// Safe to edit by hand
// Sunday as a brick wall: one brick for each line on This Sunday, laid when it is ready.
// A line that asks for nothing ("No notices up", the usual times) is laid already, so the open
// bricks are exactly the things left to finish, and a ready Sunday is always a whole wall.
import type { Board, RowKey } from '../../lib/sunday-board';
import { BrickWall } from '../ui/BrickWall';

const WORDS: Record<RowKey, string> = {
  sermon: 'Sermon',
  bulletin: 'Bulletin',
  notices: 'Notices',
  events: 'Events',
  times: 'Times',
  live: 'Live link',
};

export function SundayWall({ board }: { board: Pick<Board, 'rows' | 'left' | 'date'> }) {
  const bricks = board.rows.map((r) => ({
    key: r.key,
    word: WORDS[r.key as RowKey] ?? r.key,
    laid: r.state === 'done' || (Boolean(r.optional) && r.state === 'none'),
  }));
  const n = bricks.filter((b) => b.laid).length;
  return (
    <BrickWall
      id={`sunday-${board.date}`}
      bricks={bricks}
      label={`${n} of ${bricks.length} bricks laid for Sunday`}
    />
  );
}
