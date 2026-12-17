import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { activeIncrementMinutes, recordActivity } from '../lib/scoring';
import { localDayKey } from '../lib/date';
import { emptyProgress, type ProgressState } from '../schemas';
import {
  createProgressStore,
  type KeyValueStorage,
  type ProgressStore,
  type WriteResult,
} from '../storage/progressStore';
import type { Lang } from '../i18n/I18nContext';
import { ProgressContext, type ProgressApi } from './progressContext';

const nowIso = () => new Date().toISOString();

/** localStorage wrapped so that a blocked or unavailable storage never crashes the app. */
function browserStorage(): KeyValueStorage {
  return {
    getItem: (k) => {
      try {
        return window.localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    setItem: (k, v) => {
      window.localStorage.setItem(k, v);
    },
    removeItem: (k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // Nothing to remove when storage is unavailable.
      }
    },
  };
}

const ACTIVITY_TICK_MS = 15_000;

export function ProgressProvider({
  children,
  defaultLang,
}: {
  children: ReactNode;
  defaultLang: Lang;
}) {
  const [storageError, setStorageError] = useState(false);
  const [boot] = useState(() => {
    const store: ProgressStore = createProgressStore({
      storage: browserStorage(),
      now: nowIso,
      uiLanguage: defaultLang,
      onWrite: (r) => {
        setStorageError(!r.ok);
      },
    });
    return { store, first: store.load() };
  });
  const { store } = boot;
  const [state, setState] = useState<ProgressState>(boot.first.state);
  const stateRef = useRef(state);

  const replace = useCallback(
    (next: ProgressState): WriteResult => {
      stateRef.current = next;
      setState(next);
      return store.writeNow(next);
    },
    [store],
  );

  const update = useCallback(
    (fn: (s: ProgressState) => ProgressState) => {
      const next = fn(stateRef.current);
      stateRef.current = next;
      setState(next);
      store.save(next);
    },
    [store],
  );

  const reset = useCallback(() => {
    store.clear();
    replace(emptyProgress(nowIso(), stateRef.current.settings.uiLanguage));
  }, [store, replace]);

  // Save on the way out so the debounce never loses the last change.
  useEffect(() => {
    const flush = () => {
      store.flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [store]);

  // Active-time counter (AK-37): counts only while the page is visible and the user interacted < 2 min ago.
  useEffect(() => {
    let lastInteraction = Date.now();
    const mark = () => {
      lastInteraction = Date.now();
    };
    const tick = setInterval(() => {
      const minutes = activeIncrementMinutes(
        lastInteraction,
        Date.now(),
        document.visibilityState === 'visible',
      );
      if (minutes > 0) {
        update((s) => recordActivity(s, localDayKey(new Date()), { minutes }));
      }
    }, ACTIVITY_TICK_MS);
    window.addEventListener('pointerdown', mark);
    window.addEventListener('keydown', mark);
    return () => {
      clearInterval(tick);
      window.removeEventListener('pointerdown', mark);
      window.removeEventListener('keydown', mark);
    };
  }, [update]);

  const value = useMemo<ProgressApi>(
    () => ({ state, source: boot.first.source, storageError, update, replace, reset }),
    [state, boot.first.source, storageError, update, replace, reset],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}
