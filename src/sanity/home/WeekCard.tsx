// Safe to edit by hand
// =============================================================================
// Home's week card: what matters today (docs/agent/studio-home-cards.md)
// =============================================================================
// Thursday to Saturday: the Sunday wall and the next thing it needs.
// Sunday, until the last service is over: today's times, and the links people ask for.
// Sunday afternoon to Tuesday: add the recording, until it has one.
// Wednesday, or with nothing to say: no card at all.
// The day's rule is src/lib/studio-week.ts (tested); the facts are This Sunday's own
// readBoard(), so the two screens cannot disagree. A failed read shows nothing.
// =============================================================================
import { useEffect, useState, type ReactNode } from 'react';
import { useClient } from 'sanity';
import { ArrowRightIcon } from '@sanity/icons/ArrowRight';
import { useStudioLink } from '../kit/shared';
import type { StudioTarget } from '../../lib/studio-kit';
import { sundayTitle } from '../../lib/sunday-board';
import { sundayGone, weekMoment } from '../../lib/studio-week';
import { readBoard, type Loaded } from '../sunday/SundayTool';
import { SundayWall } from '../sunday/SundayWall';
import { BRICK_CSS } from '../ui/BrickWall';
import { FONT, INK, space } from '../ui/surface';

const API_VERSION = '2024-10-01';

const CSS = `
.ahw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);align-items:center;gap:${space(2)} ${space(4)};}
.ahw--solo{grid-template-columns:minmax(0,1fr) auto}
.ahw__words{display:grid;gap:${space(0.75)};min-width:0}
.ahw__title{margin:0;font:400 23px/1.15 ${FONT.display};color:${INK.ink};overflow-wrap:anywhere}
.ahw__line{margin:0;font-size:15px;line-height:1.5;color:${INK.muted};overflow-wrap:anywhere}
.ahw__times{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:${space(0.5)} ${space(3)};font-size:16px}
.ahw__times b{margin-right:${space(1)}}
.ahw__go{display:flex;flex-wrap:wrap;gap:${space(1)};margin-top:${space(0.75)}}
@container (max-width:760px){.ahw,.ahw--solo{grid-template-columns:minmax(0,1fr)}}
@container (max-width:480px){.ahw__go .ahm-act{flex:1 1 100%;justify-content:center;min-height:44px}}
`;

interface Gone {
  id: string | null;
  title: string | null;
  recorded: boolean;
}
type State =
  { moment: 'prep' | 'today'; loaded: Loaded } | { moment: 'after'; gone: Gone; date: string };

const GONE_QUERY = `*[_type == "sermon" && date == $date && !(_id in path("versions.**"))]{
  _id, title, "recorded": defined(videoUrl) || defined(audio)
}`;

export function WeekCard() {
  const client = useClient({ apiVersion: API_VERSION });
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let live = true;
    const read = async () => {
      try {
        const now = new Date();
        const loaded = await readBoard(client, now);
        const moment = weekMoment(now, Boolean(loaded.board.sunday?.isToday));
        let next: State | null = null;
        if (moment === 'after') {
          const date = sundayGone(now);
          const found = await client.fetch<{ _id: string; title?: string; recorded: boolean }[]>(
            GONE_QUERY,
            { date },
          );
          const doc = found.find((d) => d._id.startsWith('drafts.')) ?? found[0];
          const recorded = found.some((d) => d.recorded);
          if (!recorded)
            next = {
              moment,
              date,
              gone: {
                id: doc?._id.replace(/^drafts\./, '') ?? null,
                title: doc?.title?.trim() || null,
                recorded,
              },
            };
        } else if (moment !== 'quiet' && loaded.board.sunday) {
          next = { moment, loaded };
        }
        if (live) setState(next);
      } catch {
        // Nothing to say is better than a wrong thing: the rest of Home still works.
      }
    };
    void read();
    const onFocus = () => void read();
    window.addEventListener('focus', onFocus);
    return () => {
      live = false;
      window.removeEventListener('focus', onFocus);
    };
  }, [client]);

  if (!state) return null;
  return (
    <section className="asu-card asu-fade" aria-label="This week">
      <style>{CSS + BRICK_CSS}</style>
      {state.moment === 'after' ? (
        <After gone={state.gone} />
      ) : state.moment === 'today' ? (
        <Today loaded={state.loaded} />
      ) : (
        <Prep loaded={state.loaded} />
      )}
    </section>
  );
}

