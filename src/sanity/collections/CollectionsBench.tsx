// Safe to edit by hand
// Dev bench for the collection tables (see src/pages/kit-harness/collections/[type].astro):
// the real table view fed pretend documents, so the layout can be checked without Sanity.
// It does not load sanity.config.ts, so it hands over the large drawings itself.
import { useMemo } from 'react';
import { Card, ThemeProvider } from '@sanity/ui';
import brand from '../../../brand/brand.config.json';
import { buildStudioTheme } from '../studioTheme';
import {
  COLLECTIONS,
  rowsFromDocs,
  type CollectionType,
  type RawDoc,
} from '../../lib/studio-collections';
import { CollectionTableView } from './CollectionTableView';
import { setLargeArt } from '../../lib/studio-large-art';
import { STUDIO_ART } from '../studioArt';

setLargeArt(STUDIO_ART);

const fonts = (brand as { studio: { fonts: { display: string; body: string } } }).studio.fonts;
const NOW = new Date('2026-12-12T15:00:00Z').getTime();
const ago = (days: number) => new Date(NOW - days * 86400000).toISOString();
const ahead = (days: number) => new Date(NOW + days * 86400000).toISOString();

/** A flat coloured square as an image, so the thumbnail column has something to draw. */
const art = (hue: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="hsl(${hue} 35% 62%)"/><circle cx="64" cy="34" r="16" fill="hsl(${hue} 45% 86%)"/></svg>`,
  )}`;

const MOCK: Record<CollectionType, RawDoc[]> = {
  sermon: [
    {
      _id: 's1',
      title: 'The Good Shepherd',
      slug: 'the-good-shepherd',
      date: '2026-12-07',
      extra: 'Advent',
      thumb: art(18),
      _updatedAt: ago(2),
    },
    {
      _id: 'drafts.s1',
      title: 'The Good Shepherd',
      slug: 'the-good-shepherd',
      date: '2026-12-07',
      extra: 'Advent',
      thumb: art(18),
      _updatedAt: ago(0.1),
    },
    {
      _id: 's2',
      title:
        'A Light in the Darkness: why the long wait mattered to a people who had stopped expecting anything',
      slug: 'a-light',
      date: '2026-11-30',
      extra: 'Advent',
      thumb: art(200),
      _updatedAt: ago(9),
    },
    {
      _id: 'drafts.s3',
      title: 'Unto Us a Child Is Born',
      slug: 'unto-us',
      date: '2026-12-14',
      extra: 'Isaiah 9:6-7',
      _updatedAt: ago(1),
    },
    {
      _id: 'drafts.s4',
      title: 'Christmas Eve',
      date: '2026-12-24',
      extra: 'Luke 2',
      _updatedAt: ago(3),
    },
    ...Array.from({ length: 8 }, (_, i): RawDoc => ({
      _id: `o${i}`,
      title: `Romans, part ${i + 1}`,
      slug: `romans-${i + 1}`,
      date: `2026-0${(i % 9) + 1}-1${i % 9}`,
      extra: 'Romans',
      thumb: art(120 + i * 20),
      _updatedAt: ago(40 + i * 11),
    })),
  ],
  journalEntry: [
    {
      _id: 'j1',
      title: 'Christmas Eve candlelight service',
      slug: 'christmas-eve',
      date: ago(3),
      extra: 'Events',
      thumb: art(30),
      _updatedAt: ago(3),
    },
    {
      _id: 'drafts.j2',
      title: 'A word about the food drive',
      slug: 'food-drive',
      date: ago(0),
      extra: 'Missions',
      _updatedAt: ago(0),
    },
    {
      _id: 'j3',
      title: 'Thank you for a wonderful fall festival',
      slug: 'fall-festival',
      date: ago(40),
      extra: 'News',
      thumb: art(260),
      _updatedAt: ago(41),
    },
  ],
  page: [
    { _id: 'p1', title: 'Youth ministry', slug: 'youth', extra: 'Top menu', _updatedAt: ago(5) },
    {
      _id: 'drafts.p1',
      title: 'Youth ministry',
      slug: 'youth',
      extra: 'Top menu',
      _updatedAt: ago(0.02),
    },
    {
      _id: 'drafts.p2',
      title: 'Vacation Bible School',
      slug: 'vbs',
      extra: 'Not in a menu',
      _updatedAt: ago(1),
    },
    {
      _id: 'p3',
      title: 'Small groups',
      slug: 'small-groups',
      extra: 'Footer',
      _updatedAt: ago(70),
    },
  ],
  event: [
    {
      _id: 'e1',
      title: 'Christmas Eve service',
      slug: 'christmas-eve',
      date: '2026-12-24T23:00:00Z',
      dateEnd: '2026-12-25T00:15:00Z',
      extra: 'Sanctuary',
      thumb: art(18),
      _updatedAt: ago(4),
    },
    {
      _id: 'e2',
      title: 'Men’s breakfast',
      slug: 'mens-breakfast',
      date: '2026-12-19T13:00:00Z',
      extra: 'Fellowship Hall',
      _updatedAt: ago(14),
    },
    {
      _id: 'drafts.e3',
      title: 'Church picnic',
      slug: 'picnic',
      date: '2027-06-13',
      allDay: true,
      _updatedAt: ago(0.5),
    },
    {
      _id: 'e4',
      title: 'Fall festival',
      slug: 'fall-festival',
      date: '2026-10-25T20:00:00Z',
      extra: 'Parking lot',
      thumb: art(40),
      _updatedAt: ago(60),
    },
  ],
  announcement: [
    {
      _id: 'a1',
      title: 'Weather closing',
      date: ago(1),
      dateEnd: ahead(2),
      extra: 'Church is closed today because of the ice. Stay safe and warm.',
      _updatedAt: ago(1),
    },
    {
      _id: 'a2',
      title: 'Christmas Eve times',
      date: ago(9),
      dateEnd: ago(2),
      extra: 'Join us Christmas Eve at 6 for candlelight.',
      _updatedAt: ago(10),
    },
    {
      _id: 'drafts.a3',
      title: 'Annual meeting',
      date: ahead(10),
      extra: 'Annual meeting after the service.',
      _updatedAt: ago(2),
    },
    { _id: 'drafts.a4', title: 'New notice', extra: '', _updatedAt: ago(0) },
  ],
};

export default function CollectionsBench({ type }: { type: string }) {
  const q = new URLSearchParams(window.location.search);
  const theme = useMemo(() => buildStudioTheme(fonts), []);
  const t = (type in COLLECTIONS ? type : 'sermon') as CollectionType;
  const def = COLLECTIONS[t];
  const state = q.get('state');
  const rows = useMemo(
    () =>
      state === 'loading' || state === 'error'
        ? null
        : rowsFromDocs(state === 'empty' ? [] : MOCK[t], def, NOW),
    [t, def, state],
  );
  const w = Number(q.get('w')) || undefined;
  return (
    <ThemeProvider theme={theme} scheme="light">
      <Card style={{ minHeight: '100vh' }}>
        <div style={{ width: w, maxWidth: '100%' }}>
          <CollectionTableView
            def={def}
            rows={rows}
            error={state === 'error'}
            openId={q.get('open')}
            onNew={() => undefined}
            siteUrl="https://firstauburn.org"
            bulk={{
              // The bench has no Sanity: pretend the write takes a moment and goes through.
              canTrash: type !== 'page' && type !== 'event',
              onPublish: async () => new Promise((ok) => setTimeout(() => ok(true), 500)),
              onTrash: async () => new Promise((ok) => setTimeout(() => ok(true), 500)),
            }}
            renderLink={(row, children, className) => (
              <span className={className}>
                <a href={`#${row.id}`}>{children}</a>
              </span>
            )}
          />
        </div>
      </Card>
    </ThemeProvider>
  );
}
