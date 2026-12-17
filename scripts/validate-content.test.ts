// @vitest-environment node
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validateContent } from './validate-content';

const REPO = resolve(__dirname, '..');
let fixture: string;

beforeEach(() => {
  fixture = mkdtempSync(join(tmpdir(), 'pilotprep-fixture-'));
  cpSync(join(REPO, 'data'), join(fixture, 'data'), { recursive: true });
});

afterEach(() => {
  rmSync(fixture, { recursive: true, force: true });
});

describe('validateContent', () => {
  it('passes on the committed data set', () => {
    expect(validateContent(REPO).errors).toEqual([]);
  });

  it('fails on broken JSON', () => {
    writeFileSync(join(fixture, 'data/rfw/meteorology.json'), '[{ "id": ');
    const { errors } = validateContent(fixture);
    expect(errors.some((e) => e.includes('invalid JSON'))).toBe(true);
  });

  it('fails when a UI key exists in only one language', () => {
    const tr = JSON.parse(readFileSync(join(fixture, 'data/ui/tr.json'), 'utf8')) as Record<string, string>;
    tr['only.tr'] = 'Yalnız';
    writeFileSync(join(fixture, 'data/ui/tr.json'), JSON.stringify(tr));
    const { errors } = validateContent(fixture);
    expect(errors).toContainEqual(expect.stringContaining('missing key "only.tr"'));
  });

  it('fails on a brief card that links to an unknown question', () => {
    const card = {
      id: 'db-0001', status: 'draft', sourceIds: ['src-icao-annex3'], author: 'content-writer',
      updatedAt: '2026-12-20', version: 1, themeId: 'meteorology',
      title: { tr: 'a', en: 'a' }, body: { tr: 'a', en: 'a' }, whyItMatters: { tr: 'a', en: 'a' },
      howAskedInInterview: { tr: 'a', en: 'a' }, linkedQuestionIds: ['x', 'y', 'z'], order: 0,
    };
    writeFileSync(join(fixture, 'data/daily-brief/cards.json'), JSON.stringify([card]));
    const sources = { sources: [{ id: 'src-icao-annex3', type: 'regulation', title: 't', publisher: 'ICAO',
      edition: 'e', url: 'https://example.org', accessedAt: '2026-12-20', license: 'l', notes: '' }] };
    writeFileSync(join(fixture, 'data/shared/sources.json'), JSON.stringify(sources));
    const { errors } = validateContent(fixture);
    expect(errors.some((e) => e.includes('unknown RFW question "x"'))).toBe(true);
  });
});
