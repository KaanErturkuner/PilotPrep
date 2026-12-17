import { z } from 'zod';

/** Both languages must be non-empty (03 §4 rule 5). */
export const LocalizedText = z.object({
  tr: z.string().trim().min(1),
  en: z.string().trim().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedText>;

export const ContentStatus = z.enum(['draft', 'reviewed', 'approved']);
export type ContentStatus = z.infer<typeof ContentStatus>;

export const Difficulty = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type Difficulty = z.infer<typeof Difficulty>;

const KEBAB_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export const ContentMetaBase = z.object({
  id: z.string().regex(KEBAB_ID, 'id must be kebab-case'),
  status: ContentStatus,
  sourceIds: z.array(z.string().min(1)),
  sourceRefs: z
    .array(z.object({ sourceId: z.string().min(1), locator: z.string().min(1) }))
    .optional(),
  author: z.string().min(1),
  reviewedBy: z.string().min(1).optional(),
  updatedAt: z.string().regex(ISO_DAY, 'expected YYYY-MM-DD'),
  version: z.number().int().positive(),
});
export type ContentMetaBase = z.infer<typeof ContentMetaBase>;

/** status >= reviewed requires reviewedBy (04 §1). Apply with superRefine. */
export function requireReviewerWhenReviewed(
  item: { status: ContentStatus; reviewedBy?: string | undefined },
  ctx: z.RefinementCtx,
): void {
  if (item.status !== 'draft' && !item.reviewedBy) {
    ctx.addIssue({
      code: 'custom',
      message: 'reviewedBy is required when status is reviewed or approved',
      path: ['reviewedBy'],
    });
  }
}

export const SourceType = z.enum([
  'regulation',
  'manual',
  'handbook',
  'accident-report',
  'textbook',
  'website',
  'other',
]);

export const Source = z.object({
  id: z.string().regex(/^src-[a-z0-9-]+$/, 'source id must start with src-'),
  type: SourceType,
  title: z.string().min(1),
  publisher: z.string().min(1),
  edition: z.string().min(1),
  url: z.string().min(1),
  accessedAt: z.string().regex(ISO_DAY),
  license: z.string().min(1),
  notes: z.string(),
});
export type Source = z.infer<typeof Source>;

export const SourcesFile = z.object({ sources: z.array(Source) });

export const TagItem = z.object({ id: z.string().min(1), label: LocalizedText });
export const TagsFile = z.object({
  crmSkills: z.array(TagItem),
  storyTags: z.array(TagItem),
});
export type TagsFile = z.infer<typeof TagsFile>;

/** Flat key → string map. TR and EN files must have identical key sets (06). */
export const UiStrings = z.record(z.string().min(1), z.string().min(1));
export type UiStrings = z.infer<typeof UiStrings>;
