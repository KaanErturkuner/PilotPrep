import { describe, expect, it } from 'vitest';
import { buildScreens, caseStatus, filterCases, isAnswered, resumeIndex } from './blackBox';
import { emptyProgress } from '../schemas';
import type { BlackBoxCase } from '../schemas/blackBox';

const t = (en: string) => ({ tr: en, en });
const dp = (id: string, after: number) => ({
  id,
  afterTimelineStep: after,
  prompt: t('p'),
  options: [
    { id: 'a', text: t('a') },
    { id: 'b', text: t('b') },
  ],
  whatHappened: t('w'),
  discussion: t('d'),
});
const sample = {
  id: 'bb-sample',
  status: 'draft',
  sourceIds: ['src-x'],
  sourceRefs: [{ sourceId: 'src-x', locator: 'x' }],
  author: 'content-writer',
  updatedAt: '2026-12-18',
  version: 1,
  title: t('T'),
  year: 2000,
  aircraftAndOperation: t('A'),
  summary: t('S'),
  timeline: [1, 2, 3, 4, 5].map((step) => ({ step, text: t(`s${String(step)}`) })),
  decisionPoints: [dp('d1', 2), dp('d2', 2), dp('d3', 4)],
  findings: [t('f')],
  crmSkills: ['communication'],
  crmLessons: [t('l')],
  oneMinuteExample: t('m'),
  reportSourceId: 'src-x',
} as unknown as BlackBoxCase;

describe('buildScreens (08 §3)', () => {
  it('orders steps, decisions with their outcomes, then findings and the one-minute exercise', () => {
    const kinds = buildScreens(sample).map((s) => s.kind);
    expect(kinds).toEqual([
      'step',
      'step',
      'decision',
      'outcome',
      'decision',
      'outcome',
      'step',
      'step',
      'decision',
      'outcome',
      'step',
      'findings',
      'minute',
    ]);
    expect(kinds.at(-2)).toBe('findings');
    expect(kinds.at(-1)).toBe('minute');
    expect(kinds.filter((k) => k === 'decision')).toHaveLength(3);
  });
});

describe('answers and filters', () => {
  it('requires an option or at least one character of free text (AC-BB-4)', () => {
    expect(isAnswered(undefined)).toBe(false);
    expect(isAnswered({ optionId: 'a' })).toBe(true);
    expect(isAnswered({ freeText: '   ' })).toBe(false);
    expect(isAnswered({ freeText: 'x' })).toBe(true);
  });

  it('filters by CRM skill and keeps every case when no skill is chosen (AC-BB-5)', () => {
    const other = { ...sample, id: 'bb-other', crmSkills: ['leadership'] };
    expect(filterCases([sample, other], 'communication').map((c) => c.id)).toEqual(['bb-sample']);
    expect(filterCases([sample, other], undefined)).toHaveLength(2);
  });

  it('reports status and resumes at a clamped step (AC-BB-6)', () => {
    const state = emptyProgress('2026-12-18T00:00:00.000Z');
    expect(caseStatus(state, 'bb-sample')).toBe('new');
    state.blackBox.cases['bb-sample'] = {
      startedAt: '2026-12-18T00:00:00.000Z',
      choices: {},
      step: 3,
    };
    expect(caseStatus(state, 'bb-sample')).toBe('started');
    state.blackBox.cases['bb-sample'] = {
      startedAt: '2026-12-18T00:00:00.000Z',
      choices: {},
      completedAt: '2026-12-18T01:00:00.000Z',
    };
    expect(caseStatus(state, 'bb-sample')).toBe('completed');
    expect(resumeIndex(3, 14)).toBe(3);
    expect(resumeIndex(99, 14)).toBe(13);
    expect(resumeIndex(undefined, 14)).toBe(0);
  });
});
