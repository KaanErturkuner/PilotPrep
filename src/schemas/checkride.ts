import { z } from 'zod';
import {
  ContentMetaBase,
  Difficulty,
  LocalizedText,
  requireReviewerWhenReviewed,
} from './common';

export const CheckrideSection = z.enum(['technical', 'hr', 'english', 'crm']);
export type CheckrideSection = z.infer<typeof CheckrideSection>;

export const CheckrideQuestion = ContentMetaBase.extend({
  section: CheckrideSection,
  difficulty: Difficulty,
  question: LocalizedText,
  hints: z.array(LocalizedText).min(1).max(3),
  expectedPoints: z.array(LocalizedText).min(3).max(6),
  followUps: z.array(LocalizedText).max(3),
  useStar: z.boolean(),
  storyTags: z.array(z.string().min(1)),
  relatedQuestionIds: z.array(z.string().min(1)).optional(),
}).superRefine(requireReviewerWhenReviewed);
export type CheckrideQuestion = z.infer<typeof CheckrideQuestion>;

export const CheckrideQuestionFile = z.array(CheckrideQuestion);
