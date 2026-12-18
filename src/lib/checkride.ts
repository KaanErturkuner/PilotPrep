import type { CheckrideSection } from '../schemas/checkride';
import type { CheckrideSession } from '../schemas/progress';
import { shuffle, type Rng } from './random';
import { suggestedScore } from './checkrideScoring';

/** Modes and section rules (docs/05 §3; AK-22, AK-23 predictions). */
export type CheckrideMode = 'quick' | 'full' | 'weak';
export const SECTION_ORDER: readonly CheckrideSection[] = ['hr', 'technical', 'english', 'crm'];
/** Full simulation: İK 10 → Teknik 15 → İngilizce 10 → CRM 10 dk (AK-22). */
export const FULL_MINUTES: Record<CheckrideSection, number> = { hr: 10, technical: 15, english: 10, crm: 10 };
/** Suggested time per question (AK-23). */
export const SECONDS_PER_QUESTION = 90;
export const QUICK_COUNT = 5;
export const WEAK_COUNT = 5;
/** A section needs this many scored answers before the weak-topic mode may use it. */
export const MIN_SCORED_FOR_WEAK = 3;

export type Bank = Record<CheckrideSection, readonly { id: string; section: CheckrideSection }[]>;
export interface SectionStat {
  average: number;
  count: number;
}
export type SectionStats = Partial<Record<CheckrideSection, SectionStat>>;

/** Quick round: 5 random questions; questions asked in the last 7 days come last (docs/05 §3). */
export function planQuick(
  bank: Bank,
  sections: readonly CheckrideSection[],
  rng: Rng,
  recentIds: ReadonlySet<string>,
): string[] {
  const pool = sections.flatMap((s) => bank[s]);
  const fresh = shuffle(
    rng,
    pool.filter((q) => !recentIds.has(q.id)),
  );
  const repeated = shuffle(
    rng,
    pool.filter((q) => recentIds.has(q.id)),
  );
  return [...fresh, ...repeated].slice(0, QUICK_COUNT).map((q) => q.id);
}

/** Full simulation: each section gets as many questions as fit its minutes at 90 s each. */
export function planFull(bank: Bank, rng: Rng): string[] {
  return SECTION_ORDER.flatMap((s) => {
    const count = Math.floor((FULL_MINUTES[s] * 60) / SECONDS_PER_QUESTION);
    return shuffle(rng, bank[s]).slice(0, count).map((q) => q.id);
  });
}

/** Weak-topic round: the lowest-average section with enough scored answers. Null → "do a round first". */
export function weakSection(stats: SectionStats): CheckrideSection | null {
  let worst: CheckrideSection | null = null;
  let worstAvg = Infinity;
  for (const s of SECTION_ORDER) {
    const st = stats[s];
    if (!st || st.count < MIN_SCORED_FOR_WEAK) continue;
    if (st.average < worstAvg) {
      worstAvg = st.average;
      worst = s;
    }
  }
  return worst;
}

export function planWeak(bank: Bank, stats: SectionStats, rng: Rng): string[] | null {
  const section = weakSection(stats);
  if (!section) return null;
  return shuffle(rng, bank[section]).slice(0, WEAK_COUNT).map((q) => q.id);
}

/** Average score per section over every scored item in the given sessions. */
export function sectionStats(
  sessions: readonly CheckrideSession[],
  sectionOf: (questionId: string) => CheckrideSection | undefined,
): SectionStats {
  const sums: Partial<Record<CheckrideSection, { total: number; count: number }>> = {};
  for (const session of sessions) {
    for (const item of session.items) {
      if (item.score === undefined) continue;
      const section = sectionOf(item.questionId);
      if (!section) continue;
      const acc = sums[section] ?? { total: 0, count: 0 };
      acc.total += item.score;
      acc.count += 1;
      sums[section] = acc;
    }
  }
  const out: SectionStats = {};
  for (const s of SECTION_ORDER) {
    const acc = sums[s];
    if (acc) out[s] = { average: acc.total / acc.count, count: acc.count };
  }
  return out;
}

/** Index of the item being answered (first without a score), or -1 when the round is complete. */
export function currentIndex(session: CheckrideSession): number {
  return session.items.findIndex((i) => i.score === undefined);
}

export function isComplete(session: CheckrideSession): boolean {
  return session.items.length > 0 && currentIndex(session) === -1;
}

/** Remaining seconds for a question, from its start timestamp (survives refresh and hidden tabs, AC-CR-2/10). */
export function remainingSeconds(startedAtIso: string, nowMs: number): number {
  const elapsed = Math.floor((nowMs - Date.parse(startedAtIso)) / 1000);
  return Math.max(0, SECONDS_PER_QUESTION - elapsed);
}

/** Lowest-scored items of a finished round, for the "weak 3" report. */
export function weakestItems(session: CheckrideSession, n = 3): CheckrideSession['items'] {
  return session.items
    .filter((i) => i.score !== undefined)
    .slice()
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, n);
}

/** Suggested score from the covered expected points (AK-24). */
export function suggestFromPoints(covered: number, total: number): 1 | 2 | 3 | 4 | 5 {
  return suggestedScore(covered, total);
}
