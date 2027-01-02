// Safe to edit by hand
// Is this picture a stand-in? One rule, read by the shot list (src/data/shot-list.ts), the launch
// check (launch-church.ts) and the Studio's checklist (studio-launch.ts). In its own small file so
// the Studio does not load the whole shot list for it.
//
// What a slot shows (2027-01-02), the first of these it has:
//   1. the church's own photograph or clip;
//   2. a stand-in saved in the Studio, with "Stand-in photograph" on it;
//   3. the shot list's example (public/shot-examples/), with the same label;
//   4. nothing: the slot closes and the words take its place.
// After launch only 1 and 4 are left: sanityFetch() (sanity.ts) passes every answer through
// withoutStandIns(), so no page has to remember it. A slot for a person never shows 2 or 3, because
// a stranger's face beside a real name reads as that person.

/**
 * Uploaded files named like this are stand-ins: `fbca-fb-*` Facebook photos and `stand-in-*` uploads.
 * Since 2026-11-19 the six Facebook photos the site uses (the building, the road sign, the sanctuary,
 * the fellowship hall and two of Christmas gifts; no people) are renamed `fbca-church-*`, so they
 * count as the church's own and fill their slots (scripts/content/finished-copy.mjs).
 */
export const STAND_IN_FILE = /^(fbca-fb-|stand-in-)/i;

interface AssetLike {
  originalFilename?: string | null;
  source?: { name?: string | null } | null;
}
const assetOf = (img: unknown) =>
  (img as { asset?: AssetLike | null } | null | undefined)?.asset ?? null;

/**
 * True when a projected image is one of the pre-launch stand-ins: an Unsplash picture (its
 * asset's `source`) or a photo taken from the church's Facebook page (uploaded as `fbca-fb-*`),
 * or anything uploaded as `stand-in-*`. The church's own uploads are never stand-ins.
 */
export function isStandInPhoto(img: unknown): boolean {
  const asset = assetOf(img);
  if (!asset) return false;
  if (asset.source?.name === 'unsplash') return true;
  return STAND_IN_FILE.test(asset.originalFilename ?? '');
}

/** True for a stock picture (Unsplash), as against a stand-in that somebody chose for this church. */
export const isStockPhoto = (img: unknown): boolean => assetOf(img)?.source?.name === 'unsplash';

/** True for a stand-in clip: a projected video file (queries.ts, VIDEO_PROJECTION) named like one. */
export const isStandInClip = (
  clip: { originalFilename?: string | null } | null | undefined,
): boolean => STAND_IN_FILE.test(clip?.originalFilename ?? '');

/**
 * An answer from the content library with every stand-in taken out, for after launch. A picture or
 * clip that is a stand-in becomes null, so its slot is empty and closes like any other empty slot.
 */
export function withoutStandIns<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withoutStandIns) as T;
  if (!value || typeof value !== 'object') return value;
  if (isStandInPhoto(value) || isStandInClip(value as { originalFilename?: string })) {
    return null as T;
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutStandIns(v)])) as T;
}
