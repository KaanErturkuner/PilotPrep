/**
 * Readiness score (09 §3, AK-35 proposal). Each component is 0–100 or null when there is no data.
 * Missing components drop out and the remaining weights are normalised.
 */
export const WEIGHTS = { technical: 0.4, interview: 0.35, crm: 0.15, rhythm: 0.1 } as const;
export const MIN_TECHNICAL_ANSWERS = 20;

export interface ReadinessInput {
  technical: number | null;
  interview: number | null;
  crm: number | null;
  rhythm: number | null;
}

export interface ReadinessResult {
  score: number | null;
  missing: (keyof typeof WEIGHTS)[];
}

export function readinessScore(input: ReadinessInput): ReadinessResult {
  const keys = Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[];
  const present = keys.filter((k) => input[k] !== null);
  const missing = keys.filter((k) => input[k] === null);
  if (present.length === 0) return { score: null, missing };
  const totalWeight = present.reduce((sum, k) => sum + WEIGHTS[k], 0);
  const weighted = present.reduce((sum, k) => sum + WEIGHTS[k] * (input[k] ?? 0), 0);
  return { score: Math.round(weighted / totalWeight), missing };
}

/** Technical component: share of correct *last* answers among answered questions; null below 20 answered. */
export function technicalComponent(lastCorrect: boolean[]): number | null {
  if (lastCorrect.length < MIN_TECHNICAL_ANSWERS) return null;
  return (lastCorrect.filter(Boolean).length / lastCorrect.length) * 100;
}

/** Interview component: mean of the last 30 scored items (1–5) mapped to 0–100. */
export function interviewComponent(lastScores: number[]): number | null {
  if (lastScores.length === 0) return null;
  const last = lastScores.slice(-30);
  const mean = last.reduce((a, b) => a + b, 0) / last.length;
  return ((mean - 1) / 4) * 100;
}

/** CRM component: completed cases / published cases. */
export function crmComponent(completed: number, published: number): number | null {
  if (published === 0) return null;
  return (completed / published) * 100;
}

/** Rhythm component: active days in the last 14 / 14. */
export function rhythmComponent(activeDays14: number): number {
  return (activeDays14 / 14) * 100;
}
