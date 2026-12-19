// Safe to edit by hand
// =============================================================================
// The last part of a web address: small letters, numbers and dashes (2026-12-19)
// =============================================================================
// An address with a space in it, once changed, files a redirect that Cloudflare refuses, and
// then nothing published reaches the website (src/lib/redirect-spaces.ts is the other half).
// So every slug field checks the shape:
//   validation: addressRules,          or optionalAddressRules when the address may be empty
//
// An address that is already on the website and breaks the rule only gets a warning. Changing it
// would break links people have, so it may stay until someone changes it themselves.
// =============================================================================
import type { SlugRule, SlugValue, ValidationContext } from 'sanity';

export const ADDRESS_MESSAGE =
  'Use only small letters, numbers and dashes. Press Generate to fix it.';
export const LIVE_ADDRESS_MESSAGE =
  'This address is already on the website, so it can stay. A new one should use only small letters, numbers and dashes.';

/** An empty address is for `required()` to speak about, not this. */
export const isPlainAddress = (value?: string): boolean => !value || /^[a-z0-9-]+$/.test(value);

/** The published document behind a draft or a scheduled version. */
export const publishedId = (id: string): string => id.replace(/^(drafts|versions\.[^.]+)\./, '');

type Context = Pick<ValidationContext, 'document' | 'getClient'>;

/** Is this very address the one visitors use now? If that cannot be read, treat it as new. */
async function isLive(value: string, context: Context): Promise<boolean> {
  const id = context.document?._id;
  if (!id) return false;
  try {
    const live = await context
      .getClient({ apiVersion: '2026-05-01' })
      .fetch<string | null>('*[_id == $id][0].slug.current', { id: publishedId(id) });
    return live === value;
  } catch {
    return false;
  }
}

/** Blocks a new address with the wrong shape. */
export async function newAddress(slug: SlugValue | undefined, context: Context) {
  const v = slug?.current;
  return isPlainAddress(v) || (await isLive(v!, context)) ? true : ADDRESS_MESSAGE;
}

/** Warns about a live one. */
export async function liveAddress(slug: SlugValue | undefined, context: Context) {
  const v = slug?.current;
  return !isPlainAddress(v) && (await isLive(v!, context)) ? LIVE_ADDRESS_MESSAGE : true;
}

export const optionalAddressRules = (rule: SlugRule): SlugRule[] => [
  rule.custom(newAddress),
  rule.custom(liveAddress).warning(),
];

// required() goes on the blocking rule alone, or an empty box would say it twice.
export const addressRules = (rule: SlugRule): SlugRule[] => [
  rule.required().custom(newAddress),
  rule.custom(liveAddress).warning(),
];
