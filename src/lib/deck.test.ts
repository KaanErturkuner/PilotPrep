import { describe, expect, it } from 'vitest';
import { emptyProgress } from '../schemas';
import { deckScore, hasAnyData, topicStats, weakestTopic } from './deck';
import type { LeitnerCard } from './leitner';

const T = '2026-12-18T10:00:00.000Z';
const card = (box: 1 | 2 | 3 | 4 | 5): LeitnerCard => ({
  box,
  dueDate: '2026-12-19',
  lastAnsweredAt: T,
  correctCount: box > 1 ? 1 : 0,
  wrongCount: box > 1 ? 0 : 1,
});

describe('Flight Deck inputs (09 §2–§3)', () => {
  it('shows the empty state until the user has any data (AC-FD-8)', () => {
    const state = emptyProgress(T);
    expect(hasAnyData(state)).toBe(false);
    expect(deckScore(state, '2026-12-18', 10).score).toBeNull();
  });

  it('builds the score from the components it has and lists the missing ones', () => {
    const state = emptyProgress(T);
    state.activity.days = { '2026-12-18': { minutes: 20, actions: 3 } };
    const result = deckScore(state, '2026-12-18', 10);
    expect(result.score).not.toBeNull();
    // CRM with 0 of 10 cases completed is a real value (0), not missing data.
    expect(result.missing).toEqual(['technical', 'interview']);
  });

  it('heat map: rate of last correct answers per subject; unanswered subjects have no rate', () => {
    const cards = { 'q-a1': card(2), 'q-a2': card(1), 'q-b1': card(4) };
    const subjectOf = (q: string) =>
      q.startsWith('q-a') ? 'met' : q.startsWith('q-b') ? 'gn' : undefined;
    const stats = topicStats(cards, subjectOf, ['met', 'gn', 'agk']);
    expect(stats).toEqual([
      { subjectId: 'met', answered: 2, correct: 1, rate: 50 },
      { subjectId: 'gn', answered: 1, correct: 1, rate: 100 },
      { subjectId: 'agk', answered: 0, correct: 0, rate: null },
    ]);
    expect(weakestTopic(stats)?.subjectId).toBe('met');
    expect(weakestTopic([{ subjectId: 'x', answered: 0, correct: 0, rate: null }])).toBeUndefined();
  });
});
