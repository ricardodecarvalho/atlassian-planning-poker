import React, { useContext } from 'react';
import { getTranslations, type TranslationKey } from './translations';

export const LocaleContext = React.createContext<string>('en-US');

export function useTranslation() {
  const locale = useContext(LocaleContext);
  const dict = getTranslations(locale);

  function t(key: TranslationKey, params?: Record<string, string>): string {
    let str = dict[key];
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        str = str.split(`{${k}}`).join(v);
      }
    }
    return str;
  }

  function plural(n: number, singular: string, pluralStr: string): string {
    const rule = new Intl.PluralRules(locale).select(n);
    return rule === 'one' ? singular : pluralStr;
  }

  return { t, plural, locale };
}
