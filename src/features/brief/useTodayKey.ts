import { useEffect, useState } from 'react';
import { localDayKey } from '../../lib/date';

/** Today's local day key; refreshed when the app regains focus so a new day shows a new card (AC-DB-7). */
export function useTodayKey(): string {
  const [key, setKey] = useState(() => localDayKey(new Date()));
  useEffect(() => {
    const refresh = () => {
      setKey(localDayKey(new Date()));
    };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return key;
}
