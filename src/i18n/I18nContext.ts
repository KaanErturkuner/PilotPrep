import { createContext } from 'react';

export type Lang = 'tr' | 'en';
export type Vars = Record<string, string | number>;

export interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Looks up a UI string; `{name}` placeholders are filled from vars. */
  t: (key: string, vars?: Vars) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);
