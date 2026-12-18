/** Daily plan (09 §5, AK-36 proposal). Pure: the UI supplies the facts, this returns the items. */

export type PlanItemId = 'brief' | 'review' | 'topic' | 'checkride' | 'extra' | 'case';

export interface PlanItem {
  id: PlanItemId;
  minutes: number;
  done: boolean;
  /** Due review cards (review), or the weakest subject id (topic). */
  count?: number;
  subjectId?: string;
}

export interface PlanInput {
  goalMinutes: number;
  briefLearnedToday: boolean;
  dueCount: number;
  weakestSubjectId: string | null;
  checkrideDoneToday: boolean;
  /** Days since the last completed CRM case; null when never. */
  daysSinceCase: number | null;
}

export const BRIEF_MINUTES = 3;
export const TOPIC_MINUTES = 7;
export const CHECKRIDE_QUICK_MINUTES = 8;
export const CASE_MINUTES = 10;
export const CASE_INTERVAL_DAYS = 7;
/** Reviews take 0.5 min per card and at most half the goal (09 §5, step 2). */
export const REVIEW_MINUTES_PER_CARD = 0.5;

export function buildDailyPlan(input: PlanInput): PlanItem[] {
  const items: PlanItem[] = [];
  let remaining = input.goalMinutes;

  items.push({ id: 'brief', minutes: BRIEF_MINUTES, done: input.briefLearnedToday });
  remaining -= BRIEF_MINUTES;

  if (input.dueCount > 0) {
    const budget = Math.min(input.dueCount * REVIEW_MINUTES_PER_CARD, input.goalMinutes / 2);
    const minutes = Math.max(1, Math.round(budget));
    items.push({ id: 'review', minutes, done: false, count: input.dueCount });
    remaining -= minutes;
  }

  if (input.weakestSubjectId !== null) {
    items.push({
      id: 'topic',
      minutes: TOPIC_MINUTES,
      done: false,
      subjectId: input.weakestSubjectId,
    });
    remaining -= TOPIC_MINUTES;
  }

  if (remaining >= CHECKRIDE_QUICK_MINUTES) {
    items.push({
      id: 'checkride',
      minutes: CHECKRIDE_QUICK_MINUTES,
      done: input.checkrideDoneToday,
    });
  } else if (remaining > 0) {
    items.push({ id: 'extra', minutes: remaining, done: false });
  }

  if (input.daysSinceCase === null || input.daysSinceCase >= CASE_INTERVAL_DAYS) {
    items.push({ id: 'case', minutes: CASE_MINUTES, done: false });
  }

  return items;
}
