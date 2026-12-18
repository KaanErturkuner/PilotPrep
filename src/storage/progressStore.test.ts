import { beforeEach, describe, expect, it } from 'vitest';
import { emptyProgress } from '../schemas';
import { exportBackup, parseBackup } from './backup';
import {
  createProgressStore,
  PROGRESS_KEY,
  PROGRESS_PREV_KEY,
  type KeyValueStorage,
  type Scheduler,
} from './progressStore';

class MemStorage implements KeyValueStorage {
  data = new Map<string, string>();
  failWrites = false;
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    if (this.failWrites) {
      const e = new Error('full');
      e.name = 'QuotaExceededError';
      throw e;
    }
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

function fakeScheduler(): Scheduler & { run(): void; pending: number } {
  let fn: (() => void) | null = null;
  return {
    set: (f) => {
      fn = f;
      return 1;
    },
    clear: () => {
      fn = null;
    },
    run() {
      const f = fn;
      fn = null;
      f?.();
    },
    get pending() {
      return fn ? 1 : 0;
    },
  };
}

const NOW = '2026-12-17T09:00:00.000Z';
let storage: MemStorage;
let sched: ReturnType<typeof fakeScheduler>;

beforeEach(() => {
  storage = new MemStorage();
  sched = fakeScheduler();
});

describe('progress store', () => {
  it('returns a fresh state when nothing is stored', () => {
    const store = createProgressStore({ storage, now: () => NOW });
    const res = store.load();
    expect(res.source).toBe('new');
    expect(res.state.createdAt).toBe(NOW);
  });

  it('debounces saves and writes only the last state', () => {
    const store = createProgressStore({ storage, now: () => NOW, scheduler: sched });
    const a = emptyProgress(NOW);
    store.save(a);
    store.save({ ...a, settings: { uiLanguage: 'en' } });
    expect(storage.data.has(PROGRESS_KEY)).toBe(false);
    sched.run();
    expect(JSON.parse(storage.data.get(PROGRESS_KEY) ?? '{}')).toMatchObject({
      settings: { uiLanguage: 'en' },
    });
  });

  it('flush writes pending state immediately', () => {
    const store = createProgressStore({ storage, now: () => NOW, scheduler: sched });
    store.save(emptyProgress(NOW));
    expect(store.hasPending()).toBe(true);
    expect(store.flush()).toEqual({ ok: true });
    expect(store.hasPending()).toBe(false);
    expect(storage.data.has(PROGRESS_KEY)).toBe(true);
  });

  it('keeps the previous good copy and falls back to it when current is corrupt', () => {
    const store = createProgressStore({ storage, now: () => NOW, scheduler: sched });
    const first = emptyProgress(NOW, 'tr');
    store.writeNow(first);
    store.writeNow(emptyProgress(NOW, 'en'));
    expect(storage.data.has(PROGRESS_PREV_KEY)).toBe(true);
    storage.data.set(PROGRESS_KEY, '{broken');
    const res = store.load();
    expect(res.source).toBe('previous');
    expect(res.state.settings.uiLanguage).toBe('tr');
  });

  it('reports quota errors without throwing', () => {
    const store = createProgressStore({ storage, now: () => NOW });
    storage.failWrites = true;
    expect(store.writeNow(emptyProgress(NOW))).toEqual({ ok: false, reason: 'quota' });
  });

  it('clear removes both copies', () => {
    const store = createProgressStore({ storage, now: () => NOW });
    store.writeNow(emptyProgress(NOW));
    store.writeNow(emptyProgress(NOW));
    store.clear();
    expect(storage.data.size).toBe(0);
  });
});

describe('backup', () => {
  it('round-trips a state', () => {
    const state = emptyProgress(NOW, 'en');
    const res = parseBackup(exportBackup(state, NOW));
    expect(res).toEqual({ ok: true, state, exportedAt: NOW });
  });

  it('rejects invalid JSON, wrong format and invalid data', () => {
    expect(parseBackup('{nope')).toEqual({ ok: false, error: 'not-json' });
    expect(parseBackup('{"format":"other"}')).toEqual({ ok: false, error: 'wrong-format' });
    const bad = JSON.stringify({
      format: 'pilotprep-backup',
      backupVersion: 1,
      exportedAt: NOW,
      data: { schemaVersion: 1 },
    });
    expect(parseBackup(bad)).toEqual({ ok: false, error: 'invalid-data' });
  });

  it('rejects a backup from a newer schema', () => {
    const bad = JSON.stringify({
      format: 'pilotprep-backup',
      backupVersion: 1,
      exportedAt: NOW,
      data: { ...emptyProgress(NOW), schemaVersion: 9 },
    });
    expect(parseBackup(bad)).toEqual({ ok: false, error: 'newer-schema' });
  });
});
