// Safe to edit by hand
// The checks on an uploaded clip, for every place that takes one (2027-01-02, moved here from
// sections.ts so the blocks in builderSections.ts can use them too): an error for a type the page
// cannot play, a warning over the size budget, and a warning when an .mp4 is not saved for fast start
// (reads the first 64 KB of the upload). The rules are in src/lib/hero-video.ts.
import { defineField, type ValidationContext } from 'sanity';
import {
  FAST_START_MESSAGE,
  HERO_VIDEO_ACCEPT,
  checkFastStart,
  heroVideoProblem,
} from '../../lib/hero-video';

/** `small` is a clip in a picture slot, never drawn wider than a phone: the phone copy's budget. */
type ClipKind = 'main' | 'phone' | 'small';

const SMALL_TOO_BIG =
  'This clip is over 1 MB. Make it shorter, or export it again at 640 pixels wide with no sound, so the page loads quickly on a phone.';

export const heroVideoCheck =
  (kind: ClipKind) =>
  async (value: { asset?: { _ref?: string } } | undefined, context: ValidationContext) => {
    const ref = value?.asset?._ref;
    if (!ref) return true;
    const asset = await context
      .getClient({ apiVersion: '2024-01-01' })
      .fetch<{ url?: string; mimeType?: string; size?: number } | null>(
        '*[_id == $id][0]{ url, mimeType, size }',
        { id: ref },
      );
    const problem = heroVideoProblem(asset, kind === 'main' ? 'main' : 'phone');
    if (problem?.level === 'error') return problem.message;
    const slowStart =
      asset?.url && asset.mimeType === 'video/mp4'
        ? (await checkFastStart(asset.url)) === false
        : false;
    const warnings = [
      problem && kind === 'small' ? SMALL_TOO_BIG : problem?.message,
      slowStart ? FAST_START_MESSAGE : undefined,
    ].filter(Boolean);
    return warnings.length ? { message: warnings.join(' '), level: 'warning' as const } : true;
  };

/** A clip lies over a photo, so one on its own is not drawn. Home alone has an example under it. */
export const needsPhoto =
  (photo: string) =>
  (value: { asset?: unknown } | undefined, { parent, document }: ValidationContext) =>
    value?.asset &&
    document?._type !== 'homePage' &&
    !(parent as Record<string, { asset?: unknown } | undefined>)?.[photo]?.asset
      ? 'Add the photo above as well. The video does not show without it.'
      : true;

/** The clip that plays over the `photo` beside it in the same form (PhotoSlot.astro). */
export const clipField = (photo = 'photo') =>
  defineField({
    name: 'clip',
    title: 'Short video (optional)',
    type: 'file',
    description:
      'Plays silently over the photo. Best: 5 to 10 seconds, phone held sideways and still, an .mp4 under 1 MB (640 pixels wide, no sound), exported with "Fast start" or "Web optimized" on. Add the photo too: it shows first, and it is all some visitors see. The same rule about children’s faces.',
    options: { accept: HERO_VIDEO_ACCEPT },
    validation: (R) => [R.custom(needsPhoto(photo)), R.custom(heroVideoCheck('small'))],
  });
