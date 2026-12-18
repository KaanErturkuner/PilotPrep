import { useCallback, useMemo, type ReactNode } from 'react';
import tr from '../../data/ui/tr.json';
import en from '../../data/ui/en.json';
import { useProgress } from '../app/useProgress';
import { I18nContext, type Lang, type Vars } from './I18nContext';

type Dict = Record<string, string>;

const DICTS: Record<Lang, Dict> = { tr, en };

/** Language comes from saved progress settings (A1-08); it is persisted with the rest of progress. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const { state, update } = useProgress();
  const lang = state.settings.uiLanguage;

  const setLang = useCallback(
    (next: Lang) => {
      update((s) => ({ ...s, settings: { ...s.settings, uiLanguage: next } }));
    },
    [update],
  );

  const t = useCallback(
    (key: string, vars?: Vars) => {
      const raw = DICTS[lang][key] ?? key;
      if (!vars) return raw;
      return raw.replace(/\{(\w+)\}/g, (match, name: string) =>
        Object.hasOwn(vars, name) ? String(vars[name]) : match,
      );
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
