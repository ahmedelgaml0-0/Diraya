import { ar } from './ar.ts';
import { getLocale, type Locale } from './locale.ts';

// The English text is the key: t('Save') shows "Save" in English and its Arabic
// entry in Arabic. MessageKey is the set of keys in ar.ts, so a t() call with
// text that has no Arabic translation does not compile.
export type MessageKey = keyof typeof ar;

export type MessageVars = Record<string, string | number>;

// "{name}" in the text is replaced by vars.name.
const fill = (template: string, vars?: MessageVars) =>
  vars
    ? template.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in vars ? String(vars[name]) : match
      )
    : template;

// Names, groups and exam titles are often typed in English. Inside an Arabic
// sentence, an English name pulls the numbers next to it into its own
// left-to-right run ("Group A · 5 طلاب" shows the 5 on the wrong side). Unicode
// isolates (invisible) fence each one off, so the sentence keeps its order.
const LATIN = /[A-Za-z]/;
export const isolate = (text: string) => (LATIN.test(text) ? `\u2068${text}\u2069` : text);

const isolateVars = (vars?: MessageVars) =>
  vars &&
  Object.fromEntries(
    Object.entries(vars).map(([name, value]) => [
      name,
      typeof value === 'string' ? isolate(value) : value,
    ])
  );

// For the screen. In Arabic, English values are isolated (see above).
export function t(key: MessageKey, vars?: MessageVars, locale: Locale = getLocale()): string {
  return locale === 'ar' ? fill(ar[key], isolateVars(vars)) : fill(key, vars);
}

// For plain text that leaves the app (the WhatsApp message, the PDF): no
// invisible characters, which some apps and PDF fonts show as boxes.
export function tText(key: MessageKey, vars?: MessageVars, locale: Locale = getLocale()): string {
  return fill(locale === 'ar' ? ar[key] : key, vars);
}

const ENGLISH_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const arabicMonth = (english: string) => {
  const index = ENGLISH_MONTHS.indexOf(english);
  return index === -1
    ? english
    : new Intl.DateTimeFormat('ar-EG', { month: 'long', timeZone: 'UTC' }).format(
        Date.UTC(2000, index, 1)
      );
};

// The few server messages with a value inside: matched, then rebuilt in Arabic.
const SERVER_PATTERNS: {
  pattern: RegExp;
  key: MessageKey;
  vars: (match: RegExpMatchArray) => MessageVars;
}[] = [
  {
    pattern: /^The highest mark is (.+)\.$/,
    key: 'The highest mark is {max}.',
    vars: (m) => ({ max: m[1]! }),
  },
  {
    pattern: /^Some saved marks are higher than (.+)\. Change those marks first\.$/,
    key: 'Some saved marks are higher than {max}. Change those marks first.',
    vars: (m) => ({ max: m[1]! }),
  },
  {
    pattern: /^This student hadn’t joined yet in (\w+)\.$/,
    key: 'This student hadn’t joined yet in {month}.',
    vars: (m) => ({ month: arabicMonth(m[1]!) }),
  },
  {
    pattern: /^(\w+) is skipped for this student\. Undo the skip to record a payment\.$/,
    key: '{month} is skipped for this student. Undo the skip to record a payment.',
    vars: (m) => ({ month: arabicMonth(m[1]!) }),
  },
];

// For text that comes from the server: its English messages are keys too, so
// they show in Arabic. Anything unknown is shown as it came.
export function translateServerText(text: string, locale: Locale = getLocale()): string {
  if (locale !== 'ar') return text;
  if (Object.hasOwn(ar, text)) return ar[text as MessageKey];

  for (const { pattern, key, vars } of SERVER_PATTERNS) {
    const match = text.match(pattern);
    if (match) return t(key, vars(match), locale);
  }
  return text;
}

// Sent with every request so the server writes emails in the reader's language.
export const localeHeader = (): Record<string, string> => ({ 'Accept-Language': getLocale() });
