import { describe, expect, it } from 'vitest';
import {
  crmComponent,
  interviewComponent,
  readinessScore,
  rhythmComponent,
  technicalComponent,
} from './readiness';
import { suggestedScore } from './checkrideScoring';

describe('readiness score', () => {
  it('weights the four components 0.40 / 0.35 / 0.15 / 0.10', () => {
    const r = readinessScore({ technical: 100, interview: 0, crm: 0, rhythm: 0 });
    expect(r.score).toBe(40);
  });

  it('normalises weights when a component is missing', () => {
    // technical 60 (0.40) + interview 80 (0.35) normalised over 0.75
    const r = readinessScore({ technical: 60, interview: 80, crm: null, rhythm: null });
    expect(r.score).toBe(Math.round((0.4 * 60 + 0.35 * 80) / 0.75));
    expect(r.missing).toEqual(['crm', 'rhythm']);
  });

  it('returns null when no component has data', () => {
    expect(
      readinessScore({ technical: null, interview: null, crm: null, rhythm: null }).score,
    ).toBeNull();
  });
});

describe('components', () => {
  it('technical needs at least 20 answers', () => {
    expect(technicalComponent(Array<boolean>(19).fill(true))).toBeNull();
    expect(
      technicalComponent([...Array<boolean>(15).fill(true), ...Array<boolean>(5).fill(false)]),
    ).toBe(75);
  });

  it('interview maps 1–5 to 0–100 over the last 30 items', () => {
    expect(interviewComponent([1])).toBe(0);
    expect(interviewComponent([5])).toBe(100);
    expect(interviewComponent([3])).toBe(50);
  });

  it('crm and rhythm', () => {
    expect(crmComponent(0, 0)).toBeNull();
    expect(crmComponent(1, 4)).toBe(25);
    expect(rhythmComponent(7)).toBe(50);
  });
});

describe('checkride suggested score', () => {
  it('maps covered share to 1–5', () => {
    expect(suggestedScore(0, 4)).toBe(1);
    expect(suggestedScore(2, 4)).toBe(3);
    expect(suggestedScore(4, 4)).toBe(5);
    expect(suggestedScore(0, 0)).toBe(1);
  });
});
