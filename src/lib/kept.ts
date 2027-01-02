// Safe to edit by hand
// Reads something once and keeps the answer, so a build asks Sanity once however many parts of its
// pages need it.
//
// It keeps the ANSWER, never the promise. The Studio's live preview is drawn by a Worker, where a
// read belongs to the visit that started it. Called off half way (an editor clicks on to the next
// page), its promise never settles, and until 2027-01-02 everything that waited on it afterwards
// drew an error page until that Worker was started again: Home, Events and every page with a date.
// `kept.test.ts` fails if a promise is kept in src/lib again.

const everything = new Set<(olderThan?: number) => void>();

/** `read`, asked once. Two parts that ask in the same moment both read; whoever asks later does not. */
export function kept<A extends unknown[], T>(read: (...args: A) => Promise<T>) {
  let answer: { value: T; at: number } | null = null;
  const ask = async (...args: A): Promise<T> => {
    if (answer) return answer.value;
    const value = await read(...args);
    answer = { value, at: Date.now() };
    return value;
  };
  const forget = (olderThan = 0) => {
    if (answer && Date.now() - answer.at >= olderThan) answer = null;
  };
  everything.add(forget);
  return Object.assign(ask, { forget });
}

/**
 * Forgets every kept answer, or the ones older than so many milliseconds. The live preview does this
 * for each page it draws: a Worker can run for hours, and an editor who has just changed a service
 * time should see the new one.
 */
export function forgetKept(olderThan = 0): void {
  for (const forget of everything) forget(olderThan);
}
