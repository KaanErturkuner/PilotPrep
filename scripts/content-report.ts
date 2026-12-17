import { pathToFileURL } from 'node:url';
import { validateContent } from './validate-content';

/** Prints item counts per module and status (03 §4, rule 7). Exits 1 if content is invalid. */
export function buildReport(root: string): { lines: string[]; errors: string[] } {
  const { errors, content } = validateContent(root);
  const lines: string[] = [];
  const count = (items: { status: string }[]) => {
    const byStatus: Record<string, number> = { draft: 0, reviewed: 0, approved: 0 };
    items.forEach((i) => (byStatus[i.status] = (byStatus[i.status] ?? 0) + 1));
    const n = (v: number | undefined) => String(v ?? 0);
    return `total ${String(items.length)} (draft ${n(byStatus.draft)}, reviewed ${n(byStatus.reviewed)}, approved ${n(byStatus.approved)})`;
  };
  for (const c of content.checkride ?? []) lines.push(`checkride/${c.file.split('/').pop() ?? c.file}: ${count(c.items)}`);
  for (const r of content.rfw ?? []) lines.push(`${r.file}: ${count(r.items)}`);
  if (content.briefCards) lines.push(`daily-brief/cards: ${count(content.briefCards)}`);
  if (content.blackBox) lines.push(`black-box/cases: ${count(content.blackBox.map((b) => b.item))}`);
  return { lines, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { lines, errors } = buildReport(process.cwd());
  console.log(lines.join('\n'));
  if (errors.length > 0) {
    console.error(`\n${String(errors.length)} validation error(s); run npm run validate.`);
    process.exit(1);
  }
}
