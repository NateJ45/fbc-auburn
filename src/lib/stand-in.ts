// Safe to edit by hand
// Is this photo a stand-in? One rule, read by the shot list (src/data/shot-list.ts), the launch
// check (launch-church.ts) and the Studio's checklist (studio-launch.ts). In its own small file so
// the Studio does not load the whole shot list for it.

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

/**
 * True when a projected image is one of the pre-launch stand-ins: an Unsplash picture (its
 * asset's `source`) or a photo taken from the church's Facebook page (uploaded as `fbca-fb-*`),
 * or anything uploaded as `stand-in-*`. The church's own uploads are never stand-ins.
 */
export function isStandInPhoto(img: unknown): boolean {
  const asset = (img as { asset?: AssetLike | null } | null | undefined)?.asset;
  if (!asset) return false;
  if (asset.source?.name === 'unsplash') return true;
  return STAND_IN_FILE.test(asset.originalFilename ?? '');
}
