import type { ProgressState } from '../schemas';
import { addDays, daysBetween } from './date';

/** Activity rules (07 §5, 09 §3). Pure functions; the UI and the progress store call them. */
export const ACTIVITY_TICK_MINUTES = 0.25; // 15 s
export const IDLE_LIMIT_MS = 2 * 60_000; // AK-37

type Days = ProgressState['activity']['days'];

/** Minutes to add for one tick: only while visible and the user acted within the idle limit. */
export function activeIncrementMinutes(
  lastInteractionMs: number,
  nowMs: number,
  visible: boolean,
): number {
  if (!visible || nowMs - lastInteractionMs > IDLE_LIMIT_MS) return 0;
  return ACTIVITY_TICK_MINUTES;
}

export function recordActivity(
  state: ProgressState,
  day: string,
  add: { minutes?: number; actions?: number },
): ProgressState {
  const prev = state.activity.days[day] ?? { minutes: 0, actions: 0 };
  return {
    ...state,
    activity: {
      days: {
        ...state.activity.days,
        [day]: {
          minutes: prev.minutes + (add.minutes ?? 0),
          actions: prev.actions + (add.actions ?? 0),
        },
      },
    },
  };
}

/** A day is active when any minute or action was recorded on it. */
export function isActiveDay(days: Days, day: string): boolean {
  const d = days[day];
  return d !== undefined && (d.minutes > 0 || d.actions > 0);
}

/** Consecutive active days ending today; if today has no activity yet, the count starts yesterday. */
export function currentStreak(days: Days, today: string): number {
  let day = isActiveDay(days, today) ? today : addDays(today, -1);
  let n = 0;
  while (isActiveDay(days, day)) {
    n += 1;
    day = addDays(day, -1);
  }
  return n;
}

/** Active days within the last `window` days, including today ("Düzen" input, 09 §3). */
export function activeDaysInWindow(days: Days, today: string, window: number): number {
  let n = 0;
  for (let i = 0; i < window; i += 1) {
    if (isActiveDay(days, addDays(today, -i))) n += 1;
  }
  return n;
}

export function minutesInWindow(days: Days, today: string, window: number): number {
  let total = 0;
  for (let i = 0; i < window; i += 1) {
    total += days[addDays(today, -i)]?.minutes ?? 0;
  }
  return Math.round(total);
}

/** Suggested daily goal: 20 min by default, 40 min when the interview is under 14 days away (09 §4). */
export function suggestedDailyGoal(interviewDate: string | undefined, today: string): number {
  if (interviewDate === undefined) return 20;
  const left = daysBetween(today, interviewDate);
  return left >= 0 && left < 14 ? 40 : 20;
}
