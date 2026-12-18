import type { ProgressState } from '../schemas';
import type { LeitnerCard } from './leitner';
import { activeDaysInWindow } from './scoring';
import {
  crmComponent,
  interviewComponent,
  readinessScore,
  rhythmComponent,
  technicalComponent,
  type ReadinessResult,
} from './readiness';

/** Flight Deck inputs derived from progress (09 §2–§4). Pure. */

/** A Leitner card is "last answered correctly" when it sits above box 1 (wrong answers go to box 1). */
export function lastAnswerCorrect(card: Pick<LeitnerCard, 'box'>): boolean {
  return card.box > 1;
}

export interface DeckComponents {
  technical: number | null;
  interview: number | null;
  crm: number | null;
  rhythm: number | null;
}

/** True when the user has produced any data; an empty app shows the empty state (AC-FD-8). */
export function hasAnyData(state: ProgressState): boolean {
  return (
    Object.keys(state.activity.days).length > 0 ||
    Object.keys(state.rfw.cards).length > 0 ||
    state.checkride.sessions.length > 0 ||
    Object.keys(state.blackBox.cases).length > 0
  );
}

export function deckComponents(
  state: ProgressState,
  today: string,
  publishedCases: number,
): DeckComponents {
  const cards = Object.values(state.rfw.cards);
  const scores = [...state.checkride.sessions]
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .flatMap((s) => s.items.flatMap((i) => (i.score === undefined ? [] : [i.score])));
  const completed = Object.values(state.blackBox.cases).filter(
    (c) => c.completedAt !== undefined,
  ).length;
  const activeDays = activeDaysInWindow(state.activity.days, today, 14);
  return {
    technical: technicalComponent(cards.map(lastAnswerCorrect)),
    interview: interviewComponent(scores),
    crm: crmComponent(completed, publishedCases),
    rhythm: activeDays === 0 ? null : rhythmComponent(activeDays),
  };
}

/** Overall score; null when nothing has been done yet. */
export function deckScore(
  state: ProgressState,
  today: string,
  publishedCases: number,
): ReadinessResult {
  if (!hasAnyData(state))
    return { score: null, missing: ['technical', 'interview', 'crm', 'rhythm'] };
  return readinessScore(deckComponents(state, today, publishedCases));
}

export interface TopicStat {
  subjectId: string;
  answered: number;
  correct: number;
  /** Percent of answered questions whose last answer was correct; null when nothing answered. */
  rate: number | null;
}

export function topicStats(
  cards: Readonly<Record<string, LeitnerCard>>,
  subjectOf: (questionId: string) => string | undefined,
  subjectIds: readonly string[],
): TopicStat[] {
  return subjectIds.map((subjectId) => {
    const mine = Object.entries(cards)
      .filter(([qid]) => subjectOf(qid) === subjectId)
      .map(([, c]) => c);
    const correct = mine.filter(lastAnswerCorrect).length;
    return {
      subjectId,
      answered: mine.length,
      correct,
      rate: mine.length === 0 ? null : Math.round((correct / mine.length) * 100),
    };
  });
}

/** Weakest topic among those with answers; ties resolved by subject order. */
export function weakestTopic(stats: readonly TopicStat[]): TopicStat | undefined {
  let worst: TopicStat | undefined;
  for (const s of stats) {
    if (s.rate === null) continue;
    if (worst === undefined || s.rate < (worst.rate ?? 101)) worst = s;
  }
  return worst;
}
