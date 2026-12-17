import { describe, expect, it } from 'vitest';
import {
  BlackBoxCase,
  BriefCard,
  CheckrideQuestion,
  ProgressState,
  RfwQuestion,
  emptyProgress,
} from './index';

const meta = {
  status: 'draft' as const,
  sourceIds: ['src-icao-annex3'],
  author: 'content-writer',
  updatedAt: '2026-12-20',
  version: 1,
};
const txt = { tr: 'Metin', en: 'Text' };

describe('common rules', () => {
  it('rejects empty TR or EN text', () => {
    const bad = { ...meta, id: 'rfw-met-0001', type: 'true-false', subjectId: 'meteorology', difficulty: 1,
      prompt: { tr: '', en: 'x' }, explanation: txt, answer: true };
    expect(RfwQuestion.safeParse(bad).success).toBe(false);
  });

  it('requires reviewedBy once status is reviewed', () => {
    const q = { ...meta, status: 'reviewed', id: 'cr-tech-0001', section: 'technical', difficulty: 1,
      question: txt, hints: [txt], expectedPoints: [txt, txt, txt], followUps: [], useStar: false, storyTags: [] };
    expect(CheckrideQuestion.safeParse(q).success).toBe(false);
    expect(CheckrideQuestion.safeParse({ ...q, reviewedBy: 'fact-checker' }).success).toBe(true);
  });

  it('rejects non kebab-case ids', () => {
    const q = { ...meta, id: 'CR_Tech_1', section: 'hr', difficulty: 2, question: txt, hints: [txt],
      expectedPoints: [txt, txt, txt], followUps: [], useStar: true, storyTags: ['conflict'] };
    expect(CheckrideQuestion.safeParse(q).success).toBe(false);
  });
});

describe('RFW questions', () => {
  const base = { ...meta, id: 'rfw-met-0012', subjectId: 'meteorology', difficulty: 1 as const,
    prompt: txt, explanation: txt };

  it('accepts a valid MCQ with a matching correct option', () => {
    const q = { ...base, type: 'mcq', options: [
      { id: 'a', text: txt }, { id: 'b', text: txt }, { id: 'c', text: txt } ], correctOptionId: 'a' };
    expect(RfwQuestion.safeParse(q).success).toBe(true);
  });

  it('rejects an MCQ whose correct option is missing', () => {
    const q = { ...base, type: 'mcq', options: [
      { id: 'a', text: txt }, { id: 'b', text: txt }, { id: 'c', text: txt } ], correctOptionId: 'z' };
    expect(RfwQuestion.safeParse(q).success).toBe(false);
  });

  it('rejects a calc question with neither answer nor generator', () => {
    const q = { ...base, type: 'calc', unit: 'kt', tolerance: 1 };
    expect(RfwQuestion.safeParse(q).success).toBe(false);
  });
});

describe('Daily Brief and Black Box', () => {
  it('requires exactly three linked questions per card', () => {
    const card = { ...meta, id: 'db-0001', themeId: 'meteorology', title: txt, body: txt,
      whyItMatters: txt, howAskedInInterview: txt, linkedQuestionIds: ['a', 'b'], order: 0 };
    expect(BriefCard.safeParse(card).success).toBe(false);
    expect(BriefCard.safeParse({ ...card, linkedQuestionIds: ['a', 'b', 'c'] }).success).toBe(true);
  });

  it('rejects a decision point placed after the timeline ends', () => {
    const step = { step: 1, text: txt };
    const c = { ...meta, id: 'bb-test-1977', title: txt, year: 1977, aircraftAndOperation: txt,
      summary: txt, timeline: [step, step, step, step, step],
      decisionPoints: [
        { id: 'd1', afterTimelineStep: 9, prompt: txt, options: [{ id: 'a', text: txt }, { id: 'b', text: txt }],
          whatHappened: txt, discussion: txt },
        { id: 'd2', afterTimelineStep: 2, prompt: txt, options: [{ id: 'a', text: txt }, { id: 'b', text: txt }],
          whatHappened: txt, discussion: txt },
      ],
      findings: [txt], crmSkills: [], crmLessons: [txt], oneMinuteExample: txt, reportSourceId: 'src-report-x' };
    expect(BlackBoxCase.safeParse(c).success).toBe(false);
  });
});

describe('progress state', () => {
  it('accepts the empty state and rejects an unknown schema version', () => {
    const empty = emptyProgress('2026-12-20T10:00:00Z');
    expect(ProgressState.safeParse(empty).success).toBe(true);
    expect(ProgressState.safeParse({ ...empty, schemaVersion: 2 }).success).toBe(false);
  });
});
