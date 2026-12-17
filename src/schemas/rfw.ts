import { z } from 'zod';
import {
  ContentMetaBase,
  Difficulty,
  LocalizedText,
  requireReviewerWhenReviewed,
} from './common';

export const SubjectPriority = z.enum(['high', 'medium', 'low']);

export const Subject = z.object({
  id: z.string().min(1),
  easaCode: z.string().optional(),
  name: LocalizedText,
  interviewPriority: SubjectPriority,
  targetCount: z.number().int().positive(),
});
export type Subject = z.infer<typeof Subject>;

const Option = z.object({ id: z.string().min(1), text: LocalizedText });

const RfwBase = ContentMetaBase.extend({
  subjectId: z.string().min(1),
  difficulty: Difficulty,
  prompt: LocalizedText,
  explanation: LocalizedText,
  classic: z.boolean().optional(),
  tags: z.array(z.string().min(1)).optional(),
});

const McqQuestion = RfwBase.extend({
  type: z.literal('mcq'),
  options: z.array(Option).min(3).max(4),
  correctOptionId: z.string().min(1),
});

const TrueFalseQuestion = RfwBase.extend({
  type: z.literal('true-false'),
  answer: z.boolean(),
});

const CalcQuestion = RfwBase.extend({
  type: z.literal('calc'),
  generatorId: z.string().min(1).optional(),
  answer: z.number().optional(),
  unit: z.string().min(1),
  tolerance: z.number().nonnegative(),
});

const VisualQuestion = RfwBase.extend({
  type: z.literal('visual'),
  visual: z.object({
    kind: z.enum(['metar', 'taf', 'chart', 'image']),
    text: z.string().optional(),
    imagePath: z.string().optional(),
    alt: LocalizedText,
  }),
  options: z.array(Option).min(3).max(4),
  correctOptionId: z.string().min(1),
});

/**
 * Cross-field rules: unique option ids, the correct option exists, calc has
 * a fixed answer or a generator, and reviewer rule (04 §3.2).
 */
export const RfwQuestion = z
  .discriminatedUnion('type', [McqQuestion, TrueFalseQuestion, CalcQuestion, VisualQuestion])
  .superRefine((q, ctx) => {
    requireReviewerWhenReviewed(q, ctx);
    if (q.type === 'mcq' || q.type === 'visual') {
      const ids = q.options.map((o) => o.id);
      if (new Set(ids).size !== ids.length) {
        ctx.addIssue({ code: 'custom', message: 'option ids must be unique', path: ['options'] });
      }
      if (!ids.includes(q.correctOptionId)) {
        ctx.addIssue({
          code: 'custom',
          message: 'correctOptionId must match one option',
          path: ['correctOptionId'],
        });
      }
    }
    if (q.type === 'calc' && q.answer === undefined && q.generatorId === undefined) {
      ctx.addIssue({
        code: 'custom',
        message: 'calc question needs answer or generatorId',
        path: ['answer'],
      });
    }
  });
export type RfwQuestion = z.infer<typeof RfwQuestion>;

/** Formulas live in code (lib/generators.ts); JSON only names them (04 §3.3). */
export const CalcGenerator = z.object({
  id: z.string().regex(/^gen-[a-z0-9-]+$/, 'generator id must start with gen-'),
  subjectId: z.string().min(1),
  prompt: LocalizedText,
  variables: z.record(
    z.string().min(1),
    z.object({ min: z.number(), max: z.number(), step: z.number().positive() }),
  ),
  formula: z.string().min(1),
  unit: z.string().min(1),
  tolerance: z.number().nonnegative(),
  sourceIds: z.array(z.string().min(1)).min(1),
  explanationTemplate: LocalizedText,
});
export type CalcGenerator = z.infer<typeof CalcGenerator>;

export const RfwQuestionFile = z.array(RfwQuestion);
export const SubjectsFile = z.array(Subject);
export const GeneratorsFile = z.array(CalcGenerator);
