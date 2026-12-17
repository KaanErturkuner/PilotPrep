import { useContext } from 'react';
import { ProgressContext, type ProgressApi } from './progressContext';

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
