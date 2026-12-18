import { describe, expect, it } from 'vitest';
import { addDays, isoWeekday } from './date';
import {
  pickCardForDay,
  type BriefDb,
  type CardRef,
  type ThemeRef,
  type Weekday,
} from './dailyBrief';
import { emptyProgress } from '../schemas';

/** 7 themes × 13 cards, one theme with 12 (AK-19 table): same shape as data/daily-brief. */
const THEMES: ThemeRef[] = [1, 2, 3, 4, 5, 6, 7].map((w) => ({
  id: `theme-${String(w)}`,
  weekday: w as Weekday,
}));
const CARDS: CardRef[] = THEMES.flatMap((t, ti) =>
  Array.from({ length: ti === 6 ? 12 : 13 }, (_, i) => ({
    id: `card-${String(ti + 1)}-${String(i + 1)}`,
    themeId: t.id,
    order: i + 1,
  })),
);
const EMPTY: BriefDb = { seenCardIds: [], cycle: 0, assignments: {}, learned: {}, quizResults: {} };

function run(days: number, start: string, cards = CARDS, themes = THEMES) {
  let db = EMPTY;
  const out: { day: string; weekday: Weekday; cardId: string }[] = [];
  for (let d = 0; d < days; d += 1) {
    const day = addDays(start, d);
    const weekday = isoWeekday(day);
    db = pickCardForDay(day, weekday, cards, themes, db);
    const cardId = db.assignments[day];
    if (cardId === undefined) throw new Error(`no card for ${day}`);
    out.push({ day, weekday, cardId });
  }
  return { db, out };
}

describe('pickCardForDay (07 §3)', () => {
  it('keeps the same card for the whole day (AC-DB-2)', () => {
    const first = pickCardForDay('2027-03-01', 1, CARDS, THEMES, EMPTY);
    const again = pickCardForDay('2027-03-01', 1, CARDS, THEMES, first);
    expect(again).toBe(first);
  });

  it('uses the weekday theme on the first week (AC-DB-4)', () => {
    const { out } = run(7, '2027-03-01'); // 2027-03-01 is a Monday
    for (const row of out) {
      const themeId = THEMES.find((t) => t.weekday === row.weekday)?.id;
      expect(CARDS.find((c) => c.id === row.cardId)?.themeId).toBe(themeId);
    }
  });

  it('never repeats a card within a cycle; 90 days cover all 90 cards once (AC-DB-3)', () => {
    const { db, out } = run(90, '2027-03-01');
    const ids = out.map((r) => r.cardId);
    expect(new Set(ids).size).toBe(90);
    expect(db.cycle).toBe(0);
    expect(db.seenCardIds).toHaveLength(90);
  });

  it('starts a new cycle after all cards are seen', () => {
    const { db } = run(91, '2027-03-01');
    expect(db.cycle).toBe(1);
    expect(db.seenCardIds).toHaveLength(1);
  });

  it('does not assign cards for days that were never opened (AC-DB-7, AK-29)', () => {
    let db = pickCardForDay('2027-03-01', 1, CARDS, THEMES, EMPTY);
    db = pickCardForDay('2027-03-05', 5, CARDS, THEMES, db);
    expect(Object.keys(db.assignments).sort()).toEqual(['2027-03-01', '2027-03-05']);
    expect(db.seenCardIds).toHaveLength(2);
  });

  it('falls back to any unseen card when the weekday theme is exhausted', () => {
    const tuesdayOnly: CardRef[] = CARDS.filter((c) => c.themeId === 'theme-2');
    const db = run(13, '2027-03-02', tuesdayOnly).db; // 13 Tuesdays-of-theme picks, then next
    expect(db.seenCardIds).toHaveLength(13);
    const next = pickCardForDay('2027-03-16', 2, CARDS, THEMES, db);
    expect(CARDS.find((c) => c.id === next.assignments['2027-03-16'])?.themeId).not.toBe('theme-2');
  });

  it('returns the same state when there are no cards', () => {
    expect(pickCardForDay('2027-03-01', 1, [], THEMES, EMPTY)).toBe(EMPTY);
  });
});

describe('progress rules for the brief (AC-DB-5, AC-DB-6)', () => {
  it('a learned mark makes the day active for the streak', async () => {
    const { toggleLearned } = await import('./dailyBrief');
    const { currentStreak } = await import('./scoring');
    const state = emptyProgress('2027-03-01T00:00:00.000Z');
    const marked = toggleLearned(state, '2027-03-01', 'card-1-1');
    expect(marked.dailyBrief.learned['card-1-1']).toBe('2027-03-01');
    expect(currentStreak(marked.activity.days, '2027-03-01')).toBe(1);
    const unmarked = toggleLearned(marked, '2027-03-01', 'card-1-1');
    expect(unmarked.dailyBrief.learned).toEqual({});
  });

  it('missed mini-test questions enter the RFW review list in box 1; correct ones do not', async () => {
    const { finishMiniTest } = await import('./dailyBrief');
    const state = emptyProgress('2027-03-01T00:00:00.000Z');
    const done = finishMiniTest(
      state,
      '2027-03-01',
      [
        { questionId: 'q-a', correct: true },
        { questionId: 'q-b', correct: false },
        { questionId: 'q-c', correct: true },
      ],
      '2027-03-01T08:00:00.000Z',
    );
    expect(done.dailyBrief.quizResults['2027-03-01']).toEqual({ correct: 2, total: 3 });
    expect(Object.keys(done.rfw.cards)).toEqual(['q-b']);
    expect(done.rfw.cards['q-b']?.box).toBe(1);
    expect(done.rfw.cards['q-b']?.wrongCount).toBe(1);
  });
});
