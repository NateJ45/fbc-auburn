// Safe to edit by hand
// The page that holds the Ministries hub (findYourPlaceSection) and its cards, read once per build, so
// a weekly gathering on the Events page can lead to the card that describes it (matchMinistry in
// gatherings.ts). Both lists of gatherings use it: the week (NoticeboardBlock.astro) and "Every week"
// (EveryWeekList.astro). No such page, or a page with no cards: an empty list, and no links.
import { ministryCards, type FypShape, type MinistryCard } from './gatherings';
import { withTrailingSlash } from './href';
import { sanityFetch } from './sanity';

const HUB_QUERY = `*[_type == "page" && defined(slug.current) && count(pageBuilder[_type == "findYourPlaceSection"]) > 0 && !(_id in path("drafts.**"))] | order(_updatedAt desc)[0]{
  "slug": slug.current,
  "groups": pageBuilder[_type == "findYourPlaceSection"][0].groups[]{ title, "cards": cards[]{ title } }
}`;

export interface MinistriesHub {
  cards: MinistryCard[];
  /** "/ministries/" */
  path: string;
}

export async function ministriesHub(): Promise<MinistriesHub> {
  const hub = await sanityFetch<{ slug?: string; groups?: FypShape[] } | null>(HUB_QUERY, {}, null);
  return {
    cards: hub?.slug ? ministryCards(hub.groups ?? []) : [],
    path: withTrailingSlash(`/${hub?.slug ?? ''}`) ?? '/',
  };
}
