import { addDays, localDayKey } from './date';

/**
 * Leitner 5-box spaced repetition (06 §4). Pure functions.
 * Box 1 = 1 day, 2 = 2 days, 3 = 4 days, 4 = 7 days, 5 = 14 days.
 */
export type Box = 1 | 2 | 3 | 4 | 5;
export const BOX_INTERVAL_DAYS: Readonly<Record<Box, number>> = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };

export interface LeitnerCard {
  box: Box;
  baseBox?: Box;
  dueDate: string;
  lastAnsweredAt: string;
  correctCount: number;
  wrongCount: number;
}

/** Box after one answer from `base`: wrong → 1; correct → one box up, max 5 (AK-27: new card correct → 2). */
export function boxAfterAnswer(base: Box, correct: boolean): Box {
  if (!correct) return 1;
  if (base >= 5) return 5;
  return (base + 1) as Box;
}

/**
 * Applies an answer on local day `today`. A second answer on the same day is computed from the
 * box before today, so it replaces today's result instead of stacking (AK-27).
 */
export function applyAnswer(
  prev: LeitnerCard | undefined,
  correct: boolean,
  today: string,
  nowIso: string,
): LeitnerCard {
  const answeredToday = prev !== undefined && localDayKey(new Date(prev.lastAnsweredAt)) === today;
  const base: Box = prev === undefined ? 1 : answeredToday ? (prev.baseBox ?? prev.box) : prev.box;
  const box = boxAfterAnswer(base, correct);
  return {
    box,
    baseBox: base,
    dueDate: addDays(today, BOX_INTERVAL_DAYS[box]),
    lastAnsweredAt: nowIso,
    correctCount: (prev?.correctCount ?? 0) + (correct ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (correct ? 0 : 1),
  };
}

/** Due = dueDate on or before today (local day). */
export function isDue(card: Pick<LeitnerCard, 'dueDate'>, today: string): boolean {
  return card.dueDate <= today;
}

export function dueIds(
  cards: Record<string, Pick<LeitnerCard, 'dueDate'>>,
  today: string,
): string[] {
  return Object.keys(cards).filter((id) => {
    const c = cards[id];
    return c !== undefined && isDue(c, today);
  });
}
