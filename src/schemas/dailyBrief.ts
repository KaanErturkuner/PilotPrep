import { z } from 'zod';
import {
  ContentMetaBase,
  LocalizedText,
  requireReviewerWhenReviewed,
} from './common';

export const Theme = z.object({
  id: z.string().min(1),
  name: LocalizedText,
  weekday: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
  ]),
});
export type Theme = z.infer<typeof Theme>;

export const BriefCard = ContentMetaBase.extend({
  themeId: z.string().min(1),
  title: LocalizedText,
  body: LocalizedText,
  whyItMatters: LocalizedText,
  howAskedInInterview: LocalizedText,
  /** Exactly three linked RFW questions per card (AK-18). */
  linkedQuestionIds: z.array(z.string().min(1)).length(3),
  order: z.number().int().nonnegative(),
}).superRefine(requireReviewerWhenReviewed);
export type BriefCard = z.infer<typeof BriefCard>;

export const ThemesFile = z.array(Theme);
export const BriefCardFile = z.array(BriefCard);
