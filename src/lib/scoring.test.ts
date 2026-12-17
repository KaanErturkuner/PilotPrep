import { describe, expect, it } from 'vitest';
import { emptyProgress } from '../schemas';
import {
  activeDaysInWindow,
  activeIncrementMinutes,
  currentStreak,
  IDLE_LIMIT_MS,
  minutesInWindow,
  recordActivity,
  suggestedDailyGoal,
} from './scoring';

const TODAY = '2026-12-17';
const base = () => emptyProgress('2026-12-01T00:00:00.000Z');

describe('activity ticks', () => {
  it('counts only when visible and recently interacted', () => {
    expect(activeIncrementMinutes(0, 1000, true)).toBeGreaterThan(0);
    expect(activeIncrementMinutes(0, 1000, false)).toBe(0);
    expect(activeIncrementMinutes(0, IDLE_LIMIT_MS + 1, true)).toBe(0);
  });
});

describe('streak and windows', () => {
  it('counts consecutive days ending today', () => {
    let s = base();
    for (const d of ['2026-12-15', '2026-12-16', '2026-12-17']) {
      s = recordActivity(s, d, { minutes: 5 });
    }
    expect(currentStreak(s.activity.days, TODAY)).toBe(3);
  });

  it('keeps yesterday streak alive until today has activity', () => {
    let s = base();
    s = recordActivity(s, '2026-12-16', { minutes: 3 });
    expect(currentStreak(s.activity.days, TODAY)).toBe(1);
  });

  it('breaks on a gap', () => {
    let s = base();
    s = recordActivity(s, '2026-12-14', { actions: 1 });
    s = recordActivity(s, '2026-12-16', { actions: 1 });
    expect(currentStreak(s.activity.days, TODAY)).toBe(1);
  });

  it('counts active days and minutes in a window', () => {
    let s = base();
    s = recordActivity(s, '2026-12-17', { minutes: 10.4 });
    s = recordActivity(s, '2026-12-10', { minutes: 99 });
    expect(activeDaysInWindow(s.activity.days, TODAY, 14)).toBe(2);
    expect(minutesInWindow(s.activity.days, TODAY, 7)).toBe(10);
  });
});

describe('suggested daily goal', () => {
  it('is 20 min by default and 40 min within 14 days of the interview', () => {
    expect(suggestedDailyGoal(undefined, TODAY)).toBe(20);
    expect(suggestedDailyGoal('2027-03-01', TODAY)).toBe(20);
    expect(suggestedDailyGoal('2026-12-25', TODAY)).toBe(40);
  });
});
