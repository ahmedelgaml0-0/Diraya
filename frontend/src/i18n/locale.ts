// Which language the app shows, kept per device like the theme (utils/theme.ts).
//
// The current locale lives here, outside React, because plain helpers (date
// formats, activity lines, parent messages) need it too. It only changes
// through LocaleProvider, which then remounts the app so every screen and
// helper reads the new value together.

export type Locale = 'en' | 'ar';

export const LOCALES: readonly Locale[] = ['en', 'ar'];

// Keep the key and the fallback in sync with the inline script in index.html.
export const LOCALE_STORAGE_KEY = 'diraya-locale';

const isLocale = (value: unknown): value is Locale => value === 'en' || value === 'ar';

// A saved choice wins; otherwise an Arabic browser starts in Arabic.
export function readStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // localStorage throws in some private modes: fall through to the browser.
  }

  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ar')) {
    return 'ar';
  }
  return 'en';
}

export function storeLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Not saved, but the switch still works for this visit.
  }
}

let current: Locale = typeof window === 'undefined' ? 'en' : readStoredLocale();

export const getLocale = (): Locale => current;

// Only LocaleProvider (and tests) should call this.
export function setCurrentLocale(locale: Locale): void {
  current = locale;
}

export const directionOf = (locale: Locale): 'ltr' | 'rtl' => (locale === 'ar' ? 'rtl' : 'ltr');

export const isRtl = (): boolean => current === 'ar';

// The tag for Intl. "-u-nu-latn" keeps Western digits in Arabic: teachers type
// marks, fees and phones with them, so the screen shows the same digits.
export const intlLocale = (locale: Locale = current): string =>
  locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
