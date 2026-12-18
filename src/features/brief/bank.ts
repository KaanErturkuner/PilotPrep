import cards from '../../../data/daily-brief/cards.json';
import themes from '../../../data/daily-brief/themes.json';
import { BriefCardFile, ThemesFile, type BriefCard, type Theme } from '../../schemas/dailyBrief';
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

export { rfwQuestionById } from '../shared/rfwBank';
