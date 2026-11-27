// The language the teacher is using the app in. The frontend sends it as
// Accept-Language on every request, so an email can go out in the same
// language as the screen that asked for it. Anything else gets English.

export type EmailLocale = 'en' | 'ar';

export function emailLocaleFrom(acceptLanguage: string | undefined): EmailLocale {
  const first = acceptLanguage?.split(',')[0]?.trim().toLowerCase() ?? '';
  return first === 'ar' || first.startsWith('ar-') ? 'ar' : 'en';
}
