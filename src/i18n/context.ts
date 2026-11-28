import { createContext } from 'react';
import type { Dictionary } from './de';

export type Lang = 'de' | 'en';

export interface I18n {
  lang: Lang;
  t: Dictionary;
  setLang: (lang: Lang) => void;
  /** Locale-aware number, e.g. 1,23 in German and 1.23 in English. */
  num: (value: number, digits?: number) => string;
}

export const I18nContext = createContext<I18n | null>(null);
