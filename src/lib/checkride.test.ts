import { describe, expect, it } from 'vitest';
import { createRng } from './random';
import {
  currentIndex,
  isComplete,
  planFull,
  planQuick,
  planWeak,
  remainingSeconds,
  sectionStats,
  weakSection,
  weakestItems,
  type Bank,
} from './checkride';
import type { CheckrideSession } from '../schemas/progress';

function bank(n: number): Bank {
  const mk = (section: Bank['hr'][number]['section'], prefix: string) =>
    Array.from({ length: n }, (_, i) => ({ id: `${prefix}-${String(i)}`, section }));
  return { hr: mk('hr', 'hr'), technical: mk('technical', 'tech'), english: mk('english', 'en'), crm: mk('crm', 'crm') };
}

describe('planQuick', () => {
  it('returns 5 unique questions from the chosen sections', () => {
    const ids = planQuick(bank(10), ['technical'], createRng(1), new Set());
    expect(ids).toHaveLength(5);
    expect(new Set(ids).size).toBe(5);
    expect(ids.every((id) => id.startsWith('tech-'))).toBe(true);
  });

  it('prefers questions not asked recently', () => {
    const recent = new Set(['tech-0', 'tech-1', 'tech-2']);
    const ids = planQuick(bank(10), ['technical'], createRng(3), recent);
    expect(ids.filter((id) => recent.has(id))).toHaveLength(0);
  });
});

describe('planFull', () => {
  it('uses 6/10/6/6 questions in the İK → Teknik → İngilizce → CRM order (AK-22, AK-23)', () => {
    const ids = planFull(bank(30), createRng(7));
    const prefixes = ids.map((id) => id.split('-')[0]);
    expect(prefixes.filter((p) => p === 'hr')).toHaveLength(6);
    expect(prefixes.filter((p) => p === 'tech')).toHaveLength(10);
    expect(prefixes.filter((p) => p === 'en')).toHaveLength(6);
    expect(prefixes.filter((p) => p === 'crm')).toHaveLength(6);
    expect(prefixes.slice(0, 6).every((p) => p === 'hr')).toBe(true);
    expect(prefixes.slice(-6).every((p) => p === 'crm')).toBe(true);
  });
});

describe('weak round', () => {
  it('picks the lowest-average section with enough scored answers', () => {
    const stats = {
      hr: { average: 4, count: 5 },
      technical: { average: 2.5, count: 4 },
      english: { average: 1, count: 2 },
    };
    expect(weakSection(stats)).toBe('technical');
  });

  it('returns null without enough data', () => {
    expect(weakSection({ hr: { average: 1, count: 2 } })).toBeNull();
    expect(planWeak(bank(10), {}, createRng(1))).toBeNull();
  });
});

const session = (scores: Array<number | undefined>): CheckrideSession => ({
  id: 's',
  startedAt: '2026-12-18T10:00:00.000Z',
  mode: 'quick',
  items: scores.map((score, i) => ({
    questionId: `q${String(i)}`,
    startedAt: '2026-12-18T10:00:00.000Z',
    coveredPointIdx: [],
    ...(score === undefined ? {} : { score: score as 1 | 2 | 3 | 4 | 5 }),
  })),
});

describe('round progress', () => {
  it('finds the current item and completion', () => {
    expect(currentIndex(session([3, undefined, undefined]))).toBe(1);
    expect(isComplete(session([3, 4]))).toBe(true);
    expect(isComplete(session([3, undefined]))).toBe(false);
  });

  it('counts remaining seconds from the start timestamp', () => {
    const start = Date.parse('2026-12-18T10:00:00.000Z');
    expect(remainingSeconds('2026-12-18T10:00:00.000Z', start + 30_000)).toBe(60);
    expect(remainingSeconds('2026-12-18T10:00:00.000Z', start + 200_000)).toBe(0);
  });

  it('lists the weakest scored items', () => {
    const w = weakestItems(session([5, 2, undefined, 3, 1]), 2);
    expect(w.map((i) => i.questionId)).toEqual(['q4', 'q1']);
  });

  it('computes section averages from sessions', () => {
    const stats = sectionStats([session([4, 2])], (id) => (id === 'q0' ? 'hr' : 'technical'));
    expect(stats.hr).toEqual({ average: 4, count: 1 });
    expect(stats.technical).toEqual({ average: 2, count: 1 });
  });
});
