import { describe, expect, it } from 'vitest';
import { buildDailyPlan, type PlanInput } from './plan';

const base: PlanInput = {
  goalMinutes: 20,
  briefLearnedToday: false,
  dueCount: 0,
  weakestSubjectId: null,
  checkrideDoneToday: false,
  daysSinceCase: 1,
};

describe('buildDailyPlan (09 §5)', () => {
  it('starts with the brief and fills the goal; reviews are capped at half the goal', () => {
    const plan = buildDailyPlan({ ...base, dueCount: 100, weakestSubjectId: 'met' });
    expect(plan.map((p) => p.id)).toEqual(['brief', 'review', 'topic']);
    expect(plan.find((p) => p.id === 'review')?.minutes).toBe(10);
  });

  it('adds a quick checkride round when at least 8 minutes remain, otherwise extra RFW time', () => {
    expect(buildDailyPlan({ ...base, briefLearnedToday: true }).map((p) => p.id)).toEqual([
      'brief',
      'checkride',
    ]);
    const tight = buildDailyPlan({
      ...base,
      goalMinutes: 12,
      dueCount: 4,
    });
    expect(tight.map((p) => p.id)).toEqual(['brief', 'review', 'extra']);
  });

  it('suggests a black box case at least once a week (AK-36 step 5)', () => {
    expect(buildDailyPlan({ ...base, daysSinceCase: 3 }).some((p) => p.id === 'case')).toBe(false);
    expect(buildDailyPlan({ ...base, daysSinceCase: 7 }).some((p) => p.id === 'case')).toBe(true);
    expect(buildDailyPlan({ ...base, daysSinceCase: null }).some((p) => p.id === 'case')).toBe(
      true,
    );
  });

  it('marks done items from the facts it was given', () => {
    const plan = buildDailyPlan({ ...base, briefLearnedToday: true, checkrideDoneToday: true });
    expect(plan.find((p) => p.id === 'brief')?.done).toBe(true);
    expect(plan.find((p) => p.id === 'checkride')?.done).toBe(true);
  });

  it('uses a 40-minute goal close to the interview (AC-FD-5 via suggestedDailyGoal)', () => {
    const plan = buildDailyPlan({
      ...base,
      goalMinutes: 40,
      dueCount: 60,
      weakestSubjectId: 'met',
    });
    const total = plan.filter((p) => p.id !== 'case').reduce((s, p) => s + p.minutes, 0);
    expect(total).toBeLessThanOrEqual(40);
  });
});
