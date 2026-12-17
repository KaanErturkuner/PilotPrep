import { z } from 'zod';
import {
  ContentMetaBase,
  LocalizedText,
  requireReviewerWhenReviewed,
} from './common';

const Choice = z.object({ id: z.string().min(1), text: LocalizedText });

export const DecisionPoint = z.object({
  id: z.string().min(1),
  afterTimelineStep: z.number().int().positive(),
  prompt: LocalizedText,
  options: z.array(Choice).min(2).max(4),
  whatHappened: LocalizedText,
  discussion: LocalizedText,
});

export const BlackBoxCase = ContentMetaBase.extend({
  title: LocalizedText,
  year: z.number().int(),
  aircraftAndOperation: LocalizedText,
  summary: LocalizedText,
  timeline: z
    .array(z.object({ step: z.number().int().positive(), text: LocalizedText }))
    .min(5)
    .max(8),
  decisionPoints: z.array(DecisionPoint).min(2).max(4),
  findings: z.array(LocalizedText).min(1),
  crmSkills: z.array(z.string().min(1)),
  crmLessons: z.array(LocalizedText).min(1),
  oneMinuteExample: LocalizedText,
  /** Every case links to its official report (08, acceptance criterion). */
  reportSourceId: z.string().regex(/^src-/, 'reportSourceId must reference a src- source'),
})
  .superRefine(requireReviewerWhenReviewed)
  .superRefine((c, ctx) => {
    c.decisionPoints.forEach((d, i) => {
      if (d.afterTimelineStep > c.timeline.length) {
        ctx.addIssue({
          code: 'custom',
          message: 'afterTimelineStep exceeds timeline length',
          path: ['decisionPoints', i, 'afterTimelineStep'],
        });
      }
    });
  });
export type BlackBoxCase = z.infer<typeof BlackBoxCase>;

export const BlackBoxCaseFile = BlackBoxCase;
