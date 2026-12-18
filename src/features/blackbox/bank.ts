import c1 from '../../../data/black-box/cases/bb-united173-1978.json';
import c2 from '../../../data/black-box/cases/bb-airflorida90-1982.json';
import c3 from '../../../data/black-box/cases/bb-united232-1989.json';
import c4 from '../../../data/black-box/cases/bb-kegworth-1989.json';
import c5 from '../../../data/black-box/cases/bb-usairways1549-2009.json';
import c6 from '../../../data/black-box/cases/bb-airfrance447-2009.json';
import c7 from '../../../data/black-box/cases/bb-colgan3407-2009.json';
import c8 from '../../../data/black-box/cases/bb-asiana214-2013.json';
import c9 from '../../../data/black-box/cases/bb-qantas32-2010.json';
import c10 from '../../../data/black-box/cases/bb-helios522-2005.json';
import c11 from '../../../data/black-box/cases/bb-tenerife-1977.json';
import sources from '../../../data/shared/sources.json';
import tags from '../../../data/shared/tags.json';
import { BlackBoxCase } from '../../schemas/blackBox';
import { SourcesFile, TagsFile } from '../../schemas/common';

/** Parsed once at load; a broken case file fails the build. */
export const blackBoxCases: BlackBoxCase[] = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11]
  .map((c) => BlackBoxCase.parse(c))
  .sort((a, b) => a.year - b.year);

export const blackBoxCaseById = new Map<string, BlackBoxCase>(
  blackBoxCases.map((c) => [c.id, c] as const),
);

const sourceList = SourcesFile.parse(sources).sources;
export const sourceUrlById = new Map<string, string>(sourceList.map((s) => [s.id, s.url] as const));

export const crmSkills = TagsFile.parse(tags).crmSkills;
