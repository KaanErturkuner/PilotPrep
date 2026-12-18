import type { BlackBoxCase } from '../schemas/blackBox';

type DecisionPoint = BlackBoxCase['decisionPoints'][number];
import type { ProgressState } from '../schemas';

/** Black Box flow (08 §3). Pure helpers; screens are derived from the case, not stored. */

export type Screen =
  | { kind: 'step'; step: { step: number; text: BlackBoxCase['timeline'][number]['text'] } }
  | { kind: 'decision'; decision: DecisionPoint }
  | { kind: 'outcome'; decision: DecisionPoint }
  | { kind: 'findings' }
  | { kind: 'minute' };

/** Timeline steps in order; each decision point comes after its step, then its outcome, then findings. */
export function buildScreens(c: BlackBoxCase): Screen[] {
  const screens: Screen[] = [];
  for (const step of c.timeline) {
    screens.push({ kind: 'step', step });
    for (const decision of c.decisionPoints.filter((d) => d.afterTimelineStep === step.step)) {
      screens.push({ kind: 'decision', decision }, { kind: 'outcome', decision });
    }
  }
  screens.push({ kind: 'findings' }, { kind: 'minute' });
  return screens;
}

export interface ChoiceAnswer {
  optionId?: string | undefined;
  freeText?: string | undefined;
}

/** AC-BB-4: a decision needs a chosen option or at least one character of free text. */
export function isAnswered(answer: ChoiceAnswer | undefined): boolean {
  if (answer === undefined) return false;
  return (
    (answer.optionId !== undefined && answer.optionId !== '') ||
    (answer.freeText?.trim() ?? '') !== ''
  );
}

/** AC-BB-5: filter by CRM skill; no skill selected shows every case. */
export function filterCases(
  cases: readonly BlackBoxCase[],
  skill: string | undefined,
): BlackBoxCase[] {
  if (skill === undefined) return [...cases];
  return cases.filter((c) => c.crmSkills.includes(skill));
}

export type CaseStatus = 'new' | 'started' | 'completed';

export function caseStatus(state: ProgressState, caseId: string): CaseStatus {
  const entry = state.blackBox.cases[caseId];
  if (entry === undefined) return 'new';
  return entry.completedAt !== undefined ? 'completed' : 'started';
}

/** Clamps a saved step index to the screen list (a case may have been updated since it was saved). */
export function resumeIndex(saved: number | undefined, screenCount: number): number {
  if (saved === undefined) return 0;
  return Math.min(Math.max(saved, 0), Math.max(screenCount - 1, 0));
}
