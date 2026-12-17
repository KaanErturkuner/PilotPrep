import { ProgressState } from '../schemas';

/**
 * Schema migrations (03 §5). Version 1 is the only version so far; the map is the
 * place to add `1 -> 2` etc. Unknown or future versions are rejected, never guessed.
 */
export const CURRENT_SCHEMA_VERSION = 1;

type Migration = (raw: Record<string, unknown>) => Record<string, unknown>;

const migrations: Record<number, Migration> = {};

export type MigrateResult = { ok: true; state: ProgressState } | { ok: false; error: string };

export function migrate(raw: unknown): MigrateResult {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ok: false, error: 'not-an-object' };
  }
  let obj = raw as Record<string, unknown>;
  let version = obj['schemaVersion'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'bad-schema-version' };
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    return { ok: false, error: 'newer-schema' };
  }
  while (version < CURRENT_SCHEMA_VERSION) {
    const step = migrations[version];
    if (!step) return { ok: false, error: `missing-migration-${String(version)}` };
    obj = step(obj);
    version += 1;
  }
  const parsed = ProgressState.safeParse(obj);
  if (!parsed.success) return { ok: false, error: 'invalid-state' };
  return { ok: true, state: parsed.data };
}
