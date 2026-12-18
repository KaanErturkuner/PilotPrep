import type { ProgressState } from '../schemas';
import { applyAnswer, type LeitnerCard } from './leitner';
import { recordActivity } from './scoring';

/** Daily Brief rules (07 §3, §5). Pure functions; the UI calls them through the progress store. */

export type BriefDb = ProgressState['dailyBrief'];
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export interface CardRef {
  id: string;
  themeId: string;
  order: number;
}
export interface ThemeRef {
  id: string;
  weekday: Weekday;
}

function firstUnseen(
  cards: readonly CardRef[],
  seen: ReadonlySet<string>,
  themeId: string | undefined,
): CardRef | undefined {
  const pool = cards.filter((c) => !seen.has(c.id));
  const inTheme = themeId === undefined ? [] : pool.filter((c) => c.themeId === themeId);
  const list = inTheme.length > 0 ? inTheme : pool;
  return [...list].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))[0];
}

/**
 * Assigns the card for `day` (07 §3). An existing valid assignment is kept for the whole day.
 * Unseen cards of the weekday's theme come first; then any unseen card; when all are seen the
 * cycle increases and `seenCardIds` restarts. Days that were never opened get no assignment.
 */
export function pickCardForDay(
  day: string,
  weekday: Weekday,
  cards: readonly CardRef[],
  themes: readonly ThemeRef[],
  db: BriefDb,
): BriefDb {
  const current = db.assignments[day];
  if (current !== undefined && cards.some((c) => c.id === current)) return db;

  const themeId = themes.find((t) => t.weekday === weekday)?.id;
  let seen = new Set(db.seenCardIds);
  let cycle = db.cycle;
  let pick = firstUnseen(cards, seen, themeId);
  if (pick === undefined) {
    cycle += 1;
    seen = new Set();
    pick = firstUnseen(cards, seen, themeId);
  }
  if (pick === undefined) return db;

  return {
    ...db,
    cycle,
    seenCardIds: [...seen, pick.id],
    assignments: { ...db.assignments, [day]: pick.id },
  };
}

/** Toggles "Öğrendim" for a card. Marking it also makes the day active for the streak (AC-DB-6, AK-31). */
export function toggleLearned(state: ProgressState, day: string, cardId: string): ProgressState {
  const { [cardId]: existing, ...rest } = state.dailyBrief.learned;
  if (existing !== undefined) {
    return { ...state, dailyBrief: { ...state.dailyBrief, learned: rest } };
  }
  const next: ProgressState = {
    ...state,
    dailyBrief: { ...state.dailyBrief, learned: { ...rest, [cardId]: day } },
  };
  return recordActivity(next, day, { actions: 1 });
}

export interface MiniTestAnswer {
  questionId: string;
  correct: boolean;
}

/**
 * Stores a finished mini test (AC-DB-5): the day's score, and each missed question enters the RFW
 * review list as a Leitner card (box 1). Correct answers do not change the review list.
 */
export function finishMiniTest(
  state: ProgressState,
  day: string,
  answers: readonly MiniTestAnswer[],
  nowIso: string,
): ProgressState {
  const correct = answers.filter((a) => a.correct).length;
  const rfwCards: Record<string, LeitnerCard> = { ...state.rfw.cards };
  for (const a of answers) {
    if (a.correct) continue;
    rfwCards[a.questionId] = applyAnswer(rfwCards[a.questionId], false, day, nowIso);
  }
  const withTest: ProgressState = {
    ...state,
    rfw: { ...state.rfw, cards: rfwCards },
    dailyBrief: {
      ...state.dailyBrief,
      quizResults: { ...state.dailyBrief.quizResults, [day]: { correct, total: answers.length } },
    },
  };
  return answers.length > 0 ? recordActivity(withTest, day, { actions: answers.length }) : withTest;
}
