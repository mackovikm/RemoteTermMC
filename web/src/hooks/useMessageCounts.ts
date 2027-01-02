import { useEffect, useState } from 'react';
import { api } from '../api';

/** Number of received messages per contact; reloaded shortly after `trigger` changes. */
export function useMessageCounts(trigger: unknown): Record<string, number> {
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    let cancelled = false;
    // debounced: a burst of messages means one request
    const timer = window.setTimeout(() => {
      Promise.resolve()
        .then(() => api.getMessageCounts())
        .then((result) => {
          if (!cancelled && result) setCounts(result);
        })
        .catch(() => {});
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trigger]);
  return counts;
}
