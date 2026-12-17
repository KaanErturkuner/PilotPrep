/**
 * Suggested Checkride score (AK-24 proposal): 1 + round(4 × marked / total), clamped to 1–5.
 * The candidate may change the suggested value; this is only the default.
 */
export function suggestedScore(covered: number, total: number): 1 | 2 | 3 | 4 | 5 {
  if (total <= 0) return 1;
  const raw = 1 + Math.round((4 * covered) / total);
  const clamped = Math.min(5, Math.max(1, raw));
  return clamped as 1 | 2 | 3 | 4 | 5;
}
