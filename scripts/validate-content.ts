import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import {
  BlackBoxCase,
  BriefCard,
  CalcGenerator,
  CheckrideQuestion,
  GeneratorsFile,
  RfwQuestion,
  SourcesFile,
  Subject,
  SubjectsFile,
  TagsFile,
  Theme,
  ThemesFile,
  UiStrings,
} from '../src/schemas/index';

export interface LoadedContent {
  sources: z.infer<typeof SourcesFile>['sources'];
  tags: z.infer<typeof TagsFile>;
  checkride: Array<{ file: string; items: z.infer<typeof CheckrideQuestion>[] }>;
  subjects: Subject[];
  generators: z.infer<typeof CalcGenerator>[];
  rfw: Array<{ file: string; items: z.infer<typeof RfwQuestion>[] }>;
  themes: Theme[];
  briefCards: z.infer<typeof BriefCard>[];
  blackBox: Array<{ file: string; item: z.infer<typeof BlackBoxCase> }>;
  ui: Record<'tr' | 'en', Record<string, string>>;
}

export interface ValidationResult {
  errors: string[];
  content: Partial<LoadedContent>;
}

const CHECKRIDE_FILES = ['technical', 'hr', 'english', 'crm'];

/** Reads one JSON file and parses it with a schema. Any problem becomes an error string. */
function readWith<T extends z.ZodType>(
  root: string,
  rel: string,
  schema: T,
  errors: string[],
): z.infer<T> | undefined {
  const full = join(root, rel);
  if (!existsSync(full)) {
    errors.push(`${rel}: missing file`);
    return undefined;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(full, 'utf8'));
  } catch (e) {
    errors.push(`${rel}: invalid JSON (${(e as Error).message})`);
    return undefined;
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${rel}: ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
    return undefined;
  }
  return parsed.data;
}

function listJson(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => join(dir, f));
}

