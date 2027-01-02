// Safe to edit by hand
// The cut of a full-width opening's photo that a phone gets (2027-01-02, OpeningPhoto.astro). On a
// phone the opening is a tall box and the photo is wide, so the photo is drawn three or four times as
// wide as the screen and most of it is off the sides. Asked for at "100vw", it came stretched and
// looked soft. So the image server cuts out the tall piece that is seen and only that is sent: the
// same view, sharper, and no heavier.

/** The screens that get it. A phone on its side has a wide opening and takes the whole photo. */
export const PHONE_SCREEN = '(max-width: 767px) and (orientation: portrait)';

/** Width over height: between a short phone with its bars showing (0.68) and a long one without (0.46). */
const SHAPE = 9 / 16;

/** How wide the cut is drawn: it covers the first screen, so a long screen draws it wider than itself. */
export const PHONE_SIZES = `max(100vw, ${SHAPE * 100}vh)`;

interface Photo {
  width: number;
  height: number;
  /** The crop and the focus point an editor set in the Studio, each 0 to 1. */
  crop?: { top?: number; bottom?: number; left?: number; right?: number } | null;
  hotspot?: { x?: number; y?: number } | null;
}

/**
 * The piece to cut out, in the photo's own pixels, and the sizes to offer it in, never more than it has.
 * It is taken the way CSS places the whole photo (`object-position`: the point 20% across the photo lies
 * 20% across the frame), so the phone shows exactly the part it would show of the whole.
 */
export function phoneCut({ width: w, height: h, crop, hotspot }: Photo) {
  const { top = 0, bottom = 0, left = 0, right = 0 } = crop ?? {};
  const [across, down] = [w * (1 - left - right), h * (1 - top - bottom)];
  const width = Math.floor(Math.min(across, down * SHAPE));
  const height = Math.floor(Math.min(down, across / SHAPE));
  // With no focus point the stylesheet's own "center 40%" holds (photo-hero.css).
  const { x = 0.5, y = 0.4 } = hotspot ?? {};
  const most = Math.min(width, 800);
  return {
    left: Math.floor(w * left + x * (across - width)),
    top: Math.floor(h * top + y * (down - height)),
    width,
    height,
    sizes: [...[400, 600].filter((s) => s < most), most].map((s) => [
      s,
      Math.round((s * height) / width),
    ]),
  };
}
