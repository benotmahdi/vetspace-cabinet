export type Language = 'en' | 'fr' | 'ar';

export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'fr', 'ar'] as const;
export const LANGUAGE_STORAGE_KEY = 'vetspace-lang';

export function isSupportedLanguage(value: string | null | undefined): value is Language {
  return value === 'en' || value === 'fr' || value === 'ar';
}

export function getLanguageDirection(lang: Language): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

/**
 * Resolves the best matching supported language from an ordered list of
 * browser/device locale tags (e.g. ['ar-DZ', 'fr-FR', 'en-US']).
 */
export function detectDeviceLanguage(
  deviceLocales: readonly string[] | undefined,
  fallback: Language = 'en'
): Language {
  if (!deviceLocales || deviceLocales.length === 0) {
    return fallback;
  }

  for (const rawLocale of deviceLocales) {
    if (!rawLocale) continue;
    const primary = rawLocale.trim().toLowerCase().split(/[-_]/)[0];
    if (isSupportedLanguage(primary)) {
      return primary;
    }
  }

  return fallback;
}

export interface InitialLanguageInputs {
  queryLang?: string | null;
  storedLang?: string | null;
  deviceLocales?: readonly string[];
  fallback?: Language;
}

/**
 * Priority order:
 * 1. Explicit URL query (?lang=ar|fr|en)
 * 2. Saved manual user preference in localStorage
 * 3. Automatic device/browser language (navigator.languages / navigator.language)
 * 4. Fallback ('en')
 */
export function resolveInitialLanguage(inputs: InitialLanguageInputs): Language {
  const normalizedQuery = inputs.queryLang?.trim().toLowerCase();
  if (isSupportedLanguage(normalizedQuery)) {
    return normalizedQuery;
  }

  const normalizedStored = inputs.storedLang?.trim().toLowerCase();
  if (isSupportedLanguage(normalizedStored)) {
    return normalizedStored;
  }

  return detectDeviceLanguage(inputs.deviceLocales, inputs.fallback ?? 'en');
}

export function getBrowserInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';

  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');

  let storedLang: string | null = null;
  try {
    storedLang = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    storedLang = null;
  }

  const deviceLocales =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [];

  return resolveInitialLanguage({
    queryLang,
    storedLang,
    deviceLocales,
    fallback: 'en',
  });
}
