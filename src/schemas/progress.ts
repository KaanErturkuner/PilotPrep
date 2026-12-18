import { z } from 'zod';

/** Local progress state (04 §7). Stored under one localStorage key (03 §5). */
const LocalDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const IsoTime = z.string().min(1);

export const RfwSession = z.object({
  id: z.string().min(1),
  startedAt: IsoTime,
  endedAt: IsoTime.optional(),
  mode: z.enum(['topic', 'timed-mixed', 'wrong-only', 'due-review']),
  subjectIds: z.array(z.string().min(1)),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      correct: z.boolean(),
      answeredAt: IsoTime,
      ms: z.number().nonnegative(),
    }),
  ),
});
export type RfwSession = z.infer<typeof RfwSession>;

export const CheckrideSession = z.object({
  id: z.string().min(1),
  startedAt: IsoTime,
  endedAt: IsoTime.optional(),
  mode: z.enum(['quick', 'full', 'weak']),
  items: z.array(
    z.object({
      questionId: z.string().min(1),
      startedAt: IsoTime,
      answerText: z.string().optional(),
      spokenSeconds: z.number().nonnegative().optional(),
      coveredPointIdx: z.array(z.number().int().nonnegative()),
      score: z
        .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])
        .optional(),
    }),
  ),
});
export type CheckrideSession = z.infer<typeof CheckrideSession>;

export const Story = z.object({
  id: z.string().min(1),
  title: z.string(),
  tags: z.array(z.string().min(1)),
  situation: z.string(),
  task: z.string(),
  action: z.string(),
  result: z.string(),
  updatedAt: LocalDay,
});
export type Story = z.infer<typeof Story>;

export const ProgressState = z.object({
  schemaVersion: z.literal(1),
  createdAt: IsoTime,
  settings: z.object({
    uiLanguage: z.enum(['tr', 'en']),
    interviewDate: LocalDay.optional(),
    dailyGoalMinutes: z.number().int().positive().optional(),
    lastBackupAt: LocalDay.optional(),
  }),
  activity: z.object({
    days: z.record(
      LocalDay,
      z.object({ minutes: z.number().nonnegative(), actions: z.number().int().nonnegative() }),
    ),
  }),
  rfw: z.object({
    cards: z.record(
      z.string().min(1),
      z.object({
        box: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
        baseBox: z
          .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])
          .optional(),
        dueDate: LocalDay,
        lastAnsweredAt: IsoTime,
        correctCount: z.number().int().nonnegative(),
        wrongCount: z.number().int().nonnegative(),
      }),
    ),
    sessions: z.array(RfwSession),
  }),
  checkride: z.object({
    sessions: z.array(CheckrideSession),
    reviewList: z.array(z.string().min(1)),
    stories: z.array(Story),
  }),
  dailyBrief: z.object({
    seenCardIds: z.array(z.string().min(1)),
    cycle: z.number().int().nonnegative(),
    assignments: z.record(LocalDay, z.string().min(1)),
    learned: z.record(z.string().min(1), LocalDay),
    quizResults: z.record(
      LocalDay,
      z.object({ correct: z.number().int(), total: z.number().int() }),
    ),
  }),
  blackBox: z.object({
    cases: z.record(
      z.string().min(1),
      z.object({
        startedAt: IsoTime,
        completedAt: IsoTime.optional(),
        choices: z.record(
          z.string().min(1),
          z.object({ optionId: z.string().optional(), freeText: z.string().optional() }),
        ),
        oneMinuteText: z.string().optional(),
        /** Screen index where the user left off (AC-BB-6). */
        step: z.number().int().nonnegative().optional(),
      }),
    ),
  }),
});
export type ProgressState = z.infer<typeof ProgressState>;

export function emptyProgress(now: string, uiLanguage: 'tr' | 'en' = 'tr'): ProgressState {
  return {
    schemaVersion: 1,
    createdAt: now,
    settings: { uiLanguage },
    activity: { days: {} },
    rfw: { cards: {}, sessions: [] },
    checkride: { sessions: [], reviewList: [], stories: [] },
    dailyBrief: {
      seenCardIds: [],
      cycle: 0,
      assignments: {},
      learned: {},
      quizResults: {},
    },
    blackBox: { cases: {} },
  };
}
