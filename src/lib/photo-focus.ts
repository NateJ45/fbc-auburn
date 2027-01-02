// Safe to edit by hand
// The focus point of a photograph, the circle an editor drags onto a face in the Studio, in a frame of
// a known shape (2027-01-02, PhotoSlot.astro).
//
// SanityImage.astro turns the circle into `object-position: 60% 15%`. CSS reads that as "line up the
// point 15% down the photo with the point 15% down the frame", so somebody standing near the top of a
// tall photo loses their head in a wide frame. This moves the circle first, so the same line of CSS
// brings the face as near the middle of the frame as the photo allows.

interface Photo {
  hotspot?: { x?: number; y?: number } | null;
  crop?: { top?: number; bottom?: number; left?: number; right?: number } | null;
  asset?: unknown;
}

/** `room`: how many times longer the photo is than its frame, along this side. */
const along = (point: number, room: number) =>
  Math.min(1, Math.max(0, room > 1 ? (point * room - 0.5) / (room - 1) : point));

/**
 * The photo with its focus point moved for its frame. `narrowest` and `widest` are the shapes the frame
 * takes across the screen sizes, width over height (a square is 1). The editor's own crop is counted.
 */
export function aimAt<T extends Photo>(photo: T, narrowest: number, widest = narrowest): T {
  const { x, y } = photo.hotspot ?? {};
  const size = (
    photo.asset as
      { metadata?: { dimensions?: { width?: number; height?: number } | null } | null } | undefined
  )?.metadata?.dimensions;
  if (typeof x !== 'number' || typeof y !== 'number' || !size?.width || !size.height) return photo;
  const { top = 0, bottom = 0, left = 0, right = 0 } = photo.crop ?? {};
  const across = 1 - left - right;
  const down = 1 - top - bottom;
  const shape = (size.width * across) / (size.height * down);
  return {
    ...photo,
    hotspot: {
      ...photo.hotspot,
      x: along((x - left) / across, shape / narrowest),
      y: along((y - top) / down, widest / shape),
    },
  };
}
