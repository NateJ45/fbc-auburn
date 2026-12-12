// Foundation, edit with care
// =============================================================================
// useOpenRequestCount - how many requests are waiting (FBC Auburn, 2026-12-12)
// =============================================================================
// For the sidebar badge. Returns the number of open requests, or null when it
// cannot be known (not signed in, Requests not set up, the website did not
// answer): show no badge for null, and no badge for 0 unless you want one.
// Looks again every minute, when the tab comes back into view, and straight
// away after anything in the Requests tool or a document dialog changes one.
// =============================================================================
import { useEffect, useState } from 'react';
import { useClient } from 'sanity';
import { studioApi, WORKFLOW_API_VERSION } from '../workflow/studioApi';
import { REQUESTS_API, REQUESTS_CHANGED } from './api';

const EVERY_MS = 60_000;

export function useOpenRequestCount(): number | null {
  const client = useClient({ apiVersion: WORKFLOW_API_VERSION });
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let gone = false;
    const look = async () => {
      const r = await studioApi<{ count?: number }>(client, `${REQUESTS_API}?count=1`);
      if (gone) return;
      setCount(r.body.ok && typeof r.body.count === 'number' ? r.body.count : null);
    };
    void look();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void look();
    }, EVERY_MS);
    const again = () => void look();
    const visible = () => document.visibilityState === 'visible' && void look();
    window.addEventListener(REQUESTS_CHANGED, again);
    document.addEventListener('visibilitychange', visible);
    return () => {
      gone = true;
      window.clearInterval(timer);
      window.removeEventListener(REQUESTS_CHANGED, again);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [client]);

  return count;
}