/** Loads and validates every content file under `root/data`, then checks cross-references. */
export function validateContent(root: string): ValidationResult {
  const errors: string[] = [];
  const rel = (p: string) => relative(root, p).split('\\').join('/');
  const dataRel = (p: string) => `data/${p}`;

  const sourcesFile = readWith(root, dataRel('shared/sources.json'), SourcesFile, errors);
  const tags = readWith(root, dataRel('shared/tags.json'), TagsFile, errors);
  const subjects = readWith(root, dataRel('rfw/subjects.json'), SubjectsFile, errors);
  const generators = readWith(root, dataRel('rfw/generators.json'), GeneratorsFile, errors);
  const themes = readWith(root, dataRel('daily-brief/themes.json'), ThemesFile, errors);
  const cards = readWith(
    root,
    dataRel('daily-brief/cards.json'),
    z.array(BriefCard),
    errors,
  );

  const checkride = CHECKRIDE_FILES.map((name) => {
    const file = dataRel(`checkride/${name}.json`);
    const items = readWith(root, file, z.array(CheckrideQuestion), errors);
    return { file, items: items ?? [] };
  });

  const rfwFiles = listJson(join(root, 'data/rfw'))
    .map(rel)
    .filter((f) => !['data/rfw/subjects.json', 'data/rfw/generators.json'].includes(f));
  const rfw = rfwFiles.map((file) => {
    const items = readWith(root, file, z.array(RfwQuestion), errors);
    return { file, items: items ?? [] };
  });

  const caseFiles = listJson(join(root, 'data/black-box/cases')).map(rel);
  const blackBox = caseFiles.map((file) => {
    const item = readWith(root, file, BlackBoxCase, errors);
    return { file, item };
  });

  const ui: Partial<Record<'tr' | 'en', Record<string, string>>> = {};
  for (const lang of ['tr', 'en'] as const) {
    const parsed = readWith(root, dataRel(`ui/${lang}.json`), UiStrings, errors);
    if (parsed) ui[lang] = parsed;
  }
  if (ui.tr && ui.en) {
    const trKeys = new Set(Object.keys(ui.tr));
    const enKeys = new Set(Object.keys(ui.en));
    for (const k of trKeys) if (!enKeys.has(k)) errors.push(`data/ui/en.json: missing key "${k}"`);
    for (const k of enKeys) if (!trKeys.has(k)) errors.push(`data/ui/tr.json: missing key "${k}"`);
  }

  // Unique ids across the whole data set (03 §4, rule 2).
  const seen = new Map<string, string>();
  const claim = (id: string, where: string) => {
    const prev = seen.get(id);
    if (prev) errors.push(`${where}: duplicate id "${id}" (also in ${prev})`);
    else seen.set(id, where);
  };
  checkride.forEach(({ file, items }) => { items.forEach((q) => { claim(q.id, file); }); });
  rfw.forEach(({ file, items }) => { items.forEach((q) => { claim(q.id, file); }); });
  (cards ?? []).forEach((c) => { claim(c.id, dataRel('daily-brief/cards.json')); });
  blackBox.forEach(({ file, item }) => {
    if (item) claim(item.id, file);
  });
  (sourcesFile?.sources ?? []).forEach((s) => { claim(s.id, dataRel('shared/sources.json')); });

  // Cross-references (03 §4, rule 3).
  const sourceIds = new Set((sourcesFile?.sources ?? []).map((s) => s.id));
  const storyTagIds = new Set((tags?.storyTags ?? []).map((t) => t.id));
  const crmSkillIds = new Set((tags?.crmSkills ?? []).map((t) => t.id));
  const subjectIds = new Set((subjects ?? []).map((s) => s.id));
  const generatorIds = new Set((generators ?? []).map((g) => g.id));
  const themeIds = new Set((themes ?? []).map((t) => t.id));
  const rfwIds = new Set(rfw.flatMap((f) => f.items.map((q) => q.id)));

  const checkSource = (where: string, id: string) => {
    if (!sourceIds.has(id)) errors.push(`${where}: unknown source "${id}"`);
  };

  // Sources: a technical item must carry at least one source (03 §4, rule 4).
  checkride.forEach(({ file, items }) => {
    items.forEach((q) => {
      q.sourceIds.forEach((s) => { checkSource(`${file}#${q.id}`, s); });
      if (q.section === 'technical' && q.sourceIds.length === 0) {
        errors.push(`${file}#${q.id}: technical question needs at least one source`);
      }
      q.storyTags.forEach((t) => {
        if (!storyTagIds.has(t)) errors.push(`${file}#${q.id}: unknown story tag "${t}"`);
      });
      (q.relatedQuestionIds ?? []).forEach((r) => {
        if (!rfwIds.has(r)) errors.push(`${file}#${q.id}: unknown RFW question "${r}"`);
      });
    });
  });

  rfw.forEach(({ file, items }) => {
    items.forEach((q) => {
      if (q.sourceIds.length === 0) errors.push(`${file}#${q.id}: needs at least one source`);
      q.sourceIds.forEach((s) => { checkSource(`${file}#${q.id}`, s); });
      if (!subjectIds.has(q.subjectId)) errors.push(`${file}#${q.id}: unknown subject "${q.subjectId}"`);
      if (q.type === 'calc' && q.generatorId && !generatorIds.has(q.generatorId)) {
        errors.push(`${file}#${q.id}: unknown generator "${q.generatorId}"`);
      }
    });
  });

  (generators ?? []).forEach((g) => {
    g.sourceIds.forEach((s) => { checkSource(`data/rfw/generators.json#${g.id}`, s); });
    if (!subjectIds.has(g.subjectId)) errors.push(`data/rfw/generators.json#${g.id}: unknown subject`);
  });

  (cards ?? []).forEach((c) => {
    if (c.sourceIds.length === 0) errors.push(`data/daily-brief/cards.json#${c.id}: needs at least one source`);
    c.sourceIds.forEach((s) => { checkSource(`data/daily-brief/cards.json#${c.id}`, s); });
    if (!themeIds.has(c.themeId)) errors.push(`data/daily-brief/cards.json#${c.id}: unknown theme "${c.themeId}"`);
    c.linkedQuestionIds.forEach((q) => {
      if (!rfwIds.has(q)) errors.push(`data/daily-brief/cards.json#${c.id}: unknown RFW question "${q}"`);
    });
  });

  blackBox.forEach(({ file, item }) => {
    if (!item) return;
    if (item.sourceIds.length === 0) errors.push(`${file}#${item.id}: needs at least one source`);
    item.sourceIds.forEach((s) => { checkSource(`${file}#${item.id}`, s); });
    checkSource(`${file}#${item.id}`, item.reportSourceId);
    item.crmSkills.forEach((s) => {
      if (!crmSkillIds.has(s)) errors.push(`${file}#${item.id}: unknown CRM skill "${s}"`);
    });
  });

  const content: Partial<LoadedContent> = {
    sources: sourcesFile?.sources ?? [],
    tags,
    checkride,
    subjects,
    generators,
    rfw,
    themes,
    briefCards: cards,
    blackBox: blackBox.filter((b): b is { file: string; item: z.infer<typeof BlackBoxCase> } => !!b.item),
    ui: ui as LoadedContent['ui'],
  };
  return { errors, content };
}

function main(): void {
  const root = process.cwd();
  const { errors } = validateContent(root);
  if (errors.length > 0) {
    console.error(`Content validation failed with ${String(errors.length)} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log('Content validation passed.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
