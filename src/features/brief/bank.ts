import cards from '../../../data/daily-brief/cards.json';
import themes from '../../../data/daily-brief/themes.json';
import air from '../../../data/rfw/air-law.json';
import agk from '../../../data/rfw/agk.json';
import hp from '../../../data/rfw/human-performance.json';
import ops from '../../../data/rfw/operational-procedures.json';
import pp from '../../../data/rfw/performance-planning.json';
import gn from '../../../data/rfw/general-navigation.json';
import rn from '../../../data/rfw/radio-navigation.json';
import pof from '../../../data/rfw/principles-of-flight.json';
import met from '../../../data/rfw/meteorology.json';
import { BriefCardFile, ThemesFile, type BriefCard, type Theme } from '../../schemas/dailyBrief';
import { RfwQuestionFile, type RfwQuestion } from '../../schemas/rfw';
import type { CardRef, ThemeRef } from '../../lib/dailyBrief';

/** Parsed once at load; the build fails earlier if a file breaks the schema. */
export const briefCards: BriefCard[] = BriefCardFile.parse(cards);
export const briefThemes: Theme[] = ThemesFile.parse(themes);

export const briefCardById = new Map<string, BriefCard>(briefCards.map((c) => [c.id, c] as const));
export const themeById = new Map<string, Theme>(briefThemes.map((t) => [t.id, t] as const));

export const cardRefs: CardRef[] = briefCards.map((c) => ({
  id: c.id,
  themeId: c.themeId,
  order: c.order,
}));
export const themeRefs: ThemeRef[] = briefThemes.map((t) => ({ id: t.id, weekday: t.weekday }));

/** RFW questions that the mini tests can link to (all subjects with content). */
export const rfwQuestionById = new Map<string, RfwQuestion>(
  [air, agk, hp, ops, pp, gn, rn, pof, met]
    .flatMap((file) => RfwQuestionFile.parse(file))
    .map((q) => [q.id, q] as const),
);
