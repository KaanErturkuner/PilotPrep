import { createContext } from 'react';
import type { ProgressState } from '../schemas';
import type { LoadSource, WriteResult } from '../storage/progressStore';

export interface ProgressApi {
  state: ProgressState;
  source: LoadSource;
  /** True after a failed write (e.g. storage full). */
  storageError: boolean;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  replace: (next: ProgressState) => WriteResult;
  reset: () => void;
}

export const ProgressContext = createContext<ProgressApi | null>(null);
