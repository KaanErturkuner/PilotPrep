import { describe, expect, it } from 'vitest';
import { applyAnswer, boxAfterAnswer, dueIds, type LeitnerCard } from './leitner';

const T0 = '2026-12-17';
const NOW = '2026-12-17T10:00:00.000Z';

function card(over: Partial<LeitnerCard>): LeitnerCard {
  return {
    box: 1,
    dueDate: T0,
    lastAnsweredAt: '2026-12-10T10:00:00.000Z',
    correctCount: 0,
    wrongCount: 0,
    ...over,
  };
}

describe('boxAfterAnswer', () => {
  it('moves up one box on correct, capped at 5', () => {
    expect(boxAfterAnswer(2, true)).toBe(3);
    expect(boxAfterAnswer(4, true)).toBe(5);
    expect(boxAfterAnswer(5, true)).toBe(5);
  });

  it('drops to box 1 on wrong', () => {
    expect(boxAfterAnswer(5, false)).toBe(1);
    expect(boxAfterAnswer(3, false)).toBe(1);
  });
});

describe('applyAnswer', () => {
  it('new card: first correct goes to box 2 due in 2 days (AK-27)', () => {
    const c = applyAnswer(undefined, true, T0, NOW);
    expect(c).toMatchObject({ box: 2, dueDate: '2026-12-19', correctCount: 1, wrongCount: 0 });
  });

  it('new card: first wrong goes to box 1 due tomorrow', () => {
    const c = applyAnswer(undefined, false, T0, NOW);
    expect(c).toMatchObject({ box: 1, dueDate: '2026-12-18', wrongCount: 1 });
  });

  it('box 5 stays at 5 with a 14-day interval', () => {
    const c = applyAnswer(card({ box: 5, baseBox: 5 }), true, T0, NOW);
    expect(c.box).toBe(5);
    expect(c.dueDate).toBe('2026-12-31');
  });

  it('uses box intervals 1, 2, 4, 7, 14 days', () => {
    expect(applyAnswer(card({ box: 2 }), true, T0, NOW).dueDate).toBe('2026-12-21');
    expect(applyAnswer(card({ box: 3 }), true, T0, NOW).dueDate).toBe('2026-12-24');
    expect(applyAnswer(card({ box: 4 }), true, T0, NOW).dueDate).toBe('2026-12-31');
  });

  it('same-day re-answer is computed from the box before today (AK-27)', () => {
    const first = applyAnswer(card({ box: 3 }), true, T0, NOW); // box 4 today
    expect(first.box).toBe(4);
    const second = applyAnswer(first, false, T0, '2026-12-17T11:00:00.000Z');
    expect(second.box).toBe(1);
    const third = applyAnswer(second, true, T0, '2026-12-17T12:00:00.000Z');
    expect(third.box).toBe(4); // base 3 + correct
    expect(third.correctCount).toBe(2);
    expect(third.wrongCount).toBe(1);
  });

  it('next-day answer builds on the stored box', () => {
    const today = applyAnswer(card({ box: 3 }), true, T0, NOW);
    const tomorrow = applyAnswer(today, true, '2026-12-18', '2026-12-18T10:00:00.000Z');
    expect(tomorrow.box).toBe(5);
  });
});

describe('due selection', () => {
  it('returns cards whose due date is today or earlier', () => {
    const cards = {
      a: { dueDate: '2026-12-16' },
      b: { dueDate: T0 },
      c: { dueDate: '2026-12-18' },
    };
    expect(dueIds(cards, T0).sort()).toEqual(['a', 'b']);
  });
});
