import { emptyProgress, type ProgressState } from '../schemas';
import { migrate } from './migrations';

/** Minimal storage surface so the store can be tested without a browser. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const PROGRESS_KEY = 'pilotprep:v1';
export const PROGRESS_PREV_KEY = 'pilotprep:v1:prev';
export const SAVE_DEBOUNCE_MS = 300;

export type LoadSource = 'current' | 'previous' | 'new';
export interface LoadResult {
  state: ProgressState;
  source: LoadSource;
}

export type WriteResult = { ok: true } | { ok: false; reason: 'quota' | 'unknown' };

export interface Scheduler {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export const browserScheduler: Scheduler = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => {
    clearTimeout(h as ReturnType<typeof setTimeout>);
  },
};

export interface ProgressStoreOptions {
  storage: KeyValueStorage;
  now: () => string;
  uiLanguage?: 'tr' | 'en';
  scheduler?: Scheduler;
  debounceMs?: number;
  onWrite?: (result: WriteResult) => void;
}

export interface ProgressStore {
  /** Reads current; falls back to the previous copy; else a fresh state. Never throws. */
  load(): LoadResult;
  /** Debounced save. The last state passed wins. */
  save(state: ProgressState): void;
  /** Writes any pending state now. */
  flush(): WriteResult | null;
  /** Writes the state immediately (used by backup restore). */
  writeNow(state: ProgressState): WriteResult;
  /** Removes all progress (reset). */
  clear(): void;
  hasPending(): boolean;
}

function isQuota(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}

export function createProgressStore(opts: ProgressStoreOptions): ProgressStore {
  const scheduler = opts.scheduler ?? browserScheduler;
  const debounceMs = opts.debounceMs ?? SAVE_DEBOUNCE_MS;
  let pending: ProgressState | null = null;
  let timer: unknown = null;

  const readKey = (key: string): ProgressState | null => {
    const raw = opts.storage.getItem(key);
    if (raw === null) return null;
    try {
      const res = migrate(JSON.parse(raw) as unknown);
      return res.ok ? res.state : null;
    } catch {
      return null;
    }
  };

  const writeNow = (state: ProgressState): WriteResult => {
    const result = writeRaw(state);
    opts.onWrite?.(result);
    return result;
  };

  const writeRaw = (state: ProgressState): WriteResult => {
    try {
      // Keep the previous good copy before overwriting (03 §5 rollback).
      const current = opts.storage.getItem(PROGRESS_KEY);
      if (current !== null && readKey(PROGRESS_KEY) !== null) {
        opts.storage.setItem(PROGRESS_PREV_KEY, current);
      }
      opts.storage.setItem(PROGRESS_KEY, JSON.stringify(state));
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: isQuota(err) ? 'quota' : 'unknown' };
    }
  };

  const cancelTimer = () => {
    if (timer !== null) scheduler.clear(timer);
    timer = null;
  };

  const flush = (): WriteResult | null => {
    cancelTimer();
    if (pending === null) return null;
    const state = pending;
    pending = null;
    return writeNow(state);
  };

  return {
    load() {
      const current = readKey(PROGRESS_KEY);
      if (current) return { state: current, source: 'current' };
      const prev = readKey(PROGRESS_PREV_KEY);
      if (prev) return { state: prev, source: 'previous' };
      return {
        state: emptyProgress(opts.now(), opts.uiLanguage ?? 'tr'),
        source: 'new',
      };
    },
    save(state) {
      pending = state;
      cancelTimer();
      timer = scheduler.set(() => {
        timer = null;
        flush();
      }, debounceMs);
    },
    flush,
    writeNow(state) {
      cancelTimer();
      pending = null;
      return writeNow(state);
    },
    clear() {
      cancelTimer();
      pending = null;
      opts.storage.removeItem(PROGRESS_KEY);
      opts.storage.removeItem(PROGRESS_PREV_KEY);
    },
    hasPending: () => pending !== null,
  };
}
