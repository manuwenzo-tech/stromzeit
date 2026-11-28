import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { de, type Dictionary } from './de';
import { en } from './en';
import { I18nContext, type I18n, type Lang } from './context';

const DICTIONARIES: Record<Lang, Dictionary> = { de, en };
const STORAGE_KEY = 'stromzeit.lang';

function initialLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'de' || stored === 'en') return stored;
  } catch {
    // Storage can be blocked (private mode); fall through to the browser language.
  }
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export function I18nProvider({ children, lang: forced }: { children: ReactNode; lang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(() => forced ?? initialLang());

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not critical: the choice just won't be remembered.
    }
  }, []);

  const value = useMemo<I18n>(() => {
    const locale = lang === 'de' ? 'de-DE' : 'en-GB';
    return {
      lang,
      t: DICTIONARIES[lang],
      setLang,
      num: (v, digits = 0) =>
        v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
