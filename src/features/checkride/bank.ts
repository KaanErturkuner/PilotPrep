import technical from '../../../data/checkride/technical.json';
import hr from '../../../data/checkride/hr.json';
import english from '../../../data/checkride/english.json';
import crm from '../../../data/checkride/crm.json';
import tags from '../../../data/shared/tags.json';
import { CheckrideQuestionFile, type CheckrideQuestion, type CheckrideSection } from '../../schemas/checkride';
import type { Bank } from '../../lib/checkride';

/** Parsed once at load; the build fails earlier if a file breaks the schema. */
const banks: Record<CheckrideSection, CheckrideQuestion[]> = {
  technical: CheckrideQuestionFile.parse(technical),
  hr: CheckrideQuestionFile.parse(hr),
  english: CheckrideQuestionFile.parse(english),
  crm: CheckrideQuestionFile.parse(crm),
};

export const questionById = new Map<string, CheckrideQuestion>(
  Object.values(banks).flat().map((q) => [q.id, q] as const),
);

export const bank: Bank = banks;

export function sectionOf(questionId: string): CheckrideSection | undefined {
  return questionById.get(questionId)?.section;
}

export const STORY_TAGS = tags.storyTags;
