// Foundation, edit with care
// Where the review page and the bar on the site's pages keep the same answers: localStorage on the
// client's own phone. Nothing here talks to the network.
import { REVIEW } from '@/data/review';
import { site } from '@/data/site';
import { loadReview, saveReview, type ReviewState } from '@/lib/review';

const KEY = `${site.storageKeyPrefix}-review-v1`;

/** Some private windows throw on the very mention of localStorage. */
function store(kind: 'localStorage' | 'sessionStorage'): Storage | null {
  try {
    return window[kind];
  } catch {
    return null;
  }
}

export const load = (): ReviewState => loadReview(store('localStorage'), KEY, REVIEW);
export const save = (state: ReviewState): boolean => saveReview(store('localStorage'), KEY, state);

/**
 * The trip from the list to a page and back, for this tab: `back` is the step to return to
 * ("#pages", "#q-leaders"), `page` the page that was opened. Having a `back` is what shows the bar.
 */
export const trip = {
  get: (what: 'back' | 'page'): string => {
    try {
      return store('sessionStorage')?.getItem(`review-${what}`) ?? '';
    } catch {
      return '';
    }
  },
  set: (what: 'back' | 'page', value: string) => {
    try {
      store('sessionStorage')?.setItem(`review-${what}`, value);
    } catch {
      // No bar on the page then; the phone's own Back button still returns to the list.
    }
  },
};
