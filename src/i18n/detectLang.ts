import type { Lang } from './I18nContext';

/** Default language: Turkish when the browser language starts with "tr", else English (03 §9). */
export function detectLang(): Lang {
  if (typeof navigator === 'undefined') return 'tr';
  return navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}
