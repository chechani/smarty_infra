import { en, type LocaleDictionary } from './en.ts';
import { hi } from './hi.ts';

export type LocaleCode = 'en' | 'hi';

const dictionaries: Record<LocaleCode, LocaleDictionary> = {
  en,
  hi
};

export function getStrings(locale: LocaleCode): LocaleDictionary {
  return dictionaries[locale];
}

/**
 * Resolves a role/saved/coverage label through the locale dictionary; unsupported values return 'Unknown'.
 */
export function resolveSupportedLabel(
  key: keyof LocaleDictionary | undefined,
  locale: LocaleCode
): string {
  if (!key) return 'Unknown';
  const dict = dictionaries[locale];
  return dict[key] ?? 'Unknown';
}
