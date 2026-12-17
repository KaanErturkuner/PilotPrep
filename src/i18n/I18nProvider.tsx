import { useCallback, useMemo, useState, type ReactNode } from 'react';
import tr from '../../data/ui/tr.json';
import en from '../../data/ui/en.json';
import { I18nContext, type Lang } from './I18nContext';

type Dict = Record<string, string>;

const DICTS: Record<Lang, Dict> = { tr, en };

/** Default language: Turkish when the browser language starts with "tr", else English (03 §9). */
function detectLang(): Lang {
  if (typeof navigator === 'undefined') return 'tr';
  return navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(detectLang);

  const t = useCallback((key: string) => DICTS[lang][key] ?? key, [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
