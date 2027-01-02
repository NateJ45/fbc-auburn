// Safe to edit by hand
// Which drawing stands beside the words in an Invitation band, the last thing on most pages
// (FinalCta.astro, EndScene.astro): the church door, or two people with coffee. Left on "Pick one for
// me" it follows the button: one that goes to Contact is an offer to talk, so it gets the coffee.
import { stegaClean } from '@sanity/client/stega';

export type EndScene = 'door' | 'coffee';

/** The choices in the Studio, in the order they show. */
export const END_SCENES = [
  { value: 'door', title: 'The church door, and somebody at it' },
  { value: 'coffee', title: 'Two people and a pot of coffee' },
  { value: 'none', title: 'No drawing' },
] as const;

/** The drawing for a band, or null for none. `href` is where its button goes. */
export function endScene(chosen: unknown, href: string | null | undefined): EndScene | null {
  const choice = typeof chosen === 'string' ? stegaClean(chosen).trim() : '';
  if (choice === 'none') return null;
  if (choice === 'door' || choice === 'coffee') return choice;
  return /^\/contact(?:[/?#]|$)/.test(href ?? '') ? 'coffee' : 'door';
}
