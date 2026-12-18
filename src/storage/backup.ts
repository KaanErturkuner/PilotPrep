import type { ProgressState } from '../schemas';
import { migrate } from './migrations';

/** Backup file format (03 §5). Plain JSON the user downloads and can restore later. */
export const BACKUP_FORMAT = 'pilotprep-backup';

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT;
  backupVersion: 1;
  exportedAt: string;
  data: ProgressState;
}

export function exportBackup(state: ProgressState, exportedAt: string): string {
  const envelope: BackupEnvelope = {
    format: BACKUP_FORMAT,
    backupVersion: 1,
    exportedAt,
    data: state,
  };
  return JSON.stringify(envelope, null, 2);
}

export type ParseBackupResult =
  | { ok: true; state: ProgressState; exportedAt: string }
  | { ok: false; error: 'not-json' | 'wrong-format' | 'invalid-data' | 'newer-schema' };

/** Parses and validates a backup without touching storage. Use the result only after the user confirms. */
export function parseBackup(text: string): ParseBackupResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, error: 'not-json' };
  }
  if (typeof raw !== 'object' || raw === null) return { ok: false, error: 'wrong-format' };
  const env = raw as Partial<BackupEnvelope>;
  if (
    env.format !== BACKUP_FORMAT ||
    env.backupVersion !== 1 ||
    typeof env.exportedAt !== 'string'
  ) {
    return { ok: false, error: 'wrong-format' };
  }
  const res = migrate(env.data);
  if (!res.ok) {
    return { ok: false, error: res.error === 'newer-schema' ? 'newer-schema' : 'invalid-data' };
  }
  return { ok: true, state: res.state, exportedAt: env.exportedAt };
}