function Act({
  target,
  main,
  children,
}: {
  target: StudioTarget;
  main?: boolean;
  children: ReactNode;
}) {
  const link = useStudioLink()(target);
  return (
    <a
      className={main ? 'ahm-act ahm-act--main' : 'ahm-act'}
      href={link.href}
      onClick={link.onClick}
    >
      {children}
      {main ? <ArrowRightIcon aria-hidden /> : null}
    </a>
  );
}

/** The next job, as something to do. */
const NEXT: Record<string, string> = {
  sermon: 'the sermon title and passage',
  bulletin: 'the bulletin',
  notices: 'the notices',
  events: 'the events this week',
  times: 'the service times',
  live: 'the livestream link',
};

function Prep({ loaded }: { loaded: Loaded }) {
  const { board } = loaded;
  const next = board.rows.find((r) => !r.optional && r.state !== 'done');
  return (
    <div className="ahw">
      <div className="ahw__words">
        <h2 className="ahw__title">
          {board.left === 0 ? 'Sunday is ready' : 'Getting Sunday ready'}
        </h2>
        <p className="ahw__line">
          {board.sunday ? sundayTitle(board.sunday) : ''}
          {next ? `. Next: ${NEXT[next.key] ?? 'see what is left'}.` : '. Every brick is laid.'}
        </p>
        <div className="ahw__go">
          <Act target={{ tool: 'sunday' }} main={board.left > 0}>
            {board.left > 0 ? 'Finish Sunday' : 'See This Sunday'}
          </Act>
        </div>
      </div>
      <SundayWall board={board} />
    </div>
  );
}

function Today({ loaded }: { loaded: Loaded }) {
  const { board } = loaded;
  return (
    <div className="ahw">
      <div className="ahw__words">
        <h2 className="ahw__title">Today at church</h2>
        <ul className="ahw__times">
          {board.gatherings.map((g) => (
            <li key={`${g.time}-${g.label}`}>
              <b>{g.time}</b>
              {g.label}
            </li>
          ))}
        </ul>
        {board.gatherings.length === 0 ? <p className="ahw__line">No gathering today.</p> : null}
        {board.sunday?.changed ? <p className="ahw__line">{board.sunday.change}</p> : null}
        <div className="ahw__go">
          <Act target={{ tool: 'sunday' }} main>
            {board.left > 0 ? 'See what is left' : 'See This Sunday'}
          </Act>
          <Act target={{ tool: 'rota' }}>Who is serving</Act>
          {board.facts.liveUrl ? (
            <a
              className="ahm-act"
              href={board.facts.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the livestream
            </a>
          ) : null}
        </div>
      </div>
      <SundayWall board={board} />
    </div>
  );
}

function After({ gone }: { gone: Gone }) {
  return (
    <div className="ahw ahw--solo">
      <div className="ahw__words">
        <h2 className="ahw__title">
          {gone.id ? 'Add the recording' : "Put Sunday's sermon on the website"}
        </h2>
        <p className="ahw__line">
          {gone.id
            ? `"${gone.title ?? 'Sunday’s sermon'}" has no video or audio yet. Paste the YouTube link and publish.`
            : 'There is no sermon for this past Sunday yet. Add the title, the passage and the video link.'}
        </p>
      </div>
      <div className="ahw__go">
        {gone.id ? (
          <Act target={{ doc: gone.id, type: 'sermon', field: 'videoUrl' }} main>
            Add the recording
          </Act>
        ) : (
          <Act target={{ create: 'sermon' }} main>
            Add the sermon
          </Act>
        )}
      </div>
    </div>
  );
}
