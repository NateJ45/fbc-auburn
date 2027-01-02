// Safe to edit by hand
// Whether a page already shows a picture, so the same one is not put under it again. The footer's photo
// of the building (Footer.astro) steps aside on a page that has it at the top, such as Plan your visit.

interface Picture {
  asset?: { _ref?: string; _id?: string } | null;
}

/** True when the page's own content uses this picture anywhere. */
export function showsPicture(content: unknown, picture: Picture | null | undefined): boolean {
  const id = picture?.asset?._ref ?? picture?.asset?._id;
  return !!id && (JSON.stringify(content ?? null) ?? '').includes(id);
}
